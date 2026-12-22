const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const CF_PROXY_BASE = 'https://cinewatch-api.randbahjat88.workers.dev';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Content-Type': 'application/json; charset=utf-8',
};

const wasmCache = new Map();

async function fetchT(url, headers = {}, timeoutMs = 8000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, ...headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
  return res;
}

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }

  const url = new URL(request.url);
  const tmdbId = url.searchParams.get('tmdbId') || url.searchParams.get('id');
  const title = url.searchParams.get('title') || '';
  const type = url.searchParams.get('type') || 'movie';
  const season = url.searchParams.get('season') || '';
  const episode = url.searchParams.get('episode') || '';
  const isTv = type !== 'movie' && (type === 'tv' || type === 'series' || Boolean(season));
  const isDebug = url.searchParams.get('debug') === '1';
  const dbg = {};

  if (!tmdbId) {
    return new Response(JSON.stringify({ success: false, error: 'Missing tmdbId' }), { status: 400, headers: CORS });
  }

  try {
    const vsSrcUrl = isTv
      ? `https://vidsrc.sh/vs_src.php?type=tv&id=${tmdbId}&season=${season || 1}&episode=${episode || 1}`
      : `https://vidsrc.sh/vs_src.php?type=movie&id=${tmdbId}`;
    const refUrl = isTv
      ? `https://vidsrc.sh/embed/tv/${tmdbId}/${season || 1}-${episode || 1}`
      : `https://vidsrc.sh/embed/movie/${tmdbId}`;

    const res1 = await fetchT(vsSrcUrl, { Referer: refUrl });
    dbg.s1 = res1.status;
    if (!res1.ok) throw new Error(`s1 HTTP ${res1.status}`);
    const data1 = await res1.json();
    if (!data1?.src) throw new Error('No src in s1');

    const res2 = await fetchT(data1.src, { Referer: 'https://vidsrc.sh/' });
    dbg.s2 = res2.status;
    if (!res2.ok) throw new Error(`s2 HTTP ${res2.status}`);
    const html2 = await res2.text();
    const m2 = html2.match(/"playerUrl":"([^"]+)"/);
    if (!m2) throw new Error('No playerUrl');

    const playerOrigin = new URL(data1.src).origin;
    const fullPlayerUrl = playerOrigin + m2[1].replace(/\\u0026/g, '&');
    const res3 = await fetchT(fullPlayerUrl, { Referer: data1.src });
    dbg.s3 = res3.status;
    if (!res3.ok) throw new Error(`s3 HTTP ${res3.status}`);
    const html3 = await res3.text();
    const m3 = html3.match(/window\.CONFIG\s*=\s*({[\s\S]*?});/);
    if (!m3) throw new Error('No CONFIG');
    const config = JSON.parse(m3[1]);
    if (!config?.apiToken) throw new Error('No apiToken');

    const metaUrl = config.api
      ? `${config.api}&api_token=${encodeURIComponent(config.apiToken)}`
      : `${config.streamBase}&season=${season || 1}&episode=${episode || 1}&stream_urls&api_token=${encodeURIComponent(config.apiToken)}`;

    const res4 = await fetchT(metaUrl, { Referer: fullPlayerUrl });
    dbg.s4 = res4.status;
    if (!res4.ok) throw new Error(`s4 HTTP ${res4.status}`);
    const meta = await res4.json();
    if (!meta?.data?.stream_urls) throw new Error('No stream_urls');

    const host = meta.data.stream_urls_api_host || 'saffronandsky.space';
    const res5 = await fetchT(`https://${host}/generate.php?api_token=${encodeURIComponent(config.apiToken)}`, {
      Referer: fullPlayerUrl,
    });
    dbg.s5 = res5.status;
    if (!res5.ok) throw new Error(`s5 HTTP ${res5.status}`);
    const token = (await res5.text()).trim();
    if (!token) throw new Error('Empty token');

    const tracks = [];
    const defaultSubs = Array.isArray(meta.default_subs) ? meta.default_subs : [];
    const enSub = defaultSubs.find((s) => String(s.lang || s.code || '').toLowerCase().includes('eng') || String(s.code || '').toLowerCase() === 'en');
    if (title) {
      let kuApi = `${CF_PROXY_BASE}/api/movie-sub?title=${encodeURIComponent(title)}&type=${isTv ? 'series' : 'movie'}`;
      if (isTv) kuApi += `&season=${season || 1}&ep=${episode || 1}`;
      if (enSub?.url) kuApi += `&enUrl=${encodeURIComponent(enSub.url)}`;
      tracks.push({ label: 'Kurdish (Sorani)', file: kuApi, srclang: 'ku', default: true });
    }
    for (const s of defaultSubs) {
      if (s?.url) {
        tracks.push({
          label: s.lang || s.code || 'English',
          file: `${CF_PROXY_BASE}/api/sub-proxy?url=${encodeURIComponent(s.url)}`,
          srclang: s.code || 'en',
        });
      }
    }

    const referer = `${playerOrigin}/`;

    // Plain array response
    if (Array.isArray(meta.data.stream_urls)) {
      const qualities = meta.data.stream_urls.map((u, i) => {
        const full = u.startsWith('http') ? u : `https://${host}${u}`;
        const rawUrl = full + (full.includes('?') ? '&' : '?') + 'token=' + token;
        return {
          quality: i === 0 ? 'Auto (1080p)' : `Backup ${i}`,
          url: `${CF_PROXY_BASE}/api/stream-m3u8?url=${encodeURIComponent(rawUrl)}&referer=${encodeURIComponent(referer)}`,
          rawUrl,
        };
      });
      return new Response(
        JSON.stringify({ success: true, streamUrl: qualities[0]?.url || '', qualities, tracks }),
        { status: 200, headers: CORS }
      );
    }

    // Encrypted rotating WASM response
    let wasmB64 = meta.vs?.wasm || '';
    if (!wasmB64 && meta.vs?.wasm_url) {
      const wKey = String(meta.vs.w || meta.vs.wasm_url);
      const cached = wasmCache.get(wKey);
      if (cached && Date.now() - cached.ts < 6 * 60 * 1000) {
        wasmB64 = cached.b64;
      } else {
        const wRes = await fetchT(meta.vs.wasm_url, { Referer: fullPlayerUrl });
        if (wRes.ok) {
          const buf = Buffer.from(await wRes.arrayBuffer());
          wasmB64 = buf.toString('base64');
          wasmCache.set(wKey, { b64: wasmB64, ts: Date.now() });
        }
      }
    }

    if (!wasmB64) throw new Error('No wasm decoder');

    return new Response(
      JSON.stringify({
        success: true,
        encryptedStreamUrls: meta.data.stream_urls,
        wasmB64,
        host,
        token,
        referer,
        proxyBase: CF_PROXY_BASE,
        tracks,
      }),
      { status: 200, headers: CORS }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ success: false, error: err.message, ...(isDebug ? { debug: dbg } : {}) }),
      { status: 200, headers: CORS }
    );
  }
};
