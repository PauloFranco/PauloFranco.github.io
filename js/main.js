/* Paulo Franco: Minimal Vanilla JS Controller (Zero Dependencies) */
(function () {
  'use strict';

  var I18N = window.PORTFOLIO_I18N || {};
  var THEME_KEY = 'pf-theme';
  var LANG_KEY = 'pf-lang';
  var EMAIL = 'paulofranco@pm.me';

  var currentLang = 'en';
  var copyResetTimer = null;

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage errors in private browsing modes
    }
  }

  function detectBrowserLang() {
    var langs = (navigator.languages && navigator.languages.length)
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || ''];
    var primary = String(langs[0] || '').toLowerCase();
    return primary.indexOf('pt') === 0 ? 'pt' : 'en';
  }

  function getInitialLang() {
    var params = new URLSearchParams(window.location.search);
    var queryLang = (params.get('lang') || '').toLowerCase();
    if (queryLang === 'pt' || queryLang === 'pt-br') return 'pt';
    if (queryLang === 'en') return 'en';

    var stored = safeGetStorage(LANG_KEY);
    if (stored === 'pt' || stored === 'en') return stored;

    return detectBrowserLang();
  }

  function t(key) {
    var dict = I18N[currentLang] || I18N.en || {};
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
  }

  function updateExpandLabel() {
    var btn = document.getElementById('toggle-earlier-btn');
    var label = document.getElementById('toggle-earlier-label');
    if (!btn || !label) return;
    var isExpanded = btn.getAttribute('aria-expanded') === 'true';
    var key = isExpanded ? 'exp.hideEarlier' : 'exp.showEarlier';
    var text = t(key);
    if (text) label.textContent = text;
  }

  function applyLanguage(lang, persist) {
    if (lang !== 'en' && lang !== 'pt') lang = 'en';
    currentLang = lang;

    var dict = I18N[lang];
    if (!dict) return;

    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    document.documentElement.setAttribute('data-lang', lang);

    if (dict['meta.title']) {
      document.title = dict['meta.title'];
    }
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict['meta.description']) {
      metaDesc.setAttribute('content', dict['meta.description']);
    }

    var textNodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      var key = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    }

    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < ariaNodes.length; j++) {
      var ariaEl = ariaNodes[j];
      var ariaKey = ariaEl.getAttribute('data-i18n-aria');
      if (Object.prototype.hasOwnProperty.call(dict, ariaKey)) {
        ariaEl.setAttribute('aria-label', dict[ariaKey]);
      }
    }

    var titleNodes = document.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titleNodes.length; k++) {
      var titleEl = titleNodes[k];
      var titleKey = titleEl.getAttribute('data-i18n-title');
      if (Object.prototype.hasOwnProperty.call(dict, titleKey)) {
        titleEl.setAttribute('title', dict[titleKey]);
      }
    }

    var langButtons = document.querySelectorAll('.lang-btn[data-set-lang]');
    for (var m = 0; m < langButtons.length; m++) {
      var btn = langButtons[m];
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-lang') === lang ? 'true' : 'false');
    }

    updateExpandLabel();

    var copyBtnLabel = document.getElementById('copy-email-label');
    var copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn && copyBtnLabel && !copyBtn.classList.contains('is-copied')) {
      copyBtnLabel.textContent = t('connect.copy') || 'Copy';
    }

    if (persist) {
      safeSetStorage(LANG_KEY, lang);
    }
  }

  function applyTheme(theme, persist) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);

    var toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');
    }

    if (persist) {
      safeSetStorage(THEME_KEY, next);
    }
  }

  function copyEmailFallback(text) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(input);
    return ok;
  }

  function handleCopyEmail() {
    var btn = document.getElementById('copy-email-btn');
    var label = document.getElementById('copy-email-label');
    var live = document.getElementById('copy-live-region');
    if (!btn || !label) return;

    var onCopied = function () {
      btn.classList.add('is-copied');
      label.textContent = t('connect.copied') || 'Copied!';
      if (live) live.textContent = t('connect.copyAnnounce') || '';
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(function () {
        btn.classList.remove('is-copied');
        label.textContent = t('connect.copy') || 'Copy';
        if (live) live.textContent = '';
      }, 2000);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(EMAIL).then(onCopied, function () {
        if (copyEmailFallback(EMAIL)) onCopied();
      });
    } else if (copyEmailFallback(EMAIL)) {
      onCopied();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Language setup
    applyLanguage(getInitialLang(), false);

    var langButtons = document.querySelectorAll('.lang-btn[data-set-lang]');
    for (var i = 0; i < langButtons.length; i++) {
      langButtons[i].addEventListener('click', function () {
        var nextLang = this.getAttribute('data-set-lang');
        applyLanguage(nextLang, true);
      });
    }

    // 2. Theme setup
    var initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(initialTheme, false);

    var themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        var active = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(active === 'dark' ? 'light' : 'dark', true);
      });
    }

    // 3. Earlier roles expand/collapse
    var expandBtn = document.getElementById('toggle-earlier-btn');
    var earlierPanel = document.getElementById('earlier-roles');
    if (expandBtn && earlierPanel) {
      expandBtn.addEventListener('click', function () {
        var expanded = expandBtn.getAttribute('aria-expanded') === 'true';
        var nextExpanded = !expanded;
        expandBtn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
        earlierPanel.hidden = !nextExpanded;
        updateExpandLabel();
      });
    }

    // 4. Copy email
    var copyBtn = document.getElementById('copy-email-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', handleCopyEmail);
    }

    // 5. WowRust screenshot lightbox
    var previewBtn = document.getElementById('wowrust-preview-btn');
    var lightbox = document.getElementById('wowrust-lightbox');
    var closeBtn = document.getElementById('lightbox-close');
    if (previewBtn && lightbox && typeof lightbox.showModal === 'function') {
      previewBtn.addEventListener('click', function () {
        lightbox.showModal();
      });
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          lightbox.close();
        });
      }
      lightbox.addEventListener('click', function (event) {
        if (event.target === lightbox) {
          lightbox.close();
        }
      });
    }

    // 6. Apostilando screenshot lightboxes (Web + Mobile)
    function setupLightbox(btnId, lightboxId, closeBtnClass) {
      var btn = document.getElementById(btnId);
      var dialog = document.getElementById(lightboxId);
      var close = dialog ? dialog.querySelector('.' + closeBtnClass) : null;
      if (btn && dialog && typeof dialog.showModal === 'function') {
        btn.addEventListener('click', function () {
          dialog.showModal();
        });
        if (close) {
          close.addEventListener('click', function () {
            dialog.close();
          });
        }
        dialog.addEventListener('click', function (event) {
          if (event.target === dialog) {
            dialog.close();
          }
        });
      }
    }

    setupLightbox('apostilando-web-btn', 'apostilando-web-lightbox', 'apostilando-web-lightbox-close');
    setupLightbox('apostilando-mobile-btn', 'apostilando-mobile-lightbox', 'apostilando-mobile-lightbox-close');
  });
})();
