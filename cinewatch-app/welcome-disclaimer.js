/**
 * CineWatch — Welcome & Cookie Privacy Selection Manager
 * Displays a centered modal for cookie & privacy choices upon first visit.
 * Fully functional: persists state, enforces Umami analytics, and allows re-opening anytime.
 */

(function () {
  const STORAGE_KEY = 'cw_cookie_consent_v2';
  const DEFAULT_CONSENT = {
    necessary: true,
    preferences: true,
    analytics: true,
    timestamp: null,
    version: '2.0'
  };

  function getStoredConsent() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (!val) return null;
      return JSON.parse(val);
    } catch (e) {
      return null;
    }
  }

  function notifyUser(msg) {
    if (typeof showToast === 'function') {
      try {
        showToast(msg);
        return;
      } catch (e) {}
    }
    let toast = document.getElementById('cwCookieNotification');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cwCookieNotification';
      toast.className = 'cw-cookie-notification';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  function applyConsent(data) {
    if (!data) return;

    // 1. Performance & Analytics Enforcement
    try {
      if (data.analytics === false) {
        window.__cwAnalyticsAllowed = false;
        localStorage.setItem('umami.disabled', '1');
        if (window.umami) {
          window.umami.track = function () {};
          window.umami.identify = function () {};
        }
      } else {
        window.__cwAnalyticsAllowed = true;
        localStorage.removeItem('umami.disabled');
      }
    } catch (e) {}

    // 2. Personal Preferences Enforcement
    try {
      if (data.preferences === false) {
        window.__cwPreferencesAllowed = false;
        localStorage.removeItem('recentSearches');
        localStorage.removeItem('cw_anime_audio_pref');
      } else {
        window.__cwPreferencesAllowed = true;
      }
    } catch (e) {}
  }

  function saveConsent(consent) {
    try {
      const data = {
        ...DEFAULT_CONSENT,
        ...consent,
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      applyConsent(data);
      window.dispatchEvent(new CustomEvent('cw:cookie-consent-updated', { detail: data }));
      return data;
    } catch (e) {
      console.warn('Failed to save cookie preferences:', e);
    }
  }

  function createModal() {
    if (document.getElementById('cwDisclaimerModal')) return;

    const overlay = document.createElement('div');
    overlay.id = 'cwDisclaimerModal';
    overlay.className = 'cw-disclaimer-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'cwDiscTitle');

    overlay.innerHTML = `
      <div class="cw-disclaimer-card">
        <!-- Header -->
        <div class="cw-disclaimer-header">
          <div class="cw-disclaimer-icon-orb">
            <ion-icon name="shield-checkmark"></ion-icon>
          </div>
          <span class="cw-disclaimer-eyebrow">Welcome to CineWatch</span>
          <h2 class="cw-disclaimer-title" id="cwDiscTitle">Cookie &amp; Privacy Choices</h2>
          <p class="cw-disclaimer-subtitle">
            We use simple cookies and local storage to give you a smooth, high-speed streaming experience.
          </p>
        </div>

        <!-- 3 Selection Choice Items -->
        <div class="cw-disclaimer-points">
          <!-- 1. Essential Playback (Always Active) -->
          <div class="cw-point-item">
            <div class="cw-point-header">
              <div class="cw-point-title-wrap">
                <div class="cw-point-icon necessary">
                  <ion-icon name="play-circle-outline"></ion-icon>
                </div>
                <h4>Essential Playback</h4>
              </div>
              <span class="cw-badge-always-active">Always Active</span>
            </div>
            <p class="cw-point-desc">
              Required to play videos smoothly, remember where you paused (Continue Watching), and keep your player volume.
            </p>
          </div>

          <!-- 2. Personal Preferences -->
          <div class="cw-point-item">
            <div class="cw-point-header">
              <div class="cw-point-title-wrap">
                <div class="cw-point-icon preferences">
                  <ion-icon name="color-palette-outline"></ion-icon>
                </div>
                <h4>Personal Preferences</h4>
              </div>
              <label class="cw-toggle-switch" aria-label="Toggle Preferences">
                <input type="checkbox" id="cwDiscTogglePreferences" checked />
                <span class="cw-toggle-slider"></span>
              </label>
            </div>
            <p class="cw-point-desc">
              Saves your chosen anime audio (Sub/Dub), saved watchlist, and favorite filters so you don't have to re-select them.
            </p>
          </div>

          <!-- 3. Performance & Speed -->
          <div class="cw-point-item">
            <div class="cw-point-header">
              <div class="cw-point-title-wrap">
                <div class="cw-point-icon analytics">
                  <ion-icon name="flash-outline"></ion-icon>
                </div>
                <h4>Performance &amp; Speed</h4>
              </div>
              <label class="cw-toggle-switch" aria-label="Toggle Performance & Speed">
                <input type="checkbox" id="cwDiscToggleAnalytics" checked />
                <span class="cw-toggle-slider"></span>
              </label>
            </div>
            <p class="cw-point-desc">
              Helps us detect broken streaming links, improve loading speeds, and ensure video servers stay responsive.
            </p>
          </div>
        </div>

        <!-- Agreement Statement -->
        <div class="cw-disclaimer-notice-box">
          You can change your choices anytime in the footer. By continuing, you agree to our
          <a href="terms.html" target="_blank">Terms of Service</a> and
          <a href="privacy.html" target="_blank">Privacy Policy</a>.
        </div>

        <!-- 3 Action Buttons -->
        <div class="cw-disclaimer-actions">
          <button type="button" class="cw-disclaimer-btn-accept" id="cwDiscAcceptAllBtn">
            <ion-icon name="checkmark-circle-outline"></ion-icon>
            Accept All
          </button>
          <button type="button" class="cw-disclaimer-btn-save" id="cwDiscSaveBtn">
            <ion-icon name="options-outline"></ion-icon>
            Save Choices
          </button>
          <button type="button" class="cw-disclaimer-btn-decline" id="cwDiscEssentialBtn">
            Essential Only
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    setupEvents(overlay);
  }

  function setupEvents(overlay) {
    const acceptAllBtn = document.getElementById('cwDiscAcceptAllBtn');
    const saveBtn = document.getElementById('cwDiscSaveBtn');
    const essentialBtn = document.getElementById('cwDiscEssentialBtn');

    // 1. Accept All
    if (acceptAllBtn) {
      acceptAllBtn.addEventListener('click', function () {
        saveConsent({ necessary: true, preferences: true, analytics: true });
        dismissModal(overlay);
        notifyUser('All cookies and preferences accepted');
      });
    }

    // 2. Save Choices
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        const prefInput = document.getElementById('cwDiscTogglePreferences');
        const anaInput = document.getElementById('cwDiscToggleAnalytics');
        const prefChecked = prefInput ? prefInput.checked : true;
        const anaChecked = anaInput ? anaInput.checked : true;

        saveConsent({
          necessary: true,
          preferences: prefChecked,
          analytics: anaChecked
        });
        dismissModal(overlay);
        notifyUser('Cookie preferences saved successfully');
      });
    }

    // 3. Essential Only
    if (essentialBtn) {
      essentialBtn.addEventListener('click', function () {
        saveConsent({ necessary: true, preferences: false, analytics: false });
        dismissModal(overlay);
        notifyUser('Essential cookies only enabled');
      });
    }

    // Keyboard ESC to close modal (if user already made a prior decision)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('show')) {
        dismissModal(overlay);
      }
    });
  }

  function showModal() {
    createModal();
    const overlay = document.getElementById('cwDisclaimerModal');
    if (!overlay) return;

    // Pre-populate toggles based on stored consent
    const current = getStoredConsent() || DEFAULT_CONSENT;
    const prefInput = document.getElementById('cwDiscTogglePreferences');
    const anaInput = document.getElementById('cwDiscToggleAnalytics');

    if (prefInput) prefInput.checked = current.preferences !== false;
    if (anaInput) anaInput.checked = current.analytics !== false;

    overlay.style.display = 'flex';
    overlay.classList.remove('closing');
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      overlay.classList.add('show');
    });
  }

  function dismissModal(overlay) {
    if (!overlay) return;
    overlay.classList.remove('show');
    overlay.classList.add('closing');
    document.body.style.overflow = '';
    setTimeout(() => {
      overlay.style.display = 'none';
      overlay.classList.remove('closing');
    }, 380);
  }

  function getCookieCardCopy() {
    const cookies = document.cookie || '';
    const isCkb = cookies.includes('googtrans=/en/ckb');
    const isAr = cookies.includes('googtrans=/en/ar');

    if (isCkb) {
      return {
        isLocalized: true,
        title: 'کوکی و تایبەتمەندێتی',
        text: 'کوکییەکان بەکاردەهێنین بۆ پاراستنی لیستی بینین، ڕێکخستنی پەخش و ئەزموونێکی خۆشتر.',
        privacy: 'سیاسەتی تایبەتمەندێتی',
        essential: 'کوکییە سەرەکییەکان',
        prefs: 'ڕێکخستنەکان (لیستی بینین و زمان)',
        analytics: 'ئامار و شیکاری',
        acceptAll: 'پەسەندکردنی هەمووان',
        save: 'پاشەکەوتکردن',
        essentialBtn: 'تەنها سەرەکی',
        customize: 'ڕێکخستن',
        toastAll: 'هەموو کوکییەکان پەسەندکران',
        toastSaved: 'ڕێکخستنی کوکییەکان پاشەکەوت کرا',
        toastEssential: 'تەنها کوکییە سەرەکییەکان چالاک کران'
      };
    }
    if (isAr) {
      return {
        isLocalized: true,
        title: 'ملفات الارتباط والخصوصية',
        text: 'نستخدم ملفات تعريف الارتباط لحفظ قائمتك وإعدادات التشغيل وتحسين تجربتك.',
        privacy: 'سياسة الخصوصية',
        essential: 'ملفات أساسية',
        prefs: 'التفضيلات (القائمة واللغة)',
        analytics: 'التحليلات',
        acceptAll: 'قبول الكل',
        save: 'حفظ',
        essentialBtn: 'الأساسية فقط',
        customize: 'تخصيص',
        toastAll: 'تم قبول جميع ملفات الارتباط',
        toastSaved: 'تم حفظ تفضيلات الخصوصية',
        toastEssential: 'تم تفعيل الملفات الأساسية فقط'
      };
    }
    return {
      isLocalized: false,
      title: 'Cookies & Privacy',
      text: 'We use cookies to keep your watchlist, playback settings, and site experience running smoothly.',
      privacy: 'Privacy Policy',
      essential: 'Essential Cookies',
      prefs: 'Preferences (Watchlist & Language)',
      analytics: 'Analytics',
      acceptAll: 'Accept All',
      save: 'Save',
      essentialBtn: 'Essential',
      customize: 'Customize',
      toastAll: 'All cookies accepted',
      toastSaved: 'Cookie preferences saved',
      toastEssential: 'Essential cookies only enabled'
    };
  }

  function showCornerBanner(startExpanded = false) {
    const existing = document.getElementById('cwCookieCornerBanner');
    if (existing) {
      if (startExpanded) existing.classList.add('is-expanded');
      return;
    }

    const current = getStoredConsent() || DEFAULT_CONSENT;
    const copy = getCookieCardCopy();
    const ntAttr = copy.isLocalized ? ' class="notranslate" translate="no"' : '';
    const banner = document.createElement('div');
    banner.id = 'cwCookieCornerBanner';
    banner.className = 'cw-cookie-corner-banner' + (startExpanded ? ' is-expanded' : '') + (copy.isLocalized ? ' notranslate' : '');
    if (copy.isLocalized) banner.setAttribute('translate', 'no');
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', copy.title);

    banner.innerHTML = `
      <div class="cw-ccb-top">
        <span class="cw-ccb-title">${copy.title}</span>
        <button type="button" class="cw-ccb-close" id="cwCcbClose" aria-label="Close">&times;</button>
      </div>
      <p class="cw-ccb-text">${copy.text} <a href="privacy.html" target="_blank" rel="noopener noreferrer" class="cw-ccb-privacy-link">${copy.privacy}</a></p>
      <div class="cw-ccb-toggles" id="cwCcbToggles">
        <label class="cw-ccb-toggle-row is-locked">
          <span${ntAttr}>${copy.essential}</span>
          <input type="checkbox" checked disabled>
        </label>
        <label class="cw-ccb-toggle-row">
          <span${ntAttr}>${copy.prefs}</span>
          <input type="checkbox" id="cwCcbPrefCheck" ${current.preferences !== false ? 'checked' : ''}>
        </label>
        <label class="cw-ccb-toggle-row">
          <span${ntAttr}>${copy.analytics}</span>
          <input type="checkbox" id="cwCcbAnaCheck" ${current.analytics !== false ? 'checked' : ''}>
        </label>
      </div>
      <div class="cw-ccb-actions">
        <button type="button" class="cw-ccb-btn cw-ccb-accept" id="cwCcbAccept">${copy.acceptAll}</button>
        <button type="button" class="cw-ccb-btn cw-ccb-save" id="cwCcbSave">${copy.save}</button>
        <button type="button" class="cw-ccb-btn cw-ccb-essential" id="cwCcbEssential">${copy.essentialBtn}</button>
        <button type="button" class="cw-ccb-link" id="cwCcbCustomize">${copy.customize}</button>
      </div>
    `;

    const closeBanner = () => {
      banner.classList.remove('is-visible');
      setTimeout(() => banner.remove(), 220);
    };

    banner.querySelector('#cwCcbAccept').addEventListener('click', () => {
      saveConsent({ necessary: true, preferences: true, analytics: true });
      notifyUser(copy.toastAll);
      closeBanner();
    });

    banner.querySelector('#cwCcbSave').addEventListener('click', () => {
      const pref = Boolean(banner.querySelector('#cwCcbPrefCheck')?.checked);
      const ana = Boolean(banner.querySelector('#cwCcbAnaCheck')?.checked);
      saveConsent({ necessary: true, preferences: pref, analytics: ana });
      notifyUser(copy.toastSaved);
      closeBanner();
    });

    banner.querySelector('#cwCcbEssential').addEventListener('click', () => {
      saveConsent({ necessary: true, preferences: false, analytics: false });
      notifyUser(copy.toastEssential);
      closeBanner();
    });

    banner.querySelector('#cwCcbClose').addEventListener('click', () => {
      if (!getStoredConsent()) {
        saveConsent({ necessary: true, preferences: true, analytics: true });
      }
      closeBanner();
    });

    banner.querySelector('#cwCcbCustomize').addEventListener('click', () => {
      banner.classList.add('is-expanded');
    });

    document.body.appendChild(banner);
    requestAnimationFrame(() => banner.classList.add('is-visible'));
  }

  function init() {
    // Apply stored consent (or show a compact non-blocking corner banner on first visit)
    const stored = getStoredConsent();
    if (stored) {
      applyConsent(stored);
    } else {
      applyConsent(DEFAULT_CONSENT);
      setTimeout(() => showCornerBanner(false), 900);
    }

    // Re-opening listeners for footer / settings buttons -> open compact corner card
    document.querySelectorAll('#openCookieSettingsBtn, #openDisclaimerModalBtn, [data-open-cookie-settings], [data-open-disclaimer-modal]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        showCornerBanner(true);
      });
    });
  }

  // Pre-flight enforcement
  const initial = getStoredConsent();
  if (initial) {
    applyConsent(initial);
  }

  // Public controls
  window.CineWatchCookies = {
    show: () => showCornerBanner(true),
    openPreferences: () => showCornerBanner(true),
    getPreferences: getStoredConsent,
    acceptAll: () => {
      saveConsent({ necessary: true, preferences: true, analytics: true });
      const b = document.getElementById('cwCookieCornerBanner');
      if (b) b.remove();
      notifyUser('All cookies accepted');
    },
    acceptEssential: () => {
      saveConsent({ necessary: true, preferences: false, analytics: false });
      const b = document.getElementById('cwCookieCornerBanner');
      if (b) b.remove();
      notifyUser('Essential cookies only enabled');
    },
    reset: () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      showCornerBanner(false);
    },
    resetPreferences: () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      showCornerBanner(false);
    }
  };

  window.CineWatchDisclaimer = window.CineWatchCookies;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
