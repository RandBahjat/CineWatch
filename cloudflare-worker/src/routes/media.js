import { CORS_HEADERS, DEFAULT_UA, jsonResponse, textResponse } from '../utils.js';
import { resolveMiraculousS6Stream, resolveVidlinkStream, resolveVidsrcShStream } from '../vidlink.js';

function getBaseUrl(request, url) {
  const host = request.headers.get('host') || url.host;
  const proto = request.headers.get('x-forwarded-proto') || url.protocol.replace(':', '') || 'https';
  return `${proto}://${host}`;
}

export async function handleStream(request, url, env) {
  const tmdbId = url.searchParams.get('tmdbId') || url.searchParams.get('id');
  const title = url.searchParams.get('title') || '';
  const type = url.searchParams.get('type') || 'movie';
  const season = url.searchParams.get('season') || '';
  const episode = url.searchParams.get('episode') || '';
  const isTv = type !== 'movie' && (type === 'tv' || type === 'series' || Boolean(season));
  const baseUrl = getBaseUrl(request, url);
  const mediaProxyBase = (env?.MEDIA_PROXY_BASE || baseUrl).replace(/\/$/, '');

  if (!tmdbId) {
    return jsonResponse({ success: false, error: 'Missing tmdbId' }, 400);
  }

  try {
    // Dedicated resolver for Miraculous Season 6+ to bypass VidLink misrouting
    if (String(tmdbId) === '65334' && isTv && parseInt(season, 10) >= 6) {
      try {
        const s6Data = await resolveMiraculousS6Stream(episode || 1);
        if (s6Data && s6Data.primaryStreamUrl) {
          const ref = 'https://stellarconductornexus.com/';
          const streamM3u8Url = `${baseUrl}/api/stream-m3u8?url=${encodeURIComponent(s6Data.primaryStreamUrl)}&referer=${encodeURIComponent(ref)}`;
          const qualities = (s6Data.qualities || []).map((q, idx) => ({
            quality: q.quality || (idx === 0 ? '1080p' : `Backup ${idx}`),
            url: `${baseUrl}/api/stream-m3u8?url=${encodeURIComponent(q.url)}&referer=${encodeURIComponent(ref)}`,
            rawUrl: q.url,
          }));
          const tracks = (s6Data.tracks || []).map((t) => ({
            label: t.label,
            file: `${baseUrl}/api/sub-proxy?url=${encodeURIComponent(t.file)}`,
            srclang: t.srclang,
          }));
          return jsonResponse({
            success: true,
            streamUrl: streamM3u8Url,
            qualities: qualities.length > 0 ? qualities : [{ quality: 'Auto (1080p)', url: streamM3u8Url }],
            tracks,
          });
        }
      } catch {}
    }

    let data = null;
    try {
      data = await resolveVidlinkStream(tmdbId, isTv ? season || 1 : null, isTv ? episode || 1 : null);
    } catch {}

    const isUnusableMp4Url = (u) => {
      if (!u || typeof u !== 'string') return true;
      const lower = u.toLowerCase();
      // Reject non-video decoy HTML pages (e.g. fzmovies.net/*.htm, fzmovies.cms/*.html)
      if (lower.includes('fzmovies.') || /\.html?(\?|$|\/)/i.test(lower)) return true;
      // hakunaymatata.com blocks Cloudflare Workers (HTTP 427) unless routed via an external MEDIA_PROXY_BASE
      if (!env?.MEDIA_PROXY_BASE && lower.includes('hakunaymatata.com')) return true;
      return false;
    };

    const qualitiesObj = data?.stream?.qualities;
    const usableQualKeys = qualitiesObj
      ? Object.keys(qualitiesObj).filter((k) => !isUnusableMp4Url(qualitiesObj[k]?.url))
      : [];
    const needsAltHlsFallback = !data?.stream?.playlist && usableQualKeys.length === 0;

    if (needsAltHlsFallback) {
      const vsData = await resolveVidsrcShStream(tmdbId, isTv ? season || 1 : null, isTv ? episode || 1 : null).catch(() => null);
      if (vsData?.primaryStreamUrl) {
        const ref = vsData.referer || 'https://stellarconductornexus.com/';
        const streamM3u8Url = `${baseUrl}/api/stream-m3u8?url=${encodeURIComponent(vsData.primaryStreamUrl)}&referer=${encodeURIComponent(ref)}`;
        const vsQualities = (vsData.qualities || []).map((q, idx) => ({
          quality: q.quality || (idx === 0 ? 'Auto' : `Backup ${idx}`),
          url: `${baseUrl}/api/stream-m3u8?url=${encodeURIComponent(q.url)}&referer=${encodeURIComponent(ref)}`,
          rawUrl: q.url,
        }));
        const allCaptions = [...(data?.stream?.captions || [])];
        const tracks = [];
        const enCap = allCaptions.find((c) => (c.language || '').toLowerCase().includes('eng')) ||
          (vsData.tracks || []).find((t) => (t.label || '').toLowerCase().includes('eng'));
        const enCapUrl = enCap?.url || enCap?.file || '';
        if (title) {
          let kuApi = `${baseUrl}/api/movie-sub?title=${encodeURIComponent(title)}&type=${isTv ? 'series' : 'movie'}`;
          if (isTv) kuApi += `&season=${season || 1}&ep=${episode || 1}`;
          if (enCapUrl) kuApi += `&enUrl=${encodeURIComponent(enCapUrl)}`;
          tracks.push({ label: 'Kurdish (Sorani)', file: kuApi, srclang: 'ku', default: true });
        }
        for (const cap of allCaptions) {
          if (cap.url) {
            tracks.push({
              label: cap.language || 'English',
              file: `${baseUrl}/api/sub-proxy?url=${encodeURIComponent(cap.url)}`,
              srclang: (cap.language || '').toLowerCase().slice(0, 2) || 'en',
            });
          }
        }
        for (const t of vsData.tracks || []) {
          if (t.file) {
            tracks.push({
              label: t.label || 'English',
              file: `${baseUrl}/api/sub-proxy?url=${encodeURIComponent(t.file)}`,
              srclang: t.srclang || 'en',
            });
          }
        }
        return jsonResponse({
          success: true,
          streamUrl: streamM3u8Url,
          qualities: vsQualities.length > 0 ? vsQualities : [{ quality: 'Auto', url: streamM3u8Url }],
          tracks,
        });
      }
    }

    let primaryStreamUrl = '';
    let qualities = [];

    const mapMp4Qualities = (keys) =>
      keys.map((k) => {
        const qData = qualitiesObj[k];
        const referer = qData.headers?.referer || 'https://filmboom.top/';
        return {
          quality: `${k}p`,
          url: `${mediaProxyBase}/api/stream-media?url=${encodeURIComponent(qData.url)}&referer=${encodeURIComponent(referer)}`,
          rawUrl: qData.url,
        };
      });

    if (data?.stream?.playlist) {
      primaryStreamUrl = data.stream.playlist;
      qualities = [{ quality: 'Auto', url: data.stream.playlist }];
      if (usableQualKeys.length > 0) {
        const sortedKeys = usableQualKeys
          .filter((k) => {
            const u = (qualitiesObj[k].url || '').toLowerCase();
            return !u.includes('h265') && !u.includes('hevc');
          })
          .sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
        qualities = [...qualities, ...mapMp4Qualities(sortedKeys)];
      }
    } else if (usableQualKeys.length > 0) {
      const sortedKeys = usableQualKeys
        .filter((k) => {
          const u = (qualitiesObj[k].url || '').toLowerCase();
          return !u.includes('h265') && !u.includes('hevc');
        })
        .sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
      const safeKeys = sortedKeys.length > 0 ? sortedKeys : usableQualKeys.sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
      qualities = mapMp4Qualities(safeKeys);
      primaryStreamUrl = qualities[0].url;
    } else {
      return jsonResponse({ success: false, error: 'No stream available' }, 200);
    }

    const tracks = [];
    let enCapUrl = '';
    if (Array.isArray(data.stream.captions)) {
      const enCap = data.stream.captions.find((c) => (c.language || '').toLowerCase().includes('eng'));
      if (enCap?.url) enCapUrl = enCap.url;
    }

    if (title) {
      let kuApi = `${baseUrl}/api/movie-sub?title=${encodeURIComponent(title)}&type=${isTv ? 'series' : 'movie'}`;
      if (isTv) kuApi += `&season=${season || 1}&ep=${episode || 1}`;
      if (enCapUrl) kuApi += `&enUrl=${encodeURIComponent(enCapUrl)}`;
      tracks.push({ label: 'Kurdish (Sorani)', file: kuApi, srclang: 'ku', default: true });
    }

    if (Array.isArray(data.stream.captions)) {
      for (const cap of data.stream.captions) {
        if (cap.url) {
          tracks.push({
            label: cap.language || 'English',
            file: `${baseUrl}/api/sub-proxy?url=${encodeURIComponent(cap.url)}`,
            srclang: (cap.language || '').toLowerCase().slice(0, 2) || 'en',
          });
        }
      }
    }

    return jsonResponse({
      success: true,
      streamUrl: primaryStreamUrl,
      qualities,
      tracks,
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message || 'Stream resolve failed' }, 200);
  }
}

export async function handleStreamMedia(request, url) {
  const targetUrl = url.searchParams.get('url');
  const referer = url.searchParams.get('referer') || 'https://filmboom.top/';
  if (!targetUrl) {
    return textResponse('Missing url parameter', 400);
  }

  const range = request.headers.get('range');
  const isBcdnNoRef = targetUrl.includes('hakunaymatata.com') && !targetUrl.includes('bcdnxw.');
  const cleanOrigin = referer.replace(/\/$/, '');
  const headerAttempts = isBcdnNoRef
    ? [
        { 'User-Agent': 'okhttp/4.12.0' },
        { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18' },
        { 'User-Agent': 'curl/8.21.0' },
        {},
      ]
    : [
        { 'User-Agent': DEFAULT_UA, Referer: referer, Origin: cleanOrigin },
        { 'User-Agent': 'okhttp/4.12.0', Referer: referer },
        { 'User-Agent': 'okhttp/4.12.0' },
        { 'User-Agent': 'curl/8.21.0' },
      ];

  let upstream = null;
  for (const h of headerAttempts) {
    try {
      const headers = new Headers(h);
      if (range) headers.set('Range', range);
      const uRes = await fetch(targetUrl, { method: request.method === 'HEAD' ? 'HEAD' : 'GET', headers });
      if (uRes.status === 200 || uRes.status === 206) {
        upstream = uRes;
        break;
      }
      if (!upstream) upstream = uRes;
    } catch {}
  }

  if (!upstream) {
    return textResponse('Upstream error', 502);
  }

  const outHeaders = new Headers(CORS_HEADERS);
  outHeaders.set('Content-Type', upstream.headers.get('content-type') || 'video/mp4');
  outHeaders.set('Accept-Ranges', 'bytes');
  const cl = upstream.headers.get('content-length');
  if (cl) outHeaders.set('Content-Length', cl);
  const cr = upstream.headers.get('content-range');
  if (cr) outHeaders.set('Content-Range', cr);

  if (request.method === 'HEAD' || !upstream.body) {
    return new Response(null, { status: upstream.status, headers: outHeaders });
  }
  return new Response(upstream.body, { status: upstream.status, headers: outHeaders });
}

export async function handleStreamM3u8(request, url) {
  const streamTarget = url.searchParams.get('url');
  const customReferer = url.searchParams.get('referer');
  if (!streamTarget) {
    return textResponse('Missing url parameter', 400);
  }

  const baseUrl = getBaseUrl(request, url);
  const headers = new Headers({ 'User-Agent': DEFAULT_UA });
  if (customReferer) headers.set('Referer', customReferer);
  const range = request.headers.get('range');
  if (range) headers.set('Range', range);

  try {
    const response = await fetch(streamTarget, { headers });
    if (!response.ok && response.status !== 206) {
      return textResponse(`Upstream error: ${response.status}`, response.status);
    }

    const buf = await response.arrayBuffer();
    const head = new TextDecoder().decode(buf.slice(0, 100));
    const isM3u8 = head.includes('#EXTM3U') || streamTarget.includes('.m3u8');
    const refQuery = customReferer ? `&referer=${encodeURIComponent(customReferer)}` : '';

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
                  const fullKey = new URL(uri, streamTarget).href;
                  return `URI="${baseUrl}/api/stream-m3u8?url=${encodeURIComponent(fullKey)}${refQuery}"`;
                } catch {
                  return m;
                }
              });
            }
            return line;
          }
          try {
            const fullUrl = new URL(trimmed, streamTarget).href;
            return `${baseUrl}/api/stream-m3u8?url=${encodeURIComponent(fullUrl)}${refQuery}`;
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

    const outHeaders = new Headers(CORS_HEADERS);
    outHeaders.set('Content-Type', 'video/MP2T');
    outHeaders.set('Cache-Control', 'public, max-age=86400');
    outHeaders.set('Accept-Ranges', 'bytes');
    outHeaders.set('Content-Length', response.headers.get('content-length') || String(buf.byteLength));
    const cr = response.headers.get('content-range');
    if (cr) outHeaders.set('Content-Range', cr);

    return new Response(buf, { status: response.status, headers: outHeaders });
  } catch (err) {
    return textResponse(`Proxy error: ${err.message}`, 500);
  }
}
