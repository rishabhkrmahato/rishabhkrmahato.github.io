/* Application entry point — initializes modular site scripts cleanly */
document.addEventListener('DOMContentLoaded', function () {
  if (window.RKM) {
    if (typeof window.RKM.initTheme === 'function') window.RKM.initTheme();
    if (typeof window.RKM.initNav === 'function') window.RKM.initNav();
    if (typeof window.RKM.initInteractions === 'function') window.RKM.initInteractions();
  }
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
