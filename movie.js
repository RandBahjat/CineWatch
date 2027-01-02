// CineWatch Cloudflare Worker API Base
const CW_API_BASE = 'https://cinewatch-api.randbahjat88.workers.dev';

// Capture recovery hash immediately before Supabase clears it
if (window.location.hash.includes("type=recovery")) {
  window.CW_PENDING_RECOVERY = true;
}

function cwIsVerifiedOwner(userObj) {
  if (!userObj || typeof userObj !== 'object' || !userObj.email) return false;
  if (window.CW_API && typeof window.CW_API.isOwnerEmail === 'function') {
    return window.CW_API.isOwnerEmail(userObj.email);
  }
  return false;
}


/**
 * CineWatch - Pure Vanilla JavaScript (ES6+)
 * Feature-rich movie streaming platform logic
 */

// ==========================================
// 1. HIGHLIGHTS & TRENDING
// ==========================================
let FEATURED_TITLES = [
  "Harry Potter",
  "Avengers: Doomsday",
  "Dune: Part Three",
  "Jumanji: Open World ",
  "Batman: Knightfall Part 2: Knightquest",
  "The Man with the Bag",
  "Ebenezer",
  "Spider-Man: Brand New Day",
  "The Cat in the Hat",
  "Dexter: Resurrection",
  "The Oddyssey"
  
];
let TOP_10_TRENDING_TODAY = [
  "The Hunger Games: Sunrise on the Reaping",
  "Digger",
  "Harry Potter",
  "Avengers: Doomsday",
  "Ebenezer",
  "Dune: Part Three",
  "Spider-Man: Brand New Day",
  "The Odyssey",
  "THE FURTHER MIS-ADVENTURES OF CLIFF BOOTH",
  "Jumanji: Open World"
];
let TRENDING_THIS_WEEK_MOVIES = [
  "The Man with the Bag",
  "Avengers: Doomsday",
  "Street Fighter",
  "The Odyssey",
  "Spider-Man: Brand New Day",
  "Way of the Warrior Kid",
  "You Can See Everything",
  "The Social Reckoning",
  "Dune: Part Three",
  "ClayFace",
  "The Dog Stars",
  "A Dog's Perfect Christmas",
  "Obsession",
  "Wildwood"
];
let TRENDING_THIS_WEEK_SERIES = [
  "Harry Potter",
  "Dexter: Resurrection",
  "Frisco King",
  "Emily in Paris",
  "12 12 12",
  "Tulsa King",
  "From",
  "Signal",
  "One Piece(1999)",
  "Visionquest",
  "The Body",
];
const POPULAR_MOVIES = [
  "Spider-Man: Brand New Day",
  "The Hunger Games: Sunrise on the Reaping",
  "The Odysessey",
  "The Dark Knight",
  "Street Fighter",
  "Heart of the Beast",
  "Mutiny",
  "Verity",
  "The Runner",
  "Obsession",
  "Spider-Man: No Way Home",
  "Backrooms",
  "The Last House",
  "Drawn Together",
  "The Shawshank Redemption"
];
const POPULAR_SERIES = [
  "The Flash",
  "The Mentalist",
  "How I Met Your Mother",
  "Modern Family",
  "Reacher",
  "The Gentlemen",
  "Breaking Bad",
  "Law & Order: Special Victims Unit",
  "Ted Lasso",
  "House",
  "The Vampire Diaries",
  "The 100",
  "Silo",
  "Game of Thrones",
  "The Sopranos",
];
const POPULAR_ANIME = [
  "Attack on Titan",
  "Death Note",
  "Fullmetal Alchemist: Brotherhood (2009)",
  "One Punch Man",
  "Kimetsu no Yaiba",
  "Boku no Hero Academia",
  "Sword Art Online",
  "Hunter x Hunter ",
  "Naruto",
  "Jujutsu Kaisen",
 
];
let UPCOMING_MOVIES = ["Sonic the Hedgehog 4","Godzilla x Kong: Supernova","Spider-Man: Beyond the Spider-Verse"];

// Expose globally so apps & modules can sync seamlessly with movie.js
window.FEATURED_TITLES = FEATURED_TITLES;
window.TOP_10_TRENDING_TODAY = TOP_10_TRENDING_TODAY;
window.TRENDING_THIS_WEEK_MOVIES = TRENDING_THIS_WEEK_MOVIES;
window.TRENDING_THIS_WEEK_SERIES = TRENDING_THIS_WEEK_SERIES;
window.POPULAR_MOVIES = POPULAR_MOVIES;
window.POPULAR_SERIES = POPULAR_SERIES;
window.POPULAR_ANIME = POPULAR_ANIME;
window.UPCOMING_MOVIES = UPCOMING_MOVIES;

// ==========================================
// 2. MOVIE DATABASE
// ==========================================
let MOVIES = [];

function extractYouTubeId(urlOrId) {
  if (!urlOrId) return null;
  const str = String(urlOrId).trim();
  if (!str) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
  const match = str.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/)|themoviedb\.org\/video\/play\?(?:.+&)?key=)([\w-]{11})/i);
  return match && match[1] ? match[1] : null;
}

function translateGenre(genre) {
  const cookies = document.cookie || '';
  const isSorani = cookies.includes('googtrans=/en/ckb');
  const isArabic = cookies.includes('googtrans=/en/ar');
  if (isSorani) {
    if (genre === 'all') return 'هەموو جۆرەکان';
    if (genre === 'Action') return 'ئاکشن';
    if (genre === 'Adventure') return 'سەرکێشی';
    if (genre === 'Animation') return 'ئەنیمەیشن';
    if (genre === 'Comedy') return 'کۆمیدی';
    if (genre === 'Crime') return 'تاوانکاری';
    if (genre === 'Drama') return 'دراما';
    if (genre === 'Family') return 'خێزانی';
    if (genre === 'Kids') return 'منداڵان';
    if (genre === 'History') return 'مێژوویی';
    if (genre === 'Fantasy') return 'فانتازیا';
    if (genre === 'Horror') return 'ترسناک';
    if (genre === 'Mystery') return 'نهێنی';
    if (genre === 'Romance') return 'ڕۆمانسی';
    if (genre === 'Sci-Fi' || genre === 'Science-Fiction' || genre === 'Science Fiction') return 'خەیاڵی زانستی';
    if (genre === 'Thriller') return 'هەستبزوێن';
    if (genre === 'War') return 'جەنگ';
  }
  if (isArabic) {
    if (genre === 'all') return 'جميع الأنواع';
    if (genre === 'Action') return 'أكشن';
    if (genre === 'Adventure') return 'مغامرة';
    if (genre === 'Animation') return 'رسوم متحركة';
    if (genre === 'Comedy') return 'كوميديا';
    if (genre === 'Crime') return 'جريمة';
    if (genre === 'Drama') return 'دراما';
    if (genre === 'Family') return 'عائلي';
    if (genre === 'Kids') return 'أطفال';
    if (genre === 'History') return 'تاريخي';
    if (genre === 'Fantasy') return 'خيال';
    if (genre === 'Horror') return 'رعب';
    if (genre === 'Mystery') return 'غموض';
    if (genre === 'Romance') return 'رومانسي';
    if (genre === 'Sci-Fi' || genre === 'Science-Fiction' || genre === 'Science Fiction') return 'خيال علمي';
    if (genre === 'Thriller') return 'إثارة';
    if (genre === 'War') return 'حرب';
  }
  return genre;
}

function formatNumber(val) {
  if (val == null) return '';
  const str = String(val);
  const cookies = document.cookie || '';
  const isSorani = cookies.includes('googtrans=/en/ckb');
  if (!isSorani) return str;
  return str.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
}

function formatMediaType(type) {
  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');
  if (isCkb) {
    if (type === 'TV Show' || type === 'Series') return 'زنجیرە';
    if (type === 'Anime') return 'ئەنیمێ';
    return 'فیلم';
  }
  if (isAr) {
    if (type === 'TV Show' || type === 'Series') return 'مسلسل';
    if (type === 'Anime') return 'أنمي';
    return 'فيلم';
  }
  return type;
}

function getLocalizedTitle(item) {
  if (!item) return { text: "", isKurdish: true };
  return { text: item.title || "", isKurdish: true };
}

function formatRating(rating) {
  if (rating === null || rating === undefined || rating === '') return '';
  const str = String(rating).trim();
  if (!str) return '';
  // If it's a non-numeric string (e.g. "TBR", "TBD", "NR", etc.), show it exactly as written in code
  if (isNaN(Number(str))) {
    return str;
  }
  const cookies = document.cookie || '';
  const isSorani = cookies.includes('googtrans=/en/ckb');
  if (!isSorani) return str;
  // Convert digits to Kurdish / Eastern-Arabic numerals: ٠١٢٣٤٥٦٧٨٩
  return str.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
}

function getLocalizedOverview(item) {
  if (!item) return { text: "", isKurdish: false };
  const cookies = document.cookie || '';
  const isSorani = cookies.includes('googtrans=/en/ckb');
  if (isSorani && item.overviewKurdish) {
    return { text: item.overviewKurdish, isKurdish: true };
  }
  return { text: item.overview || "", isKurdish: false };
}

function setOverviewElement(el, info) {
  if (!el) return;
  if (info && info.text) {
    el.textContent = info.text;
    el.classList.remove("hidden");
    if (info.isKurdish) {
      el.classList.add("notranslate");
      el.setAttribute("translate", "no");
    } else {
      el.classList.remove("notranslate");
      el.removeAttribute("translate");
    }
  } else {
    el.classList.add("hidden");
  }
}

// High-speed title query memoization cache
const _titleQueryCache = new Map();
function normalizeTitleLookupStr(s) {
  return String(s || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/&/g, ' and ')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\bwhispher\b/g, 'whisper')
    .replace(/\boddyssey\b/g, 'odyssey');
}

function parseTitleQuery(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  let cached = _titleQueryCache.get(q);
  if (cached) return cached;

  const normFull = normalizeTitleLookupStr(q);
  let queryYear = null;
  let strippedTitle = q;

  // Only treat trailing parenthesized years or trailing realistic release years (1920..2035) as year filters;
  // keep numbers like "2099" in "Blade Runner 2099" in normFull so numbered titles always match cleanly.
  const bracketYear = q.match(/\s*[\(\[\{]\s*(19[2-9]\d|20[0-3]\d)\s*[\)\]\}]\s*$/);
  if (bracketYear) {
    queryYear = bracketYear[1];
    strippedTitle = q.slice(0, bracketYear.index).trim();
  } else {
    const trailingYear = q.match(/^(.+?)\s+(19[2-9]\d|20[0-3]\d)\s*$/);
    if (trailingYear) {
      queryYear = trailingYear[2];
      strippedTitle = trailingYear[1].trim();
    }
  }

  const normQuery = normalizeTitleLookupStr(strippedTitle) || normFull;
  cached = { q, queryYear, normQuery, normFull };
  _titleQueryCache.set(q, cached);
  return cached;
}

function matchMediaTitle(item, query) {
  if (!item || !query) return false;
  const parsed = typeof query === 'object' && query.normQuery !== undefined ? query : parseTitleQuery(query);
  if (!parsed) return false;
  const { q, queryYear, normQuery, normFull } = parsed;

  const itemId = item._normId || (item.id ? String(item.id).trim().toLowerCase() : '');
  if (itemId && itemId === q) return true;

  const itemYear = item._yearStr || (item.year ? String(item.year).trim() : '');
  const normItem = item._normTitle || normalizeTitleLookupStr(item.title);
  const normItemBase = item._normBase || normalizeTitleLookupStr(String(item.title || '').replace(/\s*\([^)]*\)/g, ' '));

  // Always check full unstripped title first so titles like "Blade Runner 2099", "1917", or "Wonder Woman 1984" match directly
  if (normFull && (normFull === normItem || (normItemBase && normFull === normItemBase))) return true;

  if (queryYear) {
    if ((normQuery === normItem || (normItemBase && normQuery === normItemBase)) && itemYear === queryYear) return true;
    if (itemId && itemId === (normQuery.replace(/\s+/g, '-') + '-' + queryYear)) return true;
    return false;
  }

  if (normQuery === normItem || (normItemBase && normQuery === normItemBase) || (item.title && item.title.toLowerCase() === q)) return true;
  return false;
}

function getMediaListIndex(item, list) {
  if (!item || !Array.isArray(list)) return 999;
  for (let i = 0; i < list.length; i++) {
    if (matchMediaTitle(item, list[i])) return i;
  }
  return 999;
}

// O(1) Fast Media Lookup Indexes
const MOVIE_ID_MAP = new Map();
const MOVIE_SLUG_MAP = new Map();

function buildMovieLookupMaps() {
  MOVIE_ID_MAP.clear();
  MOVIE_SLUG_MAP.clear();
  if (Array.isArray(MOVIES)) {
    for (let i = 0; i < MOVIES.length; i++) {
      const m = MOVIES[i];
      if (m.id) {
        const lowerId = String(m.id).toLowerCase();
        MOVIE_ID_MAP.set(lowerId, m);
        MOVIE_SLUG_MAP.set(lowerId.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), m);
        MOVIE_SLUG_MAP.set(lowerId.replace(/[^a-z0-9]/g, ''), m);
      }
      if (m.title) {
        const lowerTitle = String(m.title).toLowerCase().trim();
        if (!MOVIE_ID_MAP.has(lowerTitle)) MOVIE_ID_MAP.set(lowerTitle, m);
        const titleSlug = lowerTitle.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!MOVIE_SLUG_MAP.has(titleSlug)) MOVIE_SLUG_MAP.set(titleSlug, m);
        MOVIE_SLUG_MAP.set(lowerTitle.replace(/[^a-z0-9]/g, ''), m);
      }
      if (m.videoUrl) MOVIE_ID_MAP.set(String(m.videoUrl), m);
      if (m.cinesrcId) MOVIE_ID_MAP.set(String(m.cinesrcId), m);
    }
  }

  }

function findMovieByIdOrTitle(identifier) {
  if (!identifier || identifier === 'undefined' || identifier === 'null') return null;
  const raw = String(identifier).trim();
  const lower = raw.toLowerCase();

  // 1. Direct O(1) exact match
  if (MOVIE_ID_MAP.has(raw)) return MOVIE_ID_MAP.get(raw);
  if (MOVIE_ID_MAP.has(lower)) return MOVIE_ID_MAP.get(lower);

  // 2. Direct O(1) slug match
  const slug = lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (MOVIE_SLUG_MAP.has(slug)) return MOVIE_SLUG_MAP.get(slug);

  // 2b. Direct alphanumeric match
  const stripped = lower.replace(/[^a-z0-9]/g, '');
  if (MOVIE_SLUG_MAP.has(stripped)) return MOVIE_SLUG_MAP.get(stripped);

  // 3. Fallback linear scan strictly in MOVIES
  return (Array.isArray(MOVIES) && MOVIES.find(m => 
    (m.id && m.id.toLowerCase() === lower) || 
    (m.title && m.title.toLowerCase().trim() === lower) ||
    (m.id && m.id.toLowerCase().replace(/[^a-z0-9]/g, '') === stripped) ||
    (m.title && m.title.toLowerCase().replace(/[^a-z0-9]/g, '') === stripped)
  )) || null;
}

// ==========================================
// 4K ULTRA HD CATALOG & INDEPENDENT LOOKUPS
// ==========================================
let FOURK_CATALOG = [];
const FOURK_ID_MAP = new Map();
const FOURK_SLUG_MAP = new Map();

function build4kLookupMaps() {
  FOURK_ID_MAP.clear();
  FOURK_SLUG_MAP.clear();
  for (let i = 0; i < FOURK_CATALOG.length; i++) {
    const f = FOURK_CATALOG[i];
    if (!f) continue;
    if (f.id) {
      const lowerId = String(f.id).toLowerCase().trim();
      FOURK_ID_MAP.set(lowerId, f);
      FOURK_SLUG_MAP.set(lowerId.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), f);
      FOURK_SLUG_MAP.set(lowerId.replace(/[^a-z0-9]/g, ''), f);
      if (f.year) {
        const withoutYear = lowerId.replace(new RegExp(`-${f.year}$`), '');
        FOURK_ID_MAP.set(withoutYear, f);
        FOURK_SLUG_MAP.set(withoutYear, f);
        const withYear = lowerId.endsWith(`-${f.year}`) ? lowerId : `${lowerId}-${f.year}`;
        FOURK_ID_MAP.set(withYear, f);
        FOURK_SLUG_MAP.set(withYear, f);
      }
    }
    if (f.title) {
      const lowerTitle = String(f.title).toLowerCase().trim();
      if (!FOURK_ID_MAP.has(lowerTitle)) FOURK_ID_MAP.set(lowerTitle, f);
      const titleSlug = lowerTitle.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!FOURK_SLUG_MAP.has(titleSlug)) FOURK_SLUG_MAP.set(titleSlug, f);
      FOURK_SLUG_MAP.set(lowerTitle.replace(/[^a-z0-9]/g, ''), f);
      if (f.year) {
        const titleWithYear = `${titleSlug}-${f.year}`;
        FOURK_ID_MAP.set(titleWithYear, f);
        FOURK_SLUG_MAP.set(titleWithYear, f);
      }
    }
    if (f.videoUrl) FOURK_ID_MAP.set(String(f.videoUrl), f);
  }
}

function find4kByIdOrTitle(identifier) {
  if (!identifier || identifier === 'undefined' || identifier === 'null') return null;
  const raw = String(identifier).trim();
  const lower = raw.toLowerCase();
  const slug = lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const stripped = lower.replace(/[^a-z0-9]/g, '');

  if (FOURK_ID_MAP.has(raw)) return FOURK_ID_MAP.get(raw);
  if (FOURK_ID_MAP.has(lower)) return FOURK_ID_MAP.get(lower);
  if (FOURK_SLUG_MAP.has(slug)) return FOURK_SLUG_MAP.get(slug);
  if (FOURK_SLUG_MAP.has(stripped)) return FOURK_SLUG_MAP.get(stripped);

  const found = (Array.isArray(FOURK_CATALOG) && FOURK_CATALOG.find(f => 
    (f.id && f.id.toLowerCase() === lower) || 
    (f.title && f.title.toLowerCase().trim() === lower) ||
    (f.id && f.id.toLowerCase().replace(/[^a-z0-9]/g, '') === stripped) ||
    (f.title && f.title.toLowerCase().replace(/[^a-z0-9]/g, '') === stripped)
  )) || null;
  if (found) return found;

  if (typeof window !== 'undefined' && Array.isArray(window._FOURK_DATA)) {
    const rawMatch = window._FOURK_DATA.find(f => 
      (f.id && f.id.toLowerCase() === lower) || 
      (f.title && f.title.toLowerCase().trim() === lower) ||
      (f.id && f.id.toLowerCase().replace(/[^a-z0-9]/g, '') === stripped) ||
      (f.title && f.title.toLowerCase().replace(/[^a-z0-9]/g, '') === stripped)
    );
    if (rawMatch) return rawMatch;
  }

  return null;
}
window.find4kByIdOrTitle = find4kByIdOrTitle;

function titleEditDistance(a, b, maxDist = 2) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function getMoviesFromList(list, filterFn) {
  if (!Array.isArray(list) || !Array.isArray(MOVIES)) return [];
  const results = [];
  const seenIds = new Set();
  const extractDigits = (s) => String(s || '').replace(/[^0-9]+/g, ' ').trim();

  for (let i = 0; i < list.length; i++) {
    const query = list[i];
    const parsed = parseTitleQuery(query);
    if (!parsed) continue;
    const exactMatches = MOVIES.filter(m => matchMediaTitle(m, parsed));
    let match = exactMatches.find(m => {
      const id = m.id || (m.title + '-' + (m.year || ''));
      if (seenIds.has(id)) return false;
      if (filterFn && !filterFn(m)) return false;
      return true;
    });
    // Fallback: if not found with type filter, search without filter so curated titles in code are never discarded
    if (!match && filterFn) {
      match = exactMatches.find(m => {
        const id = m.id || (m.title + '-' + (m.year || ''));
        return !seenIds.has(id);
      });
    }
    // Second fallback: forgive minor spelling typos (1-2 chars) ONLY when no exact match exists anywhere in catalog
    // and never across differing numbers/years (e.g. "2099" must never match "2049" or "Part 2" match "Part 3").
    if (!match && exactMatches.length === 0 && parsed.normFull && parsed.normFull.length >= 5) {
      const queryDigits = extractDigits(parsed.normFull);
      let bestDist = 3;
      for (let j = 0; j < MOVIES.length; j++) {
        const m = MOVIES[j];
        const id = m.id || (m.title + '-' + (m.year || ''));
        if (seenIds.has(id)) continue;
        const candNorm = m._normTitle || normalizeTitleLookupStr(m.title);
        if (!candNorm) continue;
        if (extractDigits(candNorm) !== queryDigits) continue;
        const d = titleEditDistance(parsed.normFull, candNorm, 2);
        if (d < bestDist) {
          bestDist = d;
          match = m;
          if (d === 1 && (!filterFn || filterFn(m))) break;
        }
      }
    }
    if (match) {
      const id = match.id || (match.title + '-' + (match.year || ''));
      seenIds.add(id);
      results.push(match);
    }
  }

  return results;
}

// ── Performance Helpers: TMDB Responsive Resizing + On-Demand Catalog & Player Loaders ──
function cwOptimizeTmdbImg(url, size = "w500") {
  if (!url || typeof url !== "string") return "";
  if (url.includes("image.tmdb.org/t/p/original/")) {
    return url.replace("image.tmdb.org/t/p/original/", `image.tmdb.org/t/p/${size}/`);
  }
  return url;
}

const _cwScriptPromises = {};
function cwLoadScriptOnce(src) {
  if (_cwScriptPromises[src]) return _cwScriptPromises[src];
  _cwScriptPromises[src] = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => {
      delete _cwScriptPromises[src];
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(s);
  });
  return _cwScriptPromises[src];
}

async function cwEnsurePlayerLibs() {
  const tasks = [];
  if (typeof window.Hls === "undefined") {
    tasks.push(cwLoadScriptOnce("https://cdn.jsdelivr.net/npm/hls.js@latest").catch(() => false));
  }
  if (typeof window.Artplayer === "undefined") {
    tasks.push(cwLoadScriptOnce("https://cdn.jsdelivr.net/npm/artplayer/dist/artplayer.js").catch(() => false));
  }
  if (tasks.length > 0) await Promise.all(tasks);
}

async function cwEnsureFullCatalogFor(movie) {
  if (!movie || !movie._needsFullSeasons) return;
  const isAnime = Boolean(movie.isAnime || String(movie.type || "").toLowerCase() === "anime");
  if (isAnime && window._ANIME_INDEX_ONLY) {
    await cwLoadScriptOnce("anime-data.js?v=20270102_201033");
    window._ANIME_INDEX_ONLY = false;
    const fullList = Array.isArray(window._ANIME_DATA) ? window._ANIME_DATA : [];
    const byKey = new Map();
    fullList.forEach((item) => {
      if (!item) return;
      if (item.id) byKey.set(String(item.id).toLowerCase(), item);
      if (item.title) byKey.set(`${String(item.title).trim().toLowerCase()}|${item.year || ""}`, item);
      if (item.title) byKey.set(String(item.title).trim().toLowerCase(), item);
    });
    MOVIES.forEach((m) => {
      if (!m || !m.isAnime || !m._needsFullSeasons) return;
      const match = byKey.get(String(m.id || "").toLowerCase())
        || byKey.get(`${String(m.title || "").trim().toLowerCase()}|${m.year || ""}`)
        || byKey.get(String(m.title || "").trim().toLowerCase());
      if (match && Array.isArray(match.seasons)) {
        m.seasons = match.seasons;
        m._needsFullSeasons = false;
      }
    });
  } else if (!isAnime && window._SERIES_INDEX_ONLY) {
    await cwLoadScriptOnce("series-data.js?v=20270102_201033");
    window._SERIES_INDEX_ONLY = false;
    const fullList = Array.isArray(window._SERIES_DATA) ? window._SERIES_DATA : [];
    const byKey = new Map();
    fullList.forEach((item) => {
      if (!item) return;
      if (item.id) byKey.set(String(item.id).toLowerCase(), item);
      if (item.title) byKey.set(`${String(item.title).trim().toLowerCase()}|${item.year || ""}`, item);
      if (item.title) byKey.set(String(item.title).trim().toLowerCase(), item);
    });
    MOVIES.forEach((m) => {
      if (!m || m.isAnime || !m._needsFullSeasons) return;
      const match = byKey.get(String(m.id || "").toLowerCase())
        || byKey.get(`${String(m.title || "").trim().toLowerCase()}|${m.year || ""}`)
        || byKey.get(String(m.title || "").trim().toLowerCase());
      if (match && Array.isArray(match.seasons)) {
        m.seasons = match.seasons;
        m._needsFullSeasons = false;
      }
    });
  }
}

async function loadMediaFromAPI() {
  try {
    const rawMovies = window._MOVIES_DATA || [];
    const rawSeries = window._SERIES_DATA || [];
    const rawAnime = window._ANIME_DATA || [];
    const rawFourK = window._FOURK_DATA || [];

    const allMedia = [];

    function normalizeItem(m, fallbackType, forceAnime = false) {
      if (!m) return;
      if (!m.id) {
        m.id = (m.title || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (m.year ? '-' + m.year : '');
      }

      if (forceAnime) {
        m.isAnime = true;
        m.type = m.type || 'Anime';
      } else if (!m.type) {
        m.type = fallbackType;
      } else {
        const t = String(m.type).trim();
        if (/^(movie|film)$/i.test(t)) m.type = 'Movie';
        else if (/^(tv|tv show|series|show)$/i.test(t)) m.type = 'TV Show';
      }

      // Pre-normalized matching fields for fast lookups
      const rawTitle = String(m.title || '').trim();
      m._normTitle = normalizeTitleLookupStr(rawTitle);
      m._normBase = normalizeTitleLookupStr(rawTitle.replace(/\s*\([^)]*\)/g, ' '));
      m._normId = m.id ? String(m.id).trim().toLowerCase() : '';
      m._yearStr = m.year ? String(m.year).trim() : '';

      // Image normalization & cross-fallbacks
      if (!m.poster && m.image) m.poster = m.image;
      if (!m.backdrop && m.banner) m.backdrop = m.banner;
      if (!m.poster && m.backdrop) m.poster = m.backdrop;
      if (!m.backdrop && m.poster) m.backdrop = m.poster;

      // Year normalization
      if (!m.year && m.releaseDate) {
        const y = parseInt(String(m.releaseDate).slice(0, 4), 10);
        if (!isNaN(y)) m.year = y;
      }

      // Genres normalization
      if (!m.genres && m.genre) {
        m.genres = typeof m.genre === 'string' ? m.genre.split(',').map(g => g.trim()) : [m.genre];
      }
      if (!Array.isArray(m.genres)) m.genres = [];

      // Standard movies catalog: independent of 4K
      m.is4k = false;
      m.has4k = false;
      m.from4kSection = false;

      // Series duration label
      const isTv = String(m.type || '').toLowerCase() === 'tv show' || String(m.type || '').toLowerCase() === 'series' || (Array.isArray(m.seasons) && m.seasons.length > 0);
      if (isTv && m.seasons && m.seasons.length) {
        m.duration = `${m.seasons.length} Season${m.seasons.length > 1 ? 's' : ''}`;
      }

      allMedia.push(m);
    }

    // Ingest movies, series, and anime strictly from their own data files
    for (let i = 0; i < rawMovies.length; i++) normalizeItem(rawMovies[i], 'Movie', false);
    for (let i = 0; i < rawSeries.length; i++) normalizeItem(rawSeries[i], 'TV Show', false);
    for (let i = 0; i < rawAnime.length; i++) normalizeItem(rawAnime[i], 'Anime', true);

    MOVIES = allMedia;
    window.MOVIES = MOVIES;

    // Apply featured / trending flags strictly according to active code lists
    const activeFeatured =
      Array.isArray(window.FEATURED_TITLES) && window.FEATURED_TITLES.length > 0
        ? window.FEATURED_TITLES
        : FEATURED_TITLES;
    for (let i = 0; i < MOVIES.length; i++) {
      const m = MOVIES[i];
      m.featured = activeFeatured.some(t => matchMediaTitle(m, t));
      m.trending = TRENDING_THIS_WEEK_MOVIES.some(t => matchMediaTitle(m, t)) || TRENDING_THIS_WEEK_SERIES.some(t => matchMediaTitle(m, t)) || TOP_10_TRENDING_TODAY.some(t => matchMediaTitle(m, t));
    }

    // Build O(1) fast lookup index
    buildMovieLookupMaps();

    // 2. Ingest 4K catalog completely independently from fourk-data.js
    FOURK_CATALOG = [];
    for (let i = 0; i < rawFourK.length; i++) {
      const src = rawFourK[i];
      if (!src) continue;
      const f = { ...src };
      if (!f.id) {
        f.id = (f.title || 'untitled-4k').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (f.year ? '-' + f.year : '');
      }
      f.type = f.type || 'Movie';
      f.is4k = true;
      f.from4kSection = true;
      if (!f.poster && f.image) f.poster = f.image;
      if (!f.backdrop && f.banner) f.backdrop = f.banner;
      if (!f.poster && f.backdrop) f.poster = f.backdrop;
      if (!f.backdrop && f.poster) f.backdrop = f.poster;
      if (!f.genres && f.genre) {
        f.genres = typeof f.genre === 'string' ? f.genre.split(',').map(g => g.trim()) : [f.genre];
      }
      if (!Array.isArray(f.genres)) f.genres = [];
      FOURK_CATALOG.push(f);
    }
    window.FOURK_CATALOG = FOURK_CATALOG;
    build4kLookupMaps();

    if (MOVIES.length === 0) {
      console.warn('CineWatch: No media data found in local files.');
    }
  } catch (err) {
    console.error('CineWatch: Failed to load media from local files:', err);
  }
}


// ==========================================
// 1b. HERO BANNER SETTINGS  (EDIT THIS SECTION)
// ==========================================
// How long each featured movie stays on screen before rotating (ms).
// Set to a very large number (e.g. 999999999) to effectively disable
// auto-rotation while you're testing edits.
const HERO_ROTATE_INTERVAL_MS = 10000;

// How many cards to show per page in the Movies / Series browse views
const BROWSE_PAGE_SIZE = 20;

// ==========================================
// 2. STATE & STORAGE MANAGEMENT
// ==========================================
var KEYS = {
  USER: "cinewatch_user",
  FAVORITES: "cinewatch_favorites",
  CONTINUE: "cinewatch_continue_watching",
  WATCH_HISTORY: "cinewatch_watch_history",
};

var state = {
  user: null,
  favorites: [],
  continueWatching: {},
  watchHistory: [],
  isCwSelectionMode: false,
  cwSelectedItems: new Set(),
  currentHeroIndex: 0,
  heroInterval: null,
  activeGenre: "all",
  activeView: "home",
  currentPlayingMovie: null,
  episodeSortOrder: "asc",
  // Browse section pagination & filter state
  moviesPage: 1,
  moviesFilter: "all",
  seriesPage: 1,
  seriesFilter: "all",
  animePage: 1,
  animeFilter: "all",
  actorsPage: 1,
  actorsFilter: "all",
  actorsSort: "popular",
  actorsLetter: "",
  actorsSearch: "",
  selectedActor: null,
  searchFilter: "all",
};

// initialHeroState no longer needed since we use a physical DOM track

// Storage Helpers
function loadState() {
  try {
    let savedUser = sessionStorage.getItem(KEYS.USER) || localStorage.getItem(KEYS.USER) || localStorage.getItem('cinewatch_user') || localStorage.getItem('cw_user');
    let userObj = null;
    if (savedUser) {
      try { userObj = typeof savedUser === 'string' ? JSON.parse(savedUser) : savedUser; } catch(e) {}
    }

    if (userObj && userObj.id === 'rand-bahjat-owner') {
      userObj = null;
    }

    if (userObj) {
      const isOwner = cwIsVerifiedOwner(userObj);
      if (isOwner && localStorage.getItem('cw_user_cancelled_vip') !== 'true') {
        userObj.isVip = true;
        userObj.vipTier = "Ultimate";
        userObj.plan = "Ultimate (1 Year)";
        userObj.planDuration = "1 Year";
        userObj.billingCycle = "yearly";
        userObj.vipExpiresAt = "2027-10-21";
        userObj.role = "admin";
        localStorage.setItem('cw_is_vip', 'true');
        sessionStorage.setItem('cw_is_vip', 'true');
        localStorage.setItem('cw_vip_tier', 'Ultimate');
        localStorage.setItem('userVipTier', 'ultimate');
        window.userVipTier = 'ultimate';
        localStorage.removeItem('cw_user_cancelled_vip');
      } else if (userObj.isVip) {
        localStorage.setItem('cw_is_vip', 'true');
        sessionStorage.setItem('cw_is_vip', 'true');
        localStorage.setItem('cw_vip_tier', userObj.vipTier || 'VIP');
        localStorage.setItem('userVipTier', (userObj.vipTier || 'VIP').toLowerCase());
        window.userVipTier = (userObj.vipTier || 'VIP').toLowerCase();
      }
    }

    state.user = userObj;
    if (userObj) {
      sessionStorage.setItem(KEYS.USER, JSON.stringify(userObj));
      localStorage.setItem(KEYS.USER, JSON.stringify(userObj));
      localStorage.setItem('cinewatch_user', JSON.stringify(userObj));
    } else {
      sessionStorage.removeItem(KEYS.USER);
      localStorage.removeItem(KEYS.USER);
      sessionStorage.removeItem('cinewatch_user');
      localStorage.removeItem('cinewatch_user');
      localStorage.removeItem('cw_user');
      sessionStorage.removeItem('cw_user');
      localStorage.removeItem('cw_is_vip');
      sessionStorage.removeItem('cw_is_vip');
      localStorage.removeItem('cw_vip_tier');
      sessionStorage.removeItem('cw_vip_tier');
      localStorage.setItem('userVipTier', 'free');
      window.userVipTier = 'free';
    }

    if (typeof updateAdsVisibility === 'function') updateAdsVisibility();
    if (typeof renderVipBadges === 'function') renderVipBadges();

    if (state.user) {
      const savedFavs = sessionStorage.getItem(KEYS.FAVORITES) || localStorage.getItem(KEYS.FAVORITES);
      if (savedFavs) state.favorites = JSON.parse(savedFavs);

      const savedContinue = sessionStorage.getItem(KEYS.CONTINUE) || localStorage.getItem(KEYS.CONTINUE);
      if (savedContinue) state.continueWatching = JSON.parse(savedContinue);

      const savedHistory = sessionStorage.getItem(KEYS.WATCH_HISTORY) || localStorage.getItem(KEYS.WATCH_HISTORY);
      if (savedHistory) {
        state.watchHistory = JSON.parse(savedHistory);
      } else if (state.continueWatching && Object.keys(state.continueWatching).length > 0) {
        state.watchHistory = Object.values(state.continueWatching)
          .filter(it => it && it.movieId)
          .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
          .map(it => ({ movieId: it.movieId, timestamp: it.timestamp || Date.now() }));
      } else {
        state.watchHistory = [];
      }
    } else {
      state.favorites = [];
      state.continueWatching = {};
      state.watchHistory = [];
    }
  } catch (e) {
    console.error("Failed to load state from storage", e);
  }
}

function saveUser(userObj) {
  if (userObj) {
    const isOwner = cwIsVerifiedOwner(userObj);
    if (isOwner) {
      userObj.isVip = true;
      userObj.vipTier = 'Ultimate';
      userObj.plan = 'Ultimate (1 Year)';
      userObj.planDuration = '1 Year';
      userObj.billingCycle = 'yearly';
      userObj.vipExpiresAt = '2027-10-21';
      userObj.role = 'admin';
      localStorage.setItem('cw_is_vip', 'true');
      localStorage.setItem('cw_vip_tier', 'Ultimate');
      sessionStorage.setItem('cw_is_vip', 'true');
      sessionStorage.setItem('cw_vip_tier', 'Ultimate');
      localStorage.setItem('userVipTier', 'ultimate');
      window.userVipTier = 'ultimate';
      localStorage.removeItem('cw_user_cancelled_vip');
    } else if (userObj.isVip) {
      localStorage.setItem('cw_is_vip', 'true');
      localStorage.setItem('cw_vip_tier', userObj.vipTier || 'VIP');
      sessionStorage.setItem('cw_is_vip', 'true');
      sessionStorage.setItem('cw_vip_tier', userObj.vipTier || 'VIP');
      localStorage.setItem('userVipTier', (userObj.vipTier || 'VIP').toLowerCase());
      window.userVipTier = (userObj.vipTier || 'VIP').toLowerCase();
    } else {
      userObj.isVip = false;
      userObj.vipTier = 'free';
      localStorage.removeItem('cw_is_vip');
      sessionStorage.removeItem('cw_is_vip');
      localStorage.setItem('cw_vip_tier', 'free');
      localStorage.setItem('userVipTier', 'free');
      window.userVipTier = 'free';
    }
    state.user = userObj;
    sessionStorage.setItem(KEYS.USER, JSON.stringify(userObj));
    localStorage.setItem(KEYS.USER, JSON.stringify(userObj));
    sessionStorage.setItem('cinewatch_user', JSON.stringify(userObj));
    localStorage.setItem('cinewatch_user', JSON.stringify(userObj));
  } else {
    state.user = null;
    state.favorites = [];
    state.continueWatching = {};
    state.watchHistory = [];
    sessionStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.USER);
    sessionStorage.removeItem(KEYS.FAVORITES);
    localStorage.removeItem(KEYS.FAVORITES);
    sessionStorage.removeItem(KEYS.CONTINUE);
    localStorage.removeItem(KEYS.CONTINUE);
    sessionStorage.removeItem(KEYS.WATCH_HISTORY);
    localStorage.removeItem(KEYS.WATCH_HISTORY);
    sessionStorage.removeItem('cinewatch_user');
    localStorage.removeItem('cinewatch_user');
    localStorage.removeItem('cw_user');
    sessionStorage.removeItem('cw_user');
    localStorage.removeItem('cw_is_vip');
    sessionStorage.removeItem('cw_is_vip');
    localStorage.removeItem('cw_vip_tier');
    sessionStorage.removeItem('cw_vip_tier');
    localStorage.setItem('userVipTier', 'free');
    sessionStorage.setItem('userVipTier', 'free');
    window.userVipTier = 'free';
    if (typeof renderContinueWatchingShelf === 'function') renderContinueWatchingShelf();
    if (typeof renderWatchlistHomeShelf === 'function') renderWatchlistHomeShelf();
    if (typeof renderBecauseYouWatchedShelf === 'function') renderBecauseYouWatchedShelf();
    if (state.activeView === 'watchlist' && typeof renderWatchlist === 'function') renderWatchlist();
    if (state.activeView === 'continue' && typeof renderContinueWatchingPage === 'function') renderContinueWatchingPage();
  }
  if (typeof updateAdsVisibility === 'function') updateAdsVisibility();
  renderUserBadge();
  if (typeof renderVipBadges === 'function') renderVipBadges();
  updateWatchlistBadge();
}

// Listen for Supabase/Firebase auth state changes
window.addEventListener("cw:authChanged", async (e) => {
  const { user, cloudData } = e.detail;

  if (user) {
    const isOwner = cwIsVerifiedOwner(user);
    if (isOwner) {
      user.isVip = true;
      user.vipTier = 'Ultimate';
      user.plan = 'Ultimate (1 Year)';
      user.planDuration = '1 Year';
      user.billingCycle = 'yearly';
      user.vipExpiresAt = '2027-10-21';
      user.role = 'admin';
      localStorage.removeItem('cw_user_cancelled_vip');
    }
    saveUser(user);

    // Merge cloud data into local state (cloud is the source of truth)
    if (cloudData) {
      if (Array.isArray(cloudData.favorites)) {
        state.favorites = cloudData.favorites;
        localStorage.setItem(KEYS.FAVORITES, JSON.stringify(state.favorites));
      }
      if (cloudData.continueWatching && typeof cloudData.continueWatching === "object") {
        state.continueWatching = cloudData.continueWatching;
        localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
      }
    }

    if (sessionStorage.getItem("cw_loginPending")) {
      sessionStorage.removeItem("cw_loginPending");
      window.location.reload();
      return;
    }

    const oauthProvider = sessionStorage.getItem("cw_oauthPending");
    if (oauthProvider) {
      sessionStorage.removeItem("cw_oauthPending");
      if (typeof closeAuthModal === "function") closeAuthModal();
      const providerLabels = { google: 'Google', apple: 'Apple', facebook: 'Facebook', discord: 'Discord', github: 'GitHub' };
      const label = providerLabels[oauthProvider] || (oauthProvider.charAt(0).toUpperCase() + oauthProvider.slice(1));
      if (typeof showToast === "function") {
        showToast(`Signed in with ${label}! Welcome, ${user.name || user.username || 'Friend'}!`);
      }
    } else if (!window.CW_PENDING_RECOVERY) {
      const chgPwForm = document.getElementById("changePasswordForm");
      const recPwForm = document.getElementById("recoveryPasswordForm");
      const isUpdatingPw = (chgPwForm && !chgPwForm.classList.contains("hidden")) || (recPwForm && !recPwForm.classList.contains("hidden"));
      const modal = document.getElementById("authModal");
      if (!isUpdatingPw && modal && !modal.classList.contains("hidden") && typeof closeAuthModal === "function") {
        closeAuthModal();
      }
    }

    updateWatchlistBadge();
    renderUserBadge();
    if (typeof renderVipBadges === 'function') renderVipBadges();
    if (state.activeView === "home") {
      const shelf = document.getElementById("continueWatchingShelf");
      if (shelf) shelf.classList.remove("hidden");
      const wlShelf = document.getElementById("watchlistHomeShelf");
      if (wlShelf) wlShelf.classList.remove("hidden");

      renderContinueWatchingShelf();
      if (typeof renderWatchlistHomeShelf === "function") renderWatchlistHomeShelf();
    }
    if (state.activeView === "watchlist") renderWatchlist();
    if (state.activeView === "continue") renderContinueWatchingPage();
  } else {
    // Keep Rand Bahjat Ultimate VIP active
    saveUser(null);
    if (state.activeView === "home") {
      renderContinueWatchingShelf();
      if (typeof renderWatchlistHomeShelf === "function") renderWatchlistHomeShelf();
    }
    if (state.activeView === "watchlist") renderWatchlist();
    if (state.activeView === "continue") renderContinueWatchingPage();
  }
});

// Listen for OAuth callback errors (e.g. cancelled consent or provider misconfiguration)
window.addEventListener("cw:authError", (e) => {
  const msg = (e && e.detail && e.detail.message) ? e.detail.message : "Sign-in failed. Please try again.";
  if (typeof openAuthModal === "function") openAuthModal();
  const alertEl = document.getElementById("loginAlert");
  if (alertEl) {
    alertEl.textContent = msg;
    alertEl.classList.remove("hidden");
  }
  if (typeof showToast === "function") showToast(msg, "error");
});

// Listen for real-time Firestore movies updates (fired by firebase-auth.js)
window.addEventListener("cw:firestoreMoviesUpdated", (e) => {
  const firestoreMovies = e.detail.movies;
  if (!firestoreMovies || firestoreMovies.length === 0) return;

  firestoreMovies.forEach((fMovie) => {
    const idx = MOVIES.findIndex((m) => m.id === fMovie.id);
    const merged = idx > -1 ? { ...MOVIES[idx], ...fMovie } : { ...fMovie };
    merged._normTitle = normalizeTitleLookupStr(merged.title);
    merged._normBase = normalizeTitleLookupStr(String(merged.title || '').replace(/\s*\([^)]*\)/g, ' '));
    merged._yearStr = merged.year ? String(merged.year).trim() : '';
    merged._normId = merged.id ? String(merged.id).trim().toLowerCase() : '';
    if (idx > -1) {
      MOVIES[idx] = merged;
    } else {
      MOVIES.push(merged);
    }
  });
  if (typeof buildMovieLookupMaps === "function") buildMovieLookupMaps();
  if (typeof renderCarousels === "function") renderCarousels();
  if (typeof setupHeroBanner === "function") setupHeroBanner();
  if (state.activeView === "home") {
    renderContinueWatchingShelf();
    if (typeof renderWatchlistHomeShelf === "function") renderWatchlistHomeShelf();
  } else if (state.activeView === "watchlist") {
    renderWatchlist();
  } else if (state.activeView === "continue") {
    renderContinueWatchingPage();
  } else if (state.activeView === "genres") {
    renderFilteredGrid(MOVIES, "Explore All Genres");
  }
});

function toggleFavorite(movieId) {
  if (!state.user) {
    showToast("Please log into your account to add to Watchlist!");
    if (typeof openAuthModal === 'function') openAuthModal();
    return false;
  }
  const index = state.favorites.indexOf(movieId);
  let added = false;
  if (index > -1) {
    state.favorites.splice(index, 1);
    showToast("Removed from Watchlist");
  } else {
    state.favorites.push(movieId);
    added = true;
    showToast("♥ Added to My Watchlist!");
  }
  localStorage.setItem(KEYS.FAVORITES, JSON.stringify(state.favorites));
  if (window.CW_API && state.user) {
    window.CW_API.syncData(state.favorites, state.continueWatching);
  }
  updateWatchlistBadge();
  refreshAllFavButtons(movieId, added);

  if (state.activeView === "home") {
    if (typeof renderWatchlistHomeShelf === "function") renderWatchlistHomeShelf();
  }
  if (state.activeView === "watchlist") {
    renderWatchlist();
  }
  return added;
}

function isFavorite(movieId) {
  return state.favorites.includes(movieId);
}

function updateContinueWatching(movieId, currentTime, duration, epDataOverride = null) {
  if (!currentTime || currentTime < 5 || !duration) return;

  if (currentTime / duration > 0.95) {
    removeContinueWatching(movieId);
    return;
  }

  const prev = state.continueWatching[movieId] || state.continueWatching[String(movieId)] || {};
  const activeEp = epDataOverride ||
    (state.currentPlayingMovie && String(state.currentPlayingMovie.id) === String(movieId) ? state.currentPlayingMovie.epData : null) ||
    prev.epData ||
    null;

  const entry = {
    movieId,
    currentTime,
    duration,
    timestamp: Date.now(),
  };
  if (activeEp && activeEp.season != null && activeEp.episode != null) {
    entry.epData = {
      season: activeEp.season,
      episode: activeEp.episode,
      title: activeEp.title || "",
      id: activeEp.id || "",
      absoluteEpisode: activeEp.absoluteEpisode || "",
    };
  }

  state.continueWatching[movieId] = entry;
  localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
  if (window.CW_API && state.user) {
    window.CW_API.syncData(state.favorites, state.continueWatching);
  }
  recordWatchEvent(movieId);
  renderContinueWatchingShelf();
  if (state.activeView === "continue") {
    renderContinueWatchingPage();
  }
}

function removeContinueWatching(movieId) {
  delete state.continueWatching[movieId];
  localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
  if (window.CW_API && state.user) {
    window.CW_API.syncData(state.favorites, state.continueWatching);
  }
  renderContinueWatchingShelf();
  if (state.activeView === "continue") {
    renderContinueWatchingPage();
  }
}

function recordWatchEvent(movieId) {
  if (!movieId || movieId === "_episode_") return;
  try {
    if (!state.watchHistory) state.watchHistory = [];
    // Ensure item moves to top of watch history
    state.watchHistory = state.watchHistory.filter(item => item && item.movieId !== movieId);
    state.watchHistory.unshift({ movieId: movieId, timestamp: Date.now() });
    if (state.watchHistory.length > 50) state.watchHistory = state.watchHistory.slice(0, 50);
    localStorage.setItem(KEYS.WATCH_HISTORY, JSON.stringify(state.watchHistory));
    sessionStorage.setItem(KEYS.WATCH_HISTORY, JSON.stringify(state.watchHistory));
    
    // Live update of Because You Watched shelf
    if (typeof renderBecauseYouWatchedShelf === "function") {
      renderBecauseYouWatchedShelf();
    }
  } catch (e) {
    console.warn("recordWatchEvent error:", e);
  }
}

// ==========================================
// 3. UI RENDERERS & CONTROLLERS
// ==========================================

const SECTION_VIEWS = ['home', 'movies', 'series', 'anime', 'actors', '4k', 'watchlist', 'continue'];

function getSectionUrl(sectionName) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('v');
    url.searchParams.delete('movie');
    url.searchParams.delete('series');
    url.searchParams.delete('actor');
    if (sectionName === 'home') {
      url.searchParams.delete('section');
      url.searchParams.delete('view');
    } else {
      url.searchParams.delete('view');
      url.searchParams.set('section', sectionName);
      if (sectionName === 'actors' && state.selectedActor) {
        url.searchParams.set('actor', state.selectedActor);
      }
    }
    return url.toString();
  } catch (e) {
    return sectionName === 'home' ? './' : `?section=${encodeURIComponent(sectionName)}`;
  }
}

// Clear any stuck loader if page was cached/restored via bfcache
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    const loader = document.getElementById("appLoader");
    if (loader) loader.remove();
    const bar = document.getElementById("cwTopLoadingBar");
    if (bar) {
      bar.classList.remove("active");
      bar.style.width = "0%";
    }
  }
});

async function initApp() {
  const params = new URLSearchParams(window.location.search);
  const targetSection = params.get('section') || params.get('view');
  let isNavigated = false;
  try {
    isNavigated = !!(targetSection && targetSection !== 'home') || !!sessionStorage.getItem('cw_navigated');
  } catch (e) {}

  // Unregister any legacy Service Worker or stale caches that could trap users on an old cached version
  try {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(regs => {
        for (const reg of regs) reg.unregister().catch(() => {});
      }).catch(() => {});
    }
    if ('caches' in window) {
      caches.keys().then(keys => {
        keys.forEach(k => {
          if (k.toLowerCase().includes('cinewatch')) caches.delete(k).catch(() => {});
        });
      }).catch(() => {});
    }
  } catch(e) {}

  // If navigating/refreshing sections, kill the splash screen and logo immediately
  if (isNavigated) {
    const loader = document.getElementById("appLoader");
    if (loader) loader.remove();
  }

  const initStartTime = Date.now();
  const MIN_INITIAL_LOAD_TIME = 0; // Instant load: no forced artificial delays

  const dismissLoader = async () => {
    // Complete top loading bar to 100%
    const bar = document.getElementById("cwTopLoadingBar");
    if (bar) {
      bar.style.transition = "width 0.15s ease-out";
      bar.style.width = "100%";
      setTimeout(() => {
        bar.style.opacity = "0";
        setTimeout(() => {
          bar.classList.remove("active");
          bar.style.width = "0%";
          bar.style.transition = "";
        }, 150);
      }, 100);
    }

    const loader = document.getElementById("appLoader");
    if (loader) {
      loader.style.transition = "opacity 0.25s ease-out, visibility 0.25s ease-out";
      loader.style.opacity = "0";
      setTimeout(() => {
        if (loader.parentNode) loader.remove();
      }, 250);
    }
  };

  try {
    // Bind UI event listeners immediately
    try {
      bindEventListeners();
    } catch (e) {
      console.warn("Event listeners binding warning:", e);
    }

    // Load all movies & series from local data with fast pre-indexed structures
    await loadMediaFromAPI();

    loadState();
    await checkPendingVipStatus();
    renderUserBadge();
    if (typeof renderVipBadges === 'function') renderVipBadges();
    updateWatchlistBadge();
    if (typeof initThemeAccent === 'function') initThemeAccent();

    // Check for target section parameter from full-page reload
    const params = new URLSearchParams(window.location.search);
    const targetSection = params.get('section') || params.get('view');

    // ALWAYS initialize hero banner FIRST so the top fold is instantly visible
    setupHeroBanner();
    updateBrowseViewToggles();

    if (targetSection && targetSection !== 'home' && SECTION_VIEWS.includes(targetSection)) {
      if (targetSection === 'actors') {
        const actorParam = new URLSearchParams(window.location.search).get('actor');
        state.selectedActor = actorParam ? actorParam.trim() : null;
      }
      state.activeView = targetSection;
      _performSwitchView(targetSection);
      await dismissLoader();
    } else {
      state.activeView = 'home';
      // 1. Render above-the-fold priority carousels (Top 10 and Trending Movies)
      await renderCarousels(true);

      // 2. Dismiss loader IMMEDIATELY so user perceives zero lag!
      await dismissLoader();

      // 3. Render below-the-fold tracks asynchronously without blocking main thread
      setTimeout(() => {
        renderRemainingCarousels();
        renderContinueWatchingShelf();
        if (typeof renderBecauseYouWatchedShelf === "function") renderBecauseYouWatchedShelf();
        if (typeof renderWatchlistHomeShelf === "function") renderWatchlistHomeShelf();
        updateSectionSEO('home');
      }, 10);
    }

    // Start hero auto slide (managed by startHeroAutoplay)
  } catch (err) {
    console.error("InitApp error:", err);
  } finally {
    await dismissLoader();

    // Check for deep link (e.g., ?v=spider-noir or ?report=1)
    const params = new URLSearchParams(window.location.search);
    const deepLinkMovie = params.get('v');
    const deepLinkSection = params.get('section') || params.get('view');
    const shouldOpenReport = params.get('report') === '1';
    if (deepLinkMovie) {
      const is4kDeepLink = deepLinkSection === '4k';
      setTimeout(() => openDetailsModal(deepLinkMovie, is4kDeepLink), 300); // slight delay for smooth UI
    } else if (shouldOpenReport && typeof openReportModal === 'function') {
      setTimeout(() => openReportModal(), 250);
    }
  }
}

// Fallback auto-dismiss loader in case of any unhandled condition
setTimeout(() => {
  const bar = document.getElementById("cwTopLoadingBar");
  if (bar && bar.classList.contains("active")) {
    bar.style.transition = "width 0.2s ease-out";
    bar.style.width = "100%";
    setTimeout(() => {
      bar.style.opacity = "0";
      setTimeout(() => {
        bar.classList.remove("active");
        bar.style.width = "0%";
      }, 300);
    }, 200);
  }
  const loader = document.getElementById("appLoader");
  if (loader) {
    loader.classList.add("fade-out");
    setTimeout(() => {
      if (loader && loader.parentNode) loader.remove();
    }, 400);
  }
}, 3000);

function getFeaturedMovies() {
  const activeFeatured =
    Array.isArray(window.FEATURED_TITLES) && window.FEATURED_TITLES.length > 0
      ? window.FEATURED_TITLES
      : FEATURED_TITLES;
  const fromList = getMoviesFromList(activeFeatured);
  if (fromList && fromList.length > 0) {
    return fromList;
  }
  return MOVIES.filter(m => m.featured).slice(0, 10);
}

function setupHeroBanner() {
  const featured = getFeaturedMovies();
  if (featured.length === 0) return;

  if (state.currentHeroIndex >= featured.length) {
    state.currentHeroIndex = 0;
  }

  const dotsContainer = document.getElementById("heroDots");
  if (dotsContainer) {
    dotsContainer.innerHTML = featured
      .map(
        (m, idx) =>
          `<div class="dot ${idx === state.currentHeroIndex ? "active" : ""}" data-index="${idx}"></div>`,
      )
      .join("");

    dotsContainer.onclick = (e) => {
      if (e.target.classList.contains("dot")) {
        const idx = parseInt(e.target.dataset.index, 10);
        state.currentHeroIndex = idx;
        updateHeroBanner();
        startHeroAutoplay(); // Reset timer on click
      }
    };
  }

  // Slide Counter interactive navigation (always rebuild cleanly when setupHeroBanner runs)
  const counterContainer = document.getElementById("heroSlideCounter");
  if (counterContainer) {
    counterContainer.innerHTML = `
      <button class="hero-counter-btn prev" id="heroPrevBtn" aria-label="Previous Slide">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 19l-7-7 7-7"/></svg>
      </button>
      <div class="hero-dot-track" id="heroDotTrack" aria-hidden="true">
        ${featured.map((_, i) => `<span class="hdot" data-idx="${i}" role="button" tabindex="0" aria-label="Go to slide ${i + 1}"></span>`).join('')}
      </div>
      <button class="hero-counter-btn next" id="heroNextBtn" aria-label="Next Slide">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>
      </button>
    `;
    const dotTrack = document.getElementById("heroDotTrack");
    if (dotTrack) {
      dotTrack.style.setProperty("--hero-slide-duration", `${HERO_ROTATE_INTERVAL_MS}ms`);
      // Set active on next paint so the CSS keyframe @hdotActivate fires from the inactive state
      requestAnimationFrame(() => {
        const allDots = dotTrack.querySelectorAll(".hdot");
        if (allDots[state.currentHeroIndex]) {
          allDots[state.currentHeroIndex].classList.add("active");
        }
      });
      dotTrack.onclick = (e) => {
        const dot = e.target.closest(".hdot");
        if (!dot) return;
        state.currentHeroIndex = parseInt(dot.dataset.idx, 10);
        updateHeroBanner();
        startHeroAutoplay();
      };
    }
  }

  const prevBtn = document.getElementById("heroPrevBtn");
  const nextBtn = document.getElementById("heroNextBtn");
  if (prevBtn) {
    prevBtn.onclick = (e) => {
      e.stopPropagation();
      state.currentHeroIndex = (state.currentHeroIndex - 1 + featured.length) % featured.length;
      updateHeroBanner();
      startHeroAutoplay();
    };
  }
  if (nextBtn) {
    nextBtn.onclick = (e) => {
      e.stopPropagation();
      state.currentHeroIndex = (state.currentHeroIndex + 1) % featured.length;
      updateHeroBanner();
      startHeroAutoplay();
    };
  }

  const heroTrack = document.getElementById("heroTrack");
  if (!heroTrack) return;

  // Extract current language for manual button translations
  const cookies = document.cookie.split(';');
  let currentLang = 'en';
  for (let c of cookies) {
    if (c.trim().startsWith('googtrans=')) {
      const val = c.split('=')[1];
      const parts = val.split('/');
      if (parts.length > 2) currentLang = parts[2];
      break;
    }
  }
  const isSorani = currentLang === 'ckb';
  const isArabic = currentLang === 'ar';

  const playText = isSorani ? 'سەیرکردن' : (isArabic ? 'تشغيل' : 'Play');
  const moreText = isSorani ? 'زیاتر ببینە' : (isArabic ? 'عرض المزيد' : 'See More');

  // Generate ALL slides dynamically from featured array (crisp original 4K on desktop, vertical poster on mobile)
  const isMobileHero = window.innerWidth <= 768;
  heroTrack.innerHTML = featured.map((movie, idx) => {
    const rawBackdrop = isMobileHero
      ? (movie.poster || movie.backdrop || "")
      : (movie.backdrop || movie.poster || "");
    const backdropUrl = isMobileHero
      ? cwOptimizeTmdbImg(rawBackdrop, "w780")
      : rawBackdrop;
    const bgMediaHtml = backdropUrl
      ? `<img src="${backdropUrl}" alt="" ${idx === 0 ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async" style="object-position: center ${isMobileHero ? 'top' : '15%'};">`
      : "";
    const genresList = (movie.genres || []).slice(0, 3).map(translateGenre).join(" &bull; ");

    return `
      <div class="hero-slide ${idx === 0 ? 'active' : ''}">
        <div class="hero-bg-image">${bgMediaHtml}</div>
        <div class="hero-bg-overlay"></div>
        <div class="hero-content">
            <h1 class="hero-title notranslate" translate="no">${movie.title}</h1>
            <div class="hero-meta">
                <span class="meta-rating notranslate" translate="no"><span class="star-icon">&#9733;</span> ${formatRating(movie.rating)}</span>
                <span class="meta-dot">&bull;</span>
                <span class="meta-year notranslate" translate="no">${formatNumber(movie.year)}</span>
                ${genresList ? `<span class="meta-dot">&bull;</span><span class="meta-genres-inline">${genresList}</span>` : ""}
            </div>
            <p class="hero-overview ${getLocalizedOverview(movie).isKurdish ? 'notranslate' : ''}" translate="${getLocalizedOverview(movie).isKurdish ? 'no' : 'yes'}">${getLocalizedOverview(movie).text}</p>
            <div class="hero-actions">
                <button class="btn-hero-play notranslate" translate="no" onclick="openVideoPlayer('${movie.id}', 0, false)">
                    <ion-icon name="play" style="font-size: 1.15em; vertical-align: -1px; margin-right: 4px;"></ion-icon> ${playText}
                </button>
                <button class="btn-hero-more notranslate" translate="no" onclick="openDetailsModal('${movie.id}', false)">
                    <ion-icon name="information-circle-outline" style="font-size: 1.25em; vertical-align: -2px; margin-right: 4px;"></ion-icon> ${moreText}
                </button>
            </div>
        </div>
      </div>
    `;
  }).join("");

  // ── Real-time Smooth Drag / Swipe to change slides ──
  const heroBanner = document.getElementById("heroBanner");
  let startX = 0;
  let currentTranslate = 0;
  let isDragging = false;
  let hasMoved = false;

  const onDragStart = (e) => {
    // Only capture primary mouse button or touch, and skip clicks on hero controls/buttons
    if (e.type.includes("mouse") && e.button !== 0) return;
    if (e.target && e.target.closest && e.target.closest("button, a, .hero-slide-counter")) return;
    isDragging = true;
    hasMoved = false;
    startX = e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;

    heroBanner.classList.add("is-dragging");

    if (state.heroInterval) clearInterval(state.heroInterval);
  };

  const onDragMove = (e) => {
    if (!isDragging) return;
    const currentX = e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;
    let diffX = currentX - startX;

    if (Math.abs(diffX) > 6) {
      hasMoved = true;
      if (e.cancelable) e.preventDefault(); // Prevent native text/image selection
    }
  };

  const onDragEnd = (e) => {
    if (!isDragging) return;
    isDragging = false;
    heroBanner.classList.remove("is-dragging");

    const endX = e.type.includes("mouse")
      ? e.pageX
      : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : startX);
    const diffX = endX - startX;
    const isRTL = getComputedStyle(document.body).direction === "rtl";
    const effectiveDiffX = isRTL ? -diffX : diffX;

    const bannerWidth = heroBanner.offsetWidth || window.innerWidth;
    const threshold = Math.min(100, bannerWidth * 0.1);

    const totalSlides = Math.max(1, getFeaturedMovies().length);
    let slideChanged = false;
    if (hasMoved && Math.abs(effectiveDiffX) > threshold) {
      if (effectiveDiffX < 0) {
        // Dragged left -> next slide
        state.currentHeroIndex = (state.currentHeroIndex + 1) % totalSlides;
        slideChanged = true;
      } else {
        // Dragged right -> previous slide
        state.currentHeroIndex = (state.currentHeroIndex - 1 + totalSlides) % totalSlides;
        slideChanged = true;
      }
    }

    if (slideChanged) {
      updateHeroBanner();
    }
    startHeroAutoplay();
  };

  if (heroBanner && !heroBanner.dataset.cwHeroDragBound) {
    heroBanner.dataset.cwHeroDragBound = "1";
    // Prevent accidental clicks on child links/buttons when a drag was performed
    heroBanner.addEventListener(
      "click",
      (e) => {
        if (hasMoved) {
          e.preventDefault();
          e.stopPropagation();
          hasMoved = false;
        }
      },
      true
    );

    // Prevent native HTML5 image drag
    heroBanner.addEventListener("dragstart", (e) => e.preventDefault());

    // Mouse & Touch events
    heroBanner.addEventListener("mousedown", onDragStart);
    window.addEventListener("mousemove", onDragMove);
    window.addEventListener("mouseup", onDragEnd);

    heroBanner.addEventListener("touchstart", onDragStart, { passive: true });
    heroBanner.addEventListener("touchmove", onDragMove, { passive: false });
    heroBanner.addEventListener("touchend", onDragEnd);
    heroBanner.addEventListener("touchcancel", onDragEnd);
  }

  updateHeroBanner();
  startHeroAutoplay();
}

function startHeroAutoplay() {
  if (state.heroInterval) clearInterval(state.heroInterval);
  const featuredCount = getFeaturedMovies().length;
  if (featuredCount <= 1) return;

  state.heroInterval = setInterval(() => {
    state.currentHeroIndex = (state.currentHeroIndex + 1) % featuredCount;
    updateHeroBanner();
  }, HERO_ROTATE_INTERVAL_MS); // 10 seconds per slide
}

function updateHeroBanner() {
  const heroTrack = document.getElementById("heroTrack");
  if (!heroTrack) return;

  // Clear translateX so crossfade transition takes full effect
  heroTrack.style.transform = "";
  heroTrack.style.transition = "";

  // Update active slide for fade-in and cleanly replay text reveal animation
  heroTrack.querySelectorAll(".hero-slide").forEach((slide, i) => {
    const isActive = i === state.currentHeroIndex;
    if (isActive) {
      slide.classList.remove("active");
      slide.classList.add("cw-text-replay");
      void slide.offsetWidth;
      slide.classList.remove("cw-text-replay");
      slide.classList.add("active");
    } else {
      slide.classList.remove("active", "cw-text-replay");
    }
  });

  // Update dots
  document.querySelectorAll("#heroDots .dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === state.currentHeroIndex);
  });

  // Update slide counter indicator — dot pill style
  const featured = getFeaturedMovies();
  const dotTrack = document.getElementById("heroDotTrack");
  if (dotTrack) {
    dotTrack.style.setProperty("--hero-slide-duration", `${HERO_ROTATE_INTERVAL_MS}ms`);
    const existing = dotTrack.querySelectorAll(".hdot");
    if (existing.length !== featured.length) {
      // Only rebuild when the slide count genuinely changes (first load or data reload)
      // Use requestAnimationFrame to allow the browser to paint before toggling active,
      // which ensures the CSS transition fires rather than skipping.
      dotTrack.innerHTML = featured.map((_, i) =>
        `<span class="hdot" data-idx="${i}" role="button" tabindex="0" aria-label="Go to slide ${i + 1}"></span>`
      ).join('');
      const allDots = dotTrack.querySelectorAll(".hdot");
      // rAF: set active on the next paint so CSS picks up the transition from the initial (inactive) state
      requestAnimationFrame(() => {
        if (allDots[state.currentHeroIndex]) {
          allDots[state.currentHeroIndex].classList.add("active");
        }
      });
      dotTrack.onclick = (e) => {
        const dot = e.target.closest(".hdot");
        if (!dot) return;
        state.currentHeroIndex = parseInt(dot.dataset.idx, 10);
        updateHeroBanner();
        startHeroAutoplay();
      };
    } else {
      // Just toggle the class — let the CSS transition do all the work
      existing.forEach((dot, i) => {
        const isActive = i === state.currentHeroIndex;
        if (isActive) {
          if (dot.classList.contains("active")) {
            dot.classList.remove("active");
            void dot.offsetWidth;
          }
          dot.classList.add("active");
        } else {
          dot.classList.remove("active");
        }
      });
    }
  }
}

function createMovieCardHTML(movie, rank = null, forcePoster = false, cardOptions = null) {
  const fav = isFavorite(movie.id);
  const primaryGenre = movie.genres && movie.genres.length > 0 ? translateGenre(movie.genres[0]) : "";
  const displayType = movie.isAnime ? "Anime" : (movie.type || (movie.seasons ? "TV Show" : "Movie"));
  const isSeriesOrAnime = movie.isAnime || displayType === 'Anime' || displayType === 'Series' || displayType === 'TV Show' || (Array.isArray(movie.seasons) && movie.seasons.length > 0) || movie.category === 'series' || movie.category === 'anime' || state.activeView === 'series' || state.activeView === 'anime';
  const force4kBadge = Boolean(cardOptions && cardOptions.force4kBadge);
  const is4kCardViews = (cardOptions && typeof cardOptions.is4kViews === "boolean")
    ? cardOptions.is4kViews
    : Boolean(force4kBadge || movie.from4kSection === true || state.activeView === '4k');
  const show4KBadge = (!isSeriesOrAnime && (force4kBadge || state.activeView === '4k' || (movie.is4k && state.activeView === '4k'))) || is4kCardViews;
  const rankHtml = rank !== null ? `
    <div class="top10-rank-badge">
      <span class="top10-rank-text">TOP</span>
      <span class="top10-rank-num">${formatNumber(rank.toString().padStart(2, '0'))}</span>
    </div>
  ` : "";
  const extraBadgesHtml = (cardOptions && cardOptions.topBadgesHtml) ? cardOptions.topBadgesHtml : "";
  const extraCardClass = (cardOptions && cardOptions.extraCardClass) ? ` ${cardOptions.extraCardClass}` : "";

  const posterImg = movie.poster || movie.backdrop || "";
  const backdropImg = movie.backdrop || movie.poster || "";
  const desktopImg = cwOptimizeTmdbImg(forcePoster ? posterImg : backdropImg, forcePoster ? "w500" : "w780");
  const mobileImg = cwOptimizeTmdbImg(posterImg, "w500"); // Crisp w500 posters for Retina mobile screens
  const viewKey = typeof cwGetMediaViewKey === "function"
    ? cwGetMediaViewKey(movie.id, is4kCardViews)
    : movie.id;
  const viewCount = typeof cwGetMediaViewCount === "function" ? cwGetMediaViewCount(viewKey) : 0;
  const viewBadgeHtml = `<span class="cw-card-views-badge notranslate${viewCount > 0 ? "" : " hidden"}" translate="no" data-views-id="${viewKey}" aria-label="${viewCount} views"><ion-icon name="eye-outline"></ion-icon><span>${cwFormatCompactViews(viewCount)}</span></span>`;

  return `
    <div class="movie-card ${forcePoster ? 'card-poster-mode' : ''}${extraCardClass}" data-id="${movie.id}">
      <div class="card-poster-wrap ${forcePoster ? 'force-poster-wrap' : ''}">
        ${rankHtml}
        ${extraBadgesHtml}
        ${viewBadgeHtml}
        <picture>
          <source media="(max-width: 768px)" srcset="${mobileImg}">
          <source media="(min-width: 769px)" srcset="${desktopImg}">
          <img src="${desktopImg}" alt="${movie.title}" class="card-poster ${forcePoster ? 'force-poster-img' : ''}" loading="lazy" decoding="async" onerror="if(this.src!=='${posterImg}'&&this.src!=='${backdropImg}')this.src='${posterImg || backdropImg}'">
        </picture>
        <div class="card-gradient"></div>
        <div class="card-overlay">
          <span class="card-center-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" class="cw-play-svg" fill="currentColor" aria-hidden="true">
              <path d="M8.5 6.3a1 1 0 0 1 1.52-.85l8.35 5.7a1 1 0 0 1 0 1.7l-8.35 5.7a1 1 0 0 1-1.52-.85V6.3z"/>
            </svg>
          </span>
        </div>
      </div>
      <div class="card-details">
        <h4 class="card-title notranslate" translate="no">${movie.title}</h4>
        <div class="card-meta">
          <span class="card-rating notranslate" translate="no"><span class="star-icon" style="color: #ffc107; margin-right: 3px;">&#9733;</span>${formatRating(movie.rating)}</span>
          ${movie.age ? `<span class="card-age badge-age notranslate" translate="no">${movie.age}</span>` : ''}
          <span class="card-quality badge-quality notranslate" translate="no" ${show4KBadge ? 'style="border-color: rgba(229,9,20,0.45); color: #ff5252;"' : ''}>${show4KBadge ? '4K' : 'HD'}</span>
          <span class="card-year notranslate" translate="no">${formatNumber(movie.year)}</span>
          <span class="card-type notranslate" translate="no">${formatMediaType(displayType)}</span>
        </div>
      </div>
    </div>
  `;
}

function attachTrackClickDelegate(track) {
  if (track && !track._hasDelegate) {
    track.addEventListener('click', (e) => {
      const card = e.target.closest('.movie-card');
      if (card && card.dataset.id) {
        e.stopPropagation();
        openDetailsModal(card.dataset.id, false);
      }
    });
    track._hasDelegate = true;
  }
}

function renderTrack(trackId, movieList) {
  const track = document.getElementById(trackId);
  if (!track || !movieList) return;
  if (trackId === "top10Track") {
    track.innerHTML = movieList.map((movie, index) => createMovieCardHTML(movie, index + 1, true)).join("");
  } else {
    track.innerHTML = movieList.map((movie) => createMovieCardHTML(movie)).join("");
  }
  attachTrackClickDelegate(track);
}

async function renderCarousels(priorityOnly = false) {
  // 1. Trending Movies: Curated list first in exact order, then fill with explicit trending and recent movies
  const listTrendingMovies = getMoviesFromList(TRENDING_THIS_WEEK_MOVIES, (m) => String(m.type).toLowerCase() !== "tv show");
  const explicitTrendingMovies = MOVIES.filter(m => m.trending && !m.isAnime && String(m.type || '').toLowerCase() !== "tv show" && String(m.type || '').toLowerCase() !== "series" && (!m.seasons || !m.seasons.length));
  const recentMovies = MOVIES.filter(m => !m.isAnime && String(m.type || '').toLowerCase() !== "tv show" && String(m.type || '').toLowerCase() !== "series" && (!m.seasons || !m.seasons.length)).slice(0, 10);
  const mergedTrendingMovies = [];
  const seenMovieIds = new Set();
  [...listTrendingMovies, ...explicitTrendingMovies, ...recentMovies].forEach(m => {
    if (m && m.id && !seenMovieIds.has(m.id)) {
      seenMovieIds.add(m.id);
      mergedTrendingMovies.push(m);
    }
  });

  const top10List = getMoviesFromList(TOP_10_TRENDING_TODAY).slice(0, 10);
  if (top10List.length < 10) {
    for (const item of mergedTrendingMovies) {
      if (top10List.length >= 10) break;
      if (!top10List.some(t => t.id === item.id)) {
        top10List.push(item);
      }
    }
  }

  // Render above-the-fold tracks immediately
  renderTrack("top10Track", top10List);
  renderTrack("trendingMoviesTrack", listTrendingMovies.length > 0 ? listTrendingMovies : mergedTrendingMovies);

  if (priorityOnly) return;

  renderRemainingCarousels();
}

function renderRemainingCarousels() {
  // 2. Trending Series: Curated list first in exact order, then fill with explicit trending and recent series
  const listTrendingSeries = getMoviesFromList(TRENDING_THIS_WEEK_SERIES, (m) => String(m.type).toLowerCase() === "tv show" || String(m.type).toLowerCase() === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0));
  const explicitTrendingSeries = MOVIES.filter(m => m.trending && !m.isAnime && (String(m.type || '').toLowerCase() === "tv show" || String(m.type || '').toLowerCase() === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0)));
  const recentSeries = MOVIES.filter(m => !m.isAnime && (String(m.type || '').toLowerCase() === "tv show" || String(m.type || '').toLowerCase() === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0))).slice(0, 10);
  const mergedTrendingSeries = [];
  const seenSeriesIds = new Set();
  [...listTrendingSeries, ...explicitTrendingSeries, ...recentSeries].forEach(s => {
    if (s && s.id && !seenSeriesIds.has(s.id)) {
      seenSeriesIds.add(s.id);
      mergedTrendingSeries.push(s);
    }
  });

  // 3. Popular Anime: Curated POPULAR_ANIME list first in exact order, with fallback
  const isAnimeEntry = (m) =>
    Boolean(
      m &&
      (m.isAnime ||
        String(m.type || "").toLowerCase() === "anime" ||
        (m.genres && m.genres.some((g) => String(g).toLowerCase() === "anime")))
    );
  const listPopularAnime = getMoviesFromList(POPULAR_ANIME, isAnimeEntry);
  const recentAnime = MOVIES.filter(isAnimeEntry).slice(0, 15);
  const explicitTrendingAnime = MOVIES.filter((m) => isAnimeEntry(m) && m.trending);
  const mergedTrendingAnime = [];
  const seenAnimeIds = new Set();
  [...listPopularAnime, ...recentAnime, ...explicitTrendingAnime].forEach((a) => {
    if (a && a.id && !seenAnimeIds.has(a.id)) {
      seenAnimeIds.add(a.id);
      mergedTrendingAnime.push(a);
    }
  });

  const remainingShelfMap = {
    trendingSeriesTrack: listTrendingSeries.length > 0 ? listTrendingSeries : mergedTrendingSeries,
    trendingAnimeTrack: listPopularAnime.length > 0 ? listPopularAnime : mergedTrendingAnime,
    popularMoviesTrack: getMoviesFromList(POPULAR_MOVIES, (m) => m.type !== "TV Show"),
    popularSeriesTrack: getMoviesFromList(POPULAR_SERIES, (m) => m.type === "TV Show" || m.type === "Series"),
    upcomingMoviesTrack: getMoviesFromList(UPCOMING_MOVIES),
  };

  const tracks = Object.keys(remainingShelfMap);
  for (let i = 0; i < tracks.length; i++) {
    renderTrack(tracks[i], remainingShelfMap[tracks[i]]);
  }
}

function renderContinueWatchingShelf() {
  const shelf = document.getElementById("continueWatchingShelf");
  const track = document.getElementById("continueTrack");
  if (!shelf || !track) return;

  // STRICT RULE: Only show when signed in and on the Home view
  if (!state.user || state.activeView !== "home") {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  const items = Object.values(state.continueWatching || {})
    .filter(item => item && item.movieId && MOVIES.some(m => m.id === item.movieId))
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  if (items.length === 0) {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  shelf.classList.remove("hidden");
  track.innerHTML = items
    .map((item) => {
      const movie = MOVIES.find((m) => m.id === item.movieId);
      if (!movie) return "";

      const isIframe = item.isIframe;
      const percent = isIframe ? 50 : Math.min(100, Math.round(((item.currentTime || 0) / (item.duration || 1)) * 100));
      const cookies = document.cookie || "";
      const isCkb = cookies.includes("googtrans=/en/ckb");
      const isAr = cookies.includes("googtrans=/en/ar");
      const inProgressText = isCkb ? "بەردەوام بە" : (isAr ? "قيد المشاهدة" : "In Progress");
      const leftText = isCkb ? "خولەک ماوە" : (isAr ? "دقيقة متبقية" : "m left");
      const epTag = (item.epData && item.epData.season != null && item.epData.episode != null)
        ? `S${item.epData.season} E${item.epData.episode}`
        : "";
      const metaLabel = isIframe
        ? `<span class="notranslate" translate="no">${epTag ? `${epTag} · ` : ""}${inProgressText}</span>`
        : `<span class="notranslate" translate="no">${epTag ? `${epTag} · ` : ""}${formatNumber(Math.max(1, Math.round(((item.duration || 0) - (item.currentTime || 0)) / 60)))} ${leftText}</span><span class="notranslate" translate="no">${formatNumber(percent)}%</span>`;

      const posterImg = movie.poster || movie.backdrop || "";
      const backdropImg = movie.backdrop || movie.poster || "";

      return `
      <div class="movie-card continue-card" data-id="${movie.id}">
        <div class="card-poster-wrap continue-poster-wrap">
          <picture>
            <source media="(max-width: 768px)" srcset="${posterImg}">
            <source media="(min-width: 769px)" srcset="${backdropImg}">
            <img src="${posterImg}" alt="${movie.title}" class="card-poster" loading="lazy" onerror="if(this.src!=='${backdropImg}')this.src='${backdropImg}'">
          </picture>
          <div class="card-gradient"></div>
          <div class="card-overlay"></div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width: ${percent}%"></div>
          </div>
        </div>
        <div class="card-details">
          <h4 class="card-title notranslate" translate="no">${movie.title}</h4>
          <div class="card-meta">
            ${metaLabel}
          </div>
        </div>
      </div>
    `;
    })
    .join("");

  track.querySelectorAll(".movie-card").forEach((card) => {
    card.onclick = (e) => {
      e.stopPropagation();
      const item = state.continueWatching[card.dataset.id];
      if (item && item.currentTime) {
        openVideoPlayer(card.dataset.id, item.currentTime, false);
      } else {
        openDetailsModal(card.dataset.id, false);
      }
    };
  });
}

// ==========================================
// SMART AI RECOMMENDER (GENRE & THEME ENGINE)
// ==========================================
const CineAIRecommender = {
  superheroKeywords: [
    "spider-man", "spiderman", "batman", "superman", "avengers", "iron man",
    "deadpool", "wolverine", "x-men", "superhero", "superheroes", "super hero",
    "mutant", "mutants", "vigilante", "powers", "superpower", "marvel", "dc",
    "gotham", "arkham", "justice league", "lanterns", "the boys", "daredevil",
    "thor", "captain america", "hulk", "thanos", "peter parker", "bruce wayne",
    "tony stark", "clark kent", "kara zor-el"
  ],

  isSuperheroTitle(item) {
    if (!item) return false;
    const title = (item.title || "").toLowerCase();
    const overview = (item.overview || "").toLowerCase();
    for (let i = 0; i < this.superheroKeywords.length; i++) {
      const kw = this.superheroKeywords[i];
      if (title.includes(kw) || overview.includes(kw)) return true;
    }
    return false;
  },

  getRecommendationsForMovie(watchedMovie, limit = 20) {
    if (!watchedMovie || !Array.isArray(MOVIES) || MOVIES.length === 0) return [];

    const watchedId = watchedMovie.id;
    const watchedGenres = Array.isArray(watchedMovie.genres) ? watchedMovie.genres : [];
    const watchedGenresLower = watchedGenres.map(g => String(g).toLowerCase().trim());
    const isWatchedSuperhero = this.isSuperheroTitle(watchedMovie);

    // Franchise keyword detection
    const watchedTitleLower = (watchedMovie.title || "").toLowerCase();
    let franchiseKeyword = null;
    const franchises = ["spider-man", "batman", "avengers", "superman", "iron man", "deadpool", "x-men", "one piece", "reacher"];
    for (let i = 0; i < franchises.length; i++) {
      if (watchedTitleLower.includes(franchises[i])) {
        franchiseKeyword = franchises[i];
        break;
      }
    }

    const watchedCast = Array.isArray(watchedMovie.cast)
      ? watchedMovie.cast.join(" ").toLowerCase()
      : String(watchedMovie.cast || "").toLowerCase();
    const watchedDirector = String(watchedMovie.director || "").toLowerCase().trim();

    const scoredCandidates = [];

    for (let i = 0; i < MOVIES.length; i++) {
      const candidate = MOVIES[i];
      if (!candidate || candidate.id === watchedId) continue;

      const candidateGenres = Array.isArray(candidate.genres) ? candidate.genres : [];
      const candidateGenresLower = candidateGenres.map(g => String(g).toLowerCase().trim());

      // Genre overlap calculation (prioritizing the exact genres of what the user watched)
      let matchedCount = 0;
      const matchedGenreNames = [];
      for (let j = 0; j < candidateGenres.length; j++) {
        const gName = candidateGenres[j];
        if (watchedGenresLower.includes(String(gName).toLowerCase().trim())) {
          matchedCount++;
          matchedGenreNames.push(gName);
        }
      }

      const isCandidateSuperhero = this.isSuperheroTitle(candidate);

      // Must share at least one genre OR both be superhero titles
      if (matchedCount === 0 && !(isWatchedSuperhero && isCandidateSuperhero)) {
        continue;
      }

      let score = 0;

      // 1. Primary genre match weighting
      if (candidateGenresLower.length > 0 && watchedGenresLower.length > 0 && candidateGenresLower[0] === watchedGenresLower[0]) {
        score += 35;
      }
      score += matchedCount * 22; // Weight each matching genre

      // 2. Superhero affinity (if user watched superhero, strongly favor other superhero movies and series)
      if (isWatchedSuperhero && isCandidateSuperhero) {
        score += 48;
      }

      // 3. Franchise continuity (e.g. Spider-Man, Avengers, Batman)
      if (franchiseKeyword && (candidate.title || "").toLowerCase().includes(franchiseKeyword)) {
        score += 32;
      }

      // 4. Cast overlap
      if (candidate.cast && watchedCast) {
        const cCast = Array.isArray(candidate.cast) ? candidate.cast.join(" ").toLowerCase() : String(candidate.cast).toLowerCase();
        const castList = watchedCast.split(/,\s*/);
        for (let k = 0; k < castList.length; k++) {
          const actor = castList[k].trim();
          if (actor.length > 3 && cCast.includes(actor)) {
            score += 15;
            break;
          }
        }
      }

      // 5. Director overlap
      if (watchedDirector && watchedDirector.length > 2 && String(candidate.director || "").toLowerCase().includes(watchedDirector)) {
        score += 15;
      }

      // 6. Quality rating boost
      const ratingNum = parseFloat(candidate.rating) || 0;
      score += Math.min(10, Math.max(0, (ratingNum - 5) * 2));

      // Calculate confidence match percentage (82% to 99%)
      const matchPct = Math.min(99, Math.max(82, Math.round(78 + (score / 160) * 21)));

      scoredCandidates.push({
        movie: candidate,
        score,
        matchPct,
        matchedGenres: matchedGenreNames,
        isSuperhero: isCandidateSuperhero
      });
    }

    // Sort by highest score, then rating
    scoredCandidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const rA = parseFloat(a.movie.rating) || 0;
      const rB = parseFloat(b.movie.rating) || 0;
      return rB - rA;
    });

    return scoredCandidates.slice(0, limit);
  }
};

function renderBecauseYouWatchedShelf() {
  const shelf = document.getElementById("becauseYouWatchedShelf");
  const track = document.getElementById("becauseYouWatchedTrack");
  const headingText = document.getElementById("becauseYouWatchedHeadingText");
  const subtitleEl = document.getElementById("becauseYouWatchedSubtitle");
  if (!shelf || !track) return;

  // STRICT RULE: ONLY SHOW WHEN SIGNED IN AND ON HOME VIEW
  if (!state.user || state.activeView !== "home") {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  // Find latest watched title from watch history or continueWatching
  let latestWatched = null;
  const history = state.watchHistory || [];
  for (let i = 0; i < history.length; i++) {
    const item = history[i];
    if (item && item.movieId) {
      const m = MOVIES.find(x => x.id === item.movieId);
      if (m) {
        latestWatched = m;
        break;
      }
    }
  }

  // Fallback to latest continueWatching item if history is empty
  if (!latestWatched && state.continueWatching) {
    const cwList = Object.values(state.continueWatching)
      .filter(it => it && it.movieId)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    for (let i = 0; i < cwList.length; i++) {
      const m = MOVIES.find(x => x.id === cwList[i].movieId);
      if (m) {
        latestWatched = m;
        break;
      }
    }
  }

  // RULE: ONLY SHOW AFTER THE USER WATCHES SOMETHING!
  if (!latestWatched) {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  // Compute AI recommendations based on genres and themes of the watched movie
  const recommendations = CineAIRecommender.getRecommendationsForMovie(latestWatched, 20);
  if (!recommendations || recommendations.length === 0) {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  // Reveal the shelf
  shelf.classList.remove("hidden");

  // Determine language
  const cookies = document.cookie || "";
  const isCkb = cookies.includes("googtrans=/en/ckb");
  const isAr = cookies.includes("googtrans=/en/ar");

  // Set clean title with watched name highlight and bidirectional isolation
  const titleStr = latestWatched.title;
  if (headingText) {
    headingText.classList.add("notranslate");
    headingText.setAttribute("translate", "no");
    if (isCkb) {
      headingText.style.display = "inline-flex";
      headingText.style.alignItems = "center";
      headingText.style.gap = "0.45rem";
      headingText.style.flexWrap = "wrap";
      headingText.innerHTML = `<span>چونکە سەیری ئەمەت کردووە:</span> <span class="watched-highlight notranslate" translate="no" dir="ltr">${titleStr}</span>`;
    } else if (isAr) {
      headingText.style.display = "inline-flex";
      headingText.style.alignItems = "center";
      headingText.style.gap = "0.45rem";
      headingText.style.flexWrap = "wrap";
      headingText.innerHTML = `<span>لأنك شاهدت:</span> <span class="watched-highlight notranslate" translate="no" dir="ltr">${titleStr}</span>`;
    } else {
      headingText.style.display = "";
      headingText.style.alignItems = "";
      headingText.style.gap = "";
      headingText.style.flexWrap = "";
      headingText.innerHTML = `Because you watched <span class="watched-highlight notranslate" translate="no">${titleStr}</span>`;
    }
  }

  // Clear any subtitle if element exists
  if (subtitleEl) {
    subtitleEl.innerHTML = "";
    subtitleEl.style.display = "none";
  }

  // Render clean standard movie cards (no match percentage badge)
  track.innerHTML = recommendations.map(({ movie }) => createMovieCardHTML(movie)).join("");

  // Wire click event to open details modal
  track.querySelectorAll(".movie-card").forEach((card) => {
    card.onclick = (e) => {
      e.stopPropagation();
      openDetailsModal(card.dataset.id, false);
    };
  });
}

function findWatchlistMediaById(id) {
  if (!id) return null;
  if (typeof MOVIE_ID_MAP !== "undefined" && MOVIE_ID_MAP.has(id)) {
    return MOVIE_ID_MAP.get(id);
  }
  const inMain = Array.isArray(MOVIES) ? MOVIES.find((m) => m.id === id) : null;
  if (inMain) return inMain;
  const fourk = window._FOURK_DATA || [];
  return fourk.find((m) => m.id === id) || null;
}

function renderWatchlistHomeShelf() {
  const shelf = document.getElementById("watchlistHomeShelf");
  const track = document.getElementById("watchlistHomeTrack");
  if (!shelf || !track) return;

  // STRICT RULE: Only show when signed in and on the Home view
  if (!state.user || state.activeView !== "home") {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  const validFavorites = (state.favorites || [])
    .map((id) => findWatchlistMediaById(id))
    .filter(Boolean);

  if (validFavorites.length === 0) {
    shelf.classList.add("hidden");
    track.innerHTML = "";
    return;
  }

  shelf.classList.remove("hidden");
  track.innerHTML = validFavorites.map((movie) => createMovieCardHTML(movie)).join("");

  track.querySelectorAll(".movie-card").forEach((card) => {
    card.onclick = (e) => {
      if (e.target.closest(".card-fav-btn")) return;
      e.stopPropagation();
      const item = findWatchlistMediaById(card.dataset.id);
      openDetailsModal(card.dataset.id, Boolean(item && item.is4k));
    };
  });
}

function renderWatchlist() {
  const grid = document.getElementById("watchlistGrid");
  const emptyState = document.getElementById("emptyWatchlist");
  const countText = document.getElementById("watchlistCountText");
  const toolbarRow = document.getElementById("wlToolbarRow");
  const filterTabs = document.getElementById("wlFilterTabs");
  const sortDropdown = document.getElementById("wlSortDropdown");
  const sortTrigger = document.getElementById("wlSortTrigger");
  const sortLabel = document.getElementById("wlSortLabel");
  const sortMenu = document.getElementById("wlSortMenu");
  const viewToggle = document.getElementById("wlViewToggle");
  const searchWrap = document.getElementById("wlSearchWrap");
  const searchInput = document.getElementById("wlSearchInput");
  const selectHint = document.getElementById("wlSelectHint");
  const selectHintText = document.getElementById("wlSelectHintText");
  const selectBtn = document.getElementById("wlSelectBtn");
  const selectAllBtn = document.getElementById("wlSelectAllBtn");
  const removeBtn = document.getElementById("wlRemoveSelectedBtn");
  const removeBtnText = document.getElementById("wlRemoveSelectedText");
  const cancelBtn = document.getElementById("wlCancelSelectBtn");
  const exploreBtn = document.getElementById("exploreBtn");
  const undoBar = document.getElementById("wlUndoBar");
  const undoMessage = document.getElementById("wlUndoMessage");
  const undoActionBtn = document.getElementById("wlUndoActionBtn");
  const undoDismissBtn = document.getElementById("wlUndoDismissBtn");

  if (!grid || !emptyState) return;

  // Require login to view Watchlist
  if (!state.user) {
    grid.innerHTML = "";
    grid.classList.remove("wl-view-list");
    if (countText) countText.textContent = "0";
    if (toolbarRow) toolbarRow.classList.add("hidden");
    if (sortDropdown) sortDropdown.classList.add("hidden");
    if (viewToggle) viewToggle.classList.add("hidden");
    if (selectBtn) selectBtn.classList.add("hidden");
    if (selectAllBtn) selectAllBtn.classList.add("hidden");
    if (removeBtn) removeBtn.classList.add("hidden");
    if (cancelBtn) cancelBtn.classList.add("hidden");
    emptyState.classList.remove("hidden");
    const emptyTitle = document.getElementById("emptyWatchlistTitle");
    const emptyText = document.getElementById("emptyWatchlistText");
    if (emptyTitle) emptyTitle.textContent = "Sign in to view your watchlist";
    if (emptyText) emptyText.textContent = "Sign in or create an account to save movies, series, and anime to your watchlist.";
    if (exploreBtn) {
      exploreBtn.textContent = "Sign In";
      exploreBtn.onclick = () => {
        if (typeof openAuthModal === "function") openAuthModal();
      };
    }
    return;
  }

  if (!state.wlActiveFilter) state.wlActiveFilter = "all";
  if (!state.wlSortBy) state.wlSortBy = "recent";
  if (typeof state.wlSearchQuery !== "string") state.wlSearchQuery = "";
  if (!state.wlViewMode) {
    try {
      state.wlViewMode = localStorage.getItem("wl_view_mode") === "list" ? "list" : "grid";
    } catch {
      state.wlViewMode = "grid";
    }
  }
  if (!(state.wlSelectedItems instanceof Set)) state.wlSelectedItems = new Set();

  const getCategory = (m) => {
    if (!m) return "movies";
    if (m.isAnime) return "anime";
    const t = String(m.type || "").toLowerCase();
    if (t === "tv show" || t === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0)) return "series";
    return "movies";
  };

  const _wlCookies = document.cookie || "";
  const _wlIsCkb = _wlCookies.includes("googtrans=/en/ckb");
  const _wlIsAr = _wlCookies.includes("googtrans=/en/ar");

  const getCategoryLabel = (m) => {
    if (m.is4k) return "4K";
    const cat = getCategory(m);
    if (cat === "anime") return _wlIsCkb ? "ئەنیمێ" : (_wlIsAr ? "أنمي" : "Anime");
    if (cat === "series") return _wlIsCkb ? "زنجیرە" : (_wlIsAr ? "مسلسل" : "Series");
    return _wlIsCkb ? "فیلم" : (_wlIsAr ? "فيلم" : "Movie");
  };

  const hideUndoBar = () => {
    if (state.wlUndoTimer) {
      clearTimeout(state.wlUndoTimer);
      state.wlUndoTimer = null;
    }
    if (undoBar) undoBar.classList.add("hidden");
  };

  const showUndoBar = (message, snapshot) => {
    state.wlLastRemoved = snapshot;
    if (!undoBar || !undoMessage) {
      showToast(message);
      return;
    }
    if (state.wlUndoTimer) clearTimeout(state.wlUndoTimer);
    undoMessage.textContent = message;
    undoBar.classList.remove("hidden");
    state.wlUndoTimer = setTimeout(() => {
      undoBar.classList.add("hidden");
      state.wlLastRemoved = null;
      state.wlUndoTimer = null;
    }, 6500);
  };

  if (undoActionBtn) {
    undoActionBtn.onclick = (e) => {
      e.stopPropagation();
      const prevFavs = Array.isArray(state.wlLastRemoved) ? state.wlLastRemoved : null;
      if (!prevFavs) {
        hideUndoBar();
        return;
      }
      state.favorites = prevFavs;
      localStorage.setItem(KEYS.FAVORITES, JSON.stringify(state.favorites));
      if (window.CW_API && state.user) {
        window.CW_API.syncData(state.favorites, state.continueWatching);
      }
      state.wlLastRemoved = null;
      hideUndoBar();
      updateWatchlistBadge();
      renderWatchlistHomeShelf();
      renderWatchlist();
      showToast("Restored to your watchlist");
    };
  }

  if (undoDismissBtn) {
    undoDismissBtn.onclick = (e) => {
      e.stopPropagation();
      state.wlLastRemoved = null;
      hideUndoBar();
    };
  }

  const removeFavoritesWithUndo = (idsToRemove, label) => {
    const prevSnapshot = [...(state.favorites || [])];
    const removeSet = new Set(idsToRemove.map((x) => String(x)));
    state.favorites = (state.favorites || []).filter((favId) => !removeSet.has(String(favId)));
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(state.favorites));
    if (window.CW_API && state.user) {
      window.CW_API.syncData(state.favorites, state.continueWatching);
    }
    updateWatchlistBadge();
    renderWatchlistHomeShelf();
    renderWatchlist();
    showUndoBar(label, prevSnapshot);
  };

  // Deduplicate & resolve valid saved items while preserving saved order (newest added last -> reverse for 'recent')
  const seenIds = new Set();
  const validFavorites = [];
  (state.favorites || []).forEach((id, idx) => {
    const key = String(id);
    if (seenIds.has(key)) return;
    const movie = findWatchlistMediaById(id);
    if (!movie) return;
    seenIds.add(key);
    validFavorites.push({ movie, category: getCategory(movie), savedIndex: idx });
  });

  if (countText) {
    countText.textContent = String(validFavorites.length);
  }

  // Custom Sort dropdown binding
  if (sortDropdown && sortTrigger && sortMenu) {
    sortDropdown.classList.toggle("hidden", validFavorites.length === 0);
    const sortLabels = {
      recent: "Recently added",
      rating: "Highest rated",
      year: "Newest release",
      title: "Title (A–Z)"
    };
    if (sortLabel) sortLabel.textContent = sortLabels[state.wlSortBy] || "Recently added";

    const closeSortMenu = () => {
      sortDropdown.classList.remove("open");
      sortTrigger.setAttribute("aria-expanded", "false");
    };

    sortTrigger.onclick = (e) => {
      e.stopPropagation();
      const willOpen = !sortDropdown.classList.contains("open");
      sortDropdown.classList.toggle("open", willOpen);
      sortTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
    };

    sortMenu.querySelectorAll(".wl-sort-option").forEach((opt) => {
      const val = opt.dataset.sort || "recent";
      const isSelected = state.wlSortBy === val;
      opt.classList.toggle("active", isSelected);
      opt.setAttribute("aria-selected", isSelected ? "true" : "false");
      opt.onclick = (e) => {
        e.stopPropagation();
        state.wlSortBy = val;
        closeSortMenu();
        renderWatchlist();
      };
    });

    if (!window._wlSortOutsideBound) {
      window._wlSortOutsideBound = true;
      document.addEventListener("click", (e) => {
        const dd = document.getElementById("wlSortDropdown");
        const trig = document.getElementById("wlSortTrigger");
        if (dd && dd.classList.contains("open") && !dd.contains(e.target)) {
          dd.classList.remove("open");
          if (trig) trig.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const dd = document.getElementById("wlSortDropdown");
        const trig = document.getElementById("wlSortTrigger");
        if (dd && dd.classList.contains("open")) {
          dd.classList.remove("open");
          if (trig) {
            trig.setAttribute("aria-expanded", "false");
            trig.focus();
          }
        }
      });
    }
  }

  // View toggle binding
  if (viewToggle) {
    viewToggle.classList.toggle("hidden", validFavorites.length === 0);
    viewToggle.querySelectorAll(".wl-view-btn").forEach((btn) => {
      const mode = btn.dataset.wlView === "list" ? "list" : "grid";
      const active = state.wlViewMode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.onclick = (e) => {
        e.stopPropagation();
        if (state.wlViewMode === mode) return;
        state.wlViewMode = mode;
        try { localStorage.setItem("wl_view_mode", mode); } catch {}
        renderWatchlist();
      };
    });
  }

  // Search input binding (preserve focus while typing)
  if (searchInput) {
    if (searchInput.value !== state.wlSearchQuery) {
      searchInput.value = state.wlSearchQuery;
    }
    searchInput.oninput = () => {
      state.wlSearchQuery = searchInput.value;
      renderWatchlist();
    };
  }

  // Filter tabs & live counts
  if (filterTabs) {
    const counts = {
      all: validFavorites.length,
      movies: validFavorites.filter((e) => e.category === "movies").length,
      series: validFavorites.filter((e) => e.category === "series").length,
      anime: validFavorites.filter((e) => e.category === "anime").length
    };
    const labels = _wlIsCkb
      ? { all: "هەموو", movies: "فیلمەکان", series: "زنجیرەکان", anime: "ئەنیمێ" }
      : (_wlIsAr
        ? { all: "الكل", movies: "أفلام", series: "مسلسلات", anime: "أنمي" }
        : { all: "All", movies: "Movies", series: "TV Series", anime: "Anime" });
    filterTabs.querySelectorAll(".wl-filter-tab").forEach((tab) => {
      const key = tab.dataset.wlFilter || "all";
      const isActive = state.wlActiveFilter === key;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      tab.innerHTML = `<span class="notranslate" translate="no">${labels[key]}</span><span class="wl-tab-count notranslate" translate="no">${counts[key]}</span>`;
      tab.onclick = (e) => {
        e.stopPropagation();
        state.wlActiveFilter = key;
        renderWatchlist();
      };
    });
  }

  // Overall empty watchlist
  if (validFavorites.length === 0) {
    grid.innerHTML = "";
    grid.classList.remove("wl-view-list");
    if (toolbarRow) toolbarRow.classList.add("hidden");
    if (selectBtn) selectBtn.classList.add("hidden");
    if (selectAllBtn) selectAllBtn.classList.add("hidden");
    if (removeBtn) removeBtn.classList.add("hidden");
    if (cancelBtn) cancelBtn.classList.add("hidden");
    emptyState.classList.remove("hidden");
    const emptyTitle = document.getElementById("emptyWatchlistTitle");
    const emptyText = document.getElementById("emptyWatchlistText");
    if (emptyTitle) emptyTitle.textContent = "Your watchlist is empty";
    if (emptyText) emptyText.textContent = "Save movies, series, and anime to watch later.";
    if (exploreBtn) {
      exploreBtn.textContent = "Browse titles";
      exploreBtn.onclick = () => switchView("movies");
    }
    return;
  }

  if (toolbarRow) toolbarRow.classList.remove("hidden");

  // Apply category filter + search query + sort
  const q = state.wlSearchQuery.trim().toLowerCase();
  const filtered = validFavorites
    .filter((entry) => state.wlActiveFilter === "all" || entry.category === state.wlActiveFilter)
    .filter((entry) => !q || String(entry.movie.title || "").toLowerCase().includes(q));

  const sorted = [...filtered].sort((a, b) => {
    if (state.wlSortBy === "rating") {
      return (parseFloat(b.movie.rating) || 0) - (parseFloat(a.movie.rating) || 0);
    }
    if (state.wlSortBy === "year") {
      return (parseInt(b.movie.year, 10) || 0) - (parseInt(a.movie.year, 10) || 0);
    }
    if (state.wlSortBy === "title") {
      return String(a.movie.title || "").localeCompare(String(b.movie.title || ""));
    }
    return b.savedIndex - a.savedIndex;
  });

  // Wire up Manage / Select all / Remove / Cancel
  if (selectBtn && removeBtn && cancelBtn) {
    if (state.isWlSelectionMode) {
      selectBtn.classList.add("hidden");
      if (selectAllBtn) selectAllBtn.classList.remove("hidden");
      removeBtn.classList.remove("hidden");
      cancelBtn.classList.remove("hidden");
      if (searchWrap) searchWrap.classList.add("hidden");
      if (selectHint) selectHint.classList.remove("hidden");

      const visibleIds = sorted.map((e) => String(e.movie.id));
      const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => state.wlSelectedItems.has(id));
      if (selectAllBtn) {
        const span = selectAllBtn.querySelector("span");
        if (span) span.textContent = allVisibleSelected ? "Clear all" : "Select all";
        selectAllBtn.classList.toggle("wl-btn-active", allVisibleSelected);
        selectAllBtn.onclick = (e) => {
          e.stopPropagation();
          if (allVisibleSelected) {
            visibleIds.forEach((id) => state.wlSelectedItems.delete(id));
          } else {
            visibleIds.forEach((id) => state.wlSelectedItems.add(id));
          }
          renderWatchlist();
        };
      }

      const count = state.wlSelectedItems.size;
      if (selectHintText) {
        selectHintText.textContent = count === 0 ? "Select items to remove" : `${count} selected`;
      }
      if (removeBtnText) {
        removeBtnText.textContent = `Remove (${count})`;
      }
      removeBtn.disabled = count === 0;
      removeBtn.classList.toggle("wl-btn-danger-ready", count > 0);
    } else {
      selectBtn.classList.remove("hidden");
      if (selectAllBtn) selectAllBtn.classList.add("hidden");
      removeBtn.classList.add("hidden");
      cancelBtn.classList.add("hidden");
      if (searchWrap) searchWrap.classList.remove("hidden");
      if (selectHint) selectHint.classList.add("hidden");
    }

    selectBtn.onclick = (e) => {
      e.stopPropagation();
      state.isWlSelectionMode = true;
      state.wlSelectedItems.clear();
      renderWatchlist();
    };

    cancelBtn.onclick = (e) => {
      e.stopPropagation();
      state.isWlSelectionMode = false;
      state.wlSelectedItems.clear();
      renderWatchlist();
    };

    removeBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.wlSelectedItems.size === 0) return;
      const ids = Array.from(state.wlSelectedItems);
      state.isWlSelectionMode = false;
      state.wlSelectedItems.clear();
      const label = ids.length === 1 ? "Removed 1 item" : `Removed ${ids.length} items`;
      removeFavoritesWithUndo(ids, label);
    };
  }

  // Empty after filtering/search
  if (sorted.length === 0) {
    grid.innerHTML = "";
    grid.classList.remove("wl-view-list");
    emptyState.classList.remove("hidden");
    const emptyTitle = document.getElementById("emptyWatchlistTitle");
    const emptyText = document.getElementById("emptyWatchlistText");
    if (emptyTitle) emptyTitle.textContent = q ? `No matches for “${state.wlSearchQuery.trim()}”` : "No items in this category";
    if (emptyText) emptyText.textContent = "Clear your filter to see all saved titles.";
    if (exploreBtn) {
      exploreBtn.textContent = "Show all";
      exploreBtn.onclick = (e) => {
        e.stopPropagation();
        state.wlActiveFilter = "all";
        state.wlSearchQuery = "";
        if (searchInput) searchInput.value = "";
        renderWatchlist();
      };
    }
    return;
  }

  emptyState.classList.add("hidden");

  const isListView = state.wlViewMode === "list";
  grid.classList.toggle("wl-view-list", isListView);

  grid.innerHTML = sorted
    .map(({ movie }) => {
      const catLabel = getCategoryLabel(movie);
      const isSelected = state.isWlSelectionMode && state.wlSelectedItems.has(String(movie.id));
      const selectedClass = isSelected ? "wl-selected" : "";
      const selectModeClass = state.isWlSelectionMode ? "wl-in-select-mode" : "";
      const posterSrc = movie.poster || movie.backdrop || "";
      const metaParts = [];
      if (movie.year) metaParts.push(String(movie.year));
      if (movie.rating) metaParts.push(`★ ${movie.rating}`);
      if (catLabel !== "Movie") metaParts.unshift(catLabel);
      const metaText = metaParts.join(" · ");

      const selectionUI = state.isWlSelectionMode
        ? `<div class="cw-selection-badge ${isSelected ? "selected" : ""}" aria-hidden="true">
             <svg class="cw-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
               <polyline points="20 6 9 17 4 12"></polyline>
             </svg>
           </div>
           <div class="cw-selection-overlay ${isSelected ? "active" : ""}" aria-hidden="true"></div>`
        : `<button type="button" class="wl-card-remove" data-remove-id="${movie.id}" title="Remove from watchlist" aria-label="Remove ${movie.title} from watchlist">
             <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
           </button>
           <button type="button" class="wl-card-watch" data-watch-id="${movie.id}" aria-label="Watch ${movie.title}">
             <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
             <span>Watch</span>
           </button>`;

      if (isListView) {
        const overview = (movie.overview || "").trim();
        const fullMeta = [catLabel, movie.year || "", movie.rating ? `★ ${movie.rating}` : ""].filter(Boolean).join("  ·  ");
        return `
        <div class="movie-card wl-list-row ${selectedClass} ${selectModeClass}" data-id="${movie.id}" data-is4k="${movie.is4k ? "1" : "0"}" tabindex="0" role="group" aria-label="${movie.title}">
          <div class="card-poster-wrap wl-list-thumb">
            <img src="${posterSrc}" alt="${movie.title}" width="120" height="180" class="card-poster" loading="lazy" decoding="async">
            ${state.isWlSelectionMode ? selectionUI : ""}
          </div>
          <div class="wl-list-info">
            <h4 class="wl-card-title notranslate" translate="no">${movie.title}</h4>
            <div class="wl-list-meta notranslate" translate="no">${fullMeta}</div>
            ${overview ? `<p class="wl-list-overview">${overview}</p>` : ""}
          </div>
          ${!state.isWlSelectionMode ? `
          <div class="wl-list-actions">
            <button type="button" class="wl-btn wl-btn-primary wl-btn-sm" data-watch-id="${movie.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
              <span>Watch</span>
            </button>
            <button type="button" class="wl-btn wl-btn-secondary wl-btn-sm" data-info-id="${movie.id}">
              <span>Details</span>
            </button>
            <button type="button" class="wl-btn wl-btn-text wl-btn-sm" data-remove-id="${movie.id}" aria-label="Remove ${movie.title}">
              <span>Remove</span>
            </button>
          </div>` : ""}
        </div>`;
      }

      return `
      <div class="movie-card wl-poster-card ${selectedClass} ${selectModeClass}" data-id="${movie.id}" data-is4k="${movie.is4k ? "1" : "0"}" tabindex="0" role="group" aria-label="${movie.title}">
        <div class="card-poster-wrap wl-poster-frame">
          <img src="${posterSrc}" alt="${movie.title}" width="300" height="450" class="card-poster" loading="lazy" decoding="async">
          ${selectionUI}
        </div>
        <div class="wl-card-footer">
          <h4 class="wl-card-title notranslate" translate="no">${movie.title}</h4>
          ${metaText ? `<div class="wl-card-sub notranslate" translate="no">${metaText}</div>` : ""}
        </div>
      </div>`;
    })
    .join("");

  // Bind all card/row click & keyboard handlers cleanly
  grid.querySelectorAll(".wl-poster-card, .wl-list-row").forEach((card) => {
    const id = card.dataset.id;
    const is4k = card.dataset.is4k === "1";

    const toggleSelect = () => {
      const key = String(id);
      if (state.wlSelectedItems.has(key)) {
        state.wlSelectedItems.delete(key);
      } else {
        state.wlSelectedItems.add(key);
      }
      renderWatchlist();
    };

    card.querySelectorAll("[data-watch-id]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (state.isWlSelectionMode) {
          toggleSelect();
          return;
        }
        openVideoPlayer(id, 0, is4k);
      };
    });

    card.querySelectorAll("[data-info-id]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (state.isWlSelectionMode) {
          toggleSelect();
          return;
        }
        state.currentDetailsFrom4k = is4k;
        openDetailsModal(id, is4k);
      };
    });

    card.querySelectorAll("[data-remove-id]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const m = findWatchlistMediaById(id);
        removeFavoritesWithUndo([id], `Removed “${m ? m.title : "Title"}”`);
      };
    });

    card.onclick = (e) => {
      e.stopPropagation();
      if (state.isWlSelectionMode) {
        toggleSelect();
        return;
      }
      state.currentDetailsFrom4k = is4k;
      openDetailsModal(id, is4k);
    };

    card.onkeydown = (e) => {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (state.isWlSelectionMode) {
          toggleSelect();
        } else {
          state.currentDetailsFrom4k = is4k;
          openDetailsModal(id, is4k);
        }
      }
    };
  });
}
window.renderWatchlist = renderWatchlist;

function renderContinueWatchingPage() {
  const grid = document.getElementById("continueGrid");
  const spotlight = document.getElementById("cwHeroSpotlight");
  const moreDivider = document.getElementById("cwMoreDivider");
  const toolbarRow = document.getElementById("cwToolbarRow");
  const filterTabs = document.getElementById("cwFilterTabs");
  const viewToggle = document.getElementById("cwViewToggle");
  const selectHint = document.getElementById("cwSelectHint");
  const selectHintText = document.getElementById("cwSelectHintText");
  const countPill = document.getElementById("cwTotalCountPill");
  const emptyState = document.getElementById("emptyContinue");
  const selectBtn = document.getElementById("cwSelectBtn");
  const selectAllBtn = document.getElementById("cwSelectAllBtn");
  const removeBtn = document.getElementById("cwRemoveSelectedBtn");
  const removeBtnText = document.getElementById("cwRemoveSelectedText");
  const cancelBtn = document.getElementById("cwCancelSelectBtn");
  const exploreBtn = document.getElementById("exploreContinueBtn");
  const undoBar = document.getElementById("cwUndoBar");
  const undoMessage = document.getElementById("cwUndoMessage");
  const undoActionBtn = document.getElementById("cwUndoActionBtn");
  const undoDismissBtn = document.getElementById("cwUndoDismissBtn");

  if (!grid) return;

  // Require login to view Continue Watching
  if (!state.user) {
    grid.innerHTML = "";
    grid.classList.remove("cw-view-list");
    if (countPill) countPill.textContent = "0";
    if (spotlight) { spotlight.innerHTML = ""; spotlight.classList.add("hidden"); }
    if (moreDivider) moreDivider.classList.add("hidden");
    if (toolbarRow) toolbarRow.classList.add("hidden");
    if (viewToggle) viewToggle.classList.add("hidden");
    if (selectBtn) selectBtn.classList.add("hidden");
    if (selectAllBtn) selectAllBtn.classList.add("hidden");
    if (removeBtn) removeBtn.classList.add("hidden");
    if (cancelBtn) cancelBtn.classList.add("hidden");
    if (emptyState) {
      emptyState.classList.remove("hidden");
      const emptyTitle = document.getElementById("emptyContinueTitle");
      const emptyText = document.getElementById("emptyContinueText");
      if (emptyTitle) emptyTitle.textContent = "Sign in to continue watching";
      if (emptyText) emptyText.textContent = "Sign in or create an account to save your watch history and resume where you left off.";
    }
    if (exploreBtn) {
      const span = exploreBtn.querySelector("span");
      if (span) span.textContent = "Sign In";
      else exploreBtn.textContent = "Sign In";
      exploreBtn.onclick = () => {
        if (typeof openAuthModal === "function") openAuthModal();
      };
    }
    return;
  }

  if (!state.cwActiveFilter) state.cwActiveFilter = "all";
  if (!state.cwViewMode) {
    try {
      state.cwViewMode = localStorage.getItem("cw_queue_view") === "list" ? "list" : "grid";
    } catch {
      state.cwViewMode = "grid";
    }
  }
  if (!(state.cwSelectedItems instanceof Set)) state.cwSelectedItems = new Set();

  const resolveCwMovie = (id) => {
    if (typeof findWatchlistMediaById === "function") return findWatchlistMediaById(id);
    return MOVIES.find((m) => String(m.id) === String(id)) || null;
  };

  const getMediaCategory = (m) => {
    if (!m) return "movies";
    if (m.isAnime) return "anime";
    const t = String(m.type || "").toLowerCase();
    if (t === "tv show" || t === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0)) return "series";
    return "movies";
  };

  const getCategoryLabel = (m) => {
    if (m.is4k) return "4K UHD";
    const cat = getMediaCategory(m);
    const _cwC = document.cookie || "";
    const _cwCkb = _cwC.includes("googtrans=/en/ckb");
    const _cwAr = _cwC.includes("googtrans=/en/ar");
    if (cat === "anime") return _cwCkb ? "ئەنیمێ" : (_cwAr ? "أنمي" : "Anime");
    if (cat === "series") return _cwCkb ? "زنجیرە" : (_cwAr ? "مسلسل" : "Series");
    return _cwCkb ? "فیلم" : (_cwAr ? "فيلم" : "Movie");
  };

  const hideUndoBar = () => {
    if (state.cwUndoTimer) {
      clearTimeout(state.cwUndoTimer);
      state.cwUndoTimer = null;
    }
    if (undoBar) undoBar.classList.add("hidden");
  };

  const showUndoBar = (message, snapshot) => {
    state.cwLastRemoved = snapshot;
    if (!undoBar || !undoMessage) {
      showToast(message);
      return;
    }
    if (state.cwUndoTimer) clearTimeout(state.cwUndoTimer);
    undoMessage.textContent = message;
    undoBar.classList.remove("hidden");
    state.cwUndoTimer = setTimeout(() => {
      undoBar.classList.add("hidden");
      state.cwLastRemoved = null;
      state.cwUndoTimer = null;
    }, 6500);
  };

  if (undoActionBtn) {
    undoActionBtn.onclick = (e) => {
      e.stopPropagation();
      const snap = Array.isArray(state.cwLastRemoved) ? state.cwLastRemoved : [];
      if (snap.length === 0) {
        hideUndoBar();
        return;
      }
      snap.forEach(({ key, data }) => {
        if (data) state.continueWatching[key] = data;
      });
      localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
      if (window.CW_API && state.user) {
        window.CW_API.syncData(state.favorites, state.continueWatching);
      }
      state.cwLastRemoved = null;
      hideUndoBar();
      renderContinueWatchingShelf();
      renderContinueWatchingPage();
      showToast(snap.length === 1 ? "Restored to your queue" : `Restored ${snap.length} titles`);
    };
  }

  if (undoDismissBtn) {
    undoDismissBtn.onclick = (e) => {
      e.stopPropagation();
      state.cwLastRemoved = null;
      hideUndoBar();
    };
  }

  const removeItemsWithUndo = (ids, label) => {
    const snapshot = [];
    const seen = new Set();
    ids.forEach((rawId) => {
      const strId = String(rawId);
      const numId = Number(rawId);
      [rawId, strId, numId].forEach((k) => {
        if (Object.prototype.hasOwnProperty.call(state.continueWatching, k) && !seen.has(String(k))) {
          seen.add(String(k));
          snapshot.push({ key: strId, data: state.continueWatching[k] });
        }
        delete state.continueWatching[k];
      });
    });
    localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
    if (window.CW_API && state.user) {
      window.CW_API.syncData(state.favorites, state.continueWatching);
    }
    renderContinueWatchingShelf();
    renderContinueWatchingPage();
    showUndoBar(label, snapshot);
  };

  const allEntries = Object.values(state.continueWatching || {})
    .map((item) => {
      if (!item || !item.movieId) return null;
      const movie = resolveCwMovie(item.movieId);
      if (!movie) return null;
      return { item, movie, category: getMediaCategory(movie) };
    })
    .filter(Boolean)
    .sort((a, b) => (b.item.timestamp || 0) - (a.item.timestamp || 0));

  if (countPill) {
    countPill.textContent = String(allEntries.length);
  }

  // Wire up Grid / List view switcher
  if (viewToggle) {
    viewToggle.classList.toggle("hidden", allEntries.length === 0);
    viewToggle.querySelectorAll(".cw-view-btn").forEach((btn) => {
      const mode = btn.dataset.cwView === "list" ? "list" : "grid";
      const active = state.cwViewMode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.onclick = (e) => {
        e.stopPropagation();
        if (state.cwViewMode === mode) return;
        state.cwViewMode = mode;
        try { localStorage.setItem("cw_queue_view", mode); } catch {}
        renderContinueWatchingPage();
      };
    });
  }

  // Update category filter tabs & live counts
  if (filterTabs) {
    const counts = {
      all: allEntries.length,
      movies: allEntries.filter((e) => e.category === "movies").length,
      series: allEntries.filter((e) => e.category === "series").length,
      anime: allEntries.filter((e) => e.category === "anime").length
    };
    const _tabCookies = document.cookie || "";
    const _tabIsCkb = _tabCookies.includes("googtrans=/en/ckb");
    const _tabIsAr = _tabCookies.includes("googtrans=/en/ar");
    const labels = _tabIsCkb
      ? { all: "هەموو", movies: "فیلمەکان", series: "زنجیرەکان", anime: "ئەنیمێ" }
      : (_tabIsAr
        ? { all: "الكل", movies: "أفلام", series: "مسلسلات", anime: "أنمي" }
        : { all: "All", movies: "Movies", series: "TV Series", anime: "Anime" });
    filterTabs.querySelectorAll(".cw-filter-tab").forEach((tab) => {
      const key = tab.dataset.cwFilter || "all";
      const isActive = state.cwActiveFilter === key;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      tab.innerHTML = `<span class="notranslate" translate="no">${labels[key]}</span><span class="cw-tab-count notranslate" translate="no">${counts[key]}</span>`;
      tab.onclick = (e) => {
        e.stopPropagation();
        state.cwActiveFilter = key;
        renderContinueWatchingPage();
      };
    });
  }

  // Empty queue overall
  if (allEntries.length === 0) {
    grid.innerHTML = "";
    grid.classList.remove("cw-view-list");
    if (spotlight) { spotlight.innerHTML = ""; spotlight.classList.add("hidden"); }
    if (moreDivider) moreDivider.classList.add("hidden");
    if (toolbarRow) toolbarRow.classList.add("hidden");
    if (emptyState) {
      emptyState.classList.remove("hidden");
      const emptyTitle = document.getElementById("emptyContinueTitle");
      const emptyText = document.getElementById("emptyContinueText");
      if (emptyTitle) emptyTitle.textContent = "Nothing here yet";
      if (emptyText) emptyText.textContent = "Movies, series, and anime you start watching will appear here.";
    }
    if (selectBtn) selectBtn.classList.add("hidden");
    if (selectAllBtn) selectAllBtn.classList.add("hidden");
    if (removeBtn) removeBtn.classList.add("hidden");
    if (cancelBtn) cancelBtn.classList.add("hidden");
    if (exploreBtn) exploreBtn.onclick = () => switchView("movies");
    return;
  }

  if (toolbarRow) toolbarRow.classList.remove("hidden");

  const filteredEntries = state.cwActiveFilter === "all"
    ? allEntries
    : allEntries.filter((e) => e.category === state.cwActiveFilter);

  // Wire up Manage / Select All / Remove / Cancel buttons
  if (selectBtn && removeBtn && cancelBtn) {
    if (state.isCwSelectionMode) {
      selectBtn.classList.add("hidden");
      if (selectAllBtn) selectAllBtn.classList.remove("hidden");
      removeBtn.classList.remove("hidden");
      cancelBtn.classList.remove("hidden");
      if (selectHint) selectHint.classList.remove("hidden");

      const visibleIds = filteredEntries.map((e) => String(e.movie.id));
      const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => state.cwSelectedItems.has(id));
      if (selectAllBtn) {
        const span = selectAllBtn.querySelector("span");
        if (span) span.textContent = allVisibleSelected ? "Clear all" : "Select all";
        selectAllBtn.classList.toggle("cw-btn-active", allVisibleSelected);
        selectAllBtn.onclick = (e) => {
          e.stopPropagation();
          if (allVisibleSelected) {
            visibleIds.forEach((id) => state.cwSelectedItems.delete(id));
          } else {
            visibleIds.forEach((id) => state.cwSelectedItems.add(id));
          }
          renderContinueWatchingPage();
        };
      }

      const count = state.cwSelectedItems.size;
      if (selectHintText) {
        selectHintText.textContent = count === 0
          ? "Select items to remove"
          : `${count} selected`;
      }
      if (removeBtnText) {
        removeBtnText.textContent = `Remove (${count})`;
      }
      removeBtn.disabled = count === 0;
      removeBtn.classList.toggle("cw-btn-danger-ready", count > 0);
    } else {
      selectBtn.classList.remove("hidden");
      if (selectAllBtn) selectAllBtn.classList.add("hidden");
      removeBtn.classList.add("hidden");
      cancelBtn.classList.add("hidden");
      if (selectHint) selectHint.classList.add("hidden");
    }

    selectBtn.onclick = (e) => {
      e.stopPropagation();
      state.isCwSelectionMode = true;
      state.cwSelectedItems.clear();
      renderContinueWatchingPage();
    };

    cancelBtn.onclick = (e) => {
      e.stopPropagation();
      state.isCwSelectionMode = false;
      state.cwSelectedItems.clear();
      renderContinueWatchingPage();
    };

    removeBtn.onclick = (e) => {
      e.stopPropagation();
      if (state.cwSelectedItems.size === 0) return;
      const idsToRemove = Array.from(state.cwSelectedItems);
      state.isCwSelectionMode = false;
      state.cwSelectedItems.clear();
      const label = idsToRemove.length === 1
        ? "Removed 1 item"
        : `Removed ${idsToRemove.length} items`;
      removeItemsWithUndo(idsToRemove, label);
    };
  }

  if (filteredEntries.length === 0) {
    grid.innerHTML = "";
    grid.classList.remove("cw-view-list");
    if (spotlight) { spotlight.innerHTML = ""; spotlight.classList.add("hidden"); }
    if (moreDivider) moreDivider.classList.add("hidden");
    if (emptyState) {
      emptyState.classList.remove("hidden");
      const emptyTitle = document.getElementById("emptyContinueTitle");
      const emptyText = document.getElementById("emptyContinueText");
      if (emptyTitle) emptyTitle.textContent = "No items in this category";
      if (emptyText) emptyText.textContent = "Switch back to All to see the rest of your history.";
      if (exploreBtn) {
        const span = exploreBtn.querySelector("span");
        if (span) span.textContent = "Show all";
        exploreBtn.onclick = (e) => {
          e.stopPropagation();
          state.cwActiveFilter = "all";
          renderContinueWatchingPage();
        };
      }
    }
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  const cookies = document.cookie || "";
  const isCkb = cookies.includes("googtrans=/en/ckb");
  const isAr = cookies.includes("googtrans=/en/ar");
  const inProgressText = isCkb ? "بەردەوام بە" : (isAr ? "قيد المشاهدة" : "In progress");
  const leftText = isCkb ? "خولەک ماوە" : (isAr ? "دقيقة متبقية" : "m left");

  const getProgressInfo = (item) => {
    const isIframe = item.isIframe;
    const percent = isIframe
      ? 45
      : Math.min(100, Math.max(4, Math.round(((item.currentTime || 0) / (item.duration || 1)) * 100)));
    const minsLeft = Math.max(1, Math.round(((item.duration || 0) - (item.currentTime || 0)) / 60));
    const epTag = (item.epData && item.epData.season != null && item.epData.episode != null)
      ? `S${item.epData.season} E${item.epData.episode}`
      : "";
    const baseStatus = isIframe ? inProgressText : `${formatNumber(minsLeft)} ${leftText}`;
    const statusText = epTag ? `${epTag} · ${baseStatus}` : baseStatus;
    const pctText = isIframe ? "" : `${formatNumber(percent)}%`;
    return { percent, statusText, pctText, resumeSec: isIframe ? 0 : (item.currentTime || 0) };
  };

  // Compact horizontal "Recently watched" row when NOT in selection mode
  const useSpotlight = !state.isCwSelectionMode && spotlight && filteredEntries.length >= 1;
  const gridEntries = useSpotlight ? filteredEntries.slice(1) : filteredEntries;

  if (useSpotlight) {
    const { movie, item } = filteredEntries[0];
    const prog = getProgressInfo(item);
    const heroImg = movie.backdrop || movie.poster || "";
    const catLabel = getCategoryLabel(movie);
    const overviewInfo = getLocalizedOverview(movie);
    const overviewSnippet = (overviewInfo.text || "").trim();
    const recentlyWatchedText = isCkb ? "تازە سەیرکراو" : (isAr ? "شوهد مؤخراً" : "Recently watched");
    const resumeBtnText = isCkb ? "بەردەوام بە" : (isAr ? "استئناف" : "Resume");
    const detailsBtnText = isCkb ? "وردەکارییەکان" : (isAr ? "التفاصيل" : "Details");
    const removeBtnLabel = isCkb ? "سڕینەوە" : (isAr ? "إزالة" : "Remove");
    const metaParts = [catLabel];
    if (movie.year) metaParts.push(String(movie.year));
    if (movie.rating) metaParts.push(`★ ${movie.rating}`);
    metaParts.push(prog.pctText ? `${prog.statusText} (${prog.pctText})` : prog.statusText);

    spotlight.classList.remove("hidden");
    spotlight.innerHTML = `
      <button type="button" class="cw-featured-media" id="cwSpotPreview" aria-label="Resume ${movie.title}">
        <img src="${heroImg}" alt="${movie.title}" width="720" height="405" fetchpriority="high" decoding="async">
        <span class="cw-featured-play-hover" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
        </span>
        <span class="cw-thumb-bar" aria-hidden="true">
          <span class="cw-thumb-bar-fill" style="width: ${prog.percent}%"></span>
        </span>
      </button>
      <div class="cw-featured-body">
        <span class="cw-featured-label notranslate" translate="no">${recentlyWatchedText}</span>
        <h3 class="cw-featured-title notranslate" translate="no">${movie.title}</h3>
        <div class="cw-featured-meta notranslate" translate="no">${metaParts.join("  ·  ")}</div>
        ${overviewSnippet ? `<p class="cw-featured-overview ${overviewInfo.isKurdish ? 'notranslate' : ''}" ${overviewInfo.isKurdish ? 'translate="no"' : ''}>${overviewSnippet}</p>` : ""}
        <div class="cw-featured-actions">
          <button type="button" class="cw-btn cw-btn-primary" id="cwSpotResumeBtn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
            <span class="notranslate" translate="no">${resumeBtnText}</span>
          </button>
          <button type="button" class="cw-btn cw-btn-secondary" id="cwSpotDetailsBtn">
            <span class="notranslate" translate="no">${detailsBtnText}</span>
          </button>
          <button type="button" class="cw-btn cw-btn-text" id="cwSpotRemoveBtn">
            <span class="notranslate" translate="no">${removeBtnLabel}</span>
          </button>
        </div>
      </div>
    `;

    const doResumeLead = (e) => {
      e.stopPropagation();
      openVideoPlayer(movie.id, prog.resumeSec, Boolean(movie.is4k));
    };
    const spotResume = document.getElementById("cwSpotResumeBtn");
    const spotPreview = document.getElementById("cwSpotPreview");
    const spotDetails = document.getElementById("cwSpotDetailsBtn");
    const spotRemove = document.getElementById("cwSpotRemoveBtn");
    if (spotResume) spotResume.onclick = doResumeLead;
    if (spotPreview) spotPreview.onclick = doResumeLead;
    if (spotDetails) {
      spotDetails.onclick = (e) => {
        e.stopPropagation();
        state.currentDetailsFrom4k = Boolean(movie.is4k);
        openDetailsModal(movie.id, Boolean(movie.is4k));
      };
    }
    if (spotRemove) {
      spotRemove.onclick = (e) => {
        e.stopPropagation();
        removeItemsWithUndo([movie.id], `Removed “${movie.title}”`);
      };
    }
  } else if (spotlight) {
    spotlight.innerHTML = "";
    spotlight.classList.add("hidden");
  }

  if (moreDivider) {
    if (useSpotlight && gridEntries.length > 0) {
      moreDivider.classList.remove("hidden");
    } else {
      moreDivider.classList.add("hidden");
    }
  }

  const isListView = state.cwViewMode === "list";
  grid.classList.toggle("cw-view-list", isListView);

  grid.innerHTML = gridEntries
    .map(({ item, movie }) => {
      const prog = getProgressInfo(item);
      const catLabel = getCategoryLabel(movie);
      const isSelected = state.isCwSelectionMode && state.cwSelectedItems.has(String(movie.id));
      const selectedClass = isSelected ? "cw-selected" : "";
      const selectModeClass = state.isCwSelectionMode ? "cw-in-select-mode" : "";
      const thumbImg = movie.backdrop || movie.poster || "";
      const subMeta = prog.pctText ? `${prog.statusText} · ${prog.pctText}` : `${catLabel} · ${prog.statusText}`;

      const selectionUI = state.isCwSelectionMode
        ? `<div class="cw-selection-badge ${isSelected ? "selected" : ""}" aria-hidden="true">
             <svg class="cw-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
               <polyline points="20 6 9 17 4 12"></polyline>
             </svg>
           </div>
           <div class="cw-selection-overlay ${isSelected ? "active" : ""}" aria-hidden="true"></div>`
        : `<button type="button" class="cw-still-remove" data-remove-id="${movie.id}" title="Remove" aria-label="Remove ${movie.title}">
             <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
           </button>
           <span class="cw-still-play-overlay" aria-hidden="true">
             <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
           </span>`;

      if (isListView) {
        const metaLine = [catLabel, movie.year || "", prog.pctText ? `${prog.statusText} · ${prog.pctText}` : prog.statusText].filter(Boolean).join("  ·  ");
        return `
        <div class="movie-card continue-card cw-list-row ${selectedClass} ${selectModeClass}" data-id="${movie.id}" data-is4k="${movie.is4k ? "1" : "0"}" data-resume-sec="${prog.resumeSec}" tabindex="0" role="group" aria-label="${movie.title}">
          <div class="card-poster-wrap continue-poster-wrap cw-list-thumb" data-resume-id="${movie.id}" data-resume-sec="${prog.resumeSec}">
            <img src="${thumbImg}" alt="${movie.title}" width="320" height="180" class="card-poster" loading="lazy" decoding="async">
            ${selectionUI}
            <div class="cw-thumb-bar" aria-hidden="true">
              <div class="cw-thumb-bar-fill" style="width: ${prog.percent}%"></div>
            </div>
          </div>
          <div class="cw-list-info">
            <h4 class="cw-still-title notranslate" translate="no" data-info-id="${movie.id}">${movie.title}</h4>
            <div class="cw-list-meta notranslate" translate="no">${metaLine}</div>
            <div class="cw-list-bar" aria-hidden="true"><div class="cw-list-bar-fill" style="width: ${prog.percent}%"></div></div>
          </div>
          ${!state.isCwSelectionMode ? `
          <div class="cw-list-actions">
            <button type="button" class="cw-btn cw-btn-primary cw-btn-sm" data-resume-id="${movie.id}" data-resume-sec="${prog.resumeSec}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
              <span>Resume</span>
            </button>
            <button type="button" class="cw-btn cw-btn-secondary cw-btn-sm" data-info-id="${movie.id}">
              <span>Details</span>
            </button>
            <button type="button" class="cw-btn cw-btn-text cw-btn-sm" data-remove-id="${movie.id}" aria-label="Remove ${movie.title}">
              <span>Remove</span>
            </button>
          </div>` : ""}
        </div>`;
      }

      return `
      <div class="movie-card continue-card cw-still-card ${selectedClass} ${selectModeClass}" data-id="${movie.id}" data-is4k="${movie.is4k ? "1" : "0"}" data-resume-sec="${prog.resumeSec}" tabindex="0" role="group" aria-label="${movie.title}">
        <div class="card-poster-wrap continue-poster-wrap cw-still-frame" data-resume-id="${movie.id}" data-resume-sec="${prog.resumeSec}">
          <img src="${thumbImg}" alt="${movie.title}" width="512" height="288" class="card-poster" loading="lazy" decoding="async">
          ${selectionUI}
          <div class="cw-thumb-bar" aria-hidden="true">
            <div class="cw-thumb-bar-fill" style="width: ${prog.percent}%"></div>
          </div>
        </div>
        <div class="cw-still-footer">
          <div class="cw-still-text">
            <h4 class="cw-still-title notranslate" translate="no" data-info-id="${movie.id}">${movie.title}</h4>
            <div class="cw-still-sub notranslate" translate="no">${subMeta}</div>
          </div>
          ${!state.isCwSelectionMode ? `
          <button type="button" class="cw-still-info-btn" data-info-id="${movie.id}" title="Details" aria-label="Details for ${movie.title}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
          </button>` : ""}
        </div>
      </div>`;
    })
    .join("");

  // Bind all card/row click & keyboard handlers cleanly
  grid.querySelectorAll(".cw-still-card, .cw-list-row").forEach((card) => {
    const id = card.dataset.id;
    const is4k = card.dataset.is4k === "1";
    const defaultSec = parseFloat(card.dataset.resumeSec || "0") || 0;

    const toggleSelect = () => {
      const key = String(id);
      if (state.cwSelectedItems.has(key)) {
        state.cwSelectedItems.delete(key);
      } else {
        state.cwSelectedItems.add(key);
      }
      renderContinueWatchingPage();
    };

    card.querySelectorAll("[data-resume-id]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        if (state.isCwSelectionMode) {
          toggleSelect();
          return;
        }
        const sec = parseFloat(el.dataset.resumeSec || "0") || 0;
        openVideoPlayer(id, sec, is4k);
      };
    });

    card.querySelectorAll("[data-info-id]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        if (state.isCwSelectionMode) {
          toggleSelect();
          return;
        }
        state.currentDetailsFrom4k = is4k;
        openDetailsModal(id, is4k);
      };
    });

    card.querySelectorAll("[data-remove-id]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const m = resolveCwMovie(id);
        removeItemsWithUndo([id], `Removed “${m ? m.title : "Title"}”`);
      };
    });

    card.onclick = (e) => {
      e.stopPropagation();
      if (state.isCwSelectionMode) {
        toggleSelect();
        return;
      }
      openVideoPlayer(id, defaultSec, is4k);
    };

    card.onkeydown = (e) => {
      if (e.target !== card) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (state.isCwSelectionMode) {
          toggleSelect();
        } else {
          openVideoPlayer(id, defaultSec, is4k);
        }
      }
    };
  });
}

function renderFilteredGrid(movieList, titleText, searchQuery = null) {
  const filteredSection = document.getElementById("filteredSection");
  const defaultShelves = document.getElementById("defaultShelves");
  const watchlistSection = document.getElementById("watchlistSection");
  const continueSection = document.getElementById("continueSection");
  const filteredGrid = document.getElementById("filteredGrid");
  const filteredTitle = document.getElementById("filteredTitle");
  const filteredCount = document.getElementById("filteredCount");

  // Hide default shelves, watchlist, continue, and browse sections; show filtered section
  defaultShelves.classList.add("hidden");
  if (watchlistSection) watchlistSection.classList.add("hidden");
  if (continueSection) continueSection.classList.add("hidden");
  const moviesSection = document.getElementById("moviesSection");
  const seriesSection = document.getElementById("seriesSection");
  if (moviesSection) moviesSection.classList.add("hidden");
  if (seriesSection) seriesSection.classList.add("hidden");
  filteredSection.classList.remove("hidden");

  filteredTitle.textContent = titleText;
  filteredCount.textContent = `${movieList.length} ${movieList.length === 1 ? "title" : "titles"} found`;

  if (movieList.length === 0) {
    const safeQuery = searchQuery ? String(searchQuery).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) : '';
    const isCkb = (document.cookie || '').includes('googtrans=/en/ckb');
    const isAr = (document.cookie || '').includes('googtrans=/en/ar');
    const headingText = safeQuery
      ? (isCkb ? `هیچ ئەنجامێک نەدۆزرایەوە بۆ ${safeQuery}` : (isAr ? `لا توجد نتائج لـ ${safeQuery}` : `No results found for ${safeQuery}`))
      : (isCkb ? 'هیچ ناونیشانێک نەدۆزرایەوە' : (isAr ? 'لم يتم العثور على نتائج' : 'No titles found'));
    const subText = isCkb
      ? 'ئەم ناونیشانە لە کەتەلۆگەکەماندا نییە. دەتوانیت داوای پێشنیار لە یاریدەدەری زیرەکی CineWatch بکەیت.'
      : (isAr ? 'هذا العنوان غير متوفر حالياً في المكتبة. جرب البحث بكلمة أخرى أو اطلب اقتراحات من المساعد الذكي.' : 'This title is not currently in our catalog. Try another keyword or ask CineWatch AI for similar picks.');
    const exploreLabel = isCkb ? 'گەڕان لە هەموو ناونیشانەکان' : (isAr ? 'استكشاف كل العناوين' : 'Explore All Titles');
    const aiBtnLabel = isCkb ? 'داوا لە CineWatch AI بکە' : (isAr ? 'اسأل CineWatch AI' : 'Ask CineWatch AI');

    filteredGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon"><ion-icon name="search-outline"></ion-icon></div>
        <h3>${headingText}</h3>
        <p>${subText}</p>
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap; justify-content:center; margin-top:1.25rem;">
          ${safeQuery ? `<button class="btn btn-primary" onclick="if(window.openAiWithPrompt) window.openAiWithPrompt(${JSON.stringify(searchQuery).replace(/"/g, '&quot;')})"><ion-icon name="sparkles-outline" style="vertical-align:-2px;margin-right:4px;"></ion-icon>${aiBtnLabel}</button>` : ''}
          <button class="btn ${safeQuery ? 'btn-secondary' : 'btn-primary'}" onclick="switchView('movies')">${exploreLabel}</button>
        </div>
      </div>
      <div id="filteredAiSuggestionsHost" style="grid-column: 1 / -1;"></div>
    `;

    if (searchQuery && typeof findSmartAiCandidates === "function") {
      const candidates = findSmartAiCandidates(searchQuery);
      const host = document.getElementById("filteredAiSuggestionsHost");
      if (host && candidates.length > 0) {
        const ui = getSearchUiStrings(searchQuery);
        const renderSuggestions = (noteText, list) => {
          if (!list || list.length === 0) return;
          const isMobileGrid = typeof window !== 'undefined' && window.innerWidth <= 768;
          host.innerHTML = `
            <div style="margin-top:0.75rem;">
              <div class="search-section-header" style="margin-bottom:0.85rem;"><span>${escapeSearchHtml(noteText)}</span></div>
              <div class="browse-grid" style="margin-bottom:0 !important;">
                ${list.slice(0, 8).map(m => createMovieCardHTML(m, null, isMobileGrid)).join("")}
              </div>
            </div>
          `;
          host.querySelectorAll(".movie-card").forEach((card) => {
            card.onclick = (ev) => {
              ev.stopPropagation();
              state.currentDetailsFrom4k = false;
              openDetailsModal(card.dataset.id, false);
            };
          });
        };
        renderSuggestions(ui.relatedLabel, candidates.slice(0, 4));
        if (typeof window.querySmartSearchAI === "function") {
          window.querySmartSearchAI(searchQuery, state.searchFilter, candidates).then((aiRes) => {
            if (aiRes && aiRes.items && aiRes.items.length > 0) {
              renderSuggestions(ui.relatedLabel, aiRes.items);
            }
          }).catch(() => {});
        }
      }
    }
  } else {
    const isMobileFiltered = typeof window !== 'undefined' && window.innerWidth <= 768;
    filteredGrid.innerHTML = movieList.map(m => createMovieCardHTML(m, null, isMobileFiltered)).join("");
    filteredGrid.querySelectorAll(".movie-card").forEach((card) => {
      card.onclick = (e) => {
        e.stopPropagation();
        state.currentDetailsFrom4k = false;
        openDetailsModal(card.dataset.id, false);
      };
    });
  }
}

// ==========================================
// BROWSE SECTION RENDERERS (Movies & Series)
// ==========================================


/** Browse View Mode (Backdrop vs Poster) */
function getBrowseViewMode() {
  // Mobile screens (<= 768px) are strictly poster view only
  if (typeof window !== "undefined" && window.innerWidth <= 768) {
    return "poster";
  }
  const saved = localStorage.getItem("cw_browse_view_mode");
  if (saved === "poster" || saved === "backdrop") {
    return saved;
  }
  return "backdrop";
}

function updateBrowseViewToggles() {
  const currentMode = getBrowseViewMode();
  document.querySelectorAll(".browse-view-toggle").forEach((wrap) => {
    wrap.querySelectorAll(".view-toggle-btn").forEach((btn) => {
      const isMatch = btn.dataset.mode === currentMode;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
  });
}

function setBrowseViewMode(mode) {
  if (mode !== "poster" && mode !== "backdrop") return;
  localStorage.setItem("cw_browse_view_mode", mode);
  updateBrowseViewToggles();

  // Re-render currently active view
  if (state.activeView === "movies") {
    renderMoviesSection();
  } else if (state.activeView === "series") {
    renderSeriesSection();
  } else if (state.activeView === "anime") {
    renderAnimeSection();
  } else if (state.activeView === "4k") {
    render4kSection();
  }
}
window.getBrowseViewMode = getBrowseViewMode;
window.setBrowseViewMode = setBrowseViewMode;
window.updateBrowseViewToggles = updateBrowseViewToggles;

/** Render paginated cards into a grid container */
function renderBrowseGrid(items, gridId, page) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  const start = (page - 1) * BROWSE_PAGE_SIZE;
  const pageItems = items.slice(start, start + BROWSE_PAGE_SIZE);
  if (pageItems.length === 0) {
    grid.innerHTML = `
      <div class="browse-empty">
        <div class="empty-icon">🎬</div>
        <h3>No titles found</h3>
        <p>Try a different filter.</p>
      </div>`;
  } else {
    const viewMode = getBrowseViewMode();
    const isPoster = viewMode === "poster";
    
    if (isPoster) {
      grid.classList.add("poster-view");
      grid.classList.remove("backdrop-view");
    } else {
      grid.classList.add("backdrop-view");
      grid.classList.remove("poster-view");
    }

    grid.innerHTML = pageItems.map(m => createMovieCardHTML(m, null, isPoster, { is4kViews: gridId === "fourkGrid" })).join("");
    grid.querySelectorAll(".movie-card").forEach((card) => {
      card.onclick = (e) => {
        e.stopPropagation();
        if (gridId === "fourkGrid") {
          state.currentDetailsFrom4k = true;
          openDetailsModal(card.dataset.id, true);
        } else {
          state.currentDetailsFrom4k = false;
          openDetailsModal(card.dataset.id, false);
        }
      };
    });
  }
}

/** Render pagination controls */
function renderBrowsePagination(paginationId, currentPage, totalPages, onPageChange) {
  const container = document.getElementById(paginationId);
  if (!container || totalPages <= 1) {
    if (container) container.innerHTML = "";
    return;
  }

  const MAX_VISIBLE = 7; // max numbered buttons (excluding prev/next)
  let pages = [];

  if (totalPages <= MAX_VISIBLE + 2) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    const start = Math.max(2, currentPage - 2);
    const end = Math.min(totalPages - 1, currentPage + 2);
    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
  }

  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');
  const prevText = isCkb ? '&lsaquo; پێشوو' : (isAr ? '&lsaquo; السابق' : '&lsaquo; Prev');
  const nextText = isCkb ? 'دواتر &rsaquo;' : (isAr ? 'التالي &rsaquo;' : 'Next &rsaquo;');
  const goText = isCkb ? 'بڕۆ' : (isAr ? 'انتقال' : 'Go');
  const jumpTitle = isCkb ? 'بڕۆ بۆ پەڕە' : (isAr ? 'الانتقال إلى صفحة' : 'Jump to page');

  let html = `<button class="page-btn prev-btn notranslate" translate="no" ${currentPage === 1 ? "disabled" : ""} data-page="${currentPage - 1}">${prevText}</button>`;
  pages.forEach((p) => {
    if (p === "...") {
      html += `<span class="page-ellipsis notranslate" translate="no">&hellip;</span>`;
    } else {
      html += `<button class="page-btn notranslate ${p === currentPage ? "active" : ""}" translate="no" data-page="${p}">${formatNumber(p)}</button>`;
    }
  });
  html += `<button class="page-btn next-btn notranslate" translate="no" ${currentPage === totalPages ? "disabled" : ""} data-page="${currentPage + 1}">${nextText}</button>`;

  // Add jump to page input
  html += `
    <div class="page-jump">
      <input type="text" inputmode="numeric" pattern="[0-9]*" class="page-jump-input notranslate" translate="no" id="${paginationId}-jump-input" placeholder="${goText}" title="${jumpTitle}">
      <button class="page-btn page-jump-btn notranslate" translate="no" id="${paginationId}-jump-btn">${goText}</button>
    </div>
  `;

  container.innerHTML = html;

  container.querySelectorAll(".page-btn:not(:disabled):not(.page-jump-btn)").forEach((btn) => {
    btn.onclick = () => {
      const p = parseInt(btn.dataset.page, 10);
      if (!isNaN(p)) {
        if (typeof window.handlePaginationWithAd === 'function') {
          window.handlePaginationWithAd(p, onPageChange);
        } else {
          onPageChange(p);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    };
  });

  const jumpInput = document.getElementById(`${paginationId}-jump-input`);
  const jumpBtn = document.getElementById(`${paginationId}-jump-btn`);

  if (jumpInput && jumpBtn) {
    const jumpToPage = () => {
      let rawVal = String(jumpInput.value || '').trim();
      rawVal = rawVal.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
      const p = parseInt(rawVal, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages) {
        if (typeof window.handlePaginationWithAd === 'function') {
          window.handlePaginationWithAd(p, onPageChange);
        } else {
          onPageChange(p);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    };
    jumpBtn.onclick = jumpToPage;
    jumpInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") jumpToPage();
    });
  }
}

/** Get filtered list for movies section */
function getMoviesList() {
  return MOVIES.filter((m) => {
    const isAnime = Boolean(m.isAnime || String(m.type || '').toLowerCase() === "anime" || (m.genres && m.genres.some(g => String(g).toLowerCase() === "anime")));
    const isSeries = Boolean(String(m.type || '').toLowerCase() === "tv show" || String(m.type || '').toLowerCase() === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0));
    return !isAnime && !isSeries && (String(m.type || '').toLowerCase() === "movie" || !m.type);
  });
}

/** Get filtered list for series section */
function getSeriesList() {
  return MOVIES.filter((m) => {
    const isAnime = Boolean(m.isAnime || String(m.type || '').toLowerCase() === "anime" || (m.genres && m.genres.some(g => String(g).toLowerCase() === "anime")));
    return !isAnime && (String(m.type || '').toLowerCase() === "tv show" || String(m.type || '').toLowerCase() === "series" || (Array.isArray(m.seasons) && m.seasons.length > 0));
  });
}


function get4kList() {
  if (Array.isArray(FOURK_CATALOG) && FOURK_CATALOG.length > 0) {
    return FOURK_CATALOG;
  }
  return (window._FOURK_DATA || []).map(m => ({
    ...m,
    is4k: true,
    from4kSection: true,
    videoUrl: m.videoUrl
  }));
}

function getAnimeList() {
  return MOVIES.filter((m) => m.isAnime || String(m.type || '').toLowerCase() === "anime" || (m.genres && m.genres.some(g => String(g).toLowerCase() === "anime")));
}

/** Apply the active genre filter to a list (delegates to Smart Filters when available) */
function applyBrowseFilter(list, genre, section) {
  if (section && window.CWFilters && typeof window.CWFilters.apply === "function") {
    return window.CWFilters.apply(list, section);
  }
  if (!genre || genre === "all") return list;
  return list.filter((m) => m.genres && m.genres.includes(genre));
}

/** Render (or re-render) the full Movies browse section */
function renderMoviesSection() {
  const allMovies = getMoviesList();
  const filtered = applyBrowseFilter(allMovies, state.moviesFilter, "movies");
  const totalPages = Math.max(1, Math.ceil(filtered.length / BROWSE_PAGE_SIZE));

  // Clamp page in case filter change reduced total
  if (state.moviesPage > totalPages) state.moviesPage = totalPages;

  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');

  // Update count badge (next to heading)
  const countEl = document.getElementById("moviesCount");
  if (countEl) countEl.textContent = isCkb ? `${formatNumber(filtered.length)} فیلم` : (isAr ? `${filtered.length} فيلم` : `${filtered.length} title${filtered.length !== 1 ? "s" : ""}`);

  // Update count label (between filters and grid)
  const labelEl = document.getElementById("moviesCountLabel");
  if (labelEl) {
    labelEl.textContent = isCkb ? `ناونیشانەکان: ${formatNumber(filtered.length)}` : (isAr ? `العناوين: ${filtered.length}` : `Titles: ${filtered.length}`);
  }

  // Sync active filter button
  if (window.CWFilters) window.CWFilters.sync("movies");
  else document.querySelectorAll("#moviesFilterBar .browse-filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.genre === state.moviesFilter);
  });

  renderBrowseGrid(filtered, "moviesGrid", state.moviesPage);
  renderBrowsePagination("moviesPagination", state.moviesPage, totalPages, (p) => {
    state.moviesPage = p;
    renderMoviesSection();
  });
}

/** Render (or re-render) the full Series browse section */
function renderSeriesSection() {
  const allSeries = getSeriesList();
  const filtered = applyBrowseFilter(allSeries, state.seriesFilter, "series");
  const totalPages = Math.max(1, Math.ceil(filtered.length / BROWSE_PAGE_SIZE));

  if (state.seriesPage > totalPages) state.seriesPage = totalPages;

  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');

  const countEl = document.getElementById("seriesCount");
  if (countEl) countEl.textContent = isCkb ? `${formatNumber(filtered.length)} زنجیرە` : (isAr ? `${filtered.length} مسلسل` : `${filtered.length} title${filtered.length !== 1 ? "s" : ""}`);

  // Update count label (between filters and grid)
  const labelEl = document.getElementById("seriesCountLabel");
  if (labelEl) {
    labelEl.textContent = isCkb ? `ناونیشانەکان: ${formatNumber(filtered.length)}` : (isAr ? `العناوين: ${filtered.length}` : `Titles: ${filtered.length}`);
  }

  if (window.CWFilters) window.CWFilters.sync("series");
  else document.querySelectorAll("#seriesFilterBar .browse-filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.genre === state.seriesFilter);
  });

  renderBrowseGrid(filtered, "seriesGrid", state.seriesPage);
  renderBrowsePagination("seriesPagination", state.seriesPage, totalPages, (p) => {
    state.seriesPage = p;
    renderSeriesSection();
  });
}

/** Render (or re-render) the full Anime browse section */

function render4kSection() {
  const all4k = get4kList();
  const filtered = applyBrowseFilter(all4k, state.fourkFilter || 'all');
  const totalPages = Math.max(1, Math.ceil(filtered.length / BROWSE_PAGE_SIZE));

  if ((state.fourkPage || 1) > totalPages) state.fourkPage = totalPages;
  const currPage = state.fourkPage || 1;

  const countEl = document.getElementById("fourkCount");
  if (countEl) countEl.textContent = `${filtered.length} title${filtered.length !== 1 ? "s" : ""}`;

  const labelEl = document.getElementById("fourkCountLabel");
  if (labelEl) labelEl.textContent = `Titles: ${filtered.length}`;

  renderBrowseGrid(filtered, "fourkGrid", currPage);
  renderBrowsePagination("fourkPagination", currPage, totalPages, (p) => {
    state.fourkPage = p;
    render4kSection();
  });
}

// ==========================================
// ACTORS DIRECTORY & PORTRAIT PHOTO CACHE
// ==========================================
const ACTOR_PHOTO_STORAGE_KEY = "cw_actor_photos_v3";
const ACTOR_PHOTO_CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const ACTOR_PHOTO_MISS_TTL_MS = 24 * 60 * 60 * 1000;
const ACTORS_PAGE_SIZE = 24;
const LATEST_ACTOR_PORTRAITS = {
  "tom holland": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/TomHolland-byPhilipRomano.jpg/330px-TomHolland-byPhilipRomano.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "zendaya": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Zendaya-byPhilipRomano.jpg/330px-Zendaya-byPhilipRomano.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "jacob batalon": "https://m.media-amazon.com/images/M/MV5BZjU5ZjQwMWEtOWM5OS00ODJmLThiZTMtODhkNTc2MWI3MWZjXkEyXkFqcGc@._V1_UX400_.jpg",
  "jon bernthal": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/JonBernthal-byPhilipRomano2.jpg/330px-JonBernthal-byPhilipRomano2.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "tramell tillman": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Tramel_Tillman_at_the_2025_Cannes_Film_Festival_05.jpg/330px-Tramel_Tillman_at_the_2025_Cannes_Film_Festival_05.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "michael mando": "https://m.media-amazon.com/images/M/MV5BYWU4NjNmYzItNjhhYS00Zjc2LTg2OWMtYjM0NGQ3YmUyOWU1XkEyXkFqcGc@._V1_UX400_.jpg",
  "mark ruffalo": "https://m.media-amazon.com/images/M/MV5BM2JiYzA0ZGItNmFhYy00MjIyLWEwN2QtMzRmNDUyNjNiZjBiXkEyXkFqcGc@._V1_UX400_.jpg",
  "matt damon": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/MattDamon-byPhilipRomano2.jpg/330px-MattDamon-byPhilipRomano2.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "anne hathaway": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Anne_Hathaway_at_98th_Oscars_02.png/500px-Anne_Hathaway_at_98th_Oscars_02.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
  "robert pattinson": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Robert_Pattinson_at_Berlinale_2025.jpg/500px-Robert_Pattinson_at_Berlinale_2025.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
  "jason momoa": "https://m.media-amazon.com/images/M/MV5BOTBhMTQxZWMtYTE5ZC00NTk4LWEyYjItZTc0Nzg5YjZkMDI1XkEyXkFqcGc@._V1_UX400_.jpg",
  "brittany snow": "https://m.media-amazon.com/images/M/MV5BNjE1MDkzNjUtMDQ5Mi00MzE1LWJkYWUtNzY5ZTQwZDZlODJlXkEyXkFqcGc@._V1_CR169,1,1015,1523_.jpg",
  "tom cruise": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg/330px-Tom_Cruise_at_53rd_Saturn_Awards_2026-01.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "chris evans": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Chris_Evans_at_the_2025_Toronto_International_Film_Festival_%28cropped%29.jpg/330px-Chris_Evans_at_the_2025_Toronto_International_Film_Festival_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "dominic mclaughlin": "https://static.tvmaze.com/uploads/images/medium_portrait/570/1427441.jpg",
  "arabella stanton": "https://static.tvmaze.com/uploads/images/medium_portrait/570/1427442.jpg",
  "alastair stout": "https://static.tvmaze.com/uploads/images/medium_portrait/570/1427444.jpg",
  "john lithgow": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/John_Lithgow_at_Met_Opera_Opening_in_2008.jpg/330px-John_Lithgow_at_Met_Opera_Opening_in_2008.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "janet mcteer": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Janet_McTeer_Berlin_2015.jpg/330px-Janet_McTeer_Berlin_2015.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "paapa essiedu": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Paapa_Essiedu_%28The_Outrun%2C_Berlinale_2024%29_%28cropped%29.jpg/330px-Paapa_Essiedu_%28The_Outrun%2C_Berlinale_2024%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "nick frost": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Nick_Frost_by_Gage_Skidmore_3.jpg/330px-Nick_Frost_by_Gage_Skidmore_3.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
};
const ACTOR_AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #b91c1c, #7f1d1d)",
  "linear-gradient(135deg, #1d4ed8, #1e3a8a)",
  "linear-gradient(135deg, #6d28d9, #4c1d95)",
  "linear-gradient(135deg, #0f766e, #134e4a)",
  "linear-gradient(135deg, #c2410c, #7c2d12)",
  "linear-gradient(135deg, #be185d, #831843)",
  "linear-gradient(135deg, #0369a1, #0c4a6e)",
  "linear-gradient(135deg, #4338ca, #312e81)"
];

let actorPhotoMemCache = null;
const actorPhotoInFlight = new Map();
const actorPhotoQueue = [];
let actorPhotoActiveCount = 0;
let cachedActorsDirMeta = { len: -1, firstId: "", lastId: "", list: [], byKey: new Map() };

function normalizeActorKey(name) {
  return String(name || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function escapeActorAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function parseCastNames(rawCast) {
  if (!rawCast) return [];
  const items = Array.isArray(rawCast) ? rawCast : [rawCast];
  const seen = new Set();
  const names = [];
  items.forEach((entry) => {
    if (!entry) return;
    String(entry)
      .split(/,\s*/g)
      .forEach((part) => {
        const clean = part.replace(/\s+/g, " ").trim();
        if (!clean || clean === "-" || /^n\/a$/i.test(clean)) return;
        const key = normalizeActorKey(clean);
        if (!key || seen.has(key)) return;
        seen.add(key);
        names.push(clean);
      });
  });
  return names;
}

function getActorInitials(name) {
  const cleaned = String(name || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .trim();
  const parts = cleaned
    .split(/\s+/)
    .map((p) => p.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getActorAvatarGradient(name) {
  let hash = 0;
  const str = String(name || "");
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return ACTOR_AVATAR_GRADIENTS[Math.abs(hash) % ACTOR_AVATAR_GRADIENTS.length];
}

function getActorPhotoStore() {
  if (actorPhotoMemCache) return actorPhotoMemCache;
  actorPhotoMemCache = {};
  try {
    localStorage.removeItem("cw_actor_photos_v1");
    localStorage.removeItem("cw_actor_photos_v2");
    const raw = localStorage.getItem(ACTOR_PHOTO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") actorPhotoMemCache = parsed;
    }
  } catch (e) {}
  return actorPhotoMemCache;
}

function saveActorPhotoStore(key, url) {
  const store = getActorPhotoStore();
  store[key] = { u: url || "", t: Date.now() };
  try {
    const keys = Object.keys(store);
    if (keys.length > 1200) {
      keys
        .sort((a, b) => (store[a]?.t || 0) - (store[b]?.t || 0))
        .slice(0, keys.length - 1000)
        .forEach((oldKey) => delete store[oldKey]);
    }
    localStorage.setItem(ACTOR_PHOTO_STORAGE_KEY, JSON.stringify(store));
  } catch (e) {}
}

function getCachedActorPhoto(name) {
  const key = normalizeActorKey(name);
  if (LATEST_ACTOR_PORTRAITS[key]) return LATEST_ACTOR_PORTRAITS[key];
  const store = getActorPhotoStore();
  const entry = store[key];
  if (!entry || typeof entry !== "object") return undefined;
  const age = Date.now() - (entry.t || 0);
  const ttl = entry.u ? ACTOR_PHOTO_CACHE_TTL_MS : ACTOR_PHOTO_MISS_TTL_MS;
  if (age > ttl) {
    delete store[key];
    return undefined;
  }
  return entry.u || "";
}

async function fetchTvmazeActorPhoto(name) {
  const cleanSearchName = String(name || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s+/g, " ")
    .trim() || String(name || "").trim();
  const targetKey = normalizeActorKey(cleanSearchName);
  if (!targetKey) return "";
  try {
    const res = await fetch(`https://api.tvmaze.com/search/people?q=${encodeURIComponent(cleanSearchName)}`);
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) {
        const exact = list.find((item) => {
          const pName = normalizeActorKey(item?.person?.name);
          return pName === targetKey && (item?.person?.image?.medium || item?.person?.image?.original);
        });
        const imgUrl = exact?.person?.image?.medium || exact?.person?.image?.original;
        if (imgUrl) return imgUrl;
      }
    }
  } catch (e) {}
  return "";
}

function attachActorImgHandlers(img, actorName, actorKey) {
  if (!img) return;
  img.onload = () => img.classList.add("is-loaded");
  img.onerror = () => {
    img.classList.remove("is-loaded");
    if (img.dataset.fallbackTried) return;
    img.dataset.fallbackTried = "1";
    const nameToTry = actorName || img.getAttribute("alt") || "";
    const keyToSave = actorKey || img.dataset.actorPhotoKey || "";
    if (!nameToTry) return;
    fetchTvmazeActorPhoto(nameToTry).then((fallbackUrl) => {
      if (fallbackUrl && img.getAttribute("src") !== fallbackUrl) {
        if (keyToSave) saveActorPhotoStore(keyToSave, fallbackUrl);
        img.src = fallbackUrl;
      }
    });
  };
}

function applyActorPhotoToDom(actorKey, url) {
  if (!url) return;
  document.querySelectorAll('img[data-actor-photo-key]').forEach((img) => {
    if (img.dataset.actorPhotoKey === actorKey && img.getAttribute("src") !== url) {
      attachActorImgHandlers(img, img.getAttribute("alt"), actorKey);
      img.src = url;
    }
  });
}

async function fetchWikiRestActorPhoto(cleanSearchName) {
  const baseSlug = cleanSearchName.replace(/\s+/g, "_");
  const slugs = [baseSlug, `${baseSlug}_(actor)`, `${baseSlug}_(actress)`];
  const actorDescRe = /actor|actress|filmmaker|voice|comedian|performer|singer|director|stunt|celebrity|television/i;

  for (let i = 0; i < slugs.length; i++) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slugs[i])}`
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (data?.type === "disambiguation" || !data?.thumbnail?.source) continue;
      const src = data.thumbnail.source;
      if (/\.svg(\?|$)/i.test(src)) continue;
      const desc = data.description || "";
      if (i === 0 && desc && !actorDescRe.test(desc)) continue;
      if (i > 0 && !actorDescRe.test(desc)) continue;
      return src;
    } catch (e) {}
  }
  return "";
}

async function fetchNewestCommonsSoloPortrait(cleanSearchName) {
  const words = normalizeActorKey(cleanSearchName)
    .split(" ")
    .filter((w) => w.length >= 2);
  if (words.length === 0) return "";
  try {
    const query = `"${cleanSearchName}" filetype:bitmap`;
    const res = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrsort=create_timestamp_desc&gsrlimit=12&prop=imageinfo&iiprop=url|timestamp|extmetadata|dimensions&iiurlwidth=450&format=json&origin=*`
    );
    if (!res.ok) return "";
    const data = await res.json();
    const pages = Object.values(data?.query?.pages || {});
    const rejectTitleRe = /\b(and|with|cast|crew|group|panel|poster|logo|signature|autograph|19\d\d|200\d|201\d|2020|2021|2022|2023)\b|&|,\s+|\s+y\s+|\s+et\s+|\.(webm|ogv|svg|gif)$/i;

    const candidates = pages
      .map((p) => {
        const ii = p?.imageinfo?.[0];
        if (!ii?.thumburl) return null;
        const w = ii.width || 0;
        const h = ii.height || 0;
        if (w < 260 || h < 260 || w > h * 1.1) return null;

        const rawTitle = p.title || "";
        if (rejectTitleRe.test(rawTitle)) return null;
        const normTitle = normalizeActorKey(rawTitle.replace(/[_.-]+/g, " "));
        if (!words.every((wPart) => normTitle.includes(wPart))) return null;

        const dto = String(ii.extmetadata?.DateTimeOriginal?.value || "")
          .replace(/<[^>]+>/g, "")
          .trim();
        const yearMatch = dto.match(/^(202[4-6])/) || rawTitle.match(/\b(202[4-6])\b/);
        const year = yearMatch ? parseInt(yearMatch[1], 10) : 0;
        if (year < 2024) return null;

        return { year, url: ii.thumburl };
      })
      .filter(Boolean)
      .sort((a, b) => b.year - a.year);

    return candidates[0]?.url || "";
  } catch (e) {}
  return "";
}

async function fetchActorPhotoFromApis(name, allowCommonsUpgrade = true, key = "") {
  const cleanSearchName = String(name || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s+/g, " ")
    .trim() || String(name || "").trim();
  const targetKey = key || normalizeActorKey(cleanSearchName);

  // 1. Prioritize Wikipedia's curated current infobox portrait (Fastly CDN, 2023-2026 camera photos)
  const restUrl = await fetchWikiRestActorPhoto(cleanSearchName);
  if (restUrl) {
    const filePart = restUrl.split("?")[0].split("/").pop() || "";
    const looksVintageNonLatinPng = /\.png$/i.test(filePart) && /%[89a-f]/i.test(filePart) && !/20[12]\d/.test(filePart);
    if (!looksVintageNonLatinPng) {
      // Paint immediately so portraits never wait behind optional Commons upgrades
      applyActorPhotoToDom(targetKey, restUrl);
      const isAlreadyFresh = /(?:202[4-6]|PhilipRomano|Philip_Romano)/i.test(restUrl);
      if (isAlreadyFresh || !allowCommonsUpgrade) return restUrl;
      const newerUrl = await fetchNewestCommonsSoloPortrait(cleanSearchName);
      return newerUrl || restUrl;
    }
  }

  // 2. For priority cards (Detail cast & Actor profile), try verified 2024-2026 solo Commons portrait
  if (allowCommonsUpgrade) {
    const commonsUrl = await fetchNewestCommonsSoloPortrait(cleanSearchName);
    if (commonsUrl) return commonsUrl;
  }

  // 3. Fast TVMaze people search (great coverage for TV & anime voice actors without rate-limit)
  try {
    const res = await fetch(`https://api.tvmaze.com/search/people?q=${encodeURIComponent(cleanSearchName)}`);
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) {
        const exact = list.find((item) => {
          const pName = normalizeActorKey(item?.person?.name);
          return pName === targetKey && (item?.person?.image?.medium || item?.person?.image?.original);
        });
        const imgUrl = exact?.person?.image?.medium || exact?.person?.image?.original;
        if (imgUrl) return imgUrl;
      }
    }
  } catch (e) {}

  if (restUrl) return restUrl;

  // 4. Last-resort Wikipedia search for non-canonical page titles
  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanSearchName + " actor")}&gsrlimit=4&prop=pageimages|description&piprop=thumbnail&pithumbsize=400&format=json&origin=*`
    );
    if (wikiRes.ok) {
      const data = await wikiRes.json();
      const pages = Object.values(data?.query?.pages || {});
      pages.sort((a, b) => (a.index || 99) - (b.index || 99));
      const actorDescRe = /actor|actress|filmmaker|voice|comedian|performer|singer|director|stunt/i;
      const best =
        pages.find(
          (p) =>
            p.thumbnail?.source &&
            !/\.svg(\?|$)/i.test(p.thumbnail.source) &&
            normalizeActorKey(p.title).startsWith(targetKey) &&
            actorDescRe.test(p.description || "")
        ) ||
        pages.find(
          (p) =>
            p.thumbnail?.source &&
            !/\.svg(\?|$)/i.test(p.thumbnail.source) &&
            actorDescRe.test(p.description || "")
        ) ||
        pages.find(
          (p) =>
            p.thumbnail?.source &&
            !/\.svg(\?|$)/i.test(p.thumbnail.source) &&
            normalizeActorKey(p.title) === targetKey
        );
      if (best?.thumbnail?.source) return best.thumbnail.source;
    }
  } catch (e) {}

  return "";
}

function drainActorPhotoQueue() {
  while (actorPhotoActiveCount < 5 && actorPhotoQueue.length > 0) {
    const { name, key, priority, resolve } = actorPhotoQueue.shift();
    actorPhotoActiveCount++;
    fetchActorPhotoFromApis(name, !!priority, key)
      .then((url) => {
        saveActorPhotoStore(key, url);
        applyActorPhotoToDom(key, url);
        resolve(url);
      })
      .catch(() => {
        saveActorPhotoStore(key, "");
        resolve("");
      })
      .finally(() => {
        actorPhotoInFlight.delete(key);
        actorPhotoActiveCount--;
        drainActorPhotoQueue();
      });
  }
}

function ensureActorPhotoLoaded(name, priority = false) {
  const key = normalizeActorKey(name);
  if (!key) return Promise.resolve("");
  const cached = getCachedActorPhoto(name);
  if (cached !== undefined) {
    if (cached) applyActorPhotoToDom(key, cached);
    return Promise.resolve(cached);
  }
  if (actorPhotoInFlight.has(key)) {
    if (priority) {
      const idx = actorPhotoQueue.findIndex((j) => j.key === key);
      if (idx > 0) {
        const [promoted] = actorPhotoQueue.splice(idx, 1);
        promoted.priority = true;
        actorPhotoQueue.unshift(promoted);
      }
    }
    return actorPhotoInFlight.get(key);
  }

  const p = new Promise((resolve) => {
    const job = { name, key, priority, resolve };
    if (priority) actorPhotoQueue.unshift(job);
    else actorPhotoQueue.push(job);
    drainActorPhotoQueue();
  });
  actorPhotoInFlight.set(key, p);
  return p;
}

function createActorAvatarHTML(name, extraClass = "") {
  const key = normalizeActorKey(name);
  const cached = getCachedActorPhoto(name);
  const initials = getActorInitials(name);
  const grad = getActorAvatarGradient(name);
  const safeName = escapeActorAttr(name);
  const safeKey = escapeActorAttr(key);
  const safeSrc = cached ? `src="${escapeActorAttr(cached)}"` : "";
  return `
    <div class="actor-avatar-frame ${extraClass}" style="background:${grad};">
      <span class="actor-avatar-fallback" aria-hidden="true">${escapeActorAttr(initials)}</span>
      <img class="actor-avatar-img" data-actor-photo-key="${safeKey}" ${safeSrc} alt="${safeName}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
    </div>`;
}

function hydrateActorPhotos(rootEl, priority = false) {
  if (!rootEl) return;
  const seen = new Map();
  rootEl.querySelectorAll("img[data-actor-photo-key]").forEach((img) => {
    if (priority) img.loading = "eager";
    const actorName = img.getAttribute("alt") || "";
    const key = img.dataset.actorPhotoKey;
    attachActorImgHandlers(img, actorName, key);
    if (img.getAttribute("src")) {
      if (img.complete) {
        if (img.naturalWidth > 0) img.classList.add("is-loaded");
        else img.onerror();
      }
    }
    if (key && actorName && !seen.has(key)) seen.set(key, actorName);
  });
  seen.forEach((actorName) => ensureActorPhotoLoaded(actorName, priority));
}

function buildActorsDirectory() {
  const len = MOVIES.length;
  const firstId = len ? MOVIES[0].id : "";
  const lastId = len ? MOVIES[len - 1].id : "";
  if (
    cachedActorsDirMeta.len === len &&
    cachedActorsDirMeta.firstId === firstId &&
    cachedActorsDirMeta.lastId === lastId
  ) {
    return cachedActorsDirMeta;
  }

  const byKey = new Map();
  MOVIES.forEach((movie) => {
    const castNames = parseCastNames(movie.cast);
    castNames.forEach((displayName) => {
      const key = normalizeActorKey(displayName);
      let entry = byKey.get(key);
      if (!entry) {
        entry = {
          name: displayName,
          key,
          titles: [],
          titleIds: new Set(),
          movieCount: 0,
          seriesCount: 0,
          animeCount: 0,
          topRating: 0
        };
        byKey.set(key, entry);
      }
      if (!entry.titleIds.has(movie.id)) {
        entry.titleIds.add(movie.id);
        entry.titles.push(movie);
        const isAnime = Boolean(
          movie.isAnime ||
          String(movie.type || "").toLowerCase() === "anime" ||
          (Array.isArray(movie.genres) && movie.genres.some((g) => String(g).toLowerCase() === "anime"))
        );
        const typeLower = String(movie.type || "").toLowerCase();
        const isSeries =
          !isAnime &&
          Boolean(
            movie.isSeries === true ||
            typeLower === "tv show" ||
            typeLower === "series" ||
            typeLower === "tv" ||
            (Array.isArray(movie.seasons) && movie.seasons.length > 0)
          );
        if (isAnime) entry.animeCount++;
        else if (isSeries) entry.seriesCount++;
        else entry.movieCount++;
        const r = parseFloat(movie.rating) || 0;
        if (r > entry.topRating) entry.topRating = r;
      }
    });
  });

  const list = Array.from(byKey.values()).map((actor) => {
    actor.titles.sort((a, b) => {
      const yearDiff = (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0);
      if (yearDiff !== 0) return yearDiff;
      return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
    });
    return actor;
  });

  list.sort((a, b) => {
    const diff = b.titles.length - a.titles.length;
    if (diff !== 0) return diff;
    const rateDiff = b.topRating - a.topRating;
    if (Math.abs(rateDiff) > 0.05) return rateDiff;
    return a.name.localeCompare(b.name);
  });

  cachedActorsDirMeta = { len, firstId, lastId, list, byKey };
  return cachedActorsDirMeta;
}

function getActorsUiLang() {
  const cookies = document.cookie || "";
  if (cookies.includes("googtrans=/en/ckb")) return "ckb";
  if (cookies.includes("googtrans=/en/ar")) return "ar";
  return "en";
}

function updateActorsSectionLabels(lang) {
  const copy = {
    en: {
      title: "Actors",
      searchPlaceholder: "Search actors...",
      all: "All",
      popular: "Featured",
      movies: "Film",
      series: "TV Cast",
      anime: "Voice",
      sortPopular: "Popular",
      sortAz: "A–Z",
      back: "Back to All Actors"
    },
    ckb: {
      title: "ئەکتەرەکان",
      searchPlaceholder: "گەڕان بۆ ئەکتەر...",
      all: "هەموو",
      popular: "دیارەکان",
      movies: "فیلم",
      series: "زنجیرە",
      anime: "دەنگەکان",
      sortPopular: "ناودارەکان",
      sortAz: "ئەلفوبێ",
      back: "گەڕانەوە بۆ هەموو ئەکتەرەکان"
    },
    ar: {
      title: "الممثلون",
      searchPlaceholder: "ابحث عن ممثل...",
      all: "الكل",
      popular: "النجوم",
      movies: "أفلام",
      series: "مسلسلات",
      anime: "أصوات",
      sortPopular: "الأشهر",
      sortAz: "أ–ي",
      back: "العودة إلى جميع الممثلين"
    }
  }[lang] || {};

  const titleEl = document.getElementById("actorsSectionTitle");
  if (titleEl && copy.title) {
    titleEl.innerHTML = `<ion-icon name="people-outline"></ion-icon> ${copy.title}`;
  }
  const searchInput = document.getElementById("actorsSearchInput");
  if (searchInput && copy.searchPlaceholder) searchInput.placeholder = copy.searchPlaceholder;

  const setBtnLabel = (id, text) => {
    const el = document.getElementById(id);
    if (!el || !text) return;
    const span = el.querySelector("span");
    if (span) span.textContent = text;
    else el.textContent = text;
  };
  setBtnLabel("actorsFilterAll", copy.all);
  setBtnLabel("actorsFilterPopular", copy.popular);
  setBtnLabel("actorsFilterMovies", copy.movies);
  setBtnLabel("actorsFilterSeries", copy.series);
  setBtnLabel("actorsFilterAnime", copy.anime);
  setBtnLabel("actorsSortPopular", copy.sortPopular);
  setBtnLabel("actorsSortAz", copy.sortAz);
  const bLbl = document.getElementById("actorsBackLabel");
  if (bLbl && copy.back) bLbl.textContent = copy.back;
}

function openActorProfile(actorName, pushHistory = true) {
  const cleanName = String(actorName || "").trim();
  if (!cleanName) return;

  const detailsSection = document.getElementById("detailsSection");
  if (state.activeView === "details" || (detailsSection && !detailsSection.classList.contains("hidden"))) {
    clearTimeout(window._detailsTrailerTimer);
    if (detailsSection) {
      detailsSection.classList.remove("trailer-bg-active");
      detailsSection.style.opacity = "";
    }
    const soundBtn = document.getElementById("detailsSoundBtn");
    if (soundBtn) {
      soundBtn.classList.add("hidden");
      soundBtn.innerHTML = '<ion-icon name="volume-mute"></ion-icon>';
    }
    const prevTrailer = document.getElementById("detailsTrailerIframe");
    if (prevTrailer) prevTrailer.remove();
    const prevWrap = document.querySelector("#detailsBg .trailer-iframe-wrap");
    if (prevWrap) {
      prevWrap.innerHTML = "";
      prevWrap.classList.remove("active");
      prevWrap.classList.add("hidden");
    }
  }

  state.selectedActor = cleanName;
  if (pushHistory) {
    try {
      const targetUrl = `/?section=actors&actor=${encodeURIComponent(cleanName)}`;
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState(
          { section: "actors", actor: cleanName },
          `${cleanName} | CineWatch`,
          targetUrl
        );
      }
    } catch (e) {}
  }

  if (state.activeView !== "actors") {
    _performSwitchView("actors");
  } else {
    renderActorsSection();
    updateSectionSEO("actors");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSelectedActorProfile(actorName, dirMeta, lang) {
  const dirView = document.getElementById("actorsDirectoryView");
  const profView = document.getElementById("actorProfileView");
  const banner = document.getElementById("actorProfileBanner");
  const grid = document.getElementById("actorFilmographyGrid");
  const filmLabel = document.getElementById("actorFilmographyLabel");
  if (!dirView || !profView || !banner || !grid) return;

  dirView.classList.add("hidden");
  profView.classList.remove("hidden");

  const key = normalizeActorKey(actorName);
  const actorObj = dirMeta.byKey.get(key) || {
    name: actorName,
    key,
    titles: [],
    movieCount: 0,
    seriesCount: 0,
    animeCount: 0
  };
  const titles = actorObj.titles || [];

  const titleWord = (n) =>
    lang === "ckb" ? `${formatNumber(n)} ناونیشان` : lang === "ar" ? `${n} أعمال` : `${n} title${n !== 1 ? "s" : ""}`;
  const movieWord = (n) =>
    lang === "ckb" ? `${formatNumber(n)} فیلم` : lang === "ar" ? `${n} فيلم` : `${n} Movie${n !== 1 ? "s" : ""}`;
  const seriesWord = (n) =>
    lang === "ckb" ? `${formatNumber(n)} زنجیرە` : lang === "ar" ? `${n} مسلسل` : `${n} Series`;
  const animeWord = (n) =>
    lang === "ckb" ? `${formatNumber(n)} ئەنیمێ` : lang === "ar" ? `${n} أنمي` : `${n} Anime`;

  const pills = [];
  pills.push(`<span class="actor-stat-pill accent">${titleWord(titles.length)}</span>`);
  if (actorObj.movieCount > 0) pills.push(`<span class="actor-stat-pill">${movieWord(actorObj.movieCount)}</span>`);
  if (actorObj.seriesCount > 0) pills.push(`<span class="actor-stat-pill">${seriesWord(actorObj.seriesCount)}</span>`);
  if (actorObj.animeCount > 0) pills.push(`<span class="actor-stat-pill">${animeWord(actorObj.animeCount)}</span>`);

  const subtitle =
    lang === "ckb"
      ? "بەرهەمە بەردەستەکان لە CineWatch"
      : lang === "ar"
        ? "الأعمال المتوفرة على CineWatch"
        : "Available movies & series on CineWatch";

  banner.innerHTML = `
    ${createActorAvatarHTML(actorObj.name, "actor-profile-avatar")}
    <div class="actor-profile-meta">
      <h1 class="actor-profile-name">${escapeActorAttr(actorObj.name)}</h1>
      <p class="actor-profile-subtitle">${subtitle}</p>
      <div class="actor-profile-stats">${pills.join("")}</div>
    </div>`;
  hydrateActorPhotos(banner, true);

  if (filmLabel) {
    filmLabel.textContent =
      lang === "ckb"
        ? `بەشدارییەکانی ${actorObj.name}: ${formatNumber(titles.length)}`
        : lang === "ar"
          ? `أعمال ${actorObj.name}: ${titles.length}`
          : `Filmography (${titles.length})`;
  }

  const isPoster = getBrowseViewMode() === "poster";
  grid.classList.toggle("poster-view", isPoster);
  grid.classList.toggle("backdrop-view", !isPoster);
  if (titles.length === 0) {
    grid.innerHTML = `
      <div class="browse-empty">
        <div class="empty-icon">🎬</div>
        <h3>No titles found</h3>
        <p>No catalog credits matched this actor.</p>
      </div>`;
  } else {
    grid.innerHTML = titles.map((m) => createMovieCardHTML(m, null, isPoster)).join("");
    grid.querySelectorAll(".movie-card").forEach((card) => {
      card.onclick = (e) => {
        e.stopPropagation();
        state.currentDetailsFrom4k = false;
        openDetailsModal(card.dataset.id, false);
      };
    });
  }
}

function renderActorsSection() {
  const lang = getActorsUiLang();
  updateActorsSectionLabels(lang);
  const dirMeta = buildActorsDirectory();

  const dirView = document.getElementById("actorsDirectoryView");
  const profView = document.getElementById("actorProfileView");
  if (state.selectedActor) {
    renderSelectedActorProfile(state.selectedActor, dirMeta, lang);
    return;
  }

  if (dirView) dirView.classList.remove("hidden");
  if (profView) profView.classList.add("hidden");

  const filter = state.actorsFilter || "all";
  const sortMode = state.actorsSort || "popular";
  const letter = (state.actorsLetter || "").toUpperCase();
  const query = normalizeActorKey(state.actorsSearch || "");

  let filtered = dirMeta.list.filter((actor) => {
    if (filter === "popular" && actor.titles.length < 2) return false;
    if (filter === "movies" && actor.movieCount === 0) return false;
    if (filter === "series" && actor.seriesCount === 0) return false;
    if (filter === "anime" && actor.animeCount === 0) return false;
    if (sortMode === "az" && letter) {
      const firstChar = (actor.key[0] || "").toUpperCase();
      if (firstChar !== letter) return false;
    }
    if (query) {
      const nameMatch = actor.key.includes(query);
      const titleMatch = actor.titles.some((t) => normalizeActorKey(t.title).includes(query));
      return nameMatch || titleMatch;
    }
    return true;
  });

  if (sortMode === "az") {
    filtered = filtered.slice().sort((a, b) => a.name.localeCompare(b.name));
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / ACTORS_PAGE_SIZE));
  if ((state.actorsPage || 1) > totalPages) state.actorsPage = totalPages;
  const currPage = state.actorsPage || 1;

  const countEl = document.getElementById("actorsCount");
  if (countEl) {
    countEl.textContent =
      lang === "ckb"
        ? `${formatNumber(filtered.length)} ئەکتەر`
        : lang === "ar"
          ? `${filtered.length} ممثل`
          : `${filtered.length} actor${filtered.length !== 1 ? "s" : ""}`;
  }

  const labelEl = document.getElementById("actorsCountLabel");
  if (labelEl) {
    labelEl.textContent =
      lang === "ckb"
        ? `ئەکتەرەکان: ${formatNumber(filtered.length)}`
        : lang === "ar"
          ? `الممثلون: ${filtered.length}`
          : `Actors: ${filtered.length}`;
  }

  document.querySelectorAll("#actorsFilterBar .actors-tab-btn").forEach((btn) => {
    const isActive = btn.dataset.actorFilter === filter;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  document.querySelectorAll("#actorsSortBar .actors-sort-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.actorSort === sortMode);
  });

  const alphaBar = document.getElementById("actorsAlphaBar");
  if (alphaBar) {
    if (sortMode === "az") {
      alphaBar.classList.remove("hidden");
      if (!alphaBar.dataset.built) {
        const letters = ["", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
        alphaBar.innerHTML = letters
          .map(
            (ch) =>
              `<button type="button" class="actors-alpha-btn${ch === letter ? " active" : ""}" data-alpha="${ch}">${ch || "All"}</button>`
          )
          .join("");
        alphaBar.dataset.built = "1";
      } else {
        alphaBar.querySelectorAll(".actors-alpha-btn").forEach((btn) => {
          btn.classList.toggle("active", (btn.dataset.alpha || "") === letter);
        });
      }
    } else {
      alphaBar.classList.add("hidden");
    }
  }

  const grid = document.getElementById("actorsGrid");
  if (grid) {
    const start = (currPage - 1) * ACTORS_PAGE_SIZE;
    const pageActors = filtered.slice(start, start + ACTORS_PAGE_SIZE);
    if (pageActors.length === 0) {
      grid.innerHTML = `
        <div class="browse-empty">
          <div class="empty-icon"><ion-icon name="people-outline"></ion-icon></div>
          <h3>No actors found</h3>
          <p>Try a different name or filter.</p>
        </div>`;
    } else {
      grid.innerHTML = pageActors
        .map((actor) => {
          const n = actor.titles.length;
          const badgeTxt =
            lang === "ckb"
              ? `${formatNumber(n)} بەرهەم`
              : lang === "ar"
                ? `${n} أعمال`
                : `${n} title${n !== 1 ? "s" : ""}`;
          return `
            <button type="button" class="actor-browse-card" data-actor="${escapeActorAttr(actor.name)}" aria-label="${escapeActorAttr(actor.name)}">
              <div class="actor-card-photo-wrap">
                ${createActorAvatarHTML(actor.name, "actor-browse-avatar")}
                <span class="actor-credit-badge">${badgeTxt}</span>
              </div>
              <div class="actor-card-info">
                <h3 class="actor-browse-name">${escapeActorAttr(actor.name)}</h3>
              </div>
            </button>`;
        })
        .join("");

      grid.querySelectorAll(".actor-browse-card").forEach((card) => {
        card.onclick = () => {
          openActorProfile(card.dataset.actor, true);
        };
      });
      hydrateActorPhotos(grid, !!query);
    }
  }

  renderBrowsePagination("actorsPagination", currPage, totalPages, (p) => {
    state.actorsPage = p;
    renderActorsSection();
  });
}

function renderAnimeSection() {
  const allAnime = getAnimeList();
  const filtered = applyBrowseFilter(allAnime, state.animeFilter, "anime");
  const totalPages = Math.max(1, Math.ceil(filtered.length / BROWSE_PAGE_SIZE));

  if (state.animePage > totalPages) state.animePage = totalPages;

  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');

  const countEl = document.getElementById("animeCount");
  if (countEl) countEl.textContent = isCkb ? `${formatNumber(filtered.length)} ئەنیمێ` : (isAr ? `${filtered.length} أنمي` : `${filtered.length} title${filtered.length !== 1 ? "s" : ""}`);

  const labelEl = document.getElementById("animeCountLabel");
  if (labelEl) {
    labelEl.textContent = isCkb ? `ناونیشانەکان: ${formatNumber(filtered.length)}` : (isAr ? `العناوين: ${filtered.length}` : `Titles: ${filtered.length}`);
  }

  if (window.CWFilters) window.CWFilters.sync("anime");
  else document.querySelectorAll("#animeFilterBar .browse-filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.genre === state.animeFilter);
  });

  renderBrowseGrid(filtered, "animeGrid", state.animePage);
  renderBrowsePagination("animePagination", state.animePage, totalPages, (p) => {
    state.animePage = p;
    renderAnimeSection();
  });
}


// ==========================================
// VIEW SWITCHER WITH TOP PROGRESS BAR
// ==========================================

let _topBarTimer = null;
let _topBarStep1Timer = null;
let _topBarStep2Timer = null;

function triggerTopLoadingBar(onComplete) {
  let bar = document.getElementById("cwTopLoadingBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "cwTopLoadingBar";
    bar.className = "cw-top-loading-bar";
    document.body.appendChild(bar);
  }

  if (_topBarTimer) clearTimeout(_topBarTimer);
  if (_topBarStep1Timer) clearTimeout(_topBarStep1Timer);
  if (_topBarStep2Timer) clearTimeout(_topBarStep2Timer);

  // Initialize
  bar.classList.remove("finishing");
  bar.style.transition = "none";
  bar.style.width = "0%";
  bar.style.opacity = "1";
  bar.classList.add("active");

  void bar.offsetWidth; // Force reflow

  // Stage 1: Fast jump to 45%
  bar.style.transition = "width 0.15s cubic-bezier(0.16, 1, 0.3, 1)";
  bar.style.width = "45%";

  if (typeof onComplete === "function") {
    try { onComplete(); } catch(e) { console.error(e); }
  }

  // Stage 2: Advance to 85%
  _topBarStep1Timer = setTimeout(() => {
    bar.style.transition = "width 0.2s cubic-bezier(0.16, 1, 0.3, 1)";
    bar.style.width = "85%";
  }, 100);

  // Stage 3: Hit 100% and fade out
  _topBarTimer = setTimeout(() => {
    bar.style.transition = "width 0.15s ease-out";
    bar.style.width = "100%";

    const mainContent = document.getElementById("mainContent");
    if (mainContent) {
      mainContent.style.opacity = "1";
    }

    setTimeout(() => {
      bar.style.opacity = "0";
      setTimeout(() => {
        bar.classList.remove("active");
        bar.style.width = "0%";
        bar.style.transition = "";
      }, 200);
    }, 150);
  }, 220);
}

function switchView(viewName, immediate = false) {
  // If immediate (e.g. initial boot, modal closing, or details view)
  if (immediate || !state.activeView || viewName === "details") {
    _performSwitchView(viewName);
    return;
  }

  // If already on this view, smooth scroll to top
  if (state.activeView === viewName) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  // Instant view switch for maximum responsiveness
  _performSwitchView(viewName);
  window.scrollTo({ top: 0, behavior: "smooth" });
  triggerTopLoadingBar();
}

function _performSwitchView(viewName) {
  // Prevent Translation Flicker: hide content briefly while Google Translate parses the new elements
  const mainContent = document.getElementById("mainContent");
  if (mainContent) {
    const cookies = document.cookie;
    if (cookies.includes('googtrans=') && !cookies.includes('googtrans=/en/en')) {
      mainContent.style.opacity = '0';
      mainContent.style.transition = 'none';
      setTimeout(() => {
        mainContent.style.transition = 'opacity 0.3s ease';
        mainContent.style.opacity = '1';
        setTimeout(() => {
          mainContent.style.transition = '';
        }, 300);
      }, 150); // Give translation engine 150ms to translate before fading back in
    } else if (viewName !== "details") {
      // Ensure mainContent is visible when switching away from details (openDetailsModal fades it to opacity 0)
      mainContent.classList.remove("hidden");
      mainContent.style.transition = "opacity 0.25s ease-in-out";
      mainContent.style.opacity = "1";
    }
  }

  if (viewName !== "details") {
    const detailsSectionEl = document.getElementById("detailsSection");
    if (detailsSectionEl) {
      detailsSectionEl.style.opacity = "";
      detailsSectionEl.classList.remove("trailer-bg-active");
    }
    const heroBannerEl = document.getElementById("heroBanner");
    if (heroBannerEl) heroBannerEl.style.opacity = "1";
  }

  // 4K Ultra HD Showcase View
  if (viewName === "4k") {
    const tier = (window.userVipTier || '').toLowerCase();
    if (!isUserVip() && tier !== 'pro' && tier !== 'ultimate' && tier !== 'vip') {
      if (typeof openVipModal === 'function') openVipModal();
      return;
    }
    state.currentDetailsFrom4k = true;
  } else if (viewName !== 'details') {
    state.currentDetailsFrom4k = false;
    if (state.previousView === '4k') {
      state.previousView = viewName;
    }
  }
  state.activeView = viewName;
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    if (link.dataset.view === viewName) link.classList.add("active");
    else link.classList.remove("active");
  });

  // Dismiss Browse & Info dropdowns upon switching view
  const navBrowseItem = document.getElementById("navBrowseItem");
  if (navBrowseItem) {
    navBrowseItem.classList.remove("is-open");
  }
  const navInfoItem = document.getElementById("navInfoItem");
  if (navInfoItem) {
    navInfoItem.classList.remove("is-open");
  }

  // Handle Browse Dropdown active states & cards
  const browseTrigger = document.getElementById("navBrowseTrigger");
  const browseCards = document.querySelectorAll(".nav-dropdown-card");
  const homeBtn = document.getElementById("navHomeBtn");
  const isBrowseSubView = (viewName === 'actors' || viewName === 'continue' || viewName === 'watchlist' || viewName === '4k');

  if (browseTrigger) {
    if (isBrowseSubView) {
      browseTrigger.classList.add("active");
    } else {
      browseTrigger.classList.remove("active");
    }
  }

  if (homeBtn) {
    if (viewName === 'home') {
      homeBtn.classList.add("active");
    } else {
      homeBtn.classList.remove("active");
    }
  }

  browseCards.forEach((card) => {
    if (card.dataset.view === viewName) {
      card.classList.add("active");
    } else {
      card.classList.remove("active");
    }
  });

  // Mobile Bottom Dock Active State Sync
  document.querySelectorAll(".mobile-dock-btn").forEach((btn) => {
    if (btn.dataset.view === viewName) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  const mobileDockBrowse = document.getElementById("mobileDockBrowse");
  if (mobileDockBrowse) {
    if (viewName === 'movies' || viewName === 'series' || viewName === 'anime' || viewName === 'actors' || viewName === 'continue' || viewName === '4k') {
      mobileDockBrowse.classList.add("active");
    } else if (viewName === 'home' || viewName === 'watchlist') {
      mobileDockBrowse.classList.remove("active");
    }
  }

  document.body.classList.remove("mobile-browse-open", "mobile-info-open");
  const mobileDockInfoBtn = document.getElementById("mobileDockInfo");
  if (mobileDockInfoBtn) mobileDockInfoBtn.classList.remove("active");
  document.body.classList.remove("view-home", "view-movies", "view-series", "view-anime", "view-actors", "view-4k", "view-watchlist", "view-continue", "view-genres", "view-search", "view-details");
  document.body.classList.add("view-" + viewName);

  if (window.updateNavGlider) window.updateNavGlider(true);
  window.dispatchEvent(new Event("scroll"));

  const heroBanner = document.getElementById("heroBanner");
  const defaultShelves = document.getElementById("defaultShelves");
  const continueShelf = document.getElementById("continueWatchingShelf");
  const becauseShelf = document.getElementById("becauseYouWatchedShelf");
  const continueSection = document.getElementById("continueSection");
  const watchlistSection = document.getElementById("watchlistSection");
  const filteredSection = document.getElementById("filteredSection");
  const moviesSection = document.getElementById("moviesSection");
  const seriesSection = document.getElementById("seriesSection");
  const animeSection = document.getElementById("animeSection");
  const actorsSection = document.getElementById("actorsSection");
  const detailsSection = document.getElementById("detailsSection");

  const watchlistHomeShelf = document.getElementById("watchlistHomeShelf");

  // Helper: hide all dynamic sections
  const hideAll = () => {
    if (state.heroInterval) {
      clearInterval(state.heroInterval);
      state.heroInterval = null;
    }
    heroBanner.classList.add("hidden");
    defaultShelves.classList.add("hidden");
    if (continueSection) continueSection.classList.add("hidden");
    watchlistSection.classList.add("hidden");
    filteredSection.classList.add("hidden");
    moviesSection.classList.add("hidden");
    seriesSection.classList.add("hidden");
    if (animeSection) animeSection.classList.add("hidden");
    if (actorsSection) actorsSection.classList.add("hidden");
    if (detailsSection) detailsSection.classList.add("hidden");
    if (continueShelf) continueShelf.classList.add("hidden");
    if (becauseShelf) becauseShelf.classList.add("hidden");
    if (watchlistHomeShelf) watchlistHomeShelf.classList.add("hidden");
    const fourkSec = document.getElementById("fourkSection");
    if (fourkSec) fourkSec.classList.add("hidden");
    const homeFooter = document.getElementById("homeFooter");
    if (homeFooter) homeFooter.classList.add("hidden");
  };

  const navbar = document.getElementById("navbar");
  if (navbar) {
    if (viewName === "details") {
      navbar.classList.add("hidden");
    } else {
      navbar.classList.remove("hidden");
    }
  }

  const mobileDock = document.getElementById("mobileBottomDock");
  if (mobileDock) {
    if (viewName === "details") {
      mobileDock.classList.add("hidden");
    } else {
      mobileDock.classList.remove("hidden");
    }
  }

  if (viewName === "home") {
    hideAll();
    heroBanner.classList.remove("hidden");
    defaultShelves.classList.remove("hidden");
    // Explicitly un-hide the shelves before rendering so they re-appear after navigating away
    if (continueShelf) continueShelf.classList.remove("hidden");
    if (watchlistHomeShelf) watchlistHomeShelf.classList.remove("hidden");
    const homeFooter = document.getElementById("homeFooter");
    if (homeFooter) homeFooter.classList.remove("hidden");
    const heroTrack = document.getElementById("heroTrack");
    if (!heroTrack || !heroTrack.children.length) {
      setupHeroBanner();
    } else {
      if (typeof startHeroAutoplay === "function") startHeroAutoplay();
    }
    renderContinueWatchingShelf();
    if (typeof renderBecauseYouWatchedShelf === "function") renderBecauseYouWatchedShelf();
    if (typeof renderWatchlistHomeShelf === "function") renderWatchlistHomeShelf();
    updateSectionSEO('home');
  } else if (viewName === "movies") {
    hideAll();
    moviesSection.classList.remove("hidden");
    // Reset filter & page on fresh nav; keep state if already there
    updateBrowseViewToggles();
    renderMoviesSection();
    updateSectionSEO('movies');
    setTimeout(() => {
      const bar = document.getElementById("moviesFilterBar");
      if (bar && window.updateFilterScrollNav) window.updateFilterScrollNav(bar);
    }, 60);
  } else if (viewName === "series") {
    hideAll();
    seriesSection.classList.remove("hidden");
    updateBrowseViewToggles();
    renderSeriesSection();
    updateSectionSEO('series');
    setTimeout(() => {
      const bar = document.getElementById("seriesFilterBar");
      if (bar && window.updateFilterScrollNav) window.updateFilterScrollNav(bar);
    }, 60);
  } else if (viewName === "4k") {
    hideAll();
    const fourkSection = document.getElementById("fourkSection");
    if (fourkSection) fourkSection.classList.remove("hidden");
    updateBrowseViewToggles();
    render4kSection();
    updateSectionSEO('4k');
    setTimeout(() => {
      const bar = document.getElementById("fourkFilterBar");
      if (bar && window.updateFilterScrollNav) window.updateFilterScrollNav(bar);
    }, 60);
  } else if (viewName === "anime") {
    hideAll();
    if (animeSection) animeSection.classList.remove("hidden");
    updateBrowseViewToggles();
    renderAnimeSection();
    updateSectionSEO('anime');
    setTimeout(() => {
      const bar = document.getElementById("animeFilterBar");
      if (bar && window.updateFilterScrollNav) window.updateFilterScrollNav(bar);
    }, 60);
  } else if (viewName === "actors") {
    hideAll();
    if (actorsSection) actorsSection.classList.remove("hidden");
    renderActorsSection();
    updateSectionSEO('actors');
    setTimeout(() => {
      const bar = document.getElementById("actorsFilterBar");
      if (bar && window.updateFilterScrollNav) window.updateFilterScrollNav(bar);
    }, 60);
  } else if (viewName === "watchlist") {
    hideAll();
    watchlistSection.classList.remove("hidden");
    renderWatchlist();
    updateSectionSEO('watchlist');
  } else if (viewName === "continue") {
    hideAll();
    if (continueSection) continueSection.classList.remove("hidden");
    renderContinueWatchingPage();
    updateSectionSEO('continue');
  } else if (viewName === "genres") {
    hideAll();
    filteredSection.classList.remove("hidden");
    renderFilteredGrid(MOVIES, "Explore All Titles");
    updateSectionSEO('genres');
  } else if (viewName === "search") {
    hideAll();
    filteredSection.classList.remove("hidden");
    updateSectionSEO('search');
  } else if (viewName === "details") {
    hideAll();
    if (detailsSection) detailsSection.classList.remove("hidden");
    // Hide the back-to-top button on the details page
    const bttBtn = document.getElementById("backToTopBtn");
    if (bttBtn) bttBtn.classList.remove("visible");
  }
  // Snap instantly to top — the padding-top on .main-content already clears the fixed navbar.
  window.scrollTo({ top: 0, behavior: "instant" });
}

// =====================================================
// Section SEO Updater — updates title/meta per section
// =====================================================
function updateSectionSEO(viewName) {
  const BASE = 'https://cinewatch.watch';
  const SEO = {
    home: {
      title: 'CineWatch - Watch Movies & TV Series Online Free',
      description: 'CineWatch — Watch the latest movies, TV series, anime and 4K titles online for free. Browse thousands of titles, rate them and track what you watch.',
      url: `${BASE}/`
    },
    movies: {
      title: 'Watch Movies Online Free | CineWatch',
      description: 'Browse hundreds of free movies on CineWatch — action, comedy, horror, drama, sci-fi and more. No sign-up required.',
      url: `${BASE}/?section=movies`
    },
    series: {
      title: 'Watch TV Series Online Free | CineWatch',
      description: 'Stream full TV series and seasons online for free on CineWatch — drama, thriller, sci-fi, action and more.',
      url: `${BASE}/?section=series`
    },
    anime: {
      title: 'Watch Anime Online Free | CineWatch',
      description: 'Stream the best anime series and anime movies free on CineWatch — action, romance, fantasy, isekai and more.',
      url: `${BASE}/?section=anime`
    },
    actors: {
      title: state.selectedActor ? `${state.selectedActor} — Movies & Series | CineWatch` : 'Actors & Cast Directory | CineWatch',
      description: state.selectedActor
        ? `Browse all movies and TV series featuring ${state.selectedActor} on CineWatch.`
        : 'Browse actors and cast members across movies, series, and anime on CineWatch.',
      url: state.selectedActor
        ? `${BASE}/?section=actors&actor=${encodeURIComponent(state.selectedActor)}`
        : `${BASE}/?section=actors`
    },
    '4k': {
      title: 'Watch 4K Ultra HD Movies & Series | CineWatch VIP',
      description: 'Stream 4K Ultra HD movies and series on CineWatch. Unlock crystal-clear 4K content with a VIP membership.',
      url: `${BASE}/?section=4k`
    },
    watchlist: {
      title: 'My Watchlist | CineWatch',
      description: 'View and manage your saved movies, series, and anime on CineWatch.',
      url: `${BASE}/?section=watchlist`
    },
    continue: {
      title: 'Continue Watching | CineWatch',
      description: 'Resume your recently watched movies, series, and anime on CineWatch.',
      url: `${BASE}/?section=continue`
    },
    genres: {
      title: 'Explore All Titles | CineWatch',
      description: 'Explore all movies, TV series, and anime titles on CineWatch.',
      url: `${BASE}/`
    },
    search: {
      title: 'Search Results | CineWatch',
      description: 'Search movies, TV series, and anime on CineWatch.',
      url: `${BASE}/`
    }
  };

  const seo = SEO[viewName] || SEO.home;

  // Update <title>
  document.title = seo.title;

  // Update meta description
  const metaDesc = document.getElementById('cwMetaDescription');
  if (metaDesc) metaDesc.setAttribute('content', seo.description);

  // Update Open Graph tags
  const ogTitle = document.getElementById('cwOgTitle');
  if (ogTitle) ogTitle.setAttribute('content', seo.title);
  const ogDesc = document.getElementById('cwOgDescription');
  if (ogDesc) ogDesc.setAttribute('content', seo.description);
  const ogUrl = document.getElementById('cwOgUrl');
  if (ogUrl) ogUrl.setAttribute('content', seo.url);

  // Update Twitter Card
  const twTitle = document.getElementById('cwTwitterTitle');
  if (twTitle) twTitle.setAttribute('content', seo.title);
  const twDesc = document.getElementById('cwTwitterDescription');
  if (twDesc) twDesc.setAttribute('content', seo.description);

  // Update canonical link
  const canonical = document.getElementById('cwCanonical');
  if (canonical) canonical.setAttribute('href', seo.url);

  // Push clean URL to address bar so sharing links reflect the section
  try {
    const cleanSections = ['movies', 'series', 'anime', 'actors', '4k', 'watchlist', 'continue'];
    let relPath = cleanSections.includes(viewName) ? `/?section=${encodeURIComponent(viewName)}` : '/';
    if (viewName === 'actors' && state.selectedActor) {
      relPath += `&actor=${encodeURIComponent(state.selectedActor)}`;
    }
    if (window.location.pathname + window.location.search !== relPath) {
      window.history.replaceState({ section: viewName, actor: viewName === 'actors' ? state.selectedActor : null }, seo.title, relPath);
    }
  } catch(e) {}
}

function updateWatchlistBadge() {
  // Only prune stale IDs once the media catalog has actually loaded (and keep 4K favorites!)
  if (Array.isArray(MOVIES) && MOVIES.length > 0 && Array.isArray(state.favorites)) {
    const validFavorites = state.favorites.filter((id) => Boolean(findWatchlistMediaById(id)));
    if (validFavorites.length !== state.favorites.length) {
      state.favorites = validFavorites;
      localStorage.setItem(KEYS.FAVORITES, JSON.stringify(state.favorites));
      if (window.CW_API && state.user) {
        window.CW_API.syncData(state.favorites, state.continueWatching);
      }
    }
  }

  const count = state.favorites.length;

  // Desktop nav badge
  const badge = document.getElementById("navWatchlistBadge");
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  }

  // Mobile menu badge
  const mobileBadge = document.getElementById("mobileNavWatchlistBadge");
  if (mobileBadge) {
    mobileBadge.textContent = count;
    mobileBadge.style.display = count > 0 ? "inline-block" : "none";
  }
}

function refreshAllFavButtons(movieId, isFav) {
  const favBtns = document.querySelectorAll(
    `.card-fav-btn[data-id="${movieId}"]`,
  );
  favBtns.forEach((btn) => {
    btn.innerHTML = isFav ? "✓" : "+";
    if (isFav) btn.classList.add("active");
    else btn.classList.remove("active");
  });
}

function renderAvatarHTML(avatarStr, extraClass = "") {
  if (avatarStr === "??" || avatarStr === "?") avatarStr = "🍿";
  const isImg = avatarStr && (avatarStr.startsWith("data:") || avatarStr.startsWith("http"));
  if (isImg) {
    return `<img src="${avatarStr}" class="avatar-custom-img ${extraClass}" alt="User Avatar" referrerpolicy="no-referrer" onerror="this.onerror=null;this.outerHTML='<span class=\\'avatar-icon ${extraClass}\\'>🍿</span>';">`;
  }
  return `<span class="avatar-icon ${extraClass}">${avatarStr || "🍿"}</span>`;
}

function renderUserBadge() {
  const container = document.getElementById("userProfileContainer");
  const sidebarFooter = document.querySelector(".sidebar-footer");

  if (!container && !sidebarFooter) return;

  if (state.user) {
    const userAvatar = state.user.avatar || "🍿";
    const userName = state.user.name || "User";
    const userEmail = state.user.email || "";
    const createdAt = state.user.createdAt
      ? new Date(state.user.createdAt).toLocaleDateString()
      : "";

    let formattedExpiry = "";
    if (state.user && state.user.vipExpiresAt) {
      try {
        const rawExp = state.user.vipExpiresAt;
        const expDate = new Date(rawExp.includes("T") ? rawExp : rawExp + "T00:00:00");
        formattedExpiry = !isNaN(expDate.getTime()) ? expDate.toLocaleDateString() : rawExp;
      } catch (e) {
        formattedExpiry = state.user.vipExpiresAt;
      }
    } else {
      formattedExpiry = "10/21/2027";
    }

    // Determine current language for manual translations in dynamic sidebar
    const cookies = document.cookie;
    const currentLang = cookies.includes('googtrans=/en/ckb') ? 'ckb' :
      cookies.includes('googtrans=/en/ar') ? 'ar' : 'en';

    let uploadAvatarText = "Upload avatar";
    let requestTitleText = "Request a Title";
    if (currentLang === 'ckb') {
      uploadAvatarText = "وێنەی پڕۆفایل";
      requestTitleText = "داواکردنی فیلم و زنجیرە";
    } else if (currentLang === 'ar') {
      uploadAvatarText = "تغيير الصورة";
      requestTitleText = "طلب فيلم أو مسلسل";
    }

    if (container) {
      // Render only the avatar icon button in the navbar
      container.innerHTML = `
        <button class="profile-icon-btn" id="profileBadgeToggle" aria-label="My Account">
          ${renderAvatarHTML(userAvatar, "badge-avatar")}
        </button>
      `;
    }

    const mobileDockLogin = document.getElementById("mobileDockLogin");
    if (mobileDockLogin) {
      mobileDockLogin.title = "My Account";
      mobileDockLogin.setAttribute("aria-label", "My Account");
      mobileDockLogin.innerHTML = renderAvatarHTML(userAvatar, "dock-avatar-img");
    }

    function logout() {
      if (window.CW_API && typeof window.CW_API.signOut === 'function') {
        window.CW_API.signOut();
      }
      saveUser(null);
      if (typeof state !== 'undefined' && state) state.user = null;
      localStorage.removeItem('cw_user');
      localStorage.removeItem('supabase_auth_token');
      renderUserBadge();
    if (typeof renderVipBadges === 'function') renderVipBadges();
      if (typeof updateProfileUI === 'function') updateProfileUI();
      showToast("Signed out successfully");
      closePanel();
    }
    window.logout = logout;

    if (sidebarFooter && document.getElementById("openAuthBtn")) {
      sidebarFooter.innerHTML = `
        <div class="sidebar-user-wrap">
          <div class="sidebar-user" id="profileBadgeToggleSidebar">
            <div class="user-avatar">${renderAvatarHTML(userAvatar, "sidebar-avatar")}</div>
            <div class="user-info">
              <span class="user-name">${userName}</span>
              <span class="user-status">CineWatch</span>
            </div>
            <button class="sidebar-logout-btn" id="sidebarLogoutBtn" title="Log Out" aria-label="Log Out">
              <ion-icon name="log-out-outline"></ion-icon>
            </button>
          </div>
        </div>
      `;

      const logoutBtn = sidebarFooter.querySelector("#sidebarLogoutBtn");
      if (logoutBtn) {
        logoutBtn.onclick = (e) => {
          e.stopPropagation();
          e.preventDefault();
          logout();
        };
      }
    } else if (sidebarFooter && document.querySelector(".sidebar-user-wrap")) {
       const avatarEl = sidebarFooter.querySelector(".user-avatar");
       const nameEl = sidebarFooter.querySelector(".user-name");
       if (avatarEl) avatarEl.innerHTML = renderAvatarHTML(userAvatar, "sidebar-avatar");
       if (nameEl) nameEl.textContent = userName;
       const logoutBtn = sidebarFooter.querySelector("#sidebarLogoutBtn");
       if (logoutBtn) {
         logoutBtn.onclick = (e) => {
           e.stopPropagation();
           e.preventDefault();
           logout();
         };
       }
    }


    // Create or reuse the side panel
    let panel = document.getElementById("accountSidePanel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "accountSidePanel";
      panel.className = "account-side-panel";
      document.body.appendChild(panel);
    }

    const isVip = typeof isUserVip === 'function' ? isUserVip() : false;

    panel.innerHTML = `
      <div class="account-panel-inner">
        <div class="account-panel-header">
          <span class="account-panel-title">My Account</span>
          <button class="account-panel-close" id="accountPanelClose" aria-label="Close">&times;</button>
        </div>

        <div class="account-panel-body">
          <div class="account-panel-profile">
            <div class="account-panel-avatar-wrap">
              <div class="account-panel-avatar">${renderAvatarHTML(userAvatar, "panel-avatar-img")}</div>
              <label for="panelAvatarInput" class="avatar-edit-badge" title="${uploadAvatarText}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              </label>
            </div>
            <div class="account-panel-name" id="panelUserName">
              <span>${userName}</span>
            </div>
            ${userEmail ? `<div class="account-panel-email">${userEmail}</div>` : ''}
            <div class="account-panel-date">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>Member since ${createdAt || "2024-01-01"}</span>
            </div>
            ${isVip ? `
            <div class="account-panel-date account-panel-expire-date" style="margin-top: 0.35rem;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Plan expires ${formattedExpiry}</span>
            </div>
            ` : ''}
          </div>

          <div class="account-panel-section-label">⚙️ ACCOUNT SETTINGS</div>

          <div class="account-panel-actions">
            <label for="panelAvatarInput" class="account-panel-action-btn" id="uploadAvatarBtn">
              <div class="panel-btn-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
              </div>
              <span class="panel-btn-text notranslate" translate="no">${uploadAvatarText}</span>
              <ion-icon name="chevron-forward-outline" class="panel-btn-arrow"></ion-icon>
            </label>
            <input type="file" id="panelAvatarInput" accept="image/*" style="display:none;">

            <button class="account-panel-action-btn" id="editUsernameBtn">
              <div class="panel-btn-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </div>
              <span class="panel-btn-text">Edit username</span>
              <ion-icon name="chevron-forward-outline" class="panel-btn-arrow"></ion-icon>
            </button>
            
            <button class="account-panel-action-btn" id="changePasswordPanelBtn">
              <div class="panel-btn-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </div>
              <span class="panel-btn-text">Change password</span>
              <ion-icon name="chevron-forward-outline" class="panel-btn-arrow"></ion-icon>
            </button>

            <button class="account-panel-action-btn" id="securityPanelBtn">
              <div class="panel-btn-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>
              </div>
              <span class="panel-btn-text">Passkeys &amp; 2FA</span>
              <ion-icon name="chevron-forward-outline" class="panel-btn-arrow"></ion-icon>
            </button>

            <button class="account-panel-action-btn" id="requestTitlePanelBtn">
              <div class="panel-btn-icon cw-request-panel-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><line x1="12" y1="7" x2="12" y2="13"></line><line x1="9" y1="10" x2="15" y2="10"></line></svg>
              </div>
              <span class="panel-btn-text notranslate" translate="no">${requestTitleText}</span>
              <ion-icon name="chevron-forward-outline" class="panel-btn-arrow"></ion-icon>
            </button>

            ${!isVip ? `
              <button class="account-panel-action-btn" id="panelUpgradePlanBtn" style="color: #fbbf24;" onclick="if(typeof closePanel==='function')closePanel(); if(typeof openVipModal==='function')openVipModal();">
                <div class="panel-btn-icon" style="background: rgba(245, 158, 11, 0.12); color: #fbbf24;">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>
                </div>
                <span class="panel-btn-text">Upgrade plan</span>
                <ion-icon name="chevron-forward-outline" class="panel-btn-arrow"></ion-icon>
              </button>
            ` : ''}
          </div>

          ${renderThemeSelectorHTML()}
        </div>

        <div class="account-panel-footer">
          <button class="account-panel-logout" id="panelLogoutBtn">
            <ion-icon name="log-out-outline"></ion-icon> Logout
          </button>
        </div>
      </div>
    `;

    // Overlay for closing on outside click
    let overlay = document.getElementById("accountPanelOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "accountPanelOverlay";
      overlay.className = "account-panel-overlay";
      document.body.appendChild(overlay);
    }

    function openPanel() {
      panel.classList.add("open");
      overlay.classList.add("active");
      document.body.style.overflow = "hidden";
    }
    window.openAccountSidePanel = openPanel;

    function closePanel() {
      panel.classList.remove("open");
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    }

    document.getElementById("profileBadgeToggle").onclick = (e) => {
      e.stopPropagation();
      panel.classList.contains("open") ? closePanel() : openPanel();
    };

    document.getElementById("accountPanelClose").onclick = closePanel;
    overlay.onclick = closePanel;

    // Avatar upload
    const avatarInput = document.getElementById("panelAvatarInput");
    if (avatarInput) {
      avatarInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = 140;
            canvas.height = 140;
            ctx.drawImage(img, 0, 0, 140, 140);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
            state.user.avatar = dataUrl;
            saveUser(state.user);
            if (window.CW_API) window.CW_API.updateAvatar(dataUrl);
            showToast("Profile photo updated!");
            closePanel();
            renderUserBadge();
    if (typeof renderVipBadges === 'function') renderVipBadges();
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      };
    }

    // Edit username
    document.getElementById("editUsernameBtn").onclick = () => {
      const nameEl = document.getElementById("panelUserName");
      const currentName = state.user?.name || (nameEl ? (nameEl.querySelector('span') ? nameEl.querySelector('span').textContent.trim() : nameEl.textContent.trim()) : "");

      // Replace name display with inline input
      if (nameEl) {
        nameEl.outerHTML = `
          <div class="edit-username-wrap" id="editUsernameWrap">
            <input type="text" id="usernameInput" class="edit-username-input" value="${currentName}" maxlength="30" />
            <div class="edit-username-actions">
              <button class="cancel-username-btn" id="cancelUsernameBtn">Cancel</button>
              <button class="save-username-btn" id="saveUsernameBtn">Save</button>
            </div>
          </div>
        `;
      }

      setTimeout(() => {
        const input = document.getElementById("usernameInput");
        if (input) { input.focus(); input.select(); }

        const cancelBtn = document.getElementById("cancelUsernameBtn");
        if (cancelBtn) {
          cancelBtn.onclick = () => renderUserBadge();
        }

        const saveBtn = document.getElementById("saveUsernameBtn");
        if (saveBtn) {
          saveBtn.onclick = async () => {
            const newName = input.value.trim();
            if (newName && newName !== currentName) {
              state.user.name = newName;
              saveUser(state.user);
              if (window.CW_API) {
                await window.CW_API.updateProfile({ displayName: newName }).catch(() => { });
              }
            }
            renderUserBadge();
    if (typeof renderVipBadges === 'function') renderVipBadges();
            showToast("Username updated!");
          };
        }
      }, 50);
    };

    // Change password (open modal)
    const changePwdBtn = document.getElementById("changePasswordBtn");
    if (changePwdBtn) {
      changePwdBtn.onclick = () => {
        closePanel();

        const authModal = document.getElementById("authModal");
        if (authModal) authModal.classList.remove("hidden");
        const slider = document.getElementById("cwAuthSlider");
        if (slider) slider.dataset.mode = "login";

        const authTabs = document.querySelector(".auth-tabs");
        if (authTabs) authTabs.classList.add("hidden");

        const loginForm = document.getElementById("loginForm");
        if (loginForm) loginForm.classList.add("hidden");

        const signupForm = document.getElementById("signupForm");
        if (signupForm) signupForm.classList.add("hidden");

        const resetPasswordForm = document.getElementById("resetPasswordForm");
        if (resetPasswordForm) resetPasswordForm.classList.add("hidden");

        const changePasswordForm = document.getElementById("changePasswordForm");
        if (changePasswordForm) {
          changePasswordForm.classList.remove("hidden");
          const cpNew = document.getElementById("cpNewModal");
          if (cpNew) {
            cpNew.value = "";
            cpNew.focus();
          }
          document.getElementById("cpConfirmModal").value = "";
          const alertEl = document.getElementById("cpAlertModal");
          if (alertEl) alertEl.classList.add("hidden");
        }
      };
    }

    // New panel change password button
    const cancelSubBtn = document.getElementById("cancelSubPanelBtn");
    if (cancelSubBtn) {
      cancelSubBtn.onclick = () => {
        openCancelSubModal();
      };
    }

    const changePasswordPanelBtn = document.getElementById("changePasswordPanelBtn");
    if (changePasswordPanelBtn) {
      changePasswordPanelBtn.onclick = () => {
        closePanel();
        openAuthModal();
        const authTabs = document.querySelector(".auth-tabs");
        if (authTabs) authTabs.classList.add("hidden");
        document.querySelectorAll(".auth-form").forEach(f => f.classList.add("hidden"));
        const changePasswordForm = document.getElementById("changePasswordForm");
        if (changePasswordForm) {
          changePasswordForm.classList.remove("hidden");
          const cpNew = document.getElementById("cpNewModal");
          if (cpNew) {
            cpNew.value = "";
            cpNew.focus();
          }
          document.getElementById("cpConfirmModal").value = "";
          const alertEl = document.getElementById("cpAlertModal");
          if (alertEl) alertEl.classList.add("hidden");
        }
      };
    }

    const securityPanelBtn = document.getElementById("securityPanelBtn");
    if (securityPanelBtn) {
      securityPanelBtn.onclick = () => {
        closePanel();
        if (typeof openSecurityModal === "function") openSecurityModal();
      };
    }

    const requestTitlePanelBtn = document.getElementById("requestTitlePanelBtn");
    if (requestTitlePanelBtn) {
      requestTitlePanelBtn.onclick = () => {
        closePanel();
        if (typeof openRequestTitleModal === "function") openRequestTitleModal();
      };
    }

    // VIP Membership Button in side panel
    const panelVipBtn = document.getElementById("panelVipUpgradeBtn");
    if (panelVipBtn) {
      panelVipBtn.onclick = () => {
        closePanel();
        openVipModal();
      };
    }

    // Logout
    document.getElementById("panelLogoutBtn").onclick = () => {
      closePanel();
      if (window.CW_API) window.CW_API.signOut();
      saveUser(null);
      showToast("Signed out successfully");
    };

  } else {
    if (container) {
      container.innerHTML = `
        <button class="nav-user-icon-btn" id="headerLoginBtn" title="Sign In" aria-label="Sign In">
          <svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </button>
      `;
      document.getElementById("headerLoginBtn").onclick = () => openAuthModal();
    }

    const mobileDockLoginOut = document.getElementById("mobileDockLogin");
    if (mobileDockLoginOut) {
      mobileDockLoginOut.title = "Sign In";
      mobileDockLoginOut.setAttribute("aria-label", "Sign In or Account");
      mobileDockLoginOut.innerHTML = `
        <svg class="dock-user-icon" width="26" height="26" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/>
          <circle cx="12" cy="9.5" r="2.6" stroke="currentColor" stroke-width="1.5"/>
          <path d="M6.5 18C7 15.5 9.2 14 12 14C14.8 14 17 15.5 17.5 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      `;
    }
    
    if (sidebarFooter) {
      sidebarFooter.innerHTML = `
        <button class="sidebar-signin-btn" id="openAuthBtn">
          <span>Sign In</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="animated-login-svg">
            <path class="login-door" style="transform-origin: 50% 50%" d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
            <path class="login-arrow" d="M14 12h-12" />
            <path class="login-arrow-bottom" d="M5 15l-3 -3l3 -3" />
          </svg>
        </button>
      `;
      const authBtn = document.getElementById("openAuthBtn");
      if (authBtn) {
        authBtn.onclick = (e) => {
          e.preventDefault();
          if (typeof window.showAuth === 'function') {
            window.showAuth();
          } else {
            openAuthModal();
          }
        };
      }
    }
  }
}


// ==========================================
// 4. MODALS (DETAILS, PLAYER, AUTH)
// ==========================================

async function renderCommentsSection(movieId) {
  const commentsSection = document.getElementById('commentsSection');
  const commentInputArea = document.getElementById('commentInputArea');
  const commentsList = document.getElementById('commentsList');

  if (!commentsSection || !commentInputArea || !commentsList) return;

  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');

  const commentsTitleHeading = document.getElementById('commentsTitleHeading');
  if (commentsTitleHeading) {
    commentsTitleHeading.textContent = isCkb ? 'بۆچوونەکان' : (isAr ? 'التعليقات' : 'Comments');
  }

  const placeholderText = isCkb ? 'بۆچوونێک بنووسە...' : (isAr ? 'اكتب تعليقاً...' : 'Write a comment...');
  const postBtnText = isCkb ? 'ناردنی بۆچوون' : (isAr ? 'إرسال التعليق' : 'Post Comment');
  const loginNotice = isCkb ? 'تکایە خۆت تۆماربکە سەرەتا' : (isAr ? 'يجب تسجيل الدخول لإضافة تعليق.' : 'You must be logged in to post a comment.');
  const loginBtnText = isCkb ? 'چوونەژوورەوە یان دروستکردنی هەژمار' : (isAr ? 'تسجيل الدخول أو إنشاء حساب' : 'Log In or Sign Up');
  const noCommentsText = isCkb ? 'هیچ بۆچوونێک نییە، یەکەم کەس بە' : (isAr ? 'لا توجد تعليقات بعد. كن أول من يعلق' : 'No comments yet. Be the first!');
  const failedText = isCkb ? 'بارکردنی بۆچوونەکان سەرکەوتوو نەبوو.' : (isAr ? 'فشل تحميل التعليقات.' : 'Failed to load comments.');

  // Show section
  commentsSection.style.display = 'block';

  // Render Input Area based on Auth State
  if (state.user) {
    commentInputArea.classList.remove('locked');
    commentInputArea.innerHTML = `
      <textarea id="newCommentText" placeholder="${placeholderText}" rows="3" ${isCkb || isAr ? 'style="direction: rtl; text-align: right;"' : ''}></textarea>
      <button class="post-comment-btn notranslate" translate="no" id="postCommentBtn" onclick="submitComment('${movieId}')">
        ${postBtnText}
      </button>
    `;
  } else {
    commentInputArea.classList.add('locked');
    commentInputArea.innerHTML = `
      <div class="notranslate" translate="no" style="color: rgba(255,255,255,0.7); margin-bottom: 1rem;">${loginNotice}</div>
      <button class="post-comment-btn notranslate" translate="no" onclick="openAuthModal()" style="align-self: center;">${loginBtnText}</button>
    `;
  }

  // Show loading state
  commentsList.innerHTML = `<div class="loading-spinner" style="margin: 2rem auto;"></div>`;

  // Fetch comments
  const { data, error } = await window.CW_API.getComments(movieId);

  if (error) {
    commentsList.innerHTML = `<div class="no-comments notranslate" translate="no">${failedText}</div>`;
    return;
  }

  if (!data || data.length === 0) {
    commentsList.innerHTML = `<div class="no-comments notranslate" translate="no">${noCommentsText}</div>`;
    return;
  }

  // Render comments
  commentsList.innerHTML = data.map(comment => {
    const avatarContent = comment.avatar && comment.avatar.length > 20
      ? `<img src="${comment.avatar}" alt="avatar" referrerpolicy="no-referrer" style="width:100%; height:100%; border-radius:50%; object-fit:cover;" onerror="this.onerror=null;this.replaceWith(document.createTextNode('🎬'));">`
      : (comment.avatar || '🎬');

    const isOwner = state.user && comment.user_id === state.user.id;
    const deleteTitle = isCkb ? 'سڕینەوەی بۆچوون' : (isAr ? 'حذف التعليق' : 'Delete comment');
    const deleteBtn = isOwner ? `
      <button class="comment-delete-btn" onclick="deleteComment('${comment.id}', '${movieId}')" title="${deleteTitle}">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>` : '';

    return `
    <div class="comment-item" id="comment-${comment.id}">
      <div class="comment-avatar">${avatarContent}</div>
      <div class="comment-content">
        <div class="comment-header">
          <span class="comment-author notranslate" translate="no">${comment.username}</span>
          <div style="display:flex; align-items:center; gap:0.75rem;">
            <span class="comment-date">${new Date(comment.created_at).toLocaleDateString()}</span>
            ${deleteBtn}
          </div>
        </div>
        <div class="comment-text notranslate" translate="no">${comment.content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
      </div>
    </div>
  `}).join('');
}

window.deleteComment = async function (commentId, movieId) {
  const { success, error } = await window.CW_API.deleteComment(commentId);
  if (success) {
    await renderCommentsSection(movieId);
  } else {
    alert('Failed to delete: ' + (error || 'Unknown error'));
  }
};

window.submitComment = async function (movieId) {
  const textInput = document.getElementById('newCommentText');
  const postBtn = document.getElementById('postCommentBtn');
  const content = textInput ? textInput.value.trim() : '';

  if (!content) return;

  const cookies = document.cookie || '';
  const isCkb = cookies.includes('googtrans=/en/ckb');
  const isAr = cookies.includes('googtrans=/en/ar');
  const postingText = isCkb ? '...ناردن' : (isAr ? '...جارٍ الإرسال' : 'Posting...');
  const postBtnText = isCkb ? 'ناردنی بۆچوون' : (isAr ? 'إرسال التعليق' : 'Post Comment');

  if (postBtn) {
    postBtn.disabled = true;
    postBtn.innerHTML = postingText;
  }

  const { success, error } = await window.CW_API.postComment(movieId, content);

  if (success) {
    if (textInput) textInput.value = '';
    await renderCommentsSection(movieId);
  } else {
    alert((isCkb ? 'ناردن سەرکەوتوو نەبوو: ' : (isAr ? 'فشل النشر: ' : 'Failed to post comment: ')) + (error || 'Unknown error'));
  }

  if (postBtn) {
    postBtn.disabled = false;
    postBtn.innerHTML = postBtnText;
  }
};

function normalizeCollectionTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[\u2018\u2019\u201B\u02BC]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSequelBaseTitle(title) {
  const norm = normalizeCollectionTitle(title);
  if (!norm) return '';
  const stripped = norm
    .replace(/\s*[:\-]\s*(?:part\s+(?:one|two|three|four|five|1|2|3|4|5)|chapter\s+(?:one|two|three|four|1|2|3|4)|vol\.?\s*\d+).*$/i, '')
    .replace(/\s+(?:part\s+(?:one|two|three|four|five|1|2|3|4|5)|chapter\s+(?:1|2|3|4)|\b(?:ii|iii|iv|v)\b|\b[2-9]\b(?:\s*[:\-].*)?)$/i, '')
    .trim();
  return stripped.length >= 4 ? stripped : '';
}

const MOVIE_COLLECTION_DEFS = [
  {
    name: "After Collection",
    items: [
      { titles: ["after"] },
      { titles: ["after: we collided"] },
      { titles: ["after: we fell"] },
      { titles: ["after ever happy"] },
      { titles: ["after everything"] }
    ]
  },
  {
    name: "Ant-Man Collection",
    items: [
      { titles: ["ant-man"] },
      { titles: ["ant-man and the wasp"] },
      { titles: ["ant-man and the wasp: quantumania"] }
    ]
  },
  {
    name: "Aquaman Collection",
    items: [
      { titles: ["aquaman"] },
      { titles: ["aquaman: the lost kingdom"] }
    ]
  },
  {
    name: "Avatar Collection",
    items: [
      { titles: ["avatar"] },
      { titles: ["avatar: the way of water"] },
      { titles: ["avatar: fire and ash"] }
    ]
  },
  {
    name: "The Avengers Collection",
    items: [
      { titles: ["the avengers"] },
      { titles: ["avengers: age of ultron"] },
      { titles: ["avengers: infinity war"] },
      { titles: ["avengers: endgame"] },
      { titles: ["avengers: doomsday"] }
    ]
  },
  {
    name: "Back to the Future Collection",
    items: [
      { titles: ["back to the future"] },
      { titles: ["back to the future ii", "back to the future part ii"] },
      { titles: ["back to the future iii", "back to the future part iii"] }
    ]
  },
  {
    name: "Batman (1989–1997) Collection",
    items: [
      { titles: ["batman"], year: 1989 },
      { titles: ["batman returns"] },
      { titles: ["batman forever"] }
    ]
  },
  {
    name: "The Dark Knight Collection",
    items: [
      { titles: ["batman begins"] },
      { titles: ["the dark knight"] },
      { titles: ["the dark knight rises"] }
    ]
  },
  {
    name: "Batman: The Dark Knight Returns Collection",
    items: [
      { titles: ["batman: the dark knight return - part 1", "batman: the dark knight returns, part 1"] },
      { titles: ["batman: the dark knight return - part 2", "batman: the dark knight returns, part 2"] }
    ]
  },
  {
    name: "Batman: The Long Halloween Collection",
    items: [
      { titles: ["batman: the long halloween, part 1", "batman: the long halloween - part 1"] },
      { titles: ["batman: the long halloween, part 2", "batman: the long halloween - part 2"] }
    ]
  },
  {
    name: "Batman (DC Animated) Collection",
    items: [
      { titles: ["son of batman"] },
      { titles: ["batman vs. robin"] },
      { titles: ["batman: bad blood"] },
      { titles: ["batman: hush"] }
    ]
  },
  {
    name: "Black Panther Collection",
    items: [
      { titles: ["black panther"] },
      { titles: ["black panther: wakanda forever"] }
    ]
  },
  {
    name: "Jason Bourne Collection",
    items: [
      { titles: ["the bourne identity"] },
      { titles: ["the bourne supremacy"] },
      { titles: ["the bourne ultimatum"] },
      { titles: ["the bourne legacy"] },
      { titles: ["jason bourne"] }
    ]
  },
  {
    name: "Captain America Collection",
    items: [
      { titles: ["captain america: the first avenger"] },
      { titles: ["captain america: the winter soldier"] },
      { titles: ["captain america: civil war"] },
      { titles: ["captain america: brave new world"] }
    ]
  },
  {
    name: "Captain Marvel Collection",
    items: [
      { titles: ["captain marvel"] },
      { titles: ["the marvels"] }
    ]
  },
  {
    name: "Cars Collection",
    items: [
      { titles: ["cars"] },
      { titles: ["cars 2"] },
      { titles: ["cars 3"] }
    ]
  },
  {
    name: "James Bond (Daniel Craig) Collection",
    items: [
      { titles: ["casino royal", "casino royale"] },
      { titles: ["quantum of solace"] },
      { titles: ["skyfall"] },
      { titles: ["spectre"] },
      { titles: ["no time to die"] }
    ]
  },
  {
    name: "Deadpool Collection",
    items: [
      { titles: ["deadpool"] },
      { titles: ["deadpool 2"] },
      { titles: ["deadpool & wolverine"] }
    ]
  },
  {
    name: "Doctor Strange Collection",
    items: [
      { titles: ["doctor strange"] },
      { titles: ["doctor strange in the multiverse of madness"] }
    ]
  },
  {
    name: "Dragon Ball Movie Collection",
    items: [
      { titles: ["dragon ball: curse of the blood rubies"] },
      { titles: ["dragon ball z: the tree of might"] },
      { titles: ["dragon ball z: lord slug"] },
      { titles: ["dragon ball z: cooler's revenge"] },
      { titles: ["dragon ball z: the return of cooler"] },
      { titles: ["dragon ball z: super android 13!"] },
      { titles: ["dragon ball z: broly - the legendary super saiyan"] },
      { titles: ["dragon ball z: bojack unbound"] },
      { titles: ["dragon ball z: broly - second coming"] },
      { titles: ["dragon ball z: bio-broly"] },
      { titles: ["dragon ball z: fusion reborn"] },
      { titles: ["dragon ball z: wrath of the dragon"] },
      { titles: ["dragon ball z: battle of gods"] },
      { titles: ["dragon ball z: resurrection 'f'"] },
      { titles: ["dragon ball super: broly"] },
      { titles: ["dragon ball super: super hero"] }
    ]
  },
  {
    name: "Dune Collection",
    items: [
      { titles: ["dune: part one", "dune"] },
      { titles: ["dune: part two"] },
      { titles: ["dune: part three"] }
    ]
  },
  {
    name: "Evil Dead Collection",
    items: [
      { titles: ["evil dead rise"] },
      { titles: ["evil dead burn"] }
    ]
  },
  {
    name: "Extraction Collection",
    items: [
      { titles: ["extraction"] },
      { titles: ["extraction 2"] }
    ]
  },
  {
    name: "Fantastic Four (2005–2007) Collection",
    items: [
      { titles: ["fantastic four"], year: 2005 },
      { titles: ["fantastic four: rise of the silver surfer"] }
    ]
  },
  {
    name: "Fifty Shades Collection",
    items: [
      { titles: ["fifty shades of grey"] },
      { titles: ["fifty shades darker"] },
      { titles: ["fifty shades freed"] }
    ]
  },
  {
    name: "Ghost Rider Collection",
    items: [
      { titles: ["ghost rider"] },
      { titles: ["ghost rider: spirit of vengeance"] }
    ]
  },
  {
    name: "Gladiator Collection",
    items: [
      { titles: ["gladiator"] },
      { titles: ["gladiator ii", "gladiator 2"] }
    ]
  },
  {
    name: "The Godfather Collection",
    items: [
      { titles: ["the godfather"] },
      { titles: ["the godfather part ii", "the godfather: part ii"] },
      { titles: ["the godfather part iii", "the godfather: part iii"] }
    ]
  },
  {
    name: "Grown Ups Collection",
    items: [
      { titles: ["grown ups"] },
      { titles: ["grown ups 2"] }
    ]
  },
  {
    name: "Guardians of the Galaxy Collection",
    items: [
      { titles: ["guardians of the galaxy"] },
      { titles: ["guardians of the galaxy: vol.2", "guardians of the galaxy vol. 2"] },
      { titles: ["guardians of the galaxy: vol.3", "guardians of the galaxy vol. 3"] }
    ]
  },
  {
    name: "Harry Potter Collection",
    items: [
      { titles: ["harry potter and the sorcerer's stone", "harry potter and the philosopher's stone"] },
      { titles: ["harry potter and the chamber of secrets"] },
      { titles: ["harry potter and the prisoner of azkaban"] },
      { titles: ["harry potter and the goblet of fire"] },
      { titles: ["harry potter and the order of the phoenix"] },
      { titles: ["harry potter and the half blood prince", "harry potter and the half-blood prince"] },
      { titles: ["harry potter and the deathly hallows part 1", "harry potter and the deathly hallows: part 1"] },
      { titles: ["harry potter and the deathly hallows part 2", "harry potter and the deathly hallows: part 2"] }
    ]
  },
  {
    name: "Home Alone Collection",
    items: [
      { titles: ["home alone"] },
      { titles: ["home alone 2: lost in new york"] }
    ]
  },
  {
    name: "Hotel Transylvania Collection",
    items: [
      { titles: ["hotel transylvania"] },
      { titles: ["hotel transylvania 2"] },
      { titles: ["hotel transylvania 3: summer vacation"] }
    ]
  },
  {
    name: "How to Train Your Dragon Collection",
    items: [
      { titles: ["how to train your dragon"], year: 2010 },
      { titles: ["how to train your dragon 2"] },
      { titles: ["how to train your dragon: the hidden world"] }
    ]
  },
  {
    name: "Indiana Jones Collection",
    items: [
      { titles: ["raiders of the lost ark"] },
      { titles: ["indiana jones and the temple of doom"] },
      { titles: ["indiana jones and the last crusade"] },
      { titles: ["indiana jones and the kingdom of the crystal skull"] },
      { titles: ["indiana jones and the dial of destiny"] }
    ]
  },
  {
    name: "Iron Man Collection",
    items: [
      { titles: ["iron man"] },
      { titles: ["iron man 2"] },
      { titles: ["iron man 3"] }
    ]
  },
  {
    name: "Jack Reacher Collection",
    items: [
      { titles: ["jack reacher"] },
      { titles: ["jack reacher: never go back"] }
    ]
  },
  {
    name: "John Wick Collection",
    items: [
      { titles: ["john wick"] },
      { titles: ["john wick: chapter 2"] },
      { titles: ["john wick: chapter 3 - parabellum"] },
      { titles: ["john wick: chapter 4"] },
      { titles: ["ballerina"] }
    ]
  },
  {
    name: "Joker Collection",
    items: [
      { titles: ["joker"] },
      { titles: ["joker: folie à deux", "joker: folie a deux"] }
    ]
  },
  {
    name: "Jumanji Collection",
    items: [
      { titles: ["jumanji: welcome to the jungle"] },
      { titles: ["jumanji: the next level"] }
    ]
  },
  {
    name: "Justice League: Crisis on Infinite Earths Collection",
    items: [
      { titles: ["justice league: crisis on infinite earths part one", "justice league: crisis on infinite earths - part one"] },
      { titles: ["justice league: crisis on infinite earths - part two", "justice league: crisis on infinite earths part two"] },
      { titles: ["justice league: crisis on infinite earths - part three", "justice league: crisis on infinite earths part three"] }
    ]
  },
  {
    name: "Karate Kid Collection",
    items: [
      { titles: ["the karate kid"], year: 2010 },
      { titles: ["karate kid: legends"] }
    ]
  },
  {
    name: "Kung Fu Panda Collection",
    items: [
      { titles: ["kung fu panda"] },
      { titles: ["kung fu panda 2"] },
      { titles: ["kung fu panda 3"] },
      { titles: ["kung fu panda 4"] }
    ]
  },
  {
    name: "Mad Max Collection",
    items: [
      { titles: ["mad max: fury road"] },
      { titles: ["furiosa: a mad max saga"] }
    ]
  },
  {
    name: "Madagascar Collection",
    items: [
      { titles: ["madagascar"] },
      { titles: ["madagascar: escape 2 africa"] },
      { titles: ["madagascar 3: europe's most wanted"] }
    ]
  },
  {
    name: "The Matrix Collection",
    items: [
      { titles: ["the matrix"] },
      { titles: ["the matrix reloaded"] },
      { titles: ["the matrix revolutions"] },
      { titles: ["the matrix resurrections"] }
    ]
  },
  {
    name: "Mean Girls Collection",
    items: [
      { titles: ["mean girls"] },
      { titles: ["mean girls 2"] }
    ]
  },
  {
    name: "Meet the Parents Collection",
    items: [
      { titles: ["meet the parents"] },
      { titles: ["meet the fockers"] },
      { titles: ["little fockers"] },
      { titles: ["focker in-law"] }
    ]
  },
  {
    name: "The Meg Collection",
    items: [
      { titles: ["the meg"] },
      { titles: ["meg 2: the trench"] }
    ]
  },
  {
    name: "Men in Black Collection",
    items: [
      { titles: ["men in black"] },
      { titles: ["men in black ii"] },
      { titles: ["men in black iii"] }
    ]
  },
  {
    name: "Miraculous World Collection",
    items: [
      { titles: ["miraculous world: new york, united heroez"] },
      { titles: ["miraculous world: paris, tales of shadybug and claw noir"] },
      { titles: ["miraculous world: london, at the edge of time"] },
      { titles: ["miraculous: ladybug & cat noir, the movie"] }
    ]
  },
  {
    name: "Mission: Impossible Collection",
    items: [
      { titles: ["mission: impossible"] },
      { titles: ["mission: impossible ii"] },
      { titles: ["mission: impossible iii"] },
      { titles: ["mission: impossible - ghost protocol"] },
      { titles: ["mission: impossible - rogue nation"] },
      { titles: ["mission: impossible - fallout"] },
      { titles: ["mission: impossible - dead reckoning part one"] },
      { titles: ["mission: impossible - the final reckoning"] }
    ]
  },
  {
    name: "Moana Collection",
    items: [
      { titles: ["moana"], year: 2016 },
      { titles: ["moana 2"] }
    ]
  },
  {
    name: "Naruto Movie Collection",
    items: [
      { titles: ["naruto the movie: ninja clash in the land of snow"] },
      { titles: ["naruto the movie: legend of the stone of gelel"] },
      { titles: ["naruto the movie: guardians of the crescent moon kingdom"] },
      { titles: ["naruto shippuden the movie"] },
      { titles: ["naruto shippuden the movie: bonds"] },
      { titles: ["naruto shippuden the movie: the will of fire"] },
      { titles: ["naruto shippuden the movie: the lost tower"] },
      { titles: ["naruto shippuden the movie: blood prison"] },
      { titles: ["road to ninja: naruto the movie"] },
      { titles: ["the last: naruto the movie"] },
      { titles: ["boruto: naruto the movie"] }
    ]
  },
  {
    name: "Now You See Me Collection",
    items: [
      { titles: ["now you see me"] },
      { titles: ["now you see me 2"] },
      { titles: ["now you see me: now you don't"] }
    ]
  },
  {
    name: "The Nun Collection",
    items: [
      { titles: ["the nun"] },
      { titles: ["the nun ii"] }
    ]
  },
  {
    name: "One Piece Movie Collection",
    items: [
      { titles: ["one piece: clockwork island adventure"] },
      { titles: ["one piece: dead end adventure"] },
      { titles: ["one piece special: protect! the last great stage"] },
      { titles: ["one piece episode of alabasta prologue"] },
      { titles: ["one piece: episode of chopper plus: bloom in the winter, miracle cherry blossom"] },
      { titles: ["one piece film: strong world"] },
      { titles: ["one piece film: z"] },
      { titles: ["one piece episode of nami: tears of a navigator and the bonds of friends"] },
      { titles: ["one piece 3d2y: overcome ace's death! luffy's vow to his friends"] },
      { titles: ["one piece episode of sabo: the three brothers' bond - the miraculous reunion and the inherited will"] },
      { titles: ["one piece: adventure of nebulandia"] },
      { titles: ["one piece: heart of gold"] },
      { titles: ["one piece film: gold"] },
      { titles: ["one piece film gold: episode 0"] },
      { titles: ["one piece episode of east blue"] },
      { titles: ["one piece: episode of skypiea"] },
      { titles: ["one piece: stampede"] },
      { titles: ["one piece film red"] }
    ]
  },
  {
    name: "Pirates of the Caribbean Collection",
    items: [
      { titles: ["pirates of the caribbean: the curse of the black pearl"] },
      { titles: ["pirates of the caribbean: dead man's chest"] },
      { titles: ["pirates of the caribbean: at world's end"] },
      { titles: ["pirates of the caribbean: on stranger tides"] },
      { titles: ["pirates of the caribbean: dead men tell no tales"] }
    ]
  },
  {
    name: "Puss in Boots Collection",
    items: [
      { titles: ["puss in boots"] },
      { titles: ["puss in boots: the last wish"] }
    ]
  },
  {
    name: "Resident Evil Animated Collection",
    items: [
      { titles: ["resident evil: degeneration"] },
      { titles: ["resident evil: damnation"] },
      { titles: ["resident evil: death island"] }
    ]
  },
  {
    name: "Ride Along Collection",
    items: [
      { titles: ["ride along"] },
      { titles: ["ride along 2"] }
    ]
  },
  {
    name: "Rocky Collection",
    items: [
      { titles: ["rocky"] },
      { titles: ["rocky ii"] },
      { titles: ["rocky iii"] },
      { titles: ["rocky iv"] },
      { titles: ["rocky v"] }
    ]
  },
  {
    name: "Rush Hour Collection",
    items: [
      { titles: ["rush hour"] },
      { titles: ["rush hour 2"] },
      { titles: ["rush hour 3"] }
    ]
  },
  {
    name: "Scary Movie Collection",
    items: [
      { titles: ["scary movie"], vid: "4247" },
      { titles: ["scary movie 2"] },
      { titles: ["scary movie 3"] },
      { titles: ["scary movie 4"] },
      { titles: ["scary movie 5"] },
      { titles: ["scary movie"], vid: "1273221" }
    ]
  },
  {
    name: "Shrek Collection",
    items: [
      { titles: ["shrek"] },
      { titles: ["shrek 2"] },
      { titles: ["shrek the third"] },
      { titles: ["shrek forever after"] }
    ]
  },
  {
    name: "Sinister Collection",
    items: [
      { titles: ["sinister"] },
      { titles: ["sinister 2"] }
    ]
  },
  {
    name: "The Social Network Collection",
    items: [
      { titles: ["the social network"] },
      { titles: ["the social reckoning"] }
    ]
  },
  {
    name: "Sonic the Hedgehog Collection",
    items: [
      { titles: ["sonic the hedgehog"] },
      { titles: ["sonic the hedgehog 2"] },
      { titles: ["sonic the hedgehog 3"] }
    ]
  },
  {
    name: "Spider-Man (Sam Raimi) Collection",
    items: [
      { titles: ["spider-man"] },
      { titles: ["spider-man 2"] },
      { titles: ["spider-man 3"] }
    ]
  },
  {
    name: "The Amazing Spider-Man Collection",
    items: [
      { titles: ["the amazing spider-man"] },
      { titles: ["the amazing spider-man 2"] }
    ]
  },
  {
    name: "Spider-Man (MCU) Collection",
    items: [
      { titles: ["spider-man: homecoming"] },
      { titles: ["spider-man: far from home"] },
      { titles: ["spider-man: no way home"] },
      { titles: ["spider-man: brand new day"] }
    ]
  },
  {
    name: "Spider-Verse Collection",
    items: [
      { titles: ["spider-man: into the spider verse", "spider-man: into the spider-verse"] },
      { titles: ["spider-man: across the spider verse", "spider-man: across the spider-verse"] }
    ]
  },
  {
    name: "Taken Collection",
    items: [
      { titles: ["taken"] },
      { titles: ["taken 2"] },
      { titles: ["taken 3"] }
    ]
  },
  {
    name: "Ted Collection",
    items: [
      { titles: ["ted"] },
      { titles: ["ted 2"] }
    ]
  },
  {
    name: "Teenage Mutant Ninja Turtles Collection",
    items: [
      { titles: ["teenage mutant ninja turtles"] },
      { titles: ["teenage mutant ninja turtles: out of the shadows"] }
    ]
  },
  {
    name: "The Devil Wears Prada Collection",
    items: [
      { titles: ["the devil wears prada"] },
      { titles: ["the devil wears prada 2"] }
    ]
  },
  {
    name: "The Family Plan Collection",
    items: [
      { titles: ["the family plan"] },
      { titles: ["the family plan 2"] }
    ]
  },
  {
    name: "Thor Collection",
    items: [
      { titles: ["thor"] },
      { titles: ["thor: the dark world"] },
      { titles: ["thor: ragnarok"] },
      { titles: ["thor: love and thunder"] }
    ]
  },
  {
    name: "Tom and Jerry Movie Collection",
    items: [
      { titles: ["tom and jerry cowboy up!"] },
      { titles: ["tom and jerry: forbidden compass"] }
    ]
  },
  {
    name: "Top Gun Collection",
    items: [
      { titles: ["top gun"] },
      { titles: ["top gun: mavrick", "top gun: maverick"] }
    ]
  },
  {
    name: "Toy Story Collection",
    items: [
      { titles: ["toy story"] },
      { titles: ["toy story 2"] },
      { titles: ["toy story 3"] },
      { titles: ["toy story 4"] },
      { titles: ["toy story 5"] }
    ]
  },
  {
    name: "Transformers Collection",
    items: [
      { titles: ["transformers"] },
      { titles: ["transformers: revenge of the fallen"] },
      { titles: ["transformers: dark of the moon"] },
      { titles: ["transformers: age of extinction"] },
      { titles: ["transformers: the last knight"] },
      { titles: ["transformers: rise of the beast", "transformers: rise of the beasts"] },
      { titles: ["transformers one"] }
    ]
  },
  {
    name: "The Transporter Collection",
    items: [
      { titles: ["the transporter"] },
      { titles: ["the transporter 2"] },
      { titles: ["transporter 3"] }
    ]
  },
  {
    name: "Venom Collection",
    items: [
      { titles: ["venom"] },
      { titles: ["venom: let there be carnage"] },
      { titles: ["venom: the last dance"] }
    ]
  },
  {
    name: "Wolverine Collection",
    items: [
      { titles: ["x-men origin: wolverine", "x-men origins: wolverine"] },
      { titles: ["the wolverine"] },
      { titles: ["logan"] }
    ]
  },
  {
    name: "X-Men Collection",
    items: [
      { titles: ["x-men"] },
      { titles: ["x-men united", "x2"] },
      { titles: ["x-men: the last stand"] },
      { titles: ["x-men: first class"] },
      { titles: ["x-men: days of future past"] },
      { titles: ["x-men: apocalypse"] },
      { titles: ["dark phoenix"] },
      { titles: ["the new mutant", "the new mutants"] }
    ]
  },
  {
    name: "Zootopia Collection",
    items: [
      { titles: ["zootopia"] },
      { titles: ["zootopia 2"] }
    ]
  }
];

function doesMovieMatchCollectionSpec(m, spec) {
  if (!m || !spec) return false;
  const norm = normalizeCollectionTitle(m.title);
  if (!spec.titles || !spec.titles.includes(norm)) return false;
  if (spec.year && Number(m.year) !== Number(spec.year)) return false;
  if (spec.vid && String(m.videoUrl || '').trim() !== String(spec.vid)) return false;
  return true;
}

function getMovieCollection(movie, is4kContext = false) {
  if (!movie) return null;
  const isTvOrAnime = Boolean(
    movie.isAnime ||
    movie.type === 'TV Show' ||
    movie.type === 'Series' ||
    movie.type === 'Anime' ||
    (Array.isArray(movie.seasons) && movie.seasons.length > 0)
  );
  if (isTvOrAnime) return null;

  const pool = is4kContext
    ? get4kList()
    : MOVIES.filter(m => !m.isAnime && m.type !== 'TV Show' && m.type !== 'Series' && (!m.seasons || m.seasons.length === 0));

  const seenIds = new Set();
  const dedupe = (list) => list.filter(m => {
    if (!m || !m.id || seenIds.has(m.id)) return false;
    seenIds.add(m.id);
    return true;
  });

  // 1. Explicit movie.collection property on data entries
  if (movie.collection && typeof movie.collection === 'string') {
    const colName = movie.collection.trim();
    const matched = dedupe(
      pool.filter(m => m.collection && String(m.collection).trim().toLowerCase() === colName.toLowerCase())
        .sort((a, b) => (Number(a.year) || 0) - (Number(b.year) || 0) || String(a.title || '').localeCompare(String(b.title || '')))
    );
    if (matched.length >= 2) {
      return { name: colName, items: matched };
    }
  }

  // 2. Curated ordered franchise definitions
  for (let i = 0; i < MOVIE_COLLECTION_DEFS.length; i++) {
    const def = MOVIE_COLLECTION_DEFS[i];
    if (def.items.some(spec => doesMovieMatchCollectionSpec(movie, spec))) {
      const ordered = [];
      def.items.forEach(spec => {
        const match = pool.find(m => doesMovieMatchCollectionSpec(m, spec));
        if (match && !seenIds.has(match.id)) {
          seenIds.add(match.id);
          ordered.push(match);
        }
      });
      if (ordered.length >= 2) {
        return { name: def.name, items: ordered };
      }
      return null;
    }
  }

  // 3. Smart auto-sequel fallback for future additions
  const base = extractSequelBaseTitle(movie.title);
  if (base) {
    const autoMatches = dedupe(
      pool.filter(m => extractSequelBaseTitle(m.title) === base)
        .sort((a, b) => (Number(a.year) || 0) - (Number(b.year) || 0) || String(a.title || '').localeCompare(String(b.title || '')))
    );
    if (autoMatches.length >= 2) {
      const displayBase = autoMatches[0].title.replace(/\s*[:\-].*$/, '').trim();
      return { name: `${displayBase} Collection`, items: autoMatches };
    }
  }

  return null;
}

function renderMovieCollectionSection(movie, is4kContext = false) {
  const section = document.getElementById("detailsCollectionSection");
  const grid = document.getElementById("detailsCollectionGrid");
  const heading = document.getElementById("detailsCollectionHeading");
  const countBadge = document.getElementById("detailsCollectionCount");

  if (!section || !grid) return null;

  const collection = getMovieCollection(movie, is4kContext);
  if (!collection || !collection.items || collection.items.length < 2) {
    section.classList.add("hidden");
    grid.innerHTML = "";
    return null;
  }

  const cookies = document.cookie || "";
  const isCkb = cookies.includes("googtrans=/en/ckb");
  const isAr = cookies.includes("googtrans=/en/ar");

  if (heading) {
    heading.textContent = isCkb
      ? `کۆلێکشنی ${collection.name.replace(/\s*Collection$/i, '')}`
      : (isAr
        ? `سلسلة ${collection.name.replace(/\s*Collection$/i, '')}`
        : collection.name);
  }
  if (countBadge) {
    const n = collection.items.length;
    countBadge.textContent = isCkb
      ? `${formatNumber(n)} فیلم`
      : (isAr ? `${formatNumber(n)} أفلام` : `${n} Movies`);
  }

  const currentLabel = isCkb ? "ئێستا" : (isAr ? "الحالي" : "Current");
  grid.innerHTML = collection.items.map((item, idx) => {
    const isCurrent = item.id === movie.id;
    const partText = isCkb ? `بەشی ${formatNumber(idx + 1)}` : (isAr ? `الجزء ${formatNumber(idx + 1)}` : `Part ${idx + 1}`);
    const topBadgesHtml = `
      <span class="collection-part-badge notranslate" translate="no">${partText}</span>
      ${isCurrent ? `<span class="collection-current-badge notranslate" translate="no">${currentLabel}</span>` : ""}
    `;
    return createMovieCardHTML(item, null, true, {
      force4kBadge: is4kContext,
      is4kViews: Boolean(is4kContext),
      topBadgesHtml,
      extraCardClass: isCurrent ? "is-current-collection-card" : ""
    });
  }).join("");

  grid.querySelectorAll(".movie-card").forEach((card) => {
    card.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetId = card.dataset.id;
      if (!targetId) return;
      if (targetId === movie.id) {
        const detailsEl = document.getElementById("detailsSection");
        if (detailsEl) detailsEl.scrollTo({ top: 0, behavior: "smooth" });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      openDetailsModal(targetId, is4kContext);
    };
  });

  section.classList.remove("hidden");
  return collection;
}

function openDetailsModal(movieId, from4k = null) {
  if (typeof window.cwClearNextEpisodeBanner === "function") {
    window.cwClearNextEpisodeBanner();
  }
  const _preCheckMovie = typeof findMovieByIdOrTitle === "function" ? findMovieByIdOrTitle(movieId) : null;
  if (_preCheckMovie && _preCheckMovie._needsFullSeasons) {
    cwEnsureFullCatalogFor(_preCheckMovie)
      .then(() => openDetailsModal(movieId, from4k))
      .catch(() => {
        _preCheckMovie._needsFullSeasons = false;
        openDetailsModal(movieId, from4k);
      });
    return;
  }

  if (state.activeView && state.activeView !== 'details') {
    state.previousView = state.activeView;
  }

  const isExplicitNon4k = from4k === false || (
    from4k !== true && (
      state.activeView === 'home' ||
      state.activeView === 'movies' ||
      state.activeView === 'series' ||
      state.activeView === 'anime' ||
      state.activeView === 'continue' ||
      state.activeView === 'watchlist' ||
      state.activeView === 'genres' ||
      state.activeView === 'search' ||
      (typeof window !== 'undefined' && (
        window.location.search.includes('section=movies') ||
        window.location.search.includes('section=series') ||
        window.location.search.includes('section=anime')
      ))
    )
  );

  const isFrom4kExplicit = from4k === true || (
    !isExplicitNon4k && (
      (typeof window !== 'undefined' && window.location.search.includes('section=4k')) ||
      state.activeView === '4k'
    )
  );

  const is4kContext = !isExplicitNon4k && (
    isFrom4kExplicit ||
    state.activeView === '4k' ||
    (state.activeView === 'details' && state.currentDetailsFrom4k === true) ||
    (typeof window !== 'undefined' && window.location.search.includes('section=4k'))
  );

  const movie = is4kContext
    ? (find4kByIdOrTitle(movieId) || findMovieByIdOrTitle(movieId))
    : (findMovieByIdOrTitle(movieId) || find4kByIdOrTitle(movieId));

  if (!movie) return;

  state.currentDetailsFrom4k = Boolean(is4kContext);

  const currentUrl = new URL(window.location.href);
  currentUrl.searchParams.delete('view');
  if (is4kContext) {
    currentUrl.searchParams.set('section', '4k');
  } else {
    const non4kSec = (state.previousView && state.previousView !== '4k' && state.previousView !== 'details' && state.previousView !== 'home' && state.previousView !== 'search' && state.previousView !== 'genres')
      ? state.previousView
      : null;
    if (non4kSec) {
      currentUrl.searchParams.set('section', non4kSec);
    } else {
      currentUrl.searchParams.delete('section');
    }
  }
  currentUrl.searchParams.set('v', movie.id);
  if (window.location.href !== currentUrl.toString()) {
    window.history.pushState({ modal: 'details', movieId: movie.id, previousView: state.previousView }, '', currentUrl.toString());
  }

  const mainContent = document.getElementById("mainContent");
  const heroBanner = document.getElementById("heroBanner");
  const detailsSection = document.getElementById("detailsSection");

  const toFadeOut = [];
  if (state.activeView === "details") {
    toFadeOut.push(detailsSection);
  } else {
    if (mainContent) toFadeOut.push(mainContent);
    if (heroBanner && !heroBanner.classList.contains("hidden")) toFadeOut.push(heroBanner);
  }

  toFadeOut.forEach(el => {
    el.style.transition = "opacity 0.3s ease-in-out";
    el.style.opacity = "0";
  });

  setTimeout(() => {
    window.scrollTo(0, 0);
    if (detailsSection) {
      detailsSection.scrollTo(0, 0);
      detailsSection.style.setProperty("--cw-scroll-p", "0");
      if (!detailsSection._cwMobileScrollBound) {
        detailsSection._cwMobileScrollBound = true;
        let _cwBlurRaf = 0;
        const _updateMobileDetailsBlur = () => {
          _cwBlurRaf = 0;
          if (window.innerWidth > 768 || detailsSection.classList.contains("hidden")) {
            detailsSection.style.setProperty("--cw-scroll-p", "0");
            return;
          }
          const scrollY = Math.max(detailsSection.scrollTop || 0, window.scrollY || 0);
          const progress = Math.min(1, Math.max(0, scrollY / 220));
          detailsSection.style.setProperty("--cw-scroll-p", progress.toFixed(4));
        };
        const _scheduleMobileDetailsBlur = () => {
          if (!_cwBlurRaf) _cwBlurRaf = requestAnimationFrame(_updateMobileDetailsBlur);
        };
        detailsSection.addEventListener("scroll", _scheduleMobileDetailsBlur, { passive: true });
        window.addEventListener("scroll", _scheduleMobileDetailsBlur, { passive: true });
        window.addEventListener("resize", _scheduleMobileDetailsBlur, { passive: true });
      }
    }
    const detailsBg = document.getElementById("detailsBg");
    if (detailsBg) {
      const detailsHeroImg = (movie.backdrop || movie.poster || '').trim();
      detailsBg.style.backgroundImage = `url('${detailsHeroImg}')`;

      // Populate vertical poster on Details page
      const detailsPosterWrap = document.getElementById("detailsPosterWrap");
      const detailsPoster = document.getElementById("detailsPoster");
      if (detailsPosterWrap && detailsPoster) {
        const rawPoster = (movie.poster || movie.backdrop || "").trim();
        const posterUrl = cwOptimizeTmdbImg(rawPoster, "w780");
        if (posterUrl) {
          detailsPoster.onerror = () => {
            detailsPosterWrap.classList.add("hidden");
          };
          detailsPoster.src = posterUrl;
          detailsPoster.alt = `${movie.title || "Title"} poster`;
          detailsPosterWrap.classList.remove("hidden");
        } else {
          detailsPoster.removeAttribute("src");
          detailsPosterWrap.classList.add("hidden");
        }
      }
      
      // Cancel previous trailer timer and remove iframe
      clearTimeout(window._detailsTrailerTimer);
      const detailsSectionEl = document.getElementById('detailsSection');
      if (detailsSectionEl) detailsSectionEl.classList.remove('trailer-bg-active');
      const prevTrailer = document.getElementById('detailsTrailerIframe');
      if (prevTrailer) prevTrailer.remove();
      const prevSoundBtn = document.getElementById('detailsSoundBtn');
      if (prevSoundBtn) {
        prevSoundBtn.classList.add('hidden');
        prevSoundBtn.innerHTML = '<ion-icon name="volume-mute"></ion-icon>';
      }
      const prevWrap = document.querySelector('#detailsBg .trailer-iframe-wrap');
      if (prevWrap) {
        prevWrap.innerHTML = '';
        prevWrap.classList.remove('active');
        prevWrap.classList.add('hidden');
      }

      // Start trailer background timer (faster on mobile for instant clarity)
      const trailerDelay = window.innerWidth <= 768 ? 600 : 2500;
      window._detailsTrailerTimer = setTimeout(() => {
        if (state.activeView !== "details") return;
        const currentBg = document.getElementById("detailsBg");
        let wrap = currentBg.querySelector('.trailer-iframe-wrap');
        if (!wrap) {
          wrap = document.createElement('div');
          wrap.className = 'trailer-iframe-wrap hidden';
          currentBg.appendChild(wrap);
        } else {
          wrap.innerHTML = '';
        }

        const iframe = document.createElement('iframe');
        iframe.id = 'detailsTrailerIframe';
        iframe.className = 'details-trailer-iframe';

        const customYt = extractYouTubeId(movie.trailerUrl || movie.trailer || movie.trailerYouTubeId || movie.videoUrl);
        const query = encodeURIComponent(`${movie.title} ${movie.year || ''} official trailer`);
        const originParam = window.location.origin ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
        const cleanParams = `autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&loop=1&iv_load_policy=3&cc_load_policy=0&cc_lang_pref=off&hl=en&enablejsapi=1&playsinline=1&fs=0&disablekb=1&autohide=1&showinfo=0${originParam}`;
        iframe.src = customYt 
          ? `https://www.youtube.com/embed/${customYt}?${cleanParams}&playlist=${customYt}`
          : `https://www.youtube.com/embed?listType=search&list=${query}&${cleanParams}`;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.setAttribute('playsinline', '1');
        iframe.setAttribute('webkit-playsinline', '1');

        function disableMovieSubtitles() {
          try {
            if (iframe && iframe.contentWindow) {
              iframe.contentWindow.postMessage(JSON.stringify({
                event: 'command',
                func: 'unloadModule',
                args: ['captions']
              }), '*');
              iframe.contentWindow.postMessage(JSON.stringify({
                event: 'command',
                func: 'setOption',
                args: ['captions', 'track', {}]
              }), '*');
            }
          } catch(e) {}
        }

        iframe.onload = () => {
          disableMovieSubtitles();
          setTimeout(disableMovieSubtitles, 500);
          setTimeout(disableMovieSubtitles, 1200);
        };

        wrap.appendChild(iframe);
        wrap.classList.remove('hidden');
        requestAnimationFrame(() => {
          setTimeout(() => {
            wrap.classList.add('active');
            const detailsSection = document.getElementById('detailsSection');
            if (detailsSection) detailsSection.classList.add('trailer-bg-active');
          }, 150);
        });

        // Wire up sound toggle button for trailer background
        const soundBtn = document.getElementById('detailsSoundBtn');
        if (soundBtn) {
          soundBtn.classList.remove('hidden');
          soundBtn.innerHTML = '<ion-icon name="volume-mute"></ion-icon>';
          let isMuted = true;
          soundBtn.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            isMuted = !isMuted;
            try {
              if (iframe && iframe.contentWindow) {
                iframe.contentWindow.postMessage(JSON.stringify({
                  event: 'command',
                  func: isMuted ? 'mute' : 'unMute',
                  args: []
                }), '*');
                if (!isMuted) {
                  iframe.contentWindow.postMessage(JSON.stringify({
                    event: 'command',
                    func: 'setVolume',
                    args: [100]
                  }), '*');
                }
              }
            } catch (err) {}
            soundBtn.innerHTML = `<ion-icon name="${isMuted ? 'volume-mute' : 'volume-high'}"></ion-icon>`;
          };

          // Also allow tapping on the hero showcase area to toggle sound
          const heroBg = document.querySelector('.details-hero-bg');
          if (heroBg) {
            heroBg.onclick = (e) => {
              if (e.target.closest('#closeDetailsBtn') || e.target.closest('#detailsSoundBtn')) return;
              soundBtn.click();
            };
          }
        }
      }, trailerDelay);
    }
    const titleEl = document.getElementById("detailsTitle");
    const ratingEl = document.getElementById("detailsRating");
    if (ratingEl) {
      ratingEl.textContent = formatRating(movie.rating);
      ratingEl.classList.add("notranslate");
      ratingEl.setAttribute("translate", "no");
    }
    const yearEl = document.getElementById("detailsYear");
    if (yearEl) {
      yearEl.textContent = formatNumber(movie.year);
      yearEl.classList.add("notranslate");
      yearEl.setAttribute("translate", "no");
    }
    const isCkb = (document.cookie || '').includes('googtrans=/en/ckb');
    const isAr = (document.cookie || '').includes('googtrans=/en/ar');
    const durationEl = document.getElementById("detailsDuration");
    if (movie.type === "TV Show" && movie.seasons && movie.seasons.length > 0) {
      const sCount = formatNumber(movie.seasons.length);
      if (durationEl) durationEl.textContent = isCkb ? `${sCount} وەرز` : (isAr ? `${movie.seasons.length} مواسم` : `${movie.seasons.length} Season${movie.seasons.length > 1 ? 's' : ''}`);
    } else {
      if (durationEl) durationEl.textContent = movie.duration;
    }

    let qualityBadge = document.getElementById("detailsQualityBadge");
    if (!qualityBadge && durationEl && durationEl.parentNode) {
      qualityBadge = document.createElement("span");
      qualityBadge.id = "detailsQualityBadge";
      qualityBadge.className = "meta-quality badge-quality notranslate";
      const sep = document.createElement("span");
      sep.className = "meta-separator";
      sep.innerHTML = "&nbsp;&middot;&nbsp;";
      durationEl.parentNode.insertBefore(sep, durationEl.nextSibling);
      durationEl.parentNode.insertBefore(qualityBadge, sep.nextSibling);
    }
    if (qualityBadge) {
      const isSeriesOrAnime = movie.isAnime || movie.type === 'Series' || movie.type === 'TV Show' || movie.type === 'Anime' || (Array.isArray(movie.seasons) && movie.seasons.length > 0) || movie.category === 'series' || movie.category === 'anime' || state.activeView === 'series' || state.activeView === 'anime' || state.previousView === 'series' || state.previousView === 'anime';
      const isFrom4k = Boolean(
        is4kContext ||
        movie.from4kSection === true ||
        (!isSeriesOrAnime && movie.is4k && (
          state.activeView === '4k' ||
          state.previousView === '4k' ||
          state.currentDetailsFrom4k === true ||
          (typeof window !== 'undefined' && window.location.search.includes('section=4k'))
        ))
      );
      qualityBadge.textContent = isFrom4k ? "4K UHD" : "HD";
      qualityBadge.style.cssText = isFrom4k
        ? "margin-left: 2px; font-weight: 700; font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; border: 1px solid rgba(229,9,20,0.5); background: rgba(229,9,20,0.22); color: #ff5252;"
        : "margin-left: 2px; font-weight: 700; font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.1); color: #fff;";

      if (typeof cwUpdateDetailsViewsUI === "function") {
        cwUpdateDetailsViewsUI(movie.id, isFrom4k);
      }
    } else if (typeof cwUpdateDetailsViewsUI === "function") {
      cwUpdateDetailsViewsUI(movie.id, Boolean(is4kContext));
    }
    if (titleEl) {
      titleEl.textContent = movie.title;
      titleEl.classList.add("notranslate");
      titleEl.setAttribute("translate", "no");
    }

    if (document.getElementById("detailsGenres")) {
      document.getElementById("detailsGenres").innerHTML = movie.genres.map(translateGenre).join(" &bull; ");
    }

    const userRatingLabel = document.getElementById("userRatingLabel");
    if (userRatingLabel) {
      userRatingLabel.textContent = isCkb ? "هەڵسەنگاندن" : (isAr ? "التقييم" : "Rate:");
    }

    setOverviewElement(document.getElementById("detailsOverview"), getLocalizedOverview(movie));

    const castContainer = document.getElementById("detailsCastContainer");
    const castText = document.getElementById("detailsCastText");
    const dirContainer = document.getElementById("detailsDirectorContainer");
    const dirText = document.getElementById("detailsDirectorText");

    if (dirContainer && dirText) {
      if (movie.director) {
        dirText.textContent = movie.director;
        dirContainer.classList.remove("hidden");
      } else {
        dirContainer.classList.add("hidden");
      }
    }

    if (castContainer && castText) {
      const castNames = parseCastNames(movie.cast);
      if (castNames.length > 0) {
        castText.innerHTML = `<div class="details-cast-grid" role="list">${castNames
          .map(
            (actorName) => `
          <button type="button" class="details-actor-card" data-actor="${escapeActorAttr(actorName)}" role="listitem" title="${escapeActorAttr(actorName)}">
            ${createActorAvatarHTML(actorName, "details-actor-avatar")}
            <span class="details-actor-name">${escapeActorAttr(actorName)}</span>
          </button>`
          )
          .join("")}</div>`;
        castText.querySelectorAll(".details-actor-card").forEach((btn) => {
          btn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            openActorProfile(btn.dataset.actor, true);
          };
        });
        hydrateActorPhotos(castText, true);
        castContainer.classList.remove("hidden");
      } else {
        castText.innerHTML = "";
        castContainer.classList.add("hidden");
      }
    }

    const favCheckbox = document.getElementById("detailsFavCheckbox");
    const favBtn = document.getElementById("detailsFavBtn");
    const fav = isFavorite(movie.id);

    // Sync checkbox state with actual favorites state
    favCheckbox.checked = fav;

    favBtn.onclick = (e) => {
      e.preventDefault(); // Prevent default label click behavior
      const isNowFav = toggleFavorite(movie.id);
      favCheckbox.checked = isNowFav;
    };

    const reportBtn = document.getElementById("detailsReportBtn");
    if (reportBtn) {
      reportBtn.onclick = () => {
        const reportModal = document.getElementById("reportModal");
        if (reportModal) {
          reportModal.classList.remove("hidden");
          const subjectInput = document.getElementById("reportSubject");
          if (subjectInput) {
            subjectInput.value = `Issue with: ${movie.title}`;
          }
        }
      };
    }

    if (typeof initializeRatingSystem === 'function') {
      initializeRatingSystem(movie.id);
    }

    // Server selector hidden for unified custom player
    const serverSelector = document.getElementById("detailsServerSelector");
    if (serverSelector) {
      serverSelector.classList.add("hidden");
      serverSelector.style.display = "none";
    }

    const activeCollection = renderMovieCollectionSection(movie, is4kContext);
    const collectionIds = new Set(
      (activeCollection && Array.isArray(activeCollection.items))
        ? activeCollection.items.map(item => item.id)
        : []
    );

    renderCommentsSection(movie.id);

    const similarsGrid = document.getElementById("detailsSimilarsGrid");
    const similarsSection = document.getElementById("detailsSimilarsSection");
    if (similarsGrid && similarsSection) {
      let similarMovies = MOVIES.filter(m => m.id !== movie.id && !collectionIds.has(m.id))
        .map(m => {
          const matchScore = m.genres.filter(g => movie.genres.includes(g)).length;
          return { movie: m, matchScore };
        })
        .filter(m => m.matchScore > 0)
        .sort((a, b) => b.matchScore !== a.matchScore ? b.matchScore - a.matchScore : 0.5 - Math.random())
        .map(m => m.movie);

      const limited = similarMovies.slice(0, 12);
      if (limited.length > 0) {
        similarsSection.classList.remove("hidden");
        similarsGrid.innerHTML = limited.map((m) => createMovieCardHTML(m)).join("");
        similarsGrid.querySelectorAll(".movie-card").forEach((card) => {
          card.onclick = (e) => {
            e.stopPropagation();
            openDetailsModal(card.dataset.id, false);
          };
        });
      } else {
        similarsSection.classList.add("hidden");
      }
    }

    // ── TV Show: show season/episode picker ──
    const tvSection = document.getElementById("tvShowSection");
    const playBtn = document.getElementById("detailsPlayBtn");

    if (movie.type === "TV Show" && movie.seasons && movie.seasons.length > 0) {
      tvSection.classList.remove("hidden");

      const seasonSelect = document.getElementById("seasonSelect");
      const episodeGrid = document.getElementById("episodeGrid");
      const customSeasonSelect = document.getElementById("customSeasonSelect");
      const seasonSelectTrigger = document.getElementById("seasonSelectTrigger");
      const seasonSelectOptions = document.getElementById("seasonSelectOptions");

      // Populate custom season dropdown
      seasonSelectOptions.innerHTML = movie.seasons
        .map((s) => `<div class="custom-option" data-value="${s.season}">Season ${s.season}</div>`)
        .join("");

      if (movie.seasons.length > 0) {
        const initialSeason = movie.seasons[0].season;
        seasonSelect.value = initialSeason;
        seasonSelectTrigger.querySelector("span").textContent = `Season ${initialSeason}`;
        seasonSelectOptions.querySelector('.custom-option').classList.add('selected');
      }

      // Dropdown toggle logic
      seasonSelectTrigger.onclick = (e) => {
        e.stopPropagation();
        customSeasonSelect.classList.toggle("open");
      };

      document.addEventListener("click", () => {
        if (customSeasonSelect) customSeasonSelect.classList.remove("open");
      });

    // Anime Audio / Server Preference (SUB / DUB) on Detail Page (Episodes Section)
    const isAnime = !!(movie.isAnime || movie.type === 'Anime');
    const seasonAudioToggle = document.getElementById("animeAudioToggle");

    // Live Next Episode Countdown Banner (ongoing TV Series & Anime)
    if (typeof window.cwLoadNextEpisodeBanner === "function") {
      window.cwLoadNextEpisodeBanner(movie);
    }

    if (seasonAudioToggle) {
      if (isAnime) {
        seasonAudioToggle.classList.remove("hidden");
        const curPref = localStorage.getItem("cw_anime_audio_pref") || "sub";
        seasonAudioToggle.querySelectorAll(".anime-audio-pill").forEach(p => {
          p.classList.toggle("active", p.dataset.audio === curPref);
          p.onclick = (e) => {
            e.stopPropagation();
            const chosen = p.dataset.audio;
            if (window.__cwPreferencesAllowed !== false) {
              localStorage.setItem("cw_anime_audio_pref", chosen);
            }
            seasonAudioToggle.querySelectorAll(".anime-audio-pill").forEach(x => x.classList.toggle("active", x.dataset.audio === chosen));
            if (typeof showToast === "function") {
              showToast(chosen === 'sub' ? 'Mega Server (SUB)' : 'Mega Server (DUB)');
            }
          };
        });
      } else {
        seasonAudioToggle.classList.add("hidden");
      }
    }

      function getEpisodeUrl(ep, seasonData) {
        if (ep.fourkVideoUrl) return ep.fourkVideoUrl;
        if (ep.videoUrl) return ep.videoUrl;
        const mediaId = movie.cinesrcId || movie.videoUrl;
        if (mediaId) {
          const absEp = ep.absoluteEpisode || "";
          const aniId = movie.anilistId || "";
          return `tv_embed:${mediaId}:${seasonData.season}:${ep.episode}:${absEp}:${aniId}`;
        }
        return "";
      }

      function formatEpisodeAirDate(dateStr) {
        if (!dateStr || typeof dateStr !== "string") return "";
        if (/^[A-Za-z]+\s+\d+,\s*\d{4}/.test(dateStr)) return dateStr;
        const parts = dateStr.trim().split(/[-/]/);
        if (parts.length >= 3) {
          const year = parts[0].trim();
          const month = parseInt(parts[1], 10) - 1;
          const day = parseInt(parts[2], 10);
          const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
          ];
          if (month >= 0 && month < 12 && day > 0 && day <= 31) {
            return `${months[month]} ${day}, ${year}`;
          }
        }
        return "";
      }

      async function enrichSeriesEpisodesAsync(m, currentSeason, onUpdated) {
        if (!m || !m.seasons || !m.seasons.length) return;
        const sNum = parseInt(currentSeason, 10);
        const targetSeason = m.seasons.find(s => s.season === sNum);
        if (targetSeason && targetSeason.episodes && targetSeason.episodes.length > 0) {
          if (targetSeason.episodes.some(e => Boolean(e.thumbnail))) return;
        }

        const isAnimeItem = Boolean(m.isAnime || m.type === 'Anime');
        const cleanTitle = (m.title || '').split(' - ')[0].split(' (')[0].trim();
        const cacheKey = `cw_ep_cache_${isAnimeItem ? 'anime_' : ''}${encodeURIComponent(m.id || cleanTitle || '')}`;

        // Clear any old/polluted cache for One Piece that might contain live action data
        if (cleanTitle.toLowerCase() === 'one piece' && isAnimeItem) {
          try {
            sessionStorage.removeItem('cw_ep_cache_One%20Piece');
            sessionStorage.removeItem('cw_ep_cache_ONE%20PIECE');
          } catch(e) {}
        }

        try {
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (applyEpisodesData(m, parsed)) {
              if (typeof onUpdated === 'function') onUpdated();
              return;
            }
          }
        } catch(e) {}

        try {
          if (!cleanTitle) return;
          let eps = [];
          if (isAnimeItem) {
            if (cleanTitle.toLowerCase() === 'one piece') {
              const res = await fetch('https://api.tvmaze.com/shows/1505?embed=episodes');
              if (res.ok) {
                const data = await res.json();
                eps = data._embedded?.episodes || [];
              }
            } else {
              const searchRes = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(cleanTitle)}`);
              if (searchRes.ok) {
                const results = await searchRes.json();
                const animMatch = results.find(r => r.show && (r.show.type === 'Animation' || (m.year && r.show.premiered && r.show.premiered.startsWith(String(m.year)))));
                const chosenShow = animMatch ? animMatch.show : results[0]?.show;
                if (chosenShow) {
                  const showRes = await fetch(`https://api.tvmaze.com/shows/${chosenShow.id}?embed=episodes`);
                  if (showRes.ok) {
                    const data = await showRes.json();
                    eps = data._embedded?.episodes || [];
                  }
                }
              }
            }
          } else {
            if (cleanTitle.toLowerCase() === 'one piece') {
              const res = await fetch('https://api.tvmaze.com/shows/46065?embed=episodes');
              if (res.ok) {
                const data = await res.json();
                eps = data._embedded?.episodes || [];
              }
            } else {
              const url = `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(cleanTitle)}&embed=episodes`;
              const res = await fetch(url);
              if (res.ok) {
                const data = await res.json();
                eps = data._embedded?.episodes || [];
              }
            }
          }

          if (!eps.length) return;

          const leanList = eps.map((e, idx) => ({
            season: e.season,
            number: e.number,
            absNumber: idx + 1,
            thumb: e.image ? (e.image.original || e.image.medium) : '',
            runtime: e.runtime ? `${e.runtime} min` : '',
            summary: e.summary ? e.summary.replace(/<[^>]*>/g, '').trim() : ''
          }));

          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(leanList));
          } catch(e) {}

          if (applyEpisodesData(m, leanList)) {
            if (typeof onUpdated === 'function') onUpdated();
          }
        } catch(err) {
          console.debug('Dynamic episode enrich failed:', err);
        }
      }

      function applyEpisodesData(m, epsList) {
        if (!m || !m.seasons || !Array.isArray(epsList)) return false;
        let updatedAny = false;
        const isAnimeItem = Boolean(m.isAnime || m.type === 'Anime');

        epsList.forEach((item, idx) => {
          let ep = null;
          if (isAnimeItem) {
            const targetAbs = item.absNumber || (idx + 1);
            for (const sec of m.seasons) {
              if (sec.episodes) {
                ep = sec.episodes.find(e => (e.absoluteEpisode && e.absoluteEpisode === targetAbs) || e.episode === targetAbs);
                if (ep) break;
              }
            }
          }
          if (!ep) {
            const s = m.seasons.find(sec => sec.season === item.season);
            if (s && s.episodes) {
              ep = s.episodes.find(e => e.episode === item.number);
            }
          }

          if (ep) {
            const isLiveActionImage = typeof item.thumb === 'string' && item.thumb.includes('1187145');
            if (item.thumb && !isLiveActionImage && (!ep.thumbnail || (isAnimeItem && ep.thumbnail.includes('1187145')))) {
              ep.thumbnail = item.thumb;
              updatedAny = true;
            }
            if (item.runtime && !ep.duration) {
              ep.duration = item.runtime;
              updatedAny = true;
            }
            if (item.summary && !ep.overview) {
              ep.overview = item.summary;
              updatedAny = true;
            }
          }
        });
        return updatedAny;
      }

      function renderEpisodes(seasonNum, filter = "") {
        const seasonData = movie.seasons.find((s) => s.season === parseInt(seasonNum));
        if (!seasonData) return;

        let filtered = filter
          ? seasonData.episodes.filter(ep => ep.title.toLowerCase().includes(filter.toLowerCase()))
          : [...seasonData.episodes];

        if (state.episodeSortOrder === "desc") {
          filtered.reverse();
        }

        episodeGrid.innerHTML = filtered.map((ep) => {
          const resolvedUrl = getEpisodeUrl(ep, seasonData);
          const thumb = ep.thumbnail || movie.backdrop || movie.poster || "";
          const duration = ep.duration || "";
          const overview = ep.overview || "";
          const airDate = formatEpisodeAirDate(ep.airDate || ep.releaseDate);
          const ratingVal = (ep.rating !== undefined && ep.rating !== null && !isNaN(ep.rating)) ? Number(ep.rating).toFixed(1) : "";
          const fallbackImg = movie.backdrop || movie.poster || "";
          return `
        <div class="episode-row ${resolvedUrl ? "" : "episode-unavailable"}" 
             data-video="${resolvedUrl}" 
             data-title="${movie.title} — S${seasonData.season}E${ep.episode}: ${ep.title}"
             data-episode="${ep.episode}"
             data-abs-episode="${ep.absoluteEpisode || ''}"
             title="${resolvedUrl ? "Click to watch" : "Not available yet"}">
          <div class="episode-row-thumb">
            ${thumb ? `<img src="${thumb}" alt="${ep.title}" loading="lazy" class="ep-thumb-img" onerror="if(this.src!=='${fallbackImg}'){this.src='${fallbackImg}';}">` : `<img src="${fallbackImg}" alt="${ep.title}" class="ep-thumb-img">`}
            <div class="ep-thumb-overlay">
              <span class="ep-num-badge">${ep.episode}</span>
              ${resolvedUrl ? '<div class="ep-play-circle">▶</div>' : ""}
            </div>
          </div>
          <div class="episode-row-info">
            <h4 class="ep-row-title notranslate" translate="no">${ep.title}</h4>
            <div class="ep-row-meta">
              ${duration ? `<span class="ep-row-duration">${duration}</span>` : ""}
              ${ep.hasDub ? `<span class="ep-row-dub-badge" style="font-size: 0.7rem; font-weight: 700; color: #4ade80; background: rgba(74, 222, 128, 0.12); border: 1px solid rgba(74, 222, 128, 0.3); padding: 1px 5px; border-radius: 4px; letter-spacing: 0.3px;">DUB</span>` : ""}
              ${airDate ? `<span class="ep-row-date">${airDate}</span>` : ""}
              ${ratingVal ? `<span class="ep-row-rating" title="IMDb Rating: ${ratingVal}">★ ${ratingVal}</span>` : ""}
            </div>
            ${overview ? `<p class="ep-row-overview">${overview}</p>` : ""}
          </div>
          ${resolvedUrl ? `` : `<span class="episode-soon">Soon</span>`}
        </div>
      `;
        }).join("");

        // Click to play episode
        episodeGrid.querySelectorAll(".episode-row:not(.episode-unavailable)").forEach((card) => {
          card.style.cursor = 'pointer';
          card.onclick = (e) => {
            e.stopPropagation();
            const videoUrl = card.dataset.video;
            const epTitle = card.dataset.title;
            const epNum = parseInt(card.dataset.episode);
            const absNum = card.dataset.absEpisode ? parseInt(card.dataset.absEpisode) : epNum;
            const targetEp = seasonData.episodes.find(x => x.episode === epNum);
            const mediaId = movie.id || movie.videoUrl || movie.title;
            openVideoPlayerWithUrl(videoUrl, epTitle, mediaId, { season: seasonData.season, episode: epNum, absoluteEpisode: absNum, from4kSection: Boolean(is4kContext), ...targetEp });
          };
        });
      }

      renderEpisodes(seasonSelect.value);
      enrichSeriesEpisodesAsync(movie, seasonSelect.value, () => {
        const currentEpSearch = document.getElementById("episodeSearch");
        renderEpisodes(seasonSelect.value, currentEpSearch ? currentEpSearch.value : "");
      });

      // Handle custom option click
      seasonSelectOptions.querySelectorAll(".custom-option").forEach((opt) => {
        opt.onclick = (e) => {
          e.stopPropagation();
          const val = opt.getAttribute("data-value");
          seasonSelect.value = val;
          seasonSelectTrigger.querySelector("span").textContent = `Season ${val}`;

          seasonSelectOptions.querySelectorAll(".custom-option").forEach(o => o.classList.remove("selected"));
          opt.classList.add("selected");

          customSeasonSelect.classList.remove("open");
          renderEpisodes(val);
          enrichSeriesEpisodesAsync(movie, val, () => {
            const currentEpSearch = document.getElementById("episodeSearch");
            renderEpisodes(val, currentEpSearch ? currentEpSearch.value : "");
          });

          const epSearch = document.getElementById("episodeSearch");
          if (epSearch && epSearch.value) {
            renderEpisodes(val, epSearch.value);
          }
        };
      });

      // Search filter
      const epSearch = document.getElementById("episodeSearch");
      if (epSearch) {
        epSearch.value = "";
        epSearch.oninput = () => renderEpisodes(seasonSelect.value, epSearch.value);
      }

      // Sort button
      const sortBtn = document.getElementById("episodeSortBtn");
      if (sortBtn) {
        sortBtn.onclick = () => {
          state.episodeSortOrder = state.episodeSortOrder === "desc" ? "asc" : "desc";
          sortBtn.querySelector("span").textContent = state.episodeSortOrder === "desc" ? "Z-A" : "A-Z";
          renderEpisodes(seasonSelect.value, epSearch ? epSearch.value : "");
        };
      }

      // Play button plays first available episode of the selected season
      playBtn.onclick = () => {
        const seasonData = movie.seasons.find((s) => s.season === parseInt(seasonSelect.value)) || movie.seasons[0];
        if (!seasonData) return;
        const firstEp = seasonData.episodes[0];
        if (!firstEp) return;
        const epUrl = getEpisodeUrl(firstEp, seasonData);
        if (epUrl) {
          const mediaId = movie.id || movie.videoUrl || movie.title;
          const epTitle = `${movie.title} - S${seasonData.season} E${firstEp.episode}: ${firstEp.title || ''}`;
          openVideoPlayerWithUrl(epUrl, epTitle, mediaId, { season: seasonData.season, episode: firstEp.episode, from4kSection: Boolean(is4kContext), ...firstEp });
        }
      };

    } else {
      // Movie ΓÇö hide TV section
      tvSection.classList.add("hidden");
      playBtn.onclick = () => {
        openVideoPlayer(movie.id || movie.title, 0, is4kContext);
      };
    }

    // Similars Button Logic
    const similarsBtn = document.getElementById("detailsSimilarsBtn");
    const similarsText = document.getElementById("detailsSimilarsText");
    if (similarsText) {
      const isCkb = document.cookie.includes("googtrans=/en/ckb");
      const isAr = document.cookie.includes("googtrans=/en/ar");
      similarsText.textContent = isCkb ? "هاوشێوە" : (isAr ? "أعمال مشابهة" : "Similars");
    }
    if (similarsBtn) {
      similarsBtn.onclick = () => {
        const section = document.getElementById("detailsSimilarsSection");
        if (section) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
    }

    // Download Offline Button
    const downloadBtn = document.getElementById("detailsDownloadBtn");
    const downloadText = document.getElementById("detailsDownloadText");
    if (downloadText) {
      const isCkb = document.cookie.includes("googtrans=/en/ckb");
      const isAr = document.cookie.includes("googtrans=/en/ar");
      downloadText.textContent = isCkb ? "داگرتن" : (isAr ? "تحميل" : "Download");
    }
    if (downloadBtn) {
      downloadBtn.onclick = () => {
        openDownloadModal(movie);
      };
    }

    // Switch to details page view
    switchView("details");

    // Fade back in
    detailsSection.style.opacity = "0";
    detailsSection.style.transition = "none";
    void detailsSection.offsetWidth; // Force reflow
    detailsSection.style.transition = "opacity 0.3s ease-in-out";
    detailsSection.style.opacity = "1";
  }, 300); // end of setTimeout
}

// ==========================================
// API SCRAPING FOR RAW STREAMS
// ==========================================
/**
 * Attempt to fetch a raw .m3u8 stream from an open-source API (e.g. Consumet).
 * If this fails, the player will automatically fall back to the iframe embed.
 */
async function fetchRawStream(tmdbId, type, season = null, episode = null) {
  // Since you don't have a local API running yet, we return null immediately
  // to avoid the 2-second timeout delay before falling back to the iframe.
  return null;

  try {
    const baseUrl = "http://localhost:3000/meta/tmdb";
    let url = type === "TV Show"
      ? `${baseUrl}/info/${tmdbId}?type=tv`
      : `${baseUrl}/info/${tmdbId}?type=movie`;

    const infoRes = await fetch(url);
    if (!infoRes.ok) return null;
    const infoData = await infoRes.json();

    let mediaId = infoData.id;
    if (type === "TV Show") {
      const epData = infoData.seasons.find(s => s.season === season)?.episodes.find(e => e.episode === episode);
      if (!epData) return null;
      mediaId = epData.id;
    }

    const streamRes = await fetch(`${baseUrl}/watch/${mediaId}?id=${infoData.id}`);
    if (!streamRes.ok) return null;
    const streamData = await streamRes.json();

    // Find the highest quality or default m3u8
    const source = streamData.sources?.find(s => s.quality === "auto" || s.quality === "1080p") || streamData.sources?.[0];
    return source ? source.url : null;
  } catch (error) {
    console.warn("Failed to fetch raw stream:", error);
    return null;
  }
}

// ── Fallback iframe servers (used only when the custom ArtPlayer stream is unavailable/fails) ──
function cwRemoveFallbackSwitch() {
  const old = document.getElementById('cwFallbackSwitch');
  if (old) old.remove();
}

function cwEnableExternalPlayerOverlays(ctx) {
  const wmLogo = document.getElementById('playerWatermarkLogo');
  if (wmLogo) wmLogo.style.display = '';
  if (typeof cwResetCustomSubtitleControls === 'function') {
    cwResetCustomSubtitleControls();
  }
}

function cwApplyFallbackIframe(iframe, primaryUrl, ctx) {
  if (!iframe || !primaryUrl) return;
  ctx = ctx || {};
  const servers = [{ name: 'Server 1', url: primaryUrl }];
  const isDrive = String(primaryUrl).includes('drive.google.com');
  if (ctx.tmdbId && !ctx.isAnime && !isDrive) {
    const vrUrl = ctx.isTv
      ? `https://vidrock.to/tv/${ctx.tmdbId}/${ctx.season || 1}/${ctx.epNum || 1}`
      : `https://vidrock.to/movie/${ctx.tmdbId}`;
    const vsUrl = ctx.isTv
      ? `https://vidsrc.cc/v2/embed/tv/${ctx.tmdbId}/${ctx.season || 1}/${ctx.epNum || 1}`
      : `https://vidsrc.cc/v2/embed/movie/${ctx.tmdbId}`;
    servers.push({ name: 'Server 2', url: vrUrl });
    servers.push({ name: 'Server 3', url: vsUrl });
  }

  cwRemoveFallbackSwitch();
  iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
  iframe.setAttribute('allowfullscreen', '');
  iframe.src = servers[0].url;
  iframe.classList.remove('hidden');
  cwEnableExternalPlayerOverlays(ctx);
}

function syncServerPillsUI(server) {
  let activeSrv = server || localStorage.getItem("cw_selected_server_v2") || "vidlink";
  if (activeSrv === 'artplayer') activeSrv = 'vidlink';
  document.querySelectorAll(".details-server-btn, .server-btn, .panel-server-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.server === activeSrv);
  });
}

function selectPlayerServer(srv) {
  if (!srv) return;
  localStorage.setItem("cw_selected_server_v2", srv);
  localStorage.setItem("cw_selected_server", srv);
  syncServerPillsUI(srv);
  const videoModal = document.getElementById("videoModal");
  if (videoModal && !videoModal.classList.contains("hidden")) {
    const centerOverlay = document.getElementById("videoCenterOverlay");
    if (centerOverlay) {
      centerOverlay.innerHTML = '<ion-icon name="sync-outline" class="spin"></ion-icon>';
      centerOverlay.style.display = "flex";
      centerOverlay.style.animation = "none";
    }
    updateIframeServer(srv);
  }
}

function formatPlayerAirDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "";
  if (/^[A-Za-z]+\s+\d+,\s*\d{4}/.test(dateStr)) return dateStr;
  const parts = dateStr.trim().split(/[-/]/);
  if (parts.length >= 3) {
    const year = parts[0].trim();
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    if (month >= 0 && month < 12 && day > 0 && day <= 31) {
      return `${months[month]} ${day}, ${year}`;
    }
  }
  return "";
}

function renderPlayerDetailsPanel(movie, epData) {
  // Player is 100% full-screen; episodes and metadata are handled on the main details page
}

// Open the video player with a direct URL (used for TV episodes)
async function openVideoPlayerWithUrl(videoUrl, displayTitle, parentId = null, epData = null) {
  await cwEnsurePlayerLibs();
  state.currentPlayingMovie = { id: parentId || "_episode_", title: displayTitle, epData };
  if (parentId && parentId !== "_episode_") {
    recordWatchEvent(parentId);
    if (state.user && epData && epData.season != null && epData.episode != null) {
      const prev = state.continueWatching[parentId] || state.continueWatching[String(parentId)];
      const sameEpisode = prev && prev.epData &&
        Number(prev.epData.season) === Number(epData.season) &&
        Number(prev.epData.episode) === Number(epData.episode);
      state.continueWatching[parentId] = {
        movieId: parentId,
        currentTime: sameEpisode && prev.currentTime ? prev.currentTime : 60,
        duration: sameEpisode && prev.duration ? prev.duration : 7200,
        isIframe: sameEpisode ? Boolean(prev.isIframe) : true,
        timestamp: Date.now(),
        epData: {
          season: epData.season,
          episode: epData.episode,
          title: epData.title || "",
          id: epData.id || "",
          absoluteEpisode: epData.absoluteEpisode || "",
        },
      };
      localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
      if (window.CW_API) {
        window.CW_API.syncData(state.favorites, state.continueWatching);
      }
      renderContinueWatchingShelf();
    }
  }

  const modal = document.getElementById("videoModal");
  const video = document.getElementById("videoElement");
  const iframe = document.getElementById("iframeElement");
  const controlsBar = document.getElementById("playerControlsBar");
  const centerOverlay = document.getElementById("videoCenterOverlay");
  const title = document.getElementById("playerMovieTitle");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const serverWrap = document.getElementById("serverSelectWrap");

  // ── Populate info area ──
  let parentMovie = null;
  if (parentId && parentId !== "_episode_") {
    parentMovie = MOVIES.find(m => m.id === parentId || String(m.videoUrl) === String(parentId) || m.title === parentId);
  }
  if (!parentMovie && typeof videoUrl === 'string' && videoUrl.startsWith('tv_embed:')) {
    const parts = videoUrl.split(':');
    const mid = parts[1];
    if (mid) {
      parentMovie = MOVIES.find(m => String(m.videoUrl) === String(mid) || String(m.id) === String(mid) || String(m.cinesrcId) === String(mid));
    }
  }
  if (!parentMovie && displayTitle) {
    const dLower = String(displayTitle).toLowerCase().trim();
    parentMovie = MOVIES.find(m => String(m.title || '').toLowerCase().trim() === dLower) || (typeof findMovieByIdOrTitle === 'function' ? findMovieByIdOrTitle(displayTitle) : null);
  }

  const fourkMeta = (typeof find4kByIdOrTitle === 'function' ? (find4kByIdOrTitle(parentId) || find4kByIdOrTitle(displayTitle)) : null) || (
    (typeof window !== 'undefined' && Array.isArray(window._FOURK_DATA))
      ? window._FOURK_DATA.find(f => 
          (parentId && (f.id === parentId || f.videoUrl === videoUrl)) || 
          (displayTitle && f.title && f.title.toLowerCase().trim() === String(displayTitle).toLowerCase().trim()) || 
          (parentMovie && ((f.id && f.id === parentMovie.id) || (f.title && f.title.toLowerCase().trim() === String(parentMovie.title || '').toLowerCase().trim())))
        )
      : null
  );

  const isTargetAnime = Boolean(parentMovie?.isAnime || parentMovie?.type === 'Anime');
  const isTargetTv = Boolean(parentMovie?.type === 'TV Show' || parentMovie?.type === 'Series' || (parentMovie?.seasons && parentMovie.seasons.length > 0) || (epData && epData.season) || (typeof videoUrl === 'string' && videoUrl.startsWith('tv_embed:')));

  const is4kPlayback = Boolean(
    !isTargetAnime && !isTargetTv && (
      state.activeView === '4k' ||
      state.currentDetailsFrom4k === true ||
      (typeof window !== 'undefined' && window.location.search.includes('section=4k')) ||
      parentMovie?.from4kSection === true ||
      epData?.from4kSection === true
    )
  );

  const is4kViewCount = Boolean(
    is4kPlayback ||
    state.activeView === '4k' ||
    state.currentDetailsFrom4k === true ||
    (typeof window !== 'undefined' && window.location.search.includes('section=4k')) ||
    epData?.from4kSection === true
  );

  if (parentId && parentId !== "_episode_" && typeof cwRecordMediaViewOnce === "function") {
    cwRecordMediaViewOnce(parentId, is4kViewCount);
  }

  if (is4kPlayback) {
    if (!parentMovie && fourkMeta) {
      parentMovie = { ...fourkMeta, from4kSection: true, is4k: true };
    } else if (parentMovie && fourkMeta) {
      parentMovie = { ...parentMovie, from4kSection: true, is4k: true };
      if (fourkMeta.backdrop) parentMovie.backdrop = fourkMeta.backdrop;
      if (fourkMeta.poster) parentMovie.poster = fourkMeta.poster;
      if (fourkMeta.subtitles) parentMovie.subtitles = fourkMeta.subtitles;
      if (fourkMeta.audioUrl) parentMovie.audioUrl = fourkMeta.audioUrl;
    } else if (parentMovie && epData && (epData.is4k || epData.from4kSection)) {
      parentMovie = { ...parentMovie, from4kSection: true, is4k: true };
      if (epData.backdrop) parentMovie.backdrop = epData.backdrop;
      if (epData.poster) parentMovie.poster = epData.poster;
    } else if (parentMovie) {
      parentMovie = { ...parentMovie, from4kSection: true, is4k: true };
    }
    const validPassedUrl = (typeof videoUrl === 'string' && (videoUrl.startsWith('http') || videoUrl.includes('.mp4') || videoUrl.includes('.mkv')) && !videoUrl.startsWith('tv_embed:')) ? videoUrl : null;
    const direct4k = validPassedUrl || parentMovie?.fourkVideoUrl || fourkMeta?.videoUrl;
    if (direct4k) {
      videoUrl = direct4k;
    }
    window._cwQualities = null;
  } else {
    // Normal movies / episodes view: preserve multi-quality HD stream unless episode carries a direct 4K stream
    const epDirect4k = epData && (epData.fourkVideoUrl || (epData.is4k && typeof epData.videoUrl === 'string' && (epData.videoUrl.startsWith('http') || epData.videoUrl.includes('.mp4') || epData.videoUrl.includes('.mkv')) ? epData.videoUrl : null));
    if (epDirect4k) {
      videoUrl = epDirect4k;
      window._cwQualities = null;
    } else if (parentMovie) {
      parentMovie.is4k = false;
      parentMovie.from4kSection = false;
      if (parentMovie.qualities && parentMovie.qualities.length > 0) {
        window._cwQualities = parentMovie.qualities.map(q => ({
          quality: q.label || q.quality || q.html,
          url: q.url
        }));
        const def = parentMovie.qualities.find(q => q.default) || parentMovie.qualities[0];
        videoUrl = def?.url || parentMovie.qualities[0].url;
      } else if (parentMovie.hdVideoUrl) {
        videoUrl = parentMovie.hdVideoUrl;
      } else {
        const directStream = (typeof videoUrl === 'string' && (videoUrl.startsWith('http') || videoUrl.includes('.mp4') || videoUrl.includes('.mkv'))) ? videoUrl : (
          (parentMovie.videoUrl && (parentMovie.videoUrl.startsWith('http') || parentMovie.videoUrl.includes('.mp4') || parentMovie.videoUrl.includes('.mkv'))) ? parentMovie.videoUrl : null
        );
        if (directStream) {
          videoUrl = directStream;
          window._cwQualities = [
            { quality: "1080p HD", url: directStream, default: true },
            { quality: "720p HD", url: directStream },
            { quality: "480p SD", url: directStream }
          ];
        } else {
          window._cwQualities = null;
        }
      }
    }
  }
  renderPlayerDetailsPanel(parentMovie, epData);
  const posterEl = document.getElementById("playerShowPoster");
  const metaEl = document.getElementById("playerMeta");
  const overviewEl = document.getElementById("playerEpOverview");

  if (posterEl) {
    if (parentMovie && parentMovie.poster) {
      posterEl.src = parentMovie.poster;
      posterEl.classList.remove("hidden");
    } else {
      posterEl.classList.add("hidden");
    }
  }

  if (metaEl) {
    if (epData) {
      const dur = parentMovie ? parentMovie.duration : "";
      metaEl.textContent = `Season ${epData.season} · Episode ${epData.episode}${dur ? " · " + dur : ""}`;
    } else if (parentMovie) {
      metaEl.textContent = parentMovie.year ? String(parentMovie.year) : "";
    } else {
      metaEl.textContent = "";
    }
  }

  if (title) {
    title.textContent = displayTitle;
    title.classList.add("notranslate");
    title.setAttribute("translate", "no");
  }

  if (overviewEl) {
    const epObj = epData && parentMovie ? (() => {
      const seasonData = parentMovie.seasons?.find(s => s.season === epData.season);
      return seasonData?.episodes?.find(e => e.episode === epData.episode);
    })() : null;
    const overviewInfo = getLocalizedOverview(epObj).text ? getLocalizedOverview(epObj) : getLocalizedOverview(parentMovie);
    setOverviewElement(overviewEl, overviewInfo);
    if (overviewInfo.text) {
    } else {
      overviewEl.classList.add("hidden");
    }
  }

  // ── Wire Episodes button ──
  const epsBtn = document.getElementById("playerEpisodesBtn");
  
  const isTvShow = !!(parentId && parentMovie && parentMovie.type === "TV Show");
  
  if (epsBtn) {
    epsBtn.classList.toggle("hidden", !isTvShow);
    epsBtn.onclick = () => closeVideoPlayer();
  }

  // ── Wire Next Episode button ──
  const nextEpBtn = document.getElementById("playerNextEpBtn");
  
  if (nextEpBtn) {
    nextEpBtn.classList.toggle("hidden", !epData);
    // nextEpBtn onclick is usually bound elsewhere (e.g., renderPlayerDetailsPanel)
  }

  const videoUrlStr = String(videoUrl || "");
  const ytVideoId = extractYouTubeId(videoUrlStr);
  if (typeof cwResetCustomSubtitleControls === "function") cwResetCustomSubtitleControls();
  if (ytVideoId) {
    if (video) { video.classList.add("hidden"); video.pause(); video.src = ""; }
    if (iframe) {
      iframe.classList.remove("hidden");
      iframe.src = `https://www.youtube.com/embed/${ytVideoId}?autoplay=1&rel=0&modestbranding=1`;
    }
    if (controlsBar) controlsBar.classList.add("hidden");
    if (centerOverlay) centerOverlay.style.display = "none";
    const wmLogo = document.getElementById("playerWatermarkLogo");
    if (wmLogo) wmLogo.style.display = "none";
    if (modal) modal.classList.remove("hidden");
    const playerModal = document.getElementById("playerModal");
    if (playerModal) playerModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    const bttBtn = document.getElementById("backToTopBtn");
    if (bttBtn) bttBtn.style.display = "none";
    return;
  }

  // Unified Custom Player for all media (Anime, Movies, TV Series)
  if (video) { video.classList.add("hidden"); video.pause(); video.src = ""; }
  if (iframe) { iframe.classList.add("hidden"); iframe.src = ""; }
  if (controlsBar) controlsBar.classList.add("hidden");
  if (centerOverlay) centerOverlay.style.display = "none";
  const wmLogo = document.getElementById("playerWatermarkLogo");
  if (wmLogo) wmLogo.style.display = "none";
  initArtPlayerForAnime(videoUrl, parentMovie, parentMovie, epData);
  if (modal) modal.classList.remove("hidden");
  const playerModal = document.getElementById("playerModal");
  if (playerModal) playerModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  const bttBtn = document.getElementById("backToTopBtn");
  if (bttBtn) bttBtn.style.display = "none";
  return;
}

async function openVideoPlayer(movieId, startAtSec = 0, is4k = null) {
  await cwEnsurePlayerLibs();
  const targetId = (typeof movieId === 'object' && movieId !== null) ? (movieId.id || movieId.title) : movieId;
  const fourkCandidate = typeof find4kByIdOrTitle === 'function' ? find4kByIdOrTitle(targetId) : null;
  const isFrom4k = is4k === true || (
    is4k !== false && (
      state.activeView === '4k' ||
      state.currentDetailsFrom4k === true ||
      (typeof window !== 'undefined' && window.location.search.includes('section=4k'))
    )
  );

  let movie = isFrom4k
    ? (fourkCandidate || findMovieByIdOrTitle(targetId))
    : (findMovieByIdOrTitle(targetId) || fourkCandidate);

  if (!movie) return;
  if (movie._needsFullSeasons) {
    await cwEnsureFullCatalogFor(movie).catch(() => {});
  }

  movie = { ...movie };
  if (isFrom4k) {
    movie.from4kSection = true;
    movie.is4k = true;
    if (fourkCandidate) {
      if (fourkCandidate.backdrop) movie.backdrop = fourkCandidate.backdrop;
      if (fourkCandidate.poster) movie.poster = fourkCandidate.poster;
    }
  } else {
    movie.from4kSection = false;
    movie.is4k = false;
  }

  recordWatchEvent(movie.id);

  const savedCw = state.continueWatching && (state.continueWatching[movie.id] || state.continueWatching[String(movie.id)]);
  const resolvedStartSec = (startAtSec && startAtSec > 5)
    ? startAtSec
    : (savedCw && !savedCw.isIframe && savedCw.currentTime > 5 ? savedCw.currentTime : 0);
  window._cwPendingSeekSec = resolvedStartSec;

  // If title has seasons (Anime or TV Series), resume last-watched episode if saved, otherwise S1 E1
  if (movie.seasons && movie.seasons.length > 0) {
    const savedEp = savedCw && savedCw.epData;
    const targetSeason = (savedEp && savedEp.season != null
      ? movie.seasons.find(s => Number(s.season) === Number(savedEp.season))
      : null) || movie.seasons[0];
    const targetEpisode = (savedEp && savedEp.episode != null && targetSeason?.episodes
      ? targetSeason.episodes.find(e => Number(e.episode) === Number(savedEp.episode))
      : null) || targetSeason?.episodes?.[0];
    if (targetEpisode) {
      const mediaId = movie.id || movie.videoUrl || movie.cinesrcId || movie.title;
      const tmdbId = movie.videoUrl || movie.cinesrcId || movie.id;
      const absEp = targetEpisode.absoluteEpisode || '';
      const aniId = movie.anilistId || '';
      openVideoPlayerWithUrl(
        targetEpisode.fourkVideoUrl || targetEpisode.videoUrl || `tv_embed:${tmdbId}:${targetSeason.season}:${targetEpisode.episode}:${absEp}:${aniId}`,
        `${movie.title} - S${targetSeason.season} E${targetEpisode.episode}: ${targetEpisode.title || ''}`,
        mediaId,
        { ...targetEpisode, season: targetSeason.season }
      );
      return;
    }
  }

  // Single Movies / Standalone Titles
  const mediaId = movie.id || movie.videoUrl || movie.cinesrcId || movie.title;
  let targetUrl = movie.videoUrl || movie.id;

  if (isFrom4k) {
    targetUrl = movie.videoUrl;
    window._cwQualities = null;
  } else {
    // Normal movies view: standard multi-quality stream (480p, 720p, 1080p)
    if (movie.qualities && movie.qualities.length > 0) {
      window._cwQualities = movie.qualities.map(q => ({
        quality: q.label || q.quality || q.html,
        url: q.url
      }));
      const def = movie.qualities.find(q => q.default) || movie.qualities[0];
      if (def && def.url) targetUrl = def.url;
    } else {
      const directStream = (typeof targetUrl === 'string' && (targetUrl.startsWith('http') || targetUrl.includes('.mp4') || targetUrl.includes('.mkv'))) ? targetUrl : null;
      if (directStream) {
        targetUrl = directStream;
        window._cwQualities = [
          { quality: "1080p HD", url: directStream, default: true },
          { quality: "720p HD", url: directStream },
          { quality: "480p SD", url: directStream }
        ];
      } else {
        window._cwQualities = null;
      }
    }
  }

  openVideoPlayerWithUrl(targetUrl, movie.title, mediaId, movie);
}

window.openDetailsModal = openDetailsModal;
window.openVideoPlayer = openVideoPlayer;
window.openVideoPlayerWithUrl = openVideoPlayerWithUrl;
window.findMovieByIdOrTitle = findMovieByIdOrTitle;

/**
 * Loads a subtitle file into the video element.
 * Supports:
 *   - Windows local paths: "E:\Movies\subtitle.srt"
 *   - Regular URLs: "https://example.com/sub.vtt"
 *   - Relative paths: "subtitles/movie.srt"
 * Automatically converts SRT → VTT format.
 */
async function loadSubtitleTrack(video, subtitleUrl) {
  try {
    // Convert Windows local path (E:\...) to a file:/// URL
    let fetchUrl = subtitleUrl;
    const isWindowsPath = /^[A-Za-z]:[\\\/]/.test(subtitleUrl);
    if (isWindowsPath) {
      // Replace backslashes with forward slashes for the URL
      const normalized = subtitleUrl.replace(/\\/g, "/");
      fetchUrl = `file:///${normalized}`;
    }

    const response = await fetch(fetchUrl);
    if (!response.ok) throw new Error(`Failed to fetch subtitle: ${response.status}`);

    const text = await response.text();

    // Check if it's SRT (starts with a number) or already VTT
    const isSRT = /^\s*\d+\s*\n/m.test(text) && !text.startsWith("WEBVTT");
    const vttContent = isSRT ? convertSrtToVtt(text) : text;

    // Create a blob URL from the VTT content
    const blob = new Blob([vttContent], { type: "text/vtt" });
    const blobUrl = URL.createObjectURL(blob);

    const track = document.createElement("track");
    track.kind = "subtitles";
    track.label = "English";
    track.srclang = "en";
    track.src = blobUrl;
    track.default = true;
    video.appendChild(track);

    // Enable subtitles mode after the track loads
    track.addEventListener("load", () => {
      if (video.textTracks[0]) {
        video.textTracks[0].mode = "showing";
      }
      showToast("Subtitles loaded");
    });

  } catch (err) {
    console.warn("Subtitles could not be loaded:", err.message);
    showToast("Subtitles unavailable");
  }
}

/**
 * Converts SRT subtitle format to WebVTT format.
 */
function convertSrtToVtt(srt) {
  return (
    "WEBVTT\n\n" +
    srt
      .trim()
      // Normalize line endings
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      // Remove cue index numbers (lines that are just a number)
      .replace(/^\d+\s*\n/gm, "")
      // Convert SRT timestamps (00:00:00,000 --> 00:00:00,000)
      // to VTT timestamps (00:00:00.000 --> 00:00:00.000)
      .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2")
      // Ensure there's a blank line between cues
      .replace(/\n{3,}/g, "\n\n")
  );
}


function closeVideoPlayer() {
  const modal = document.getElementById("videoModal");
  const video = document.getElementById("videoElement");
  const iframe = document.getElementById("iframeElement");
  const movieId = state.currentPlayingMovie ? state.currentPlayingMovie.id : null;

  // Cancel any pending callbacks FIRST before touching src
  video.onloadedmetadata = null;
  video.oncanplay = null;

  if (window.artPlayerInstance) {
    try {
      window.artPlayerInstance.destroy();
    } catch (e) {}
    window.artPlayerInstance = null;
  }
  const syncAudio = document.getElementById("cwSyncAudio");
  if (syncAudio) {
    try {
      syncAudio.pause();
      syncAudio.removeAttribute("src");
      syncAudio.load();
    } catch (e) {}
    window._cwSyncAudio = null;
  }
  const artApp = document.getElementById("artplayerApp");
  if (artApp) {
    artApp.classList.add("hidden");
    artApp.innerHTML = "";
    const wmLogo = document.getElementById("playerWatermarkLogo");
    if (wmLogo) wmLogo.style.display = "";
  }

  const serverBar = document.getElementById("playerServerBar");
  if (serverBar) {
    serverBar.classList.add("hidden");
  }

  if (state.currentPlayingMovie && video.currentTime > 0 && !video.classList.contains("hidden")) {
    // Native <video> player — save real progress
    updateContinueWatching(
      state.currentPlayingMovie.id,
      video.currentTime,
      video.duration,
    );
  } else if (state.currentPlayingMovie && iframe && !iframe.classList.contains("hidden") && iframe.src) {
    // Iframe embed (CineSrc etc.) — we can't read playback time from the iframe,
    // so save with a placeholder so the title appears in Continue Watching.
    const cwId = state.currentPlayingMovie.id;
    if (cwId && cwId !== "_episode_" && state.user) {
      state.continueWatching[cwId] = {
        movieId: cwId,
        currentTime: 60,   // placeholder — "in progress"
        duration: 7200,    // placeholder 2h duration
        isIframe: true,
        timestamp: Date.now(),
      };
      if (state.currentPlayingMovie.epData) {
        state.continueWatching[cwId].epData = state.currentPlayingMovie.epData;
      }
      localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
      if (window.CW_API && state.user) {
        window.CW_API.syncData(state.favorites, state.continueWatching);
      }
      renderContinueWatchingShelf();
    }
  }

  video.pause();
  // Use load() to fully abort any in-progress network request (important for large local files)
  video.src = "";
  video.load();

  if (iframe) iframe.src = "";
  if (typeof cwResetCustomSubtitleControls === "function") cwResetCustomSubtitleControls();
  state.currentPlayingMovie = null;
  modal.classList.add("hidden");
  document.body.style.overflow = ""; // restore scroll
  // Restore back-to-top button
  const bttBtn = document.getElementById("backToTopBtn");
  if (bttBtn) bttBtn.style.display = "";

  // Re-open the details modal so the user returns to the movie/show info page
  if (movieId && movieId !== "_episode_") {
    openDetailsModal(movieId, state.currentDetailsFrom4k);
  }
}

function setupVideoControls(video) {
  const playPauseBtn = document.getElementById("playPauseBtn");
  const rewindBtn = document.getElementById("rewindBtn");
  const forwardBtn = document.getElementById("forwardBtn");
  const muteBtn = document.getElementById("muteBtn");
  const volumeBar = document.getElementById("volumeBar");
  const seekBar = document.getElementById("seekBar");
  const seekFill = document.getElementById("seekFill");
  const currentTimeText = document.getElementById("currentTimeText");
  const durationText = document.getElementById("durationText");
  const speedSelect = document.getElementById("speedSelect");
  const centerOverlay = document.getElementById("videoCenterOverlay");
  const centerPlayIcon = document.getElementById("centerPlayIcon");

  function togglePlay() {
    if (video.paused) {
      video.play();
      playPauseBtn.textContent = "⏸";
      showCenterAnimation("▶");
    } else {
      video.pause();
      playPauseBtn.textContent = "▶";
      showCenterAnimation("⏸");
    }
  }

  function showCenterAnimation(icon) {
    centerPlayIcon.textContent = icon;
    centerOverlay.classList.remove("hidden");
    setTimeout(() => centerOverlay.classList.add("hidden"), 600);
  }

  playPauseBtn.onclick = togglePlay;
  video.onclick = togglePlay;

  rewindBtn.onclick = () => {
    video.currentTime = Math.max(0, video.currentTime - 10);
  };
  forwardBtn.onclick = () => {
    video.currentTime = Math.min(video.duration, video.currentTime + 10);
  };

  muteBtn.onclick = () => {
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? "🔇" : "🔊";
  };

  volumeBar.oninput = (e) => {
    video.volume = e.target.value;
    video.muted = video.volume === 0;
    muteBtn.textContent = video.muted ? "🔇" : "🔊";
  };

  if (speedSelect) {
    speedSelect.onchange = (e) => {
      video.playbackRate = parseFloat(e.target.value);
    };
  }

  // Video time update listener
  let lastSave = 0;
  video.ontimeupdate = () => {
    if (!video.duration) return;

    const current = video.currentTime;
    const duration = video.duration;
    const pct = (current / duration) * 100;

    seekBar.value = pct;
    seekFill.style.width = `${pct}%`;

    currentTimeText.textContent = formatTime(current);
    durationText.textContent = formatTime(duration);

    // Periodically save progress to localStorage (every 3 seconds)
    const now = Date.now();
    if (now - lastSave > 3000 && state.currentPlayingMovie) {
      lastSave = now;
      updateContinueWatching(state.currentPlayingMovie.id, current, duration);
    }
  };

  // Scrubbing
  seekBar.oninput = (e) => {
    const pct = e.target.value;
    const newTime = (pct / 100) * video.duration;
    video.currentTime = newTime;
    seekFill.style.width = `${pct}%`;
  };
}

// Auth Modal 5-Movie Background Slideshow Controller
let cwAuthSlideshowTimer = null;
let cwAuthCurrentSlide = 0;

function applyAuthSlideState(index) {
  const container = document.getElementById("authFullscreenBgContainer");
  if (!container) return;
  const slides = container.querySelectorAll(".auth-fullscreen-bg");
  if (!slides.length) return;

  const targetIdx = ((index % slides.length) + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle("is-active", i === targetIdx);
  });
  cwAuthCurrentSlide = targetIdx;
}

function startAuthSlideshow() {
  const container = document.getElementById("authFullscreenBgContainer");
  if (!container) return;
  const slides = container.querySelectorAll(".auth-fullscreen-bg");
  if (slides.length <= 1) return;

  if (cwAuthSlideshowTimer) {
    clearInterval(cwAuthSlideshowTimer);
    cwAuthSlideshowTimer = null;
  }

  applyAuthSlideState(cwAuthCurrentSlide);

  const isMobileViewport = () => window.matchMedia && window.matchMedia("(max-width: 820px)").matches;
  const preloadSlides = () => {
    if (container._preloaded || isMobileViewport()) return;
    container._preloaded = true;
    slides.forEach(slide => {
      const match = slide.style.backgroundImage.match(/url\(['"]?(https?:\/\/[^'"]+)['"]?\)/);
      if (match && match[1]) {
        const img = new Image();
        img.src = match[1];
      }
    });
  };
  preloadSlides();

  cwAuthSlideshowTimer = setInterval(() => {
    const modal = document.getElementById("authOverlay") || document.getElementById("authModal");
    if (!modal || modal.classList.contains("hidden") || modal.style.display === "none") {
      stopAuthSlideshow();
      return;
    }
    if (isMobileViewport()) return;
    preloadSlides();
    applyAuthSlideState(cwAuthCurrentSlide + 1);
  }, 4500);
}

function stopAuthSlideshow() {
  if (cwAuthSlideshowTimer) {
    clearInterval(cwAuthSlideshowTimer);
    cwAuthSlideshowTimer = null;
  }
}

function openAuthModal() {
  document.documentElement.classList.add("auth-modal-open");
  document.body.classList.add("auth-modal-open");
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  if (typeof window.showAuth === 'function') {
    window.showAuth();
    startAuthSlideshow();
    return;
  }
  const modal = document.getElementById("authOverlay") || document.getElementById("authModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.style.display = "block";
  modal.style.opacity = "1";
  modal.style.visibility = "visible";
  modal.style.pointerEvents = "auto";

  // Reset forms and double-slider state
  const slider = document.getElementById("cwAuthSlider");
  if (slider) slider.dataset.mode = "login";
  const loginForm = document.getElementById("loginForm") || document.getElementById("formSignIn");
  const signupForm = document.getElementById("signupForm") || document.getElementById("formSignUp");
  if (loginForm) {
    if (typeof loginForm.reset === 'function') loginForm.reset();
    loginForm.classList.remove("hidden");
  }
  if (signupForm) {
    if (typeof signupForm.reset === 'function') signupForm.reset();
    signupForm.classList.remove("hidden");
  }
  ["resetPasswordForm", "changePasswordForm", "recoveryPasswordForm", "mfaVerifyForm"].forEach((id) => {
    const f = document.getElementById(id);
    if (f) f.classList.add("hidden");
  });

  const cfLogin = document.getElementById("cf-turnstile");
  if (cfLogin) cfLogin.classList.add("hidden");
  const cfSignup = document.getElementById("cf-turnstile-signup");
  if (cfSignup) cfSignup.classList.add("hidden");

  // Clear any leftover error alerts
  const loginAlert = document.getElementById("loginAlert");
  if (loginAlert) { loginAlert.classList.add("hidden"); loginAlert.textContent = ""; }
  const signupAlert = document.getElementById("signupAlert");
  if (signupAlert) { signupAlert.classList.add("hidden"); signupAlert.textContent = ""; }

  // Reset scroll position on auth panels
  document.querySelectorAll(".cw-au-panel").forEach((p) => { p.scrollTop = 0; });

  // Render Auth Turnstile widgets lazily when Auth Modal opens
  if (typeof window.turnstile !== "undefined" && typeof window.turnstile.render === "function") {
    document.querySelectorAll(".cw-auth-turnstile").forEach((box) => {
      if (!box.dataset.cwRendered) {
        try {
          window.turnstile.render(box, {
            sitekey: box.dataset.sitekey || "0x4AAAAAAEYq2FBWTuFz8998",
            theme: box.dataset.theme || "dark",
            size: box.dataset.size || "flexible"
          });
          box.dataset.cwRendered = "1";
        } catch (e) {}
      }
    });
  }

  // Start continuous 5-movie backdrop slideshow
  startAuthSlideshow();
}
window.openAuthModal = openAuthModal;

function checkAutoAuthPrompt() {
  // Auto-opening login on initial visit is disabled so users enter the site directly.
}
window.checkAutoAuthPrompt = checkAutoAuthPrompt;

function closeAuthModal() {
  stopAuthSlideshow();
  try {
    sessionStorage.setItem("cw_auth_dismissed", "1");
    localStorage.setItem("cw_auth_prompt_last_shown", Date.now().toString());
  } catch (e) {}

  document.documentElement.classList.remove("auth-modal-open");
  document.body.classList.remove("auth-modal-open");
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";

  if (typeof window.hideAuth === 'function') {
    window.hideAuth();
    return;
  }
  const modal = document.getElementById("authOverlay") || document.getElementById("authModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.style.opacity = "0";
  modal.style.visibility = "hidden";
  modal.style.pointerEvents = "none";
  modal.style.display = "none";
}
window.closeAuthModal = closeAuthModal;

window.handleSocialAuth = async function(provider, btnEl = null) {
  if (provider === 'guest') {
    closeAuthModal();
    if (typeof showToast === 'function') showToast("Browsing as Guest. You can sign in anytime!");
    return;
  }

  const activeAlert = (() => {
    const slider = document.getElementById("cwAuthSlider");
    if (slider && slider.dataset.mode === "register") {
      return document.getElementById("signupAlert");
    }
    const signupForm = document.getElementById("signupForm");
    if (signupForm && !signupForm.classList.contains("hidden") && !slider) {
      return document.getElementById("signupAlert");
    }
    return document.getElementById("loginAlert");
  })();

  if (activeAlert) {
    activeAlert.classList.add("hidden");
    activeAlert.textContent = "";
  }

  if (!window.CW_API || typeof window.CW_API.signInWithOAuth !== 'function') {
    const msg = provider.toUpperCase() + " sign-in is not configured yet. Please use email & password.";
    if (activeAlert) {
      activeAlert.textContent = msg;
      activeAlert.classList.remove("hidden");
    }
    if (typeof showToast === 'function') showToast(msg, "error");
    return;
  }

  const targetBtn = btnEl || (typeof event !== 'undefined' && event && event.currentTarget ? event.currentTarget : null);
  const originalHtml = targetBtn ? targetBtn.innerHTML : null;
  if (targetBtn) {
    if (targetBtn.dataset.loading === "1") return;
    targetBtn.dataset.loading = "1";
    targetBtn.disabled = true;
    targetBtn.style.opacity = "0.75";
    const span = targetBtn.querySelector("span");
    const providerLabels = { google: 'Google', apple: 'Apple', facebook: 'Facebook', discord: 'Discord', github: 'GitHub' };
    const providerLabel = providerLabels[provider] || (provider.charAt(0).toUpperCase() + provider.slice(1));
    if (span) span.textContent = `Connecting to ${providerLabel}...`;
  }

  const { error } = await window.CW_API.signInWithOAuth(provider);
  if (targetBtn) {
    targetBtn.dataset.loading = "0";
    targetBtn.disabled = false;
    targetBtn.style.opacity = "";
    if (originalHtml !== null) targetBtn.innerHTML = originalHtml;
  }
  if (error) {
    if (activeAlert) {
      activeAlert.textContent = error;
      activeAlert.classList.remove("hidden");
    }
    if (typeof showToast === 'function') showToast(error, "error");
  }
};

function openReportModal(defaultSubject = "") {
  const modal = document.getElementById("reportModal");
  if (!modal) return;
  const subjectInput = document.getElementById("reportSubject");
  if (subjectInput && defaultSubject) {
    subjectInput.value = defaultSubject;
  }
  modal.classList.remove("hidden");
}

function closeReportModal() {
  const modal = document.getElementById("reportModal");
  if (modal) modal.classList.add("hidden");
}

async function refreshMyTitleRequestsUI() {
  const wrap = document.getElementById("myTitleRequestsWrap");
  const listEl = document.getElementById("myTitleRequestsList");
  if (!wrap || !listEl || !window.CW_API || typeof window.CW_API.getMyTitleRequests !== "function") return;
  const rows = await window.CW_API.getMyTitleRequests();
  if (!rows.length) {
    wrap.classList.add("hidden");
    listEl.innerHTML = "";
    return;
  }
  wrap.classList.remove("hidden");
  listEl.innerHTML = rows.map((r) => {
    const safeTitle = String(r.title || "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
    const statusCls = r.status === "added" ? "added" : r.status === "rejected" ? "rejected" : "pending";
    const statusLabel = r.status === "added" ? "Added" : r.status === "rejected" ? "Declined" : "Pending";
    return `<div class="cw-my-req-row"><div class="cw-my-req-main"><span class="cw-my-req-title notranslate" translate="no">${safeTitle}</span><span class="cw-my-req-meta">${r.media_type || "Movie"}${r.release_year ? ` · ${r.release_year}` : ""}</span></div><span class="cw-my-req-status cw-my-req-status--${statusCls}">${statusLabel}</span></div>`;
  }).join("");
}

function openRequestTitleModal(prefillTitle = "") {
  if (!state.user) {
    if (typeof showToast === "function") showToast("Please sign in to request a missing title.");
    if (typeof openAuthModal === "function") openAuthModal();
    return;
  }
  const modal = document.getElementById("requestTitleModal");
  const alertEl = document.getElementById("requestTitleSuccessAlert");
  const titleInput = document.getElementById("requestTitleInput");
  if (alertEl) alertEl.style.display = "none";
  if (titleInput && prefillTitle) titleInput.value = prefillTitle;
  if (modal) {
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (titleInput) setTimeout(() => titleInput.focus(), 60);
    refreshMyTitleRequestsUI();
  }
}
window.openRequestTitleModal = openRequestTitleModal;

function closeRequestTitleModal() {
  const modal = document.getElementById("requestTitleModal");
  if (modal) {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }
}
window.closeRequestTitleModal = closeRequestTitleModal;

function openDownloadModal(movie) {
  if (!movie) return;
  const modal = document.getElementById("downloadModal");
  if (!modal) return;

  const headerTitle = document.getElementById("dlModalHeaderTitle");
  const subtitle = document.getElementById("dlModalSubtitle");
  const tvWrap = document.getElementById("dlTvEpisodeSelectorWrap");
  const seasonSelect = document.getElementById("dlSeasonSelect");
  const episodeSelect = document.getElementById("dlEpisodeSelect");
  const opt4kBtn = document.getElementById("dlOpt4kBtn");
  const opt1080Btn = document.getElementById("dlOpt1080Btn");
  const opt720Btn = document.getElementById("dlOpt720Btn");
  const optSubBtn = document.getElementById("dlOptSubBtn");

  if (headerTitle) {
    headerTitle.textContent = `Download "${movie.title}"`;
  }
  if (subtitle) {
    const isTv = !!(movie.type === "TV Show" && movie.seasons && movie.seasons.length > 0);
    subtitle.textContent = `${movie.year || ''} · ${isTv ? (movie.seasons.length + ' Seasons') : (movie.duration || 'Full HD Movie')}`;
  }

  // Check 4K Direct Availability
  const hasDirect4k = !!(movie.is4k && movie.videoUrl && (movie.videoUrl.startsWith('http') && movie.videoUrl.includes('.mp4')));
  if (opt4kBtn) {
    if (hasDirect4k) {
      opt4kBtn.classList.remove("hidden");
      opt4kBtn.href = movie.videoUrl;
      opt4kBtn.setAttribute("download", `${movie.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_4K.mp4`);
      opt4kBtn.onclick = null;
    } else {
      opt4kBtn.classList.add("hidden");
    }
  }

  function updateDownloadLinks(seasonNum, epNum) {
    const isTv = !!(movie.type === "TV Show" && movie.seasons && movie.seasons.length > 0);
    const tmdbId = movie.cinesrcId || movie.videoUrl || movie.id;

    if (isTv) {
      const sObj = movie.seasons.find(s => Number(s.season) === Number(seasonNum));
      const epObj = sObj?.episodes?.find(e => Number(e.episode) === Number(epNum));
      const epDirect4k = epObj?.fourkVideoUrl ||
        (epObj?.videoUrl && epObj.videoUrl.startsWith('http') && epObj.videoUrl.includes('.mp4') && (epObj.is4k || /4k|uhd|2160/i.test(epObj.videoUrl))
          ? epObj.videoUrl
          : null);

      if (opt4kBtn) {
        if (epDirect4k) {
          const sPad = String(seasonNum).padStart(2, '0');
          const ePad = String(epNum).padStart(2, '0');
          opt4kBtn.classList.remove("hidden");
          opt4kBtn.href = epDirect4k;
          opt4kBtn.setAttribute("download", `${movie.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_S${sPad}E${ePad}_4K.mp4`);
          opt4kBtn.onclick = null;
        } else {
          opt4kBtn.classList.add("hidden");
        }
      }

      if (opt1080Btn) {
        opt1080Btn.href = `https://dl.vidsrc.vip/tv/${tmdbId}/${seasonNum}/${epNum}`;
        opt1080Btn.onclick = (e) => {
          window.open(`https://dl.vidsrc.vip/tv/${tmdbId}/${seasonNum}/${epNum}`, '_blank');
          e.preventDefault();
        };
      }
      if (opt720Btn) {
        opt720Btn.href = `https://vidsrc.to/embed/tv/${tmdbId}/${seasonNum}/${epNum}`;
        opt720Btn.onclick = (e) => {
          window.open(`https://vidsrc.to/embed/tv/${tmdbId}/${seasonNum}/${epNum}`, '_blank');
          e.preventDefault();
        };
      }
      if (optSubBtn) {
        optSubBtn.href = `https://kurdsubtitle.net/?s=${encodeURIComponent(movie.title)}`;
      }
    } else {
      if (opt1080Btn) {
        opt1080Btn.href = hasDirect4k ? movie.videoUrl : `https://dl.vidsrc.vip/movie/${tmdbId}`;
        opt1080Btn.onclick = (e) => {
          if (hasDirect4k) return;
          window.open(`https://dl.vidsrc.vip/movie/${tmdbId}`, '_blank');
          e.preventDefault();
        };
      }
      if (opt720Btn) {
        opt720Btn.href = `https://vidsrc.to/embed/movie/${tmdbId}`;
        opt720Btn.onclick = (e) => {
          window.open(`https://vidsrc.to/embed/movie/${tmdbId}`, '_blank');
          e.preventDefault();
        };
      }
      if (optSubBtn) {
        optSubBtn.href = `https://kurdsubtitle.net/?s=${encodeURIComponent(movie.title)}`;
      }
    }
  }

  if (movie.type === "TV Show" && movie.seasons && movie.seasons.length > 0) {
    if (tvWrap) tvWrap.classList.remove("hidden");
    if (seasonSelect && episodeSelect) {
      seasonSelect.innerHTML = movie.seasons.map(s => `<option value="${s.season}">Season ${s.season}</option>`).join('');

      function populateEpisodes(sNum) {
        const season = movie.seasons.find(s => s.season === parseInt(sNum)) || movie.seasons[0];
        if (season && season.episodes) {
          episodeSelect.innerHTML = season.episodes.map(ep => `<option value="${ep.episode}">Episode ${ep.episode}: ${ep.title || ''}</option>`).join('');
        }
      }

      seasonSelect.onchange = () => {
        populateEpisodes(seasonSelect.value);
        updateDownloadLinks(seasonSelect.value, episodeSelect.value || 1);
      };

      episodeSelect.onchange = () => {
        updateDownloadLinks(seasonSelect.value, episodeSelect.value || 1);
      };

      populateEpisodes(movie.seasons[0].season);
      updateDownloadLinks(movie.seasons[0].season, movie.seasons[0].episodes[0]?.episode || 1);
    }
  } else {
    if (tvWrap) tvWrap.classList.add("hidden");
    updateDownloadLinks(1, 1);
  }

  modal.classList.remove("hidden");
}

function closeDownloadModal() {
  const modal = document.getElementById("downloadModal");
  if (modal) modal.classList.add("hidden");
}
window.openDownloadModal = openDownloadModal;
window.closeDownloadModal = closeDownloadModal;

// ==========================================
// VIP MEMBERSHIP & LOCAL WALLET CHECKOUT
// ==========================================

const VIP_WALLETS = {

  mastercard: {
    name: "Mastercard / Qi Card",
    number: "9101 1792 5305",
    copyValue: "910117925305",
    holder: "CineWatch VIP",
    note: "Transfer the plan amount via Qi Services (خدمات كي) or any authorized agent to this account.",
    color: "#f59e0b",
    logoSvg: '<svg viewBox="0 0 36 24" width="26" height="17" fill="none" style="display:block;"><circle cx="12" cy="12" r="11" fill="#EB001B"/><circle cx="24" cy="12" r="11" fill="#F79E1B"/><path d="M18 4.254a10.965 10.965 0 0 0-4.57 7.746A10.965 10.965 0 0 0 18 19.746 10.965 10.965 0 0 0 22.57 12 10.965 10.965 0 0 0 18 4.254z" fill="#FF5F00"/></svg>'
  },
  usdt: {
    name: "USDT / Crypto (TRC-20 & Binance)",
    number: "TFCWRviskL9EWhC17KxjzKWGf7KqLB8vm5",
    holder: "Network: TRON (TRC-20) / Binance",
    note: "Send the exact amount in USDT via TRON (TRC-20) network to this address.",
    color: "#10b981",
    logoSvg: '<svg viewBox="0 0 32 32" width="20" height="20" fill="none" style="display:block;"><circle cx="16" cy="16" r="16" fill="#26A17B"/><path d="M17.922 17.383c-.11.008-.68.04-1.637.04-.766 0-1.393-.031-1.57-.04v-2.316h3.207v2.316zm-3.207-3.15v-1.922h7.457v-3.084H9.828v3.084h7.457v1.922H8.383v3.424c1.826.69 4.887 1.15 8.527 1.15 3.652 0 6.703-.46 8.539-1.15v-3.424H14.715z" fill="#FFFFFF"/></svg>'
  },
  fastpay: {
    name: "FastPay",
    number: "0774 820 1148",
    copyValue: "07748201148",
    holder: "CineWatch VIP",
    note: "Transfer the plan amount via the FastPay app to this phone number.",
    color: "#e11d48",
    logoSvg: '<span class="wallet-tab-icon" style="background:#ffffff; padding:3px 8px; border-radius:6px; display:inline-flex; align-items:center; justify-content:center; height:24px;"><img src="fastpay-logo.png" alt="FastPay" style="height:16px; width:auto; max-width:65px; object-fit:contain; display:block;" /></span>'
  },
  zaincash: {
    name: "ZainCash",
    number: "0774 820 1148",
    copyValue: "07748201148",
    holder: "CineWatch VIP",
    note: "Transfer the plan amount via ZainCash wallet to this phone number.",
    color: "#007a78",
    logoSvg: '<svg viewBox="0 0 52 52" width="22" height="22" fill="none" style="display:block;"><circle cx="26" cy="26" r="26" fill="#007A78"/><g transform="translate(4.5, 3) scale(0.8)"><path d="m 47.863425,22.3321 c 0,-4.995 -3.8425,-8.775 -9.32625,-8.3538 -11.635,0.8925 -13.1375,14.1288 -5.56375,14.975 7.92,0.885 10.755,-7.49 10.9075,-7.9612 0.001,-0.01 0.007,0 0.007,0 0.0175,0.5675 0.43875,12.0912 -11.31125,12.0912 -6.1075,0 -9.24875,-4.99 -9.24875,-9.315 0,-6.4112 6.235,-12.7862 15.03375,-13.1262 4.9275,-0.1913 8.17375,0.9737 10.7175,3.5162 5.18375,5.1838 3.69125,14.9025 -0.50375,19.7025 -6.66,7.6175 -16.02,9.5538 -24.74125,5.6425 -8.72125,-3.91 -11.8475,-15.2325 -6.56125,-24.7062 1.94375,-3.485 9.00375,-11.2488 21.13625,-11.2488 15.40375,0 23.215,10.9188 21.80375,23.745 -1.08,9.8288 -7.05,16.9463 -9.8175,19.9538 -12.15875,13.215 -30.02625,15.8488 -41.2862499,8.9763 -6.19625,-3.7813 -9.79875005,-10.5713 -8.99875005,-18.2525 0.68625,5.5487 3.45250005,10.3487 8.05500005,13.4875 9.2024999,6.2762 24.5924999,7.1387 35.7149999,-5.0925 -11.1775,8.3487 -24.24,8.2237 -33.15875,2.4125 C 2.5366751,43.4471 0.28667505,32.8034 4.2941751,22.2759 c -2.01125,9.385 1.22,18.0862 8.3187499,22.62 11.06375,7.0675 27.18375,3.0037 37.34125,-8.3775 3.46125,-3.8788 5.44625,-9.11 5.3825,-13.885 -0.1075,-7.96 -5.655,-15.1063 -16.855,-15.1063 -11.49625,0 -19.39375,8.8863 -19.39375,16.2838 0,8.2112 5.635,12.8962 12.98625,12.8962 7.2675,0 15.78875,-4.5862 15.78875,-14.3762" fill="#FFFFFF"/></g></svg>'
  },
  fib: {
    name: "First Iraqi Bank (FIB)",
    number: "0774 820 1148",
    copyValue: "07748201148",
    holder: "CineWatch VIP (FIB Direct Transfer)",
    note: "Transfer the plan amount via First Iraqi Bank (FIB) app to this registered phone number.",
    color: "#4fb498",
    logoSvg: '<svg viewBox="0 0 32 32" width="22" height="22" fill="none" style="display:block;"><circle cx="16" cy="16" r="16" fill="#0F172A"/><g transform="translate(4, 3) scale(0.68)"><path d="M25.2993 18.1182L19.9895 14.0447L7.87014 4.80315H16.1996C19.1788 4.80315 21.5973 7.22837 21.5973 10.2008C21.5973 11.0182 21.4149 11.7883 21.0906 12.4841L24.948 15.443C25.8667 13.9096 26.4004 12.1193 26.4004 10.2008C26.4004 4.56671 21.8337 0 16.1996 0H0V4.74911L14.0446 15.5309L14.1392 15.5984L21.5027 21.246C21.6108 21.3136 21.7121 21.3811 21.8135 21.4554L21.9148 21.5297C23.2456 22.5633 24.0833 24.2184 24.0023 26.0559C23.8671 28.9473 21.4216 31.1968 18.5303 31.1968H4.8099V20.3948H16.2132H17.0373L10.7818 15.5984H0.0135036V36H18.6114C24.2454 36 28.8122 31.4333 28.8122 25.7992C28.8122 22.7322 27.4611 19.9827 25.3196 18.1115" fill="#4FB498"/></g></svg>'
  },
  westernunion: {
    name: "Western Union (Bank Deposit)",
    number: "IQ65 FIQB 0031 5606 8010 001",
    copyValue: "IQ65FIQB003156068010001",
    holder: "RAND BAHJAT ALI ALI — First Iraqi Bank (FIB)",
    note: "At your local WU agent, select 'Send to Bank Account'. Enter recipient name: RAND BAHJAT ALI ALI, Country: Iraq, Bank: First Iraqi Bank (FIB), IBAN below. Transfer takes 1–3 business days.",
    color: "#FFD700",
    logoSvg: '<svg viewBox="0 0 48 24" width="36" height="18" fill="none" style="display:block;"><rect width="48" height="24" rx="4" fill="#FFD700"/><text x="24" y="16" font-size="8" font-weight="bold" fill="#000" text-anchor="middle" font-family="Arial,sans-serif">WU</text></svg>'
  }
};

const VIP_TIER_CONFIG = {
  free: {
    name: "Basic",
    monthly: { price: "0", iqd: "", period: "/ forever", btnText: "Current Plan" },
    quarterly: { price: "0", iqd: "", period: "/ forever", btnText: "Current Plan" },
    yearly: { price: "0", iqd: "", period: "/ forever", btnText: "Current Plan" }
  },
  bronze: {
    name: "Advanced",
    monthly: { price: "3.99", originalPrice: "7.99", iqd: "", period: "/ mo", btnText: "Upgrade to Advanced" },
    quarterly: { price: "8.99", originalPrice: "17.99", iqd: "", period: "/ 3 mo", btnText: "Upgrade to Advanced" },
    yearly: { price: "49.99", originalPrice: "99.99", iqd: "", period: "/ year", btnText: "Upgrade to Advanced" }
  },
  gold: {
    name: "Pro",
    monthly: { price: "7.49", originalPrice: "14.99", iqd: "", period: "/ mo", btnText: "Upgrade to Pro" },
    quarterly: { price: "24.99", originalPrice: "49.99", iqd: "", period: "/ 3 mo", btnText: "Upgrade to Pro" },
    yearly: { price: "74.99", originalPrice: "149.99", iqd: "", period: "/ year", btnText: "Upgrade to Pro" }
  },
  diamond: {
    name: "Ultimate",
    yearlyName: "Ultimate 1-Year Pass",
    monthly: { price: "9.99", originalPrice: "19.99", iqd: "", period: "/ mo", btnText: "Upgrade to Ultimate" },
    quarterly: { price: "49.99", originalPrice: "99.99", iqd: "", period: "/ 3 mo", btnText: "Upgrade to Ultimate" },
    yearly: { price: "99.99", originalPrice: "199.99", iqd: "", period: "/ year", btnText: "Upgrade to Ultimate" }
  }
};

let currentVipBillingCycle = "monthly";

let selectedVipTierData = {
  tier: "diamond",
  name: "Ultimate (Monthly)",
  price: "9.99",
  iqd: ""
};

let currentVipWalletKey = "mastercard";

function setVipBillingCycle(cycle) {
  currentVipBillingCycle = cycle;
  const switchEl = document.getElementById("vipBillingSwitch");
  const monthlyBtn = document.getElementById("billingBtnMonthly");
  const quarterlyBtn = document.getElementById("billingBtnQuarterly");
  const yearlyBtn = document.getElementById("billingBtnYearly");

  if (switchEl) switchEl.setAttribute("data-active", cycle);
  if (monthlyBtn) {
    monthlyBtn.classList.toggle("active", cycle === "monthly");
    monthlyBtn.setAttribute("aria-checked", cycle === "monthly");
  }
  if (quarterlyBtn) {
    quarterlyBtn.classList.toggle("active", cycle === "quarterly");
    quarterlyBtn.setAttribute("aria-checked", cycle === "quarterly");
  }
  if (yearlyBtn) {
    yearlyBtn.classList.toggle("active", cycle === "yearly");
    yearlyBtn.setAttribute("aria-checked", cycle === "yearly");
  }

  const cycleLabel = cycle === "yearly" ? "Annual" : cycle === "quarterly" ? "3 Months" : "Monthly";

  // Update Bronze / Advanced
  const bronzeData = VIP_TIER_CONFIG.bronze[cycle] || VIP_TIER_CONFIG.bronze.monthly;
  const amtBronze = document.getElementById("vipAmountBronze");
  const oldBronze = document.getElementById("vipOldBronze");
  const periodBronze = document.getElementById("vipPeriodBronze");
  const localBronze = document.getElementById("vipLocalBronze");
  const btnBronze = document.getElementById("vipBtnBronze");
  if (amtBronze) amtBronze.textContent = bronzeData.price;
  if (oldBronze && bronzeData.originalPrice) oldBronze.textContent = bronzeData.originalPrice;
  if (periodBronze) periodBronze.textContent = bronzeData.period;
  if (localBronze) localBronze.textContent = "";
  if (btnBronze) {
    btnBronze.textContent = bronzeData.btnText;
    btnBronze.dataset.price = bronzeData.price;
    btnBronze.dataset.iqd = "";
    btnBronze.dataset.name = `Advanced (${cycleLabel})`;
  }

  // Update Gold / Pro
  const goldData = VIP_TIER_CONFIG.gold[cycle] || VIP_TIER_CONFIG.gold.monthly;
  const amtGold = document.getElementById("vipAmountGold");
  const oldGold = document.getElementById("vipOldGold");
  const periodGold = document.getElementById("vipPeriodGold");
  const localGold = document.getElementById("vipLocalGold");
  const btnGold = document.getElementById("vipBtnGold");
  if (amtGold) amtGold.textContent = goldData.price;
  if (oldGold && goldData.originalPrice) oldGold.textContent = goldData.originalPrice;
  if (periodGold) periodGold.textContent = goldData.period;
  if (localGold) localGold.textContent = "";
  if (btnGold) {
    btnGold.textContent = goldData.btnText;
    btnGold.dataset.price = goldData.price;
    btnGold.dataset.iqd = "";
    btnGold.dataset.name = `Pro (${cycleLabel})`;
  }

  // Update Diamond / Ultimate
  const diamondData = VIP_TIER_CONFIG.diamond[cycle] || VIP_TIER_CONFIG.diamond.monthly;
  const amtDiamond = document.getElementById("vipAmountDiamond");
  const oldDiamond = document.getElementById("vipOldDiamond");
  const periodDiamond = document.getElementById("vipPeriodDiamond");
  const localDiamond = document.getElementById("vipLocalDiamond");
  const btnDiamond = document.getElementById("vipBtnDiamond");
  const diamondTitle = document.getElementById("diamondTitle");
  const diamondTag = document.getElementById("diamondTag");
  const diamondBadge = document.getElementById("diamondBadge");

  if (amtDiamond) amtDiamond.textContent = diamondData.price;
  if (oldDiamond && diamondData.originalPrice) oldDiamond.textContent = diamondData.originalPrice;
  if (periodDiamond) periodDiamond.textContent = diamondData.period;
  if (localDiamond) localDiamond.textContent = "";
  if (diamondTitle) {
    diamondTitle.textContent = cycle === "yearly" ? "Ultimate 1-Year Pass" : "Ultimate";
  }
  if (diamondTag) {
    diamondTag.textContent = cycle === "yearly" ? "BEST VALUE • 1-YEAR PASS" : cycle === "quarterly" ? "POPULAR • 3 MONTHS" : "ULTIMATE VIP";
  }
  if (diamondBadge) {
    diamondBadge.textContent = cycle === "yearly" ? "1-Year Pass" : cycle === "quarterly" ? "3-Month Pass" : "Ultimate";
  }
  if (btnDiamond) {
    btnDiamond.textContent = diamondData.btnText;
    btnDiamond.dataset.price = diamondData.price;
    btnDiamond.dataset.iqd = "";
    btnDiamond.dataset.name = cycle === "yearly" ? "Ultimate 1-Year Pass" : `Ultimate (${cycleLabel})`;
  }
}
window.setVipBillingCycle = setVipBillingCycle;

function initVipCardLightEffects() {
  const cards = document.querySelectorAll(".vip-plan-card");
  cards.forEach(card => {
    if (card._lightEffectAttached) return;
    card._lightEffectAttached = true;

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.removeProperty("--mouse-x");
      card.style.removeProperty("--mouse-y");
    });
  });
}

function openVipModal() {
  const modal = document.getElementById("vipModal");
  if (!modal) return;

  const stepPlans = document.getElementById("vipStepPlans");
  const stepCheckout = document.getElementById("vipStepCheckout");
  if (stepPlans) stepPlans.classList.remove("hidden");
  if (stepCheckout) stepCheckout.classList.add("hidden");

  initVipCardLightEffects();

  modal.classList.remove("hidden");
  void modal.offsetWidth; // force reflow
  modal.classList.add("open");

  document.body.style.overflow = "hidden";
}
window.openVipModal = openVipModal;

function closeVipModal() {
  const modal = document.getElementById("vipModal");
  if (modal) {
    modal.classList.remove("open");
    setTimeout(() => {
      modal.classList.add("hidden");
    }, 250);
  }
  document.body.style.overflow = "";
}
window.closeVipModal = closeVipModal;

function selectVipTier(tierData) {
  if (!state.user) {
    if (typeof showToast === 'function') {
      showToast("A free account is required to activate and manage your VIP membership.", "error");
    }
    if (typeof openAuthModal === 'function') {
      openAuthModal();
    }
    return;
  }

  selectedVipTierData = tierData;
  const stepPlans = document.getElementById("vipStepPlans");
  const stepCheckout = document.getElementById("vipStepCheckout");
  if (stepPlans) stepPlans.classList.add("hidden");
  if (stepCheckout) stepCheckout.classList.remove("hidden");

  const nameEl = document.getElementById("checkoutPlanName");
  const usdEl = document.getElementById("checkoutPlanUsd");
  const iqdEl = document.getElementById("checkoutPlanIqd");
  if (nameEl) nameEl.textContent = tierData.name;
  if (usdEl) usdEl.textContent = "$" + tierData.price;
  const dueAmountEl = document.getElementById("checkoutDueAmount");
  if (dueAmountEl) dueAmountEl.textContent = tierData.price;
  if (iqdEl) iqdEl.textContent = tierData.iqd;

  const username = state.user?.name || state.user?.email || "Guest User";

  // In-App Confirm Payment Button
  const submitBtn = document.getElementById("vipSubmitPaymentBtn") || document.getElementById("vipWhatsappBtn");
  if (submitBtn) {
    submitBtn.onclick = () => {
      // Prompt user for OneSignal Push Notification on VIP order submission
      try {
        if (window.OneSignalDeferred) {
          window.OneSignalDeferred.push(async function(OneSignal) {
            try {
              if (OneSignal.Notifications && typeof OneSignal.Notifications.requestPermission === 'function') {
                await OneSignal.Notifications.requestPermission();
              } else if (OneSignal.Slidedown && typeof OneSignal.Slidedown.promptPush === 'function') {
                await OneSignal.Slidedown.promptPush();
              }
              const pushId = OneSignal.User && OneSignal.User.PushSubscription ? OneSignal.User.PushSubscription.id : null;
              if (pushId) localStorage.setItem('cw_onesignal_push_id', pushId);
            } catch(e) {}
          });
        }
      } catch(e) {}
      const refInput = document.getElementById("vipRefInput");
      const refPrefixEl = document.getElementById("vipRefPrefix");
      const refPrefix = refPrefixEl ? (refPrefixEl.value || "+964") : "+964";
      const refVal = refInput ? refInput.value.trim() : "";

      // Determine full international phone from sender phone/ref
      let senderPhone = "";
      let cleanedPhone = refVal.replace(/[^\d+]/g, "");
      if (cleanedPhone.length >= 5) {
        if (cleanedPhone.startsWith("+")) {
          senderPhone = cleanedPhone;
        } else {
          if (cleanedPhone.startsWith("0")) cleanedPhone = cleanedPhone.substring(1);
          senderPhone = refPrefix + cleanedPhone;
        }
      } else {
        senderPhone = refVal;
      }

      if (!refVal) {
        if (typeof showToast === 'function') {
          showToast("Please enter your sender phone number or reference ID");
        } else {
          alert("Please enter your sender phone number or reference ID");
        }
        if (refInput) refInput.focus();
        return;
      }

      // Show processing spinner
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<ion-spinner name="crescent"></ion-spinner> Verifying Payment...';

      // Save order record locally with rich device and time tracking
      function getDeviceType() {
        const ua = navigator.userAgent;
        if (/iPhone/i.test(ua)) return "iPhone (Mobile)";
        if (/iPad/i.test(ua)) return "iPad (Tablet)";
        if (/Android/i.test(ua)) return "Android (Mobile)";
        if (/Mac/i.test(ua)) return "Mac (Desktop)";
        if (/Windows/i.test(ua)) return "Windows (PC)";
        return "Desktop / Web Browser";
      }

      const orderId = "CW-" + Math.floor(100000 + Math.random() * 900000);
      localStorage.setItem('cw_pending_order_id', orderId);
      localStorage.setItem('cw_pending_order_ref', senderPhone || refVal);
      localStorage.setItem('cw_pending_vip_tx', JSON.stringify({ txId: senderPhone || refVal, orderId, plan: tierData.name }));
      
      // Start auto polling for admin approval
      if (window._cwVipPollTimer) clearInterval(window._cwVipPollTimer);
      window._cwVipPollTimer = setInterval(async () => {
        await checkPendingVipStatus();
      }, 3000);
      const now = new Date();
      const timeStr = now.toLocaleDateString('en-GB') + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const orderData = {
        id: orderId,
        username: username,
        userEmail: state.user?.email || "Guest",
        plan: tierData.name,
        price: "$" + tierData.price + (tierData.iqd ? " (" + tierData.iqd + ")" : ""),
        wallet: VIP_WALLETS[currentVipWalletKey]?.name || currentVipWalletKey,
        reference: refVal,
        device: getDeviceType(),
        status: "Pending",
        createdAt: timeStr,
        pushId: localStorage.getItem('cw_onesignal_push_id') || ''
      };

      try {
        let orders = JSON.parse(localStorage.getItem('cinewatch_vip_orders') || '[]');
        orders.unshift(orderData);
        localStorage.setItem('cinewatch_vip_orders', JSON.stringify(orders));
      } catch(e) {}

      // Insert to Supabase if available
      let sbClient = window.CW_API && window.CW_API.supabase;
      if (sbClient) {
        sbClient.from('vip_orders').insert([{
          order_id: orderId,
          username: username,
          plan: tierData.name,
          price: "$" + tierData.price,
          wallet: orderData.wallet,
          reference: senderPhone || refVal,
          status: 'pending'
        }]).then(({ error }) => {
          if (error) console.error("Supabase insert error:", error);
        });

        // Listen for realtime approval
        const channel = sbClient
          .channel('vip_orders_changes')
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'vip_orders', filter: `order_id=eq.${orderId}` },
            (payload) => {
              if (payload.new && payload.new.status === 'approved') {
                if (!state.user) {
                  state.user = { name: username, email: "", isVip: true, vipTier: tierData.name };
                } else {
                  state.user.isVip = true;
                  state.user.vipTier = tierData.name;
                }
                if (typeof saveUser === 'function') saveUser(state.user);
                if (typeof updateAdsVisibility === 'function') updateAdsVisibility();
    if (typeof renderVipBadges === 'function') renderVipBadges();

                if (typeof showToast === 'function') {
                  showToast("🎉 VIP Request Approved! Your VIP is now active.", "success");
                } else {
                  alert("🎉 VIP Request Approved! Your VIP is now active.");
                }
                
                sessionStorage.setItem('cw_vip_just_approved', 'true');
                setTimeout(() => window.location.reload(), 1000);
                sbClient.removeChannel(channel);
              }
            }
          )
          .subscribe();
      }

      // Send Telegram notification to admin
      try {
        const TELEGRAM_BOT_TOKEN = atob('ODk4MzczMTU5NzpBQUZTcC1leDJCWXJXN2dSb2tmRk9nR3hWUFlLSlhkNHliOA==');
        const TELEGRAM_CHAT_ID = '5719338067';
        const msg =
          `🎬 *New CineWatch VIP Order!*\n\n` +
          `🆔 Order: \`` + `${orderData.id}\`` + `\n` +
          `👤 User: ${orderData.username} (${orderData.userEmail})\n` +
          `📦 Plan: ${orderData.plan} — ${orderData.price}\n` +
          `💳 Payment: ${orderData.wallet}\n` +
          `📞 Sender Phone / Ref: ${refVal}\n` +
          (senderPhone && senderPhone !== refVal ? `📱 International Phone: ${senderPhone}\n` : '') +
          `📱 Device: ${orderData.device}\n` +
          `🕒 Time: ${orderData.createdAt}\n\n` +
          `*Click below to Approve or Deny (automatic SMS notify will be sent):*`;
        fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: msg,
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [[
                { text: "✅ Approve", url: `${window.location.origin}/admin.html?order=${orderId}&action=approved&phone=${encodeURIComponent(senderPhone || refVal)}&pushId=${encodeURIComponent(localStorage.getItem('cw_onesignal_push_id') || '')}` },
                { text: "❌ Deny", url: `${window.location.origin}/admin.html?order=${orderId}&action=denied&phone=${encodeURIComponent(senderPhone || refVal)}&pushId=${encodeURIComponent(localStorage.getItem('cw_onesignal_push_id') || '')}` }
              ]]
            }
          })
        }).catch(() => {});
      } catch(e) {}

      // Keep user in pending state
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<ion-icon name="checkmark-circle-outline" style="font-size: 1.3rem;"></ion-icon> Confirm Payment';
        
        if (typeof showToast === 'function') {
          showToast("✅ Payment submitted! Your transaction is being verified. Please leave this page open.");
        } else {
          alert("✅ Payment submitted! Your transaction is being verified. Please leave this page open.");
        }

        if (typeof closeVipModal === 'function') closeVipModal();
        if (refInput) refInput.value = '';
      }, 1600);
    };
  }

  // Pre-fill username field in checkout
  const usernameField = document.getElementById("checkoutUsername");
  if (usernameField) {
    usernameField.value = username;
  }

  renderVipWalletDetails(currentVipWalletKey);
}

function renderVipWalletDetails(walletKey) {
  currentVipWalletKey = walletKey;
  const container = document.getElementById("walletDetailsBox");
  if (!container) return;

  const w = VIP_WALLETS[walletKey] || VIP_WALLETS.fastpay;
  if (!w) return;

  // Update tabs active state
  document.querySelectorAll(".checkout-method-card").forEach(tab => {
    if(tab.dataset.wallet === walletKey) {
      tab.classList.add("active");
      const radio = tab.querySelector('input[type="radio"]');
      if(radio) radio.checked = true;
    } else {
      tab.classList.remove("active");
    }
  });

  // Dynamic reference label, placeholder, and +964 prefix badge
  const refLabel = document.getElementById("vipRefLabel");
  const refInput = document.getElementById("vipRefInput");
  const refPrefix = document.getElementById("vipRefPrefix");

  if (refLabel && refInput) {
    if (walletKey === 'usdt') {
      refLabel.textContent = "Transaction Hash (TXID) / Sender Address";
      refInput.placeholder = "e.g. 0x123...abc or TR7...";
      if (refPrefix) refPrefix.style.display = 'none';
    } else if (walletKey === 'westernunion') {
      refLabel.textContent = "Western Union MTCN Tracking Number";
      refInput.placeholder = "10-digit MTCN number (e.g. 1234567890)";
      if (refPrefix) refPrefix.style.display = 'none';
    } else if (walletKey === 'mastercard') {
      refLabel.textContent = "Sender Phone Number / Qi Transfer Reference #";
      refInput.placeholder = "77X XXX XXXX or Qi Ref #";
      if (refPrefix) {
        refPrefix.style.display = "inline-flex";
        if (refPrefix.tagName !== "SELECT") refPrefix.textContent = "+964";
      }
    } else {
      refLabel.textContent = `Sender Phone Number / ${w.name} Reference #`;
      refInput.placeholder = "77X XXX XXXX or Transaction ID";
      if (refPrefix) {
        refPrefix.style.display = "inline-flex";
        if (refPrefix.tagName !== "SELECT") refPrefix.textContent = "+964";
      }
    }
  }

  container.style.display = 'block';
  container.innerHTML = `
    <div class="instruction-header">Send Payment To (${w.name}):</div>
    <div class="instruction-number-wrap">
      <span class="instruction-val" id="vipWalletVal">${w.number}</span>
      <button class="instruction-copy-btn" id="vipCopyWalletBtn" type="button">Copy</button>
    </div>
    ${walletKey === 'westernunion' ? `
    <div class="instruction-header" style="margin-top:10px;">Account Name:</div>
    <div class="instruction-number-wrap">
      <span class="instruction-val" id="vipWalletHolder" style="font-size:0.85rem; letter-spacing:0.5px;">RAND BAHJAT ALI ALI</span>
      <button class="instruction-copy-btn" id="vipCopyHolderBtn" type="button">Copy</button>
    </div>
    ` : `<div class="instruction-holder">Account Name: ${w.holder}</div>`}
    ${w.note ? `<div class="instruction-note"><ion-icon name="information-circle-outline" style="font-size:1.2rem; flex-shrink:0;"></ion-icon> ${w.note}</div>` : ''}
  `;

  const copyBtn = document.getElementById("vipCopyWalletBtn");
  if (copyBtn) {
    copyBtn.onclick = () => {
      const copyVal = w.copyValue || w.number;
      navigator.clipboard.writeText(copyVal).then(() => {
        copyBtn.innerText = "Copied!";
        copyBtn.style.background = "#22c55e";
        setTimeout(() => {
          copyBtn.innerText = "Copy";
          copyBtn.style.background = "";
        }, 2000);
        showToast("Wallet number copied!");
      }).catch(() => {
        showToast("Copied: " + copyVal);
      });
    };
  }

  // Copy button for account holder name (Western Union)
  const copyHolderBtn = document.getElementById("vipCopyHolderBtn");
  if (copyHolderBtn) {
    copyHolderBtn.onclick = () => {
      navigator.clipboard.writeText("RAND BAHJAT ALI ALI").then(() => {
        copyHolderBtn.innerText = "Copied!";
        copyHolderBtn.style.background = "#22c55e";
        setTimeout(() => {
          copyHolderBtn.innerText = "Copy";
          copyHolderBtn.style.background = "";
        }, 2000);
        showToast("Account name copied!");
      }).catch(() => {
        showToast("Copied: RAND BAHJAT ALI ALI");
      });
    };
  }
}

function setupVipEventListeners() {
  const methodCards = document.querySelectorAll(".checkout-method-card");
  methodCards.forEach(card => {
    card.addEventListener("click", () => {
       renderVipWalletDetails(card.dataset.wallet);
    });
  });

  const navVipBtn = document.getElementById("navVipBtn");
  if (navVipBtn) navVipBtn.onclick = (e) => {
    e.preventDefault();
    if (isUserVip()) {
      switchView("4k");
    } else {
      openVipModal();
    }
  };

  const browseFourKBtn = document.getElementById("browseCard4k") || document.getElementById("browseCardVip");
  if (browseFourKBtn) browseFourKBtn.onclick = (e) => {
    e.preventDefault();
    if (typeof closeBrowseDropdown === "function") closeBrowseDropdown();
    switchView("4k");
  };

  const closeBtn = document.getElementById("closeVipModalBtn");
  if (closeBtn) closeBtn.onclick = () => closeVipModal();

  const modal = document.getElementById("vipModal");
  if (modal) {
    modal.onclick = (e) => {
      if (e.target.id === "vipModal") closeVipModal();
    };
  }

  // Month / Year toggle buttons
  const monthlyBtn = document.getElementById("billingBtnMonthly");
  const quarterlyBtn = document.getElementById("billingBtnQuarterly");
  const yearlyBtn = document.getElementById("billingBtnYearly");
  if (monthlyBtn) {
    monthlyBtn.onclick = () => setVipBillingCycle("monthly");
  }
  if (quarterlyBtn) {
    quarterlyBtn.onclick = () => setVipBillingCycle("quarterly");
  }
  if (yearlyBtn) {
    yearlyBtn.onclick = () => setVipBillingCycle("yearly");
  }

  // Init spotlight light effects
  initVipCardLightEffects();

  const backBtn = document.getElementById("vipBackToPlansBtn");
  if (backBtn) {
    backBtn.onclick = () => {
      const stepPlans = document.getElementById("vipStepPlans");
      const stepCheckout = document.getElementById("vipStepCheckout");
      if (stepPlans) stepPlans.classList.remove("hidden");
      if (stepCheckout) stepCheckout.classList.add("hidden");
    };
  }

  document.querySelectorAll(".select-plan-btn").forEach(btn => {
    btn.onclick = () => {
      selectVipTier({
        tier: btn.dataset.tier,
        name: btn.dataset.name,
        price: btn.dataset.price,
        iqd: btn.dataset.iqd
      });
    };
  });

  const walletTabs = document.getElementById("vipWalletTabs");
  if (walletTabs) {
    walletTabs.querySelectorAll(".wallet-tab").forEach(tab => {
      tab.onclick = () => {
        renderVipWalletDetails(tab.dataset.wallet);
      };
    });
  }

  const submitTxBtn = document.getElementById("vipSubmitTxBtn");
  const txInput = document.getElementById("vipTxIdInput");
  const statusEl = document.getElementById("vipSubmitStatus");
  if (submitTxBtn && txInput) {
    submitTxBtn.onclick = () => {
      const val = txInput.value.trim();
      if (!val) {
        showToast("Please enter your Transaction ID or sender phone number", "error");
        txInput.focus();
        return;
      }

      const txIdVal = txInput.value.trim();
      const cryptoSmsInput = document.getElementById("vipSmsPhoneInput");
      const cryptoSmsPrefixEl = document.getElementById("vipSmsPrefix");
      const cryptoPrefix = cryptoSmsPrefixEl ? (cryptoSmsPrefixEl.value || "+964") : "+964";
      const rawCryptoSmsVal = cryptoSmsInput ? cryptoSmsInput.value.trim() : "";
      let fullCryptoPhone = "";
      if (rawCryptoSmsVal) {
        let cleaned = rawCryptoSmsVal.replace(/[^\d+]/g, '');
        if (cleaned.startsWith("+")) {
          fullCryptoPhone = cleaned;
        } else {
          if (cleaned.startsWith("0")) cleaned = cleaned.substring(1);
          fullCryptoPhone = cryptoPrefix + cleaned;
        }
      }
      const cryptoSmsVal = fullCryptoPhone;
      const orderId = "CW-" + Math.floor(100000 + Math.random() * 900000);
      const pendingTx = {
        txId: txIdVal,
        plan: selectedVipTierData,
        wallet: currentVipWalletKey,
        submittedAt: new Date().toISOString(),
        username: state.user?.name || "Guest"
      };
      
      localStorage.setItem("cw_pending_vip_tx", JSON.stringify(pendingTx));

      let sbClient = window.CW_API && window.CW_API.supabase;
      if (sbClient) {
        sbClient.from('vip_orders').insert([{
          order_id: orderId,
          username: pendingTx.username,
          plan: selectedVipTierData?.name || "Crypto Plan",
          price: selectedVipTierData?.price ? "$" + selectedVipTierData.price : "Crypto",
          wallet: currentVipWalletKey,
          reference: txIdVal,
          status: 'pending'
        }]).then(({ error }) => {
          if (error) console.error("Supabase insert error (Crypto):", error);
        });

        // Listen for realtime approval
        const channel = sbClient
          .channel('crypto_orders_changes')
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'vip_orders', filter: `order_id=eq.${orderId}` },
            (payload) => {
              if (payload.new && payload.new.status === 'approved') {
                if (!state.user) {
                  state.user = { name: pendingTx.username, email: "", isVip: true, vipTier: selectedVipTierData?.name || "Gold" };
                } else {
                  state.user.isVip = true;
                  state.user.vipTier = selectedVipTierData?.name || "Gold";
                }
                if (typeof saveUser === 'function') saveUser(state.user);
                if (typeof updateAdsVisibility === 'function') updateAdsVisibility();
    if (typeof renderVipBadges === 'function') renderVipBadges();

                if (typeof showToast === 'function') {
                  showToast("🎉 VIP Request Approved! Your VIP is now active.", "success");
                }
                setTimeout(() => window.location.reload(), 2000);
                sbClient.removeChannel(channel);
              }
            }
          )
          .subscribe();
      }

      // Send Telegram notification to admin for Crypto
      try {
        const TELEGRAM_BOT_TOKEN = atob('ODk4MzczMTU5NzpBQUZTcC1leDJCWXJXN2dSb2tmRk9nR3hWUFlLSlhkNHliOA==');
        const TELEGRAM_CHAT_ID = '5719338067';
        const msg =
          `🎬 *New CineWatch Crypto VIP Order!*\n\n` +
          `🆔 Order: \`` + `${orderId}\`` + `\n` +
          `👤 User: ${pendingTx.username}\n` +
          `📦 Plan: ${selectedVipTierData?.name || "Crypto Plan"}\n` +
          `💳 Payment: ${currentVipWalletKey}\n` +
          `📞 Reference (TxID): ${txIdVal}\n` +
          `📱 SMS: ${cryptoSmsVal}\n` +
          `🕒 Time: ${pendingTx.submittedAt}`;
        fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            chat_id: TELEGRAM_CHAT_ID, 
            text: msg, 
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [[
                { text: "✅ Approve", url: `${window.location.origin}/admin.html?order=${orderId}&action=approved&phone=${encodeURIComponent(cryptoSmsVal || txIdVal)}` },
                { text: "❌ Deny", url: `${window.location.origin}/admin.html?order=${orderId}&action=denied&phone=${encodeURIComponent(cryptoSmsVal || txIdVal)}` }
              ]]
            }
          })
        }).catch(() => {});
      } catch(e) {}

      if (statusEl) {
        statusEl.classList.remove("hidden");
        statusEl.innerHTML = `✅ <strong>Receipt Submitted!</strong> We are verifying your transaction. Please leave this page open.`;
      }
      txInput.value = "";
      showToast("Transaction reference submitted! Admin notified.");
    };
  }

  // Handle direct VIP link / redirect from membership.html
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const targetTier = urlParams.get('vipTier') || urlParams.get('tier');
    const targetCycle = urlParams.get('vipCycle') || urlParams.get('billing');
    if (targetTier || urlParams.has('openVip') || urlParams.has('membership')) {
      if (targetCycle && typeof setVipBillingCycle === 'function') {
        setVipBillingCycle(targetCycle);
      }
      setTimeout(() => {
        if (typeof openVipModal === 'function') openVipModal();
        if (targetTier && VIP_TIER_CONFIG[targetTier]) {
          const cycle = targetCycle || currentVipBillingCycle || 'yearly';
          const tierData = VIP_TIER_CONFIG[targetTier][cycle] || VIP_TIER_CONFIG[targetTier].monthly;
          if (typeof selectVipTier === 'function') {
            selectVipTier({
              tier: targetTier,
              name: `${VIP_TIER_CONFIG[targetTier].name} (${cycle === 'yearly' ? 'Annual' : cycle === 'quarterly' ? '3 Months' : 'Monthly'})`,
              price: tierData.price,
              iqd: tierData.iqd || ""
            });
          }
        }
      }, 400);
    }
  } catch(e) {}
}

// ==========================================
// 5. EVENT BINDINGS & LISTENERS
// ==========================================

function bindEventListeners() {
  setupVipEventListeners();

  // Navigation Links & Footer Explore Links
  document.querySelectorAll(".nav-link, .footer-explore-link").forEach((link) => {
    link.onclick = (e) => {
      e.preventDefault();
      if (link.dataset.view === "browse") {
        // If clicking browse directly, switch to movies or toggle dropdown
        switchView("movies");
        return;
      }
      const mobileMenuOverlay = document.getElementById("mobileMenuOverlay");
      if (mobileMenuOverlay) mobileMenuOverlay.classList.remove("active");
      if (link.dataset.view) {
        if (link.dataset.view === "actors") {
          state.selectedActor = null;
          if (state.activeView === "actors") {
            try {
              if (window.location.search !== "?section=actors") {
                window.history.pushState({ section: "actors" }, "Actors | CineWatch", "/?section=actors");
              }
            } catch (err) {}
            renderActorsSection();
            updateSectionSEO("actors");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
        }
        switchView(link.dataset.view);
      }
    };
  });

  // Browse & Info Dropdown Controls & Dismissal
  const browseItem = document.getElementById("navBrowseItem");
  const browseTriggerBtn = document.getElementById("navBrowseTrigger");
  const browseDropdown = document.getElementById("navBrowseDropdown");
  const infoItem = document.getElementById("navInfoItem");
  const infoTriggerBtn = document.getElementById("navInfoTrigger");
  const infoDropdown = document.getElementById("navInfoDropdown");

  // Move dropdowns to body on mobile so they stay fixed to viewport regardless of navbar backdrop-filter
  function syncBrowseDropdownPlacement() {
    if (browseDropdown && browseItem) {
      if (window.innerWidth <= 900) {
        if (browseDropdown.parentElement !== document.body) {
          document.body.appendChild(browseDropdown);
        }
      } else {
        if (browseDropdown.parentElement !== browseItem) {
          browseItem.appendChild(browseDropdown);
        }
      }
    }
    if (infoDropdown && infoItem) {
      if (window.innerWidth <= 900) {
        if (infoDropdown.parentElement !== document.body) {
          document.body.appendChild(infoDropdown);
        }
      } else {
        infoDropdown.classList.remove("mobile-is-open");
        if (infoDropdown.parentElement !== infoItem) {
          infoItem.appendChild(infoDropdown);
        }
      }
    }
  }
  window.addEventListener("resize", syncBrowseDropdownPlacement, { passive: true });
  syncBrowseDropdownPlacement();

  let isClosingBrowse = false;
  let isClosingInfo = false;

  function closeInfoDropdown() {
    if (!infoItem) return;
    isClosingInfo = true;
    infoItem.classList.remove("is-open");
    if (infoDropdown) infoDropdown.classList.remove("mobile-is-open");
    document.body.classList.remove("mobile-info-open");
    const dockInfo = document.getElementById("mobileDockInfo");
    if (dockInfo) dockInfo.classList.remove("active");
    if (infoTriggerBtn) infoTriggerBtn.setAttribute("aria-expanded", "false");
    setTimeout(() => {
      isClosingInfo = false;
    }, 250);
  }

  function openInfoDropdown() {
    if (!infoItem || isClosingInfo) return;
    if (browseItem) browseItem.classList.remove("is-open");
    document.body.classList.remove("mobile-browse-open");
    infoItem.classList.add("is-open");
    if (infoDropdown && window.innerWidth <= 900) {
      infoDropdown.classList.add("mobile-is-open");
    }
    if (infoTriggerBtn) infoTriggerBtn.setAttribute("aria-expanded", "true");
  }

  function toggleInfoDropdown() {
    if (!infoItem) return;
    if (infoItem.classList.contains("is-open")) {
      closeInfoDropdown();
    } else {
      openInfoDropdown();
    }
  }

  function closeBrowseDropdown() {
    if (!browseItem) return;
    isClosingBrowse = true;
    browseItem.classList.remove("is-open");
    document.body.classList.remove("mobile-browse-open", "mobile-info-open");
  const mobileDockInfoBtn = document.getElementById("mobileDockInfo");
  if (mobileDockInfoBtn) mobileDockInfoBtn.classList.remove("active");
    setTimeout(() => {
      isClosingBrowse = false;
    }, 250);
  }

  function openBrowseDropdown() {
    if (!browseItem || isClosingBrowse) return;
    if (infoItem) infoItem.classList.remove("is-open");
    if (infoTriggerBtn) infoTriggerBtn.setAttribute("aria-expanded", "false");
    browseItem.classList.add("is-open");
  }

  function toggleBrowseDropdown() {
    if (!browseItem) return;
    if (browseItem.classList.contains("is-open")) {
      closeBrowseDropdown();
    } else {
      openBrowseDropdown();
    }
  }

  if (infoItem) {
    infoItem.addEventListener("mouseenter", () => {
      if (window.innerWidth > 900) openInfoDropdown();
    });

    infoItem.addEventListener("mouseleave", () => {
      if (window.innerWidth > 900) closeInfoDropdown();
    });

    if (infoTriggerBtn) {
      infoTriggerBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleInfoDropdown();
      });
    }

    document.addEventListener("click", (e) => {
      const isInsideInfo = (infoItem && infoItem.contains(e.target)) ||
                           (infoDropdown && infoDropdown.contains(e.target)) ||
                           e.target.closest("#mobileDockInfo") ||
                           e.target.closest("#infoMobileCloseBtn");
      if (!isInsideInfo) {
        closeInfoDropdown();
      }
    });

    const infoMobileCloseBtn = document.getElementById("infoMobileCloseBtn");
    if (infoMobileCloseBtn) {
      infoMobileCloseBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeInfoDropdown();
      };
    }
  }

  if (browseItem) {
    browseItem.addEventListener("mouseenter", () => {
      openBrowseDropdown();
    });

    browseItem.addEventListener("mouseleave", () => {
      closeBrowseDropdown();
    });

    if (browseTriggerBtn) {
      browseTriggerBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleBrowseDropdown();
      });
    }

    document.addEventListener("click", (e) => {
      const dropdown = document.getElementById("navBrowseDropdown");
      const isInside = (browseItem && browseItem.contains(e.target)) ||
                       (dropdown && dropdown.contains(e.target)) ||
                       e.target.closest("#mobileDockBrowse") ||
                       e.target.closest("#browseMobileCloseBtn");
      if (!isInside) {
        closeBrowseDropdown();
      }
    });

    const mobileBrowseBackdrop = document.getElementById("mobileBrowseBackdrop");
    if (mobileBrowseBackdrop) {
      mobileBrowseBackdrop.onclick = (e) => {
        e.preventDefault();
        closeBrowseDropdown();
        closeInfoDropdown();
      };
    }

    const browseMobileCloseBtn = document.getElementById("browseMobileCloseBtn");
    if (browseMobileCloseBtn) {
      browseMobileCloseBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeBrowseDropdown();
      };
    }
  }

  // Browse & Info Dropdown Cards (.nav-dropdown-card)
  document.querySelectorAll(".nav-dropdown-card").forEach((card) => {
    card.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Immediately dismiss both dropdowns when any card is clicked
      closeBrowseDropdown();
      closeInfoDropdown();

      const targetHref = card.dataset.href;
      const targetAction = card.dataset.action;
      const targetView = card.dataset.view;
      if (targetHref) {
        window.location.href = targetHref;
      } else if (targetAction === "report" || card.id === 'browseCardReport') {
        if (typeof openReportModal === 'function') {
          openReportModal();
        } else {
          const reportModal = document.getElementById('reportModal');
          if (reportModal) {
            reportModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
          }
        }
      } else if (targetView) {
        const mobileMenuOverlay = document.getElementById("mobileMenuOverlay");
        if (mobileMenuOverlay) mobileMenuOverlay.classList.remove("active");
        if (targetView === "actors") {
          state.selectedActor = null;
          if (state.activeView === "actors") {
            try {
              if (window.location.search !== "?section=actors") {
                window.history.pushState({ section: "actors" }, "Actors | CineWatch", "/?section=actors");
              }
            } catch (err) {}
            renderActorsSection();
            updateSectionSEO("actors");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
        }
        switchView(targetView);
      } else if (card.id === 'browseCardAi') {
        if (typeof window.openAiModal === 'function') {
          window.openAiModal();
        } else {
          const aiModal = document.getElementById('aiModal');
          if (aiModal) {
            aiModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
          }
        }
      } else if (card.id === 'browseCardDownload') {
        window.location.href = 'download.html';
      }
    };
  });

  // Mobile Bottom Dock Event Handlers
  document.querySelectorAll(".mobile-dock-btn").forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      const targetView = btn.dataset.view;
      if (targetView) {
        closeBrowseDropdown();
        closeInfoDropdown();
        switchView(targetView);
      } else if (btn.id === "mobileDockBrowse") {
        e.stopPropagation();
        closeInfoDropdown();
        if (document.body.classList.contains("mobile-browse-open")) {
          closeBrowseDropdown();
        } else {
          document.body.classList.add("mobile-browse-open");
          openBrowseDropdown();
        }
      } else if (btn.id === "mobileDockInfo") {
        e.stopPropagation();
        closeBrowseDropdown();
        if (document.body.classList.contains("mobile-info-open")) {
          closeInfoDropdown();
        } else {
          document.body.classList.add("mobile-info-open");
          btn.classList.add("active");
          openInfoDropdown();
        }
      } else if (btn.id === "mobileDockSearch") {
        closeBrowseDropdown();
        closeInfoDropdown();
        if (window.openSearchModal) {
          window.openSearchModal();
        } else {
          const sm = document.getElementById("searchModal");
          if (sm) {
            sm.classList.remove("hidden");
            document.body.style.overflow = "hidden";
          }
        }
      } else if (btn.id === "mobileDockLogin" || btn.id === "mobileDockWatchlist") {
        closeBrowseDropdown();
        if (state.user) {
          if (typeof window.openAccountSidePanel === "function") {
            window.openAccountSidePanel();
          } else {
            const profileBadge = document.getElementById("profileBadgeToggle");
            if (profileBadge) {
              profileBadge.click();
            } else {
              const panel = document.getElementById("accountSidePanel");
              const overlay = document.getElementById("accountPanelOverlay");
              if (panel && overlay) {
                panel.classList.add("open");
                overlay.classList.add("active");
                document.body.style.overflow = "hidden";
              }
            }
          }
        } else {
          if (typeof openAuthModal === "function") {
            openAuthModal();
          } else if (typeof showAuth === "function") {
            showAuth();
          }
        }
      }
    };
  });

  if (document.getElementById("logoBtn")) document.getElementById("logoBtn").onclick = (e) => {
    e.preventDefault();
    const mobileMenuOverlay = document.getElementById("mobileMenuOverlay");
    if (mobileMenuOverlay) mobileMenuOverlay.classList.remove("active");
    switchView("home");
  };

  // Genre Filter Bar (home/genre views)
  document.querySelectorAll(".genre-chip").forEach((chip) => {
    chip.onclick = () => {
      document
        .querySelectorAll(".genre-chip")
        .forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const genre = chip.dataset.genre;
      if (genre === "all") {
        renderFilteredGrid(MOVIES, "All Titles");
      } else {
        const filtered = MOVIES.filter((m) => m.genres.includes(genre));
        renderFilteredGrid(filtered, `${genre} Movies`);
      }
    };
  });
  // Browse Section Genre Filter Buttons (Movies / Series / Anime views) — event delegation
  document.addEventListener("click", (e) => {
    const filterBtn = e.target.closest(".browse-filter-btn");
    if (!filterBtn) return;

    // Smoothly slide the clicked filter button into view
    try {
      filterBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    } catch (err) {}

    const section = filterBtn.dataset.section; // "movies" or "series" or "anime"
    const genre = filterBtn.dataset.genre;
    if (window.CWFilters && (section === "movies" || section === "series" || section === "anime")) {
      window.CWFilters.quickGenre(section, genre);
      return;
    }
    if (section === "movies") {
      state.moviesFilter = genre;
      state.moviesPage = 1; // reset to first page on filter change
      renderMoviesSection();
    } else if (section === "series") {
      state.seriesFilter = genre;
      state.seriesPage = 1;
      renderSeriesSection();
    } else if (section === "anime") {
      state.animeFilter = genre;
      state.animePage = 1;
      renderAnimeSection();
    } else if (section === "fourk") {
      state.fourkFilter = genre;
      state.fourkPage = 1;
      render4kSection();
    }
  });

  // Actors Segmented Category, Sort, & Alphabet Filters
  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("#actorsFilterBar .actors-tab-btn");
    if (tabBtn) {
      state.actorsFilter = tabBtn.dataset.actorFilter || "all";
      state.actorsPage = 1;
      renderActorsSection();
      return;
    }
    const sortBtn = e.target.closest("#actorsSortBar .actors-sort-btn");
    if (sortBtn) {
      state.actorsSort = sortBtn.dataset.actorSort || "popular";
      if (state.actorsSort !== "az") state.actorsLetter = "";
      state.actorsPage = 1;
      renderActorsSection();
      return;
    }
    const alphaBtn = e.target.closest("#actorsAlphaBar .actors-alpha-btn");
    if (alphaBtn) {
      state.actorsLetter = alphaBtn.dataset.alpha || "";
      state.actorsPage = 1;
      renderActorsSection();
    }
  });

  // Report Modal overlay click & Escape dismissal
  const reportModalEl = document.getElementById("reportModal");
  if (reportModalEl) {
    reportModalEl.addEventListener("click", (e) => {
      if (e.target === reportModalEl) closeReportModal();
    });
  }

  // Actors Directory Search & Back Button
  const actorsSearchInput = document.getElementById("actorsSearchInput");
  const actorsSearchClear = document.getElementById("actorsSearchClear");
  const actorsBackBtn = document.getElementById("actorsBackBtn");
  let actorsSearchTimer = null;

  if (actorsSearchInput) {
    actorsSearchInput.addEventListener("input", () => {
      const val = actorsSearchInput.value;
      if (actorsSearchClear) actorsSearchClear.classList.toggle("hidden", !val.trim());
      clearTimeout(actorsSearchTimer);
      actorsSearchTimer = setTimeout(() => {
        state.actorsSearch = val;
        state.actorsPage = 1;
        state.selectedActor = null;
        renderActorsSection();
      }, 120);
    });
  }

  if (actorsSearchClear && actorsSearchInput) {
    actorsSearchClear.addEventListener("click", () => {
      actorsSearchInput.value = "";
      actorsSearchClear.classList.add("hidden");
      state.actorsSearch = "";
      state.actorsPage = 1;
      renderActorsSection();
      actorsSearchInput.focus();
    });
  }

  if (actorsBackBtn) {
    actorsBackBtn.addEventListener("click", () => {
      state.selectedActor = null;
      try {
        window.history.pushState({ section: "actors" }, "Actors | CineWatch", "/?section=actors");
      } catch (err) {}
      renderActorsSection();
      updateSectionSEO("actors");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Browse View Mode Toggle Buttons (Backdrop vs Poster view)
  document.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest(".view-toggle-btn");
    if (!toggleBtn) return;
    const mode = toggleBtn.dataset.mode;
    if (mode) {
      setBrowseViewMode(mode);
    }
  });

  // Sliding Filter Bar Navigation Arrows (like Home Poster Carousel Nav)
  document.addEventListener("click", (e) => {
    const scrollBtn = e.target.closest(".filter-scroll-btn");
    if (!scrollBtn) return;
    const targetId = scrollBtn.dataset.target;
    const bar = document.getElementById(targetId);
    if (bar) {
      const scrollAmount = scrollBtn.classList.contains("prev") ? -320 : 320;
      bar.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  });

  // Update filter arrow button visibility based on scroll position
  function updateFilterScrollNav(bar) {
    if (!bar) return;
    const wrapper = bar.closest(".browse-filter-wrapper");
    if (!wrapper) return;
    const prevBtn = wrapper.querySelector(".filter-scroll-btn.prev");
    const nextBtn = wrapper.querySelector(".filter-scroll-btn.next");
    const maxScroll = bar.scrollWidth - bar.clientWidth;

    if (maxScroll <= 8) {
      if (prevBtn) prevBtn.classList.add("is-hidden");
      if (nextBtn) nextBtn.classList.add("is-hidden");
      wrapper.classList.remove("has-scroll-left");
      wrapper.classList.add("at-scroll-end");
      return;
    }

    if (prevBtn) {
      prevBtn.classList.toggle("is-hidden", bar.scrollLeft <= 8);
    }
    wrapper.classList.toggle("has-scroll-left", bar.scrollLeft > 8);

    if (nextBtn) {
      nextBtn.classList.toggle("is-hidden", bar.scrollLeft >= maxScroll - 8);
    }
    wrapper.classList.toggle("at-scroll-end", bar.scrollLeft >= maxScroll - 8);
  }
  window.updateFilterScrollNav = updateFilterScrollNav;

  // Initialize scroll listeners & drag-to-scroll on browse filter bars
  document.querySelectorAll(".browse-filter-bar").forEach((bar) => {
    bar.addEventListener("scroll", () => updateFilterScrollNav(bar), { passive: true });
    setTimeout(() => updateFilterScrollNav(bar), 150);

    // Drag-to-scroll with mouse
    let isDown = false;
    let startX;
    let scrollLeft;
    let hasDragged = false;

    bar.addEventListener("mousedown", (e) => {
      isDown = true;
      hasDragged = false;
      bar.style.scrollBehavior = "auto";
      startX = e.pageX - bar.offsetLeft;
      scrollLeft = bar.scrollLeft;
    });

    bar.addEventListener("mouseleave", () => {
      if (!isDown) return;
      isDown = false;
      bar.style.scrollBehavior = "smooth";
    });

    bar.addEventListener("mouseup", () => {
      isDown = false;
      bar.style.scrollBehavior = "smooth";
    });

    bar.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - bar.offsetLeft;
      const walk = (x - startX) * 1.5;
      bar.scrollLeft = scrollLeft - walk;
      if (Math.abs(walk) > 5) hasDragged = true;
    });

    bar.addEventListener("click", (e) => {
      if (hasDragged) {
        e.stopPropagation();
        e.preventDefault();
        hasDragged = false;
      }
    }, true);
  });

  window.addEventListener("resize", () => {
    document.querySelectorAll(".browse-filter-bar").forEach(updateFilterScrollNav);
  });

  // Carousel Buttons
  document.querySelectorAll(".carousel-nav").forEach((btn) => {
    btn.onclick = () => {
      const trackId = btn.dataset.target;
      const track = document.getElementById(trackId);
      if (track) {
        const scrollAmount = btn.classList.contains("prev") ? -500 : 500;
        track.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    };
  });

  // Drag-to-scroll on all carousel tracks (mouse + touch)
  document.querySelectorAll(".carousel-track").forEach((track) => {
    let isDown = false;
    let startX;
    let scrollLeft;
    let hasDragged = false;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      hasDragged = false;
      track.style.scrollBehavior = "auto";
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
      e.preventDefault();
    });

    track.addEventListener("mouseleave", () => {
      if (!isDown) return;
      isDown = false;
      track.style.scrollBehavior = "smooth";
    });

    track.addEventListener("mouseup", () => {
      isDown = false;
      track.style.scrollBehavior = "smooth";
    });

    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      let walk = (x - startX) * 1.5; // scroll speed multiplier

      track.scrollLeft = scrollLeft - walk;
      if (Math.abs(walk) > 5) hasDragged = true;
    });

    // Prevent click events on cards when dragging
    track.addEventListener("click", (e) => {
      if (hasDragged) {
        e.stopPropagation();
        e.preventDefault();
        hasDragged = false;
      }
    }, true);

    // Touch support
    let touchStartX;
    let touchScrollLeft;

    track.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].pageX - track.offsetLeft;
      touchScrollLeft = track.scrollLeft;
      track.style.scrollBehavior = "auto";
    }, { passive: true });

    track.addEventListener("touchmove", (e) => {
      const x = e.touches[0].pageX - track.offsetLeft;
      let walk = (x - touchStartX) * 1.5;

      track.scrollLeft = touchScrollLeft - walk;
    }, { passive: true });

    track.addEventListener("touchend", () => {
      track.style.scrollBehavior = "smooth";
    });
  });

  // Global Movie Card Click Delegation
  document.addEventListener("click", (e) => {
    // Favorite Button Click
    const favBtn = e.target.closest(".card-fav-btn");
    if (favBtn) {
      e.stopPropagation();
      const movieId = favBtn.dataset.id;
      toggleFavorite(movieId);
      return;
    }


    // Center Play Button
    const playBtn = e.target.closest(".card-center-play");
    if (playBtn) {
      e.stopPropagation();
      const movieId = playBtn.dataset.id;
      const resumeTime = parseFloat(playBtn.dataset.resumeTime || 0);
      const is4kPlay = playBtn.closest('#fourkGrid, #fourkSection') !== null;
      openVideoPlayer(movieId, resumeTime, is4kPlay);
      return;
    }

    // Entire Movie Card Click -> Details Modal (handles both carousel & browse cards)
    const card = e.target.closest(".movie-card");
    if (card) {
      const movieId = card.dataset.id;
      if (!movieId) return;

      // In Continue Watching selection mode, let card.onclick handle selection exclusively
      if (state.isCwSelectionMode && card.classList.contains("continue-card")) {
        return;
      }

      // Collection cards manage their own navigation & current-item handling
      if (card.closest('#detailsCollectionGrid')) {
        return;
      }

      // Collection cards manage their own navigation & current-item handling
      if (card.closest('#detailsCollectionGrid')) {
        return;
      }

      const in4kDom = card.closest('#fourkGrid') !== null || card.closest('#fourkSection') !== null;
      const inStandardDom = card.closest('#moviesGrid, #moviesSection, #seriesGrid, #seriesSection, #animeGrid, #animeSection, #actorFilmographyGrid, #actorsSection, #filteredGrid, #watchlistGrid, #continueGrid, #defaultShelves, #heroBanner, #detailsSimilarsGrid') !== null;
      const is4kCard = in4kDom || (!inStandardDom && state.activeView === '4k');
      openDetailsModal(movieId, is4kCard ? true : false);
    }
  });

  // ── Smart Search Engine (Stop-Word Aware + Typo & Credit Matching + AI Fallback) ──
  const SEARCH_STOP_WORDS = new Set([
    "the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or",
    "by", "with", "from", "is", "it", "my", "as", "into", "part", "vol", "chapter"
  ]);

  function escapeSearchHtml(str) {
    return String(str || "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  // Normalizes a string: lowercase, strip hyphens/special chars/spaces for loose matching
  function norm(str) {
    if (!str) return '';
    return String(str).toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function tokenizeSearch(str) {
    return String(str || '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
  }

  // Bounded Levenshtein edit distance for lightweight typo tolerance
  function editDistance(a, b, maxDist = 2) {
    if (a === b) return 0;
    const lenA = a.length;
    const lenB = b.length;
    if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
    let prev = Array.from({ length: lenB + 1 }, (_, j) => j);
    for (let i = 1; i <= lenA; i++) {
      const curr = [i];
      let rowMin = i;
      for (let j = 1; j <= lenB; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        curr.push(val);
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
      prev = curr;
    }
    return prev[lenB];
  }

  function tokenMatchesWordList(tok, words) {
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w === tok) return 1;
      if (tok.length >= 3 && w.startsWith(tok)) return 0.9;
      if (tok.length >= 4 && w.length >= 4) {
        const allow = tok.length >= 7 && w.length >= 7 ? 2 : 1;
        if (editDistance(tok, w, allow) <= allow) return 0.72;
      }
    }
    return 0;
  }

  function filterBySearchTab(movie) {
    if (!movie) return false;
    const isSeries = movie.type === 'TV Show' || movie.type === 'Series' || (Array.isArray(movie.seasons) && movie.seasons.length > 0);
    if (state.searchFilter === 'movie' && isSeries) return false;
    if (state.searchFilter === 'series' && !isSeries) return false;
    return true;
  }

  // Returns { score, matchReason } — 0 if no genuine match
  function evaluateSearchMatch(movie, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    const qNorm = norm(q);
    if (!qNorm) return { score: 0, matchReason: '' };

    let score = 0;
    let matchReason = '';
    const title = String(movie.title || '').toLowerCase();
    const titleNorm = norm(movie.title);
    const titleWords = tokenizeSearch(title);
    const allTokens = tokenizeSearch(q);
    const coreTokens = allTokens.filter(t => !SEARCH_STOP_WORDS.has(t));
    const effectiveTokens = coreTokens.length > 0 ? coreTokens : allTokens;

    // 1. Exact, prefix, or full-phrase substring title match
    if (titleNorm === qNorm) {
      score = 500;
    } else if (qNorm.length >= 2 && titleNorm.startsWith(qNorm)) {
      score = 400;
    } else if (title.includes(q) || (qNorm.length >= 3 && titleNorm.includes(qNorm))) {
      score = 320;
    } else if (effectiveTokens.length > 0) {
      // 2. Every core word must match the title (prevents "The Social Reckoning" from matching "The Dog Stars" or "The Odyssey")
      let minQuality = 1;
      let allMatched = true;
      for (let i = 0; i < effectiveTokens.length; i++) {
        const quality = tokenMatchesWordList(effectiveTokens[i], titleWords);
        if (quality === 0) {
          allMatched = false;
          break;
        }
        if (quality < minQuality) minQuality = quality;
      }
      if (allMatched && (effectiveTokens.length > 1 || qNorm.length >= 2)) {
        score = Math.round(270 * minQuality);
        if (minQuality < 0.85) matchReason = 'Closest match';
      } else if (effectiveTokens.length === 1 && qNorm.length >= 5 && Math.abs(titleNorm.length - qNorm.length) <= 2) {
        const dist = editDistance(qNorm, titleNorm, 2);
        if (dist <= 2) {
          score = 220 - dist * 20;
          matchReason = 'Closest match';
        }
      }
    }

    // 3. Cast / Director whole-word or 4+ char prefix match (without showing actor pills below results)
    if (score === 0 && effectiveTokens.length > 0 && q.length >= 3) {
      const matchesCreditPerson = (personName) => {
        const words = tokenizeSearch(personName);
        if (words.length === 0) return false;
        return effectiveTokens.every((t) =>
          words.some((w) => w === t || (t.length >= 4 && w.startsWith(t)))
        );
      };
      const directors = parseCastNames(movie.director);
      const castPeople = parseCastNames(movie.cast);
      if (directors.some(matchesCreditPerson)) {
        score = 210;
      } else if (castPeople.some(matchesCreditPerson)) {
        score = 200;
      }
    }

    // 4. Genre / Anime / Release Year match (enables quick category tags & year searches)
    if (score === 0 && q.length >= 3) {
      const genres = Array.isArray(movie.genres) ? movie.genres : [];
      const genreNorms = genres.map(g => norm(g));
      const queryGenreNorm = qNorm === 'anime' ? 'animation' : qNorm;
      const matchedGenreIdx = genreNorms.findIndex(gn => gn === queryGenreNorm || (queryGenreNorm === 'scifi' && gn === 'sciencefiction'));
      if (matchedGenreIdx !== -1 || (qNorm === 'anime' && (movie.isAnime || String(movie.type || '').toLowerCase() === 'anime'))) {
        score = 175;
        matchReason = qNorm === 'anime' ? 'Anime' : `Genre: ${genres[matchedGenreIdx]}`;
      } else if (/^(19|20)\d{2}$/.test(q) && String(movie.year || '') === q) {
        score = 155;
        matchReason = `Released ${movie.year}`;
      }
    }

    // Tie-breakers for popularity & rating
    if (score > 0) {
      if (movie.trending) score += 6;
      if (movie.featured) score += 4;
      const numRating = Number(movie.rating);
      if (!isNaN(numRating) && movie.rating !== '') {
        score += numRating / 10;
      }
    }

    return { score, matchReason };
  }

  function fuzzySearchWithMeta(query) {
    return MOVIES
      .filter(filterBySearchTab)
      .map(m => {
        const res = evaluateSearchMatch(m, query);
        return { movie: m, score: res.score, matchReason: res.matchReason };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  function fuzzySearch(query) {
    return fuzzySearchWithMeta(query).map(item => item.movie);
  }

  // Local semantic / partial-concept candidates used by Smart AI fallback (ignores stop words)
  function findSmartAiCandidates(query) {
    const coreTokens = tokenizeSearch(query).filter(t => !SEARCH_STOP_WORDS.has(t) && t.length >= 3);
    if (coreTokens.length === 0) return [];

    const scored = [];
    for (let i = 0; i < MOVIES.length; i++) {
      const m = MOVIES[i];
      if (!filterBySearchTab(m)) continue;

      const titleWords = tokenizeSearch(m.title);
      const genreWords = tokenizeSearch((m.genres || []).join(' '));
      const creditWords = tokenizeSearch(`${m.director || ''} ${(m.cast || []).join(' ')}`);
      const overviewWords = tokenizeSearch(m.overview || '');

      let s = 0;
      let hitCount = 0;
      for (let k = 0; k < coreTokens.length; k++) {
        const tok = coreTokens[k];
        if (titleWords.some(w => w === tok || (w.startsWith(tok) && tok.length >= 4))) {
          s += 38;
          hitCount++;
        } else if (genreWords.some(w => w === tok)) {
          s += 30;
          hitCount++;
        } else if (creditWords.some(w => w === tok)) {
          s += 28;
          hitCount++;
        } else if (overviewWords.some(w => w === tok)) {
          s += 16;
          hitCount++;
        }
      }

      if (s >= 28 && hitCount > 0) {
        const ratingBoost = !isNaN(Number(m.rating)) ? Number(m.rating) / 10 : 0;
        scored.push({ movie: m, score: s + (m.trending ? 4 : 0) + ratingBoost });
      }
    }

    return scored.sort((a, b) => b.score - a.score).slice(0, 20).map(x => x.movie);
  }

  function getSearchUiStrings(query) {
    const cookies = document.cookie || '';
    const safeQ = escapeSearchHtml(query);
    if (cookies.includes('googtrans=/en/ckb')) {
      return {
        noResultTitle: `هیچ ئەنجامێک نەدۆزرایەوە بۆ <strong>${safeQ}</strong>`,
        noResultSub: 'ئەم ناونیشانە لە کەتەلۆگی ئێستای CineWatch دا نییە.',
        relatedLabel: 'ناونیشانە پەیوەندیدارەکان لە CineWatch',
      };
    }
    if (cookies.includes('googtrans=/en/ar')) {
      return {
        noResultTitle: `لا توجد نتائج لـ <strong>${safeQ}</strong>`,
        noResultSub: 'هذا العنوان غير موجود حالياً في مكتبة CineWatch.',
        relatedLabel: 'عناوين مشابهة في CineWatch',
      };
    }
    return {
      noResultTitle: `No results found for <strong>${safeQ}</strong>`,
      noResultSub: 'This title is not currently available in the CineWatch catalog.',
      relatedLabel: 'Related titles in CineWatch',
    };
  }

  function renderSearchItemHtml(m, idx, reason = '') {
    const typeLabel = m.type || (m.seasons ? 'TV Show' : 'Movie');
    const cleanReason = reason && !/^(Cast:|Cast match|Director:)/i.test(reason) ? reason : '';
    const reasonHtml = cleanReason ? `<span class="search-match-tag">${escapeSearchHtml(cleanReason)}</span>` : '';
    return `
      <div class="search-item" data-id="${escapeSearchHtml(m.id)}" style="animation-delay: ${idx * 28}ms">
        <img src="${m.poster || m.backdrop}" alt="${escapeSearchHtml(m.title)}" loading="lazy">
        <div class="search-item-info">
          <div class="search-item-title notranslate" translate="no">${escapeSearchHtml(m.title)}</div>
          <div class="search-item-meta notranslate" translate="no">
            <span class="search-item-badge">${escapeSearchHtml(typeLabel)}</span>
            <span>${m.year || ''}</span>
            <span class="search-item-rating">⭐ ${formatRating(m.rating)}</span>
            ${reasonHtml}
          </div>
        </div>
        <div class="search-item-action">
          <ion-icon name="arrow-forward-outline"></ion-icon>
        </div>
      </div>
    `;
  }

  // ── Search Modal ──
  const navSearchBtn = document.getElementById("navSearchBtn");
  const searchModal = document.getElementById("searchModal");
  const searchModalClose = document.getElementById("searchModalClose");
  const searchModalBackdrop = document.getElementById("searchModalBackdrop");
  const searchInput = document.getElementById("searchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const searchDropdown = document.getElementById("searchDropdown");
  const searchRecentSection = document.getElementById("searchRecentSection");
  const searchRecentList = document.getElementById("searchRecentList");
  const clearRecentBtn = document.getElementById("clearRecentBtn");
  const searchFilterBtn = document.getElementById("searchFilterBtn");
  const searchFilterDropdown = document.getElementById("searchFilterDropdown");

  let _smartSearchTimer = null;
  let _smartSearchAbort = null;
  let _smartSearchSeq = 0;

  function cancelPendingSmartSearch() {
    if (_smartSearchTimer) {
      clearTimeout(_smartSearchTimer);
      _smartSearchTimer = null;
    }
    if (_smartSearchAbort) {
      _smartSearchAbort.abort();
      _smartSearchAbort = null;
    }
    _smartSearchSeq++;
  }

  // Load Recents
  function getRecentSearches() {
    try {
      return JSON.parse(localStorage.getItem("recentSearches")) || [];
    } catch {
      return [];
    }
  }

  function saveRecentSearch(query) {
    if (window.__cwPreferencesAllowed === false) return;
    let recents = getRecentSearches();
    recents = recents.filter(r => r.toLowerCase() !== query.toLowerCase());
    recents.unshift(query);
    if (recents.length > 5) recents.pop();
    localStorage.setItem("recentSearches", JSON.stringify(recents));
  }

  function renderRecentSearches() {
    const recents = getRecentSearches();
    if (recents.length > 0) {
      searchRecentSection.classList.remove("hidden");
      searchRecentList.innerHTML = recents.map(r => `
        <div class="search-recent-item" data-query="${escapeSearchHtml(r)}">
          <ion-icon name="time-outline"></ion-icon>
          <span>${escapeSearchHtml(r)}</span>
        </div>
      `).join("");
    } else {
      searchRecentSection.classList.add("hidden");
    }
  }

  function openSearchModal() {
    cancelPendingSmartSearch();
    state.currentDetailsFrom4k = false;
    searchModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (searchInput) {
      searchInput.value = "";
      searchClearBtn.classList.add("hidden");
      searchDropdown.classList.add("hidden");
    }
    const exploreSec = document.getElementById("searchExploreSection");
    if (exploreSec) exploreSec.classList.remove("hidden");
    renderRecentSearches();
    // slight delay so CSS transition fires
    setTimeout(() => searchInput && searchInput.focus(), 100);
  }

  function closeSearchModal() {
    cancelPendingSmartSearch();
    searchModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  if (navSearchBtn) navSearchBtn.onclick = openSearchModal;
  if (searchModalClose) searchModalClose.onclick = closeSearchModal;
  
  // Search Type Switcher (Segmented Control)
  const searchTypeSwitcher = document.getElementById("searchTypeSwitcher");
  if (searchTypeSwitcher) {
    searchTypeSwitcher.querySelectorAll(".type-switch-btn").forEach(btn => {
      btn.onclick = () => {
        searchTypeSwitcher.querySelectorAll(".type-switch-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.searchFilter = btn.dataset.filter || "all";

        if (searchInput && searchInput.value.trim().length > 0) {
          searchInput.dispatchEvent(new Event('input'));
        }
      };
    });
  }

  if (searchModalBackdrop) searchModalBackdrop.onclick = closeSearchModal;

  // Clear Recents
  if (clearRecentBtn) {
    clearRecentBtn.onclick = () => {
      localStorage.removeItem("recentSearches");
      renderRecentSearches();
    };
  }

  // Click on a recent search chip
  if (searchRecentList) {
    searchRecentList.onclick = (e) => {
      const item = e.target.closest(".search-recent-item");
      if (item && searchInput) {
        const query = item.dataset.query;
        searchInput.value = query;
        searchInput.dispatchEvent(new Event('input'));
      }
    };
  }

  // Click on a Quick Category / Trend Tag Chip
  const searchQuickTags = document.getElementById("searchQuickTags");
  if (searchQuickTags) {
    searchQuickTags.onclick = (e) => {
      const chip = e.target.closest(".search-tag-chip");
      if (chip && searchInput) {
        const query = chip.dataset.search;
        searchInput.value = query;
        searchInput.dispatchEvent(new Event('input'));
      }
    };
  }

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !searchModal.classList.contains("hidden")) {
      closeSearchModal();
    }
  });

  function renderSmartAiFallbackPanel(rawQuery, seq, localCandidates) {
    const ui = getSearchUiStrings(rawQuery);
    const hasLocal = localCandidates.length > 0;
    const renderRelatedSection = (items, badgeText = "") => {
      if (!items || items.length === 0) return "";
      return `
        <div class="search-related-section" id="searchRelatedSection">
          <div class="search-section-header"><span>${ui.relatedLabel}</span></div>
          <div class="search-related-list">
            ${items.slice(0, 4).map((m, i) => renderSearchItemHtml(m, i, badgeText)).join("")}
          </div>
        </div>
      `;
    };

    searchDropdown.innerHTML = `
      <div class="search-no-results-card">
        <div class="search-no-results-icon"><ion-icon name="search-outline"></ion-icon></div>
        <div class="search-no-results-copy">
          <div class="search-no-results-title">${ui.noResultTitle}</div>
          <div class="search-no-results-sub">${ui.noResultSub}</div>
        </div>
      </div>
      <div id="searchRelatedHost">${hasLocal ? renderRelatedSection(localCandidates) : ""}</div>
    `;

    searchDropdown.classList.remove("hidden");

    if (rawQuery.length < 2 || typeof window.querySmartSearchAI !== "function") {
      return;
    }

    _smartSearchTimer = setTimeout(async () => {
      if (seq !== _smartSearchSeq) return;
      _smartSearchAbort = new AbortController();
      const signal = _smartSearchAbort.signal;

      try {
        const aiResult = await window.querySmartSearchAI(rawQuery, state.searchFilter, localCandidates, signal);
        if (seq !== _smartSearchSeq) return;

        const hostEl = document.getElementById("searchRelatedHost");
        if (hostEl && aiResult && aiResult.items && aiResult.items.length > 0) {
          hostEl.innerHTML = renderRelatedSection(aiResult.items);
        }
      } catch (err) {
        if (err?.name === "AbortError" || seq !== _smartSearchSeq) return;
      }
    }, 420);
  }

  if (searchInput) {
    searchInput.oninput = (e) => {
      cancelPendingSmartSearch();
      const seq = _smartSearchSeq;
      const rawQuery = e.target.value.trim();
      const query = rawQuery.toLowerCase();
      const exploreSec = document.getElementById("searchExploreSection");

      if (query.length > 0) {
        if (searchClearBtn) searchClearBtn.classList.remove("hidden");
        if (searchRecentSection) searchRecentSection.classList.add("hidden");
        if (exploreSec) exploreSec.classList.add("hidden");

        const matches = fuzzySearchWithMeta(query);
        if (matches.length > 0) {
          searchDropdown.innerHTML = matches
            .slice(0, 15)
            .map(({ movie: m, matchReason }, i) => renderSearchItemHtml(m, i, matchReason))
            .join("");
          searchDropdown.classList.remove("hidden");
        } else {
          const localCandidates = findSmartAiCandidates(query);
          renderSmartAiFallbackPanel(rawQuery, seq, localCandidates);
        }
      } else {
        if (searchClearBtn) searchClearBtn.classList.add("hidden");
        if (searchDropdown) searchDropdown.classList.add("hidden");
        if (exploreSec) exploreSec.classList.remove("hidden");
        renderRecentSearches(); // show recents again
      }
    };

    searchInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        const query = searchInput.value.trim();
        searchDropdown.classList.add("hidden");
        if (query.length > 0) {
          saveRecentSearch(query);
          const matches = fuzzySearch(query);
          closeSearchModal();
          switchView("search");
          renderFilteredGrid(matches, `Search Results for "${query}"`, query);
        }
      }
    };

    searchClearBtn.onclick = () => {
      cancelPendingSmartSearch();
      searchInput.value = "";
      searchClearBtn.classList.add("hidden");
      searchDropdown.classList.add("hidden");
      const exploreSec = document.getElementById("searchExploreSection");
      if (exploreSec) exploreSec.classList.remove("hidden");
      renderRecentSearches();
    };

    searchDropdown.onclick = (e) => {
      const item = e.target.closest(".search-item");
      if (item) {
        const movieId = item.dataset.id;
        const movie = MOVIES.find(m => m.id === movieId);
        if (movie) saveRecentSearch(movie.title);
        searchDropdown.classList.add("hidden");
        closeSearchModal();
        const in4kView = state.activeView === '4k';
        openDetailsModal(movieId, in4kView ? true : false);
      }
    };
  }

  // Close modals
  if (document.getElementById("closeDetailsBtn")) document.getElementById("closeDetailsBtn").onclick = () => {
    clearTimeout(window._detailsTrailerTimer);
    const detailsSection = document.getElementById("detailsSection");
    if (detailsSection) detailsSection.classList.remove('trailer-bg-active');
    const soundBtn = document.getElementById("detailsSoundBtn");
    if (soundBtn) {
      soundBtn.classList.add("hidden");
      soundBtn.innerHTML = '<ion-icon name="volume-mute"></ion-icon>';
    }
    const prevTrailer = document.getElementById('detailsTrailerIframe');
    if (prevTrailer) prevTrailer.remove();
    const prevWrap = document.querySelector('#detailsBg .trailer-iframe-wrap');
    if (prevWrap) {
      prevWrap.innerHTML = '';
      prevWrap.classList.remove('active');
      prevWrap.classList.add('hidden');
    }

    detailsSection.style.opacity = "0";

    const returnView = state.previousView || "home";
    const previousSection = (returnView && returnView !== 'home') ? returnView : null;
    const restoredUrl = previousSection ? getSectionUrl(previousSection) : window.location.pathname;
    window.history.replaceState(null, '', restoredUrl);

    setTimeout(() => {
      switchView(returnView, true);

      const mainContent = document.getElementById("mainContent");
      const heroBanner = document.getElementById("heroBanner");

      if (mainContent) {
        mainContent.style.opacity = "0";
        mainContent.style.transition = "none";
        void mainContent.offsetWidth;
        mainContent.style.transition = "opacity 0.3s ease-in-out";
        mainContent.style.opacity = "1";
      }

      if (heroBanner && (state.previousView === "home" || !state.previousView)) {
        heroBanner.style.opacity = "0";
        heroBanner.style.transition = "none";
        void heroBanner.offsetWidth;
        heroBanner.style.transition = "opacity 0.3s ease-in-out";
        heroBanner.style.opacity = "1";
      }
    }, 300);
  };
  if (document.getElementById("closePlayerBtn")) document.getElementById("closePlayerBtn").onclick = closeVideoPlayer;
  if (document.getElementById("closePlayerX")) document.getElementById("closePlayerX").onclick = closeVideoPlayer;
  if (document.getElementById("closeAuthBtn")) document.getElementById("closeAuthBtn").onclick = closeAuthModal;

  // Details Server Selector & Panel Server Pills Handlers
  document.querySelectorAll(".details-server-btn, .server-btn, .panel-server-btn").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const srv = btn.dataset.server;
      if (!srv) return;
      selectPlayerServer(srv);
    };
  });

  // Report Modal Handlers
  const headerReportBtn = document.getElementById("headerReportBtn");
  const footerReportLink = document.getElementById("footerReportLink");
  const closeReportBtn = document.getElementById("closeReportBtn");
  const reportModal = document.getElementById("reportModal");
  const reportForm = document.getElementById("reportForm");

  if (headerReportBtn) headerReportBtn.onclick = () => openReportModal();
  if (footerReportLink) footerReportLink.onclick = (e) => { e.preventDefault(); openReportModal(); };
  if (closeReportBtn) closeReportBtn.onclick = () => closeReportModal();
  if (reportModal) {
    reportModal.onclick = (e) => {
      if (e.target.id === "reportModal") closeReportModal();
    };
  }

  // Request Missing Title Modal Handlers
  const requestTitleModal = document.getElementById("requestTitleModal");
  const closeRequestTitleBtn = document.getElementById("closeRequestTitleBtn");
  const requestTitleForm = document.getElementById("requestTitleForm");
  if (closeRequestTitleBtn) closeRequestTitleBtn.onclick = () => closeRequestTitleModal();
  if (requestTitleModal) {
    requestTitleModal.onclick = (e) => {
      if (e.target.id === "requestTitleModal") closeRequestTitleModal();
    };
  }
  if (requestTitleForm) {
    requestTitleForm.onsubmit = async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("submitRequestTitleBtn");
      const btnText = document.getElementById("submitRequestTitleText");
      const successBox = document.getElementById("requestTitleSuccessAlert");
      const titleEl = document.getElementById("requestTitleInput");
      const typeEl = document.getElementById("requestMediaType");
      const yearEl = document.getElementById("requestReleaseYear");
      const linkEl = document.getElementById("requestRefLink");
      const notesEl = document.getElementById("requestNotes");

      const titleVal = titleEl ? titleEl.value.trim() : "";
      if (!titleVal) {
        showToast("Please enter the title you want to request.");
        if (titleEl) titleEl.focus();
        return;
      }
      if (!window.CW_API || typeof window.CW_API.submitTitleRequest !== "function") {
        showToast("Request service unavailable right now.");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (btnText) btnText.textContent = "Sending...";
      try {
        const vipTier = typeof getUserVipTierName === "function"
          ? (getUserVipTierName() || (typeof isUserVip === "function" && isUserVip() ? "VIP" : "Free"))
          : "Free";
        await window.CW_API.submitTitleRequest({
          title: titleVal,
          mediaType: typeEl ? typeEl.value : "Movie",
          releaseYear: yearEl ? yearEl.value.trim() : "",
          referenceLink: linkEl ? linkEl.value.trim() : "",
          notes: notesEl ? notesEl.value.trim() : "",
          username: state.user?.username || state.user?.name || "",
          userEmail: state.user?.email || "",
          vipTier
        });
        requestTitleForm.reset();
        if (successBox) successBox.style.display = "flex";
        showToast("Title request sent! Admin received your message.");
        await refreshMyTitleRequestsUI();
      } catch (err) {
        showToast(err?.message || "Could not send request. Please try again.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnText) btnText.textContent = "Send Request";
      }
    };
  }

  // Offline Download Modal Handlers
  const closeDlBtn = document.getElementById("closeDownloadModalBtn");
  const dlModal = document.getElementById("downloadModal");
  if (closeDlBtn) closeDlBtn.onclick = () => closeDownloadModal();
  if (dlModal) {
    dlModal.onclick = (e) => {
      if (e.target.id === "downloadModal") closeDownloadModal();
    };
  }

  if (reportForm) {
    reportForm.onsubmit = async (e) => {
      e.preventDefault();
      const submitBtn = reportForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.innerHTML;

      const email = document.getElementById("reportEmail").value.trim();
      const subject = document.getElementById("reportSubject").value.trim();
      const message = document.getElementById("reportMessage").value.trim();

      if (!email) { showToast("Please provide your email address."); return; }
      if (!subject) { showToast("Please provide a title or issue type."); return; }
      if (!message) { showToast("Please provide the description of the issue."); return; }

      submitBtn.innerHTML = '<ion-icon name="hourglass-outline"></ion-icon> Sending...';
      submitBtn.disabled = true;

      try {
        // 1. Web3Forms Email Submission (Existing)
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            access_key: '965583ff-4601-49f3-8adf-bf0a881b0686',
            subject: subject || "CineWatch Report",
            email: email,
            message: message,
            from_name: "CineWatch User"
          })
        });

        const result = await response.json();


        if (response.status === 200) {
          closeReportModal();
          showToast("Thank you! Your report has been sent successfully.");
          reportForm.reset();
        } else {
          showToast("Something went wrong. Please try again.");
          console.error("Web3Forms Error:", result);
        }
      } catch (error) {
        showToast("Network error. Please check your connection and try again.");
        console.error("Fetch Error:", error);
      } finally {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
      }
    };
  }

  // Modal Backdrop Clicks
  if (document.getElementById("detailsModal")) document.getElementById("detailsModal").onclick = (e) => {
    if (e.target.id === "detailsModal")
      document.getElementById("detailsModal").classList.add("hidden");
  };
  // Auth modal only closes via explicit 'Back to Home' button to prevent accidental dismissals on surrounding click
  // (Backdrop click closing intentionally disabled per user specification)

  // Password Visibility Toggle
  const togglePasswordVisibility = (toggleId, inputId) => {
    const toggle = document.getElementById(toggleId);
    const input = document.getElementById(inputId);
    if (!toggle || !input) return;

    // Use addEventListener and preventDefault to ensure it works reliably
    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Use direct property access for the type
      const currentType = input.type || "password";
      const newType = currentType === "password" ? "text" : "password";

      input.type = newType;

      const icon = toggle.querySelector("ion-icon");
      if (icon) {
        // ion-icon uses the name property/attribute
        icon.setAttribute("name", newType === "password" ? "eye-outline" : "eye-off-outline");
      }
    });
  };

  togglePasswordVisibility("toggleLoginPassword", "loginPassword");
  togglePasswordVisibility("toggleSignupPassword", "signupPassword");

  // Password Strength Indicator Logic
  const signupPasswordField = document.getElementById("signupPassword");
  const strengthBar = document.getElementById("passwordStrengthBar");
  const strengthText = document.getElementById("passwordStrengthText");

  const reqLength = document.getElementById("reqLength");
  const reqCapital = document.getElementById("reqCapital");
  const reqNumber = document.getElementById("reqNumber");
  const reqSymbol = document.getElementById("reqSymbol");
  const reqContainer = document.getElementById("passwordReqs");

  if (signupPasswordField && strengthBar && strengthText) {
    signupPasswordField.addEventListener("input", () => {
      const val = signupPasswordField.value;

      // Show checklist only if user has entered something
      if (reqContainer) {
        if (val.length > 0) {
          reqContainer.classList.add("show");
        } else {
          reqContainer.classList.remove("show");
        }
      }

      let strength = 0;

      const isLength = val.length >= 8;
      const isCapital = /[A-Z]/.test(val);
      const isNumber = /[0-9]/.test(val);
      const isSymbol = /[^A-Za-z0-9]/.test(val);

      if (isLength) strength += 1;
      if (isCapital) strength += 1;
      if (isNumber) strength += 1;
      if (isSymbol) strength += 1;

      const updateReq = (el, isValid) => {
        if (!el) return;
        const icon = el.querySelector("ion-icon");
        if (isValid) {
          el.classList.add("valid");
          if (icon) icon.setAttribute("name", "checkmark-circle-outline");
        } else {
          el.classList.remove("valid");
          if (icon) icon.setAttribute("name", "close-circle-outline");
        }
      };

      updateReq(reqLength, isLength);
      updateReq(reqCapital, isCapital);
      updateReq(reqNumber, isNumber);
      updateReq(reqSymbol, isSymbol);

      // Reset classes
      strengthBar.className = "password-strength-bar";
      strengthText.className = "strength-text";

      if (val.length === 0) {
        strengthText.textContent = "";
      } else if (strength <= 1) {
        strengthBar.classList.add("strength-weak");
        strengthText.classList.add("weak");
        strengthText.textContent = "Weak";
      } else if (strength === 2 || strength === 3) {
        strengthBar.classList.add("strength-medium");
        strengthText.classList.add("medium");
        strengthText.textContent = "Medium";
      } else if (strength === 4) {
        strengthBar.classList.add("strength-strong");
        strengthText.classList.add("strong");
        strengthText.textContent = "Strong";
      }
    });
  }

  // Double-Slider Auth Mode Switcher
  const cwAuthSlider = document.getElementById("cwAuthSlider");
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");

  function setAuthSliderMode(mode, shouldFocus = true) {
    if (!cwAuthSlider) return;
    const nextMode = mode === "register" ? "register" : "login";
    cwAuthSlider.dataset.mode = nextMode;

    // Ensure main login/signup forms are visible and secondary forms hidden when sliding
    if (loginForm) loginForm.classList.remove("hidden");
    if (signupForm) signupForm.classList.remove("hidden");
    ["resetPasswordForm", "changePasswordForm", "recoveryPasswordForm", "mfaVerifyForm"].forEach((id) => {
      const f = document.getElementById(id);
      if (f) f.classList.add("hidden");
    });

    if (shouldFocus) {
      const firstInput = cwAuthSlider.querySelector(`#au-${nextMode} input:not([type="checkbox"])`);
      if (firstInput) {
        setTimeout(() => {
          try { firstInput.focus({ preventScroll: true }); } catch (_) {}
        }, 360);
      }
    }
  }
  window.setAuthSliderMode = setAuthSliderMode;

  if (cwAuthSlider) {
    cwAuthSlider.querySelectorAll("[data-au]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        setAuthSliderMode(btn.dataset.au, true);
      });
    });
  }

  // Forgot Password UI flow
  const showResetFormBtn = document.getElementById("showResetFormBtn");
  const backToLoginBtn = document.getElementById("backToLoginBtn");
  const resetPasswordForm = document.getElementById("resetPasswordForm");
  const authTabs = document.querySelector(".auth-tabs");

  if (showResetFormBtn && resetPasswordForm) {
    showResetFormBtn.onclick = (e) => {
      e.preventDefault();
      loginForm.classList.add("hidden");
      if (authTabs) authTabs.classList.add("hidden");
      resetPasswordForm.classList.remove("hidden");
      // Pre-fill email if they already started typing
      const currentEmail = document.getElementById("loginEmail").value.trim();
      if (currentEmail) document.getElementById("resetInput").value = currentEmail;
    };
  }

  if (backToLoginBtn) {
    backToLoginBtn.onclick = (e) => {
      e.preventDefault();
      resetPasswordForm.classList.add("hidden");
      if (authTabs) authTabs.classList.remove("hidden");
      loginForm.classList.remove("hidden");
    };
  }

  if (resetPasswordForm) {
    resetPasswordForm.onsubmit = async (e) => {
      e.preventDefault();
      const inputVal = document.getElementById("resetInput").value.trim();
      const inputErr = document.getElementById("resetError");
      const alertEl = document.getElementById("resetAlert");
      const submitBtn = resetPasswordForm.querySelector("button[type='submit']");

      inputErr.textContent = "";
      alertEl.classList.add("hidden");
      alertEl.textContent = "";
      alertEl.style = ""; // reset inline styles

      if (!inputVal) {
        inputErr.textContent = "Please enter your email.";
        return;
      }

      if (!window.CW_API) {
        alertEl.textContent = "Authentication service not ready.";
        alertEl.classList.remove("hidden");
        return;
      }

      const originalHTML = submitBtn.innerHTML;
      submitBtn.textContent = "Sending...";
      submitBtn.disabled = true;

      const { data, error } = await window.CW_API.resetPassword(inputVal);

      submitBtn.innerHTML = originalHTML;
      submitBtn.disabled = false;

      if (error) {
        alertEl.textContent = error;
        alertEl.classList.remove("hidden");
      } else {
        alertEl.textContent = "Success! Password reset email sent. Check your inbox.";
        alertEl.classList.remove("hidden");
        alertEl.style.backgroundColor = "rgba(46, 213, 115, 0.1)";
        alertEl.style.color = "#2ed573";
        alertEl.style.borderColor = "rgba(46, 213, 115, 0.3)";
        setTimeout(() => {
          // Go back to login automatically
          resetPasswordForm.classList.add("hidden");
          if (authTabs) authTabs.classList.remove("hidden");
          loginForm.classList.remove("hidden");
          alertEl.classList.add("hidden");
          alertEl.style = ""; // reset styles
        }, 3000);
      }
    };
  }

  const changePasswordForm = document.getElementById("changePasswordForm");
  const cancelCpBtn = document.getElementById("cancelCpBtn");

  if (cancelCpBtn) {
    cancelCpBtn.onclick = (e) => {
      e.preventDefault();
      closeAuthModal();
    };
  }

  if (changePasswordForm) {
    changePasswordForm.onsubmit = async (e) => {
      e.preventDefault();
      const newVal = document.getElementById("cpNewModal").value;
      const confVal = document.getElementById("cpConfirmModal").value;
      const alertEl = document.getElementById("cpAlert");
      const submitBtn = document.getElementById("cpSubmitBtn");

      alertEl.classList.add("hidden");
      alertEl.textContent = "";

      if (!newVal || !confVal) {
        alertEl.textContent = "All fields are required.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
        return;
      }
      if (newVal !== confVal) {
        alertEl.textContent = "New passwords do not match.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
        return;
      }
      if (newVal.length < 6) {
        alertEl.textContent = "New password must be at least 6 characters.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
        return;
      }

      const origText = submitBtn.innerHTML;
      submitBtn.innerHTML = "<ion-icon name='hourglass-outline'></ion-icon> Updating...";
      submitBtn.disabled = true;

      if (window.CW_API?.updateUserPassword) {
        const { success, error } = await window.CW_API.updateUserPassword(newVal);
        if (!success) {
          alertEl.textContent = error || "Failed to update password.";
          alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
          alertEl.classList.remove("hidden");
        } else {
          alertEl.textContent = "Password updated successfully!";
          alertEl.style = "background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); margin-bottom: 1rem;";
          alertEl.classList.remove("hidden");

          setTimeout(() => {
            closeAuthModal();
            alertEl.classList.add("hidden");
            changePasswordForm.reset();
            showToast("Password updated securely!");
          }, 2000);
        }
      } else {
        alertEl.textContent = "Authentication service unavailable.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
      }

      submitBtn.innerHTML = origText;
      submitBtn.disabled = false;
    };
  }

  // Recovery Password Form Submit
  const recoveryPasswordForm = document.getElementById("recoveryPasswordForm");
  if (recoveryPasswordForm) {
    recoveryPasswordForm.onsubmit = async (e) => {
      e.preventDefault();
      const newVal = document.getElementById("recoveryNewModal").value.trim();
      const confirmVal = document.getElementById("recoveryConfirmModal").value.trim();
      const alertEl = document.getElementById("recoveryAlertModal");
      const submitBtn = recoveryPasswordForm.querySelector("button[type='submit']");

      if (newVal !== confirmVal) {
        alertEl.textContent = "Passwords do not match.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
        return;
      }
      if (newVal.length < 6) {
        alertEl.textContent = "New password must be at least 6 characters.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
        return;
      }

      const origText = submitBtn.innerHTML;
      submitBtn.innerHTML = "<ion-icon name='hourglass-outline'></ion-icon> Updating...";
      submitBtn.disabled = true;

      if (window.CW_API?.updateUserPassword) {
        const { success, error } = await window.CW_API.updateUserPassword(newVal);
        if (!success) {
          alertEl.textContent = error || "Failed to update password.";
          alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
          alertEl.classList.remove("hidden");
        } else {
          alertEl.textContent = "Password updated successfully!";
          alertEl.style = "background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); margin-bottom: 1rem;";
          alertEl.classList.remove("hidden");

          setTimeout(async () => {
            if (window.CW_API) await window.CW_API.signOut();
            closeAuthModal();
            alertEl.classList.add("hidden");
            recoveryPasswordForm.reset();
            showToast("Password updated! Please log in again.");

            // Re-open auth modal to login form
            setTimeout(() => {
              openAuthModal();
              document.querySelectorAll(".auth-form").forEach((form) => form.classList.add("hidden"));
              document.getElementById("loginForm").classList.remove("hidden");
            }, 300);
          }, 2000);
        }
      } else {
        alertEl.textContent = "Authentication service unavailable.";
        alertEl.style = "background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); margin-bottom: 1rem;";
        alertEl.classList.remove("hidden");
      }

      submitBtn.innerHTML = origText;
      submitBtn.disabled = false;
    };
  }

  // Detect Supabase Password Recovery Flow
  const handleRecoveryFlow = () => {
    openAuthModal();
    const authTabs = document.querySelector(".auth-tabs");
    if (authTabs) authTabs.classList.add("hidden");
    document.querySelectorAll(".auth-form").forEach((form) => form.classList.add("hidden"));
    if (recoveryPasswordForm) recoveryPasswordForm.classList.remove("hidden");
  };

  window.addEventListener("cw:passwordRecovery", handleRecoveryFlow);

  // Check if we missed the event due to race conditions on load, or if Supabase event failed
  if (window.CW_PENDING_RECOVERY || window.location.hash.includes("type=recovery")) {
    handleRecoveryFlow();
  }

  // ── Progressive Login Lockout (3 failed tries -> 5m -> 10m -> 20m -> 30m -> 60m) ──
  const CW_LOCKOUT_KEY = "cw_login_lockout_v1";
  const CW_MAX_LOGIN_ATTEMPTS = 3;
  const CW_LOCKOUT_MINUTES = [5, 10, 20, 30, 60];
  let _cwLockoutInterval = null;

  function cwReadLockoutStore() {
    try {
      const raw = localStorage.getItem(CW_LOCKOUT_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function cwWriteLockoutStore(store) {
    try {
      localStorage.setItem(CW_LOCKOUT_KEY, JSON.stringify(store));
    } catch (e) {}
  }

  function cwGetLockoutRecord(email) {
    const key = String(email || "").trim().toLowerCase() || "_default";
    const store = cwReadLockoutStore();
    return store[key] || { fails: 0, lockLevel: 0, lockedUntil: 0 };
  }

  function cwSetLockoutRecord(email, rec) {
    const key = String(email || "").trim().toLowerCase() || "_default";
    const store = cwReadLockoutStore();
    store[key] = rec;
    cwWriteLockoutStore(store);
  }

  function cwClearLockoutRecord(email) {
    const key = String(email || "").trim().toLowerCase() || "_default";
    const store = cwReadLockoutStore();
    if (store[key]) {
      delete store[key];
      cwWriteLockoutStore(store);
    }
    if (_cwLockoutInterval) {
      clearInterval(_cwLockoutInterval);
      _cwLockoutInterval = null;
    }
  }

  function cwFormatLockoutRemaining(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function cwStartLockoutCountdown(email) {
    if (_cwLockoutInterval) {
      clearInterval(_cwLockoutInterval);
      _cwLockoutInterval = null;
    }
    const alertEl = document.getElementById("loginAlert");
    const submitBtn = loginForm.querySelector("button[type='submit']");

    const tick = () => {
      const rec = cwGetLockoutRecord(email);
      const rem = (rec.lockedUntil || 0) - Date.now();
      if (rem <= 0) {
        if (_cwLockoutInterval) {
          clearInterval(_cwLockoutInterval);
          _cwLockoutInterval = null;
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Continue";
        }
        if (alertEl && alertEl.dataset.cwLockout === "1") {
          alertEl.dataset.cwLockout = "";
          alertEl.textContent = "";
          alertEl.classList.add("hidden");
        }
        return false;
      }
      const timeText = cwFormatLockoutRemaining(rem);
      if (alertEl) {
        alertEl.dataset.cwLockout = "1";
        alertEl.textContent = `Too many failed login attempts. Your account sign-in is locked for ${timeText}.`;
        alertEl.classList.remove("hidden");
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = `Locked (${timeText})`;
      }
      return true;
    };

    if (tick()) {
      _cwLockoutInterval = setInterval(tick, 1000);
    }
  }

  const loginEmailInputEl = document.getElementById("loginEmail");
  if (loginEmailInputEl) {
    const syncEmailLockout = () => {
      const val = loginEmailInputEl.value.trim();
      if (!val) return;
      const rec = cwGetLockoutRecord(val);
      if (rec.lockedUntil && rec.lockedUntil > Date.now()) {
        cwStartLockoutCountdown(val);
      } else if (_cwLockoutInterval) {
        clearInterval(_cwLockoutInterval);
        _cwLockoutInterval = null;
        const submitBtn = loginForm.querySelector("button[type='submit']");
        const alertEl = document.getElementById("loginAlert");
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Continue"; }
        if (alertEl && alertEl.dataset.cwLockout === "1") {
          alertEl.dataset.cwLockout = "";
          alertEl.textContent = "";
          alertEl.classList.add("hidden");
        }
      }
    };
    loginEmailInputEl.addEventListener("input", syncEmailLockout);
    loginEmailInputEl.addEventListener("blur", syncEmailLockout);
  }

  // Login Submit — Custom Backend API
  loginForm.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value.trim();
    const emailErr = document.getElementById("loginEmailError");
    const passErr = document.getElementById("loginPasswordError");
    const alertEl = document.getElementById("loginAlert");
    const submitBtn = loginForm.querySelector("button[type='submit']");

    emailErr.textContent = "";
    passErr.textContent = "";
    alertEl.dataset.cwLockout = "";
    alertEl.classList.add("hidden");
    alertEl.textContent = "";

    // Check active lockout BEFORE validating/calling backend
    const activeRec = cwGetLockoutRecord(email);
    if (activeRec.lockedUntil && activeRec.lockedUntil > Date.now()) {
      cwStartLockoutCountdown(email);
      return;
    }

    let valid = true;

    if (!email || !email.includes("@")) {
      emailErr.textContent = "Please enter a valid email address";
      valid = false;
    }
    if (pass.length < 6) {
      passErr.textContent = "Password must be at least 6 characters long";
      valid = false;
    }
    if (!valid) return;

    // Show loading state
    submitBtn.textContent = "Signing in...";
    submitBtn.disabled = true;

    const turnstileToken = document.querySelector('#loginForm [name="cf-turnstile-response"]')?.value;
    if (!turnstileToken) {
      alertEl.textContent = "Please complete the CAPTCHA.";
      alertEl.classList.remove("hidden");
      submitBtn.textContent = "Continue";
      submitBtn.disabled = false;
      return;
    }
    if (!window.CW_API) {
      alertEl.textContent = "Authentication service not ready. Please refresh the page and try again.";
      alertEl.classList.remove("hidden");
      submitBtn.textContent = "Continue";
      submitBtn.disabled = false;
      return;
    }

    // Mark that this is a real login action so cw:authChanged knows to reload
    sessionStorage.setItem("cw_loginPending", "1");
    const { user, mfaRequired, factorId, error } = await window.CW_API.signIn(email, pass, turnstileToken);
    if (error) {
      sessionStorage.removeItem("cw_loginPending"); // clear flag on error
      const rec = cwGetLockoutRecord(email);
      rec.fails = (rec.fails || 0) + 1;

      if (rec.fails >= CW_MAX_LOGIN_ATTEMPTS) {
        const mins = CW_LOCKOUT_MINUTES[Math.min(rec.lockLevel || 0, CW_LOCKOUT_MINUTES.length - 1)];
        rec.lockLevel = (rec.lockLevel || 0) + 1;
        rec.fails = 0;
        rec.lockedUntil = Date.now() + mins * 60 * 1000;
        cwSetLockoutRecord(email, rec);
        cwStartLockoutCountdown(email);
        return;
      }

      cwSetLockoutRecord(email, rec);
      const remaining = CW_MAX_LOGIN_ATTEMPTS - rec.fails;
      const nextMins = CW_LOCKOUT_MINUTES[Math.min(rec.lockLevel || 0, CW_LOCKOUT_MINUTES.length - 1)];
      alertEl.textContent = `${error} (${remaining} ${remaining === 1 ? "attempt" : "attempts"} left before a ${nextMins}-minute lockout.)`;
      alertEl.classList.remove("hidden");
      submitBtn.textContent = "Continue";
      submitBtn.disabled = false;
      return;
    }
    cwClearLockoutRecord(email);
    if (mfaRequired && factorId) {
      state.pendingMfaFactorId = factorId;
      const authTabs = document.querySelector(".auth-tabs");
      if (authTabs) authTabs.classList.add("hidden");
      document.querySelectorAll(".auth-form").forEach((f) => f.classList.add("hidden"));
      const mfaForm = document.getElementById("mfaVerifyForm");
      const mfaCodeInput = document.getElementById("mfaCodeInput");
      const mfaAlert = document.getElementById("mfaAlert");
      if (mfaAlert) { mfaAlert.classList.add("hidden"); mfaAlert.textContent = ""; }
      if (mfaForm) mfaForm.classList.remove("hidden");
      if (mfaCodeInput) {
        mfaCodeInput.value = "";
        setTimeout(() => mfaCodeInput.focus(), 60);
      }
      submitBtn.innerHTML = 'Continue';
      submitBtn.disabled = false;
      return;
    }
    // As a fallback, also manually save user and update UI in case the event fires late.
    if (user) {
      saveUser(user);
      renderUserBadge();
      if (typeof renderVipBadges === 'function') renderVipBadges();
      updateWatchlistBadge();
    }
    closeAuthModal();
    showToast(`Welcome back!`);
    submitBtn.innerHTML = '<ion-icon name="log-in-outline"></ion-icon> Sign In';
    submitBtn.disabled = false;
  };

  // Passkey One-Tap Sign-In Button
  const passkeyLoginBtn = document.getElementById("passkeyLoginBtn");
  if (passkeyLoginBtn) {
    passkeyLoginBtn.onclick = async () => {
      const alertEl = document.getElementById("loginAlert");
      if (alertEl) { alertEl.classList.add("hidden"); alertEl.textContent = ""; }
      if (!window.CW_API || typeof window.CW_API.signInWithPasskey !== "function") {
        if (alertEl) {
          alertEl.textContent = "Passkey sign-in is not available in this browser.";
          alertEl.classList.remove("hidden");
        }
        return;
      }
      const origHtml = passkeyLoginBtn.innerHTML;
      passkeyLoginBtn.disabled = true;
      passkeyLoginBtn.innerHTML = `<span>Waiting for passkey…</span>`;
      sessionStorage.setItem("cw_loginPending", "1");
      const { user, error } = await window.CW_API.signInWithPasskey();
      passkeyLoginBtn.disabled = false;
      passkeyLoginBtn.innerHTML = origHtml;
      if (error) {
        sessionStorage.removeItem("cw_loginPending");
        if (alertEl) {
          alertEl.textContent = error;
          alertEl.classList.remove("hidden");
        }
        return;
      }
      if (user) {
        saveUser(user);
        renderUserBadge();
        if (typeof renderVipBadges === "function") renderVipBadges();
        updateWatchlistBadge();
      }
      closeAuthModal();
      showToast("Signed in with Passkey");
    };
  }

  // Two-Factor (TOTP) Login Verification Form
  const mfaVerifyForm = document.getElementById("mfaVerifyForm");
  const mfaBackBtn = document.getElementById("mfaBackToLoginBtn");
  if (mfaBackBtn) {
    mfaBackBtn.onclick = async () => {
      state.pendingMfaFactorId = null;
      sessionStorage.removeItem("cw_loginPending");
      if (window.CW_API) {
        try { await window.CW_API.signOut(); } catch (e) {}
      }
      const authTabs = document.querySelector(".auth-tabs");
      if (authTabs) authTabs.classList.remove("hidden");
      document.querySelectorAll(".auth-form").forEach((f) => f.classList.add("hidden"));
      if (loginForm) loginForm.classList.remove("hidden");
    };
  }

  if (mfaVerifyForm) {
    mfaVerifyForm.onsubmit = async (e) => {
      e.preventDefault();
      const codeInput = document.getElementById("mfaCodeInput");
      const mfaAlert = document.getElementById("mfaAlert");
      const mfaSubmitBtn = document.getElementById("mfaSubmitBtn");
      const code = (codeInput ? codeInput.value : "").replace(/\D+/g, "");
      if (mfaAlert) { mfaAlert.classList.add("hidden"); mfaAlert.textContent = ""; }
      if (code.length !== 6) {
        if (mfaAlert) {
          mfaAlert.textContent = "Enter the 6-digit code from your authenticator app.";
          mfaAlert.classList.remove("hidden");
        }
        return;
      }
      if (!state.pendingMfaFactorId || !window.CW_API) {
        if (mfaAlert) {
          mfaAlert.textContent = "Session expired. Please sign in again.";
          mfaAlert.classList.remove("hidden");
        }
        return;
      }
      if (mfaSubmitBtn) {
        mfaSubmitBtn.disabled = true;
        mfaSubmitBtn.textContent = "Verifying…";
      }
      const { user, error } = await window.CW_API.verifyTotp(state.pendingMfaFactorId, code);
      if (mfaSubmitBtn) {
        mfaSubmitBtn.disabled = false;
        mfaSubmitBtn.textContent = "Verify & Sign In";
      }
      if (error) {
        if (mfaAlert) {
          mfaAlert.textContent = error;
          mfaAlert.classList.remove("hidden");
        }
        if (codeInput) { codeInput.value = ""; codeInput.focus(); }
        return;
      }
      state.pendingMfaFactorId = null;
      if (user) {
        saveUser(user);
        renderUserBadge();
        if (typeof renderVipBadges === "function") renderVipBadges();
        updateWatchlistBadge();
      }
      closeAuthModal();
      showToast("Verified — welcome back!");
    };
  }

  // ── Account Security Modal (Passkeys & 2FA Management) ──
  const securityModal = document.getElementById("securityModal");
  const closeSecBtn = document.getElementById("closeSecurityModalBtn");

  function setSecMessage(elId, text, tone = "info") {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!text) {
      el.classList.add("hidden");
      el.textContent = "";
      return;
    }
    el.textContent = text;
    el.className = `sec-inline-msg sec-msg-${tone}`;
    el.classList.remove("hidden");
  }

  async function refreshSecurityModal() {
    if (!window.CW_API) return;
    setSecMessage("secPasskeyMsg", "");
    setSecMessage("secMfaMsg", "");

    // 1. Refresh Passkeys
    const pkBadge = document.getElementById("secPasskeyBadge");
    const pkList = document.getElementById("secPasskeyList");
    const pkRes = await window.CW_API.listPasskeys();
    if (pkBadge) {
      if (pkRes.disabled) {
        pkBadge.textContent = "Dashboard setup needed";
        pkBadge.className = "sec-status-pill sec-pill-warn";
      } else if (pkRes.passkeys.length > 0) {
        pkBadge.textContent = `${pkRes.passkeys.length} active`;
        pkBadge.className = "sec-status-pill sec-pill-on";
      } else {
        pkBadge.textContent = "Not set up";
        pkBadge.className = "sec-status-pill";
      }
    }
    if (pkList) {
      if (pkRes.passkeys.length > 0) {
        pkList.classList.remove("hidden");
        pkList.innerHTML = pkRes.passkeys.map((pk, idx) => {
          const id = pk.id || pk.credential_id || "";
          const name = pk.friendly_name || pk.name || `Passkey ${idx + 1}`;
          const created = pk.created_at ? new Date(pk.created_at).toLocaleDateString() : "";
          return `
            <div class="sec-factor-row">
              <div>
                <div class="sec-factor-name">${name}</div>
                <div class="sec-factor-meta">${created ? `Added ${created}` : "Active passkey"}</div>
              </div>
              <button type="button" class="sec-btn sec-btn-text" data-del-passkey="${id}">Remove</button>
            </div>
          `;
        }).join("");
        pkList.querySelectorAll("[data-del-passkey]").forEach((btn) => {
          btn.onclick = async () => {
            const id = btn.dataset.delPasskey;
            if (!id) return;
            btn.disabled = true;
            btn.textContent = "Removing…";
            const { error } = await window.CW_API.deletePasskey(id);
            if (error) {
              setSecMessage("secPasskeyMsg", error, "error");
              btn.disabled = false;
              btn.textContent = "Remove";
              return;
            }
            showToast("Passkey removed");
            refreshSecurityModal();
          };
        });
      } else {
        pkList.innerHTML = "";
        pkList.classList.add("hidden");
      }
    }

    // 2. Refresh 2FA (TOTP)
    const mfaBadge = document.getElementById("secMfaBadge");
    const mfaIdle = document.getElementById("secMfaIdleView");
    const mfaSetup = document.getElementById("secMfaSetupView");
    const mfaActive = document.getElementById("secMfaActiveView");
    const mfaFactorName = document.getElementById("secMfaFactorName");
    const mfaDisableBtn = document.getElementById("secMfaDisableBtn");

    if (mfaSetup) mfaSetup.classList.add("hidden");
    state.enrollingMfaFactorId = null;

    const mfaStatus = await window.CW_API.getMfaStatus();
    if (mfaStatus.verifiedFactors.length > 0) {
      const activeFactor = mfaStatus.verifiedFactors[0];
      if (mfaBadge) {
        mfaBadge.textContent = "Enabled";
        mfaBadge.className = "sec-status-pill sec-pill-on";
      }
      if (mfaIdle) mfaIdle.classList.add("hidden");
      if (mfaActive) mfaActive.classList.remove("hidden");
      if (mfaFactorName) mfaFactorName.textContent = activeFactor.friendly_name || "Authenticator App";
      if (mfaDisableBtn) {
        mfaDisableBtn.onclick = async () => {
          if (!confirm("Disable two-factor authentication on your account?")) return;
          mfaDisableBtn.disabled = true;
          mfaDisableBtn.textContent = "Disabling…";
          const { error } = await window.CW_API.unenrollMfaFactor(activeFactor.id);
          mfaDisableBtn.disabled = false;
          mfaDisableBtn.textContent = "Disable 2FA";
          if (error) {
            setSecMessage("secMfaMsg", error, "error");
            return;
          }
          showToast("Two-factor authentication disabled");
          refreshSecurityModal();
        };
      }
    } else {
      if (mfaBadge) {
        mfaBadge.textContent = "Off";
        mfaBadge.className = "sec-status-pill";
      }
      if (mfaActive) mfaActive.classList.add("hidden");
      if (mfaIdle) mfaIdle.classList.remove("hidden");
    }
  }

  function closeSecurityModal() {
    if (!securityModal) return;
    securityModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function openSecurityModal() {
    if (!securityModal) return;
    if (!state.user) {
      openAuthModal();
      return;
    }
    securityModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    refreshSecurityModal();
  }
  window.openSecurityModal = openSecurityModal;

  const signOutAllBtn = document.getElementById("secSignOutAllBtn");
  if (signOutAllBtn) {
    signOutAllBtn.onclick = async () => {
      if (!confirm("Sign out of CineWatch on this device and all other phones/browsers?")) return;
      signOutAllBtn.disabled = true;
      signOutAllBtn.innerHTML = "<span>Signing out…</span>";
      setSecMessage("secSessionsMsg", "", "");
      const { error } = await window.CW_API.signOutAllDevices();
      signOutAllBtn.disabled = false;
      signOutAllBtn.innerHTML = "<span>Sign out all devices</span>";
      if (error) {
        setSecMessage("secSessionsMsg", error, "error");
        return;
      }
      closeSecurityModal();
      showToast("Signed out from all devices.");
    };
  }
  window.closeSecurityModal = closeSecurityModal;

  if (closeSecBtn) closeSecBtn.onclick = closeSecurityModal;
  if (securityModal) {
    securityModal.onclick = (e) => {
      if (e.target === securityModal) closeSecurityModal();
    };
  }

  const addPasskeyBtn = document.getElementById("secAddPasskeyBtn");
  if (addPasskeyBtn) {
    addPasskeyBtn.onclick = async () => {
      if (!window.CW_API) return;
      setSecMessage("secPasskeyMsg", "");
      const orig = addPasskeyBtn.innerHTML;
      addPasskeyBtn.disabled = true;
      addPasskeyBtn.innerHTML = "<span>Waiting for device…</span>";
      const deviceLabel = navigator.platform ? `${navigator.platform} Passkey` : "My Passkey";
      const { error } = await window.CW_API.registerPasskey(deviceLabel);
      addPasskeyBtn.disabled = false;
      addPasskeyBtn.innerHTML = orig;
      if (error) {
        setSecMessage("secPasskeyMsg", error, "error");
        return;
      }
      setSecMessage("secPasskeyMsg", "Passkey added! You can now sign in with Face ID, Touch ID, or Windows Hello.", "success");
      showToast("Passkey added successfully");
      refreshSecurityModal();
    };
  }

  const mfaStartBtn = document.getElementById("secMfaStartBtn");
  const mfaCancelSetupBtn = document.getElementById("secMfaCancelSetupBtn");
  const mfaConfirmBtn = document.getElementById("secMfaConfirmBtn");
  const mfaCopySecretBtn = document.getElementById("secMfaCopySecretBtn");

  if (mfaStartBtn) {
    mfaStartBtn.onclick = async () => {
      if (!window.CW_API) return;
      setSecMessage("secMfaMsg", "");
      mfaStartBtn.disabled = true;
      const orig = mfaStartBtn.innerHTML;
      mfaStartBtn.innerHTML = "<span>Generating QR code…</span>";
      const { data, error } = await window.CW_API.enrollTotp("CineWatch Authenticator");
      mfaStartBtn.disabled = false;
      mfaStartBtn.innerHTML = orig;
      if (error || !data) {
        setSecMessage("secMfaMsg", error || "Could not start 2FA setup.", "error");
        return;
      }
      state.enrollingMfaFactorId = data.id;
      const qrImg = document.getElementById("secMfaQrImg");
      const secretEl = document.getElementById("secMfaSecretCode");
      const verifyInput = document.getElementById("secMfaVerifyCode");
      const mfaIdle = document.getElementById("secMfaIdleView");
      const mfaSetup = document.getElementById("secMfaSetupView");
      if (qrImg) qrImg.src = data.qrCode;
      if (secretEl) secretEl.textContent = data.secret;
      if (verifyInput) verifyInput.value = "";
      if (mfaIdle) mfaIdle.classList.add("hidden");
      if (mfaSetup) mfaSetup.classList.remove("hidden");
      if (verifyInput) setTimeout(() => verifyInput.focus(), 60);
    };
  }

  if (mfaCopySecretBtn) {
    mfaCopySecretBtn.onclick = async () => {
      const secretEl = document.getElementById("secMfaSecretCode");
      const val = secretEl ? secretEl.textContent.trim() : "";
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        mfaCopySecretBtn.textContent = "Copied";
        setTimeout(() => { mfaCopySecretBtn.textContent = "Copy"; }, 1800);
      } catch (e) {}
    };
  }

  if (mfaCancelSetupBtn) {
    mfaCancelSetupBtn.onclick = async () => {
      if (state.enrollingMfaFactorId && window.CW_API) {
        try { await window.CW_API.unenrollMfaFactor(state.enrollingMfaFactorId); } catch (e) {}
      }
      state.enrollingMfaFactorId = null;
      refreshSecurityModal();
    };
  }

  if (mfaConfirmBtn) {
    mfaConfirmBtn.onclick = async () => {
      const verifyInput = document.getElementById("secMfaVerifyCode");
      const code = (verifyInput ? verifyInput.value : "").replace(/\D+/g, "");
      if (code.length !== 6) {
        setSecMessage("secMfaMsg", "Enter the 6-digit code shown in your authenticator app.", "error");
        return;
      }
      if (!state.enrollingMfaFactorId || !window.CW_API) return;
      mfaConfirmBtn.disabled = true;
      mfaConfirmBtn.textContent = "Verifying…";
      const { error } = await window.CW_API.verifyTotp(state.enrollingMfaFactorId, code);
      mfaConfirmBtn.disabled = false;
      mfaConfirmBtn.textContent = "Enable 2FA";
      if (error) {
        setSecMessage("secMfaMsg", error, "error");
        return;
      }
      state.enrollingMfaFactorId = null;
      showToast("Two-factor authentication enabled!");
      await refreshSecurityModal();
      setSecMessage("secMfaMsg", "Two-factor authentication is now active on your account.", "success");
    };
  }

  // Signup Submit — Firebase Authentication
  signupForm.onsubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const pass = document.getElementById("signupPassword").value.trim();
    const nameErr = document.getElementById("signupNameError");
    const emailErr = document.getElementById("signupEmailError");
    const passErr = document.getElementById("signupPasswordError");
    const alertEl = document.getElementById("signupAlert");
    const submitBtn = signupForm.querySelector("button[type='submit']");

    nameErr.textContent = "";
    emailErr.textContent = "";
    passErr.textContent = "";
    alertEl.classList.add("hidden");
    alertEl.textContent = "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let valid = true;

    if (name.length < 2) {
      nameErr.textContent = "Please enter your name";
      valid = false;
    }
    if (!emailRegex.test(email)) {
      emailErr.textContent = "Please enter a valid email address";
      valid = false;
    }

    const isLength = pass.length >= 8;
    const isCapital = /[A-Z]/.test(pass);
    const isLower = /[a-z]/.test(pass);
    const isNumber = /[0-9]/.test(pass);
    const isSymbol = /[^A-Za-z0-9]/.test(pass);

    if (!isLength || !isCapital || !isLower || !isNumber || !isSymbol) {
      passErr.textContent = "Password must be 8+ characters with uppercase, lowercase, number, and symbol.";
      valid = false;
    } else {
      const lowPass = pass.toLowerCase();
      const emailPrefix = (email.split("@")[0] || "").toLowerCase();
      const lowName = name.toLowerCase();
      const commonWeak = ["password", "12345678", "qwerty", "admin123", "cinewatch", "letmein", "welcome1", "iloveyou", "abc12345"];
      if (commonWeak.some((w) => lowPass.includes(w))) {
        passErr.textContent = "This password is too common. Please choose a more unique password.";
        valid = false;
      } else if ((emailPrefix.length >= 4 && lowPass.includes(emailPrefix)) || (lowName.length >= 4 && lowPass.includes(lowName))) {
        passErr.textContent = "Password should not contain your name or email address.";
        valid = false;
      }
    }
    if (!valid) return;

    // Show loading state
    submitBtn.textContent = "Creating Account...";
    submitBtn.disabled = true;

    const turnstileToken = document.querySelector('#signupForm [name="cf-turnstile-response"]')?.value;
    if (!turnstileToken) {
      alertEl.textContent = "Please complete the CAPTCHA.";
      alertEl.classList.remove("hidden");
      submitBtn.innerHTML = '<ion-icon name="person-add-outline"></ion-icon> Create Account';
      submitBtn.disabled = false;
      return;
    }

    if (window.CW_API) {
      // Mark that this is a real sign-up action so cw:authChanged knows to reload
      sessionStorage.setItem("cw_loginPending", "1");
      const { user, needsConfirmation, error } = await window.CW_API.signUp(name, email, pass, turnstileToken);
      if (error) {
        sessionStorage.removeItem("cw_loginPending"); // clear flag on error
        alertEl.textContent = error;
        alertEl.classList.remove("hidden");
        submitBtn.innerHTML = '<ion-icon name="person-add-outline"></ion-icon> Create Account';
        submitBtn.disabled = false;
        return;
      }
      if (needsConfirmation || !user) {
        sessionStorage.removeItem("cw_loginPending");
        closeAuthModal();
        showToast(`Account created! Check ${email} to confirm your email, then sign in.`);
        submitBtn.innerHTML = '<ion-icon name="person-add-outline"></ion-icon> Create Account';
        submitBtn.disabled = false;
        return;
      }
      // Update UI immediately after successful signup
      saveUser(user);
      renderUserBadge();
      if (typeof renderVipBadges === 'function') renderVipBadges();
      updateWatchlistBadge();
      closeAuthModal();
      showToast(`Welcome to CineWatch ${name}!`);
    }
    submitBtn.innerHTML = '<ion-icon name="person-add-outline"></ion-icon> Create Account';
    submitBtn.disabled = false;
  };

  // Explore buttons in empty states
  if (document.getElementById("exploreBtn")) {
    document.getElementById("exploreBtn").onclick = () => {
      switchView("movies");
    };
  }
  if (document.getElementById("exploreContinueBtn")) {
    document.getElementById("exploreContinueBtn").onclick = () => {
      switchView("movies");
    };
  }

  // ── Mobile Menu ──
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenuOverlay = document.getElementById("mobileMenuOverlay");
  const mobileMenuCloseBtn = document.getElementById("mobileMenuCloseBtn");

  function openMobileMenu() {
    mobileMenuOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeMobileMenu() {
    mobileMenuOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openMobileMenu);
  if (mobileMenuCloseBtn) mobileMenuCloseBtn.addEventListener("click", closeMobileMenu);

  // Close when tapping the dark backdrop (outside the menu panel)
  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener("click", (e) => {
      if (e.target === mobileMenuOverlay) closeMobileMenu();
    });
  }

  // Mobile nav link clicks – switch view and close menu
  document.querySelectorAll(".mobile-nav-links .nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const view = link.dataset.view;
      if (view) switchView(view);
      closeMobileMenu();
    });
  });

  // Mobile search: mirror typing into the main search input and trigger its event
  const mobileSearchInput = document.getElementById("mobileSearchInput");
  const mainSearchInput = document.getElementById("searchInput");
  if (mobileSearchInput && mainSearchInput) {
    mobileSearchInput.addEventListener("input", () => {
      mainSearchInput.value = mobileSearchInput.value;
      mainSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
      closeMobileMenu();
    });
  }

  // Fullscreen button — wired once at init so it always works (movies + series)
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  if (fullscreenBtn && !fullscreenBtn.dataset.fsBound) {
    fullscreenBtn.dataset.fsBound = "1";
    fullscreenBtn.addEventListener("mousedown", (e) => {
      e.preventDefault(); // keep document focus so requestFullscreen() fires reliably on PC
      e.stopPropagation();
      toggleFullscreen();
    });
  }

  ["fullscreenchange", "webkitfullscreenchange"].forEach((evt) => {
    document.addEventListener(evt, updateFullscreenIcon);
  });

  // Keyboard Shortcuts (Space for Play/Pause, F for Fullscreen, ESC to close player)
  document.addEventListener("keydown", (e) => {
    const videoModal = document.getElementById("videoModal");
    if (!videoModal.classList.contains("hidden")) {
      if (e.key === "Escape") {
        closeVideoPlayer();
      } else if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        const video = document.getElementById("videoElement");
        if (video.paused) video.play();
        else video.pause();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      }
    }
  });

  // Video Player Idle State (fade out header and controls on inactivity)
  const videoContainer = document.querySelector(".video-container");
  let idleTimer;

  function resetIdleTimer() {
    if (!videoContainer) return;
    videoContainer.classList.remove("idle");
    clearTimeout(idleTimer);

    // Only set idle timer if video modal is open
    const videoModal = document.getElementById("videoModal");
    if (videoModal && !videoModal.classList.contains("hidden")) {
      idleTimer = setTimeout(() => {
        videoContainer.classList.add("idle");
      }, 7000); // 7 seconds inactivity
    }
  }

  if (videoContainer) {
    videoContainer.addEventListener("mousemove", resetIdleTimer);
    videoContainer.addEventListener("mousedown", resetIdleTimer);
    videoContainer.addEventListener("touchstart", resetIdleTimer);
    videoContainer.addEventListener("mouseleave", () => {
      const videoModal = document.getElementById("videoModal");
      if (videoModal && !videoModal.classList.contains("hidden")) {
        // Short delay so clicks near the edge still register before controls disappear
        idleTimer = setTimeout(() => {
          videoContainer.classList.add("idle");
        }, 2000);
      }
    });
  }

  // ==========================================
  // MOUSE THUMB 4 (BACK) & POPSTATE NAVIGATION
  // ==========================================

  function handleGoBack() {
    // 1. If Video Player is open, close it and return to movie/series info
    const videoModal = document.getElementById("videoModal");
    const playerModal = document.getElementById("playerModal");
    const isVideoOpen = (videoModal && !videoModal.classList.contains("hidden")) ||
                        (playerModal && !playerModal.classList.contains("hidden"));
    if (isVideoOpen) {
      if (typeof closeVideoPlayer === "function") {
        closeVideoPlayer();
        return true;
      }
    }

    // 2. If Details view is open, close it and return smoothly to previous section
    const detailsSection = document.getElementById("detailsSection");
    if (state.activeView === "details" || (detailsSection && !detailsSection.classList.contains("hidden"))) {
      const closeBtn = document.getElementById("closeDetailsBtn");
      if (closeBtn) {
        closeBtn.click();
        return true;
      }
    }

    // 3. If Search modal is open, close it
    const searchModal = document.getElementById("searchModal");
    if (searchModal && !searchModal.classList.contains("hidden")) {
      if (typeof closeSearchModal === "function") closeSearchModal();
      else searchModal.classList.add("hidden");
      document.body.style.overflow = "";
      return true;
    }

    // 4. If AI Assistant modal is open, close it
    const aiModal = document.getElementById("aiModal");
    if (aiModal && !aiModal.classList.contains("hidden")) {
      aiModal.classList.add("hidden");
      document.body.style.overflow = "";
      return true;
    }

    // 5. If Report or Request Title modal is open, close it
    const reportModal = document.getElementById("reportModal");
    if (reportModal && !reportModal.classList.contains("hidden")) {
      reportModal.classList.add("hidden");
      document.body.style.overflow = "";
      return true;
    }

    const requestTitleModal = document.getElementById("requestTitleModal");
    if (requestTitleModal && !requestTitleModal.classList.contains("hidden")) {
      requestTitleModal.classList.add("hidden");
      document.body.style.overflow = "";
      return true;
    }

    // 6. If Auth modal is open, close it
    const authModal = document.getElementById("authModal");
    if (authModal && !authModal.classList.contains("hidden")) {
      if (typeof closeAuthModal === "function") closeAuthModal();
      else authModal.classList.add("hidden");
      document.body.style.overflow = "";
      return true;
    }

    // 7. If Account side panel is open, close it
    const accountPanel = document.getElementById("accountSidePanel");
    if (accountPanel && accountPanel.classList.contains("open")) {
      accountPanel.classList.remove("open");
      const overlay = document.getElementById("accountPanelOverlay");
      if (overlay) overlay.classList.remove("active");
      document.body.style.overflow = "";
      return true;
    }

    // 8. If Mobile menu is open, close it
    const mobileMenu = document.getElementById("mobileMenuOverlay");
    if (mobileMenu && mobileMenu.classList.contains("active")) {
      mobileMenu.classList.remove("active");
      document.body.style.overflow = "";
      return true;
    }

    // 9. Standard history navigation
    if (window.history.length > 1) {
      window.history.back();
      return true;
    } else if (state.activeView && state.activeView !== "home") {
      switchView("home");
      return true;
    }

    return false;
  }

  let _lastBackEventTime = 0;
  function triggerGoBack() {
    const now = Date.now();
    if (now - _lastBackEventTime < 350) return; // Prevent double trigger across mouseup & pointerup
    _lastBackEventTime = now;
    handleGoBack();
  }

  // Mouse Thumb 4 (Browser Back / XButton1 / button index 3) and Thumb 5 (Forward / button index 4) support
  window.addEventListener("mouseup", (e) => {
    if (e.button === 3) {
      e.preventDefault();
      e.stopPropagation();
      triggerGoBack();
    } else if (e.button === 4) {
      e.preventDefault();
      e.stopPropagation();
      window.history.forward();
    }
  }, true);

  window.addEventListener("pointerup", (e) => {
    if (e.button === 3) {
      e.preventDefault();
      e.stopPropagation();
      triggerGoBack();
    } else if (e.button === 4) {
      e.preventDefault();
      e.stopPropagation();
      window.history.forward();
    }
  }, true);

  window.addEventListener("auxclick", (e) => {
    if (e.button === 3) {
      e.preventDefault();
      e.stopPropagation();
      triggerGoBack();
    } else if (e.button === 4) {
      e.preventDefault();
      e.stopPropagation();
      window.history.forward();
    }
  }, true);

  // Global Popstate Handler (browser Back / Forward buttons & Alt+Left/Right)
  window.addEventListener("popstate", (e) => {
    const videoModal = document.getElementById("videoModal");
    const playerModal = document.getElementById("playerModal");
    if ((videoModal && !videoModal.classList.contains("hidden")) ||
        (playerModal && !playerModal.classList.contains("hidden"))) {
      if (typeof closeVideoPlayer === "function") {
        closeVideoPlayer();
        return;
      }
    }

    const params = new URLSearchParams(window.location.search);
    const deepLinkMovie = params.get('v');

    if (state.activeView === "details" && !deepLinkMovie) {
      const closeBtn = document.getElementById("closeDetailsBtn");
      if (closeBtn) {
        closeBtn.click();
        return;
      }
    } else if (deepLinkMovie && state.activeView !== "details") {
      const is4kPop = params.get('section') === '4k' || params.get('view') === '4k';
      openDetailsModal(deepLinkMovie, is4kPop ? true : false);
      return;
    }

    const targetSection = params.get('section') || params.get('view') || 'home';
    const popActor = params.get('actor') ? params.get('actor').trim() : null;
    if (targetSection === 'actors' && SECTION_VIEWS.includes('actors')) {
      if (state.activeView !== 'actors' || state.selectedActor !== popActor) {
        state.selectedActor = popActor;
        _performSwitchView('actors');
      }
    } else if (state.activeView !== targetSection && SECTION_VIEWS.includes(targetSection)) {
      if (targetSection !== 'actors') state.selectedActor = null;
      _performSwitchView(targetSection);
    }
  });
}


// ==========================================
// 6. UTILITY FUNCTIONS
// ==========================================

/**
 * Toggle fullscreen for the video container.
 * Works for both the native <video> player, iframe embeds, and standalone app.
 */
function toggleFullscreen() {
  if (window.electronAPI && typeof window.electronAPI.toggleFullscreen === "function") {
    window.electronAPI.toggleFullscreen();
  }

  const isFullscreen = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement
  );

  const fsTarget =
    document.getElementById("playerModal") ||
    document.getElementById("cwPlayerShell") ||
    document.getElementById("videoModal") ||
    document.querySelector(".video-container") ||
    document.documentElement;

  if (!isFullscreen) {
    if (fsTarget && fsTarget.requestFullscreen) {
      fsTarget.requestFullscreen().catch(() => {
        document.documentElement.requestFullscreen().catch(() => {});
      });
    } else if (fsTarget && fsTarget.webkitRequestFullscreen) {
      fsTarget.webkitRequestFullscreen();
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }
}

/** Update fullscreen button icons to reflect current state */
function updateFullscreenIcon() {
  const isFs = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement
  );

  const fsBtn = document.getElementById("fullscreenBtn");
  if (fsBtn) {
    const icon = fsBtn.querySelector("ion-icon") || document.getElementById("fullscreenIcon");
    if (icon) {
      icon.setAttribute("name", isFs ? "contract-outline" : "expand-outline");
    } else {
      fsBtn.innerHTML = `<ion-icon name="${isFs ? "contract-outline" : "expand-outline"}"></ion-icon>`;
    }
  }
}

function formatTime(seconds) {
  if (isNaN(seconds)) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const mm = m < 10 ? `0${m}` : m;
  const ss = s < 10 ? `0${s}` : s;
  return `${mm}:${ss}`;
}

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<ion-icon name="information-circle-outline" style="font-size: 1.2rem; color: white;"></ion-icon> <span>${msg}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Initialize on DOM ready — loads data from API then starts app

function setupCwSelectionListeners() {
  // Handlers are dynamically managed inside renderContinueWatchingPage
}

function safeInitMovieApp() {
  // Only run website initialization if the website DOM elements exist
  if (!document.getElementById("heroBanner") && !document.getElementById("appLoader")) {
    return;
  }
  initApp();
  trackVisit();
  setupCwSelectionListeners();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", safeInitMovieApp);
} else {
  safeInitMovieApp();
}

const ANIME_MAL_MAP = {
  '37854': 21,       // One Piece
  '12971': 813,      // Dragon Ball Z
  '236994': 56894,   // Dragon Ball DAIMA
  '62715': 30694,    // Dragon Ball Super
  '12697': 225,      // Dragon Ball GT
  '61709': 6033,     // Dragon Ball Z Kai
  '46260': 20,       // Naruto
  '31910': 1735,     // Naruto Shippuden
  '70881': 34566,    // Boruto: Naruto Next Generations
  '30984': 269,      // Bleach
  '65930': 31964,    // My Hero Academia
  '1429': 16498,     // Attack on Titan
  '85937': 38000,    // Demon Slayer
  '63926': 30276,    // One Punch Man
  '127532': 52299,   // Solo Leveling
  '95479': 40748,    // JUJUTSU KAISEN
  '114410': 44511,   // Chainsaw Man
  '13916': 1535,     // Death Note
  '46298': 11061,    // Hunter x Hunter
  '88803': 37521,    // Vinland Saga
  '131041': 49596,   // BLUE LOCK
  '60863': 20583,    // Haikyu!!
  '61374': 22319,    // Tokyo Ghoul
  '902': 481,        // Yu-Gi-Oh! Duel Monsters
  '12536': 482,      // Yu-Gi-Oh! GX
  '20695': 3972,     // Yu-Gi-Oh! 5D's
  '73223': 34572,    // Black Clover
  '63367': 63367,    // Dragon Ball Super: Beerus
  '37885': 37885,    // Super Dragon Ball Heroes
};

const ANIME_ANILIST_MAP = {
  '37854': 21,       // One Piece
  '12971': 813,      // Dragon Ball Z
  '236994': 170083,  // Dragon Ball DAIMA
  '62715': 21175,    // Dragon Ball Super
  '63367': 206814,   // Dragon Ball Super: Beerus
  '37885': 102352,   // Super Dragon Ball Heroes
  '12697': 225,      // Dragon Ball GT
  '61709': 6033,     // Dragon Ball Z Kai
  '46260': 20,       // Naruto
  '31910': 1735,     // Naruto Shippuden
  '70881': 97938,    // Boruto: Naruto Next Generations
  '30984': 269,      // Bleach
  '65930': 21459,    // My Hero Academia
  '1429': 16498,     // Attack on Titan
  '85937': 101922,   // Demon Slayer
  '63926': 21087,    // One Punch Man
  '127532': 151807,  // Solo Leveling
  '95479': 113415,   // JUJUTSU KAISEN
  '114410': 127230,  // Chainsaw Man
  '13916': 1535,     // Death Note
  '46298': 11061,    // Hunter x Hunter
  '88803': 101348,   // Vinland Saga
  '131041': 137822,  // BLUE LOCK
  '60863': 20464,    // Haikyu!!
  '61374': 20605,    // Tokyo Ghoul
  '902': 481,        // Yu-Gi-Oh! Duel Monsters
  '12536': 482,      // Yu-Gi-Oh! GX
  '20695': 3972,     // Yu-Gi-Oh! 5D's
  '73223': 97940,    // Black Clover
};

function getAnimeAniListId(refMovie, dataId) {
  if (refMovie?.anilistId) return refMovie.anilistId;
  const key = String(dataId || refMovie?.videoUrl || refMovie?.id || '');
  if (ANIME_ANILIST_MAP[key]) return ANIME_ANILIST_MAP[key];
  if (refMovie?.title) {
    const t = refMovie.title.toLowerCase();
    if (t.includes('beyblade')) return 5962;
    if (t.includes('bakugan')) {
      const seasonNum = (typeof epData !== 'undefined' && epData?.season) ? epData.season : 1;
      if (seasonNum === 2) return 5337;
      if (seasonNum === 3) return 7334;
      if (seasonNum === 4) return 10330;
      return 2156;
    }
    if (t.includes('beerus')) return 206814;
    if (t.includes('dragon ball heroes')) return 102352;
    if (t.includes('5d')) return 3972;
    if (t.includes('gx')) return 482;
    if (t.includes('daima')) return 170083;
    if (t.includes('super')) return 21175;
    if (t.includes('boruto')) return 97938;
    if (t.includes('hero academia')) return 21459;
    if (t.includes('demon slayer')) return 101922;
    if (t.includes('black clover')) return 97940;
    if (t.includes('one punch')) return 21087;
    if (t.includes('solo leveling')) return 151807;
    if (t.includes('jujutsu')) return 113415;
    if (t.includes('chainsaw')) return 127230;
    if (t.includes('vinland')) return 101348;
    if (t.includes('blue lock')) return 137822;
    if (t.includes('haikyu')) return 20464;
    if (t.includes('tokyo ghoul')) return 20605;
    if (t.includes('shippuden')) return 1735;
    if (t.includes('naruto')) return 20;
    if (t.includes('one piece')) return 21;
    if (t.includes('bleach')) return 269;
    if (t.includes('death note')) return 1535;
    if (t.includes('hunter')) return 11061;
    if (t.includes('attack on titan')) return 16498;
  }
  return refMovie?.malId || ANIME_MAL_MAP[key] || 21;
}

function getAnimeMalId(refMovie, dataId, epData) {
  const seasonNum = epData?.season || 1;
  if (refMovie?.seasons && Array.isArray(refMovie.seasons)) {
    const sObj = refMovie.seasons.find(s => s.season === seasonNum);
    if (sObj && sObj.malId) return sObj.malId;
  }
  const t = (refMovie?.title || '').toLowerCase();
  if (t.includes('beyblade')) {
    if (seasonNum === 2) return 8630;
    if (seasonNum === 3) return 10336;
    if (seasonNum === 4) return 13231;
    return 5962;
  }
  if (t.includes('attack on titan') || t.includes('shingeki')) {
    if (seasonNum === 2) return 35760;
    if (seasonNum === 3) return 37779;
    if (seasonNum === 4) return 40028;
    return 16498;
  }
  if (t.includes('demon slayer') || t.includes('kimetsu')) {
    if (seasonNum === 2) return 47778;
    if (seasonNum === 3) return 51019;
    if (seasonNum === 4) return 55701;
    return 38000;
  }
  if (t.includes('hero academia') || t.includes('boku no hero')) {
    if (seasonNum === 2) return 33486;
    if (seasonNum === 3) return 36456;
    if (seasonNum === 4) return 38408;
    if (seasonNum === 5) return 41587;
    if (seasonNum === 6) return 49918;
    if (seasonNum === 7) return 54789;
    return 31964;
  }
  if (t.includes('jujutsu')) {
    if (seasonNum === 2) return 51009;
    return 40748;
  }
  if (t.includes('one punch')) {
    if (seasonNum === 2) return 34134;
    return 30276;
  }
  if (t.includes('vinland')) {
    if (seasonNum === 2) return 49387;
    return 37521;
  }
  if (t.includes('blue lock')) {
    if (seasonNum === 2) return 54865;
    return 49596;
  }
  if (t.includes('tokyo ghoul')) {
    if (seasonNum === 2) return 27899;
    if (seasonNum === 3) return 36511;
    return 22319;
  }
  if (t.includes('beerus')) return 63367;
  if (t.includes('dragon ball heroes')) return 37885;
  if (t.includes('5d')) return 3972;
  if (t.includes('gx')) return 482;
  if (t.includes('daima')) return 56894;
  if (t.includes('one piece')) return 21;
  if (t.includes('bleach')) return 269;
  if (t.includes('shippuden')) return 1735;
  if (t.includes('naruto')) return 20;
  if (t.includes('death note')) return 1535;
  if (t.includes('hunter')) return 11061;
  if (t.includes('black clover')) return 34572;

  if (refMovie?.malId) return refMovie.malId;
  const key = String(dataId || refMovie?.videoUrl || refMovie?.id || '');
  if (ANIME_MAL_MAP[key]) return ANIME_MAL_MAP[key];
  return refMovie?.anilistId || 21;
}



async function initArtPlayerForAnime(videoUrl, movie, parentMovie, epData) {
  cwRemoveFallbackSwitch();
  const artContainer = document.getElementById("artplayerApp");
  const video = document.getElementById("videoElement");
  const iframe = document.getElementById("iframeElement");
  const controlsBar = document.getElementById("playerControlsBar");
  const centerOverlay = document.getElementById("videoCenterOverlay");

  if (video) {
    video.classList.add("hidden");
    video.pause();
    video.src = "";
  }
  if (controlsBar) controlsBar.classList.add("hidden");
  if (centerOverlay) centerOverlay.style.display = "none";

  if (artContainer) {
    artContainer.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:#fff;font-family:sans-serif;gap:14px;"><div style="width:42px;height:42px;border:3px solid rgba(255,255,255,0.2);border-top-color:#e50914;border-radius:50%;animation:cwSpin 0.8s linear infinite;"></div><div style="font-size:14px;font-weight:600;color:#cbd5e1;letter-spacing:0.5px;">Loading Episode...</div></div><style>@keyframes cwSpin{to{transform:rotate(360deg)}}</style>';
    artContainer.classList.remove("hidden");
  }

  if (window.artPlayerInstance) {
    try {
      window.artPlayerInstance.destroy();
    } catch (e) {}
    window.artPlayerInstance = null;
  }
  window._cwQualities = null;

  let ref = movie || parentMovie;
  state.currentPlayingMovie = { id: ref?.id || videoUrl, title: ref?.title || '', epData, ref, parentMovie };
  

  let parsedTmdbId = '';
  let parsedSeason = epData?.season || 1;
  let parsedEp = epData?.absoluteEpisode || epData?.episode || 1;

  if (typeof videoUrl === 'string' && videoUrl.startsWith('tv_embed:')) {
    const parts = videoUrl.split(':');
    if (parts[1]) parsedTmdbId = parts[1];
    if (parts[2]) parsedSeason = parseInt(parts[2], 10) || parsedSeason;
    if (parts[3]) parsedEp = parseInt(parts[3], 10) || parsedEp;
  }

  if (!ref && parsedTmdbId) {
    ref = MOVIES.find(m => String(m.videoUrl) === String(parsedTmdbId) || String(m.id) === String(parsedTmdbId) || String(m.cinesrcId) === String(parsedTmdbId));
  }
  if (!ref && typeof videoUrl === 'string' && !videoUrl.startsWith('tv_embed:') && !videoUrl.startsWith('http')) {
    ref = MOVIES.find(m => String(m.videoUrl) === String(videoUrl) || String(m.id) === String(videoUrl) || m.title === videoUrl);
  }

  const isAnime = !!(ref?.isAnime || ref?.type === 'Anime');
  const isTv = !!(ref?.type === 'TV Show' || ref?.type === 'Series' || (ref?.seasons && ref?.seasons.length > 0) || (epData && epData.season) || (typeof videoUrl === 'string' && videoUrl.startsWith('tv_embed:')));
  const season = epData?.season || parsedSeason || 1;
  const malId = isAnime ? getAnimeMalId(ref, epData?.id, epData) : null;
  // If the anime season has its own season-specific MAL ID, rawEp MUST be the relative season episode (epData.episode), not absoluteEpisode
  const hasSeasonSpecificMal = Boolean(
    (ref?.title && ref.title.toLowerCase().includes('beyblade')) ||
    (ref?.title && ref.title.toLowerCase().includes('bakugan')) ||
    (ref?.title && ref.title.toLowerCase().includes('hero academia')) ||
    (ref?.title && ref.title.toLowerCase().includes('demon slayer')) ||
    (ref?.title && ref.title.toLowerCase().includes('attack on titan')) ||
    (ref?.title && ref.title.toLowerCase().includes('blue lock')) ||
    (ref?.title && ref.title.toLowerCase().includes('haikyu')) ||
    (ref?.title && ref.title.toLowerCase().includes('tokyo ghoul')) ||
    (ref?.title && ref.title.toLowerCase().includes('vinland')) ||
    (epData && epData.season > 1 && malId !== ref?.malId)
  );
  const rawEp = hasSeasonSpecificMal ? (epData?.episode || parsedEp || 1) : (epData?.absoluteEpisode || epData?.episode || parsedEp || 1);
  const epNum = epData?.episode || parsedEp || rawEp;

  const fourkMatch = (typeof find4kByIdOrTitle === 'function' ? (find4kByIdOrTitle(ref?.id) || find4kByIdOrTitle(ref?.title) || find4kByIdOrTitle(movie?.id) || find4kByIdOrTitle(movie?.title)) : null) || (
    (typeof window !== 'undefined' && Array.isArray(window._FOURK_DATA))
      ? window._FOURK_DATA.find(f => (ref && (f.id === ref.id || (f.title && ref.title && f.title.toLowerCase().trim() === String(ref.title).toLowerCase().trim()))) || (videoUrl && f.videoUrl === videoUrl))
      : null
  );

  const isFrom4kSession = !isAnime && !isTv && Boolean(
    state.activeView === '4k' ||
    state.currentDetailsFrom4k === true ||
    (typeof window !== 'undefined' && window.location.search.includes('section=4k')) ||
    ref?.from4kSection === true
  );

  if (isFrom4kSession && fourkMatch && ref) {
    ref.from4kSection = true;
    ref.is4k = true;
    if (fourkMatch.backdrop) ref.backdrop = fourkMatch.backdrop;
    if (fourkMatch.poster) ref.poster = fourkMatch.poster;
  }

  const poster = (isFrom4kSession && (fourkMatch?.backdrop || fourkMatch?.poster))
    ? (fourkMatch.backdrop || fourkMatch.poster)
    : (ref?.backdrop || ref?.poster || '');

  let tmdbId = isFrom4kSession ? null : (ref?.videoUrl || ref?.tmdbId || ref?.cinesrcId || ref?.id || parsedTmdbId || (malId ? malId : ''));
  if (!isFrom4kSession && typeof tmdbId === 'string' && tmdbId.startsWith('tv_embed:')) {
    tmdbId = tmdbId.split(':')[1];
  }
  if (!isFrom4kSession && isNaN(Number(tmdbId)) && ref) {
    if (ref.videoUrl && !isNaN(Number(ref.videoUrl))) tmdbId = ref.videoUrl;
    else if (ref.tmdbId) tmdbId = ref.tmdbId;
    else if (ref.cinesrcId) tmdbId = ref.cinesrcId;
    else if (ref.malId) tmdbId = ref.malId;
    else if (ref.anilistId) tmdbId = ref.anilistId;
  }

  const playerTitle = document.getElementById("playerTitle") || document.getElementById("playerMovieTitle");
  if (playerTitle && ref) {
    if (isAnime) {
      playerTitle.textContent = `${ref.title || 'Anime'} - Ep ${rawEp}`;
    } else if (isTv) {
      playerTitle.textContent = `${ref.title || 'Series'} - S${season} E${epNum}`;
    } else {
      playerTitle.textContent = ref.title || 'Movie';
    }
  }

  // Ensure server selection UI is completely hidden and removed
  const serverWrap = document.getElementById("serverSelectWrap");
  if (serverWrap) {
    serverWrap.classList.add("hidden");
    serverWrap.style.display = "none";
  }
  const serverBar = document.getElementById("playerServerBar");
  if (serverBar) {
    serverBar.classList.add("hidden");
    serverBar.style.display = "none";
  }
  const detailsServer = document.getElementById("detailsServerSelector");
  if (detailsServer) {
    detailsServer.classList.add("hidden");
    detailsServer.style.display = "none";
  }

  const curPref = localStorage.getItem("cw_anime_audio_pref") || "sub";
  let cleanUrl = '';
  let subtitleUrl = '';
  let animeChapters = null;

  const curOrigin = (typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('null') && !window.location.origin.startsWith('file')) ? window.location.origin : 'http://localhost:3000';
  const curHost = (typeof window !== 'undefined' && window.location.hostname && !window.location.hostname.includes('null')) ? window.location.hostname : 'localhost';

  // 1. Direct stream check from videoUrl or movie data
  let rawVideoStr = String(videoUrl || ref?.videoUrl || '').trim();
  if (/^[a-zA-Z]:/.test(rawVideoStr)) {
    const fixedPath = rawVideoStr.replace(/^([a-zA-Z]):(?![/\\])/, (m, drive) => drive + ':/').replace(/\\/g, '/');
    rawVideoStr = `${curOrigin}/api/stream-local?path=${encodeURIComponent(fixedPath)}`;
  } else if (!rawVideoStr.startsWith('http') && !rawVideoStr.startsWith('/') && (rawVideoStr.endsWith('.mp4') || rawVideoStr.endsWith('.mkv') || rawVideoStr.endsWith('.webm'))) {
    rawVideoStr = `${curOrigin}/api/stream-local?file=${encodeURIComponent(rawVideoStr)}`;
  }

  if (rawVideoStr.includes('.mp4') || rawVideoStr.includes('m3u8') || rawVideoStr.includes('.webm') || rawVideoStr.includes('.mkv') || rawVideoStr.includes('stream-local') || rawVideoStr.includes('stream-media')) {
    cleanUrl = rawVideoStr;
  }



  const isEp4kStream = Boolean(
    isTv && (
      epData?.fourkVideoUrl ||
      (epData?.is4k && typeof (epData?.videoUrl || rawVideoStr) === 'string' && ((epData?.videoUrl || rawVideoStr).startsWith('http') || (epData?.videoUrl || rawVideoStr).includes('.mp4'))) ||
      (cleanUrl && cleanUrl.includes('.mp4') && /4k|uhd|2160/i.test(cleanUrl))
    )
  );
  if (isEp4kStream) {
    cleanUrl = epData?.fourkVideoUrl || cleanUrl;
  }

  if (!isFrom4kSession && !isEp4kStream) {
    if (ref) {
      ref.is4k = false;
      ref.from4kSection = false;
    }
    if (ref?.qualities && Array.isArray(ref.qualities) && ref.qualities.length > 0) {
      window._cwQualities = ref.qualities.map(q => ({
        quality: q.label || q.quality || q.html,
        url: q.url
      }));
      const def = ref.qualities.find(q => q.default) || ref.qualities[0];
      if (def && def.url) {
        cleanUrl = def.url;
      }
    } else {
      const fallbackStream = (cleanUrl && (cleanUrl.startsWith('http') || cleanUrl.includes('.mp4') || cleanUrl.includes('.mkv') || cleanUrl.includes('.m3u8'))) ? cleanUrl : (
        (ref?.videoUrl && (ref.videoUrl.startsWith('http') || ref.videoUrl.includes('.mp4'))) ? ref.videoUrl : null
      );
      if (fallbackStream) {
        cleanUrl = fallbackStream;
        window._cwQualities = [
          { quality: "1080p HD", url: fallbackStream, default: true },
          { quality: "720p HD", url: fallbackStream },
          { quality: "480p SD", url: fallbackStream }
        ];
      }
    }
    if (fourkMatch) {
      if (fourkMatch.subtitles && (!ref?.subtitles || ref.subtitles.length === 0)) {
        if (ref) ref.subtitles = fourkMatch.subtitles;
      }
      if (fourkMatch.audioUrl && !ref?.audioUrl) {
        if (ref) ref.audioUrl = fourkMatch.audioUrl;
      }
    }
  }

  if (isFrom4kSession) {
    const target4kUrl = ref?.fourkVideoUrl || fourkMatch?.videoUrl || (ref?.is4k && typeof ref?.videoUrl === 'string' && (ref.videoUrl.startsWith('http') || ref.videoUrl.includes('.mp4') || ref.videoUrl.includes('.mkv')) ? ref.videoUrl : null) || (cleanUrl && (cleanUrl.startsWith('http') || cleanUrl.includes('.mp4') || cleanUrl.includes('.mkv')) ? cleanUrl : null);
    if (target4kUrl) {
      cleanUrl = target4kUrl;
    }
    // 4K section and 4K titles stream exclusively in native 4K UHD with no quality selector
    window._cwQualities = null;
    tmdbId = null;
    if (fourkMatch) {
      if (fourkMatch.subtitles && (!ref?.subtitles || ref.subtitles.length === 0)) {
        if (ref) ref.subtitles = fourkMatch.subtitles;
      }
      if (fourkMatch.audioUrl && !ref?.audioUrl) {
        if (ref) ref.audioUrl = fourkMatch.audioUrl;
      }
    }
  }

  const is4kStream = isFrom4kSession || isEp4kStream;
  if (is4kStream) {
    // 4K section, 4K titles, and 4K episodes stream exclusively in native 4K UHD with no quality selector
    window._cwQualities = null;
  }

  // Subtitle parameters
  let subParam = '';
  const cleanName = ref?.title ? ref.title.split(' - S')[0].split(' - Ep')[0].trim() : '';
  const activeSubs = (epData?.subtitles && Array.isArray(epData.subtitles) && epData.subtitles.length > 0)
    ? epData.subtitles
    : (ref?.subtitles && Array.isArray(ref.subtitles) && ref.subtitles.length > 0 ? ref.subtitles : null);
  if (activeSubs) {
    window._cwSubtitleTracks = activeSubs;
    const defaultSub = activeSubs.find(s => s.default) || activeSubs[0];
    if (defaultSub && defaultSub.file) {
      subtitleUrl = defaultSub.file;
    }
  } else if (cleanName) {
    const subBase = (curOrigin && curOrigin.includes(':3000')) ? curOrigin : CW_API_BASE;
    let kuApi = `${subBase}/api/movie-sub?title=${encodeURIComponent(cleanName)}&type=${isTv ? 'series' : 'movie'}&lang=ckb`;
    let enApi = `${subBase}/api/movie-sub?title=${encodeURIComponent(cleanName)}&type=${isTv ? 'series' : 'movie'}&lang=en`;
    if (isTv || isAnime) {
      kuApi += `&season=${season}&ep=${epNum}`;
      enApi += `&season=${season}&ep=${epNum}`;
    }
    subParam = `&subtitles=${encodeURIComponent(kuApi)}&subtitleLabel=Kurdish`;
    if (!subtitleUrl) {
      subtitleUrl = kuApi;
      window._cwSubtitleTracks = [
        { label: 'Kurdish (Sorani)', file: kuApi, srclang: 'ku', default: true },
        { label: 'English', file: enApi, srclang: 'en', default: false }
      ];
    }
  }

  // 2. If Anime: fetch direct stream from anime endpoints (cached + parallelized for fast startup)
  if (isAnime && !cleanUrl && malId) {
    const isLocal3000 = (window.location.origin && window.location.origin.includes(':3000'));
    const apiBases = isLocal3000 ? [curOrigin, CW_API_BASE] : [CW_API_BASE];
    const uniqueBases = [...new Set(apiBases.filter(Boolean))];

    const isValidAnimeSrc = (d) => Boolean(d && d.source && !d.source.includes('s-90.megavid.se') && !d.source.includes('.se/'));
    window._cwAnimeSourceCache = window._cwAnimeSourceCache || new Map();
    const animeCacheKey = `${malId}:${rawEp}:${curPref}`;

    const fetchValidSource = async (epUrl, timeoutMs = 8000) => {
      const res = await fetch(epUrl, { signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!isValidAnimeSrc(data)) throw new Error('Invalid anime source');
      return data;
    };

    try {
      let srcData = null;
      const cachedEntry = window._cwAnimeSourceCache.get(animeCacheKey);
      if (cachedEntry && (Date.now() - cachedEntry.ts) < 10 * 60 * 1000 && isValidAnimeSrc(cachedEntry.data)) {
        srcData = cachedEntry.data;
      }

      // Race primary + noax=1 in parallel (eliminates slow sequential 12s+12s+10s stalls)
      if (!srcData) {
        const primaryUrls = [];
        for (const base of uniqueBases) {
          primaryUrls.push(`${base}/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${curPref}`);
          primaryUrls.push(`${base}/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${curPref}&noax=1`);
        }
        try {
          srcData = await Promise.any([...new Set(primaryUrls)].map((u) => fetchValidSource(u, 8000)));
        } catch (e) {}
      }

      // If still missing, race opposite audio mode (sub <-> dub) in parallel
      if (!srcData) {
        const altMode = curPref === 'dub' ? 'sub' : 'dub';
        const altUrls = [];
        for (const base of uniqueBases) {
          altUrls.push(`${base}/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${altMode}`);
          altUrls.push(`${base}/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${altMode}&noax=1`);
        }
        try {
          srcData = await Promise.any([...new Set(altUrls)].map((u) => fetchValidSource(u, 8000)));
        } catch (e) {}
      }

      if (srcData && isValidAnimeSrc(srcData)) {
        window._cwAnimeSourceCache.set(animeCacheKey, { ts: Date.now(), data: srcData });
        cleanUrl = srcData.source;
        animeChapters = srcData.chapters || [];
        if (srcData.tracks && srcData.tracks.length > 0) {
          const isLocal3000 = (window.location.origin === 'http://localhost:3000' || window.location.origin === 'http://127.0.0.1:3000');
          if (isLocal3000) {
            srcData.tracks.forEach(t => {
              if (t.file && t.file.includes('cinewatch-maaa.onrender.com')) {
                t.file = t.file.replace('https://cinewatch-maaa.onrender.com', window.location.origin);
              } else if (t.file && t.file.includes(CW_API_BASE)) {
                t.file = t.file.replace(CW_API_BASE, window.location.origin);
              }
            });
          }
          if (window.location.protocol === 'https:') {
            srcData.tracks.forEach(t => {
              if (t.file && (t.file.startsWith('http://localhost:3000') || t.file.startsWith('http://127.0.0.1:3000'))) {
                t.file = t.file.replace(/^http:\/\/(localhost|127\.0\.0\.1):3000/, CW_API_BASE);
              }
            });
          }
          const baseTrack = srcData.tracks.find(t => (t.label||'').toLowerCase().includes('eng')) || srcData.tracks[0];
          if (baseTrack && baseTrack.file) {
            let kuUrl = baseTrack.file;
            if (!kuUrl.includes('lang=ckb')) {
              kuUrl += kuUrl.includes('?') ? '&lang=ckb' : '?lang=ckb';
            }
            if (!srcData.tracks.some(t => t.srclang === 'ku' || (t.label||'').toLowerCase().includes('kurdish'))) {
              srcData.tracks.push({
                label: 'Kurdish (Sorani)',
                file: kuUrl,
                srclang: 'ku',
                default: true
              });
            }
          }
          window._cwSubtitleTracks = srcData.tracks;
          const kuTrack = srcData.tracks.find(t => t.srclang === 'ku' || (t.label || '').toLowerCase().includes('kurd'));
          const enTrack = srcData.tracks.find(t => t.srclang === 'en' || (t.label || '').toLowerCase().includes('eng'));
          const defaultTrack = kuTrack || enTrack || srcData.tracks[0];
          if (defaultTrack && defaultTrack.file) {
            subtitleUrl = defaultTrack.file;
          }
          srcData.tracks.forEach(t => {
            t.default = Boolean(defaultTrack && t.file === defaultTrack.file);
          });
        } else if (cleanName) {
          const subBase = (window.location.origin && window.location.origin.includes(':3000')) ? window.location.origin : CW_API_BASE;
          const kuSub = `${subBase}/api/movie-sub?title=${encodeURIComponent(cleanName)}&type=series&season=${season}&ep=${rawEp}&lang=ckb`;
          const enSub = `${subBase}/api/movie-sub?title=${encodeURIComponent(cleanName)}&type=series&season=${season}&ep=${rawEp}&lang=en`;
          srcData.tracks = [
            { label: 'Kurdish (Sorani)', file: kuSub, srclang: 'ku', default: true },
            { label: 'English', file: enSub, srclang: 'en', default: false }
          ];
          window._cwSubtitleTracks = srcData.tracks;
          subtitleUrl = kuSub;
        } else {
          window._cwSubtitleTracks = [];
        }
      }
    } catch (e) {}
  }

  // 2b. Custom ArtPlayer stream resolver disabled for Movies & TV Series — route directly to VidAPI external server
  if (isAnime && !cleanUrl && tmdbId && !is4kStream && !isFrom4kSession) {
    const isLocal3000 = (window.location.origin && window.location.origin.includes(':3000'));
    const isTvOrAnime = isTv || isAnime;
    const tvQuery = isTvOrAnime ? `&season=${season}&episode=${epNum}` : '';
    const cleanQuery = `tmdbId=${tmdbId}&type=${isTvOrAnime ? 'tv' : 'movie'}${tvQuery}&title=${encodeURIComponent(cleanName)}`;
    const endpoints = isLocal3000
      ? [
          `${curOrigin}/api/stream?${cleanQuery}`,
          `${CW_API_BASE}/api/stream?${cleanQuery}`
        ]
      : [
          `${CW_API_BASE}/api/stream?${cleanQuery}`,
          (curOrigin && !curOrigin.includes('file:') ? `${curOrigin}/api/stream?${cleanQuery}` : null)
        ].filter(Boolean);
    const uniqueEndpoints = [...new Set(endpoints)];

    try {
      let sData = null;
      const isStreamUrlPlayable = (url) => {
        if (!url || typeof url !== 'string') return false;
        try {
          let target = url;
          if (url.includes('url=')) {
            const u = new URL(url);
            target = decodeURIComponent(u.searchParams.get('url') || url);
          }
          const innerUrl = new URL(target);
          const token = innerUrl.searchParams.get('token');
          if (token) {
            const parts = token.split('.');
            if (parts.length >= 2) {
              const payload = JSON.parse(atob(parts[1]));
              if (payload.exp && (payload.exp - Math.floor(Date.now() / 1000)) <= 30) {
                return false; // Token expired
              }
            }
          }
          return true;
        } catch (e) {
          return true;
        }
      };

      const decryptRotatingWasmStream = async (data) => {
        const b64ToBytes = (b64) => {
          const bin = atob(b64);
          const u = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          return u;
        };
        const wasmBytes = b64ToBytes(data.wasmB64);
        const { instance } = await WebAssembly.instantiate(wasmBytes, {});
        const ex = instance.exports;
        const enc = b64ToBytes(data.encryptedStreamUrls);
        const ptr = ex.alloc(enc.length);
        new Uint8Array(ex.memory.buffer, ptr, enc.length).set(enc);
        const outLen = ex.decrypt(ptr, enc.length);
        const decrypted = new TextDecoder().decode(new Uint8Array(ex.memory.buffer, ptr + 12, outLen));
        const rawUrls = decrypted.split('\n').map(s => s.trim()).filter(s => s.startsWith('http') || s.startsWith('/'));
        if (rawUrls.length === 0) return null;
        const host = data.host || 'saffronandsky.space';
        const ref = data.referer || 'https://stellarconductornexus.com/';
        const pBase = (data.proxyBase || CW_API_BASE).replace(/\/$/, '');
        const fullUrls = rawUrls.map((u) => {
          const full = u.startsWith('http') ? u : `https://${host}${u}`;
          return full + (full.includes('?') ? '&' : '?') + 'token=' + data.token;
        });
        const qualities = fullUrls.map((rawUrl, i) => ({
          quality: i === 0 ? 'Auto (1080p)' : `Backup ${i}`,
          url: `${pBase}/api/stream-m3u8?url=${encodeURIComponent(rawUrl)}&referer=${encodeURIComponent(ref)}`,
          rawUrl
        }));
        return {
          ...data,
          streamUrl: qualities[0].url,
          qualities
        };
      };

      for (const epUrl of uniqueEndpoints) {
        try {
          const res = await fetch(epUrl, { signal: AbortSignal.timeout(10000) });
          if (!res.ok) continue;
          let data = await res.json();
          if (data && data.success && data.encryptedStreamUrls && data.wasmB64) {
            data = await decryptRotatingWasmStream(data);
          }
          if (data && data.success && data.streamUrl && isStreamUrlPlayable(data.streamUrl)) {
            sData = data;
            break;
          }
        } catch (e) {
          continue;
        }
      }

      if (sData && sData.streamUrl) {
        if (sData.qualities && sData.qualities.length > 0) {
            const h264Qualities = sData.qualities.filter(q => {
               const u = (q.url || '').toLowerCase();
               const r = (q.rawUrl || '').toLowerCase();
               return !u.includes('h265') && !u.includes('hevc') && !r.includes('h265') && !r.includes('hevc');
            });
            
            if (h264Qualities.length > 0) {
              window._cwQualities = h264Qualities;
              // If the main streamUrl is H.265, force it to the highest available H.264 quality
              const mainIsH265 = sData.streamUrl.toLowerCase().includes('h265') || sData.streamUrl.toLowerCase().includes('hevc');
              if (mainIsH265) {
                sData.streamUrl = h264Qualities[0].url;
              }
            } else {
              // Only H.265/HEVC is available: Keep all qualities and streamUrl so Artplayer attempts playback!
              // Modern browsers (Chrome 107+, Edge, Safari) natively decode HEVC/H.265 MP4.
              window._cwQualities = sData.qualities;
            }
          }
          
          cleanUrl = sData.streamUrl;
          if (sData.tracks && sData.tracks.length > 0) {
            window._cwSubtitleTracks = sData.tracks;
            const kuTrack = sData.tracks.find(t => t.srclang === 'ku') || sData.tracks[0];
            if (kuTrack && kuTrack.file) {
              subtitleUrl = kuTrack.file;
            }
          }
        }
    } catch (e) {
      console.warn("Stream Error: " + (e.errors ? e.errors[0]?.message : e.message));
    }
  }

  const streamUrl = cleanUrl || '';

  let driveIframeUrl = '';
  const rawVidString = String(videoUrl || ref?.videoUrl || '');
  if (rawVidString.includes('drive.google.com')) {
      const driveIdMatch = rawVidString.match(/id=([a-zA-Z0-9_-]+)/) || rawVidString.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (driveIdMatch && driveIdMatch[1]) {
          driveIframeUrl = `https://drive.google.com/file/d/${driveIdMatch[1]}/preview`;
      }
  }

  const isMiraculousS6 = (String(tmdbId) === "65334" && parseInt(season, 10) >= 6);

  // Automatic external server fallback when CineWatch Custom ArtPlayer stream is unavailable or fails
  const fallbackEmbedUrl = driveIframeUrl || (
    isMiraculousS6
      ? ''
      : (isAnime && malId
          ? `https://megavid.buzz/mal/${malId}/${rawEp}/${curPref}`
          : (tmdbId
              ? (isTv
                  ? `https://vaplayer.ru/embed/tv/${tmdbId}/${season}/${epNum}?skin=netflix`
                  : `https://vaplayer.ru/embed/movie/${tmdbId}?skin=netflix`
                )
              : ''
            )
        )
  );

  const fallbackCtx = {
    title: (movie && movie.title) || (parentMovie && parentMovie.title) || (state.currentPlayingMovie && state.currentPlayingMovie.title) || '',
    tmdbId,
    isTv,
    isAnime,
    season,
    epNum,
  };

  const activateExternalFallback = () => {
    if (!isMiraculousS6 && fallbackEmbedUrl && iframe) {
      if (artContainer) {
        artContainer.innerHTML = "";
        artContainer.classList.add("hidden");
      }
      cwApplyFallbackIframe(iframe, fallbackEmbedUrl, fallbackCtx);
      return true;
    }
    return false;
  };

  const showCustomArtRetryOverlay = (heading = 'Connecting to CineWatch Custom Server...', subtext = 'Stream is loading. If it takes longer than usual, click Retry below.') => {
    if (artContainer) {
      artContainer.classList.remove("hidden");
      artContainer.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:#fff;font-family:Inter,sans-serif;gap:14px;padding:24px;text-align:center;background:#0a0b10;"><div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;"><div class="art-brand-icon" style="width:32px;height:32px;"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M490.18 181.4l-44.13-44.13a20 20 0 00-27-1 30.81 30.81 0 01-41.68-1.6 30.81 30.81 0 01-1.6-41.67 20 20 0 00-1-27L330.6 21.82a19.91 19.91 0 00-28.13 0l-70.35 70.34a39.87 39.87 0 00-9.57 15.5 7.71 7.71 0 01-4.83 4.83 39.78 39.78 0 00-15.5 9.58l-180.4 180.4a19.91 19.91 0 000 28.13L66 374.73a20 20 0 0027 1 30.69 30.69 0 0143.28 43.28 20 20 0 001 27l44.13 44.13a19.91 19.91 0 0028.13 0l180.4-180.4a39.82 39.82 0 009.58-15.49 7.69 7.69 0 014.84-4.84 39.84 39.84 0 0015.49-9.57l70.34-70.35a19.91 19.91 0 00-.01-28.09zm-228.37-29.65a16 16 0 01-22.63 0l-11.51-11.51a16 16 0 0122.63-22.62l11.51 11.5a16 16 0 010 22.63zm44 44a16 16 0 01-22.62 0l-11-11a16 16 0 1122.63-22.63l11 11a16 16 0 01.01 22.66zm44 44a16 16 0 01-22.63 0l-11-11a16 16 0 0122.63-22.62l11 11a16 16 0 01.05 22.67zm44.43 44.54a16 16 0 01-22.63 0l-11.44-11.5a16 16 0 1122.68-22.57l11.45 11.49a16 16 0 01-.01 22.63z"/></svg></div><span style="font-size:1.25rem;font-weight:800;letter-spacing:-0.02em;color:#fff;">Cine<span style="color:#e50914;">Watch</span></span></div><div style="font-size:16px;font-weight:600;color:#f1f5f9;">${heading}</div><div style="font-size:13px;color:#94a3b8;max-width:380px;">${subtext}</div><button id="cwRetryStreamBtn" style="margin-top:8px;padding:10px 26px;background:#e50914;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer;transition:background 0.2s;">Retry Custom Stream</button></div>`;
      const retryBtn = document.getElementById("cwRetryStreamBtn");
      if (retryBtn) {
        retryBtn.onclick = () => {
          initArtPlayerForAnime(videoUrl, movie, parentMovie, epData);
        };
      }
    }
    if (iframe) {
      iframe.classList.add("hidden");
      iframe.src = "";
    }
    if (typeof cwRemoveFallbackSwitch === 'function') cwRemoveFallbackSwitch();
  };

  let cwBackupStreamIdx = 0;
  const tryNextCustomArtStream = (artInst) => {
    const list = window._cwQualities || [];
    while (cwBackupStreamIdx + 1 < list.length) {
      cwBackupStreamIdx++;
      const candidate = list[cwBackupStreamIdx];
      if (candidate && candidate.url && artInst && typeof artInst.switchUrl === 'function') {
        console.info(`[CineWatch] Switching inside custom ArtPlayer to backup stream #${cwBackupStreamIdx + 1} (${candidate.quality || 'Backup'})`);
        try {
          const isM3u8Cand = candidate.url.includes('m3u8') || candidate.url.includes('stream-m3u8');
          artInst.type = isM3u8Cand ? 'm3u8' : 'mp4';
          artInst.switchUrl(candidate.url);
          return true;
        } catch (e) {}
      }
    }
    return false;
  };

  // If no direct stream is available, automatically switch to external embed server (or show retry UI)
  if (!streamUrl && !driveIframeUrl) {
    if (activateExternalFallback()) return;
    showCustomArtRetryOverlay(
      'CineWatch Custom Stream Unavailable',
      'Our custom stream server could not reach this source right now. Click Retry below to try again.'
    );
    return;
  }
  if (driveIframeUrl) {
    if (iframe) {
      iframe.src = driveIframeUrl;
      iframe.classList.remove("hidden");
    }
    if (artContainer) {
      artContainer.innerHTML = "";
      artContainer.classList.add("hidden");
    }
    cwEnableExternalPlayerOverlays(fallbackCtx);
    return;
  }

  // We have a direct stream (or anime source), play strictly inside CineWatch Custom ArtPlayer
  if (typeof cwRemoveFallbackSwitch === 'function') cwRemoveFallbackSwitch();
  if (iframe) {
    iframe.classList.add("hidden");
    iframe.src = "";
  }
  if (artContainer) {
    artContainer.classList.remove("hidden");
  }


  if (typeof Artplayer === "undefined") {
    console.warn("Artplayer library not yet available");
    return;
  }

  try {
    const artSettings = [
      {
        width: 200,
        html: 'Subtitle',
        tooltip: 'Subtitles',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" style="width:20px;height:20px;fill:currentColor;"><path d="M416 96H96a64 64 0 00-64 64v192a64 64 0 0064 64h320a64 64 0 0064-64V160a64 64 0 00-64-64zm-192 96h64v32h-64zm-96 0h64v32h-64zm288 128H96v-32h320zm0-64h-96v-32h96z"/></svg>',
        selector: (() => {
          const items = [
            {
              html: 'Display',
              tooltip: subtitleUrl ? 'Hide' : 'Show',
              switch: !!subtitleUrl,
              onSwitch(item) {
                const next = !item.switch;
                item.tooltip = next ? 'Hide' : 'Show';
                if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
                  window.artPlayerInstance.subtitle.show = next;
                }
                return next;
              },
            },
            { html: 'Off', url: '', default: !subtitleUrl }
          ];
          const tracks = window._cwSubtitleTracks || [];
          let hasFoundDef = false;
          tracks.forEach((t, i) => {
            const isDef = Boolean(t.file && subtitleUrl && t.file === subtitleUrl);
            if (isDef) hasFoundDef = true;
            items.push({
              html: t.label || `Track ${i + 1}`,
              url: t.file || '',
              default: isDef
            });
          });
          if (tracks.length > 0 && isAnime && !items.some(it => (it.html || '').toLowerCase().includes('kurdish'))) {
            const baseTrack = tracks.find(t => (t.label||'').toLowerCase().includes('eng')) || tracks[0];
            if (baseTrack && baseTrack.file) {
              let kuUrl = baseTrack.file;
              if (!kuUrl.includes('lang=ckb')) {
                kuUrl += kuUrl.includes('?') ? '&lang=ckb' : '?lang=ckb';
              }
              const isDef = Boolean(subtitleUrl && subtitleUrl === kuUrl);
              if (isDef) hasFoundDef = true;
              items.push({
                html: 'Kurdish (Sorani)',
                url: kuUrl,
                default: isDef
              });
            }
          }
          if (!hasFoundDef && items.length > 2) {
            const kuItem = items.find(it => (it.html || '').toLowerCase().includes('kurdish'));
            if (kuItem) {
              kuItem.default = true;
            } else if (items[2]) {
              items[2].default = true;
            }
          }
          return items;
        })(),
        onSelect(item) {
          if (!window.artPlayerInstance || !window.artPlayerInstance.subtitle) return item.html;
          if (!item.url) {
            window.artPlayerInstance.subtitle.show = false;
          } else {
            const isSrt = item.url.includes('.srt');
            window.artPlayerInstance.subtitle.switch(item.url, {
              name: item.html,
              type: isSrt ? 'srt' : 'vtt'
            }).then(() => {
              if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
                window.artPlayerInstance.subtitle.show = true;
              }
              if (window.artPlayerInstance && window.artPlayerInstance.template && window.artPlayerInstance.template.$subtitle) {
                window.artPlayerInstance.template.$subtitle.classList.add('notranslate');
                window.artPlayerInstance.template.$subtitle.setAttribute('translate', 'no');
              }
            }).catch(e => console.warn('ArtPlayer subtitle switch notice:', e));
            window.artPlayerInstance.subtitle.show = true;
          }
          return item.html;
        },
      }
    ];

    if (isAnime) {
      artSettings.push({
        html: 'Audio / Dub',
        icon: '<ion-icon name="volume-high-outline" style="font-size:1.2rem;"></ion-icon>',
        tooltip: curPref === 'dub' ? 'English Dub' : 'Japanese (Sub)',
        selector: [
          { default: curPref !== 'dub', html: 'Japanese (Sub)' },
          { default: curPref === 'dub', html: 'English Dub' },
        ],
        onSelect(item) {
          const isDub = item.html === 'English Dub';
          const route = isDub ? 'dub' : 'sub';
          if (window.__cwPreferencesAllowed !== false) {
            localStorage.setItem("cw_anime_audio_pref", route);
          }
          if (window.artPlayerInstance && window.artPlayerInstance.hls && window.artPlayerInstance.hls.audioTracks && window.artPlayerInstance.hls.audioTracks.length > 1) {
            const targetLang = isDub ? 'en' : 'ja';
            const targetName = isDub ? 'eng' : 'jap';
            const trackIdx = window.artPlayerInstance.hls.audioTracks.findIndex(t => 
              (t.lang && t.lang.toLowerCase().startsWith(targetLang)) ||
              (t.name && t.name.toLowerCase().includes(targetName))
            );
            if (trackIdx !== -1) {
              window.artPlayerInstance.hls.audioTrack = trackIdx;
              return item.html;
            }
          }
          const curOrigin = (typeof window !== 'undefined' && window.location.origin && !window.location.origin.includes('null') && !window.location.origin.startsWith('file')) ? window.location.origin : 'http://localhost:3000';
          const curHost = (typeof window !== 'undefined' && window.location.hostname && !window.location.hostname.includes('null')) ? window.location.hostname : 'localhost';
          const endpoints = [
            `${curOrigin}/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `${CW_API_BASE}/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `http://${curHost}:3000/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `http://localhost:3000/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `http://127.0.0.1:3000/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `http://${curHost}:3500/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `http://localhost:3500/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `http://127.0.0.1:3500/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `/api/anime-source?malId=${malId}&ep=${rawEp}&mode=${route}`,
            `https://megavid.buzz/mal/${malId}/${rawEp}/${route}/source`
          ];
          (async () => {
            for (const epUrl of endpoints) {
              try {
                const r = await fetch(epUrl);
                if (!r.ok) continue;
                const d = await r.json();
                if (d && d.source && window.artPlayerInstance) {
                  const isM3u8Src = isAnime || d.source.includes('m3u8');
                  window.artPlayerInstance.type = isM3u8Src ? 'm3u8' : 'auto';
                  try {
                    window.artPlayerInstance.switchUrl(d.source, isM3u8Src ? 'm3u8' : 'auto');
                  } catch (e) {
                    window.artPlayerInstance.switchUrl(d.source);
                  }
                  if (d.tracks && d.tracks.length > 0 && window.artPlayerInstance.subtitle) {
                    const isLocal3000 = (window.location.origin === 'http://localhost:3000' || window.location.origin === 'http://127.0.0.1:3000');
                    if (isLocal3000) {
                      d.tracks.forEach(t => {
                        if (t.file && t.file.includes('cinewatch-maaa.onrender.com')) {
                          t.file = t.file.replace('https://cinewatch-maaa.onrender.com', window.location.origin);
                        } else if (t.file && t.file.includes(CW_API_BASE)) {
                          t.file = t.file.replace(CW_API_BASE, window.location.origin);
                        }
                      });
                    }
                    if (window.location.protocol === 'https:') {
                      d.tracks.forEach(t => {
                        if (t.file && (t.file.startsWith('http://localhost:3000') || t.file.startsWith('http://127.0.0.1:3000'))) {
                          t.file = t.file.replace(/^http:\/\/(localhost|127\.0\.0\.1):3000/, CW_API_BASE);
                        }
                      });
                    }
                    const baseTrack = d.tracks.find(t => (t.label||'').toLowerCase().includes('eng')) || d.tracks[0];
                    let kuUrl = '';
                    if (baseTrack && baseTrack.file) {
                      kuUrl = baseTrack.file;
                      if (!kuUrl.includes('lang=ckb')) {
                        kuUrl += kuUrl.includes('?') ? '&lang=ckb' : '?lang=ckb';
                      }
                      if (!d.tracks.some(t => t.srclang === 'ku' || (t.label||'').toLowerCase().includes('kurdish'))) {
                        d.tracks.push({
                          label: 'Kurdish (Sorani)',
                          file: kuUrl,
                          srclang: 'ku'
                        });
                      }
                    }
                    const kuTrack = d.tracks.find(t => t.srclang === 'ku' || (t.label||'').toLowerCase().includes('kurd'));
                    const activeTrack = kuTrack || baseTrack || d.tracks[0];
                    window._cwSubtitleTracks = d.tracks;

                    const items = [
                      {
                        html: 'Display',
                        tooltip: 'Show',
                        switch: true,
                        onSwitch(item) {
                          const next = !item.switch;
                          item.tooltip = next ? 'Hide' : 'Show';
                          if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
                            window.artPlayerInstance.subtitle.show = next;
                          }
                          return next;
                        }
                      },
                      { html: 'Off', url: '', default: false }
                    ];
                    d.tracks.forEach((t, i) => {
                      items.push({
                        html: t.label || `Track ${i + 1}`,
                        url: t.file || '',
                        default: Boolean(activeTrack && t.file === activeTrack.file)
                      });
                    });
                    const subSetting = window.artPlayerInstance.setting.find('Subtitle');
                    if (subSetting) {
                      subSetting.selector = items;
                    }

                    if (activeTrack && activeTrack.file) {
                      const isSrt = activeTrack.file.includes('.srt');
                      window.artPlayerInstance.subtitle.switch(activeTrack.file, { name: activeTrack.label || 'Kurdish (Sorani)', type: isSrt ? 'srt' : 'vtt' });
                      window.artPlayerInstance.subtitle.show = true;
                    }
                  } else if (window.artPlayerInstance.subtitle && isDub) {
                    window.artPlayerInstance.subtitle.show = false;
                    const subSetting = window.artPlayerInstance.setting.find('Subtitle');
                    if (subSetting) subSetting.selector = [];
                  }
                  if (typeof showToast === 'function') {
                    showToast(`Switched to ${item.html}`);
                  }
                  break;
                }
              } catch (err) {}
            }
          })();
          return item.html;
        },
      });
    }

    const setHlsQualityLevel = (art, item) => {
      if (!art) return;
      const hls = art.hls;
      const isAuto = (item.level === -1 || item.height === 'auto' || item.html === 'Auto');

      if (hls) {
        if (isAuto) {
          hls.currentLevel = -1;
          if (art.notice) art.notice.show = 'Quality: Auto';
        } else if (typeof item.level === 'number' && item.level >= 0 && hls.levels && hls.levels[item.level]) {
          hls.currentLevel = item.level;
          if (art.notice) art.notice.show = `Quality: ${item.html}`;
        } else if (item.height && hls.levels && hls.levels.length > 0) {
          let bestLevel = -1;
          let minDiff = Infinity;
          hls.levels.forEach((lvl, idx) => {
            const h = lvl.height || Math.round((lvl.width || 0) * 9 / 16) || 0;
            if (h > 0) {
              const diff = Math.abs(h - item.height);
              if (diff < minDiff) {
                minDiff = diff;
                bestLevel = idx;
              }
            }
          });
          if (bestLevel === -1) bestLevel = 0;
          hls.currentLevel = bestLevel;
          if (art.notice) art.notice.show = `Quality: ${item.html}`;
        } else {
          hls.currentLevel = -1;
          if (art.notice) art.notice.show = `Quality: ${item.html}`;
        }
      } else {
        if (art.notice) art.notice.show = `Quality: ${item.html}`;
      }

      // Update control bar button text
      try {
        const ctrl = art.controls && art.controls['quality'];
        if (ctrl) {
          if (ctrl.$html) {
            ctrl.$html.textContent = item.html;
          } else if (typeof ctrl === 'object' && ctrl.innerHTML !== undefined) {
            ctrl.innerHTML = item.html;
          }
        }
      } catch (e) {}

      // Synchronize settings menu tooltip
      try {
        const settingItem = art.setting && (art.setting.find('quality') || art.setting.find('Quality'));
        if (settingItem) {
          settingItem.tooltip = item.html;
        }
      } catch (e) {}
    };

    if (!is4kStream && !isFrom4kSession) {
      if (window._cwQualities && window._cwQualities.length > 0) {
        artSettings.push({
          name: 'quality',
          html: 'Quality',
          icon: '<ion-icon name="options-outline" style="font-size:1.2rem;"></ion-icon>',
          tooltip: window._cwQualities[0].quality,
          width: 200,
          selector: window._cwQualities.map((q, idx) => ({
            default: idx === 0,
            html: q.quality,
            url: q.url
          })),
          onSelect(item) {
            if (window.artPlayerInstance && item.url) {
              window.artPlayerInstance.switchUrl(item.url);
            }
            return item.html;
          }
        });
      } else {
        artSettings.push({
          name: 'quality',
          html: 'Quality',
          icon: '<ion-icon name="options-outline" style="font-size:1.2rem;"></ion-icon>',
          tooltip: 'Auto',
          width: 200,
          selector: [
            { default: true, html: 'Auto', level: -1, height: 'auto' },
            { default: false, html: '1080p', level: 0, height: 1080 },
            { default: false, html: '720p', level: 1, height: 720 },
            { default: false, html: '480p', level: 2, height: 480 },
            { default: false, html: '360p', level: 3, height: 360 }
          ],
          onSelect(item) {
            setHlsQualityLevel(window.artPlayerInstance, item);
            return item.html;
          }
        });
      }
    }

    artSettings.push({
      html: 'Playback Speed',
      icon: '<ion-icon name="speedometer-outline" style="font-size:1.2rem;"></ion-icon>',
      tooltip: '1x',
      range: [1, 0.5, 3, 0.25],
      onRange(item) {
        if (window.artPlayerInstance) window.artPlayerInstance.playbackRate = item.range[0];
        return `${item.range[0]}x`;
      },
    });

    const centerTitleHtml = isAnime
      ? `<div class="art-center-title" style="position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;text-align:center;white-space:nowrap;font-size:0.85rem;text-shadow:0 1px 4px rgba(0,0,0,0.9);"><span class="art-title-ep" style="font-weight:700;color:#fff;">EP ${rawEp}</span><span class="art-title-sep" style="color:rgba(255,255,255,0.4);margin:0 5px;">·</span><span class="art-title-name" style="color:rgba(255,255,255,0.72);font-weight:400;">${(ref?.title || 'Anime').replace(/"/g, '&quot;')}</span></div>`
      : (isTv
          ? `<div class="art-center-title" style="position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;text-align:center;white-space:nowrap;font-size:0.85rem;text-shadow:0 1px 4px rgba(0,0,0,0.9);"><span class="art-title-ep" style="font-weight:700;color:#fff;">S${season} E${epNum}</span><span class="art-title-sep" style="color:rgba(255,255,255,0.4);margin:0 5px;">·</span><span class="art-title-name" style="color:rgba(255,255,255,0.72);font-weight:400;">${(ref?.title || 'Series').replace(/"/g, '&quot;')}</span></div>`
          : `<div class="art-center-title" style="position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;text-align:center;white-space:nowrap;font-size:0.85rem;text-shadow:0 1px 4px rgba(0,0,0,0.9);"><span class="art-title-name" style="font-weight:700;color:#fff;">${(ref?.title || 'Movie').replace(/"/g, '&quot;')}</span></div>`
        );

    const isM3u8Stream = Boolean(
      (streamUrl && (streamUrl.includes('m3u8') || streamUrl.includes('anime-m3u8') || streamUrl.includes('stream-m3u8'))) ||
      (window._cwQualities && window._cwQualities.some(q => (q.url || '').includes('m3u8'))) ||
      (isAnime && !streamUrl.includes('stream-media') && !streamUrl.includes('.mp4'))
    );
    const playerType = isM3u8Stream ? 'm3u8' : (streamUrl && (streamUrl.includes('stream-media') || streamUrl.includes('.mp4')) ? 'mp4' : (streamUrl && streamUrl.includes('.mkv') ? 'mkv' : 'auto'));

    const artQualityList = (!is4kStream && !isFrom4kSession && window._cwQualities && window._cwQualities.length > 0)
      ? window._cwQualities.map((q, idx) => ({
          default: idx === 0,
          html: q.quality || q.label || 'Auto',
          url: q.url
        }))
      : [];

    const artOptions = {
      container: '#artplayerApp',
      url: streamUrl,
      type: playerType,
      poster: poster,
      quality: [],
      volume: 0.8,
      isLive: false,
      muted: false,
      autoplay: true,
      pip: true,
      autoSize: false,
      autoMini: true,
      screenshot: true,
      setting: true,
      loop: false,
      flip: true,
      playbackRate: true,
      aspectRatio: true,
      fullscreen: true,
      fullscreenWeb: true,
      subtitleOffset: true,
      miniProgressBar: false,
      mutex: true,
      backdrop: false,
      playsInline: true,
      autoPlayback: false,
      airplay: true,
      theme: '#e50914',
      lang: navigator.language ? navigator.language.toLowerCase() : 'en',
      layers: [
        {
          name: 'brandWatermark',
          html: `<div class="art-brand-watermark notranslate" translate="no"><div class="art-brand-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#ffffff" d="M490.18 181.4l-44.13-44.13a20 20 0 00-27-1 30.81 30.81 0 01-41.68-1.6 30.81 30.81 0 01-1.6-41.67 20 20 0 00-1-27L330.6 21.82a19.91 19.91 0 00-28.13 0l-70.35 70.34a39.87 39.87 0 00-9.57 15.5 7.71 7.71 0 01-4.83 4.83 39.78 39.78 0 00-15.5 9.58l-180.4 180.4a19.91 19.91 0 000 28.13L66 374.73a20 20 0 0027 1 30.69 30.69 0 0143.28 43.28 20 20 0 001 27l44.13 44.13a19.91 19.91 0 0028.13 0l180.4-180.4a39.82 39.82 0 009.58-15.49 7.69 7.69 0 014.84-4.84 39.84 39.84 0 0015.49-9.57l70.34-70.35a19.91 19.91 0 00-.01-28.09zm-228.37-29.65a16 16 0 01-22.63 0l-11.51-11.51a16 16 0 0122.63-22.62l11.51 11.5a16 16 0 010 22.63zm44 44a16 16 0 01-22.62 0l-11-11a16 16 0 1122.63-22.63l11 11a16 16 0 01.01 22.66zm44 44a16 16 0 01-22.63 0l-11-11a16 16 0 0122.63-22.62l11 11a16 16 0 01.05 22.67zm44.43 44.54a16 16 0 01-22.63 0l-11.44-11.5a16 16 0 1122.68-22.57l11.45 11.49a16 16 0 01-.01 22.63z"/></svg></div><span class="art-brand-text">Cine<span>Watch</span></span></div>`,
          style: {
            position: 'absolute',
            top: '20px',
            right: '25px',
            zIndex: 20,
            pointerEvents: 'none',
            userSelect: 'none',
          },
        }
      ],
      plugins: [
        function animeSkipIntroPlugin(art) {
          art.on('ready', () => {
             if (!animeChapters || animeChapters.length === 0) return;
             art.on('video:loadedmetadata', () => {
                const progressInner = document.querySelector('#artplayerApp .art-progress-inner');
                if (progressInner) {
                   const duration = art.duration;
                   animeChapters.forEach(ch => {
                      if (ch.title.toLowerCase().includes('intro') || ch.title.toLowerCase().includes('opening') || ch.title.toLowerCase().includes('outro') || ch.title.toLowerCase().includes('ending')) {
                         const startPercent = (ch.start / duration) * 100;
                         const widthPercent = ((ch.end - ch.start) / duration) * 100;
                         const div = document.createElement('div');
                         div.style.position = 'absolute';
                         div.style.left = startPercent + '%';
                         div.style.width = widthPercent + '%';
                         div.style.height = '100%';
                         div.style.backgroundColor = 'rgba(255, 255, 255, 0.4)';
                         div.style.zIndex = '15';
                         div.style.pointerEvents = 'none';
                         div.style.borderRadius = '2px';
                         progressInner.appendChild(div);
                      }
                   });
                }
             });

             const skipBtn = document.createElement('button');
             skipBtn.className = 'cw-skip-intro-btn hidden';
             skipBtn.innerHTML = '<ion-icon name="play-forward"></ion-icon> Skip Intro';
             skipBtn.style.position = 'absolute';
             skipBtn.style.bottom = '90px';
             skipBtn.style.right = '40px';
             skipBtn.style.padding = '10px 20px';
             skipBtn.style.backgroundColor = 'rgba(20,20,20,0.85)';
             skipBtn.style.color = '#fff';
             skipBtn.style.border = '1px solid rgba(255,255,255,0.15)';
             skipBtn.style.borderRadius = '8px';
             skipBtn.style.cursor = 'pointer';
             skipBtn.style.zIndex = '50';
             skipBtn.style.backdropFilter = 'blur(10px)';
             skipBtn.style.fontFamily = 'Inter, sans-serif';
             skipBtn.style.fontSize = '14px';
             skipBtn.style.fontWeight = '600';
             skipBtn.style.display = 'flex';
             skipBtn.style.alignItems = 'center';
             skipBtn.style.gap = '8px';
             skipBtn.style.transition = 'all 0.25s ease';
             skipBtn.style.opacity = '0';
             skipBtn.style.pointerEvents = 'none';
             skipBtn.style.transform = 'translateY(10px)';

             skipBtn.onmouseover = () => { skipBtn.style.backgroundColor = 'rgba(255,255,255,1)'; skipBtn.style.color = '#000'; };
             skipBtn.onmouseout = () => { skipBtn.style.backgroundColor = 'rgba(20,20,20,0.85)'; skipBtn.style.color = '#fff'; };

             let currentChapter = null;
             skipBtn.onclick = () => {
                if (currentChapter) {
                   art.currentTime = currentChapter.end;
                }
             };

             art.template.$player.appendChild(skipBtn);

             art.on('video:timeupdate', () => {
                const ct = art.currentTime;
                const active = animeChapters.find(ch => (ch.title.toLowerCase().includes('intro') || ch.title.toLowerCase().includes('opening') || ch.title.toLowerCase().includes('outro') || ch.title.toLowerCase().includes('ending')) && ct >= ch.start && ct < ch.end);

                if (active) {
                   currentChapter = active;
                   skipBtn.innerHTML = '<ion-icon name="play-forward"></ion-icon> Skip ' + active.title;
                   skipBtn.classList.remove('hidden');
                   skipBtn.style.opacity = '1';
                   skipBtn.style.pointerEvents = 'auto';
                   skipBtn.style.transform = 'translateY(0)';
                } else {
                   currentChapter = null;
                   skipBtn.style.opacity = '0';
                   skipBtn.style.pointerEvents = 'none';
                   skipBtn.style.transform = 'translateY(10px)';
                }
             });
          });
        }
      ],
      moreVideoAttr: {
        crossOrigin: 'anonymous',
        preload: 'auto',
        playsinline: 'true',
        'webkit-playsinline': 'true'
      },
      customType: {
        m3u8: function (video, url, art) {
          if (typeof Hls !== 'undefined' && Hls.isSupported()) {
            if (art.hls) {
              try { art.hls.destroy(); } catch (e) {}
            }
            const hls = new Hls({
              enableWorker: true,
              lowLatencyMode: true,
              backBufferLength: 90
            });
            hls.loadSource(url);
            hls.attachMedia(video);

            const applyAudioTrackPref = function () {
              if (!hls.audioTracks || hls.audioTracks.length === 0) return;
              const pref = (localStorage.getItem("cw_anime_audio_pref") || curPref) === 'dub';
              const targetLang = pref ? 'en' : 'ja';
              const targetName = pref ? 'eng' : 'jap';
              const trackIdx = hls.audioTracks.findIndex(t => 
                (t.lang && t.lang.toLowerCase().startsWith(targetLang)) ||
                (t.name && t.name.toLowerCase().includes(targetName))
              );
              if (trackIdx !== -1 && hls.audioTrack !== trackIdx) {
                hls.audioTrack = trackIdx;
              }
            };

            hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, applyAudioTrackPref);

            hls.on(Hls.Events.MANIFEST_PARSED, function (event, data) {
              applyAudioTrackPref();
              if (!is4kStream && !isFrom4kSession) {
                const qualityItems = [
                  { default: true, html: 'Auto', level: -1, height: 'auto' },
                  { default: false, html: '1080p', level: 0, height: 1080 },
                  { default: false, html: '720p', level: 1, height: 720 },
                  { default: false, html: '480p', level: 2, height: 480 },
                  { default: false, html: '360p', level: 3, height: 360 }
                ];

                const rawLevels = (hls.levels && hls.levels.length > 0) ? hls.levels : ((data && data.levels) ? data.levels : []);
                if (rawLevels && rawLevels.length > 0) {
                  qualityItems.forEach(item => {
                    if (typeof item.height === 'number') {
                      let bestIdx = -1;
                      let minDiff = Infinity;
                      rawLevels.forEach((lvl, idx) => {
                        const h = lvl.height || Math.round((lvl.width || 0) * 9 / 16) || 0;
                        if (h > 0) {
                          const diff = Math.abs(h - item.height);
                          if (diff < minDiff) {
                            minDiff = diff;
                            bestIdx = idx;
                          }
                        }
                      });
                      if (bestIdx !== -1) {
                        item.level = bestIdx;
                      }
                    }
                  });
                }

                const onQualitySelect = function (item) {
                  setHlsQualityLevel(art, item);
                  return item.html;
                };

                // Remove any quality button from bottom control bar (settings menu only)
                if (art.controls && art.controls['quality']) {
                  try {
                    art.controls.remove('quality');
                  } catch (e) {}
                }

                // Synchronize quality selector with detected HLS levels via Artplayer's update API
                try {
                  if (art.setting && typeof art.setting.update === 'function') {
                    art.setting.update({
                      name: 'quality',
                      html: 'Quality',
                      icon: '<ion-icon name="options-outline" style="font-size:1.2rem;"></ion-icon>',
                      tooltip: 'Auto',
                      width: 200,
                      selector: qualityItems,
                      onSelect: onQualitySelect
                    });
                  } else if (art.setting && typeof art.setting.add === 'function') {
                    try {
                      if (typeof art.setting.remove === 'function') art.setting.remove('quality');
                    } catch (err) {}
                    art.setting.add({
                      name: 'quality',
                      html: 'Quality',
                      icon: '<ion-icon name="options-outline" style="font-size:1.2rem;"></ion-icon>',
                      tooltip: 'Auto',
                      width: 200,
                      selector: qualityItems,
                      onSelect: onQualitySelect
                    });
                  }
                } catch (e) {
                  console.warn('[CineWatch] Error synchronizing quality setting:', e);
                }

                // Track automatic adaptive quality changes
                hls.on(Hls.Events.LEVEL_SWITCHED, function (evt, lvlData) {
                  if (hls.currentLevel === -1 && hls.levels && hls.levels[lvlData.level]) {
                    const activeLvl = hls.levels[lvlData.level];
                    const activeH = activeLvl.height || Math.round((activeLvl.width || 0) * 9 / 16) || 0;
                    if (activeH > 0) {
                      try {
                        const ctrl = art.controls && art.controls['quality'];
                        if (ctrl) {
                          ctrl.title = `Auto (${activeH}p)`;
                        }
                      } catch (e) {}
                    }
                  }
                });
              }
              video.play().catch(function(e) {
                video.muted = true;
                video.play().catch(function() {});
              });
            });
            let hlsNetErrorCount = 0;
            hls.on(Hls.Events.ERROR, function (event, data) {
              if (data.fatal) {
                switch (data.type) {
                  case Hls.ErrorTypes.NETWORK_ERROR:
                    hlsNetErrorCount++;
                    if (hlsNetErrorCount >= 2) {
                      if (tryNextCustomArtStream(art)) {
                        hlsNetErrorCount = 0;
                        return;
                      }
                      if (hlsNetErrorCount >= 4) {
                        try { art.destroy(); } catch(e) {}
                        if (activateExternalFallback()) return;
                        showCustomArtRetryOverlay(
                          'Stream Connection Interrupted',
                          'Could not load this stream in CineWatch Custom Player. Click Retry below.'
                        );
                        return;
                      }
                      hls.startLoad();
                      return;
                    } else {
                      hls.startLoad();
                    }
                    break;
                  case Hls.ErrorTypes.MEDIA_ERROR:
                    hls.recoverMediaError();
                    break;
                  default:
                    hls.startLoad();
                    break;
                }
              }
            });
            art.hls = hls;
            art.on('destroy', () => {
              try { hls.destroy(); } catch(e) {}
            });
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.setAttribute('playsinline', '');
            video.setAttribute('webkit-playsinline', '');
            video.src = url;
            video.play().catch(function(e) {
              video.muted = true;
              video.play().catch(function() {});
            });
          }
        },
        'anime-m3u8': function (video, url, art) {
          if (art.customType && typeof art.customType.m3u8 === 'function') {
            return art.customType.m3u8(video, url, art);
          }
        },
        mkv: function (video, url, art) {
          video.src = url;
          video.play().catch(function(e) {
            video.muted = true;
            video.play().catch(function() {});
          });
        },
      },
      settings: artSettings,
      contextmenu: [
        {
          name: 'cwHeader',
          index: 0,
          html: `<div class="cw-context-header">
            <div class="cw-context-brand">
              <span class="cw-brand-dot"></span>
              <span class="cw-brand-title">CINEWATCH <span>PRO</span></span>
            </div>
            <span class="cw-context-badge">${is4kStream || isFrom4kSession ? '4K ULTRA HD' : 'HD PRO'}</span>
          </div>`,
          click(contextmenu) {
            contextmenu.show = false;
          },
        },
        {
          name: 'hdrBoost',
          index: 35,
          html: `<div class="cw-context-row cw-context-action">
            <div class="cw-context-row-left">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
              <span>VLC Brightness (HDR Boost)</span>
            </div>
            <span class="cw-hdr-toggle-pill ${window._cwHdrBoostActive ? 'active' : ''}">${window._cwHdrBoostActive ? 'ON' : 'OFF'}</span>
          </div>`,
          click(contextmenu) {
            const vid = window.artPlayerInstance && window.artPlayerInstance.video;
            if (vid) {
              window._cwHdrBoostActive = !window._cwHdrBoostActive;
              if (window._cwHdrBoostActive) {
                vid.style.filter = 'brightness(1.18) contrast(1.08) saturate(1.12)';
                const pills = document.querySelectorAll('.cw-hdr-toggle-pill');
                pills.forEach(p => { p.textContent = 'ON'; p.classList.add('active'); });
                if (window.artPlayerInstance.notice) window.artPlayerInstance.notice.show = 'HDR Boost: Enabled (Matching VLC)';
              } else {
                vid.style.filter = 'none';
                const pills = document.querySelectorAll('.cw-hdr-toggle-pill');
                pills.forEach(p => { p.textContent = 'OFF'; p.classList.remove('active'); });
                if (window.artPlayerInstance.notice) window.artPlayerInstance.notice.show = 'HDR Boost: Disabled';
              }
            }
          },
        },
        {
          name: 'copyLink',
          index: 45,
          html: `<div class="cw-context-row cw-context-action">
            <div class="cw-context-row-left">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
              <span>Copy Stream Link</span>
            </div>
          </div>`,
          click(contextmenu) {
            const src = window.artPlayerInstance?.url || streamUrl;
            if (src && navigator.clipboard) {
              navigator.clipboard.writeText(src);
              if (window.artPlayerInstance?.notice) {
                window.artPlayerInstance.notice.show = 'Stream URL copied to clipboard!';
              }
            }
            contextmenu.show = false;
          },
        },
      ],
      controls: [
        {
          position: 'left',
          index: 50,
          style: { position: 'static' },
          html: centerTitleHtml,
          tooltip: isAnime ? `${ref?.title || 'Anime'} - Episode ${rawEp}` : (isTv ? `${ref?.title || 'Series'} - S${season} E${epNum}` : `${ref?.title || 'Movie'}`),
        }
      ],
    };

    const isInitialSrt = Boolean(subtitleUrl && subtitleUrl.includes('.srt'));
    artOptions.subtitle = {
      url: (subtitleUrl && subtitleUrl.trim().length > 0) ? subtitleUrl : 'data:text/vtt;base64,V0VCVlRUCgo=',
      type: isInitialSrt ? 'srt' : 'vtt',
      style: {
        color: '#ffffff',
        fontSize: '22px',
        textShadow: '0 2px 4px rgba(0,0,0,0.9), 0 0 2px #000',
        fontWeight: '600'
      },
      escape: false,
      encoding: 'utf-8',
    };

    window.artPlayerInstance = new Artplayer(artOptions);

    window.artPlayerInstance.on('ready', () => {
      // 0. Restore pending resume timestamp if resuming from Continue Watching
      try {
        const pendingSeek = Number(window._cwPendingSeekSec || 0);
        if (pendingSeek > 5 && window.artPlayerInstance) {
          const dur = window.artPlayerInstance.duration || 0;
          if (!dur || pendingSeek < dur - 5) {
            window.artPlayerInstance.currentTime = pendingSeek;
          }
          window._cwPendingSeekSec = 0;
        }
      } catch (e) {}

      // 0b. Periodically save real playback progress + epData to Continue Watching
      try {
        let lastCwSaveAt = 0;
        window.artPlayerInstance.on('video:timeupdate', () => {
          const art = window.artPlayerInstance;
          if (!art || !state.user) return;
          const ct = art.currentTime || 0;
          const dur = art.duration || 0;
          if (ct < 5 || dur <= 0) return;
          const now = Date.now();
          if (now - lastCwSaveAt < 4000) return;
          lastCwSaveAt = now;
          const cwId = ref?.id || state.currentPlayingMovie?.id;
          if (cwId && cwId !== "_episode_") {
            updateContinueWatching(cwId, ct, dur, epData || state.currentPlayingMovie?.epData || null);
          }
        });
      } catch (e) {}

      // 1. Remove ArtPlayer promo link
      try {
        if (window.artPlayerInstance && window.artPlayerInstance.contextmenu) {
          window.artPlayerInstance.contextmenu.remove('version');
        }
      } catch (e) {}

      // 2. Video Info Modal Enhancements & Reliable Close Handler
      try {
        const art = window.artPlayerInstance;
        const infoEl = art.template && art.template.$info;
        const infoCloseEl = art.template && art.template.$infoClose;
        const playerEl = art.template && art.template.$player;

        if (infoCloseEl) {
          infoCloseEl.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          `;
          infoCloseEl.setAttribute('aria-label', 'Close Video Info');
          infoCloseEl.title = 'Close Diagnostics (Esc)';

          // Robust click handler that stops propagation and immediately closes
          infoCloseEl.onclick = (e) => {
            if (e) {
              e.preventDefault();
              e.stopPropagation();
            }
            if (art.info) art.info.show = false;
          };
          infoCloseEl.onmousedown = (e) => {
            if (e) e.stopPropagation();
          };
        }

        if (infoEl) {
          // Stop propagation inside the panel so clicks don't toggle video pause/play
          infoEl.onclick = (e) => {
            if (e) e.stopPropagation();
          };
          infoEl.onmousedown = (e) => {
            if (e) e.stopPropagation();
          };
        }

        // Close on clicking player outside info panel
        if (playerEl) {
          playerEl.addEventListener('click', (e) => {
            if (art.info && art.info.show) {
              if (!e.target.closest('.art-info-panel') && !e.target.closest('.art-contextmenu')) {
                art.info.show = false;
              }
            }
          });
        }

        // Close on Escape key press
        const onEscKey = (e) => {
          if (e.key === 'Escape' || e.keyCode === 27) {
            if (art.info && art.info.show) {
              art.info.show = false;
            }
          }
        };
        document.addEventListener('keydown', onEscKey);
        art.on('destroy', () => {
          document.removeEventListener('keydown', onEscKey);
        });
      } catch (e) {
        console.warn('Error setting up ArtPlayer info close handlers:', e);
      }

      // Stop wheel propagation in settings menu so scrolling through long settings lists is effortless
      try {
        const art = window.artPlayerInstance;
        const settingEl = art.template && art.template.$setting;
        if (settingEl) {
          settingEl.addEventListener('wheel', (e) => {
            e.stopPropagation();
          }, { passive: true });
        }
      } catch (e) {}

      try {
        if (window.artPlayerInstance && window.artPlayerInstance.notice) {
          window.artPlayerInstance.notice.show = function() {};
        }
      } catch (e) {}
      
      if (window.artPlayerInstance && window.artPlayerInstance.template && window.artPlayerInstance.template.$subtitle) {
        window.artPlayerInstance.template.$subtitle.classList.add('notranslate');
        window.artPlayerInstance.template.$subtitle.setAttribute('translate', 'no');
      }

      if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
        window.artPlayerInstance.subtitle.show = true;
        if (subtitleUrl && subtitleUrl.trim().length > 0) {
          const isSrt = subtitleUrl.includes('.srt');
          const isKu = subtitleUrl.includes('lang=ckb') || subtitleUrl.includes('ckb') || (window._cwSubtitleTracks && window._cwSubtitleTracks.some(t => t.file === subtitleUrl && (t.srclang === 'ku' || (t.label||'').toLowerCase().includes('kurd'))));
          const subTrackMatch = window._cwSubtitleTracks && window._cwSubtitleTracks.find(t => t.file === subtitleUrl);
          const trackLabel = subTrackMatch ? (subTrackMatch.label || 'Subtitles') : (isKu ? 'Kurdish (Sorani)' : 'English');
          window.artPlayerInstance.subtitle.switch(subtitleUrl, {
            name: trackLabel,
            type: isSrt ? 'srt' : 'vtt'
          }).then(() => {
            if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
              window.artPlayerInstance.subtitle.show = true;
            }
            if (window.artPlayerInstance && window.artPlayerInstance.template && window.artPlayerInstance.template.$subtitle) {
              window.artPlayerInstance.template.$subtitle.classList.add('notranslate');
              window.artPlayerInstance.template.$subtitle.setAttribute('translate', 'no');
            }
          }).catch(() => {});
        }
      }
      try {
        const p = window.artPlayerInstance.play();
        if (p !== undefined) {
          p.catch(() => {
            if (window.artPlayerInstance) {
              window.artPlayerInstance.muted = true;
              window.artPlayerInstance.play().catch(() => {});
            }
          });
        }
      } catch (e) {}
    });

    window.artPlayerInstance.on('subtitleLoad', () => {
      if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
        window.artPlayerInstance.subtitle.show = true;
      }
    });

    window.artPlayerInstance.on('error', (err) => {
      try {
        console.warn("ArtPlayer stream notice/error:", err);
        if (tryNextCustomArtStream(window.artPlayerInstance)) {
          return;
        }
        if (!is4kStream && !isFrom4kSession) {
          try { window.artPlayerInstance.destroy(); } catch(e) {}
          if (activateExternalFallback()) return;
          showCustomArtRetryOverlay(
            'Stream Failed to Load',
            'CineWatch Custom Player could not play this source. Click Retry below to reconnect.'
          );
        }
      } catch (e) {}
    });

    // Dual-stream audio sync for browser-incompatible video audio (e.g., AC-3 Dolby on 4K files)
    const targetAudioUrl = isFrom4kSession ? (ref?.audioUrl || ref?.fourkAudioUrl || (window._FOURK_DATA && window._FOURK_DATA.find(f => f.videoUrl === cleanUrl || (ref && (f.id === ref.id || f.title === ref.title)))?.audioUrl)) : null;
    if (targetAudioUrl) {
      try {
        console.log("[CineWatch 4K] Initializing dual-stream AAC audio:", targetAudioUrl);
        let syncAudio = document.getElementById("cwSyncAudio");
        if (!syncAudio) {
          syncAudio = document.createElement("audio");
          syncAudio.id = "cwSyncAudio";
          syncAudio.style.display = "none";
          document.body.appendChild(syncAudio);
        }
        syncAudio.src = targetAudioUrl;
        syncAudio.preload = "auto";
        window._cwSyncAudio = syncAudio;

        const art = window.artPlayerInstance;
        if (art && art.video) {
          art.video.muted = true; // Mute silent AC3 track to avoid any hardware decode conflicts
        }

        const isVideoActive = () => {
          return art && art.video && !art.video.paused && !art.video.seeking && art.video.readyState >= 3;
        };

        const onVideoPauseOrWait = () => {
          if (syncAudio && !syncAudio.paused) {
            syncAudio.pause();
          }
        };

        const onVideoResume = () => {
          if (!syncAudio || !art || !art.video) return;
          if (isVideoActive()) {
            syncAudio.currentTime = art.video.currentTime;
            syncAudio.playbackRate = art.playbackRate || 1;
            syncAudio.play().catch(e => console.warn("[CineWatch 4K Audio] Play blocked:", e));
          } else {
            syncAudio.pause();
          }
        };

        // Pause audio immediately during seeking or waiting/buffering to prevent repeat loops
        art.on('seek', (time) => {
          onVideoPauseOrWait();
          syncAudio.currentTime = time;
        });
        if (art.video) {
          art.video.addEventListener('seeking', onVideoPauseOrWait);
          art.video.addEventListener('waiting', onVideoPauseOrWait);
          art.video.addEventListener('stalled', onVideoPauseOrWait);
          art.video.addEventListener('playing', onVideoResume);
          art.video.addEventListener('pause', onVideoPauseOrWait);
        }

        art.on('play', onVideoResume);
        art.on('pause', onVideoPauseOrWait);

        art.on('playbackRate', (rate) => {
          if (syncAudio) syncAudio.playbackRate = rate;
        });

        // Timeupdate: only adjust sync when video is actively rendering frames
        art.on('video:timeupdate', () => {
          if (!syncAudio || !art || !art.video) return;

          // If video is seeking, paused, or buffering, NEVER let audio run ahead or loop
          if (art.video.paused || art.video.seeking || art.video.readyState < 3) {
            if (!syncAudio.paused) syncAudio.pause();
            return;
          }

          if (syncAudio.paused && isVideoActive()) {
            syncAudio.currentTime = art.video.currentTime;
            syncAudio.play().catch(() => {});
            return;
          }

          const diff = syncAudio.currentTime - art.video.currentTime;
          // Clean seek if drift exceeds half a second
          if (Math.abs(diff) > 0.5) {
            syncAudio.currentTime = art.video.currentTime;
          } else if (Math.abs(diff) > 0.08) {
            // Smooth micro-alignment without jarring audio stutter or repeats
            syncAudio.playbackRate = (diff > 0 ? 0.95 : 1.05) * (art.playbackRate || 1);
          } else {
            syncAudio.playbackRate = art.playbackRate || 1;
          }
        });

        art.on('video:volumechange', () => {
          syncAudio.volume = art.volume;
          syncAudio.muted = art.muted;
        });

        art.on('destroy', () => {
          syncAudio.pause();
          syncAudio.src = '';
          window._cwSyncAudio = null;
        });

        if (isVideoActive()) {
          syncAudio.currentTime = art.video.currentTime;
          syncAudio.play().catch(() => {});
        }
        document.addEventListener('click', function unlockAudio() {
          if (window._cwSyncAudio && window.artPlayerInstance && isVideoActive()) {
            window._cwSyncAudio.play().catch(() => {});
          }
        }, { once: true });
      } catch (audioErr) {
        console.warn("[CineWatch 4K Audio] Could not attach synced audio track:", audioErr);
      }
    } else {
      const existingSyncAudio = document.getElementById("cwSyncAudio");
      if (existingSyncAudio) {
        existingSyncAudio.pause();
        existingSyncAudio.removeAttribute("src");
        existingSyncAudio.load();
      }
      window._cwSyncAudio = null;
    }

    if (window.artPlayerInstance && window.artPlayerInstance.subtitle) {
      window.artPlayerInstance.subtitle.show = true;
    }
  } catch (err) {
    console.error("Failed to init ArtPlayer:", err);
  }
}

function updateIframeServer(serverOverride) {
  if (!window.currentIframeData) return;
  const data = window.currentIframeData;
  const iframe = document.getElementById('iframeElement');
  const serverSelectWrap = document.getElementById('serverSelectWrap');
  const serverBar = document.getElementById('playerServerBar');
  const detailsServer = document.getElementById("detailsServerSelector");

  if (serverSelectWrap) {
    serverSelectWrap.style.display = 'none';
    serverSelectWrap.classList.add('hidden');
  }
  if (serverBar) {
    serverBar.style.display = 'none';
    serverBar.classList.add('hidden');
  }
  if (detailsServer) {
    detailsServer.style.display = 'none';
    detailsServer.classList.add('hidden');
  }

  const parentMovie = data.parentId ? MOVIES.find(m => String(m.id) === String(data.parentId) || String(m.videoUrl) === String(data.parentId)) : null;
  const selfMovie = !parentMovie && data.id ? MOVIES.find(m => String(m.videoUrl) === String(data.id) || String(m.id) === String(data.id)) : null;
  const refMovie = parentMovie || selfMovie;

  initArtPlayerForAnime(data.id, refMovie, parentMovie, data);
}

function navigateToEpisode(offset) {
  const current = state.currentPlayingMovie;
  if (!current || !current.epData) return;

  const movie = MOVIES.find(m => m.id === current.id);
  if (!movie || !movie.seasons) return;

  let sIdx = movie.seasons.findIndex(s => s.season === current.epData.season);
  if (sIdx === -1) return;

  let epIdx = movie.seasons[sIdx].episodes.findIndex(e => e.episode === current.epData.episode);
  if (epIdx === -1) return;

  epIdx += offset;

  if (epIdx >= movie.seasons[sIdx].episodes.length) {
    sIdx += 1;
    epIdx = 0;
  } else if (epIdx < 0) {
    sIdx -= 1;
    if (sIdx >= 0) {
      epIdx = movie.seasons[sIdx].episodes.length - 1;
    }
  }

  if (sIdx >= 0 && sIdx < movie.seasons.length) {
    const nextSeason = movie.seasons[sIdx];
    const nextEp = nextSeason.episodes[epIdx];

    let epUrl = nextEp.fourkVideoUrl || nextEp.videoUrl;
    if (!epUrl) {
      const mediaId = movie.cinesrcId || movie.videoUrl;
      if (mediaId) {
        const absEp = nextEp.absoluteEpisode || "";
        const aniId = movie.anilistId || "";
        epUrl = `tv_embed:${mediaId}:${nextSeason.season}:${nextEp.episode}:${absEp}:${aniId}`;
      }
    }

    if (epUrl) {
      const mediaId = movie.id || movie.videoUrl || movie.title;
      const epTitle = `${movie.title} - S${nextSeason.season}E${nextEp.episode}: ${nextEp.title}`;
      openVideoPlayerWithUrl(epUrl, epTitle, mediaId, { season: nextSeason.season, episode: nextEp.episode });
    }
  } else {
    showToast(offset > 0 ? "You've reached the end of the series!" : "You are at the very first episode.");
  }
}

document.getElementById("playerNextEpBtn")?.addEventListener("click", () => navigateToEpisode(1));
document.getElementById("playerPrevEpBtn")?.addEventListener("click", () => navigateToEpisode(-1));

// ==========================================
// BACK TO TOP BUTTON
// ==========================================
(function () {
  const btn = document.getElementById("backToTopBtn");
  if (!btn) return;

  const SHOW_THRESHOLD = 350; // px scrolled before button appears

  // Show / hide based on scroll position
  function onScroll() {
    const isHome = state.activeView === "home";
    if (window.scrollY > SHOW_THRESHOLD && isHome) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  }

  // Smooth scroll to top on click
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Listen for scroll (passive for performance)
  window.addEventListener("scroll", onScroll, { passive: true });

  // Run once on load in case page starts scrolled
  onScroll();
})();

// ==========================================
// DYNAMIC GLASSMORPHIС NAVBAR SCROLL HANDLER
// ==========================================
(function initNavbarScroll() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  function updateNavbar() {
    if (window.scrollY > 20) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();
})();

// ==========================================
// LIQUID GLASS NAVBAR SWITCHING GLIDER
// ==========================================
(function initNavGliderModule() {
  function setupGlider() {
    const container = document.getElementById("navLinksContainer") || document.querySelector(".nav-links");
    if (!container) return;

    let glider = container.querySelector(".nav-glider");
    if (!glider) return;

    const links = Array.from(container.querySelectorAll(".nav-link"));

    function positionGliderTo(link, animate = true) {
      if (!link || !container.contains(link)) {
        glider.style.opacity = "0";
        return;
      }
      const containerRect = container.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();

      // Guard against initial zero-dimension layout before fonts load
      if (linkRect.width === 0) return;

      const left = linkRect.left - containerRect.left;
      const top = linkRect.top - containerRect.top;
      const width = linkRect.width;
      const height = linkRect.height;

      if (!animate) {
        glider.style.transition = "none";
      } else {
        glider.style.transition = "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), width 0.34s cubic-bezier(0.22, 1, 0.36, 1), height 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease";
      }

      glider.style.transform = `translate(${left}px, ${top}px)`;
      glider.style.width = `${width}px`;
      glider.style.height = `${height}px`;
      glider.style.opacity = "1";

      if (!animate) {
        glider.offsetHeight; // Force reflow
        glider.style.transition = "";
      }
    }

    function getActiveLink() {
      return container.querySelector(".nav-link.active") || links[0];
    }

    // Set initial position with micro-retry for font rendering
    setTimeout(() => positionGliderTo(getActiveLink(), false), 50);
    setTimeout(() => positionGliderTo(getActiveLink(), false), 200);

    links.forEach((link) => {
      const onHover = () => positionGliderTo(link, true);
      link.addEventListener("mouseenter", onHover);
      link.addEventListener("mouseover", onHover);
      link.addEventListener("pointerenter", onHover);
    });

    const onLeave = () => positionGliderTo(getActiveLink(), true);
    container.addEventListener("mouseleave", onLeave);
    container.addEventListener("pointerleave", onLeave);

    window.updateNavGlider = function (animate = true) {
      setTimeout(() => {
        positionGliderTo(getActiveLink(), animate);
      }, 30);
    };

    window.addEventListener("resize", () => {
      positionGliderTo(getActiveLink(), false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupGlider);
  } else {
    setupGlider();
  }
  window.addEventListener("load", () => {
    if (window.updateNavGlider) window.updateNavGlider(false);
  });
})();

function trackVisit() {
  // Check if visitor is likely a bot/crawler
  const isBot = /bot|googlebot|crawler|spider|robot|crawling/i.test(navigator.userAgent) || navigator.webdriver;
  if (isBot) return;

  // Only track once per session so refreshing doesn't artificially inflate the count
  if (sessionStorage.getItem('cinewatch_visit_tracked')) {
    return;
  }

  fetch(`${CW_API_BASE}/api/page-load`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        sessionStorage.setItem('cinewatch_visit_tracked', 'true');
      }
    })
    .catch(err => console.error("Error tracking visit:", err));
}


// ==========================================
// PUBLIC MEDIA VIEW COUNTER (Movies, Series & Anime)
// ==========================================
window._cwMediaViews = window._cwMediaViews || {};

function cwGetMediaViewKey(movieId, is4k = false) {
  const id = String(movieId || "").trim();
  if (!id || id === "_episode_") return "";
  if (is4k && !id.startsWith("4k:")) return `4k:${id}`;
  return id;
}

function cwGetMediaViewCount(movieId, is4k = false) {
  const key = cwGetMediaViewKey(movieId, is4k);
  if (!key) return 0;
  return Number(window._cwMediaViews[key] || 0);
}

function cwFormatCompactViews(count) {
  const n = Math.max(0, Number(count) || 0);
  if (n >= 1000000) return `${formatNumber((n / 1000000).toFixed(1).replace(/\.0$/, ""))}M`;
  if (n >= 1000) return `${formatNumber((n / 1000).toFixed(1).replace(/\.0$/, ""))}K`;
  return formatNumber(n.toLocaleString("en-US"));
}

function cwFormatDetailsViews(count) {
  const n = Math.max(0, Number(count) || 0);
  const cookies = document.cookie || "";
  const isCkb = cookies.includes("googtrans=/en/ckb");
  const isAr = cookies.includes("googtrans=/en/ar");
  const numStr = n >= 10000 ? cwFormatCompactViews(n) : formatNumber(n.toLocaleString("en-US"));
  if (isCkb) return `${numStr} بینین`;
  if (isAr) return `${numStr} مشاهدة`;
  return `${numStr} ${n === 1 ? "view" : "views"}`;
}

function cwRefreshAllViewBadges(targetId = null) {
  const safeAttr = targetId ? String(targetId).replace(/["\\]/g, "\\$&") : "";
  const selector = targetId
    ? `.cw-card-views-badge[data-views-id="${safeAttr}"]`
    : ".cw-card-views-badge[data-views-id]";
  document.querySelectorAll(selector).forEach((badge) => {
    const id = badge.dataset.viewsId;
    const count = cwGetMediaViewCount(id);
    const span = badge.querySelector("span");
    if (span) span.textContent = cwFormatCompactViews(count);
    badge.setAttribute("aria-label", `${count} views`);
    badge.classList.toggle("hidden", count <= 0);
  });

  const activeDetailsId = window._cwActiveDetailsViewId;
  if (activeDetailsId && (!targetId || String(targetId) === String(activeDetailsId))) {
    const detailsCountEl = document.getElementById("detailsViewsCount");
    if (detailsCountEl) {
      detailsCountEl.textContent = cwFormatDetailsViews(cwGetMediaViewCount(activeDetailsId));
    }
  }
}

async function cwUpdateDetailsViewsUI(movieId, is4k = false) {
  const viewKey = cwGetMediaViewKey(movieId, is4k);
  if (!viewKey) return;
  window._cwActiveDetailsViewId = viewKey;
  const countEl = document.getElementById("detailsViewsCount");
  if (!countEl) return;
  countEl.textContent = cwFormatDetailsViews(cwGetMediaViewCount(viewKey));

  if (window.CW_API && typeof window.CW_API.getMediaViews === "function") {
    const fresh = await window.CW_API.getMediaViews(viewKey);
    if (typeof fresh === "number" && fresh >= 0) {
      window._cwMediaViews[viewKey] = Math.max(cwGetMediaViewCount(viewKey), fresh);
      cwRefreshAllViewBadges(viewKey);
    }
  }
}

async function cwRecordMediaViewOnce(movieId, is4k = false) {
  const id = cwGetMediaViewKey(movieId, is4k);
  if (!id) return;
  try {
    const viewedRaw = sessionStorage.getItem("cw_viewed_media");
    const viewed = viewedRaw ? JSON.parse(viewedRaw) : {};
    if (viewed[id]) return;
    viewed[id] = 1;
    sessionStorage.setItem("cw_viewed_media", JSON.stringify(viewed));
  } catch (_) {}

  window._cwMediaViews[id] = cwGetMediaViewCount(id) + 1;
  cwRefreshAllViewBadges(id);

  if (window.CW_API && typeof window.CW_API.recordMediaView === "function") {
    const serverCount = await window.CW_API.recordMediaView(id);
    if (typeof serverCount === "number" && serverCount > 0) {
      window._cwMediaViews[id] = serverCount;
      cwRefreshAllViewBadges(id);
    }
  }
}

async function cwLoadAllMediaViews() {
  if (!window.CW_API || typeof window.CW_API.getAllMediaViews !== "function") return;
  const map = await window.CW_API.getAllMediaViews();
  if (map && typeof map === "object") {
    window._cwMediaViews = { ...map, ...window._cwMediaViews };
    for (const k of Object.keys(map)) {
      window._cwMediaViews[k] = Math.max(Number(map[k]) || 0, Number(window._cwMediaViews[k]) || 0);
    }
    cwRefreshAllViewBadges();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => setTimeout(cwLoadAllMediaViews, 300));
} else {
  setTimeout(cwLoadAllMediaViews, 300);
}

// ==========================================
// RATINGS SYSTEM
// ==========================================
const STAR_PATH = "M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L1 9.3l7.1-.7z";
let currentSavedRating = 0;
let liveAnimFrame = null;

async function initializeRatingSystem(movieId) {
  const starsContainer = document.getElementById('starContainer');
  const badgeRating = document.getElementById('detailsRating');

  if (!starsContainer) return;

  const userRatingLabel = document.getElementById('userRatingLabel');
  if (userRatingLabel) {
    const cookies = document.cookie || '';
    const isCkb = cookies.includes('googtrans=/en/ckb');
    const isAr = cookies.includes('googtrans=/en/ar');
    userRatingLabel.textContent = isCkb ? 'هەڵسەنگاندن' : (isAr ? 'التقييم' : 'Rate:');
  }

  starsContainer.innerHTML = ''; // Clear container

  // Track original IMDB score to fallback if 0 community ratings
  const originalBadgeScore = badgeRating ? badgeRating.textContent : '0.0';

  // Build the 5 SVG stars unconditionally so the UI always appears
  for (let i = 1; i <= 5; i++) {
    starsContainer.appendChild(buildStar(i, movieId, badgeRating));
  }

  try {
    const stats = await window.CW_API.getRatingsStats(movieId);

    if (badgeRating) {
      if (stats.average > 0) {
        badgeRating.textContent = `${stats.average.toFixed(1)} (${stats.totalRatings})`;
      } else {
        badgeRating.textContent = originalBadgeScore;
      }
    }

    const userRating = await window.CW_API.getUserRating(movieId);
    if (userRating !== null) {
      currentSavedRating = userRating;
    } else {
      currentSavedRating = 0;
    }
  } catch (err) {
    console.warn('Failed to fetch ratings from Supabase:', err);
  }

  // Render the initial state (either 0 or what was fetched)
  renderStars(currentSavedRating);
}

function buildStar(index, movieId, badgeRating) {
  const wrap = document.createElement('div');
  wrap.className = 'star';
  wrap.dataset.index = index;

  wrap.innerHTML = `
    <svg class="bg-star" viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg>
    <div class="fill-star"><svg viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg></div>
    <div class="tooltip">0</div>
  `;

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const half = (e.clientX - rect.left) < rect.width / 2;
    const hoverRating = index - (half ? 0.5 : 0);
    wrap.querySelector('.tooltip').textContent = hoverRating.toFixed(1);
    renderStars(hoverRating);
  });

  wrap.addEventListener('mouseleave', () => {
    renderStars(currentSavedRating);
  });

  wrap.addEventListener('click', async (e) => {
    const user = await window.CW_API.getCurrentUser();
    if (!user) {
      showToast('You must be signed in to rate!', 'error');
      openAuthModal();
      return;
    }

    const rect = wrap.getBoundingClientRect();
    const half = (e.clientX - rect.left) < rect.width / 2;
    currentSavedRating = index - (half ? 0.5 : 0);

    renderStars(currentSavedRating);
    showFeedback();
    triggerPop();

    try {
      const rateRes = await window.CW_API.postRating(movieId, currentSavedRating);
      if (rateRes.success) {
        const fresh = await window.CW_API.getRatingsStats(movieId);
        if (badgeRating) {
          badgeRating.textContent = `${fresh.average.toFixed(1)} (${fresh.totalRatings})`;
        }
      } else {
        showToast(rateRes.error || 'Failed to save rating', 'error');
      }
    } catch (err) {
      showToast('Failed to save rating', 'error');
    }
  });

  return wrap;
}

function getColorBand(rating) {
  if (rating <= 2) return 'red';
  if (rating <= 3.5) return 'yellow';
  return 'green';
}

function renderStars(rating) {
  const container = document.getElementById('starContainer');
  if (!container) return;
  const band = getColorBand(rating);
  const stars = container.querySelectorAll('.star');

  stars.forEach((star, i) => {
    const starIndex = i + 1;
    const fill = star.querySelector('.fill-star');
    let pct = 0;

    if (rating >= starIndex) pct = 100;
    else if (rating >= starIndex - 0.5) pct = 50;
    else pct = 0;

    fill.style.width = pct + '%';
    star.classList.toggle('active', pct > 0);

    star.classList.remove('red', 'yellow', 'green');
    if (pct > 0) star.classList.add(band);
  });

  updateScoreColor(rating);
}

function updateScoreColor(rating) {
  const band = getColorBand(rating);
  const colorMap = { red: '#ff6b6b', yellow: '#ffd54a', green: '#5adc6e' };
  const liveEl = document.getElementById('liveValue');
  if (!liveEl) return;

  liveEl.style.color = colorMap[band];

  const start = parseFloat(liveEl.dataset.current || '0');
  const end = rating;
  const duration = 300;
  const startTime = performance.now();

  if (liveAnimFrame) cancelAnimationFrame(liveAnimFrame);

  function step(now) {
    const t = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = start + (end - start) * eased;
    liveEl.textContent = value.toFixed(1);
    liveEl.dataset.current = value;
    if (t < 1) {
      liveAnimFrame = requestAnimationFrame(step);
    } else {
      liveEl.dataset.current = end;
    }
  }
  liveAnimFrame = requestAnimationFrame(step);
}

function showFeedback() {
  const feedback = document.getElementById('ratedFeedback');
  if (feedback) {
    feedback.classList.add('show');
    setTimeout(() => feedback.classList.remove('show'), 1500);
  }
}

function triggerPop() {
  const container = document.getElementById('starContainer');
  if (!container) return;
  const stars = container.querySelectorAll('.star.active');
  stars.forEach(star => {
    star.classList.remove('pop');
    void star.offsetWidth;
    star.classList.add('pop');
  });
}

window.check4KAccess = function() {
  if (typeof switchView === 'function') {
    switchView('4k');
  } else {
    window.location.href = "index.html?section=4k";
  }
};

// ============================================================
// VIP & Ad Visibility Engine — Guaranteed Ad Removal & Badges
// ============================================================

function isUserVip() {
  // Rand Bahjat Ultimate VIP permanent access
  try {
    let user = state && state.user;
    if (!user) {
      const uStr = sessionStorage.getItem('cinewatch_user') || localStorage.getItem('cinewatch_user') || localStorage.getItem('cw_user');
      if (uStr && uStr !== 'null') user = typeof uStr === 'string' ? JSON.parse(uStr) : uStr;
    }
    
    // If there is no user logged in, they cannot be VIP
    if (!user || user === 'null' || typeof user !== 'object' || Object.keys(user).length === 0 || (!user.email && !user.name && !user.username)) {
      return false;
    }

    // Verified Site Owner ALWAYS has Ultimate VIP
    if (cwIsVerifiedOwner(user)) {
      localStorage.removeItem('cw_user_cancelled_vip');
      localStorage.setItem('cw_is_vip', 'true');
      sessionStorage.setItem('cw_is_vip', 'true');
      localStorage.setItem('cw_vip_tier', 'Ultimate');
      localStorage.setItem('userVipTier', 'ultimate');
      window.userVipTier = 'ultimate';
      user.isVip = true;
      user.vipTier = 'Ultimate';
      user.plan = 'Ultimate (1 Year)';
      user.vipExpiresAt = '2027-10-21';
      return true;
    }

    if (localStorage.getItem('cw_user_cancelled_vip') === 'true') {
      return false;
    }

    if (user) {
      if (user.isVip || user.role === 'admin' || user.vipTier === 'Ultimate') {
        return true;
      }
    }
    if (localStorage.getItem('cw_is_vip') === 'true' || sessionStorage.getItem('cw_is_vip') === 'true' || localStorage.getItem('userVipTier') === 'ultimate') {
      return true;
    }
  } catch(e) {}
  return false;
}
window.isUserVip = isUserVip;

function activateVip(planName) {
  const plan = planName || "VIP";
  localStorage.removeItem('cw_user_cancelled_vip');
  localStorage.setItem('cw_is_vip', 'true');
  localStorage.setItem('cw_vip_tier', plan);
  localStorage.setItem('cw_state', JSON.stringify({ user: { isVip: true, vipTier: plan } }));
  sessionStorage.setItem('cw_is_vip', 'true');

  if (!state.user) {
    state.user = { name: "VIP Member", email: "", isVip: true, vipTier: plan };
  } else {
    state.user.isVip = true;
    state.user.vipTier = plan;
  }

  try {
    sessionStorage.setItem('cinewatch_user', JSON.stringify(state.user));
    localStorage.setItem('cinewatch_user', JSON.stringify(state.user));
  } catch(e) {}

  localStorage.removeItem('cw_pending_order_id');
  localStorage.removeItem('cw_pending_vip_tx');

  if (window._cwVipPollTimer) {
    clearInterval(window._cwVipPollTimer);
    window._cwVipPollTimer = null;
  }

  if (typeof initThemeAccent === 'function') initThemeAccent();
  updateAdsVisibility();
  renderVipBadges();
  renderUserBadge();
}
window.activateVip = activateVip;

function cancelVipSubscription() {
  localStorage.setItem('cw_user_cancelled_vip', 'true');
  localStorage.setItem('cw_is_vip', 'false');
  localStorage.removeItem('cw_is_vip');
  sessionStorage.removeItem('cw_is_vip');
  localStorage.setItem('cw_vip_tier', 'free');
  localStorage.setItem('userVipTier', 'free');
  window.userVipTier = 'free';

  // Revert theme to default Crimson Red since VIP is cancelled
  if (typeof applyThemeColor === 'function') {
    applyThemeColor('red', null, null, 'Crimson Red');
  }

  if (state && state.user) {
    state.user.isVip = false;
    state.user.vipTier = 'free';
    try {
      sessionStorage.setItem('cinewatch_user', JSON.stringify(state.user));
      localStorage.setItem('cinewatch_user', JSON.stringify(state.user));
    } catch(e) {}
    if (typeof saveUser === 'function') saveUser(state.user);
  }

  // Update cloud profile if Supabase/API is connected
  if (window.CW_API) {
    if (typeof window.CW_API.updateProfile === 'function') {
      window.CW_API.updateProfile({ isVip: false, vipTier: 'free' }).catch(() => {});
    }
    if (typeof window.CW_API.cancelVipSubscription === 'function') {
      window.CW_API.cancelVipSubscription().catch(() => {});
    }
  }

  // Update UI components
  if (typeof updateAdsVisibility === 'function') updateAdsVisibility();
  if (typeof renderVipBadges === 'function') renderVipBadges();
  if (typeof renderUserBadge === 'function') renderUserBadge();

  if (typeof showToast === 'function') {
    showToast("Subscription cancelled. You are now on the Free tier.", "info");
  }
}
window.cancelVipSubscription = cancelVipSubscription;

window.openCancelSubModal = function() {
  let modal = document.getElementById('cwCancelSubModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cwCancelSubModal';
    modal.className = 'cw-confirm-modal-wrap';
    modal.innerHTML = `
      <div class="cw-confirm-modal-backdrop" onclick="closeCancelSubModal()"></div>
      <div class="cw-confirm-modal-card">
        <div class="cw-confirm-icon-wrap" style="color: #ef4444; background: rgba(239, 68, 68, 0.12);">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h3 class="cw-confirm-title">Cancel VIP Subscription?</h3>
        <p class="cw-confirm-desc">Are you sure you want to cancel your VIP subscription? You will lose access to crystal-clear 4K Ultra HD streaming, ad-free playback, and VIP perks.</p>
        <div class="cw-confirm-actions">
          <button class="cw-confirm-btn keep-btn" onclick="closeCancelSubModal()">Keep VIP</button>
          <button class="cw-confirm-btn cancel-btn" onclick="confirmCancelSub()">Yes, Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  modal.classList.add('open');
};

window.closeCancelSubModal = function() {
  const modal = document.getElementById('cwCancelSubModal');
  if (modal) modal.classList.remove('open');
};

window.confirmCancelSub = function() {
  closeCancelSubModal();
  cancelVipSubscription();
};


function getUserVipTierName() {
  try {
    let user = (typeof state !== 'undefined' && state && state.user) ? state.user : null;
    if (!user) {
      const uStr = sessionStorage.getItem('cinewatch_user') || localStorage.getItem('cinewatch_user') || localStorage.getItem('cw_user');
      if (uStr && uStr !== 'null') user = typeof uStr === 'string' ? JSON.parse(uStr) : uStr;
    }

    if (cwIsVerifiedOwner(user)) {
      return 'Ultimate';
    }

    let rawTier = (user && (user.vipTier || user.plan)) ||
                  localStorage.getItem('cw_vip_tier') ||
                  sessionStorage.getItem('cw_vip_tier') ||
                  localStorage.getItem('userVipTier') ||
                  (typeof window !== 'undefined' && window.userVipTier) ||
                  '';
    rawTier = String(rawTier).toLowerCase().trim();

    if (rawTier.includes('ultimate') || rawTier.includes('diamond')) return 'Ultimate';
    if (rawTier.includes('pro') || rawTier.includes('gold')) return 'Pro';
    if (rawTier.includes('advanced') || rawTier.includes('bronze')) return 'Advanced';
    if (rawTier.includes('vip')) return 'VIP';
    if (rawTier && rawTier !== 'free' && rawTier !== 'null' && rawTier !== 'undefined') {
      return rawTier.charAt(0).toUpperCase() + rawTier.slice(1);
    }
  } catch(e) {}
  return 'Free';
}
window.getUserVipTierName = getUserVipTierName;

function renderVipBadges() {
  let user = null;
  try {
    user = state && state.user;
    if (!user) {
      const uStr = sessionStorage.getItem('cinewatch_user') || localStorage.getItem('cinewatch_user') || localStorage.getItem('cw_user');
      if (uStr && uStr !== 'null') user = typeof uStr === 'string' ? JSON.parse(uStr) : uStr;
    }
  } catch(e) {}
  
  const isMockUser = user && user.name === "VIP Member" && (!user.email || user.email === "");
  const isLoggedIn = !!(user && user !== 'null' && typeof user === 'object' && Object.keys(user).length > 0 && !isMockUser && (user.email || user.name || user.username));
  const isVip = typeof isUserVip === 'function' ? isUserVip() : false;

  // 1. Update Navbar VIP Button
  const navVip = document.getElementById("navVipBtn");
  if (navVip) {
    if (isVip) {
      navVip.classList.add("vip-active-btn");
      navVip.style.cssText = "background: linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(239, 68, 68, 0.25)) !important; border: 1.5px solid #fbbf24 !important; color: #fbbf24 !important; box-shadow: 0 0 15px rgba(251, 191, 36, 0.35) !important;";
      const tierLabel = typeof getUserVipTierName === 'function' ? getUserVipTierName() : 'Ultimate';
      navVip.innerHTML = `
        <span style="font-size: 1.1rem; line-height: 1;">👑</span>
        <span class="vip-text notranslate" translate="no" style="color: #fbbf24; font-weight: 800; letter-spacing: 0.5px;">${tierLabel}</span>
      `;
      navVip.onclick = (e) => {
        e.preventDefault();
        switchView("4k");
      };
    } else {
      navVip.classList.remove("vip-active-btn");
      navVip.style.cssText = "";
      navVip.innerHTML = `
        <svg class="vip-icon" style="width:18px;height:18px;margin-right:2px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path>
        </svg>
        <span class="vip-text notranslate" translate="no">Upgrade</span>
      `;
      navVip.onclick = (e) => {
        e.preventDefault();
        if (typeof openVipModal === 'function') {
          openVipModal();
        }
      };
    }
  }

  // 2. Update Sidebar user status
  const userStatusEl = document.querySelector(".sidebar-user .user-status");
  if (userStatusEl) {
    if (isVip) {
      userStatusEl.innerHTML = '👑 <span style="color:#fbbf24; font-weight:bold;">CineWatch VIP</span>';
    } else {
      userStatusEl.textContent = 'CineWatch';
    }
  }

  // Account panel VIP card removed as requested

  // ULTIMATE VIP badge on sidebar removed as requested
}
window.renderVipBadges = renderVipBadges;

function updateAdsVisibility() {
  const isVip = isUserVip();

  if (isVip) {
    document.body.classList.add('cw-ads-hidden');

    const adIds = [
      'cwAdBannerTop',
      'cwAdSticky',
      'cwHomeAd1',
      'cwHomeAd2',
      'cwInterstitialAdModal'
    ];
    adIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.style.setProperty('pointer-events', 'none', 'important');
      }
    });

    document.querySelectorAll('script[src*="profitableratecpmnetwork"], script[src*="highrevenueformat"]').forEach(s => s.remove());

    window._cwPopundersInjected = true;
    window.injectPopunders = function() {};
  } else {
    document.body.classList.remove('cw-ads-hidden');
  }
}
window.updateAdsVisibility = updateAdsVisibility;

// Background check for pending VIP orders
async function checkPendingVipStatus() {
  // Check URL parameters for instant activation from Push Notification
  try {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('vip_status') === 'approved' || urlParams.get('vip_activated') === 'true') {
      const orderPlan = urlParams.get('plan') || 'VIP';
      activateVip(orderPlan);
      window.history.replaceState({}, document.title, window.location.pathname);
      if (typeof showToast === 'function') {
        showToast("🎉 VIP Activated! Welcome to CineWatch VIP — Ad-Free & 4K streaming.", "success");
      }
      return;
    }
  } catch(e) {}

  // If already verified VIP, ensure state & badges
  if (isUserVip()) {
    activateVip(localStorage.getItem('cw_vip_tier') || 'VIP');
    return;
  }

  const pendingOrderId = localStorage.getItem('cw_pending_order_id');
  const pendingTx = localStorage.getItem('cw_pending_vip_tx');
  const orders = JSON.parse(localStorage.getItem('cinewatch_vip_orders') || '[]');

  let queryId = pendingOrderId;
  let queryRef = localStorage.getItem('cw_pending_order_ref') || '';
  if (!queryId && pendingTx) {
    try {
      const parsed = JSON.parse(pendingTx);
      queryId = parsed.orderId;
      queryRef = parsed.txId || '';
    } catch(e) {}
  }
  if (!queryId && orders.length > 0) {
    queryId = orders[0].id;
    queryRef = orders[0].reference || '';
  }

  if (!queryId && !queryRef) return;

  try {
    let sbClient = window.CW_API && window.CW_API.supabase;
    if (!sbClient) return;

    let query = sbClient.from('vip_orders').select('*').eq('status', 'approved');
    if (queryId) {
      query = query.eq('order_id', queryId);
    } else if (queryRef) {
      query = query.eq('reference', queryRef);
    }

    const { data, error } = await query.limit(1);

    if (data && data.length > 0) {
      const order = data[0];
      activateVip(order.plan || "VIP");
      sessionStorage.setItem('cw_vip_just_approved', 'true');
      
      if (typeof showToast === 'function') {
        showToast("🎉 VIP Payment Approved! Refreshing CineWatch with VIP privileges...", "success");
      }
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      return;
    }
  } catch(e) {
    console.warn("Error checking VIP status", e);
  }
}
window.checkPendingVipStatus = checkPendingVipStatus;



// ============================================================
// VIP THEME ACCENT COLOR ENGINE (Available for Advanced, Pro & Ultimate)
// ============================================================

const CW_THEMES = [
  { id: 'red', name: 'Crimson Red', primary: '#e50914', hover: '#ff2e38', glow: 'rgba(229, 9, 20, 0.45)' },
  { id: 'violet', name: 'Cyber Violet', primary: '#8b5cf6', hover: '#a78bfa', glow: 'rgba(139, 92, 246, 0.45)' },
  { id: 'cyan', name: 'Electric Cyan', primary: '#06b6d4', hover: '#22d3ee', glow: 'rgba(6, 182, 212, 0.45)' },
  { id: 'emerald', name: 'Emerald Neon', primary: '#10b981', hover: '#34d399', glow: 'rgba(16, 185, 129, 0.45)' },
  { id: 'gold', name: 'Royal Gold', primary: '#f59e0b', hover: '#fbbf24', glow: 'rgba(245, 158, 11, 0.45)' },
  { id: 'pink', name: 'Neon Pink', primary: '#ec4899', hover: '#f472b6', glow: 'rgba(236, 72, 153, 0.45)' },
  { id: 'orange', name: 'Sunset Orange', primary: '#f97316', hover: '#fb923c', glow: 'rgba(249, 115, 22, 0.45)' },
  { id: 'blue', name: 'Cobalt Blue', primary: '#3b82f6', hover: '#60a5fa', glow: 'rgba(59, 130, 246, 0.45)' }
];

function canCustomizeTheme() {
  if (typeof isUserVip === 'function') {
    return isUserVip();
  }
  return false;
}
window.canCustomizeTheme = canCustomizeTheme;

function initThemeAccent() {
  if (canCustomizeTheme()) {
    const saved = localStorage.getItem('cw_theme_primary');
    if (saved) {
      const name = localStorage.getItem('cw_theme_name') || 'Custom';
      applyThemeColor(saved, null, null, name);
    }
  } else {
    // If not subscribed to VIP, enforce default Crimson Red
    applyThemeColor('red', null, null, 'Crimson Red');
  }
}
window.initThemeAccent = initThemeAccent;

function hexToRgb(hex) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function applyThemeColor(themeOrHex, glow, hover, name) {
  let primaryHex = '#e50914';
  let glowRgba = 'rgba(229, 9, 20, 0.45)';
  let hoverHex = '#ff2e38';
  let themeName = 'Crimson Red';

  if (typeof themeOrHex === 'object' && themeOrHex !== null) {
    primaryHex = themeOrHex.primary;
    glowRgba = themeOrHex.glow;
    hoverHex = themeOrHex.hover;
    themeName = themeOrHex.name;
  } else if (typeof themeOrHex === 'string') {
    const found = CW_THEMES.find(t => t.id === themeOrHex || t.primary.toLowerCase() === themeOrHex.toLowerCase());
    if (found) {
      primaryHex = found.primary;
      glowRgba = found.glow;
      hoverHex = found.hover;
      themeName = found.name;
    } else {
      primaryHex = themeOrHex;
      const rgb = hexToRgb(primaryHex);
      glowRgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.45)`;
      hoverHex = primaryHex;
      themeName = name || 'Custom';
    }
  }

  const rgb = hexToRgb(primaryHex);
  const primaryGlow = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.45)`;
  const primarySubtle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.16)`;
  const primaryBorder = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.45)`;
  const hoverHexVal = hoverHex || primaryHex;

  const root = document.documentElement;
  root.style.setProperty('--primary', primaryHex);
  root.style.setProperty('--primary-hover', hoverHexVal);
  root.style.setProperty('--primary-glow', primaryGlow);
  root.style.setProperty('--primary-subtle', primarySubtle);
  root.style.setProperty('--primary-border', primaryBorder);
  root.style.setProperty('--shadow-glow', `0 0 20px ${primaryGlow}`);

  localStorage.setItem('cw_theme_primary', primaryHex);
  localStorage.setItem('cw_theme_glow', primaryGlow);
  localStorage.setItem('cw_theme_hover', hoverHexVal);
  localStorage.setItem('cw_theme_subtle', primarySubtle);
  localStorage.setItem('cw_theme_border', primaryBorder);
  localStorage.setItem('cw_theme_name', themeName);

  // Update checkmarks in panel
  document.querySelectorAll('.cw-theme-swatch').forEach(btn => {
    const color = btn.dataset.color;
    if (color) {
      const isActive = color.toLowerCase() === primaryHex.toLowerCase();
      btn.classList.toggle('active', isActive);
      btn.innerHTML = isActive ? '<ion-icon name="checkmark-outline"></ion-icon>' : '';
    }
  });

  const customInput = document.getElementById('cwCustomColorInput');
  if (customInput) customInput.value = primaryHex;

  const badgeEl = document.getElementById('cwThemeCurrentBadge');
  if (badgeEl) {
    badgeEl.innerHTML = `
      <span class="theme-dot" style="background:${primaryHex};"></span>
      <span class="theme-name-text">${themeName}</span>
    `;
  }
}
window.applyThemeColor = applyThemeColor;

window.onThemeSwatchClick = function(themeId) {
  if (!canCustomizeTheme()) {
    if (typeof showToast === 'function') {
      showToast("🔒 Subscribe to VIP to customize your site accent color!", "info");
    }
    if (typeof openVipModal === 'function') {
      openVipModal();
    }
    return;
  }
  const theme = CW_THEMES.find(t => t.id === themeId);
  if (theme) {
    applyThemeColor(theme);
    if (typeof showToast === 'function') {
      showToast(`🎨 Theme changed to ${theme.name}!`, "success");
    }
  }
};

window.onCustomColorChange = function(newHex) {
  if (!canCustomizeTheme()) {
    if (typeof showToast === 'function') {
      showToast("🔒 Subscribe to VIP to customize your site accent color!", "info");
    }
    if (typeof openVipModal === 'function') {
      openVipModal();
    }
    return;
  }
  applyThemeColor(newHex, null, null, "Custom");
  if (typeof showToast === 'function') {
    showToast(`🎨 Custom theme applied!`, "success");
  }
};

function renderThemeSelectorHTML() {
  const isEligible = canCustomizeTheme();
  const currentPrimary = localStorage.getItem('cw_theme_primary') || '#e50914';
  const currentThemeName = localStorage.getItem('cw_theme_name') || 'Crimson Red';

  const swatchesHtml = CW_THEMES.map(t => {
    const isActive = currentPrimary.toLowerCase() === t.primary.toLowerCase();
    return `<button type="button" class="cw-theme-swatch ${isActive ? 'active' : ''} ${!isEligible ? 'locked-swatch' : ''}" 
                   data-color="${t.primary}" 
                   style="background: ${t.primary}; color: #fff; ${!isEligible ? 'filter: saturate(0.65) opacity(0.7); cursor: pointer;' : ''}" 
                   title="${isEligible ? t.name : t.name + ' (VIP Only)'}" 
                   onclick="onThemeSwatchClick('${t.id}')">
              ${isActive ? '<ion-icon name="checkmark-outline"></ion-icon>' : (!isEligible ? '<span class="swatch-mini-lock" style="font-size:10px; opacity:0.85; line-height:1;">🔒</span>' : '')}
            </button>`;
  }).join('');

  return `
    <div class="account-panel-section-label theme-section-header">
      <div class="theme-header-left">
        <span class="theme-header-icon">🎨</span>
        <span class="theme-header-title">ACCENT THEME</span>
      </div>
      ${isEligible ? `
        <span class="theme-current-badge" id="cwThemeCurrentBadge">
          <span class="theme-dot" style="background:${currentPrimary};"></span>
          <span class="theme-name-text">${currentThemeName}</span>
        </span>
      ` : `
        <span class="theme-locked-badge" style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;" onclick="if(typeof closePanel==='function')closePanel(); if(typeof openVipModal==='function')openVipModal();" title="Click to view VIP plans">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg> VIP ONLY
        </span>
      `}
    </div>

    <div class="cw-theme-selector-box ${isEligible ? 'unlocked' : 'locked'}" style="margin: 0 0.6rem 0.8rem; padding: 12px; position:relative;">
      <div class="cw-theme-swatches" style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-items: center;">
        ${swatchesHtml}
        <label class="cw-theme-swatch custom-picker-btn ${!isEligible ? 'locked-swatch' : ''}" title="${isEligible ? 'Choose Custom Hex Color' : 'Custom Hex Color (VIP Only)'}" style="background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red); cursor:pointer; ${!isEligible ? 'filter: saturate(0.65) opacity(0.7);' : ''}" onclick="${!isEligible ? 'onThemeSwatchClick(\'custom\'); return false;' : ''}">
          <input type="color" id="cwCustomColorInput" value="${currentPrimary}" onchange="onCustomColorChange(this.value)" ${!isEligible ? 'disabled' : ''} style="position:absolute; opacity:0; width:0; height:0; pointer-events:none;">
          <ion-icon name="${isEligible ? 'color-palette-outline' : 'lock-closed'}" style="color:#fff; font-size:14px; text-shadow:0 1px 3px rgba(0,0,0,0.8);"></ion-icon>
        </label>
      </div>

      ${!isEligible ? `
        <div class="cw-theme-lock-card" onclick="if(typeof closePanel==='function')closePanel(); if(typeof openVipModal==='function')openVipModal();" style="margin-top: 12px; cursor: pointer;">
          <div style="font-size:1.15rem; line-height:1; color:#f59e0b;">🔒</div>
          <div style="flex:1; text-align:left;">
            <div style="font-size:0.82rem; font-weight:700; color:#fff;">Exclusive VIP Feature</div>
            <div style="font-size:0.72rem; color:rgba(255,255,255,0.65);">Subscribe to unlock custom site colors</div>
          </div>
          <button class="cw-theme-upgrade-pill" type="button">Unlock</button>
        </div>
      ` : ''}
    </div>
  `;
}
window.renderThemeSelectorHTML = renderThemeSelectorHTML;

// ==========================================
// CUSTOM SUBTITLE ENGINE (STREMIO & SUBDL-BASED)
// ==========================================
let currentParsedSubs = [];
let currentSubtitleIframeTitle = null;
let isKurdishSubEnabled = false;
let isFetchingSubs = false;
let customSubParams = null;
let subtitleTimeOffset = 0; // in seconds (+ or -)
let currentSubTrackIndex = 0;
let totalSubTracks = 1;
let currentSubSource = 'translated';
let currentSubTrackName = '';
let playerOpenedTimestamp = Date.now();
let subtitleSyncLoop = null;

// Anti-stuck watchdog variables
let currentShowingSubId = null;
let currentShowingSince = 0;

// High-precision Monotonic Clock for Cross-Origin Embed Players and Native Video
const subClock = {
    currentTime: 0,
    lastTickTime: performance.now(),
    isPlaying: true,
    lastPostMsgTime: 0,
    lastReportedTime: -1,
    sameTimeCount: 0,
    hasReceivedPostMsg: false,

    tick: function() {
        // Priority 1: Direct ArtPlayer instance (Anime)
        if (window.artPlayerInstance && !window.artPlayerInstance.isDestroy && typeof window.artPlayerInstance.currentTime === 'number') {
            this.currentTime = window.artPlayerInstance.currentTime;
            this.isPlaying = !window.artPlayerInstance.video?.paused;
            this.lastTickTime = performance.now();
            return this.currentTime;
        }

        // Priority 2: Direct HTML5 Video
        const video = document.getElementById('videoElement');
        if (video && !video.classList.contains('hidden') && video.src && typeof video.currentTime === 'number') {
            this.currentTime = video.currentTime;
            this.isPlaying = !video.paused;
            this.lastTickTime = performance.now();
            return this.currentTime;
        }

        // Priority 3: Embed Iframe simulation / postMessage advancement
        const now = performance.now();
        const delta = (now - this.lastTickTime) / 1000;
        this.lastTickTime = now;

        if (this.isPlaying && delta > 0 && delta < 1.0) {
            this.currentTime += delta;
        }
        return this.currentTime;
    },

    sync: function(videoSec, isPausedExplicit) {
        if (typeof videoSec !== 'number' || isNaN(videoSec) || videoSec < 0) return;
        this.lastPostMsgTime = Date.now();
        this.hasReceivedPostMsg = true;

        if (isPausedExplicit === true) {
            this.isPlaying = false;
        } else if (isPausedExplicit === false) {
            this.isPlaying = true;
        } else {
            this.isPlaying = true;
        }

        this.lastReportedTime = videoSec;

        // Snap immediately if difference > 0.15s
        if (Math.abs(this.currentTime - videoSec) > 0.15) {
            this.currentTime = videoSec;
        }
        this.lastTickTime = performance.now();
    },

    jumpTo: function(videoSec) {
        this.currentTime = Math.max(0, videoSec);
        this.lastTickTime = performance.now();
        this.isPlaying = true;
        this.lastReportedTime = videoSec;
        this.sameTimeCount = 0;
    },

    pause: function() {
        this.isPlaying = false;
    },

    play: function() {
        this.isPlaying = true;
        this.lastTickTime = performance.now();
        this.sameTimeCount = 0;
    },

    togglePlayPause: function() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
};

function cwResetCustomSubtitleControls() {
    const overlay = document.getElementById('customSubtitleOverlay');
    const toggleBtn = document.getElementById('kurdishSubToggleBtn');
    const syncWrap = document.getElementById('kurdishSubSyncWrap');
    const diagModal = document.getElementById('kurdishSubDialogModal');
    if (overlay) {
        overlay.style.display = 'none';
        overlay.innerHTML = '';
    }
    if (toggleBtn) toggleBtn.style.display = 'none';
    if (syncWrap) syncWrap.style.display = 'none';
    if (diagModal) diagModal.style.display = 'none';
    isKurdishSubEnabled = false;
    currentParsedSubs = [];
    currentShowingSubId = null;
    currentShowingSince = 0;
    if (subtitleSyncLoop) {
        clearInterval(subtitleSyncLoop);
        subtitleSyncLoop = null;
    }
}

function loadCustomSubtitles(title, type, season, ep) {
    const overlay = document.getElementById('customSubtitleOverlay');
    const toggleBtn = document.getElementById('kurdishSubToggleBtn');
    const syncWrap = document.getElementById('kurdishSubSyncWrap');
    if (!overlay || !toggleBtn) return;

    if (!title) {
        const titleEl = document.getElementById('playerMovieTitle') || document.getElementById('playerTitle');
        if (titleEl && titleEl.textContent) {
            title = titleEl.textContent.split(' - S')[0].split(' - Ep')[0].trim();
        } else if (state.currentPlayingMovie?.title) {
            title = state.currentPlayingMovie.title;
        }
    }
    
    // Reset state for new video
    overlay.style.display = 'none';
    overlay.innerHTML = '';
    currentParsedSubs = [];
    currentSubtitleIframeTitle = title;
    isKurdishSubEnabled = false;
    isFetchingSubs = false;
    subtitleTimeOffset = 0;
    currentSubTrackIndex = 0;
    totalSubTracks = 1;
    currentSubSource = 'translated';
    currentSubTrackName = '';
    playerOpenedTimestamp = Date.now();
    currentShowingSubId = null;
    currentShowingSince = 0;
    subClock.jumpTo(0);
    
    if (subtitleSyncLoop) {
        clearInterval(subtitleSyncLoop);
        subtitleSyncLoop = null;
    }
    
    customSubParams = { title: title || '', type: type || 'movie', season: season || null, ep: ep || null };
    
    if (syncWrap) syncWrap.style.display = 'none';
    updateSyncDisplay();

    toggleBtn.style.display = 'inline-block';
    toggleBtn.innerHTML = 'CC: OFF (Kurdish)';
    toggleBtn.style.background = 'rgba(0,0,0,0.65)';
    toggleBtn.style.borderColor = 'rgba(255,255,255,0.3)';

    setupSyncButtons();
    setupDropZone();

    toggleBtn.onclick = async () => {
        if (isKurdishSubEnabled) {
            // Turn OFF
            isKurdishSubEnabled = false;
            toggleBtn.innerHTML = 'CC: OFF (Kurdish)';
            toggleBtn.style.background = 'rgba(0,0,0,0.65)';
            toggleBtn.style.borderColor = 'rgba(255,255,255,0.3)';
            overlay.style.display = 'none';
            overlay.innerHTML = '';
            if (syncWrap) syncWrap.style.display = 'none';
            const diagModal = document.getElementById('kurdishSubDialogModal');
            if (diagModal) diagModal.style.display = 'none';
            if (subtitleSyncLoop) {
                clearInterval(subtitleSyncLoop);
                subtitleSyncLoop = null;
            }
        } else {
            // Turn ON
            isKurdishSubEnabled = true;
            toggleBtn.innerHTML = 'CC: Loading...';
            toggleBtn.style.background = '#e50914';
            toggleBtn.style.borderColor = '#e50914';
            
            if (currentParsedSubs.length === 0 && !isFetchingSubs) {
                await fetchAndParseSubtitles();
            }

            if (isKurdishSubEnabled && currentParsedSubs.length > 0) {
                const label = currentSubSource === 'subdl-native' ? 'CC: ON (SubDL)' : (currentSubSource === 'uploaded' ? 'CC: ON (File)' : 'CC: ON (Kurdish)');
                toggleBtn.innerHTML = label;
                toggleBtn.style.background = '#00aa55';
                toggleBtn.style.borderColor = '#00aa55';

                if (syncWrap) syncWrap.style.display = 'inline-flex';
                overlay.style.display = 'block';

                if (subClock.currentTime === 0 && subClock.hasReceivedPostMsg && subClock.lastReportedTime > 0) {
                    subClock.jumpTo(subClock.lastReportedTime);
                }

                const firstSubSec = Math.floor(currentParsedSubs[0].start);
                const firstMin = Math.floor(firstSubSec / 60);
                const firstSec = firstSubSec % 60;
                const timeStr = String(firstMin).padStart(2,'0') + ':' + String(firstSec).padStart(2,'0');
                const badge = currentSubSource === 'subdl-native' ? '✓ ژێرنووسی کوردی ڕەسەن لە SubDL' : '✓ ژێرنووسی کوردی چالاک کرا';
                
                showSubtitleToast(badge + ' (' + currentParsedSubs.length + ' دێڕ - یەکەم دێڕ لە ' + timeStr + ')');

                startSubtitleSyncLoop();
                renderSubtitlesNow();
            } else if (isKurdishSubEnabled && currentParsedSubs.length === 0) {
                toggleBtn.innerHTML = 'CC: No SubDL (Use 📁)';
                toggleBtn.style.background = 'rgba(80,80,80,0.85)';
                toggleBtn.style.borderColor = 'rgba(255,255,255,0.4)';
                if (syncWrap) syncWrap.style.display = 'inline-flex';
                showSubtitleToast('⚠️ ژێرنووسی ئەم فیلمە لە SubDL نییە. دەتوانیت لە KurdSubtitle دایبەزێنیت و دایبنێیت 📁');
            }
        }
    };
}
window.loadCustomSubtitles = loadCustomSubtitles;

function updateSyncDisplay() {
    const syncLabel = document.getElementById('kurdishSubSyncLabel');
    if (syncLabel) {
        const sign = subtitleTimeOffset > 0 ? '+' : '';
        syncLabel.textContent = sign + subtitleTimeOffset.toFixed(1) + 's';
    }
    const trackBtn = document.getElementById('kurdishSubTrackBtn');
    if (trackBtn) {
        let label = 'Track ' + (currentSubTrackIndex + 1);
        if (currentSubTrackName) {
            label = currentSubTrackName.length > 20 ? currentSubTrackName.substring(0, 18) + '...' : currentSubTrackName;
        }
        trackBtn.textContent = label;
        trackBtn.title = currentSubTrackName || ('Track ' + (currentSubTrackIndex + 1));
        trackBtn.style.display = totalSubTracks > 1 ? 'inline-block' : 'none';
    }
    const liveTimeBtn = document.getElementById('kurdishSubLiveTime');
    if (liveTimeBtn) {
        const curSecTotal = Math.max(0, subClock.currentTime + subtitleTimeOffset);
        const curMin = Math.floor(curSecTotal / 60);
        const curSec = Math.floor(curSecTotal % 60);
        const icon = subClock.isPlaying ? '⏱️' : '⏸️';
        liveTimeBtn.textContent = icon + ' ' + String(curMin).padStart(2,'0') + ':' + String(curSec).padStart(2,'0');
    }
    const playPauseBtn = document.getElementById('kurdishSubPlayPauseBtn');
    if (playPauseBtn) {
        playPauseBtn.textContent = subClock.isPlaying ? '⏸️' : '▶️';
        playPauseBtn.title = subClock.isPlaying ? 'Pause Subtitles' : 'Resume Subtitles';
    }
}

function setupSyncButtons() {
    const playPauseBtn = document.getElementById('kurdishSubPlayPauseBtn');
    const minusBig = document.getElementById('kurdishSubSyncMinusBig');
    const minusBtn = document.getElementById('kurdishSubSyncMinus');
    const plusBtn = document.getElementById('kurdishSubSyncPlus');
    const plusBig = document.getElementById('kurdishSubSyncPlusBig');
    const syncLabel = document.getElementById('kurdishSubSyncLabel');
    const trackBtn = document.getElementById('kurdishSubTrackBtn');
    const uploadBtn = document.getElementById('kurdishSubUploadBtn');
    const fileInput = document.getElementById('kurdishSubFileInput');
    const searchBtn = document.getElementById('kurdishSubSearchBtn');
    const dialogBtn = document.getElementById('kurdishSubDialogBtn');
    const liveTimeBtn = document.getElementById('kurdishSubLiveTime');

    if (playPauseBtn) {
        playPauseBtn.onclick = (e) => {
            e.stopPropagation();
            subClock.togglePlayPause();
            updateSyncDisplay();
            renderSubtitlesNow();
            showSubtitleToast(subClock.isPlaying ? '▶️ ژێرنووس بەردەوامە (Resumed)' : '⏸️ ژێرنووس وەستێنرا (Paused)');
        };
    }

    if (minusBig) minusBig.onclick = (e) => { e.stopPropagation(); adjustOffset(-3.0); };
    if (minusBtn) minusBtn.onclick = (e) => { e.stopPropagation(); adjustOffset(-1.0); };
    if (plusBtn) plusBtn.onclick = (e) => { e.stopPropagation(); adjustOffset(1.0); };
    if (plusBig) plusBig.onclick = (e) => { e.stopPropagation(); adjustOffset(3.0); };
    if (syncLabel) syncLabel.onclick = (e) => { e.stopPropagation(); subtitleTimeOffset = 0; updateSyncDisplay(); renderSubtitlesNow(); showSubtitleToast('Sync offset reset to 0.0s'); };

    if (trackBtn) {
        trackBtn.onclick = async (e) => {
            e.stopPropagation();
            if (isFetchingSubs) return;
            currentSubTrackIndex = (currentSubTrackIndex + 1) % totalSubTracks;
            trackBtn.textContent = 'Loading...';
            await fetchAndParseSubtitles();
            updateSyncDisplay();
            renderSubtitlesNow();
            showSubtitleToast('Switched to: ' + (currentSubTrackName || ('Track ' + (currentSubTrackIndex + 1))));
        };
    }

    if (uploadBtn && fileInput) {
        uploadBtn.onclick = (e) => {
            e.stopPropagation();
            fileInput.click();
        };
        fileInput.onchange = (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) handleSubtitleFile(file);
        };
    }

    if (searchBtn) {
        searchBtn.onclick = (e) => {
            e.stopPropagation();
            const raw = customSubParams?.title || document.getElementById('playerMovieTitle')?.textContent || '';
            const clean = raw.split(' - S')[0].split(' - Ep')[0].trim();
            const url = 'https://www.google.com/search?q=site%3Akurdsubtitle.net+' + encodeURIComponent(clean);
            window.open(url, '_blank');
        };
    }

    if (dialogBtn) {
        dialogBtn.onclick = (e) => {
            e.stopPropagation();
            openSubtitleDialogueModal();
        };
    }

    if (liveTimeBtn) {
        liveTimeBtn.onclick = (e) => {
            e.stopPropagation();
            const promptVal = prompt('کاتی ئێستای ڤیدیۆ دیاریبکە بۆ ژێرنووس (وەک 05:30 یان چرکەکان):\nEnter current video time (e.g. 05:30 or seconds):');
            if (promptVal) {
                const targetSec = cwTimeToSeconds(promptVal);
                if (!isNaN(targetSec) && targetSec >= 0) {
                    subClock.jumpTo(targetSec);
                    subtitleTimeOffset = 0;
                    updateSyncDisplay();
                    renderSubtitlesNow();
                    const min = Math.floor(targetSec / 60);
                    const sec = Math.floor(targetSec % 60);
                    showSubtitleToast('⏱️ ژێرنووس دانرا لە ' + String(min).padStart(2,'0') + ':' + String(sec).padStart(2,'0'));
                }
            }
        };
    }
}

function openSubtitleDialogueModal() {
    const modal = document.getElementById('kurdishSubDialogModal');
    const list = document.getElementById('kurdishSubDialogList');
    const searchInput = document.getElementById('kurdishSubSearchInput');
    if (!modal || !list) return;

    if (currentParsedSubs.length === 0) {
        showSubtitleToast('تکایە سەرەتا ژێرنووس چالاک بکە (Turn on Kurdish CC first)');
        return;
    }

    modal.style.display = 'flex';

    function renderList(query = '') {
        const q = (query || '').toLowerCase().trim();
        const filtered = q ? currentParsedSubs.filter(s => s.text.toLowerCase().includes(q)) : currentParsedSubs;
        const curTime = subClock.currentTime + subtitleTimeOffset;

        if (filtered.length === 0) {
            list.innerHTML = '<div style="padding: 20px; text-align: center; color: #888; font-size: 13px;">هیچ دێڕێک نەدۆزرایەوە (No dialogues found)</div>';
            return;
        }

        let closestDiff = Infinity;
        let closestIdx = -1;

        list.innerHTML = filtered.map((cue, idx) => {
            const min = Math.floor(cue.start / 60);
            const sec = Math.floor(cue.start % 60);
            const timeStr = String(min).padStart(2,'0') + ':' + String(sec).padStart(2,'0');
            const diff = Math.abs(curTime - cue.start);
            if (diff < closestDiff) {
                closestDiff = diff;
                closestIdx = idx;
            }
            const isNear = diff < 3.5;
            const bg = isNear ? 'rgba(0,255,136,0.22)' : 'rgba(255,255,255,0.04)';
            const border = isNear ? '1px solid rgba(0,255,136,0.6)' : '1px solid rgba(255,255,255,0.06)';

            return `<div class="sub-cue-row" data-start="${cue.start}" data-idx="${idx}" style="padding: 8px 12px; margin-bottom: 5px; border-radius: 6px; cursor: pointer; font-size: 13px; color: #eee; background: ${bg}; border: ${border}; display: flex; justify-content: space-between; align-items: center; transition: background 0.15s;">
                <span style="flex: 1; margin-left: 10px; line-height: 1.35;">${cue.text.replace(/<br>/g, ' ')}</span>
                <span style="color: #00ff88; font-size: 11px; font-family: monospace; direction: ltr; font-weight: 600;">${timeStr}</span>
            </div>`;
        }).join('');

        list.querySelectorAll('.sub-cue-row').forEach(row => {
            row.onclick = () => {
                const startSec = parseFloat(row.dataset.start);
                if (!isNaN(startSec)) {
                    subClock.jumpTo(startSec);
                    subtitleTimeOffset = 0;
                    if (window.artPlayerInstance && !window.artPlayerInstance.isDestroy && typeof window.artPlayerInstance.currentTime === 'number') {
                        try { window.artPlayerInstance.currentTime = startSec; } catch (e) {}
                    }
                    updateSyncDisplay();
                    renderSubtitlesNow();
                    const min = Math.floor(startSec / 60);
                    const sec = Math.floor(startSec % 60);
                    const timeStr = String(min).padStart(2,'0') + ':' + String(sec).padStart(2,'0');
                    showSubtitleToast('⏱️ ژێرنووس ڕێکخرا لە ' + timeStr);
                    modal.style.display = 'none';
                }
            };
        });

        // Auto-scroll to closest dialogue line in the current scene
        if (!q && closestIdx >= 0) {
            setTimeout(() => {
                const targetRow = list.querySelector(`.sub-cue-row[data-idx="${closestIdx}"]`);
                if (targetRow) {
                    targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 60);
        }
    }

    renderList();

    if (searchInput) {
        searchInput.value = '';
        searchInput.oninput = (e) => renderList(e.target.value);
        setTimeout(() => searchInput.focus(), 100);
    }

    const closeBtn = document.getElementById('closeSubDialogBtn');
    if (closeBtn) {
        closeBtn.onclick = () => { modal.style.display = 'none'; };
    }
}

function setupDropZone() {
    const container = document.querySelector('.video-container');
    if (!container || container.dataset.cwDropSet) return;
    container.dataset.cwDropSet = 'true';

    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });

    container.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleSubtitleFile(e.dataTransfer.files[0]);
        }
    });
}

function handleSubtitleFile(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
        let content = ev.target.result;
        if (!content.toUpperCase().includes('WEBVTT')) {
            content = "WEBVTT\n\n" + content.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
        }
        currentParsedSubs = parseVTTBasic(content);
        if (currentParsedSubs.length > 0) {
            isKurdishSubEnabled = true;
            currentSubSource = 'uploaded';
            currentSubTrackName = file.name;
            const toggleBtn = document.getElementById('kurdishSubToggleBtn');
            const syncWrap = document.getElementById('kurdishSubSyncWrap');
            const overlay = document.getElementById('customSubtitleOverlay');
            if (toggleBtn) {
                toggleBtn.innerHTML = 'CC: ON (File)';
                toggleBtn.style.background = '#00aa55';
                toggleBtn.style.borderColor = '#00aa55';
            }
            if (syncWrap) syncWrap.style.display = 'inline-flex';
            if (overlay) overlay.style.display = 'block';
            showSubtitleToast('✓ ژێرنووسی داگیراو چالاک کرا (' + currentParsedSubs.length + ' دێڕ)');
            startSubtitleSyncLoop();
            renderSubtitlesNow();
        } else {
            showSubtitleToast('Could not parse subtitle file format');
        }
    };
    reader.readAsText(file);
}

function adjustOffset(delta) {
    subtitleTimeOffset = Math.round((subtitleTimeOffset + delta) * 10) / 10;
    updateSyncDisplay();
    renderSubtitlesNow();
}

function renderSubtitlesNow() {
    let nowSec = subClock.currentTime;
    updateSubtitleOverlay(nowSec);
}

function showSubtitleToast(msg) {
    const toast = document.getElementById('kurdishSubToast');
    if (!toast) return;
    toast.innerHTML = msg;
    toast.style.display = 'block';
    if (window._kurdishToastTimeout) clearTimeout(window._kurdishToastTimeout);
    window._kurdishToastTimeout = setTimeout(() => {
        if (toast) toast.style.display = 'none';
    }, 3200);
}

async function fetchAndParseSubtitles() {
    if (!customSubParams || !customSubParams.title) {
        const titleEl = document.getElementById('playerMovieTitle') || document.getElementById('playerTitle');
        const fallbackTitle = titleEl ? titleEl.textContent.split(' - S')[0].split(' - Ep')[0].trim() : (state.currentPlayingMovie?.title || '');
        if (fallbackTitle) {
            customSubParams = {
                title: fallbackTitle,
                type: (window.currentIframeData?.type || (state.currentPlayingMovie?.type === 'Series' ? 'tv' : 'movie')),
                season: window.currentIframeData?.season || state.currentPlayingMovie?.epData?.season || null,
                ep: window.currentIframeData?.episode || state.currentPlayingMovie?.epData?.episode || null
            };
        } else {
            return;
        }
    }
    isFetchingSubs = true;
    const btn = document.getElementById('kurdishSubToggleBtn');
    
    let qs = 'title=' + encodeURIComponent(customSubParams.title) + '&type=' + (customSubParams.type || 'movie');
    if (customSubParams.season) qs += '&season=' + customSubParams.season;
    if (customSubParams.ep) qs += '&ep=' + customSubParams.ep;
    if (currentSubTrackIndex > 0) qs += '&track=' + currentSubTrackIndex;
    
    const isLocalExpress = typeof window !== 'undefined' && (window.location.port === '3000');
    const candidates = isLocalExpress
        ? [
            '/api/movie-sub?' + qs,
            CW_API_BASE + '/api/movie-sub?' + qs
          ]
        : [
            CW_API_BASE + '/api/movie-sub?' + qs
          ];
    
    let vttText = null;
    for (const url of candidates) {
        try {
            const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
            if (res.ok) {
                const totalTracksHeader = res.headers.get('X-Subtitle-Total-Tracks');
                if (totalTracksHeader) {
                    totalSubTracks = Math.max(1, parseInt(totalTracksHeader, 10) || 1);
                }
                const sourceHeader = res.headers.get('X-Subtitle-Source');
                if (sourceHeader) {
                    currentSubSource = sourceHeader;
                }
                const trackNameHeader = res.headers.get('X-Subtitle-Track-Name');
                if (trackNameHeader) {
                    currentSubTrackName = decodeURIComponent(trackNameHeader);
                }
                vttText = await res.text();
                if (vttText && vttText.toUpperCase().includes('WEBVTT')) {
                    break;
                }
            }
        } catch (e) {}
    }

    if (vttText) {
        currentParsedSubs = parseVTTBasic(vttText);
        updateSyncDisplay();
    } else {
        console.warn('No Kurdish subtitles found on SubDL for:', customSubParams.title);
        currentParsedSubs = [];
        totalSubTracks = 1;
        currentSubTrackName = '';
        updateSyncDisplay();
    }
    isFetchingSubs = false;
}

function parseVTTBasic(vtt) {
    if (!vtt) return [];
    const normalized = vtt.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const blocks = normalized.split(/\n\n+/);
    const rawSubs = [];
    let cueId = 0;

    blocks.forEach(block => {
        const lines = block.trim().split('\n');
        let timeLineIdx = lines.findIndex(l => l.includes('-->'));
        if (timeLineIdx !== -1) {
            const timeLine = lines[timeLineIdx];
            const textLines = lines.slice(timeLineIdx + 1).map(l => {
                return l.replace(/<\/?[^>]+(>|$)/g, '').trim();
            }).filter(Boolean);

            const arrowParts = timeLine.split('-->');
            if (arrowParts.length >= 2 && textLines.length > 0) {
                const startToken = arrowParts[0].trim().split(/\s+/)[0];
                const endToken = arrowParts[1].trim().split(/\s+/)[0];
                const sSec = cwTimeToSeconds(startToken);
                let eSec = cwTimeToSeconds(endToken);

                if (eSec <= sSec) {
                    eSec = sSec + 2.5;
                }

                rawSubs.push({
                    id: ++cueId,
                    start: sSec,
                    end: eSec,
                    text: textLines.join('<br>')
                });
            }
        }
    });

    rawSubs.sort((a, b) => a.start - b.start);

    // Smart duration clipping: prevent dialogues and watermarks from getting stuck on screen
    const subs = [];
    for (let i = 0; i < rawSubs.length; i++) {
        const cue = rawSubs[i];
        const nextCue = rawSubs[i + 1];
        const plainText = cue.text.replace(/<br>/g, ' ').replace(/\s+/g, ' ').trim();
        const len = plainText.length;
        
        const isCredit = /وەرگێڕ|ڕەوەند|سکتانی|ژێرنووس|kurdsubtitle|subdl|translate|translator|sync by/i.test(plainText);
        let naturalMax = isCredit ? 3.5 : Math.min(5.0, Math.max(2.0, len * 0.075 + 1.2));
        
        let cappedEnd = cue.end;
        if (cappedEnd - cue.start > naturalMax) {
            cappedEnd = cue.start + naturalMax;
        }

        if (nextCue && nextCue.start > cue.start && nextCue.start < cappedEnd) {
            cappedEnd = nextCue.start;
        }

        subs.push({
            id: cue.id,
            start: cue.start,
            end: cappedEnd,
            text: cue.text
        });
    }

    return subs;
}

function cwTimeToSeconds(t) {
    if (!t) return 0;
    const clean = t.trim().split(/\s+/)[0].replace(',', '.');
    const parts = clean.split(':');
    let secs = 0;
    if (parts.length === 3) {
        secs = parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
    } else if (parts.length === 2) {
        secs = parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
    } else if (parts.length === 1) {
        secs = parseFloat(parts[0]);
    }
    return isNaN(secs) ? 0 : secs;
}

function startSubtitleSyncLoop() {
    if (subtitleSyncLoop) return;
    subClock.play();
    subtitleSyncLoop = setInterval(() => {
        if (!isKurdishSubEnabled) return;
        const nowSec = subClock.tick();
        updateSubtitleOverlay(nowSec);
    }, 100);
}

function updateSubtitleOverlay(currentTime) {
    if (!isKurdishSubEnabled) return;
    const overlay = document.getElementById('customSubtitleOverlay');
    if (!overlay || currentParsedSubs.length === 0) return;
    
    let seconds = currentTime;
    if (seconds > 100000) {
        seconds = seconds / 1000;
    }

    const effectiveTime = Math.max(0, seconds + subtitleTimeOffset);

    // Update live clock badge in sync bar
    const liveTimeBtn = document.getElementById('kurdishSubLiveTime');
    if (liveTimeBtn) {
        const curMin = Math.floor(effectiveTime / 60);
        const curSec = Math.floor(effectiveTime % 60);
        const icon = subClock.isPlaying ? '⏱️' : '⏸️';
        liveTimeBtn.textContent = icon + ' ' + String(curMin).padStart(2,'0') + ':' + String(curSec).padStart(2,'0');
    }

    const playPauseBtn = document.getElementById('kurdishSubPlayPauseBtn');
    if (playPauseBtn) {
        playPauseBtn.textContent = subClock.isPlaying ? '⏸️' : '▶️';
        playPauseBtn.title = subClock.isPlaying ? 'Pause Subtitles' : 'Resume Subtitles';
    }

    // Find all matching cues at this timestamp
    const matches = currentParsedSubs.filter(s => effectiveTime >= s.start && effectiveTime <= s.end);
    
    if (matches.length > 0) {
        const matchKey = matches.map(m => m.id).join('-');
        const now = performance.now();
        if (matchKey !== currentShowingSubId) {
            currentShowingSubId = matchKey;
            currentShowingSince = now;
        } else if (now - currentShowingSince > 5500) {
            // Anti-stuck watchdog: Auto-expire cue if it has been on screen > 5.5s
            if (overlay.style.display !== 'none') {
                overlay.innerHTML = '';
                overlay.style.display = 'none';
            }
            return;
        }

        const combinedText = matches.map(m => m.text.trim()).filter(Boolean).join('<br>');
        if (!combinedText) {
            overlay.innerHTML = '';
            overlay.style.display = 'none';
            return;
        }

        const formatted = '<span style="display:inline-block; background:rgba(0,0,0,0.85); color:#ffffff; padding:6px 20px; border-radius:8px; font-family:sans-serif; font-size:24px; font-weight:700; line-height:1.45; text-shadow:0 2px 5px rgba(0,0,0,0.95); max-width:85%; border:1px solid rgba(255,255,255,0.1);">' + combinedText + '</span>';
        if (overlay.innerHTML !== formatted) {
            overlay.innerHTML = formatted;
            overlay.style.display = 'block';
        }
    } else {
        currentShowingSubId = null;
        currentShowingSince = 0;
        if (overlay.innerHTML !== '') {
            overlay.innerHTML = '';
            overlay.style.display = 'none';
        }
    }
}

// Global listener for cross-origin iframe events (VidLink, VaPlayer, Mapple, EmbedMaster, etc.)
window.addEventListener('message', (event) => {
    try {
        let data = event.data;
        if (typeof data === 'string') {
            if (data.startsWith('{') || data.startsWith('[')) {
                data = JSON.parse(data);
            } else {
                return;
            }
        }
        
        if (!data || typeof data !== 'object') return;

        // Check for pause/play explicit events
        const isPause = data.event === 'pause' || data.type === 'pause' || data.event === 'player:pause' || data.status === 'paused' || (data.data && (data.data.event === 'pause' || data.data.paused === true));
        const isPlay = data.event === 'play' || data.type === 'play' || data.event === 'player:play' || data.status === 'playing' || (data.data && (data.data.event === 'play' || data.data.paused === false));

        if (isPause) {
            subClock.pause();
            return;
        }
        if (isPlay) {
            subClock.play();
        }

        let currentTime = undefined;

        // 1. VidLink MEDIA_DATA format: { type: 'MEDIA_DATA', data: { [id]: { progress: { watched: 12.34, duration: ... } } } }
        if (data.type === 'MEDIA_DATA' && data.data && typeof data.data === 'object') {
            for (const k in data.data) {
                const item = data.data[k];
                if (item && item.progress && typeof item.progress.watched === 'number') {
                    currentTime = item.progress.watched;
                    break;
                }
            }
        }
        // 2. Direct progress.watched format
        else if (data.progress && typeof data.progress.watched === 'number') {
            currentTime = data.progress.watched;
        }
        // 3. VidLink / general PLAYER_EVENT format
        else if (data.type === 'PLAYER_EVENT') {
            if (data.data && typeof data.data.currentTime === 'number') {
                currentTime = data.data.currentTime;
            } else if (typeof data.currentTime === 'number') {
                currentTime = data.currentTime;
            }
        }
        // 4. Standard timeupdate / time / vaplayer formats
        else if (data.type === 'timeupdate' || data.type === 'time_update' || data.event === 'timeupdate' || data.event === 'time_update' || data.event === 'player:timeupdate') {
            currentTime = data.currentTime !== undefined ? data.currentTime : (data.time !== undefined ? data.time : (data.data?.time || data.data?.currentTime));
        }
        else if (typeof data.currentTime === 'number') {
            currentTime = data.currentTime;
        }
        else if (typeof data.time === 'number') {
            currentTime = data.time;
        }
        else if (data.data && typeof data.data.time === 'number') {
            currentTime = data.data.time;
        }
        else if (typeof data.seconds === 'number') {
            currentTime = data.seconds;
        }

        if (typeof currentTime === 'number' && !isNaN(currentTime)) {
            subClock.sync(currentTime);
            updateSubtitleOverlay(subClock.currentTime);
        }
    } catch(e) {}
});

// ============================================================
// NEXT EPISODE LIVE COUNTDOWN BANNER (Ongoing Series & Anime)
// ============================================================
let _cwNextEpTimer = null;
let _cwNextEpReqId = 0;

function cwClearNextEpisodeBanner() {
  _cwNextEpReqId++;
  if (_cwNextEpTimer) {
    clearInterval(_cwNextEpTimer);
    _cwNextEpTimer = null;
  }
  const banner = document.getElementById("nextEpisodeBanner");
  if (banner) {
    banner.innerHTML = "";
    banner.classList.add("hidden");
  }
}
window.cwClearNextEpisodeBanner = cwClearNextEpisodeBanner;

function cwEscapeNextEpHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cwGetLatestAirDateForMovie(movie) {
  let latest = "";
  const seasons = Array.isArray(movie?.seasons) ? movie.seasons : [];
  for (let i = 0; i < seasons.length; i++) {
    const eps = Array.isArray(seasons[i].episodes) ? seasons[i].episodes : [];
    for (let j = 0; j < eps.length; j++) {
      const ad = eps[j]?.airDate || "";
      if (ad && ad > latest) latest = ad;
    }
  }
  return latest;
}

function cwRenderNextEpisodeBanner(info) {
  const banner = document.getElementById("nextEpisodeBanner");
  if (!banner || !info || !info.airingAtMs) return;

  if (_cwNextEpTimer) {
    clearInterval(_cwNextEpTimer);
    _cwNextEpTimer = null;
  }

  const epCode = info.season
    ? `S${info.season} E${info.episode}`
    : `Episode ${info.episode}`;
  const label = info.title ? `${epCode} — ${info.title}` : epCode;

  const airDateObj = new Date(info.airingAtMs);
  const formattedAir = airDateObj.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });

  banner.innerHTML = `
    <div class="next-ep-left">
      <span class="next-ep-icon" aria-hidden="true">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </span>
      <div class="next-ep-meta">
        <span class="next-ep-tag">Next episode</span>
        <span class="next-ep-sep">&middot;</span>
        <span class="next-ep-title notranslate" translate="no">${cwEscapeNextEpHtml(label)}</span>
        <span class="next-ep-sep">&middot;</span>
        <span class="next-ep-date">${cwEscapeNextEpHtml(formattedAir)}</span>
      </div>
    </div>
    <div class="next-ep-countdown" id="cwNextEpTimerBox"></div>
  `;
  banner.classList.remove("hidden");

  const updateTick = () => {
    const box = document.getElementById("cwNextEpTimerBox");
    if (!box) {
      if (_cwNextEpTimer) { clearInterval(_cwNextEpTimer); _cwNextEpTimer = null; }
      return;
    }
    const diffMs = info.airingAtMs - Date.now();
    if (diffMs <= 0) {
      box.classList.add("is-live");
      box.textContent = "Airing now";
      if (_cwNextEpTimer) { clearInterval(_cwNextEpTimer); _cwNextEpTimer = null; }
      return;
    }
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");

    if (days > 0) {
      box.textContent = `in ${days}d ${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
    } else if (hrs > 0) {
      box.textContent = `in ${hrs}h ${pad(mins)}m ${pad(secs)}s`;
    } else {
      box.textContent = `in ${mins}m ${pad(secs)}s`;
    }
  };

  updateTick();
  _cwNextEpTimer = setInterval(updateTick, 1000);
}

async function cwFetchNextEpisodeInfo(movie) {
  const isAnime = Boolean(movie.isAnime || String(movie.type || "").toLowerCase() === "anime");

  if (isAnime) {
    const seasons = Array.isArray(movie.seasons) ? movie.seasons : [];
    const lastSeason = seasons.length ? seasons[seasons.length - 1] : null;
    const malId = (lastSeason && lastSeason.malId) || movie.malId;
    if (!malId) return null;

    const query = `query ($idMal: Int) { Media(idMal: $idMal, type: ANIME) { status nextAiringEpisode { episode airingAt } } }`;
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { idMal: Number(malId) } })
    });
    if (!res.ok) return null;
    const json = await res.json();
    const nextEp = json?.data?.Media?.nextAiringEpisode;
    if (!nextEp || !nextEp.airingAt) return null;

    const airingAtMs = nextEp.airingAt * 1000;
    if (airingAtMs < Date.now() - 3600 * 1000) return null;
    return {
      season: (lastSeason && lastSeason.malId && lastSeason.malId !== movie.malId) ? lastSeason.season : null,
      episode: nextEp.episode,
      title: "",
      airingAtMs
    };
  }

  // TV Series via TVMaze
  const cleanTitle = String(movie.title || "").replace(/—/g, "-").trim();
  if (!cleanTitle) return null;
  const searchQuery = cleanTitle.toLowerCase().startsWith("maxton hall") ? "Maxton Hall" : cleanTitle;
  const sRes = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(searchQuery)}`);
  if (!sRes.ok) return null;
  const shows = await sRes.json();
  if (!Array.isArray(shows) || shows.length === 0) return null;

  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const targetNorm = norm(cleanTitle);
  const match = shows.find((x) => {
    const sn = norm(x.show?.name);
    const sy = x.show?.premiered ? parseInt(x.show.premiered.slice(0, 4), 10) : 0;
    return (sn === targetNorm || sn.includes(targetNorm) || targetNorm.includes(sn)) &&
      (!sy || !movie.year || Math.abs(sy - Number(movie.year)) <= 1);
  });
  if (!match || !match.show || !match.show.id) return null;
  if (match.show.status === "Ended") return null;

  const detailRes = await fetch(`https://api.tvmaze.com/shows/${match.show.id}?embed=nextepisode`);
  if (!detailRes.ok) return null;
  const detail = await detailRes.json();
  const nextEp = detail?._embedded?.nextepisode;
  if (!nextEp || (!nextEp.airstamp && !nextEp.airdate)) return null;

  const airingAtMs = nextEp.airstamp
    ? Date.parse(nextEp.airstamp)
    : Date.parse(`${nextEp.airdate}T00:00:00Z`);
  if (!airingAtMs || isNaN(airingAtMs) || airingAtMs < Date.now() - 3600 * 1000) return null;

  return {
    season: nextEp.season || null,
    episode: nextEp.number || 1,
    title: nextEp.name || "",
    airingAtMs
  };
}

async function cwLoadNextEpisodeBanner(movie) {
  cwClearNextEpisodeBanner();
  if (!movie) return;

  const reqId = _cwNextEpReqId;
  const isAnime = Boolean(movie.isAnime || String(movie.type || "").toLowerCase() === "anime");

  // Skip clearly ended older catalog shows to avoid unnecessary API calls
  const latestAir = cwGetLatestAirDateForMovie(movie);
  const twoYearsAgo = new Date(Date.now() - 730 * 86400 * 1000).toISOString().slice(0, 10);
  const isLikelyFinished = !isAnime && movie.year && Number(movie.year) < 2024 && latestAir && latestAir < twoYearsAgo;
  if (isLikelyFinished) return;

  const cacheKey = `cw_next_ep_v1_${encodeURIComponent(movie.id || movie.title || "")}`;
  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - parsed.ts < 15 * 60 * 1000) {
        if (parsed.info && reqId === _cwNextEpReqId) {
          cwRenderNextEpisodeBanner(parsed.info);
        }
        return;
      }
    }
  } catch (e) {}

  try {
    const info = await cwFetchNextEpisodeInfo(movie);
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), info: info || null }));
    } catch (e) {}
    if (info && reqId === _cwNextEpReqId) {
      cwRenderNextEpisodeBanner(info);
    }
  } catch (e) {}
}
window.cwLoadNextEpisodeBanner = cwLoadNextEpisodeBanner;

// ============================================================
// LIGHTWEIGHT ANALYTICS TELEMETRY (Feeds Owner Admin Dashboard)
// ============================================================
(function initCineWatchTelemetry() {
  if (typeof window === "undefined") return;
  const host = window.location.hostname || "";
  // Skip file:// protocol; track live site & localhost
  if (window.location.protocol === "file:") return;

  const SESSION_KEY = "cw_tel_sid_v1";
  const GEO_KEY = "cw_tel_geo_v1";
  let sessionId = "";
  try {
    sessionId = sessionStorage.getItem(SESSION_KEY) || "";
    if (!sessionId) {
      sessionId = "s_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
  } catch (e) {
    sessionId = "s_" + Date.now().toString(36);
  }

  function detectClientInfo() {
    const ua = navigator.userAgent || "";
    let device_type = "Desktop";
    if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) device_type = "Tablet";
    else if (/Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) device_type = "Mobile";

    let os = "Other";
    if (/Windows NT/i.test(ua)) os = "Windows";
    else if (/Android/i.test(ua)) os = "Android";
    else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
    else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
    else if (/Linux/i.test(ua)) os = "Linux";

    let browser = "Other";
    if (/Edg\//i.test(ua)) browser = "Edge";
    else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
    else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
    else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
    else if (/Safari/i.test(ua)) browser = "Safari";

    const screen_res = (window.screen && window.screen.width && window.screen.height)
      ? `${window.screen.width}x${window.screen.height}`
      : "";

    return { device_type, os, browser, screen_res };
  }

  function maskIp(ip) {
    if (!ip || typeof ip !== "string") return "";
    if (ip.includes(".")) {
      const p = ip.split(".");
      return p.length === 4 ? `${p[0]}.${p[1]}.${p[2]}.xxx` : ip;
    }
    if (ip.includes(":")) {
      return ip.split(":").slice(0, 3).join(":") + "::xxxx";
    }
    return "";
  }

  async function getGeoInfo() {
    try {
      const cached = sessionStorage.getItem(GEO_KEY);
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    try {
      const res = await fetch("https://ipwho.is/", { signal: AbortSignal.timeout(4500) });
      if (res.ok) {
        const d = await res.json();
        if (d && d.success !== false) {
          const geo = {
            country: d.country || "Unknown",
            city: d.city || "Unknown",
            region: d.region || "",
            ip_masked: maskIp(d.ip || "")
          };
          try { sessionStorage.setItem(GEO_KEY, JSON.stringify(geo)); } catch (e) {}
          return geo;
        }
      }
    } catch (e) {}
    return { country: "Unknown", city: "Unknown", region: "", ip_masked: "" };
  }

  const clientInfo = detectClientInfo();
  const startedAt = Date.now();
  let geoPromise = null;

  async function sendEvent(eventType, extra = {}) {
    try {
      if (window.__cwAnalyticsAllowed === false) return;
      try {
        const c = JSON.parse(localStorage.getItem("cw_cookie_consent_v2") || "null");
        if (c && c.analytics === false) return;
      } catch (_) {}
      const sb = window.CW_API && window.CW_API.supabase;
      if (!sb) return;
      if (!geoPromise) geoPromise = getGeoInfo();
      const geo = await geoPromise;
      const uid = (typeof state !== "undefined" && state.user && state.user.id) ? state.user.id : null;
      await sb.from("site_analytics").insert([{
        session_id: sessionId,
        event_type: eventType,
        path: (window.location.pathname || "/") + (window.location.search || ""),
        media_id: extra.media_id || null,
        media_title: extra.media_title || null,
        media_type: extra.media_type || null,
        duration_seconds: extra.duration_seconds || 0,
        device_type: clientInfo.device_type,
        os: clientInfo.os,
        browser: clientInfo.browser,
        screen_res: clientInfo.screen_res,
        country: geo.country,
        city: geo.city,
        region: geo.region,
        ip_masked: geo.ip_masked,
        user_id: uid
      }]);
    } catch (e) {}
  }

  window.cwTrackWatch = function (movie) {
    if (!movie) return;
    const mType = movie.isAnime ? "Anime" : (movie.is4k ? "4K" : (movie.type || "Movie"));
    sendEvent("watch", {
      media_id: String(movie.id || movie.title || ""),
      media_title: String(movie.title || "Unknown"),
      media_type: String(mType)
    });
  };

  // Log initial visit after app settles so it never slows page load
  setTimeout(() => {
    if (host && host !== "localhost" && host !== "127.0.0.1") {
      sendEvent("visit", { duration_seconds: 0 });
    }
  }, 3500);

  // Heartbeat every 60s on live site to measure session duration accurately
  setInterval(() => {
    if (document.visibilityState === "visible" && host && host !== "localhost" && host !== "127.0.0.1") {
      const elapsed = Math.round((Date.now() - startedAt) / 1000);
      sendEvent("heartbeat", { duration_seconds: elapsed });
    }
  }, 60000);

  // Wrap openVideoPlayer once ready to log watched titles
  window.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      if (typeof window.openVideoPlayer === "function" && !window.openVideoPlayer._cwTracked) {
        const orig = window.openVideoPlayer;
        const wrapped = function (movieId, ...rest) {
          try {
            const m = typeof findMovieByIdOrTitle === "function" ? findMovieByIdOrTitle(movieId) : null;
            if (m && typeof window.cwTrackWatch === "function") window.cwTrackWatch(m);
          } catch (e) {}
          return orig.call(this, movieId, ...rest);
        };
        wrapped._cwTracked = true;
        window.openVideoPlayer = wrapped;
      }
    }, 1500);
  });
})();

// ============================================================
// CINEWATCH CHRISTMAS / WINTER EDITION (Snowfall + Fairy Lights)
// Set CW_CHRISTMAS_MODE = false after the holidays to disable
// ============================================================
(function initCineWatchChristmas() {
  const CW_CHRISTMAS_MODE = true;
  if (!CW_CHRISTMAS_MODE || typeof window === "undefined") return;

  const STORAGE_KEY = "cw_xmas_snow_enabled";
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let enabled = true;
  try {
    if (localStorage.getItem(STORAGE_KEY) === "0") enabled = false;
  } catch (_) {}

  function buildFairyLights() {
    const strand = document.getElementById("cwXmasLights");
    if (!strand || strand.childElementCount > 0) return;
    const count = window.innerWidth <= 640 ? 14 : 26;
    const colors = ["c-red", "c-gold", "c-green", "c-ice"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = `cw-xmas-bulb ${colors[i % colors.length]}`;
      bulb.style.setProperty("--twinkle-dur", `${(2.2 + (i % 5) * 0.45).toFixed(2)}s`);
      bulb.style.setProperty("--twinkle-delay", `${((i % 7) * 0.32).toFixed(2)}s`);
      frag.appendChild(bulb);
    }
    strand.appendChild(frag);
  }

  function isVideoPlayingOverlayOpen() {
    const vm = document.getElementById("videoModal");
    return Boolean(vm && !vm.classList.contains("hidden"));
  }

  function setupSnowAndToggle() {
    buildFairyLights();

    const canvas = document.createElement("canvas");
    canvas.id = "cwChristmasSnow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const toggleBtn = document.createElement("button");
    toggleBtn.id = "cwSnowToggleBtn";
    toggleBtn.type = "button";
    toggleBtn.title = "Toggle Winter Snow";
    toggleBtn.setAttribute("aria-label", "Toggle Winter Snow");
    toggleBtn.innerHTML =
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line></svg>';
    document.body.appendChild(toggleBtn);

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = 0;
    let lastTime = 0;

    function createFlakes() {
      const count = width <= 768 ? 28 : 56;
      flakes = [];
      for (let i = 0; i < count; i++) {
        const depth = Math.random(); // 0 = far, 1 = close
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + depth * 2.4,
          vy: 18 + depth * 36,
          vx: (Math.random() - 0.5) * 14,
          swayAmp: 10 + depth * 18,
          swayFreq: 0.4 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + depth * 0.52
        });
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (flakes.length === 0) createFlakes();
    }

    function applyState() {
      document.body.classList.toggle("cw-xmas-active", enabled);
      toggleBtn.classList.toggle("is-off", !enabled);
      toggleBtn.title = enabled ? "Turn off snow & lights" : "Turn on snow & lights";
      if (enabled && !reducedMotion && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      } else if ((!enabled || reducedMotion) && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    function tick(now) {
      if (!enabled || reducedMotion) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const paused = document.hidden || isVideoPlayingOverlayOpen();
      document.body.classList.toggle("cw-xmas-paused", paused);

      if (!paused) {
        ctx.clearRect(0, 0, width, height);
        const t = now * 0.001;
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;

          if (f.y > height + f.r * 2) {
            f.y = -f.r * 2;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240, 248, 255, ${f.alpha})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    toggleBtn.addEventListener("click", () => {
      enabled = !enabled;
      try { localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0"); } catch (_) {}
      applyState();
    });

    resize();
    window.addEventListener("resize", resize, { passive: true });
    const syncPlayerPauseState = () => {
      document.body.classList.toggle("cw-xmas-paused", document.hidden || isVideoPlayingOverlayOpen());
    };
    const videoModalEl = document.getElementById("videoModal");
    if (videoModalEl && typeof MutationObserver !== "undefined") {
      new MutationObserver(syncPlayerPauseState).observe(videoModalEl, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }
    syncPlayerPauseState();
    applyState();
    scheduleHolidayGreetingOnce();
  }

  function scheduleHolidayGreetingOnce() {
    const GREETING_KEY = "cw_xmas_greeting_2026_v2";
    try {
      if (localStorage.getItem(GREETING_KEY) === "1") return;
    } catch (_) {
      return;
    }

    const isElementVisible = (el) => {
      if (!el) return false;
      const cs = window.getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity || "1") > 0.05;
    };

    const canShowNow = () => {
      if (document.documentElement.classList.contains("cw-security-pending")) return false;
      if (isElementVisible(document.getElementById("appLoader"))) return false;
      if (isElementVisible(document.getElementById("cwSecurityGatekeeper"))) return false;
      if (isElementVisible(document.querySelector(".cw-welcome-overlay.visible, #cwWelcomeOverlay"))) return false;
      return true;
    };

    const showGreeting = () => {
      if (document.getElementById("cwXmasGreetingModal")) return;
      try {
        if (localStorage.getItem(GREETING_KEY) === "1") return;
      } catch (_) {}

      const copy = {
        tag: "Christmas at CineWatch",
        title: "Merry Christmas!",
        body: "We’ve updated CineWatch with a snowy Christmas vibe — complete with falling snow and festive lights for the season. Wishing you cozy nights with your favorite movies, series, and anime! (You can toggle the snow anytime from the corner.)",
        cta: "Start Watching"
      };

      const overlay = document.createElement("div");
      overlay.id = "cwXmasGreetingModal";
      overlay.className = "cw-xmas-greeting-overlay notranslate";
      overlay.setAttribute("translate", "no");
      overlay.setAttribute("dir", "ltr");
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-labelledby", "cwXmasGreetingTitle");

      overlay.innerHTML = `
        <div class="cw-xmas-greeting-card">
          <button type="button" class="cw-xmas-greeting-close" id="cwXmasGreetingClose" aria-label="Close">&times;</button>
          <div class="cw-xmas-greeting-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="2" x2="12" y2="22"></line>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
            </svg>
          </div>
          <div class="cw-xmas-greeting-tag notranslate" translate="no">${copy.tag}</div>
          <h2 class="cw-xmas-greeting-title notranslate" translate="no" id="cwXmasGreetingTitle">${copy.title}</h2>
          <p class="cw-xmas-greeting-body notranslate" translate="no">${copy.body}</p>
          <button type="button" class="cw-xmas-greeting-cta notranslate" translate="no" id="cwXmasGreetingCta">${copy.cta}</button>
        </div>
      `;

      const dismiss = () => {
        try { localStorage.setItem(GREETING_KEY, "1"); } catch (_) {}
        overlay.classList.add("is-closing");
        document.removeEventListener("keydown", onKeyDown);
        setTimeout(() => overlay.remove(), 220);
      };

      const onKeyDown = (e) => {
        if (e.key === "Escape") dismiss();
      };

      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) dismiss();
      });
      overlay.querySelector("#cwXmasGreetingClose").addEventListener("click", dismiss);
      overlay.querySelector("#cwXmasGreetingCta").addEventListener("click", dismiss);
      document.addEventListener("keydown", onKeyDown);

      document.body.appendChild(overlay);
      requestAnimationFrame(() => overlay.classList.add("is-visible"));
    };

    let attempts = 0;
    const poll = setInterval(() => {
      attempts++;
      if (canShowNow()) {
        clearInterval(poll);
        setTimeout(showGreeting, 500);
      } else if (attempts > 60) {
        clearInterval(poll);
      }
    }, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupSnowAndToggle);
  } else {
    setupSnowAndToggle();
  }
})();

/* ============================================================================
   INTERACTIVE CURSOR-FOLLOWING CRIMSON GLOW FOR FOOTER
   ============================================================================ */
(function initFooterCursorGlow() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const attach = () => {
    const footer = document.getElementById("homeFooter");
    if (!footer || footer.dataset.cwGlowBound) return;
    footer.dataset.cwGlowBound = "1";

    let curX = 50, curY = 105;
    let targetX = 50, targetY = 105;
    let cursorX = 50, cursorY = 90;
    let targetCursorX = 50, targetCursorY = 90;
    let rafId = null;

    const tick = () => {
      curX += (targetX - curX) * 0.085;
      curY += (targetY - curY) * 0.085;
      cursorX += (targetCursorX - cursorX) * 0.14;
      cursorY += (targetCursorY - cursorY) * 0.14;

      footer.style.setProperty("--cw-glow-x", `${curX.toFixed(2)}%`);
      footer.style.setProperty("--cw-glow-y", `${curY.toFixed(2)}%`);
      footer.style.setProperty("--cw-cursor-x", `${cursorX.toFixed(2)}%`);
      footer.style.setProperty("--cw-cursor-y", `${cursorY.toFixed(2)}%`);

      const settled =
        Math.abs(targetX - curX) < 0.05 &&
        Math.abs(targetY - curY) < 0.05 &&
        Math.abs(targetCursorX - cursorX) < 0.05 &&
        Math.abs(targetCursorY - cursorY) < 0.05;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    footer.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = footer.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

      // Horizon glow tracks smoothly across 12%..88% horizontally and lifts slightly as cursor rises
      targetX = 12 + xPct * 0.76;
      targetY = 94 + yPct * 0.16;
      targetCursorX = xPct;
      targetCursorY = yPct;

      footer.classList.add("is-glow-active");
      kick();
    }, { passive: true });

    footer.addEventListener("pointerleave", () => {
      targetX = 50;
      targetY = 105;
      footer.classList.remove("is-glow-active");
      kick();
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attach);
  } else {
    attach();
  }
})();
