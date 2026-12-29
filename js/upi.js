// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
/* UPI payment card interactions, QR rendering & high-res PNG card export */
document.addEventListener('DOMContentLoaded', function () {
  var UPI_ID = 'dr.rishabhkrm@axisbank';
  var PAYEE_NAME = 'Dr. Rishabh Kumar Mahato';
  var DEFAULT_NOTE = 'THANK YOU';

  var avatarFrame = document.getElementById('avatar-frame');
  var avatarImg = document.getElementById('avatar-img');
  var qrCanvas = document.getElementById('qr-canvas');
  var subtitleEl = document.getElementById('upi-subtitle');
  var requestPill = document.getElementById('request-pill');
  var upiPillBtn = document.getElementById('upi-pill-btn');
  var upiIdText = document.getElementById('upi-id-text');
  var customToggleBtn = document.getElementById('custom-toggle-btn');
  var customToggleLabel = document.getElementById('custom-toggle-label');
  var customDrawer = document.getElementById('custom-drawer');
  var amountInput = document.getElementById('amount-input');
  var noteInput = document.getElementById('note-input');
  var payBtn = document.getElementById('pay-btn');
  var payBtnText = document.getElementById('pay-btn-text');
  var copyBtn = document.getElementById('copy-btn');
  var copyBtnText = document.getElementById('copy-btn-text');
  var saveBtn = document.getElementById('save-btn');
  var toastEl = document.getElementById('upi-toast');
  var toastMsg = document.getElementById('upi-toast-msg');
  var yearEl = document.getElementById('upi-year');
  var bhimTipBtn = document.getElementById('bhim-tip-btn');
  var bhimTipNote = document.getElementById('bhim-tip-note');

  var currentUpiURI = '';

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Hydrate DOM labels from the single UPI_ID constant */
  if (upiIdText) {
    upiIdText.textContent = UPI_ID;
  }
  if (upiPillBtn) {
    upiPillBtn.setAttribute('aria-label', 'Copy UPI ID ' + UPI_ID);
  }
  if (qrCanvas) {
    qrCanvas.setAttribute('aria-label', 'UPI QR code for ' + UPI_ID);
  }

  /* 1. Default-visible Avatar with Clean Fallback on Missing/Broken Photo */
  if (avatarFrame && avatarImg) {
    function hideBrokenAvatar() {
      avatarFrame.classList.add('no-photo');
    }
    avatarImg.addEventListener('error', hideBrokenAvatar);
    if (avatarImg.complete && avatarImg.naturalWidth === 0) {
      hideBrokenAvatar();
    }
  }

  /* 2. Device Detection (show upi:// intent button on Android only) */
  var isAndroid = /Android/i.test(navigator.userAgent);
  if (!isAndroid) {
    document.body.classList.add('is-desktop');
    subtitleEl.textContent = 'Scan QR or copy UPI ID to pay';
  } else {
    subtitleEl.textContent = 'Scan QR or tap below to pay via UPI';
  }

  /* 3. Toast Helper */
  var toastTimer = null;
  function showToast(msg) {
    toastMsg.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  /* 4. Copy UPI ID with Fallback */
  var copyResetTimer = null;
  function copyUPI() {
    function onSuccess() {
      copyBtnText.textContent = 'Copied';
      showToast('UPI ID copied to clipboard');
      clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(function () {
        copyBtnText.textContent = 'Copy UPI ID';
      }, 1800);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(UPI_ID).then(onSuccess).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = UPI_ID;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.fontSize = '16px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      try {
        ta.focus({ preventScroll: true });
      } catch (err) {
        ta.focus();
      }
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      try {
        if (document.execCommand('copy') === true) {
          onSuccess();
        } else {
          showToast('UPI ID: ' + UPI_ID);
        }
      } catch (e) {
        showToast('UPI ID: ' + UPI_ID);
      }
      document.body.removeChild(ta);
    }
  }

  upiPillBtn.addEventListener('click', copyUPI);
  copyBtn.addEventListener('click', copyUPI);

  /* 5. Optional Amount / Note Drawer */
  customToggleBtn.addEventListener('click', function () {
    var open = customDrawer.classList.toggle('is-open');
    customDrawer.inert = !open;
    customToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    customToggleLabel.textContent = open ? 'Hide amount / note' : 'Add amount or note (optional)';
    if (open) {
      setTimeout(function () {
        amountInput.focus();
      }, 180);
    }
  });

  /* 6. Sanitize & Render Self-Hosted Modern RKM QR Live */
  function getSanitizedDetails() {
    var parsed = parseFloat(amountInput.value);
    var validAmount = '';
    var wasClamped = false;
    if (!isNaN(parsed) && parsed > 0) {
      if (parsed > 100000) {
        parsed = 100000;
        wasClamped = true;
      }
      var rounded = Math.round(parsed * 100) / 100;
      if (rounded >= 0.01) {
        validAmount = rounded.toFixed(2).replace(/\.00$/, '');
      }
    }
    var rawNote = noteInput.value.trim().slice(0, 32);
    return { amount: validAmount, note: rawNote, wasClamped: wasClamped };
  }

  function buildUpiURI(amount, note) {
    var params = new URLSearchParams();
    params.set('pa', UPI_ID);
    params.set('pn', PAYEE_NAME);
    if (amount) params.set('am', amount);
    params.set('cu', 'INR');
    if (note) params.set('tn', note);
    return 'upi://pay?' + params.toString().replace(/\+/g, '%20');
  }

  function renderQR(uri) {
    if (!qrCanvas || !window.RKM || !window.RKM.QR) return true;
    try {
      window.RKM.QR.renderToCanvas(qrCanvas, uri, {
        size: 640,
        darkColor: '#122036',
        accentColor: '#87611C',
        lightColor: '#FFFFFF',
        badge: 'RKM'
      });
      return true;
    } catch (err) {
      return false;
    }
  }

  function updatePaymentDetails() {
    var details = getSanitizedDetails();
    if (details.wasClamped) {
      amountInput.value = '100000';
      showToast('Max UPI limit is ₹1,00,000');
    }

    var effectiveNote = details.note;
    var finalNote = effectiveNote || DEFAULT_NOTE;
    var candidateUri = buildUpiURI(details.amount, finalNote);
    var noteTrimmed = false;

    if (!renderQR(candidateUri)) {
      if (effectiveNote) {
        var chars = Array.from(effectiveNote);
        while (chars.length > 0) {
          chars.pop();
          var trimmed = chars.join('').trim();
          var attemptNote = trimmed || DEFAULT_NOTE;
          var attemptUri = buildUpiURI(details.amount, attemptNote);
          if (renderQR(attemptUri)) {
            effectiveNote = trimmed;
            candidateUri = attemptUri;
            noteTrimmed = true;
            break;
          }
          if (!trimmed) break;
        }
      }
      if (!noteTrimmed) {
        var fallbackUri = buildUpiURI(details.amount, DEFAULT_NOTE);
        if (renderQR(fallbackUri)) {
          effectiveNote = '';
          candidateUri = fallbackUri;
          noteTrimmed = Boolean(details.note);
        } else {
          var bareUri = buildUpiURI(details.amount, '');
          if (renderQR(bareUri)) {
            effectiveNote = '';
            candidateUri = bareUri;
            noteTrimmed = Boolean(details.note);
          }
        }
      }
      if (noteTrimmed) {
        noteInput.value = effectiveNote;
        showToast('Note shortened for QR limit');
      }
    }

    currentUpiURI = candidateUri;
    payBtn.href = currentUpiURI;

    if (details.amount || effectiveNote) {
      var parts = [];
      if (details.amount) parts.push('₹' + Number(details.amount).toLocaleString('en-IN'));
      if (effectiveNote) parts.push(effectiveNote);
      requestPill.textContent = 'Pay ' + parts.join(' · ');
      requestPill.classList.add('is-active');
      payBtnText.textContent = details.amount
        ? 'Pay ₹' + Number(details.amount).toLocaleString('en-IN') + ' via UPI'
        : 'Pay with UPI App';
    } else {
      requestPill.classList.remove('is-active');
      payBtnText.textContent = 'Pay with UPI App';
    }
  }

  amountInput.addEventListener('input', updatePaymentDetails);
  noteInput.addEventListener('input', updatePaymentDetails);

  /* Re-render once custom webfont loads so centered RKM uses Newsreader */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (currentUpiURI) renderQR(currentUpiURI);
    });
  }

  /* 7. Theme-Aware High-Res PNG Card Export (100% local, zero CORS dependency) */
  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (window.RKM && window.RKM.QR && window.RKM.QR.roundedRectPath) {
      window.RKM.QR.roundedRectPath(ctx, x, y, w, h, r);
    } else if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
    }
  }

  function loadImage(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        resolve(img);
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  async function downloadQRCard() {
    showToast('Preparing QR card...');

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      renderQR(currentUpiURI);

      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var isHttp = location.protocol === 'http:' || location.protocol === 'https:';

      /* Only draw local avatar on HTTP(S) to avoid file:// canvas taint */
      var avatarBitmap = null;
      if (
        isHttp &&
        avatarFrame &&
        avatarImg &&
        !avatarFrame.classList.contains('no-photo') &&
        avatarImg.complete &&
        avatarImg.naturalWidth > 0
      ) {
        avatarBitmap = await loadImage(avatarImg.currentSrc || avatarImg.src).catch(function () {
          return null;
        });
      }

      var details = getSanitizedDetails();
      var hasRequest = Boolean(details.amount || details.note);

      var palette = isDark
        ? {
            pageBg: '#06080B',
            cardBg: '#0D1117',
            border: 'rgba(239, 236, 228, 0.20)',
            textPrimary: '#EFECE4',
            textSecondary: '#B4B0A6',
            textMuted: '#888780',
            accent: '#D4A853',
            accentSoft: 'rgba(212, 168, 83, 0.12)',
            accentBorder: 'rgba(212, 168, 83, 0.32)',
            pillBg: '#131922',
            crestTop: '#0E1726',
            crestBot: '#070B12',
            crestText: '#EFECE4'
          }
        : {
            pageBg: '#F6F2EA',
            cardBg: '#FFFDF9',
            border: 'rgba(18, 32, 54, 0.16)',
            textPrimary: '#122036',
            textSecondary: '#3E4D63',
            textMuted: '#596678',
            accent: '#87611C',
            accentSoft: 'rgba(135, 97, 28, 0.10)',
            accentBorder: 'rgba(135, 97, 28, 0.32)',
            pillBg: '#EFECE4',
            crestTop: '#132642',
            crestBot: '#0B1628',
            crestText: '#F6F2EA'
          };

      var W = 900;
      var H = hasRequest ? 1240 : 1180;
      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext('2d');

      /* Outer Canvas Background */
      ctx.fillStyle = palette.pageBg;
      ctx.fillRect(0, 0, W, H);

      /* Card Container */
      var pad = 54;
      ctx.fillStyle = palette.cardBg;
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 36);
      ctx.fill();
      ctx.stroke();

      /* Avatar or RKM Monogram Crest */
      var cx = W / 2;
      var cy = pad + 126;
      var r = 68;

      if (avatarBitmap) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        var scale = Math.max((r * 2) / avatarBitmap.width, (r * 2) / avatarBitmap.height);
        var dw = avatarBitmap.width * scale;
        var dh = avatarBitmap.height * scale;
        ctx.drawImage(avatarBitmap, cx - dw / 2, cy - r, dw, dh);
        ctx.restore();
      } else {
        var crestGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        crestGrad.addColorStop(0, palette.crestTop);
        crestGrad.addColorStop(1, palette.crestBot);
        ctx.fillStyle = crestGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.crestText;
        ctx.font = '600 44px "Newsreader", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RKM', cx, cy + 2);
      }

      ctx.strokeStyle = palette.accentBorder;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      /* Header Text */
      var y = cy + r + 42;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';

      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = palette.accent;
      ctx.fillText('UPI · AXIS BANK', cx, y);

      y += 50;
      ctx.font = '600 48px "Newsreader", Georgia, serif';
      ctx.fillStyle = palette.textPrimary;
      ctx.fillText(PAYEE_NAME, cx, y);

      y += 34;
      ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = palette.textSecondary;
      ctx.fillText('Scan with any UPI app to pay', cx, y);

      /* Optional Request Pill */
      if (hasRequest) {
        y += 28;
        var reqParts = [];
        if (details.amount) reqParts.push('₹' + Number(details.amount).toLocaleString('en-IN'));
        if (details.note) reqParts.push(details.note);
        var reqText = 'Pay ' + reqParts.join(' · ');

        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        var reqW = Math.min(ctx.measureText(reqText).width + 44, W - 180);
        var reqH = 44;

        ctx.fillStyle = palette.accentSoft;
        ctx.strokeStyle = palette.accentBorder;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, cx - reqW / 2, y, reqW, reqH, 999);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = palette.accent;
        ctx.fillText(reqText, cx, y + 29, reqW - 36);
        y += reqH;
      }

      /* White QR Box with Modern Self-Hosted RKM QR */
      var qrSize = 468;
      var qrX = cx - qrSize / 2;
      var qrY = y + 32;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = palette.accentBorder;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, qrX, qrY, qrSize, qrSize, 28);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(qrCanvas, qrX + 14, qrY + 14, qrSize - 28, qrSize - 28);

      /* Monospace UPI ID Pill */
      var pillY = qrY + qrSize + 36;
      ctx.font = '500 24px "JetBrains Mono", monospace';
      var idW = ctx.measureText(UPI_ID).width + 82;
      var pillH = 58;
      var pillX = cx - idW / 2;

      ctx.fillStyle = palette.pillBg;
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, pillX, pillY, idW, pillH, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(pillX + 30, pillY + pillH / 2, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = palette.textPrimary;
      ctx.fillText(UPI_ID, pillX + 48, pillY + 37);

      /* Footer */
      ctx.textAlign = 'center';
      ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = palette.textMuted;
      ctx.fillText('GPay  ·  PhonePe  ·  Paytm  ·  BHIM  ·  All UPI Apps', cx, pillY + pillH + 46);

      ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        '© ' + new Date().getFullYear() + ' ' + PAYEE_NAME + ' · rishabhkrmahato.github.io',
        cx,
        pillY + pillH + 82
      );

      var blob = await new Promise(function (resolve) {
        canvas.toBlob(resolve, 'image/png');
      });
      if (!blob) {
        throw new Error('Canvas toBlob returned null');
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'Dr-Rishabh-UPI-QR' + (details.amount ? '-Rs' + details.amount : '') + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1500);

      showToast('QR card saved as PNG');
    } catch (err) {
      /* Fallback: export the raw QR canvas directly */
      try {
        var dataUrl = qrCanvas.toDataURL('image/png');
        var fallbackLink = document.createElement('a');
        fallbackLink.href = dataUrl;
        fallbackLink.download = 'Dr-Rishabh-UPI-QR.png';
        document.body.appendChild(fallbackLink);
        fallbackLink.click();
        document.body.removeChild(fallbackLink);
        showToast('QR image saved as PNG');
      } catch (fallbackErr) {
        showToast('Unable to save QR image');
      }
    }
  }

  saveBtn.addEventListener('click', downloadQRCard);

  /* 8. Stealth BHIM Scan Tip (click/tap toggle + hover/focus preview on hover-capable devices) */
  if (bhimTipBtn && bhimTipNote) {
    var tipPinned = false;
    var suppressedOnHover = false;
    var recentPointer = false;
    var supportsHover = Boolean(window.matchMedia && window.matchMedia('(hover: hover)').matches);

    function setBhimTipOpen(open) {
      bhimTipNote.classList.toggle('is-open', open);
      bhimTipBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    bhimTipBtn.addEventListener('pointerdown', function () {
      recentPointer = true;
    });

    bhimTipBtn.addEventListener('click', function () {
      recentPointer = false;
      tipPinned = !tipPinned;
      suppressedOnHover = !tipPinned;
      setBhimTipOpen(tipPinned);
    });

    if (supportsHover) {
      bhimTipBtn.addEventListener('mouseenter', function () {
        if (!suppressedOnHover) {
          setBhimTipOpen(true);
        }
      });

      bhimTipBtn.addEventListener('mouseleave', function () {
        suppressedOnHover = false;
        if (!tipPinned) {
          setBhimTipOpen(false);
        }
      });

      bhimTipBtn.addEventListener('focus', function () {
        if (!recentPointer && !suppressedOnHover) {
          setBhimTipOpen(true);
        }
        recentPointer = false;
      });

      bhimTipBtn.addEventListener('blur', function () {
        if (!tipPinned) {
          setBhimTipOpen(false);
        }
      });
    }
  }

  /* 9. Initial Render & URL Parameter Support (?am=500&tn=Split) */
  (function initFromQuery() {
    var qs = new URLSearchParams(window.location.search);
    var am = qs.get('am') || qs.get('amount');
    var tn = qs.get('tn') || qs.get('note');
    var parsedAm = am ? parseFloat(am) : NaN;
    if (!isNaN(parsedAm) && parsedAm > 0) {
      amountInput.value = String(parsedAm);
    }
    if (tn) {
      noteInput.value = tn.slice(0, 32);
    }
    updatePaymentDetails();
  })();
});
