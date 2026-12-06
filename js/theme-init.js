/* Runs synchronously in <head> before paint to prevent theme flash (FOUC). */
(function () {
  var STORAGE_KEY = 'rkm-theme';
  var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var fallback = systemDark ? 'dark' : 'light';
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    document.documentElement.setAttribute(
      'data-theme',
      saved === 'dark' || saved === 'light' ? saved : fallback
    );
  } catch (e) {
    document.documentElement.setAttribute('data-theme', fallback);
  }
})();
