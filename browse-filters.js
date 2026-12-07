/* ============================================================
 * CineWatch — Smart Browse Filters
 * One organized toolbar for Movies / Series / Anime:
 *   [Filters (n)]  [quick genre pills ...]  [Sort ▾]
 *   active filter chips + "Clear all"
 *   Filters panel (popover on desktop, bottom sheet on mobile):
 *   Genres (multi-select, live counts) · Release year · Rating · Audience
 * Requires movie.js globals: state, getMoviesList, getSeriesList,
 * getAnimeList, renderMoviesSection, renderSeriesSection,
 * renderAnimeSection, translateGenre, formatNumber.
 * ============================================================ */
(function () {
  'use strict';

  const SECTIONS = ['movies', 'series', 'anime'];
  const CURRENT_YEAR = new Date().getFullYear();
  const MAX_QUICK_PILLS = 7; // "All Genres" + 6 quick genres; all genres live in Filters panel

  // ---------- i18n ----------
  const I18N = {
    en: {
      filters: 'Filters', sort: 'Sort', clearAll: 'Clear all', genres: 'Genres',
      genresHint: 'Pick one or more', year: 'Release year', rating: 'Rating',
      audience: 'Audience', any: 'Any', older: 'Older', kids: 'Kids & Family',
      teen: 'Teens', mature: 'Mature', reset: 'Reset', close: 'Close',
      show: (n) => `Show ${n} title${n === 1 ? '' : 's'}`, noMatch: 'No titles match',
      sortDefault: 'Recently Added', sortNewest: 'Newest Release', sortOldest: 'Oldest Release',
      sortRating: 'Top Rated', sortAz: 'Title A–Z', remove: 'Remove filter'
    },
    ckb: {
      filters: 'فلتەرەکان', sort: 'ڕیزکردن', clearAll: 'سڕینەوەی هەموو', genres: 'جۆرەکان',
      genresHint: 'یەک یان زیاتر هەڵبژێرە', year: 'ساڵی بڵاوبوونەوە', rating: 'هەڵسەنگاندن',
      audience: 'تەمەن', any: 'هەموو', older: 'کۆنتر', kids: 'منداڵان و خێزان',
      teen: 'هەرزەکاران', mature: 'گەورەساڵان', reset: 'ڕێکخستنەوە', close: 'داخستن',
      show: (n) => `پیشاندانی ${n} ناونیشان`, noMatch: 'هیچ ناونیشانێک نییە',
      sortDefault: 'تازەترین زیادکراو', sortNewest: 'نوێترین بڵاوکراوە', sortOldest: 'کۆنترین بڵاوکراوە',
      sortRating: 'بەرزترین هەڵسەنگاندن', sortAz: 'ناونیشان A–Z', remove: 'لابردنی فلتەر'
    },
    ar: {
      filters: 'الفلاتر', sort: 'ترتيب', clearAll: 'مسح الكل', genres: 'الأنواع',
      genresHint: 'اختر نوعاً أو أكثر', year: 'سنة الإصدار', rating: 'التقييم',
      audience: 'الفئة العمرية', any: 'الكل', older: 'أقدم', kids: 'الأطفال والعائلة',
      teen: 'المراهقون', mature: 'للبالغين', reset: 'إعادة ضبط', close: 'إغلاق',
      show: (n) => `عرض ${n} عنوان`, noMatch: 'لا توجد نتائج مطابقة',
      sortDefault: 'المضاف حديثاً', sortNewest: 'الأحدث إصداراً', sortOldest: 'الأقدم إصداراً',
      sortRating: 'الأعلى تقييماً', sortAz: 'العنوان أ–ي', remove: 'إزالة الفلتر'
    }
  };

  function lang() {
    const c = document.cookie || '';
    if (c.includes('googtrans=/en/ckb')) return 'ckb';
    if (c.includes('googtrans=/en/ar')) return 'ar';
    return 'en';
  }
  function t(key, arg) {
    const dict = I18N[lang()] || I18N.en;
    const v = dict[key] != null ? dict[key] : I18N.en[key];
    return typeof v === 'function' ? v(arg) : v;
  }
  function num(n) {
    return typeof formatNumber === 'function' ? formatNumber(n) : String(n);
  }
  function genreLabel(g) {
    return typeof translateGenre === 'function' ? translateGenre(g) : g;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- Filter definitions ----------
  const YEAR_OPTIONS = [
    { id: 'any', label: () => t('any'), test: () => true },
    { id: 'this', label: () => num(CURRENT_YEAR), test: (y) => y === CURRENT_YEAR },
    { id: '2020s', label: () => num(2020) + 's', test: (y) => y >= 2020 && y <= 2029 },
    { id: '2010s', label: () => num(2010) + 's', test: (y) => y >= 2010 && y <= 2019 },
    { id: '2000s', label: () => num(2000) + 's', test: (y) => y >= 2000 && y <= 2009 },
    { id: '1990s', label: () => num(1990) + 's', test: (y) => y >= 1990 && y <= 1999 },
    { id: 'older', label: () => t('older'), test: (y) => y > 0 && y < 1990 }
  ];

  const RATING_OPTIONS = [
    { id: 0, label: () => t('any') },
    { id: 6, label: () => '★ ' + num(6) + '+' },
    { id: 7, label: () => '★ ' + num(7) + '+' },
    { id: 8, label: () => '★ ' + num(8) + '+' }
  ];

  const AUDIENCE_MAP = {
    kids: ['G', 'PG', 'TV-Y', 'TV-Y7', 'TV-Y7-FV', 'TV-G', 'TV-PG', 'E', 'E10+'],
    teen: ['PG-13', 'TV-13', 'TV-14', 'T'],
    mature: ['R', 'NC-17', 'TV-MA', 'M', '18+']
  };
  const AUDIENCE_OPTIONS = [
    { id: 'any', label: () => t('any') },
    { id: 'kids', label: () => t('kids') },
    { id: 'teen', label: () => t('teen') },
    { id: 'mature', label: () => t('mature') }
  ];

  const SORT_OPTIONS = [
    { id: 'default', label: () => t('sortDefault') },
    { id: 'newest', label: () => t('sortNewest') },
    { id: 'rating', label: () => t('sortRating') },
    { id: 'az', label: () => t('sortAz') },
    { id: 'oldest', label: () => t('sortOldest') }
  ];

  // ---------- State ----------
  function blank() {
    return { genres: [], year: 'any', rating: 0, audience: 'any', sort: 'default' };
  }
  function getState(section) {
    if (!window.state) window.state = {};
    if (!state.cwFilters) state.cwFilters = {};
    if (!state.cwFilters[section]) state.cwFilters[section] = blank();
    return state.cwFilters[section];
  }
  function activeCount(f) {
    return f.genres.length + (f.year !== 'any' ? 1 : 0) + (f.rating ? 1 : 0) + (f.audience !== 'any' ? 1 : 0);
  }

  function baseList(section) {
    try {
      if (section === 'movies') return getMoviesList();
      if (section === 'series') return getSeriesList();
      if (section === 'anime') return getAnimeList();
    } catch (e) {}
    return [];
  }

  function rerender(section) {
    const page = section + 'Page';
    if (window.state) state[page] = 1;
    // keep legacy single-genre field in sync for any other code reading it
    const f = getState(section);
    state[section + 'Filter'] = f.genres.length === 1 ? f.genres[0] : 'all';
    if (section === 'movies' && typeof renderMoviesSection === 'function') renderMoviesSection();
    else if (section === 'series' && typeof renderSeriesSection === 'function') renderSeriesSection();
    else if (section === 'anime' && typeof renderAnimeSection === 'function') renderAnimeSection();
  }

  // ---------- Matching ----------
  function parseYear(m) {
    const y = parseInt(m.year, 10);
    return isNaN(y) ? 0 : y;
  }
  function parseRating(m) {
    const r = parseFloat(m.rating);
    return isNaN(r) ? -1 : r;
  }
  function matchGenres(m, genres) {
    if (!genres.length) return true;
    const g = Array.isArray(m.genres) ? m.genres : [];
    return genres.every((x) => g.includes(x));
  }
  function matchYear(m, yearId) {
    if (yearId === 'any') return true;
    const opt = YEAR_OPTIONS.find((o) => o.id === yearId);
    return opt ? opt.test(parseYear(m)) : true;
  }
  function matchRating(m, min) {
    return !min || parseRating(m) >= min;
  }
  function matchAudience(m, aud) {
    if (aud === 'any') return true;
    const age = String(m.age || '').trim().toUpperCase();
    return (AUDIENCE_MAP[aud] || []).includes(age);
  }
  function matches(m, f, skip) {
    return (skip === 'genres' || matchGenres(m, f.genres)) &&
      (skip === 'year' || matchYear(m, f.year)) &&
      (skip === 'rating' || matchRating(m, f.rating)) &&
      (skip === 'audience' || matchAudience(m, f.audience));
  }

  function sortList(list, sort) {
    if (sort === 'default') return list;
    const arr = list.slice();
    if (sort === 'newest') arr.sort((a, b) => parseYear(b) - parseYear(a));
    else if (sort === 'oldest') arr.sort((a, b) => (parseYear(a) || 9999) - (parseYear(b) || 9999));
    else if (sort === 'rating') arr.sort((a, b) => parseRating(b) - parseRating(a));
    else if (sort === 'az') arr.sort((a, b) => String(a.title || '').trim().localeCompare(String(b.title || '').trim(), undefined, { sensitivity: 'base', numeric: true }));
    return arr;
  }

  /** Public: filter + sort a section list */
  function apply(list, section) {
    const f = getState(section);
    return sortList(list.filter((m) => matches(m, f)), f.sort);
  }

  // ---------- Icons ----------
  const ICON_SLIDERS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2.2" fill="currentColor"/><circle cx="15" cy="12" r="2.2" fill="currentColor"/><circle cx="8" cy="18" r="2.2" fill="currentColor"/></svg>';
  const ICON_SORT = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16"/><path d="M3 8l4-4 4 4"/><path d="M17 20V4"/><path d="M13 16l4 4 4-4"/></svg>';
  const ICON_X = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
  const ICON_CHECK = '<svg class="cwf-check" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 12 10 17 19 7"/></svg>';

  const SORT_ICONS = {
    default: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>',
    newest: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>',
    rating: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    az: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18l4-12 4 12"/><path d="M5.5 14h5"/><path d="M15 6h5l-5 12h5"/></svg>',
    oldest: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><polyline points="12 7 12 12 16 14"/></svg>'
  };
  const ICON_CHEVRON = '<svg class="cwf-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

  // ---------- DOM build ----------
  const els = {}; // section -> { row, btn, sortWrap, sortBtn, sortLbl, sortVal, sortMenu, active, panel }
  let backdrop = null;
  let openSection = null;
  let openSortSection = null;

  function genresForSection(section) {
    const bar = document.getElementById(section + 'FilterBar');
    if (!bar) return [];
    return Array.from(bar.querySelectorAll('.browse-filter-btn'))
      .map((b) => b.dataset.genre)
      .filter((g) => g && g !== 'all');
  }

  function build(section) {
    const bar = document.getElementById(section + 'FilterBar');
    if (!bar || els[section]) return;
    const wrapper = bar.closest('.browse-filter-wrapper');
    if (!wrapper) return;

    const row = document.createElement('div');
    row.className = 'cwf-row';
    row.dataset.section = section;
    wrapper.parentNode.insertBefore(row, wrapper);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cwf-filters-btn notranslate';
    btn.setAttribute('translate', 'no');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `${ICON_SLIDERS}<span class="cwf-filters-lbl"></span><span class="cwf-badge" hidden></span>`;
    row.appendChild(btn);

    row.appendChild(wrapper); // quick genre pills in the middle
    wrapper.classList.add('cwf-quick');

    const sortWrap = document.createElement('div');
    sortWrap.className = 'cwf-sort-wrap notranslate';
    sortWrap.setAttribute('translate', 'no');
    sortWrap.innerHTML =
      `<button type="button" class="cwf-sort-btn" aria-haspopup="listbox" aria-expanded="false">` +
      `${ICON_SORT}<span class="cwf-sort-lbl"></span><span class="cwf-sort-val"></span>${ICON_CHEVRON}</button>` +
      `<div class="cwf-sort-menu" role="listbox" hidden></div>`;
    row.appendChild(sortWrap);

    const active = document.createElement('div');
    active.className = 'cwf-active notranslate';
    active.setAttribute('translate', 'no');
    active.hidden = true;
    row.parentNode.insertBefore(active, row.nextSibling);

    const panel = document.createElement('div');
    panel.className = 'cwf-panel notranslate';
    panel.setAttribute('translate', 'no');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.hidden = true;
    panel.id = 'cwfPanel-' + section;
    btn.setAttribute('aria-controls', panel.id);
    row.appendChild(panel);

    // Limit quick pills in the middle bar to MAX_QUICK_PILLS (7 total incl. All Genres)
    const quickGenres = new Set();
    Array.from(bar.querySelectorAll('.browse-filter-btn')).forEach((p, idx) => {
      if (idx >= MAX_QUICK_PILLS) {
        p.classList.add('cwf-pill-overflow');
      } else if (p.dataset.genre && p.dataset.genre !== 'all') {
        quickGenres.add(p.dataset.genre);
      }
    });

    const sortBtn = sortWrap.querySelector('.cwf-sort-btn');
    const sortMenu = sortWrap.querySelector('.cwf-sort-menu');
    els[section] = {
      row, btn, sortWrap, sortBtn, sortMenu, quickGenres,
      sortLbl: sortWrap.querySelector('.cwf-sort-lbl'),
      sortVal: sortWrap.querySelector('.cwf-sort-val'),
      active, panel
    };

    // Events
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeSortMenu();
      if (openSection === section) closePanel();
      else openPanel(section);
    });

    sortBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePanel();
      if (openSortSection === section) closeSortMenu();
      else openSortMenu(section);
    });

    sortMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = e.target.closest('.cwf-sort-item');
      if (!item) return;
      getState(section).sort = item.dataset.sort;
      closeSortMenu(true);
      rerender(section);
    });

    active.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cwf-remove]');
      if (chip) {
        removeFilter(section, chip.dataset.cwfRemove, chip.dataset.value);
        return;
      }
      if (e.target.closest('.cwf-clear')) clearAll(section);
    });

    panel.addEventListener('click', (e) => {
      e.stopPropagation();
      const opt = e.target.closest('.cwf-opt');
      if (opt && !opt.disabled) {
        selectOption(section, opt.dataset.group, opt.dataset.value);
        return;
      }
      if (e.target.closest('.cwf-reset')) { clearAll(section); return; }
      if (e.target.closest('.cwf-done') || e.target.closest('.cwf-close')) closePanel(true);
    });
  }

  function ensureBackdrop() {
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.className = 'cwf-backdrop';
    backdrop.addEventListener('click', () => closePanel());
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function isMobile() {
    return window.matchMedia('(max-width: 768px)').matches;
  }

  function openSortMenu(section) {
    closeSortMenu();
    const e = els[section];
    if (!e) return;
    openSortSection = section;
    renderSortMenu(section);
    e.sortMenu.hidden = false;
    e.sortBtn.setAttribute('aria-expanded', 'true');
    e.sortBtn.classList.add('is-open');
    requestAnimationFrame(() => e.sortMenu.classList.add('show'));
  }

  function closeSortMenu(returnFocus) {
    if (!openSortSection) return;
    const e = els[openSortSection];
    openSortSection = null;
    if (!e) return;
    e.sortMenu.classList.remove('show');
    e.sortMenu.hidden = true;
    e.sortBtn.setAttribute('aria-expanded', 'false');
    e.sortBtn.classList.remove('is-open');
    if (returnFocus) e.sortBtn.focus({ preventScroll: true });
  }

  function renderSortMenu(section) {
    const e = els[section];
    if (!e) return;
    const cur = getState(section).sort;
    e.sortMenu.innerHTML = SORT_OPTIONS.map((o) => {
      const on = o.id === cur;
      return `<button type="button" class="cwf-sort-item${on ? ' is-on' : ''}" role="option" aria-selected="${on}" data-sort="${o.id}">` +
        `<span class="cwf-sort-ico">${SORT_ICONS[o.id] || ''}</span>` +
        `<span class="cwf-sort-txt">${esc(o.label())}</span>` +
        `${on ? ICON_CHECK : ''}</button>`;
    }).join('');
  }

  function openPanel(section) {
    closePanel();
    const e = els[section];
    if (!e) return;
    openSection = section;
    renderPanel(section);
    e.panel.hidden = false;
    e.btn.setAttribute('aria-expanded', 'true');
    e.btn.classList.add('is-open');
    if (isMobile()) {
      ensureBackdrop().classList.add('show');
      document.body.classList.add('cwf-lock');
      e.panel.setAttribute('aria-modal', 'true');
      if (e.panel.parentNode !== document.body) document.body.appendChild(e.panel);
    } else if (e.panel.parentNode !== e.row) {
      e.row.appendChild(e.panel);
    }
    requestAnimationFrame(() => e.panel.classList.add('show'));
    const first = e.panel.querySelector('.cwf-opt:not([disabled])');
    if (first && !isMobile()) setTimeout(() => first.focus({ preventScroll: true }), 30);
  }

  function closePanel(returnFocus) {
    if (!openSection) return;
    const e = els[openSection];
    openSection = null;
    if (backdrop) backdrop.classList.remove('show');
    document.body.classList.remove('cwf-lock');
    if (!e) return;
    e.panel.classList.remove('show');
    e.panel.hidden = true;
    if (e.panel.parentNode !== e.row) e.row.appendChild(e.panel);
    e.btn.setAttribute('aria-expanded', 'false');
    e.btn.classList.remove('is-open');
    if (returnFocus) e.btn.focus({ preventScroll: true });
  }

  // ---------- Mutations ----------
  function selectOption(section, group, value) {
    const f = getState(section);
    if (group === 'genre') {
      const i = f.genres.indexOf(value);
      if (i >= 0) f.genres.splice(i, 1); else f.genres.push(value);
    } else if (group === 'year') {
      f.year = f.year === value ? 'any' : value;
    } else if (group === 'rating') {
      const v = parseInt(value, 10) || 0;
      f.rating = f.rating === v ? 0 : v;
    } else if (group === 'audience') {
      f.audience = f.audience === value ? 'any' : value;
    }
    rerender(section);
  }

  function removeFilter(section, group, value) {
    const f = getState(section);
    if (group === 'genre') f.genres = f.genres.filter((g) => g !== value);
    else if (group === 'year') f.year = 'any';
    else if (group === 'rating') f.rating = 0;
    else if (group === 'audience') f.audience = 'any';
    rerender(section);
  }

  function clearAll(section) {
    const f = getState(section);
    const sort = f.sort;
    state.cwFilters[section] = Object.assign(blank(), { sort });
    rerender(section);
  }

  /** Quick pill click (single-select; tap again to clear) */
  function quickGenre(section, genre) {
    const f = getState(section);
    if (!genre || genre === 'all') f.genres = [];
    else if (f.genres.length === 1 && f.genres[0] === genre) f.genres = [];
    else f.genres = [genre];
    rerender(section);
  }

  // ---------- Rendering ----------
  function optionBtn(group, value, label, count, selected) {
    const disabled = !selected && count === 0;
    return `<button type="button" class="cwf-opt${selected ? ' is-on' : ''}" data-group="${group}" data-value="${esc(value)}" aria-pressed="${selected}"${disabled ? ' disabled' : ''}>` +
      `${group === 'genre' ? ICON_CHECK : ''}<span class="cwf-opt-lbl">${esc(label)}</span>` +
      `<span class="cwf-opt-count">${num(count)}</span></button>`;
  }

  function renderPanel(section) {
    const e = els[section];
    if (!e) return;
    const f = getState(section);
    const list = baseList(section);
    const resultCount = list.filter((m) => matches(m, f)).length;

    // Genres: count = results if this genre were (also) selected
    const forGenres = list.filter((m) => matches(m, f, 'genres'));
    const genreHtml = genresForSection(section).map((g) => {
      const selected = f.genres.includes(g);
      const want = selected ? f.genres : f.genres.concat(g);
      const count = forGenres.filter((m) => matchGenres(m, want)).length;
      return optionBtn('genre', g, genreLabel(g), count, selected);
    }).join('');

    const forYear = list.filter((m) => matches(m, f, 'year'));
    const yearHtml = YEAR_OPTIONS.map((o) => {
      const count = forYear.filter((m) => o.test(parseYear(m))).length;
      if (o.id !== 'any' && count === 0 && f.year !== o.id) return '';
      return optionBtn('year', o.id, o.label(), o.id === 'any' ? forYear.length : count, f.year === o.id);
    }).join('');

    const forRating = list.filter((m) => matches(m, f, 'rating'));
    const ratingHtml = RATING_OPTIONS.map((o) => {
      const count = forRating.filter((m) => matchRating(m, o.id)).length;
      return optionBtn('rating', String(o.id), o.label(), count, f.rating === o.id);
    }).join('');

    const forAud = list.filter((m) => matches(m, f, 'audience'));
    const audCounts = AUDIENCE_OPTIONS.map((o) => forAud.filter((m) => matchAudience(m, o.id)).length);
    const showAudience = audCounts.slice(1).filter((c) => c > 0).length >= 2 || f.audience !== 'any';
    const audHtml = AUDIENCE_OPTIONS.map((o, i) => optionBtn('audience', o.id, o.label(), audCounts[i], f.audience === o.id)).join('');

    const group = (title, hint, body, extraCls) => `
      <section class="cwf-group ${extraCls || ''}">
        <h4 class="cwf-group-title">${esc(title)}${hint ? `<small>${esc(hint)}</small>` : ''}</h4>
        <div class="cwf-opts">${body}</div>
      </section>`;

    e.panel.innerHTML = `
      <div class="cwf-panel-head">
        <span class="cwf-grabber" aria-hidden="true"></span>
        <h3 class="cwf-panel-title">${ICON_SLIDERS}${esc(t('filters'))}</h3>
        <button type="button" class="cwf-close" aria-label="${esc(t('close'))}">${ICON_X}</button>
      </div>
      <div class="cwf-panel-body">
        ${group(t('genres'), t('genresHint'), genreHtml, 'cwf-group-genres')}
        <div class="cwf-group-row">
          ${group(t('year'), '', yearHtml)}
          ${group(t('rating'), '', ratingHtml)}
        </div>
        ${showAudience ? group(t('audience'), '', audHtml) : ''}
      </div>
      <div class="cwf-panel-foot">
        <button type="button" class="cwf-reset"${activeCount(f) ? '' : ' disabled'}>${esc(t('reset'))}</button>
        <button type="button" class="cwf-done"${resultCount ? '' : ' data-empty="1"'}>${esc(resultCount ? t('show', num(resultCount)) : t('noMatch'))}</button>
      </div>`;
  }

  function renderActive(section) {
    const e = els[section];
    if (!e) return;
    const f = getState(section);
    const chips = [];
    f.genres.forEach((g) => chips.push({ group: 'genre', value: g, label: genreLabel(g) }));
    if (f.year !== 'any') {
      const o = YEAR_OPTIONS.find((x) => x.id === f.year);
      if (o) chips.push({ group: 'year', value: f.year, label: o.label() });
    }
    if (f.rating) chips.push({ group: 'rating', value: String(f.rating), label: '★ ' + num(f.rating) + '+' });
    if (f.audience !== 'any') {
      const o = AUDIENCE_OPTIONS.find((x) => x.id === f.audience);
      if (o) chips.push({ group: 'audience', value: f.audience, label: o.label() });
    }
    // Only hide the summary row when a single visible quick-pill genre is selected
    const onlySingleQuickGenre =
      chips.length === 1 &&
      chips[0].group === 'genre' &&
      e.quickGenres &&
      e.quickGenres.has(chips[0].value);
    if (!chips.length || onlySingleQuickGenre) {
      e.active.hidden = true;
      e.active.innerHTML = '';
      return;
    }
    e.active.hidden = false;
    e.active.innerHTML = chips.map((c) =>
      `<button type="button" class="cwf-chip" data-cwf-remove="${c.group}" data-value="${esc(c.value)}" aria-label="${esc(t('remove'))}: ${esc(c.label)}"><span>${esc(c.label)}</span>${ICON_X}</button>`
    ).join('') + `<button type="button" class="cwf-clear">${esc(t('clearAll'))}</button>`;
  }

  /** Public: called by render*Section after filtering */
  function sync(section) {
    if (!els[section]) build(section);
    const e = els[section];
    const f = getState(section);

    // Quick pills: highlight selected genres, "All" when none
    const bar = document.getElementById(section + 'FilterBar');
    if (bar) {
      bar.querySelectorAll('.browse-filter-btn').forEach((b) => {
        const g = b.dataset.genre;
        const on = g === 'all' ? f.genres.length === 0 : f.genres.includes(g);
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if (!e) return;

    // Toolbar labels + badge
    const n = activeCount(f);
    e.btn.querySelector('.cwf-filters-lbl').textContent = t('filters');
    const badge = e.btn.querySelector('.cwf-badge');
    badge.hidden = n === 0;
    badge.textContent = num(n);
    e.btn.classList.toggle('has-active', n > 0);

    e.sortLbl.textContent = t('sort');
    const activeSortOpt = SORT_OPTIONS.find((o) => o.id === f.sort) || SORT_OPTIONS[0];
    e.sortVal.textContent = activeSortOpt.label();
    e.sortBtn.classList.toggle('is-custom', f.sort !== 'default');
    if (openSortSection === section) renderSortMenu(section);

    renderActive(section);
    if (openSection === section) renderPanel(section);
    if (bar && typeof window.updateFilterScrollNav === 'function') {
      requestAnimationFrame(() => window.updateFilterScrollNav(bar));
    }
  }

  // ---------- Global listeners ----------
  document.addEventListener('click', (e) => {
    if (openSortSection) {
      const se = els[openSortSection];
      if (!se || (!se.sortMenu.contains(e.target) && !se.sortBtn.contains(e.target))) {
        closeSortMenu();
      }
    }
    if (!openSection) return;
    const ee = els[openSection];
    if (ee && (ee.panel.contains(e.target) || ee.btn.contains(e.target))) return;
    if (isMobile()) return; // backdrop handles it
    closePanel();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (openSortSection) closeSortMenu(true);
      if (openSection) closePanel(true);
    }
  });
  window.addEventListener('resize', () => {
    if (openSection && !isMobile()) {
      if (backdrop) backdrop.classList.remove('show');
      document.body.classList.remove('cwf-lock');
    }
  });

  function init() {
    SECTIONS.forEach((s) => { build(s); sync(s); });
    // Re-render whichever section is currently visible so sorting/filters apply
    SECTIONS.forEach((s) => {
      const sec = document.getElementById(s + 'Section');
      if (sec && !sec.classList.contains('hidden')) rerenderKeepPage(s);
    });
  }
  function rerenderKeepPage(section) {
    if (section === 'movies' && typeof renderMoviesSection === 'function') renderMoviesSection();
    else if (section === 'series' && typeof renderSeriesSection === 'function') renderSeriesSection();
    else if (section === 'anime' && typeof renderAnimeSection === 'function') renderAnimeSection();
  }

  window.CWFilters = { apply, sync, quickGenre, open: openPanel, close: closePanel, clear: clearAll };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
