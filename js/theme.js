// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
/* Light / Dark theme toggle controller, OS match & dynamic mobile theme-color sync */
window.RKM = window.RKM || {};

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
      metaTheme.setAttribute('content', theme === 'dark' ? '#06080B' : '#F6F2EA');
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

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var active = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(active === 'dark' ? 'light' : 'dark', true);
    });
  }
};
