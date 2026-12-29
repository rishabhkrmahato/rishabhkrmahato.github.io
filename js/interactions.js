// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
/* Copy-to-clipboard, graceful portrait detection, reveal animations & Atlas Plate */
window.RKM = window.RKM || {};

window.RKM.initInteractions = function () {
  /* 1. Default-visible portrait with clean fallback if missing or broken */
  var portraitCard = document.getElementById('portrait-card');
  var portraitImg = document.getElementById('portrait-img');

  if (portraitCard && portraitImg) {
    function hideBrokenPhoto() {
      portraitCard.classList.add('no-photo');
    }
    portraitImg.addEventListener('error', hideBrokenPhoto);
    if (portraitImg.complete && portraitImg.naturalWidth === 0) {
      hideBrokenPhoto();
    }
  }

  /* 2. Copy Direct Email button */
  var copyBtn = document.getElementById('copy-email-btn');
  var copyStatus = document.getElementById('copy-status');
  if (copyBtn) {
    var defaultHTML = copyBtn.innerHTML;
    var timer = null;

    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-copy') || 'mahato.rishabhkr60@gmail.com';

      function markCopied() {
        copyBtn.classList.add('is-copied');
        copyBtn.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied';
        if (copyStatus) {
          copyStatus.textContent = 'Email copied to clipboard';
        }
        clearTimeout(timer);
        timer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyBtn.innerHTML = defaultHTML;
          if (copyStatus) {
            copyStatus.textContent = '';
          }
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var input = document.createElement('textarea');
        input.value = email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.top = '0';
        input.style.left = '0';
        input.style.fontSize = '16px';
        input.style.opacity = '0';
        document.body.appendChild(input);
        try {
          input.focus({ preventScroll: true });
        } catch (err) {
          input.focus();
        }
        input.select();
        input.setSelectionRange(0, input.value.length);
        try {
          if (document.execCommand('copy') === true) {
            markCopied();
          }
        } catch (err) {
          /* Ignore if clipboard blocked */
        }
        document.body.removeChild(input);
      }
    });
  }

  /* 3. Subtle Scroll Reveal */
  var revealEls = document.querySelectorAll('.reveal');
  var revealObs = null;
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      revealObs = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px -10px 0px' }
      );
      revealEls.forEach(function (el) {
        revealObs.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
  }

  /* 4. Inline Life Journey Atlas Plate */
  var atlasSection = document.getElementById('atlas');
  var atlasPlate = atlasSection ? atlasSection.querySelector('.atlas-plate') : null;
  var plateObs = null;

  function initAtlasPlate() {
    if (!atlasSection) return;

    var atlasGrid = atlasSection.querySelector('.atlas-grid');
    var atlasStops = Array.prototype.slice.call(atlasSection.querySelectorAll('.atlas-stop'));

    if (atlasPlate) {
      if ('IntersectionObserver' in window) {
        plateObs = new IntersectionObserver(
          function (entries, obs) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                atlasPlate.classList.add('is-drawn');
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.25 }
        );
        plateObs.observe(atlasPlate);
      } else {
        atlasPlate.classList.add('is-drawn');
      }
    }

    if (!atlasGrid || !atlasStops.length) return;

    var lockedStop = null;

    function setActiveStop(stopId) {
      if (stopId) {
        atlasGrid.setAttribute('data-active-stop', stopId);
      } else {
        atlasGrid.removeAttribute('data-active-stop');
      }
    }

    function syncPressed(activeId) {
      atlasStops.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-stop') === activeId ? 'true' : 'false');
      });
    }

    function clearLock() {
      lockedStop = null;
      syncPressed(null);
      setActiveStop(null);
    }

    atlasStops.forEach(function (stopEl) {
      var stopId = stopEl.getAttribute('data-stop');
      if (!stopId) return;

      stopEl.addEventListener('mouseenter', function () {
        if (!lockedStop) {
          setActiveStop(stopId);
        }
      });

      stopEl.addEventListener('mouseleave', function () {
        if (!lockedStop) {
          setActiveStop(null);
        }
      });

      stopEl.addEventListener('focus', function () {
        if (!lockedStop) {
          setActiveStop(stopId);
        }
      });

      stopEl.addEventListener('blur', function () {
        if (!lockedStop) {
          setActiveStop(null);
        }
      });

      stopEl.addEventListener('click', function () {
        if (lockedStop === stopId) {
          clearLock();
        } else {
          lockedStop = stopId;
          syncPressed(stopId);
          setActiveStop(stopId);
        }
      });
    });

    document.addEventListener('pointerdown', function (e) {
      if (lockedStop && !atlasGrid.contains(e.target)) {
        clearLock();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lockedStop) {
        clearLock();
      }
    });
  }

  initAtlasPlate();

  /* 4b. Smooth-scroll & deep-link reveal fallback */
  var pendingReveals = Array.prototype.slice.call(revealEls);
  var scrollSweepTimer = 0;
  var clickSweepTimers = [];

  function hasPendingReveals() {
    return (
      pendingReveals.length > 0 ||
      Boolean(atlasPlate && !atlasPlate.classList.contains('is-drawn'))
    );
  }

  function clearSweepTimers() {
    clearTimeout(scrollSweepTimer);
    scrollSweepTimer = 0;
    while (clickSweepTimers.length) {
      clearTimeout(clickSweepTimers.pop());
    }
  }

  function revealInOrAboveViewport() {
    var cut = window.innerHeight - 10;
    pendingReveals = pendingReveals.filter(function (el) {
      if (el.classList.contains('is-visible')) return false;
      if (el.getBoundingClientRect().top <= cut) {
        el.classList.add('is-visible');
        if (revealObs) revealObs.unobserve(el);
        return false;
      }
      return true;
    });

    if (
      atlasPlate &&
      !atlasPlate.classList.contains('is-drawn') &&
      atlasPlate.getBoundingClientRect().top <= window.innerHeight * 0.9
    ) {
      atlasPlate.classList.add('is-drawn');
      if (plateObs) plateObs.unobserve(atlasPlate);
    }

    if (!hasPendingReveals()) {
      clearSweepTimers();
      window.removeEventListener('scroll', scheduleSweep);
      window.removeEventListener('hashchange', revealInOrAboveViewport);
      window.removeEventListener('load', revealInOrAboveViewport);
      document.removeEventListener('click', handleHashClick);
      if ('onscrollend' in window) {
        window.removeEventListener('scrollend', revealInOrAboveViewport);
      }
    }
  }

  function scheduleSweep() {
    clearTimeout(scrollSweepTimer);
    scrollSweepTimer = setTimeout(revealInOrAboveViewport, 140);
  }

  function handleHashClick(e) {
    if (!e.target || !e.target.closest) return;
    if (!e.target.closest('a[href^="#"]')) return;
    while (clickSweepTimers.length) {
      clearTimeout(clickSweepTimers.pop());
    }
    clickSweepTimers.push(setTimeout(revealInOrAboveViewport, 150));
    clickSweepTimers.push(setTimeout(revealInOrAboveViewport, 550));
  }

  if (hasPendingReveals()) {
    revealInOrAboveViewport();
  }
  if (hasPendingReveals()) {
    window.addEventListener('scroll', scheduleSweep, { passive: true });
    window.addEventListener('hashchange', revealInOrAboveViewport);
    window.addEventListener('load', revealInOrAboveViewport);
    document.addEventListener('click', handleHashClick);
    if ('onscrollend' in window) {
      window.addEventListener('scrollend', revealInOrAboveViewport, { passive: true });
    }
  }

  /* 5. Layered 3D portrait plate parallax (fine pointer + motion-enabled only) */
  function initPortraitParallax() {
    if (!window.matchMedia) return;
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reducedMotion) return;

    var plate = document.querySelector('.portrait-plate');
    var frame = plate ? plate.querySelector('.portrait-frame') : null;
    if (!plate || !frame) return;

    var rafId = 0;
    var lastX = 0;
    var lastY = 0;
    var MAX_TILT = 2.8;
    var MAX_SHIFT = 4;

    function clamp(val, min, max) {
      return Math.min(max, Math.max(min, val));
    }

    function applyTilt() {
      rafId = 0;
      if (document.documentElement.classList.contains('vt-running')) return;
      var rect = plate.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      var nx = clamp(((lastX - rect.left) / rect.width) * 2 - 1, -1, 1);
      var ny = clamp(((lastY - rect.top) / rect.height) * 2 - 1, -1, 1);

      var tiltX = (-ny * MAX_TILT).toFixed(2) + 'deg';
      var tiltY = (nx * MAX_TILT).toFixed(2) + 'deg';
      var shiftX = (-nx * MAX_SHIFT).toFixed(2) + 'px';
      var shiftY = (-ny * MAX_SHIFT).toFixed(2) + 'px';

      frame.classList.add('is-tilting');
      frame.style.setProperty('--tilt-x', tiltX);
      frame.style.setProperty('--tilt-y', tiltY);
      frame.style.setProperty('--shift-x', shiftX);
      frame.style.setProperty('--shift-y', shiftY);
    }

    function resetTilt() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      frame.classList.remove('is-tilting');
      frame.style.setProperty('--tilt-x', '0deg');
      frame.style.setProperty('--tilt-y', '0deg');
      frame.style.setProperty('--shift-x', '0px');
      frame.style.setProperty('--shift-y', '0px');
    }

    plate.addEventListener('pointermove', function (e) {
      if (document.documentElement.classList.contains('vt-running')) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTilt);
      }
    });

    plate.addEventListener('pointerleave', resetTilt);
    plate.addEventListener('pointercancel', resetTilt);
  }

  initPortraitParallax();

  /* 6. Lazy-loaded PDUGMC Institution Card */
  function initCollegeCard() {
    var trigger = document.getElementById('college-card-trigger');
    var card = document.getElementById('college-card');
    var backdrop = document.getElementById('college-backdrop');
    var closeBtn = document.getElementById('college-card-close');
    var iframe = card ? card.querySelector('.college-map-iframe') : null;
    if (!trigger || !card) return;

    var isOpen = false;
    var isPinned = false;
    var iframeLoaded = false;
    var openTimer = 0;
    var closeTimer = 0;
    var hideTimer = 0;

    function isDesktopHoverMode() {
      return Boolean(
        window.matchMedia &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        window.innerWidth > 640
      );
    }

    function prefersReducedMotion() {
      return Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }

    function ensureIframeLoaded() {
      if (navigator.onLine === false) return;
      if (!iframeLoaded && iframe && iframe.dataset && iframe.dataset.src) {
        iframe.src = iframe.dataset.src;
        iframeLoaded = true;
      }
    }

    function positionCard() {
      if (!isDesktopHoverMode()) {
        card.style.left = '';
        card.style.top = '';
        return;
      }
      var tr = trigger.getBoundingClientRect();
      var margin = 12;
      var gap = 8;
      var cw = card.offsetWidth || Math.min(360, window.innerWidth - margin * 2);
      var ch = card.offsetHeight || 300;
      var left = Math.min(
        Math.max(margin, tr.left),
        Math.max(margin, window.innerWidth - cw - margin)
      );
      var top = tr.bottom + gap;
      if (top + ch > window.innerHeight - margin && tr.top - gap - ch >= margin) {
        top = tr.top - ch - gap;
      } else if (top + ch > window.innerHeight - margin && tr.top > window.innerHeight - tr.bottom) {
        top = tr.top - ch - gap;
      }
      top = Math.min(Math.max(margin, top), Math.max(margin, window.innerHeight - ch - margin));
      card.style.left = Math.round(left) + 'px';
      card.style.top = Math.round(top) + 'px';
    }

    function openCard(pin) {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      clearTimeout(hideTimer);

      var desktop = isDesktopHoverMode();
      var wasOpen = isOpen;
      isPinned = desktop ? Boolean(pin) : true;
      trigger.setAttribute('aria-expanded', 'true');
      card.classList.toggle('is-modal', !desktop);

      if (!desktop) {
        card.setAttribute('aria-modal', 'true');
        card.style.left = '';
        card.style.top = '';
        if (backdrop) backdrop.hidden = false;
      } else {
        card.removeAttribute('aria-modal');
        if (backdrop) {
          backdrop.classList.remove('is-open');
          backdrop.hidden = true;
        }
      }

      card.hidden = false;
      if (desktop) positionCard();

      if (!isOpen) {
        isOpen = true;
        void card.offsetWidth;
        card.classList.add('is-open');
        if (!desktop && backdrop) backdrop.classList.add('is-open');
      }

      if (!wasOpen && pin && closeBtn) {
        try {
          closeBtn.focus({ preventScroll: true });
        } catch (err) {
          closeBtn.focus();
        }
      }

      if (!iframeLoaded) {
        window.requestAnimationFrame(function () {
          if (isOpen) ensureIframeLoaded();
        });
      }
    }

    function closeCard(restoreFocus) {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      clearTimeout(hideTimer);
      if (!isOpen && card.hidden) return;

      isOpen = false;
      isPinned = false;
      trigger.setAttribute('aria-expanded', 'false');
      card.removeAttribute('aria-modal');
      card.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');

      if (prefersReducedMotion()) {
        card.hidden = true;
        if (backdrop) backdrop.hidden = true;
      } else {
        hideTimer = setTimeout(function () {
          if (!isOpen) {
            card.hidden = true;
            if (backdrop) backdrop.hidden = true;
          }
        }, 190);
      }

      if (restoreFocus) trigger.focus();
    }

    trigger.addEventListener('click', function () {
      if (isOpen && isPinned) {
        closeCard(false);
      } else if (isOpen && isDesktopHoverMode()) {
        clearTimeout(closeTimer);
        isPinned = true;
      } else {
        openCard(true);
      }
    });

    trigger.addEventListener('mouseenter', function () {
      if (!isDesktopHoverMode()) return;
      clearTimeout(closeTimer);
      if (isOpen) return;
      clearTimeout(openTimer);
      openTimer = setTimeout(function () {
        openCard(false);
      }, 160);
    });

    trigger.addEventListener('mouseleave', function () {
      if (!isDesktopHoverMode()) return;
      clearTimeout(openTimer);
      if (!isOpen || isPinned) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        if (!isPinned) closeCard(false);
      }, 220);
    });

    card.addEventListener('mouseenter', function () {
      if (!isDesktopHoverMode()) return;
      clearTimeout(closeTimer);
    });

    card.addEventListener('mouseleave', function () {
      if (!isDesktopHoverMode()) return;
      if (!isOpen || isPinned) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        if (!isPinned) closeCard(false);
      }, 220);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        closeCard(true);
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', function () {
        closeCard(false);
      });
    }

    document.addEventListener('pointerdown', function (e) {
      if (isOpen && !card.contains(e.target) && !trigger.contains(e.target)) {
        closeCard(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        closeCard(true);
      }
    });

    window.addEventListener(
      'scroll',
      function () {
        if (!isOpen) return;
        if (!isPinned) {
          closeCard(false);
        } else if (isDesktopHoverMode()) {
          var tr = trigger.getBoundingClientRect();
          var header = document.getElementById('site-header');
          var minTop = header ? header.offsetHeight : 74;
          if (tr.bottom < minTop || tr.top > window.innerHeight) {
            closeCard(false);
          } else {
            positionCard();
          }
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'resize',
      function () {
        if (!isOpen) return;
        var desktop = isDesktopHoverMode();
        card.classList.toggle('is-modal', !desktop);
        if (desktop) {
          if (backdrop) {
            backdrop.classList.remove('is-open');
            backdrop.hidden = true;
          }
          card.removeAttribute('aria-modal');
          positionCard();
        } else {
          card.style.left = '';
          card.style.top = '';
          card.setAttribute('aria-modal', 'true');
          if (backdrop) {
            backdrop.hidden = false;
            backdrop.classList.add('is-open');
          }
        }
      },
      { passive: true }
    );
  }

  initCollegeCard();
};
