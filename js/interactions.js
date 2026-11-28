/* Copy-to-clipboard, graceful portrait detection, reveal animations & year */
window.RKM = window.RKM || {};

window.RKM.initInteractions = function () {
  /* 1. Portrait image detection (shows photo smoothly once uploaded; falls back cleanly otherwise) */
  var portraitCard = document.getElementById('portrait-card');
  var portraitImg = document.getElementById('portrait-img');

  if (portraitCard && portraitImg) {
    function revealPhoto() {
      if (portraitImg.naturalWidth > 0) {
        portraitCard.classList.add('has-photo');
      }
    }
    if (portraitImg.complete) {
      revealPhoto();
    } else {
      portraitImg.addEventListener('load', revealPhoto);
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
};
