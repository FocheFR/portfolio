'use strict';

(function () {
  var STORAGE_KEY = 'vp-theme';
  var THEME_COLOR_LIGHT = '#F7F6F2';
  var THEME_COLOR_DARK = '#101318';

  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var themeLabel = themeToggle ? themeToggle.querySelector('.theme-toggle-label') : null;
  var metaThemeColor = document.getElementById('meta-theme-color');

  function getSavedTheme() {
    try {
      var val = localStorage.getItem(STORAGE_KEY);
      return val === 'dark' || val === 'light' ? val : null;
    } catch (e) {
      return null;
    }
  }

  function getSystemTheme() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function applyTheme(theme, persist) {
    var isDark = theme === 'dark';

    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    root.style.colorScheme = isDark ? 'dark' : 'light';

    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? THEME_COLOR_DARK : THEME_COLOR_LIGHT);
    }

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Activer le thème clair' : 'Activer le thème sombre'
      );
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Clair' : 'Sombre';
    }

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
      } catch (e) {
        /* Stockage local désactivé : aucune action requise */
      }
    }
  }

  /* Synchronise l'état initial : choix manuel enregistré, sinon préférence système */
  var savedChoice = getSavedTheme();
  var initialTheme =
    savedChoice || (root.getAttribute('data-theme') === 'dark' ? 'dark' : getSystemTheme());
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  }

  /* Suit dynamiquement le changement de thème OS tant qu'aucun choix manuel n'est forcé */
  try {
    var darkMediaQuery = window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
    var handleSystemThemeChange = function (event) {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (darkMediaQuery) {
      if (typeof darkMediaQuery.addEventListener === 'function') {
        darkMediaQuery.addEventListener('change', handleSystemThemeChange);
      } else if (typeof darkMediaQuery.addListener === 'function') {
        darkMediaQuery.addListener(handleSystemThemeChange);
      }
    }
  } catch (e) {
    /* matchMedia non supporté */
  }

  /* Menu mobile */
  var menuToggle = document.getElementById('menu-toggle');
  var siteNav = document.getElementById('site-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
    );
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      setMenuOpen(!siteNav.classList.contains('is-open'));
    });

    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* Copie rapide de l'adresse email professionnelle */
  var copyBtn = document.getElementById('copy-email');
  var copyFeedback = document.getElementById('copy-feedback');
  var feedbackTimer = null;

  function showCopyFeedback(message) {
    if (!copyFeedback) return;
    copyFeedback.textContent = message;
    if (feedbackTimer) window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(function () {
      copyFeedback.textContent = '';
    }, 2600);
  }

  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      if (!email) return;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () {
            showCopyFeedback('Adresse copiée.');
          },
          function () {
            showCopyFeedback(fallbackCopy(email) ? 'Adresse copiée.' : email);
          }
        );
      } else {
        showCopyFeedback(fallbackCopy(email) ? 'Adresse copiée.' : email);
      }
    });
  }

  /* Repère visuel discret et fiable de la section active dans la navigation */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  function setActiveNav(activeId) {
    navLinks.forEach(function (link) {
      var isMatch = Boolean(activeId) && link.getAttribute('href') === activeId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSection() {
    if (sections.length === 0) return;

    var scrollY = window.scrollY || window.pageYOffset;
    var firstTop = sections[0].getBoundingClientRect().top + scrollY;

    /* Aucun lien actif tant que l'utilisateur est sur le Hero */
    if (scrollY < firstTop - 160) {
      setActiveNav(null);
      return;
    }

    /* En bas de page, activer la dernière section (Contact) */
    var nearBottom =
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
    if (nearBottom) {
      setActiveNav('#' + sections[sections.length - 1].id);
      return;
    }

    var threshold = scrollY + 140;
    var currentId = null;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + scrollY;
      if (top <= threshold) {
        currentId = '#' + sections[i].id;
      }
    }
    setActiveNav(currentId);
  }

  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      updateActiveSection();
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateActiveSection();
})();
