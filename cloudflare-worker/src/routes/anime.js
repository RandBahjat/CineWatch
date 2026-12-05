import { CORS_HEADERS, DEFAULT_UA, fetchWithTimeout, jsonResponse, textResponse, translateVTT } from '../utils.js';

function getBaseUrl(request, url) {
  const host = request.headers.get('host') || url.host;
  const proto = request.headers.get('x-forwarded-proto') || url.protocol.replace(':', '') || 'https';
  return `${proto}://${host}`;
}

function isBadAnimeSource(d) {
  if (!d || typeof d.source !== 'string' || !d.source) return true;
  if (d.source.includes('s-90.megavid.se') || d.source.includes('.se/')) return true;
  return false;
}

async function fetchMegavidSource(malId, episode, mode, provider, extraParams = '') {
  let targetUrl = `https://megavid.buzz/mal/${malId}/${episode}/${mode}/source`;
  const q = [];
  if (provider) q.push(`axsv=${encodeURIComponent(provider)}`);
  if (extraParams) q.push(extraParams);
  if (q.length > 0) targetUrl += `?${q.join('&')}`;

  try {
    const r = await fetchWithTimeout(
      targetUrl,
      { headers: { Referer: 'https://megavid.buzz/', 'User-Agent': DEFAULT_UA } },
      8000
    );
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

export async function handleAnimeSource(request, url) {
  const malId = url.searchParams.get('malId') || '21';
  const ep = url.searchParams.get('ep') || '1';
  const mode = url.searchParams.get('mode') || 'sub';
  const axsv = url.searchParams.get('axsv') || '';
  const noax = url.searchParams.get('noax');
  const baseUrl = getBaseUrl(request, url);

  try {
    let data = noax
      ? await fetchMegavidSource(malId, ep, mode, axsv, 'noax=1')
      : await fetchMegavidSource(malId, ep, mode, axsv);

    if (isBadAnimeSource(data)) {
      const noaxData = await fetchMegavidSource(malId, ep, mode, '', 'noax=1');
      if (!isBadAnimeSource(noaxData)) {
        data = noaxData;
      } else {
        for (const p of ['loli', 'nero', 'yuki']) {
          if (p === axsv) continue;
          const altData = await fetchMegavidSource(malId, ep, mode, p);
          if (!isBadAnimeSource(altData)) {
            data = altData;
            break;
          }
        }
      }
    }

    if (isBadAnimeSource(data)) {
      const fallbackMode = mode === 'dub' ? 'sub' : 'dub';
      const fbData =
        (await fetchMegavidSource(malId, ep, fallbackMode, '', 'noax=1')) ||
        (await fetchMegavidSource(malId, ep, fallbackMode, 'loli')) ||
        (await fetchMegavidSource(malId, ep, fallbackMode, ''));
      if (!isBadAnimeSource(fbData)) {
        data = fbData;
      }
    }

    if (!data) {
      return jsonResponse({ error: 'Failed to retrieve anime source' }, 502);
    }

    if (mode === 'dub' || !data.tracks || data.tracks.length === 0) {
      try {
        const subData =
          (await fetchMegavidSource(malId, ep, 'sub', '', 'noax=1')) ||
          (await fetchMegavidSource(malId, ep, 'sub', 'loli')) ||
          (await fetchMegavidSource(malId, ep, 'sub', ''));
        if (subData?.tracks?.length > 0) {
          data.tracks = subData.tracks;
        }
      } catch {}
    }

    if (data.source) {
      data.rawSource = data.source;
      data.embedUrl = `https://megavid.buzz/mal/${malId}/${ep}/${mode}`;
      data.source = `${baseUrl}/api/anime-m3u8?url=${encodeURIComponent(data.source)}`;
    }

    if (Array.isArray(data.tracks) && data.tracks.length > 0) {
      data.tracks = data.tracks.map((t) => ({
        ...t,
        rawFile: t.file,
        file: `${baseUrl}/api/anime-sub?url=${encodeURIComponent(t.file)}`,
      }));
      const engTrack = data.tracks.find((t) => (t.label || '').toLowerCase().includes('eng')) || data.tracks[0];
      if (engTrack && !data.tracks.some((t) => t.srclang === 'ku' || (t.label || '').includes('Kurdish'))) {
        data.tracks.push({
          label: 'Kurdish (Sorani)',
          file: `${engTrack.file}&lang=ckb`,
          rawFile: engTrack.rawFile,
          srclang: 'ku',
        });
      }
    }

    return jsonResponse(data);
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}

export async function handleAnimeM3u8(request, url) {
  const streamTarget = url.searchParams.get('url');
  if (!streamTarget) {
    return textResponse('Missing url parameter', 400);
  }

  const baseUrl = getBaseUrl(request, url);
  try {
    let response = null;
    let lastErr = null;
    const attempts = [
      { Referer: 'https://megavid.buzz/', Origin: 'https://megavid.buzz', 'User-Agent': DEFAULT_UA },
      { Referer: 'https://megavid.buzz/', Origin: 'https://megavid.buzz', 'User-Agent': DEFAULT_UA },
      { Referer: 'https://megavid.buzz/', 'User-Agent': DEFAULT_UA },
    ];
    for (let i = 0; i < attempts.length; i++) {
      if (i > 0) await new Promise((r) => setTimeout(r, 250 * i));
      try {
        const res = await fetchWithTimeout(streamTarget, { headers: attempts[i] }, 10000);
        response = res;
        if (res.ok) break;
        if (res.status < 500 && res.status !== 429) break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!response) {
      throw lastErr || new Error('Upstream fetch failed');
    }
    if (!response.ok) {
      return textResponse(`Upstream error: ${response.status}`, response.status);
    }

    const buf = await response.arrayBuffer();
    const head = new TextDecoder().decode(buf.slice(0, 100));
    const isM3u8 = head.includes('#EXTM3U') || streamTarget.includes('.m3u8');

    if (isM3u8) {
      const text = new TextDecoder().decode(buf);
      const rewritten = text
        .split('\n')
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) {
            if (trimmed.includes('URI="')) {
              return trimmed.replace(/URI="([^"]+)"/g, (m, uri) => {
                try {
                  const fullUri = new URL(uri, streamTarget).href;
                  return `URI="${baseUrl}/api/anime-m3u8?url=${encodeURIComponent(fullUri)}"`;
                } catch {
                  return m;
                }
              });
            }
            return line;
          }
          try {
            const fullUrl = new URL(trimmed, streamTarget).href;
            return `${baseUrl}/api/anime-m3u8?url=${encodeURIComponent(fullUrl)}`;
          } catch {
            return line;
          }
        })
        .join('\n');

      return new Response(rewritten, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/vnd.apple.mpegurl',
          'Cache-Control': 'no-cache',
        },
      });
    }

    const contentType = response.headers.get('content-type') || 'video/MP2T';
    return new Response(buf, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': contentType === 'image/jpeg' ? 'video/MP2T' : contentType,
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (err) {
    return textResponse(`Proxy error: ${err.message}`, 500);
  }
}

export async function handleAnimeSub(request, url) {
  const subTarget = url.searchParams.get('url');
  const targetLang = url.searchParams.get('lang');
  if (!subTarget) {
    return textResponse('Missing url', 400);
  }

  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const cachedRes = await cache.match(cacheKey);
  if (cachedRes) return cachedRes;

  let origin = 'https://hls.dramahot.top';
  try {
    origin = new URL(subTarget).origin;
  } catch {}

  try {
    const response = await fetch(subTarget, {
      headers: { Referer: `${origin}/`, Origin: origin, 'User-Agent': DEFAULT_UA },
    });
    if (!response.ok) {
      return Response.redirect(subTarget, 302);
    }

    let text = (await response.text()).replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, '');
    if (targetLang) {
      try {
        text = (await translateVTT(text, targetLang)).replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, '');
      } catch {}
    }

    const out = new Response(text, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/vtt; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
      },
    });
    await cache.put(cacheKey, out.clone());
    return out;
  } catch (err) {
    return textResponse(err.message, 500);
  }
}
