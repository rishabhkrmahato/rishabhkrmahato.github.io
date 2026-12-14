/* Copy-to-clipboard, graceful portrait detection, reveal animations & year */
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
  if (copyBtn) {
    var defaultHTML = copyBtn.innerHTML;
    var timer = null;

    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-copy') || 'mahato.rishabhkr60@gmail.com';

      function markCopied() {
        copyBtn.classList.add('is-copied');
        copyBtn.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied';
        clearTimeout(timer);
        timer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyBtn.innerHTML = defaultHTML;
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
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try {
          document.execCommand('copy');
          markCopied();
        } catch (err) {
          /* Ignore if clipboard blocked */
        }
        document.body.removeChild(input);
      }
    });
  }

  /* 3. Subtle Scroll Reveal */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var revealObs = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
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

  /* 4. Auto-update copyright year */
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 5. Interactive Life Journey Map Modal */
  var journeyModal = document.getElementById('journey-modal');
  var journeyCloseBtn = document.getElementById('journey-modal-close');
  var journeyBody = journeyModal ? journeyModal.querySelector('.journey-modal-body') : null;
  var journeyStops = journeyModal
    ? Array.prototype.slice.call(journeyModal.querySelectorAll('.journey-stop'))
    : [];
  var openTriggers = document.querySelectorAll('[data-open-journey-map]');
  var closeTriggers = document.querySelectorAll('[data-close-journey-map]');

  if (journeyModal && openTriggers.length) {
    var lastTrigger = null;
    var closeTimer = 0;
    var lockedStop = null;

    function setActiveStop(stopId) {
      if (!journeyBody) return;
      if (stopId) {
        journeyBody.setAttribute('data-active-stop', stopId);
      } else {
        journeyBody.removeAttribute('data-active-stop');
      }
    }

    function clearActiveStop() {
      lockedStop = null;
      setActiveStop(null);
    }

    function openJourneyModal(trigger) {
      clearTimeout(closeTimer);
      clearActiveStop();
      lastTrigger = trigger || document.activeElement;
      journeyModal.hidden = false;
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
      void journeyModal.offsetWidth;
      journeyModal.classList.add('is-open');
      if (journeyCloseBtn) {
        journeyCloseBtn.focus();
      }
    }

    function closeJourneyModal() {
      if (journeyModal.hidden || !journeyModal.classList.contains('is-open')) return;
      clearTimeout(closeTimer);
      clearActiveStop();
      journeyModal.classList.remove('is-open');
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';

      var reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        journeyModal.hidden = true;
      } else {
        closeTimer = setTimeout(function () {
          journeyModal.hidden = true;
        }, 240);
      }

      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }

    journeyStops.forEach(function (stopEl) {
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

      stopEl.addEventListener('click', function () {
        if (lockedStop === stopId) {
          clearActiveStop();
        } else {
          lockedStop = stopId;
          setActiveStop(stopId);
        }
      });
    });

    openTriggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openJourneyModal(btn);
      });
    });

    closeTriggers.forEach(function (el) {
      el.addEventListener('click', closeJourneyModal);
    });

    document.addEventListener('keydown', function (e) {
      if (journeyModal.hidden || !journeyModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeJourneyModal();
      } else if (e.key === 'Tab' && journeyCloseBtn) {
        e.preventDefault();
        journeyCloseBtn.focus();
      }
    });
  }
};
