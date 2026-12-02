import { CORS_HEADERS, DEFAULT_UA, fetchWithTimeout, jsonResponse, normalizeVTT, textResponse, translateVTT } from '../utils.js';

function collectSubdlTracks(subdlData, cinemetaType, season, ep, cleanTitle) {
  const tracks = [];
  if (!subdlData?.status || !Array.isArray(subdlData.subtitles)) return tracks;

  for (const subItem of subdlData.subtitles) {
    if (!Array.isArray(subItem.unpack_files) || subItem.unpack_files.length === 0) continue;

    if (cinemetaType === 'series') {
      const reqSeason = parseInt(season, 10);
      const reqEp = parseInt(ep, 10);
      for (const upFile of subItem.unpack_files) {
        const fileSeason = upFile.season !== undefined ? parseInt(upFile.season, 10) : parseInt(subItem.season, 10);
        const fileEp = upFile.episode !== undefined ? parseInt(upFile.episode, 10) : parseInt(subItem.episode, 10);
        const fileName = (upFile.name || '').toLowerCase();
        const sPattern = `s${String(reqSeason).padStart(2, '0')}e${String(reqEp).padStart(2, '0')}`;
        const altPattern = `${reqSeason}x${String(reqEp).padStart(2, '0')}`;
        if ((fileSeason === reqSeason && fileEp === reqEp) || fileName.includes(sPattern) || fileName.includes(altPattern)) {
          tracks.push({
            release_name: subItem.release_name || upFile.name || cleanTitle,
            author: subItem.author || '',
            url: upFile.url,
          });
        }
      }
    } else {
      const upFile = subItem.unpack_files[0];
      if (upFile?.url) {
        tracks.push({
          release_name: subItem.release_name || subItem.name || cleanTitle,
          author: subItem.author || '',
          url: upFile.url,
        });
      }
    }
  }

  const seenUrls = new Set();
  return tracks.filter((t) => {
    if (seenUrls.has(t.url)) return false;
    seenUrls.add(t.url);
    return true;
  });
}

function buildSubResponse(vttText, totalTracks, source, trackName) {
  const headers = {
    ...CORS_HEADERS,
    'Content-Type': 'text/vtt; charset=utf-8',
    'Cache-Control': 'public, max-age=86400',
  };
  if (totalTracks !== undefined) {
    headers['Access-Control-Expose-Headers'] = 'X-Subtitle-Total-Tracks, X-Subtitle-Source, X-Subtitle-Track-Name';
    headers['X-Subtitle-Total-Tracks'] = String(totalTracks);
    headers['X-Subtitle-Source'] = source;
    headers['X-Subtitle-Track-Name'] = encodeURIComponent(trackName);
  }
  return new Response(vttText, { status: 200, headers });
}

export async function handleSubProxy(url) {
  const subTarget = url.searchParams.get('url');
  if (!subTarget) {
    return textResponse('Missing url', 400);
  }

  let origin = 'https://vidlink.pro';
  try {
    origin = new URL(subTarget).origin;
  } catch {}

  try {
    const response = await fetchWithTimeout(
      subTarget,
      { headers: { Referer: `${origin}/`, Origin: origin, 'User-Agent': DEFAULT_UA } },
      7000
    );
    if (!response.ok) {
      return Response.redirect(subTarget, 302);
    }

    const vtt = normalizeVTT(await response.text());
    return new Response(vtt, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/vtt; charset=utf-8',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (err) {
    return textResponse(err.message, 500);
  }
}

export async function handleMovieSub(request, url, env) {
  const rawTitle = url.searchParams.get('title');
  const rawType = url.searchParams.get('type') || 'movie';
  const cinemetaType = rawType === 'tv' || rawType === 'series' ? 'series' : 'movie';
  const season = url.searchParams.get('season') || '1';
  const ep = url.searchParams.get('ep') || '1';
  const targetLang = url.searchParams.get('lang') || 'ckb';
  const enUrl = url.searchParams.get('enUrl');
  const trackIndex = Math.max(0, parseInt(url.searchParams.get('track') || '0', 10));
  const subdlApiKey = env?.SUBDL_API_KEY || 'subdl_2L68yhBx3c0uQlMPHERfXvgmRKw89akcsNrEhp2SVvs';

  if (!rawTitle) {
    return jsonResponse({ error: 'Missing title' }, 400);
  }

  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const cachedRes = await cache.match(cacheKey);
  if (cachedRes) return cachedRes;

  try {
    const searchTitles = [
      rawTitle,
      rawTitle.replace(/\s*[\(\[\{].*?[\)\]\}]/g, '').trim(),
      rawTitle.replace(/[^a-zA-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(),
    ];

    let imdbId = null;
    for (const candidate of searchTitles) {
      if (!candidate) continue;
      try {
        const r1 = await fetchWithTimeout(
          `https://v3-cinemeta.strem.io/catalog/${cinemetaType}/top/search=${encodeURIComponent(candidate)}.json`,
          {},
          5000
        );
        const d1 = await r1.json();
        if (d1?.metas?.[0]?.imdb_id) {
          imdbId = d1.metas[0].imdb_id;
          break;
        }
      } catch {}
    }

    const cleanTitle = searchTitles[1] || rawTitle;

    if (targetLang === 'ckb' || targetLang === 'ku') {
      const candidateUrls = [
        `https://api.subdl.com/api/v1/subtitles?api_key=${subdlApiKey}&languages=KU&film_name=${encodeURIComponent(cleanTitle)}&unpack=1`,
      ];
      if (imdbId) {
        candidateUrls.push(`https://api.subdl.com/api/v1/subtitles?api_key=${subdlApiKey}&languages=KU&imdb_id=${imdbId}&unpack=1`);
      }

      let allTracks = [];
      for (const qUrl of candidateUrls) {
        try {
          const res = await fetchWithTimeout(qUrl, {}, 6000);
          allTracks = collectSubdlTracks(await res.json(), cinemetaType, season, ep, cleanTitle);
          if (allTracks.length > 0) break;
        } catch {}
      }

      if (allTracks.length > 0) {
        let chosen = null;
        let chosenText = null;
        let validCount = 0;

        for (const candidate of allTracks) {
          try {
            const fileRes = await fetchWithTimeout('https://dl.subdl.com' + candidate.url, {}, 7000);
            if (!fileRes.ok) continue;
            const rawText = await fileRes.text();
            const arCount = (rawText.match(/[\u0600-\u06FF]/g) || []).length;
            const enCount = (rawText.match(/[a-zA-Z]/g) || []).length;
            if (arCount < 20 || (enCount > 500 && arCount < enCount * 0.15)) continue;

            if (validCount === trackIndex) {
              chosen = candidate;
              chosenText = rawText;
              break;
            }
            if (!chosen) {
              chosen = candidate;
              chosenText = rawText;
            }
            validCount++;
          } catch {}
        }

        if (chosen && chosenText) {
          const trackName = (chosen.author ? `${chosen.author} - ` : '') + (chosen.release_name || `Track ${trackIndex + 1}`);
          const out = buildSubResponse(normalizeVTT(chosenText), allTracks.length, 'subdl-native', trackName);
          await cache.put(cacheKey, out.clone());
          return out;
        }
      }

      // Translation fallback from English subtitle
      let baseEnglishSrt = '';
      if (enUrl) {
        try {
          const enRes = await fetchWithTimeout(enUrl, { headers: { 'User-Agent': DEFAULT_UA } }, 6000);
          if (enRes.ok) baseEnglishSrt = await enRes.text();
        } catch {}
      }

      if (!baseEnglishSrt) {
        try {
          const enSearchUrl = `https://api.subdl.com/api/v1/subtitles?api_key=${subdlApiKey}&languages=EN&film_name=${encodeURIComponent(cleanTitle)}&unpack=1`;
          const enData = await (await fetchWithTimeout(enSearchUrl, {}, 5000)).json();
          if (enData?.status && Array.isArray(enData.subtitles)) {
            for (const item of enData.subtitles) {
              if (!item.unpack_files?.[0]?.url) continue;
              const fRes = await fetchWithTimeout('https://dl.subdl.com' + item.unpack_files[0].url, {}, 5000);
              if (!fRes.ok) continue;
              const txt = await fRes.text();
              const arCount = (txt.match(/[\u0600-\u06FF]/g) || []).length;
              const enCount = (txt.match(/[a-zA-Z]/g) || []).length;
              if (arCount > 10 && arCount > enCount * 0.1) continue;
              baseEnglishSrt = txt;
              break;
            }
          }
        } catch {}
      }

      if (baseEnglishSrt) {
        const kuVtt = await translateVTT(normalizeVTT(baseEnglishSrt), 'ckb');
        const out = buildSubResponse(kuVtt);
        await cache.put(cacheKey, out.clone());
        return out;
      }

      return jsonResponse({ error: 'No Kurdish subtitle found on SubDL', title: rawTitle }, 404);
    }

    if (targetLang === 'en' || targetLang === 'eng') {
      const candidateUrls = [
        `https://api.subdl.com/api/v1/subtitles?api_key=${subdlApiKey}&languages=EN&film_name=${encodeURIComponent(cleanTitle)}&unpack=1`,
      ];
      if (imdbId) {
        candidateUrls.push(`https://api.subdl.com/api/v1/subtitles?api_key=${subdlApiKey}&languages=EN&imdb_id=${imdbId}&unpack=1`);
      }

      let allTracks = [];
      for (const qUrl of candidateUrls) {
        try {
          const res = await fetchWithTimeout(qUrl, {}, 6000);
          allTracks = collectSubdlTracks(await res.json(), cinemetaType, season, ep, cleanTitle);
          if (allTracks.length > 0) break;
        } catch {}
      }

      if (allTracks.length > 0) {
        let chosen = null;
        let chosenText = null;
        let validCount = 0;

        for (const candidate of allTracks) {
          try {
            const fileRes = await fetchWithTimeout('https://dl.subdl.com' + candidate.url, {}, 7000);
            if (!fileRes.ok) continue;
            const rawText = await fileRes.text();
            const arCount = (rawText.match(/[\u0600-\u06FF]/g) || []).length;
            const enCount = (rawText.match(/[a-zA-Z]/g) || []).length;
            if (arCount > 10 && arCount > enCount * 0.1) continue;

            if (validCount === trackIndex) {
              chosen = candidate;
              chosenText = rawText;
              break;
            }
            if (!chosen) {
              chosen = candidate;
              chosenText = rawText;
            }
            validCount++;
          } catch {}
        }

        if (chosen && chosenText) {
          const trackName = (chosen.author ? `${chosen.author} - ` : '') + (chosen.release_name || `Track ${trackIndex + 1}`);
          const out = buildSubResponse(normalizeVTT(chosenText), allTracks.length, 'subdl-native', trackName);
          await cache.put(cacheKey, out.clone());
          return out;
        }
      }

      return jsonResponse({ error: 'No English subtitle found on SubDL', title: rawTitle }, 404);
    }

    return jsonResponse({ error: 'Unsupported language' }, 404);
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}
