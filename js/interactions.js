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

  /* 4. Inline Life Journey Atlas Plate */
  function initAtlasPlate() {
    var atlasSection = document.getElementById('atlas');
    if (!atlasSection) return;

    var atlasGrid = atlasSection.querySelector('.atlas-grid');
    var atlasPlate = atlasSection.querySelector('.atlas-plate');
    var atlasStops = Array.prototype.slice.call(atlasSection.querySelectorAll('.atlas-stop'));

    if (atlasPlate) {
      if ('IntersectionObserver' in window) {
        var plateObs = new IntersectionObserver(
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

    document.addEventListener('click', function (e) {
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
};
