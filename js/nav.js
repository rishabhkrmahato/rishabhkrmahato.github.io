// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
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

  /* 1b. 1.5px reading-progress thread */
  var scrollProgress = document.getElementById('scroll-progress');
  if (scrollProgress) {
    var progressRaf = 0;

    function updateScrollProgress() {
      progressRaf = 0;
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      scrollProgress.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    function scheduleScrollProgress() {
      if (progressRaf) return;
      progressRaf = window.requestAnimationFrame(updateScrollProgress);
    }

    updateScrollProgress();
    window.addEventListener('scroll', scheduleScrollProgress, { passive: true });
    window.addEventListener('resize', scheduleScrollProgress, { passive: true });
  }

  /* 2. Mobile drawer toggle */
  if (menuBtn && mobileNav) {
    function closeMobileNav(restoreFocus) {
      if (!mobileNav.classList.contains('is-open')) return;
      mobileNav.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) {
        menuBtn.focus();
      }
    }

    menuBtn.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        closeMobileNav(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMobileNav(mobileNav.contains(document.activeElement));
      }
    });

    document.addEventListener('pointerdown', function (e) {
      if (
        mobileNav.classList.contains('is-open') &&
        !mobileNav.contains(e.target) &&
        !menuBtn.contains(e.target)
      ) {
        closeMobileNav(false);
      }
    });

    window.addEventListener(
      'resize',
      function () {
        if (window.innerWidth > 820) {
          closeMobileNav(false);
        }
      },
      { passive: true }
    );
  }

  /* 3. Scroll-spy active nav indicator */
  if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

  var lastSectionId = sections[sections.length - 1].getAttribute('id');
  var wasAtBottom = false;

  function setActiveSection(id) {
    navLinks.forEach(function (link) {
      var matches = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', matches);
    });
  }

  function isAtBottom() {
    return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
  }

  function syncActiveByViewport() {
    var probeY = window.innerHeight * 0.38;
    var activeId = sections[0].getAttribute('id');
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].getBoundingClientRect();
      if (rect.top <= probeY) {
        activeId = sections[i].getAttribute('id');
      }
    }
    setActiveSection(activeId);
  }

  var observer = new IntersectionObserver(
    function (entries) {
      if (isAtBottom()) {
        setActiveSection(lastSectionId);
        return;
      }
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        setActiveSection(entry.target.getAttribute('id'));
      });
    },
    { rootMargin: '-32% 0px -58% 0px', threshold: 0 }
  );

  sections.forEach(function (sec) {
    observer.observe(sec);
  });

  function handleBottomScrollSpy() {
    var atBottom = isAtBottom();
    if (atBottom) {
      wasAtBottom = true;
      setActiveSection(lastSectionId);
    } else if (wasAtBottom) {
      wasAtBottom = false;
      syncActiveByViewport();
    }
  }

  window.addEventListener('scroll', handleBottomScrollSpy, { passive: true });
  handleBottomScrollSpy();

  /* 4. Mobile Back-to-Top floating button (upward-scroll reveal, 1.2s idle fade) */
  var backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    var backToTopTimer = 0;
    var lastScrollY = Math.max(0, window.scrollY);
    var upDelta = 0;

    function showBackToTop() {
      backToTopBtn.classList.add('is-visible');
      backToTopBtn.setAttribute('aria-hidden', 'false');
      backToTopBtn.setAttribute('tabindex', '0');
    }

    function hideBackToTop() {
      clearTimeout(backToTopTimer);
      backToTopTimer = 0;
      upDelta = 0;
      backToTopBtn.classList.remove('is-visible');
      backToTopBtn.setAttribute('aria-hidden', 'true');
      backToTopBtn.setAttribute('tabindex', '-1');
    }

    function scheduleBackToTopHide() {
      clearTimeout(backToTopTimer);
      backToTopTimer = setTimeout(hideBackToTop, 1200);
    }

    function handleBackToTopScroll() {
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var y = Math.min(maxScroll, Math.max(0, window.scrollY));
      var delta = y - lastScrollY;
      lastScrollY = y;

      if (y <= 300) {
        hideBackToTop();
        return;
      }

      if (delta > 0) {
        hideBackToTop();
      } else if (delta < 0) {
        upDelta += -delta;
        if (upDelta >= 10 || backToTopBtn.classList.contains('is-visible')) {
          showBackToTop();
          scheduleBackToTopHide();
        }
      }
    }

    hideBackToTop();
    window.addEventListener('scroll', handleBackToTopScroll, { passive: true });
    backToTopBtn.addEventListener('mouseenter', function () {
      clearTimeout(backToTopTimer);
    });
    backToTopBtn.addEventListener('focusin', function () {
      clearTimeout(backToTopTimer);
    });
    backToTopBtn.addEventListener('mouseleave', function () {
      if (window.scrollY > 300 && backToTopBtn.classList.contains('is-visible')) {
        scheduleBackToTopHide();
      }
    });
    backToTopBtn.addEventListener('focusout', function () {
      if (window.scrollY > 300 && backToTopBtn.classList.contains('is-visible')) {
        scheduleBackToTopHide();
      }
    });
    backToTopBtn.addEventListener('click', function () {
      var reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    });
  }
};
