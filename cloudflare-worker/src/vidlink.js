import './vidlink-engine/polyfills.js';
import './vidlink-engine/wasm_exec.js';
import fuWasm from './vidlink-engine/fu.wasm';
import vidsrcWasm from './vidsrc.wasm';
import nacl from 'tweetnacl';
import miraculousS6Cache from './miraculous_s6_cache.json';
import { DEFAULT_UA, fetchWithTimeout } from './utils.js';

const VIDLINK_REFERER = 'https://vidlink.pro/';
const VIDLINK_ORIGIN = 'https://vidlink.pro';

let wasmReadyPromise = null;
const streamCache = new Map();
const inflightStreams = new Map();
const textEncoder = new TextEncoder();

function toBytes(v) {
  if (v instanceof Uint8Array) return v;
  if (typeof v === 'string') return textEncoder.encode(v);
  if (ArrayBuffer.isView(v)) return new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  return new Uint8Array(v);
}

export async function ensureVidlinkWasm() {
  if (typeof globalThis.getAdv === 'function') return;
  if (!wasmReadyPromise) {
    wasmReadyPromise = (async () => {
      globalThis.sodium = {
        ready: Promise.resolve(),
        crypto_secretbox_easy(msg, nonce, key) {
          return nacl.secretbox(toBytes(msg), toBytes(nonce), toBytes(key));
        },
      };
      const go = new globalThis.Dm();
      const instance = await WebAssembly.instantiate(fuWasm, go.importObject);
      go.run(instance);
      const deadline = Date.now() + 2000;
      while (typeof globalThis.getAdv !== 'function' && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 10));
      }
      if (typeof globalThis.getAdv !== 'function') {
        throw new Error('Failed to initialize VidLink WASM token engine');
      }
    })();
  }
  return wasmReadyPromise;
}

export async function resolveVidlinkStream(id, season, episode) {
  if (String(id) === '65334' && parseInt(season, 10) >= 6) {
    throw new Error('Vidlink upstream misroutes Miraculous Season 6 to Season 4');
  }

  const cacheKey = `${id}_${season || ''}_${episode || ''}`;
  const cached = streamCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < 60 * 60 * 1000) {
    return cached.data;
  }

  if (inflightStreams.has(cacheKey)) {
    return inflightStreams.get(cacheKey);
  }

  const fetchPromise = (async () => {
    await ensureVidlinkWasm();
    const token = globalThis.getAdv(String(id));
    if (!token) throw new Error('Failed to generate stream token');

    const apiUrl = season
      ? `https://vidlink.pro/api/b/tv/${token}/${season}/${episode || 1}?multiLang=1`
      : `https://vidlink.pro/api/b/movie/${token}?multiLang=1`;

    let data = null;
    let lastErr = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 500 * attempt));
        }
        const res = await fetchWithTimeout(
          apiUrl,
          {
            headers: {
              Referer: VIDLINK_REFERER,
              Origin: VIDLINK_ORIGIN,
              'User-Agent': DEFAULT_UA,
            },
          },
          8000
        );

        if (res.status === 429) {
          lastErr = new Error('HTTP 429 rate limit');
          continue;
        }
        if (!res.ok) {
          lastErr = new Error(`VidLink API responded with HTTP ${res.status}`);
          continue;
        }

        const text = await res.text();
        if (!text || text.trim().startsWith('<')) {
          lastErr = new Error('Non-JSON response from upstream');
          continue;
        }
        data = JSON.parse(text);
        break;
      } catch (e) {
        lastErr = e;
      }
    }

    if (!data && lastErr) throw lastErr;
    if (data) {
      streamCache.set(cacheKey, { timestamp: Date.now(), data });
    }
    return data;
  })();

  inflightStreams.set(cacheKey, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    inflightStreams.delete(cacheKey);
  }
}

let cachedHostToken = { token: null, host: 'cedarchestcollectibles.space', expiresAt: 0 };

async function getMiraculousHostToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cachedHostToken.token && cachedHostToken.expiresAt - now > 180) {
    return cachedHostToken.token;
  }

  const tmdbId = '65334';
  const season = 6;
  const ep = 1;

  const res1 = await fetchWithTimeout(
    `https://vidsrc.sh/vs_src.php?type=tv&id=${tmdbId}&season=${season}&episode=${ep}`,
    {
      headers: {
        'User-Agent': DEFAULT_UA,
        Referer: `https://vidsrc.sh/embed/tv/${tmdbId}/${season}-${ep}`,
      },
    },
    7000
  );
  if (!res1.ok) return null;
  const data1 = await res1.json();
  if (!data1?.src) return null;

  const res2 = await fetchWithTimeout(
    data1.src,
    { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://vidsrc.sh/' } },
    7000
  );
  if (!res2.ok) return null;
  const html2 = await res2.text();
  const playerUrlMatch = html2.match(/"playerUrl":"([^"]+)"/);
  if (!playerUrlMatch) return null;

  const fullPlayerUrl = new URL(data1.src).origin + playerUrlMatch[1].replace(/\\u0026/g, '&');
  const res3 = await fetchWithTimeout(
    fullPlayerUrl,
    { headers: { 'User-Agent': DEFAULT_UA, Referer: data1.src } },
    7000
  );
  if (!res3.ok) return null;
  const html3 = await res3.text();
  const configMatch = html3.match(/window\.CONFIG\s*=\s*({[\s\S]*?});/);
  if (!configMatch) return null;
  const config = JSON.parse(configMatch[1]);
  if (!config?.apiToken) return null;

  const host = cachedHostToken.host || 'cedarchestcollectibles.space';
  const res5 = await fetchWithTimeout(
    `https://${host}/generate.php?api_token=${encodeURIComponent(config.apiToken)}`,
    { headers: { 'User-Agent': DEFAULT_UA, Referer: fullPlayerUrl } },
    7000
  );
  if (!res5.ok) return null;
  const token = (await res5.text()).trim();
  if (token) {
    cachedHostToken = { token, host, expiresAt: now + 3 * 3600 };
  }
  return token || null;
}

export async function resolveVidsrcShStream(tmdbId, season = null, episode = null, debugOut = null) {
  const step = (k, v) => { if (debugOut) debugOut[k] = v; };
  const isTv = Boolean(season);
  const vsSrcUrl = isTv
    ? `https://vidsrc.sh/vs_src.php?type=tv&id=${tmdbId}&season=${season}&episode=${episode || 1}`
    : `https://vidsrc.sh/vs_src.php?type=movie&id=${tmdbId}`;
  const refUrl = isTv
    ? `https://vidsrc.sh/embed/tv/${tmdbId}/${season}-${episode || 1}`
    : `https://vidsrc.sh/embed/movie/${tmdbId}`;

  const res1 = await fetchWithTimeout(vsSrcUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: refUrl } }, 7000);
  step('s1', res1.status);
  if (!res1.ok) return null;
  const data1 = await res1.json();
  if (!data1?.src) return null;

  const res2 = await fetchWithTimeout(
    data1.src,
    { headers: { 'User-Agent': DEFAULT_UA, Referer: 'https://vidsrc.sh/' } },
    7000
  );
  step('s2', res2.status);
  if (!res2.ok) return null;
  const html2 = await res2.text();
  const playerUrlMatch = html2.match(/"playerUrl":"([^"]+)"/);
  step('hasPlayerUrl', Boolean(playerUrlMatch));
  if (!playerUrlMatch) return null;

  const playerOrigin = new URL(data1.src).origin;
  const fullPlayerUrl = playerOrigin + playerUrlMatch[1].replace(/\\u0026/g, '&');
  const res3 = await fetchWithTimeout(
    fullPlayerUrl,
    { headers: { 'User-Agent': DEFAULT_UA, Referer: data1.src } },
    7000
  );
  step('s3', res3.status);
  if (!res3.ok) return null;
  const html3 = await res3.text();
  const configMatch = html3.match(/window\.CONFIG\s*=\s*({[\s\S]*?});/);
  step('hasConfig', Boolean(configMatch));
  if (!configMatch) return null;
  const config = JSON.parse(configMatch[1]);
  if (!config?.apiToken) return null;

  const metaUrl = config.api
    ? `${config.api}&api_token=${encodeURIComponent(config.apiToken)}`
    : `${config.streamBase}&season=${season}&episode=${episode || 1}&stream_urls&api_token=${encodeURIComponent(config.apiToken)}`;

  const res4 = await fetchWithTimeout(metaUrl, { headers: { 'User-Agent': DEFAULT_UA, Referer: fullPlayerUrl } }, 7000);
  step('s4', res4.status);
  if (!res4.ok) return null;
  const meta = await res4.json();
  step('hasUrls', Boolean(meta?.data?.stream_urls));
  if (!meta?.data?.stream_urls) return null;

  const inst = await WebAssembly.instantiate(vidsrcWasm, {});
  const ex = inst.exports;
  const binStr = atob(meta.data.stream_urls);
  const enc = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) enc[i] = binStr.charCodeAt(i);
  const ptr = ex.alloc(enc.length);
  new Uint8Array(ex.memory.buffer, ptr, enc.length).set(enc);
  const outLen = ex.decrypt(ptr, enc.length);
  const decrypted = new TextDecoder().decode(new Uint8Array(ex.memory.buffer, ptr + 12, outLen));
  const rawUrls = decrypted.split('\n').filter(Boolean);
  step('rawCount', rawUrls.length);
  if (rawUrls.length === 0) return null;

  const host = meta.data.stream_urls_api_host || 'saffronandsky.space';
  step('host', host);
  const res5 = await fetchWithTimeout(
    `https://${host}/generate.php?api_token=${encodeURIComponent(config.apiToken)}`,
    { headers: { 'User-Agent': DEFAULT_UA, Referer: fullPlayerUrl } },
    7000
  );
  step('s5', res5.status);
  if (!res5.ok) return null;
  const token = (await res5.text()).trim();
  step('hasTok', Boolean(token));
  if (!token) return null;

  const streams = rawUrls.map((u) => {
    const full = u.startsWith('http') ? u : `https://${host}${u}`;
    return full + (full.includes('?') ? '&' : '?') + 'token=' + token;
  });

  const tracks = (meta.default_subs || []).map((s) => ({
    label: s.lang || s.code || 'English',
    file: s.url,
    srclang: s.code || 'en',
  }));

  return {
    success: true,
    primaryStreamUrl: streams[0],
    referer: `${playerOrigin}/`,
    qualities: streams.map((url, i) => ({
      quality: i === 0 ? 'Auto (1080p)' : `Backup ${i}`,
      url,
      rawUrl: url,
    })),
    tracks,
  };
}

export async function resolveMiraculousS6Stream(episode = 1) {
  const ep = String(parseInt(episode, 10) || 1);
  const entry = miraculousS6Cache?.[ep];
  if (!entry || !entry.rawUrls || entry.rawUrls.length === 0) {
    return null;
  }

  const token = await getMiraculousHostToken();
  if (!token) return null;

  const host = entry.host || 'cedarchestcollectibles.space';
  const streams = entry.rawUrls.map((u) => {
    const full = u.startsWith('http') ? u : `https://${host}${u}`;
    return full + (full.includes('?') ? '&' : '?') + 'token=' + token;
  });

  return {
    success: true,
    primaryStreamUrl: streams[0],
    qualities: streams.map((url, i) => ({
      quality: i === 0 ? '1080p' : `Backup ${i}`,
      url,
      rawUrl: url,
    })),
    tracks: entry.tracks || [],
    token,
    host,
  };
}
