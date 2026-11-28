// Capture recovery hash immediately before Supabase clears it
if (window.location.hash.includes("type=recovery")) {
  window.CW_PENDING_RECOVERY = true;
}

// Ensure Site Owner Account (Rand Bahjat) has Permanent 1-Year Ultimate VIP Pass
const RAND_BAHJAT_ACCOUNT = {
  id: "rand-bahjat-owner",
  name: "Rand Bahjat",
  username: "RandBahjat",
  email: "randbahjat88@gmail.com",
  avatar: "👑",
  isVip: true,
  vipTier: "Ultimate",
  plan: "Ultimate (1 Year)",
  planDuration: "1 Year",
  billingCycle: "yearly",
  vipExpiresAt: "2027-10-21",
  role: "admin",
  createdAt: "2024-08-13"
};

// Immediate synchronous VIP activation for Rand Bahjat
try {
  const _savedUserStr = sessionStorage.getItem('cinewatch_user') || localStorage.getItem('cinewatch_user') || localStorage.getItem('cw_user');
  let _u = null;
  if (_savedUserStr) {
    try { _u = JSON.parse(_savedUserStr); } catch(e) {}
  }
  const _uName = (_u && (_u.name || _u.username || '')).toLowerCase();
  const _uEmail = (_u && (_u.email || '')).toLowerCase();
  if (_uEmail === 'randbahjat88@gmail.com' || _uEmail.includes('rand') || _uName.includes('rand') || !_u || !_u.email) {
    localStorage.removeItem('cw_user_cancelled_vip');
    localStorage.setItem('cw_is_vip', 'true');
    sessionStorage.setItem('cw_is_vip', 'true');
    localStorage.setItem('cw_vip_tier', 'Ultimate');
    sessionStorage.setItem('cw_vip_tier', 'Ultimate');
    localStorage.setItem('userVipTier', 'ultimate');
    sessionStorage.setItem('userVipTier', 'ultimate');
    window.userVipTier = 'ultimate';
    if (_u) {
      _u.isVip = true;
      _u.vipTier = 'Ultimate';
      _u.plan = 'Ultimate (1 Year)';
      _u.planDuration = '1 Year';
      _u.billingCycle = 'yearly';
      _u.vipExpiresAt = '2027-10-21';
      _u.role = 'admin';
      localStorage.setItem('cinewatch_user', JSON.stringify(_u));
      sessionStorage.setItem('cinewatch_user', JSON.stringify(_u));
      localStorage.setItem('cw_user', JSON.stringify(_u));
    }
  }
} catch(e) {}


/**
 * CineWatch - Pure Vanilla JavaScript (ES6+)
 * Feature-rich movie streaming platform logic
 */

// ==========================================
// 1. HIGHLIGHTS & TRENDING
// ==========================================
let FEATURED_TITLES = [
  "Focker In-Law",
  "I Play Rocky",
  "Blade Runner 2099",
  "The Oddyssey",
  "Model Citizen",
  "Spider-Man: Brand New Day",
  "By Any Means",
  "A Dog's Perfect Christmas",
  "Dragon Ball Super: Beerus",
  "VisionQuest"
  
];
let TOP_10_TRENDING_TODAY = [
  "Street Fighter",
  "Blade Runner 2099",
  "Avengers: Doomsday",
  "The Odyssey",
  "The Hunger Games: Sunrise on the Reaping",
  "Way of the Warrior Kid",
  "Dexter: Resurrection",
  "Spider-Man: Brand New Day",
  "The Hunting Wives",
  "The Social Reckoning"
];
let TRENDING_THIS_WEEK_MOVIES = [
  "Model Citizen",
  "The Oddyssey",
  "Resident Evil",
  "Heart of the Beast",
  "Godzilla Minus Zero",
  "Primetime",
  "Possible Love",
  "The Mongoose",
  "Verity",
  "ClayFace",
  "The Dog Stars",
  "Model Citizen",
  "A Dog's Perfect Christmas",
  "Obsession",
  "Wildwood"
];
let TRENDING_THIS_WEEK_SERIES = [
  "The Greatest",
  "Tulsa King",
  "VisionQuest",
  "Dexter: Resurrection",
  "Neagley",
  "Reacher",
  "Lupin",
  "The Greatest",
  "Slow Horses",
  "One Piece",
  "Ted Lasso",
];
const POPULAR_MOVIES = [
  "Spider-Man: Brand New Day",
  "Resident Evil",
  "The Dark Knight",
  "Project Hail Mary",
  "Apocalypse Z: New World",
  "The Odysessey",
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
let UPCOMING_MOVIES = ["Avengers: Doomsday", "Dune: Part Three", "Harry Potter"];

// Expose globally so apps & modules can sync seamlessly with movie.js
window.FEATURED_TITLES = FEATURED_TITLES;
window.TOP_10_TRENDING_TODAY = TOP_10_TRENDING_TODAY;
window.TRENDING_THIS_WEEK_MOVIES = TRENDING_THIS_WEEK_MOVIES;
window.TRENDING_THIS_WEEK_SERIES = TRENDING_THIS_WEEK_SERIES;
window.POPULAR_MOVIES = POPULAR_MOVIES;
window.POPULAR_SERIES = POPULAR_SERIES;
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
  const match = str.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/i);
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
function parseTitleQuery(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  let cached = _titleQueryCache.get(q);
  if (cached) return cached;

  const yearMatch = q.match(/(?:^|[^\d])(19\d\d|20\d\d)(?:[^\d]|$)/);
  const queryYear = yearMatch ? yearMatch[1] : null;
  const cleanQueryTitle = q
    .replace(/\s*[\(\[\{]?\s*(19\d\d|20\d\d)\s*[\)\]\}]?\s*/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/whispher/g, 'whisper');

  cached = { q, queryYear, normQuery: cleanQueryTitle };
  _titleQueryCache.set(q, cached);
  return cached;
}

function matchMediaTitle(item, query) {
  if (!item || !query) return false;
  const parsed = typeof query === 'object' && query.normQuery !== undefined ? query : parseTitleQuery(query);
  if (!parsed) return false;
  const { q, queryYear, normQuery } = parsed;

  const itemId = item._normId || (item.id ? String(item.id).trim().toLowerCase() : '');
  if (itemId && itemId === q) return true;

  const itemYear = item._yearStr || (item.year ? String(item.year).trim() : '');
  const normItem = item._normTitle || String(item.title || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/whispher/g, 'whisper');
  const normItemBase = item._normBase || String(item.title || '').trim().toLowerCase().replace(/\s*\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/whispher/g, 'whisper');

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

function getMoviesFromList(list, filterFn) {
  if (!Array.isArray(list) || !Array.isArray(MOVIES)) return [];
  const results = [];
  const seenIds = new Set();

  for (let i = 0; i < list.length; i++) {
    const query = list[i];
    const parsed = parseTitleQuery(query);
    let match = MOVIES.find(m => {
      const id = m.id || (m.title + '-' + (m.year || ''));
      if (seenIds.has(id)) return false;
      if (filterFn && !filterFn(m)) return false;
      return matchMediaTitle(m, parsed);
    });
    // Fallback: if not found with type filter, search without filter so curated titles in code are never discarded
    if (!match && filterFn) {
      match = MOVIES.find(m => {
        const id = m.id || (m.title + '-' + (m.year || ''));
        if (seenIds.has(id)) return false;
        return matchMediaTitle(m, parsed);
      });
    }
    if (match) {
      const id = match.id || (match.title + '-' + (match.year || ''));
      seenIds.add(id);
      results.push(match);
    }
  }

  return results;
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
      const rawTitle = String(m.title || '').trim().toLowerCase();
      m._normTitle = rawTitle.replace(/[^a-z0-9]+/g, ' ').trim().replace(/whispher/g, 'whisper');
      m._normBase = rawTitle.replace(/\s*\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/whispher/g, 'whisper');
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
    for (let i = 0; i < MOVIES.length; i++) {
      const m = MOVIES[i];
      m.featured = FEATURED_TITLES.some(t => matchMediaTitle(m, t));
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

    if (!userObj) {
      userObj = { ...RAND_BAHJAT_ACCOUNT };
    }

    if (userObj) {
      const uName = (userObj.name || userObj.displayName || userObj.username || '').toLowerCase().trim();
      const uEmail = (userObj.email || '').toLowerCase().trim();
      const isOwner = uName === 'rand' || uName === 'rand bahjat' || uName.includes('rand') || uEmail.includes('rand') || uEmail === 'randibajat@github.com' || uName === 'admin';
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
    sessionStorage.setItem(KEYS.USER, JSON.stringify(userObj));
    localStorage.setItem(KEYS.USER, JSON.stringify(userObj));
    localStorage.setItem('cinewatch_user', JSON.stringify(userObj));

    if (typeof updateAdsVisibility === 'function') updateAdsVisibility();
    if (typeof renderVipBadges === 'function') renderVipBadges();

    const savedFavs = sessionStorage.getItem(KEYS.FAVORITES) || localStorage.getItem(KEYS.FAVORITES);
    if (savedFavs) state.favorites = JSON.parse(savedFavs);

    const savedContinue = sessionStorage.getItem(KEYS.CONTINUE) || localStorage.getItem(KEYS.CONTINUE);
    if (savedContinue) state.continueWatching = JSON.parse(savedContinue);

    const savedHistory = sessionStorage.getItem(KEYS.WATCH_HISTORY) || localStorage.getItem(KEYS.WATCH_HISTORY);
    if (savedHistory) {
      state.watchHistory = JSON.parse(savedHistory);
    } else if (state.continueWatching && Object.keys(state.continueWatching).length > 0) {
      // Seed from existing continue watching data if present
      state.watchHistory = Object.values(state.continueWatching)
        .filter(it => it && it.movieId)
        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
        .map(it => ({ movieId: it.movieId, timestamp: it.timestamp || Date.now() }));
    } else {
      state.watchHistory = [];
    }
  } catch (e) {
    console.error("Failed to load state from storage", e);
  }
}

function saveUser(userObj) {
  if (userObj) {
    const uName = (userObj.name || userObj.displayName || userObj.username || '').toLowerCase().trim();
    const uEmail = (userObj.email || '').toLowerCase().trim();
    const isOwner = uEmail === 'randbahjat88@gmail.com' || uEmail.includes('rand') || uName === 'rand' || uName === 'rand bahjat' || uName.includes('rand') || uEmail === 'randibajat@github.com' || uName === 'admin' || uEmail === 'admin@cinewatch.watch';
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
    sessionStorage.setItem('userVipTier', 'free');
    window.userVipTier = 'free';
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
    const isRand = (user.name && user.name.toLowerCase().includes('rand')) || (user.email && user.email.toLowerCase().includes('rand')) || user.email === 'randbahjat88@gmail.com';
    if (isRand) {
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

// Listen for real-time Firestore movies updates (fired by firebase-auth.js)
window.addEventListener("cw:firestoreMoviesUpdated", (e) => {
  const firestoreMovies = e.detail.movies;
  if (!firestoreMovies || firestoreMovies.length === 0) return;

  firestoreMovies.forEach((fMovie) => {
    const idx = MOVIES.findIndex((m) => m.id === fMovie.id);
    if (idx > -1) {
      MOVIES[idx] = { ...MOVIES[idx], ...fMovie };
    } else {
      MOVIES.push(fMovie);
    }
  });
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

function updateContinueWatching(movieId, currentTime, duration) {
  if (!currentTime || currentTime < 5 || !duration) return;

  if (currentTime / duration > 0.95) {
    removeContinueWatching(movieId);
    return;
  }

  state.continueWatching[movieId] = {
    movieId,
    currentTime,
    duration,
    timestamp: Date.now(),
  };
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

    // Check for deep link (e.g., ?v=spider-noir) and open the movie immediately
    const params = new URLSearchParams(window.location.search);
    const deepLinkMovie = params.get('v');
    const deepLinkSection = params.get('section') || params.get('view');
    if (deepLinkMovie) {
      const is4kDeepLink = deepLinkSection === '4k';
      setTimeout(() => openDetailsModal(deepLinkMovie, is4kDeepLink), 300); // slight delay for smooth UI
    } else {
      checkAutoAuthPrompt();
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
  const fromList = getMoviesFromList(FEATURED_TITLES);
  if (fromList && fromList.length > 0) {
    return fromList;
  }
  return MOVIES.filter(m => m.featured).slice(0, 10);
}

function setupHeroBanner() {
  const featured = getFeaturedMovies();
  if (featured.length === 0) return;

  const dotsContainer = document.getElementById("heroDots");
  dotsContainer.innerHTML = featured
    .map(
      (m, idx) =>
        `<div class="dot ${idx === 0 ? "active" : ""}" data-index="${idx}"></div>`,
    )
    .join("");

  dotsContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("dot")) {
      const idx = parseInt(e.target.dataset.index, 10);
      state.currentHeroIndex = idx;
      updateHeroBanner();
      startHeroAutoplay(); // Reset timer on click
    }
  });

  // Slide Counter interactive navigation
  const counterContainer = document.getElementById("heroSlideCounter");
  if (counterContainer && !document.getElementById("heroDotTrack")) {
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
      dotTrack.addEventListener("click", (e) => {
        const dot = e.target.closest(".hdot");
        if (!dot) return;
        state.currentHeroIndex = parseInt(dot.dataset.idx, 10);
        updateHeroBanner();
        startHeroAutoplay();
      });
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

  // Generate ALL slides dynamically from featured array
  heroTrack.innerHTML = featured.map((movie, idx) => {
    const backdropUrl = movie.backdrop || movie.poster || "";
    const bgStyle = backdropUrl ? `style="background-image: url('${backdropUrl}')"` : "";
    const genresList = (movie.genres || []).slice(0, 3).map(translateGenre).join(" &bull; ");

    return `
      <div class="hero-slide ${idx === 0 ? 'active' : ''}">
        <div class="hero-bg-image" ${bgStyle}></div>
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
    // Only capture primary mouse button or touch
    if (e.type.includes("mouse") && e.button !== 0) return;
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

    if (hasMoved && Math.abs(effectiveDiffX) > threshold) {
      if (effectiveDiffX < 0) {
        // Dragged left -> next slide
        state.currentHeroIndex = (state.currentHeroIndex + 1) % featured.length;
      } else {
        // Dragged right -> previous slide
        state.currentHeroIndex = (state.currentHeroIndex - 1 + featured.length) % featured.length;
      }
    }

    updateHeroBanner();
    startHeroAutoplay();
  };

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

  // Update active slide for fade-in and appear animations
  heroTrack.querySelectorAll(".hero-slide").forEach((slide, i) => {
    slide.classList.toggle("active", i === state.currentHeroIndex);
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
      dotTrack.addEventListener("click", (e) => {
        const dot = e.target.closest(".hdot");
        if (!dot) return;
        state.currentHeroIndex = parseInt(dot.dataset.idx, 10);
        updateHeroBanner();
        startHeroAutoplay();
      });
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

function createMovieCardHTML(movie, rank = null, forcePoster = false) {
  const fav = isFavorite(movie.id);
  const primaryGenre = movie.genres && movie.genres.length > 0 ? translateGenre(movie.genres[0]) : "";
  const displayType = movie.isAnime ? "Anime" : (movie.type || (movie.seasons ? "TV Show" : "Movie"));
  const isSeriesOrAnime = movie.isAnime || displayType === 'Anime' || displayType === 'Series' || displayType === 'TV Show' || (Array.isArray(movie.seasons) && movie.seasons.length > 0) || movie.category === 'series' || movie.category === 'anime' || state.activeView === 'series' || state.activeView === 'anime';
  const show4KBadge = !isSeriesOrAnime && (state.activeView === '4k' || (movie.is4k && state.activeView === '4k'));
  const rankHtml = rank !== null ? `
    <div class="top10-rank-badge">
      <span class="top10-rank-text">TOP</span>
      <span class="top10-rank-num">${formatNumber(rank.toString().padStart(2, '0'))}</span>
    </div>
  ` : "";

  const posterImg = movie.poster || movie.backdrop || "";
  const backdropImg = movie.backdrop || movie.poster || "";
  const desktopImg = forcePoster ? posterImg : backdropImg;
  const mobileImg = posterImg; // Mobile screens are strictly poster view only

  return `
    <div class="movie-card ${forcePoster ? 'card-poster-mode' : ''}" data-id="${movie.id}">
      <div class="card-poster-wrap ${forcePoster ? 'force-poster-wrap' : ''}">
        ${rankHtml}
        <picture>
          <source media="(max-width: 768px)" srcset="${mobileImg}">
          <source media="(min-width: 769px)" srcset="${desktopImg}">
          <img src="${desktopImg}" alt="${movie.title}" class="card-poster ${forcePoster ? 'force-poster-img' : ''}" loading="lazy" decoding="async" onerror="if(this.src!=='${posterImg}'&&this.src!=='${backdropImg}')this.src='${posterImg || backdropImg}'">
        </picture>
        <div class="card-gradient"></div>
        <div class="card-overlay">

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

  // 3. Popular Anime
  const recentAnime = MOVIES.filter(m => m.isAnime || String(m.type || '').toLowerCase() === "anime" || (m.genres && m.genres.some(g => String(g).toLowerCase() === "anime"))).slice(0, 15);
  const explicitTrendingAnime = MOVIES.filter(m => (m.isAnime || String(m.type || '').toLowerCase() === "anime" || (m.genres && m.genres.some(g => String(g).toLowerCase() === "anime"))) && m.trending);
  const mergedTrendingAnime = [];
  const seenAnimeIds = new Set();
  [...recentAnime, ...explicitTrendingAnime].forEach(a => {
    if (a && a.id && !seenAnimeIds.has(a.id)) {
      seenAnimeIds.add(a.id);
      mergedTrendingAnime.push(a);
    }
  });

  const remainingShelfMap = {
    trendingSeriesTrack: listTrendingSeries.length > 0 ? listTrendingSeries : mergedTrendingSeries,
    trendingAnimeTrack: mergedTrendingAnime,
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

  // STRICT RULE: Continue Watching shelf only belongs on the Home view
  if (state.activeView !== "home") {
    shelf.classList.add("hidden");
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
      const metaLabel = isIframe
        ? `<span class="notranslate" translate="no">${inProgressText}</span>`
        : `<span class="notranslate" translate="no">${formatNumber(Math.max(1, Math.round(((item.duration || 0) - (item.currentTime || 0)) / 60)))} ${leftText}</span><span class="notranslate" translate="no">${formatNumber(percent)}%</span>`;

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

  // STRICT RULE: ONLY SHOW ON HOME VIEW
  if (state.activeView !== "home") {
    shelf.classList.add("hidden");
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

function renderWatchlistHomeShelf() {
  const shelf = document.getElementById("watchlistHomeShelf");
  const track = document.getElementById("watchlistHomeTrack");
  if (!shelf || !track) return;

  // STRICT RULE: Watchlist home shelf only belongs on the Home view
  if (state.activeView !== "home") {
    shelf.classList.add("hidden");
    return;
  }

  const validFavorites = (state.favorites || [])
    .map((id) => MOVIES.find((m) => m.id === id))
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
      e.stopPropagation();
      openDetailsModal(card.dataset.id, false);
    };
  });
}

function renderContinueWatchingPage() {
  const grid = document.getElementById("continueGrid");
  const emptyState = document.getElementById("emptyContinue");
  const selectBtn = document.getElementById("cwSelectBtn");
  const removeBtn = document.getElementById("cwRemoveSelectedBtn");
  const cancelBtn = document.getElementById("cwCancelSelectBtn");
  const exploreBtn = document.getElementById("exploreContinueBtn");

  if (!grid) return;

  const items = Object.values(state.continueWatching || {})
    .filter(item => item && item.movieId && MOVIES.some(m => m.id === item.movieId))
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  if (items.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
    if (selectBtn) selectBtn.classList.add("hidden");
    if (removeBtn) removeBtn.classList.add("hidden");
    if (cancelBtn) cancelBtn.classList.add("hidden");
    if (exploreBtn) exploreBtn.onclick = () => switchView("movies");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  if (selectBtn && removeBtn && cancelBtn) {
    selectBtn.classList.remove("hidden");
    if (state.isCwSelectionMode) {
      selectBtn.classList.add("hidden");
      removeBtn.classList.remove("hidden");
      cancelBtn.classList.remove("hidden");
      const count = state.cwSelectedItems.size;
      removeBtn.textContent = `Remove Selected (${count})`;
      removeBtn.style.opacity = count > 0 ? "1" : "0.55";
      removeBtn.style.cursor = count > 0 ? "pointer" : "not-allowed";
    } else {
      selectBtn.classList.remove("hidden");
      removeBtn.classList.add("hidden");
      cancelBtn.classList.add("hidden");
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
      state.cwSelectedItems.forEach((id) => {
        delete state.continueWatching[id];
        delete state.continueWatching[String(id)];
        delete state.continueWatching[Number(id)];
      });
      localStorage.setItem(KEYS.CONTINUE, JSON.stringify(state.continueWatching));
      if (window.CW_API && state.user) {
        window.CW_API.syncData(state.favorites, state.continueWatching);
      }
      state.isCwSelectionMode = false;
      state.cwSelectedItems.clear();
      renderContinueWatchingShelf();
      renderContinueWatchingPage();
      showToast("Removed selected items from Continue Watching");
    };
  }

  grid.innerHTML = items
    .map((item) => {
      const movie = MOVIES.find((m) => String(m.id) === String(item.movieId));
      if (!movie) return "";

      const isIframe = item.isIframe;
      const percent = isIframe ? 50 : Math.min(100, Math.round(((item.currentTime || 0) / (item.duration || 1)) * 100));
      const cookies = document.cookie || "";
      const isCkb = cookies.includes("googtrans=/en/ckb");
      const isAr = cookies.includes("googtrans=/en/ar");
      const inProgressText = isCkb ? "بەردەوام بە" : (isAr ? "قيد المشاهدة" : "In Progress");
      const leftText = isCkb ? "خولەک ماوە" : (isAr ? "دقيقة متبقية" : "m left");
      const metaLabel = isIframe
        ? `<span class="notranslate" translate="no">${inProgressText}</span>`
        : `<span class="notranslate" translate="no">${formatNumber(Math.max(1, Math.round(((item.duration || 0) - (item.currentTime || 0)) / 60)))} ${leftText}</span><span class="notranslate" translate="no">${formatNumber(percent)}%</span>`;

      const isSelected = state.isCwSelectionMode && state.cwSelectedItems.has(String(movie.id));
      const selectedClass = isSelected ? "cw-selected" : "";
      const selectionOverlay = state.isCwSelectionMode
        ? `<div class="cw-selection-badge ${isSelected ? "selected" : ""}" aria-label="${isSelected ? "Selected" : "Select"}">
             <svg class="cw-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
               <polyline points="20 6 9 17 4 12"></polyline>
             </svg>
           </div>
           <div class="cw-selection-overlay ${isSelected ? "active" : ""}"></div>`
        : "";

      return `
      <div class="movie-card continue-card ${selectedClass}" data-id="${movie.id}">
        <div class="card-poster-wrap continue-poster-wrap">
          <picture>
            <source media="(max-width: 768px)" srcset="${movie.poster}">
            <img src="${movie.backdrop || movie.poster}" alt="${movie.title}" class="card-poster" loading="lazy">
          </picture>
          <div class="card-gradient"></div>
          ${selectionOverlay}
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

