// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
/* Runs synchronously in <head> before paint to prevent theme flash (FOUC). */
(function () {
  var STORAGE_KEY = 'rkm-theme';
  var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var fallback = systemDark ? 'dark' : 'light';
  var resolved = fallback;
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      resolved = saved;
    }
  } catch (e) {
    /* Storage unavailable; use system fallback */
  }
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.classList.add('js-reveal');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved === 'dark' ? '#070708' : '#FFFFFF');
  }
})();
