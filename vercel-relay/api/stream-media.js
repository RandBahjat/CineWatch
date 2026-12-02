export const config = {
  runtime: 'nodejs',
};

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Private-Network': 'true',
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

async function handleMedia(request) {
  const parsedUrl = new URL(request.url);
  const targetUrl = parsedUrl.searchParams.get('url');
  const referer = parsedUrl.searchParams.get('referer') || 'https://filmboom.top/';

  if (!targetUrl) {
    return new Response('Missing url parameter', { status: 400, headers: CORS_HEADERS });
  }

  const range = request.headers.get('range');
  const isBcdnNoRef = targetUrl.includes('hakunaymatata.com') && !targetUrl.includes('bcdnxw.');
  const origin = referer.replace(/\/$/, '');

  const headerAttempts = isBcdnNoRef
    ? [
        { 'User-Agent': 'okhttp/4.12.0' },
        { 'User-Agent': 'curl/8.21.0' },
        { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18' },
        { 'User-Agent': BROWSER_UA, Referer: referer, Origin: origin },
      ]
    : [
        { 'User-Agent': BROWSER_UA, Referer: referer, Origin: origin },
        { 'User-Agent': 'okhttp/4.12.0', Referer: referer },
        { 'User-Agent': BROWSER_UA, Referer: referer },
        { 'User-Agent': 'okhttp/4.12.0' },
        { 'User-Agent': 'curl/8.21.0' },
      ];

  let upstream = null;
  for (const h of headerAttempts) {
    try {
      const headers = new Headers(h);
      if (range) headers.set('Range', range);
      const uRes = await fetch(targetUrl, {
        method: request.method === 'HEAD' ? 'HEAD' : 'GET',
        headers,
      });
      if (uRes.status === 200 || uRes.status === 206) {
        upstream = uRes;
        break;
      }
      if (!upstream) upstream = uRes;
    } catch {}
  }

  if (!upstream) {
    return new Response('Upstream error', { status: 502, headers: CORS_HEADERS });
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

  return new Response(upstream.body, {
    status: upstream.status,
    headers: outHeaders,
  });
}

export async function GET(request) {
  return handleMedia(request);
}

export async function HEAD(request) {
  return handleMedia(request);
}
