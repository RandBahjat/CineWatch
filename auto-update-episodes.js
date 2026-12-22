/**
 * CineWatch Automatic Episode Publisher
 *
 * Checks all ongoing TV Series (via TVMaze) and Anime (via AniList + TVMaze)
 * for episodes whose release date/time has passed and automatically adds them
 * into series-data.js / anime-data.js, rebuilds slim indexes, bumps ?v= cache
 * tags in index.html & movie.js, and syncs cinewatch-app/.
 *
 * Runs automatically via GitHub Actions (.github/workflows/auto-episodes.yml)
 * or manually via: node auto-update-episodes.js [--dry-run]
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT_DIR = __dirname;
const APP_DIR = path.join(ROOT_DIR, "cinewatch-app");
const DRY_RUN = process.argv.includes("--dry-run");
const TODAY = new Date().toISOString().slice(0, 10);
const NOW_MS = Date.now();

function norm(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function stripHtml(str) {
  return String(str || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function timestampTag() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getFullYear() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    "_" +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) return null;
  return res.json().catch(() => null);
}

async function checkAndUpdateSeries() {
  global.window = {};
  delete require.cache[require.resolve(path.resolve(ROOT_DIR, "series-data.js"))];
  require(path.resolve(ROOT_DIR, "series-data.js"));
  const seriesList = Array.isArray(global.window._SERIES_DATA) ? global.window._SERIES_DATA : [];
  const addedLog = [];
  let modified = false;

  const twoYearsAgo = new Date(NOW_MS - 730 * 86400 * 1000).toISOString().slice(0, 10);

  for (const show of seriesList) {
    const seasons = Array.isArray(show.seasons) ? show.seasons : [];
    let maxAir = "";
    let maxSeason = 0;
    const existingKeys = new Set();

    for (const sn of seasons) {
      if (sn.season > maxSeason) maxSeason = sn.season;
      for (const ep of sn.episodes || []) {
        existingKeys.add(`${sn.season}-${ep.episode}`);
        if (ep.airDate && ep.airDate > maxAir) maxAir = ep.airDate;
      }
    }

    // Only check active / recent shows (aired within last 2 years or year >= 2025)
    if (Number(show.year || 0) < 2025 && (!maxAir || maxAir < twoYearsAgo)) continue;

    const cleanTitle = String(show.title || "").replace(/—/g, "-").trim();
    const searchQuery = cleanTitle.toLowerCase().startsWith("maxton hall") ? "Maxton Hall" : cleanTitle;
    const shows = await fetchJson(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(searchQuery)}`);
    if (!Array.isArray(shows) || shows.length === 0) continue;

    const targetNorm = norm(cleanTitle);
    const match = shows.find((x) => {
      const sn = norm(x.show?.name);
      const sy = x.show?.premiered ? parseInt(x.show.premiered.slice(0, 4), 10) : 0;
      return (
        (sn === targetNorm || sn.includes(targetNorm) || targetNorm.includes(sn)) &&
        (!sy || !show.year || Math.abs(sy - Number(show.year)) <= 1)
      );
    });
    if (!match || !match.show || !match.show.id) continue;
    if (match.show.status === "Ended") continue;

    const eps = await fetchJson(`https://api.tvmaze.com/shows/${match.show.id}/episodes`);
    if (!Array.isArray(eps) || eps.length === 0) continue;

    // Only add genuinely new episodes whose airstamp/airdate has already passed
    // and whose season is >= maxSeason (prevents re-adding paired episodes like SpongeBob S17)
    const newEps = eps.filter((ep) => {
      if (!ep.season || !ep.number || !ep.airdate) return false;
      if (ep.season < maxSeason) return false;
      if (existingKeys.has(`${ep.season}-${ep.number}`)) return false;
      if (ep.airstamp) {
        const ts = Date.parse(ep.airstamp);
        if (isNaN(ts) || ts > NOW_MS) return false;
      } else if (ep.airdate > TODAY) {
        return false;
      }
      // Must be strictly newer than the show's existing latest airDate for a new season,
      // or >= maxAir for a higher episode number in the same season
      if (maxAir && ep.season > maxSeason && ep.airdate <= maxAir) return false;
      if (maxAir && ep.airdate < maxAir) return false;
      return true;
    });

    if (newEps.length === 0) continue;

    for (const ep of newEps) {
      let seasonObj = seasons.find((s) => s.season === ep.season);
      if (!seasonObj) {
        seasonObj = { season: ep.season, episodes: [] };
        seasons.push(seasonObj);
        seasons.sort((a, b) => a.season - b.season);
      }
      const entry = {
        episode: ep.number,
        title: ep.name || `Episode ${ep.number}`,
        airDate: ep.airdate,
        duration: ep.runtime ? `${ep.runtime}m` : "45m",
        overview: stripHtml(ep.summary)
      };
      if (ep.rating && ep.rating.average) entry.rating = ep.rating.average;
      if (ep.image && (ep.image.original || ep.image.medium)) {
        entry.thumbnail = ep.image.original || ep.image.medium;
      }
      seasonObj.episodes.push(entry);
      seasonObj.episodes.sort((a, b) => a.episode - b.episode);
      existingKeys.add(`${ep.season}-${ep.number}`);
      addedLog.push(`${show.title} S${ep.season}E${ep.number} ("${entry.title}", ${ep.airdate})`);
      modified = true;
    }
  }

  if (modified && !DRY_RUN) {
    const out = `// CineWatch - Series Data (Auto-updated ${TODAY})\nwindow._SERIES_DATA = ${JSON.stringify(seriesList, null, 2)};\n`;
    fs.writeFileSync(path.join(ROOT_DIR, "series-data.js"), out, "utf8");
  }

  return { modified, addedLog };
}

async function checkAndUpdateAnime() {
  global.window = {};
  delete require.cache[require.resolve(path.resolve(ROOT_DIR, "anime-data.js"))];
  require(path.resolve(ROOT_DIR, "anime-data.js"));
  const animeList = Array.isArray(global.window._ANIME_DATA) ? global.window._ANIME_DATA : [];
  const addedLog = [];
  let modified = false;

  for (const anime of animeList) {
    const seasons = Array.isArray(anime.seasons) ? anime.seasons : [];
    if (seasons.length === 0) continue;
    const lastSeason = seasons[seasons.length - 1];
    const malId = lastSeason.malId || anime.malId;
    if (!malId) continue;

    // Only check anime that are recent (year >= 2024) or known long-running (One Piece)
    const isLongRunning = Number(malId) === 21 || Number(anime.year || 0) >= 2024 || Boolean(lastSeason.malId && lastSeason.malId !== anime.malId);
    if (!isLongRunning) continue;

    const query = `query ($idMal: Int) {
      Media(idMal: $idMal, type: ANIME) {
        status
        episodes
        duration
        nextAiringEpisode { episode airingAt }
      }
    }`;
    const al = await fetchJson("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { idMal: Number(malId) } })
    });
    const media = al?.data?.Media;
    if (!media) continue;

    // Determine latest aired episode number for this MAL entry
    let latestAired = 0;
    if (media.nextAiringEpisode && media.nextAiringEpisode.episode > 1) {
      latestAired = media.nextAiringEpisode.episode - 1;
    } else if (media.status === "FINISHED" && media.episodes) {
      latestAired = media.episodes;
    }
    if (!latestAired) continue;

    const eps = Array.isArray(lastSeason.episodes) ? lastSeason.episodes : [];
    const usesSeasonLocalNumbering = Boolean(lastSeason.malId && lastSeason.malId !== anime.malId);
    const currentMax = eps.reduce((m, e) => {
      const n = usesSeasonLocalNumbering ? (e.episode || 0) : (e.absoluteEpisode || e.episode || 0);
      return Math.max(m, n);
    }, 0);

    if (latestAired <= currentMax) continue;

    // Calculate current max absolute episode across all seasons
    let maxAbs = 0;
    for (const s of seasons) {
      for (const e of s.episodes || []) {
        maxAbs = Math.max(maxAbs, e.absoluteEpisode || e.episode || 0);
      }
    }

    for (let epNum = currentMax + 1; epNum <= latestAired; epNum++) {
      maxAbs++;
      const nextSeasonEp = usesSeasonLocalNumbering
        ? epNum
        : (eps.length ? (eps[eps.length - 1].episode || eps.length) + 1 : epNum);

      const newEp = {
        episode: nextSeasonEp,
        title: `Episode ${usesSeasonLocalNumbering ? epNum : maxAbs}`,
        absoluteEpisode: maxAbs,
        airDate: TODAY,
        duration: media.duration ? `${media.duration}m` : (anime.duration || "24m"),
        overview: ""
      };
      eps.push(newEp);
      addedLog.push(`${anime.title} S${lastSeason.season}E${nextSeasonEp} (abs ${maxAbs}, ${TODAY})`);
      modified = true;
    }
  }

  if (modified && !DRY_RUN) {
    const out = `// CineWatch - Anime Data (Auto-updated ${TODAY})\nwindow._ANIME_DATA = ${JSON.stringify(animeList, null, 2)};\n`;
    fs.writeFileSync(path.join(ROOT_DIR, "anime-data.js"), out, "utf8");
  }

  return { modified, addedLog };
}

function bumpVersionInFile(filePath, assetNames, versionTag) {
  if (!fs.existsSync(filePath) || assetNames.length === 0) return;
  let content = fs.readFileSync(filePath, "utf8");
  const original = content;
  for (const asset of assetNames) {
    const re = new RegExp(`(${escapeRegExp(asset)})(?:\\?v=[0-9A-Za-z_\\-]+)?`, "g");
    content = content.replace(re, `$1?v=${versionTag}`);
  }
  if (content !== original) {
    fs.writeFileSync(filePath, content, "utf8");
  }
}

async function main() {
  console.log(`=== CineWatch Auto-Episode Updater (${TODAY})${DRY_RUN ? " [DRY RUN]" : ""} ===`);
  const [seriesRes, animeRes] = await Promise.all([
    checkAndUpdateSeries(),
    checkAndUpdateAnime()
  ]);

  const allAdded = [...seriesRes.addedLog, ...animeRes.addedLog];
  if (allAdded.length === 0) {
    console.log("All ongoing series and anime are already up to date. Nothing to publish.");
    return;
  }

  console.log(`Found ${allAdded.length} new aired episode(s):`);
  allAdded.forEach((line) => console.log(`  + ${line}`));

  if (DRY_RUN) {
    console.log("Dry run complete — no files written.");
    return;
  }

  // Verify syntax before rebuilding indexes
  if (seriesRes.modified) {
    execFileSync(process.execPath, ["--check", path.join(ROOT_DIR, "series-data.js")], { stdio: "inherit" });
  }
  if (animeRes.modified) {
    execFileSync(process.execPath, ["--check", path.join(ROOT_DIR, "anime-data.js")], { stdio: "inherit" });
  }

  // Rebuild slim indexes
  execFileSync(process.execPath, [path.join(ROOT_DIR, "build-indexes.js")], {
    cwd: ROOT_DIR,
    stdio: "inherit"
  });

  // Bump ?v= cache tags in index.html & movie.js
  const vTag = timestampTag();
  const idxAssets = [];
  const lazyAssets = [];
  if (seriesRes.modified) {
    idxAssets.push("series-index.js");
    lazyAssets.push("series-data.js");
  }
  if (animeRes.modified) {
    idxAssets.push("anime-index.js");
    lazyAssets.push("anime-data.js");
  }
  if (lazyAssets.length > 0) {
    bumpVersionInFile(path.join(ROOT_DIR, "movie.js"), lazyAssets, vTag);
    idxAssets.push("movie.js");
  }
  bumpVersionInFile(path.join(ROOT_DIR, "index.html"), idxAssets, vTag);

  // Sync updated files to cinewatch-app/
  if (fs.existsSync(APP_DIR)) {
    const toSync = ["index.html", "movie.js", "series-data.js", "series-index.js", "anime-data.js", "anime-index.js"];
    for (const rel of toSync) {
      const src = path.join(ROOT_DIR, rel);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(APP_DIR, rel));
      }
    }
  }

  console.log(`Updated & synced successfully (?v=${vTag}).`);
}

main().catch((err) => {
  console.error("Auto-episode updater error:", err);
  process.exit(1);
});
