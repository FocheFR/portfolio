'use strict';

(function () {
  var STORAGE_KEY = 'vp-theme';
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var themeLabel = themeToggle ? themeToggle.querySelector('.theme-toggle-label') : null;

  function applyTheme(theme, persist) {
    var isDark = theme === 'dark';

    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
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

  /* Synchronise l'état initial du bouton (thème clair par défaut) */
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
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
