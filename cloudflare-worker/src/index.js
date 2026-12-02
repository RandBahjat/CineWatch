import { handleAnimeM3u8, handleAnimeSource, handleAnimeSub } from './routes/anime.js';
import { handleStream, handleStreamM3u8, handleStreamMedia } from './routes/media.js';
import { handleMovieSub, handleSubProxy } from './routes/subtitles.js';
import { CORS_HEADERS, jsonResponse } from './utils.js';

async function handleSendSms(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }
  try {
    const payload = (await request.json().catch(() => ({}))) || {};
    const sid = payload.accountSid || env?.TWILIO_ACCOUNT_SID || '';
    const token = payload.authToken || env?.TWILIO_AUTH_TOKEN || '';
    const from = payload.from || env?.TWILIO_FROM_PHONE || '';
    const to = payload.to;
    const msgBody = payload.body || '🎬 CineWatch: Your VIP subscription has been approved!';

    if (!to) {
      return jsonResponse({ error: 'Missing destination phone number' }, 400);
    }

    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;
    const formData = new URLSearchParams();
    formData.append('To', to);
    formData.append('From', from);
    formData.append('Body', msgBody);

    const twRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + btoa(`${sid}:${token}`),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    });

    const twData = await twRes.json();
    return jsonResponse(twData, twRes.status);
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);

    if (path === '/' || path === '/health') {
      return jsonResponse({ ok: true, service: 'cinewatch-api', runtime: 'cloudflare-workers' });
    }
    if (path === '/api/page-load') {
      return jsonResponse({ success: true });
    }
    if (path === '/api/send-sms') {
      return handleSendSms(request, env);
    }
    if (path === '/api/stream') {
      return handleStream(request, url, env);
    }
    if (path === '/api/stream-media') {
      return handleStreamMedia(request, url);
    }
    if (path === '/api/stream-m3u8') {
      return handleStreamM3u8(request, url);
    }
    if (path === '/api/anime-source') {
      return handleAnimeSource(request, url);
    }
    if (path === '/api/anime-m3u8') {
      return handleAnimeM3u8(request, url);
    }
    if (path === '/api/anime-sub') {
      return handleAnimeSub(request, url);
    }
    if (path === '/api/sub-proxy') {
      return handleSubProxy(url);
    }
    if (path === '/api/movie-sub') {
      return handleMovieSub(request, url, env);
    }

    return jsonResponse({ error: 'Not found', path }, 404);
  },
};
