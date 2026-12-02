export const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS, POST',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Private-Network': 'true',
};

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

export function textResponse(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'text/plain; charset=utf-8',
      ...extraHeaders,
    },
  });
}

export function normalizeVTT(rawText) {
  let text = String(rawText || '');
  if (!text.toUpperCase().includes('WEBVTT')) {
    text = 'WEBVTT\n\n' + text.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  }
  return text.replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, '');
}

export function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

export async function translateVTT(vttText, targetLang) {
  if (!vttText || !targetLang) return vttText;

  const blocks = vttText.replace(/\r\n/g, '\n').split('\n\n');
  if (blocks.length <= 1) return vttText;

  const header = blocks[0];
  const parsed = [];

  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].trim();
    if (!block) continue;
    const lines = block.split('\n');
    if (lines.length >= 2 && lines[1].includes('-->')) {
      const text = lines.slice(2).join(' ').replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, '');
      parsed.push({ meta: lines.slice(0, 2).join('\n'), text });
    } else if (lines.length >= 1 && lines[0].includes('-->')) {
      const text = lines.slice(1).join(' ').replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, '');
      parsed.push({ meta: lines[0], text });
    } else {
      parsed.push({ meta: '', text: block.replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, '') });
    }
  }

  const chunks = [];
  let curTexts = [];
  let curLen = 0;
  for (const p of parsed) {
    if (curLen + p.text.length > 2500) {
      chunks.push(curTexts);
      curTexts = [];
      curLen = 0;
    }
    curTexts.push(p.text);
    curLen += p.text.length + 10;
  }
  if (curTexts.length > 0) chunks.push(curTexts);

  const translatedTexts = [];
  for (let c = 0; c < chunks.length; c++) {
    const chunk = chunks[c];
    let translatedChunk = null;
    const q = chunk.join(' \n ~|~ \n ');

    // Strategy 1: clients5.google.com
    try {
      const params = new URLSearchParams();
      params.append('q', q);
      const res = await fetchWithTimeout(
        `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=${encodeURIComponent(targetLang)}`,
        {
          method: 'POST',
          headers: {
            'User-Agent': DEFAULT_UA,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params,
        },
        8000
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data[0]) {
          const raw = typeof data[0] === 'string' ? data[0] : Array.isArray(data[0]) ? data[0][0] : '';
          if (raw) {
            const parts = raw.split(/~\|~/).map((s) => s.trim().replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, ''));
            if (parts.length > 0) translatedChunk = parts;
          }
        }
      }
    } catch {}

    // Strategy 2: translate.googleapis.com fallback
    if (!translatedChunk) {
      try {
        const params = new URLSearchParams();
        params.append('q', q);
        const res = await fetchWithTimeout(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t`,
          {
            method: 'POST',
            headers: { 'User-Agent': DEFAULT_UA },
            body: params,
          },
          8000
        );
        if (res.ok) {
          const data = await res.json();
          const combined = (data[0] || []).map((x) => x[0]).join('');
          const parts = combined.split(/~\|~/).map((s) => s.trim().replace(/<\/?(i|b|u|font|c|v)[^>]*>/gi, ''));
          if (parts.length > 0) translatedChunk = parts;
        }
      } catch {}
    }

    if (translatedChunk) {
      translatedTexts.push(...translatedChunk);
    } else {
      translatedTexts.push(...chunk);
    }
  }

  let outVTT = header + '\n\n';
  for (let i = 0; i < parsed.length; i++) {
    const p = parsed[i];
    const t = translatedTexts[i] || p.text;
    outVTT += p.meta ? `${p.meta}\n${t}\n\n` : `${t}\n\n`;
  }
  return outVTT.trim();
}
