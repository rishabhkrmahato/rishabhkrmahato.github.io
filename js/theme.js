// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
/* Light / Dark theme toggle controller, radial View Transition, OS match & theme-color sync */
window.RKM = window.RKM || {};

(function () {
  var vtToken = 0;

  window.RKM.initTheme = function () {
    var STORAGE_KEY = 'rkm-theme';
    var root = document.documentElement;
    var toggleBtn = document.getElementById('theme-toggle');
    var metaTheme = document.querySelector('meta[name="theme-color"]');

    function getSystemTheme() {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }

    function getStoredTheme() {
      try {
        var saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'dark' || saved === 'light' ? saved : null;
      } catch (e) {
        return null;
      }
    }

    function syncMetaAndButton(theme) {
      if (metaTheme) {
        metaTheme.setAttribute('content', theme === 'dark' ? '#070708' : '#FFFFFF');
      }
      if (toggleBtn) {
        var nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
        toggleBtn.setAttribute('aria-label', nextLabel);
        toggleBtn.setAttribute('title', nextLabel);
        toggleBtn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
      }
    }

    function applyTheme(theme, persist) {
      root.setAttribute('data-theme', theme);
      syncMetaAndButton(theme);
      if (persist) {
        try {
          if (theme === getSystemTheme()) {
            localStorage.removeItem(STORAGE_KEY);
          } else {
            localStorage.setItem(STORAGE_KEY, theme);
          }
        } catch (e) {
          /* Storage unavailable (private mode); safely ignored */
        }
      }
    }

    function toggleThemeWithTransition(e) {
      var active = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = active === 'dark' ? 'light' : 'dark';
      var reduced = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );

      if (reduced || typeof document.startViewTransition !== 'function') {
        vtToken += 1;
        root.classList.remove('vt-running');
        applyTheme(next, true);
        return;
      }

      var token = ++vtToken;
      var coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      var vw = Math.max(window.innerWidth, root.clientWidth || 0);
      var baseVh = Math.max(window.innerHeight, root.clientHeight || 0);
      var vh = baseVh + (coarse ? 180 : 0);
      var x;
      var y;

      if (e && (e.clientX || e.clientY)) {
        x = e.clientX;
        y = e.clientY;
      } else if (toggleBtn) {
        var rect = toggleBtn.getBoundingClientRect();
        if (rect.width || rect.height) {
          x = rect.left + rect.width / 2;
          y = rect.top + rect.height / 2;
        } else {
          x = vw / 2;
          y = baseVh / 2;
        }
      } else {
        x = vw / 2;
        y = baseVh / 2;
      }

      var endRadius = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y))) + 16;
      var isStandalone = Boolean(
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
      );
      var applied = false;

      function commit() {
        applied = true;
        applyTheme(next, true);
      }

      root.classList.add('vt-running');

      var vt;
      try {
        vt = document.startViewTransition(commit);
      } catch (err) {
        if (vtToken === token) {
          root.classList.remove('vt-running');
        }
        if (!applied) {
          applyTheme(next, true);
        }
        return;
      }

      if (vt && vt.ready && typeof vt.ready.then === 'function') {
        vt.ready
          .then(function () {
            if (vtToken !== token) return;
            try {
              if (isStandalone) {
                root.animate(
                  { opacity: [0, 1] },
                  {
                    duration: 200,
                    easing: 'ease-out',
                    pseudoElement: '::view-transition-new(root)'
                  }
                );
              } else {
                root.animate(
                  {
                    clipPath: [
                      'circle(0px at ' + x + 'px ' + y + 'px)',
                      'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
                    ]
                  },
                  {
                    duration: 380,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    pseudoElement: '::view-transition-new(root)'
                  }
                );
              }
            } catch (animErr) {
              /* Ignore animation error; theme update already committed */
            }
          })
          .catch(function () {
            /* Swallow aborted/skipped transition ready rejections cleanly */
          });
      }

      if (vt && vt.finished && typeof vt.finished.finally === 'function') {
        vt.finished
          .finally(function () {
            if (vtToken === token) {
              root.classList.remove('vt-running');
            }
          })
          .catch(function () {
            /* Swallow aborted/skipped transition finished rejections cleanly */
          });
      } else if (vt && vt.finished && typeof vt.finished.then === 'function') {
        vt.finished.then(
          function () {
            if (vtToken === token) root.classList.remove('vt-running');
          },
          function () {
            if (vtToken === token) root.classList.remove('vt-running');
          }
        );
      } else if (vtToken === token) {
        root.classList.remove('vt-running');
      }
    }

    var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    syncMetaAndButton(current);

    if (window.matchMedia) {
      var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      function handleSystemChange(e) {
        if (!getStoredTheme()) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      }
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleSystemChange);
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(handleSystemChange);
      }
    }

    window.addEventListener('storage', function (e) {
      if (e.key !== STORAGE_KEY) return;
      vtToken += 1;
      root.classList.remove('vt-running');
      var synced = e.newValue === 'dark' || e.newValue === 'light'
        ? e.newValue
        : getSystemTheme();
      applyTheme(synced, false);
    });

    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      vtToken += 1;
      root.classList.remove('vt-running');
      applyTheme(getStoredTheme() || getSystemTheme(), false);
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggleThemeWithTransition);
    }
  };
})();
