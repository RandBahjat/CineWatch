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

const animeSourceCache = new Map();
const ANIME_CACHE_TTL = 15 * 60 * 1000;

async function fetchMegavidSource(malId, episode, mode, provider, extraParams = '', timeoutMs = 4500) {
  let targetUrl = `https://megavid.buzz/mal/${malId}/${episode}/${mode}/source`;
  const q = [];
  if (provider) q.push(`axsv=${encodeURIComponent(provider)}`);
  if (extraParams) q.push(extraParams);
  if (q.length > 0) targetUrl += `?${q.join('&')}`;

  try {
    const r = await fetchWithTimeout(
      targetUrl,
      { headers: { Referer: 'https://megavid.buzz/', 'User-Agent': DEFAULT_UA } },
      timeoutMs
    );
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

async function raceFirstValidSource(attempts) {
  if (!attempts.length) return null;
  try {
    return await Promise.any(
      attempts.map(async (fn) => {
        const res = await fn();
        if (isBadAnimeSource(res)) throw new Error('Bad source');
        return res;
      })
    );
  } catch {
    return null;
  }
}

async function raceFirstWithTracks(attempts) {
  if (!attempts.length) return null;
  try {
    return await Promise.any(
      attempts.map(async (fn) => {
        const res = await fn();
        if (!res?.tracks?.length) throw new Error('No tracks');
        return res;
      })
    );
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

  const cacheKey = `${malId}:${ep}:${mode}:${axsv}:${noax ? '1' : '0'}`;
  const cached = animeSourceCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < ANIME_CACHE_TTL) {
    return jsonResponse(cached.payload);
  }

  try {
    // 1. Try primary + noax=1 in parallel first for fastest response
    let data = noax
      ? await fetchMegavidSource(malId, ep, mode, axsv, 'noax=1')
      : await raceFirstValidSource([
          () => fetchMegavidSource(malId, ep, mode, axsv),
          () => fetchMegavidSource(malId, ep, mode, '', 'noax=1'),
        ]);

    // 2. If primary failed, race all backup providers in parallel instead of sequentially
    if (isBadAnimeSource(data)) {
      const altProviders = ['loli', 'nero', 'yuki'].filter((p) => p !== axsv);
      data = await raceFirstValidSource(
        altProviders.map((p) => () => fetchMegavidSource(malId, ep, mode, p))
      );
    }

    // 3. If still missing, race opposite audio mode (sub <-> dub) in parallel
    if (isBadAnimeSource(data)) {
      const fallbackMode = mode === 'dub' ? 'sub' : 'dub';
      data = await raceFirstValidSource([
        () => fetchMegavidSource(malId, ep, fallbackMode, '', 'noax=1'),
        () => fetchMegavidSource(malId, ep, fallbackMode, 'loli'),
        () => fetchMegavidSource(malId, ep, fallbackMode, ''),
      ]);
    }

    if (!data) {
      return jsonResponse({ error: 'Failed to retrieve anime source' }, 502);
    }

    if (mode === 'dub' || !data.tracks || data.tracks.length === 0) {
      const subData = await raceFirstWithTracks([
        () => fetchMegavidSource(malId, ep, 'sub', '', 'noax=1', 4000),
        () => fetchMegavidSource(malId, ep, 'sub', 'loli', '', 4000),
        () => fetchMegavidSource(malId, ep, 'sub', '', '', 4000),
      ]);
      if (subData?.tracks?.length > 0) {
        data.tracks = subData.tracks;
      }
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

    // Keep memory cache bounded
    if (animeSourceCache.size > 500) {
      const oldestKey = animeSourceCache.keys().next().value;
      if (oldestKey) animeSourceCache.delete(oldestKey);
    }
    animeSourceCache.set(cacheKey, { ts: Date.now(), payload: data });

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
