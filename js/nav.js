/* Sticky header elevation, mobile drawer toggle, and section scroll-spy */
window.RKM = window.RKM || {};

window.RKM.initNav = function () {
  var header = document.getElementById('site-header');
  var menuBtn = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  /* 1. Sticky header border/shadow on scroll */
  function handleScrollHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  handleScrollHeader();
  window.addEventListener('scroll', handleScrollHeader, { passive: true });

  /* 2. Mobile drawer toggle */
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        mobileNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 3. Scroll-spy active nav indicator */
  if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function (link) {
          var matches = link.getAttribute('href') === '#' + id;
          link.classList.toggle('is-active', matches);
        });
      });
    },
    { rootMargin: '-32% 0px -58% 0px', threshold: 0 }
  );

  sections.forEach(function (sec) {
    observer.observe(sec);
  });
};
