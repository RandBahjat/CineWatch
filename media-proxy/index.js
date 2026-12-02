const http = require('http');
const { Readable } = require('stream');

const PORT = parseInt(process.env.PORT, 10) || 3000;
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Private-Network': 'true',
};

function sendCorsError(res, status, message) {
  if (!res.headersSent) {
    res.writeHead(status, { ...CORS_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
  }
  res.end(message);
}

async function handleStreamMedia(req, res, parsedUrl) {
  const targetUrl = parsedUrl.searchParams.get('url');
  const referer = parsedUrl.searchParams.get('referer') || 'https://filmboom.top/';
  if (!targetUrl) {
    return sendCorsError(res, 400, 'Missing url parameter');
  }

  const range = req.headers.range;
  const isHakuna = targetUrl.includes('hakunaymatata.com');
  const origin = referer.replace(/\/$/, '');

  const headerAttempts = isHakuna
    ? [
        { 'User-Agent': 'okhttp/4.12.0' },
        { 'User-Agent': 'curl/8.21.0' },
        { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18' },
        { 'User-Agent': BROWSER_UA, Referer: referer, Origin: origin },
      ]
    : [
        { 'User-Agent': BROWSER_UA, Referer: referer, Origin: origin },
        { 'User-Agent': 'okhttp/4.12.0' },
        { 'User-Agent': 'curl/8.21.0' },
      ];

  let upstream = null;
  for (const h of headerAttempts) {
    try {
      const headers = { ...h };
      if (range) headers.Range = range;
      const uRes = await fetch(targetUrl, {
        method: req.method === 'HEAD' ? 'HEAD' : 'GET',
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
    return sendCorsError(res, 502, 'Upstream error');
  }

  const outHeaders = {
    ...CORS_HEADERS,
    'Content-Type': upstream.headers.get('content-type') || 'video/mp4',
    'Accept-Ranges': 'bytes',
  };
  const cl = upstream.headers.get('content-length');
  if (cl) outHeaders['Content-Length'] = cl;
  const cr = upstream.headers.get('content-range');
  if (cr) outHeaders['Content-Range'] = cr;

  if (req.method === 'HEAD' || !upstream.body) {
    res.writeHead(upstream.status, outHeaders);
    res.end();
    return;
  }

  res.writeHead(upstream.status, outHeaders);
  const nodeStream = Readable.fromWeb(upstream.body);
  nodeStream.on('error', () => {
    try { res.end(); } catch {}
  });
  nodeStream.pipe(res);
  req.on('close', () => {
    try { nodeStream.destroy(); } catch {}
  });
}

async function handleStreamM3u8(req, res, parsedUrl) {
  const streamTarget = parsedUrl.searchParams.get('url');
  const customReferer = parsedUrl.searchParams.get('referer');
  if (!streamTarget) {
    return sendCorsError(res, 400, 'Missing url parameter');
  }

  const host = req.headers.host || `localhost:${PORT}`;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const baseUrl = `${proto}://${host}`;
  const refQuery = customReferer ? `&referer=${encodeURIComponent(customReferer)}` : '';

  const headers = { 'User-Agent': BROWSER_UA };
  if (customReferer) headers.Referer = customReferer;
  if (req.headers.range) headers.Range = req.headers.range;

  const response = await fetch(streamTarget, { headers });
  if (!response.ok && response.status !== 206) {
    return sendCorsError(res, response.status, `Upstream error: ${response.status}`);
  }

  const buf = Buffer.from(await response.arrayBuffer());
  const head = buf.subarray(0, 100).toString('utf8');
  const isM3u8 = head.includes('#EXTM3U') || streamTarget.includes('.m3u8');

  if (isM3u8) {
    const rewritten = buf
      .toString('utf8')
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

    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': 'application/vnd.apple.mpegurl',
      'Cache-Control': 'no-cache',
    });
    res.end(rewritten);
    return;
  }

  const outHeaders = {
    ...CORS_HEADERS,
    'Content-Type': 'video/MP2T',
    'Cache-Control': 'public, max-age=86400',
    'Accept-Ranges': 'bytes',
    'Content-Length': response.headers.get('content-length') || String(buf.length),
  };
  const cr = response.headers.get('content-range');
  if (cr) outHeaders['Content-Range'] = cr;
  res.writeHead(response.status, outHeaders);
  res.end(buf);
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  } catch {
    return sendCorsError(res, 400, 'Bad Request');
  }

  const pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname === '/' || pathname === '/health') {
    res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, service: 'cinewatch-media-proxy' }));
    return;
  }

  if (pathname === '/api/stream-media') {
    handleStreamMedia(req, res, parsedUrl).catch((err) => sendCorsError(res, 502, err.message));
    return;
  }

  if (pathname === '/api/stream-m3u8') {
    handleStreamM3u8(req, res, parsedUrl).catch((err) => sendCorsError(res, 502, err.message));
    return;
  }

  res.writeHead(404, { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Not found', path: pathname }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`CineWatch Media Proxy listening on port ${PORT}`);
});
