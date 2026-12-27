// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved
// https://github.com/rishabhkrmahato/rishabhkrmahato.github.io
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PORTRAIT_SRC = path.resolve('assets/img/current-me.jpg');
const FAVICON_SRC = path.resolve('assets/icons/favicon.png');
const OUT_DIR = path.resolve('_site/assets/img');
const ICONS_OUT_DIR = path.resolve('_site/assets/icons');
const SQUARE_OUT = path.join(OUT_DIR, 'og-preview.jpg'); // 800x800 — WhatsApp, Telegram, LinkedIn
const BANNER_OUT = path.join(OUT_DIR, 'og-banner.jpg');  // 1200x630 — X / Twitter large card

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ICONS_OUT_DIR, { recursive: true });
const hasPortrait = fs.existsSync(PORTRAIT_SRC);
const hasFavicon = fs.existsSync(FAVICON_SRC);

/* =========================================================================
   1. 800x800 MINIMAL EDITORIAL SQUARE (og-preview.jpg)
      Clean full-bleed portrait + subtle bottom vignette + quiet RKM · MBBS
      badge. Zero redundant text spam; crops cleanly on WhatsApp PC & Mobile.
   ========================================================================= */
async function buildSquarePreview() {
  const S = 800;

  const squareOverlaySvg = Buffer.from(`
    <svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="scrim" x1="0%" y1="74%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#08111F" stop-opacity="0"/>
          <stop offset="100%" stop-color="#08111F" stop-opacity="0.72"/>
        </linearGradient>
      </defs>

      <!-- Subtle bottom vignette (keeps face & upper 74% completely untouched) -->
      <rect width="${S}" height="${S}" fill="url(#scrim)"/>

      <!-- Hairline editorial inset frame -->
      <rect x="20" y="20" width="${S - 40}" height="${S - 40}" rx="22"
            fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.5"/>

      <!-- Understated bottom-right signature pill -->
      <rect x="596" y="720" width="164" height="40" rx="20"
            fill="#0A1424" fill-opacity="0.78"
            stroke="#34D399" stroke-opacity="0.52" stroke-width="1.5"/>
      <circle cx="620" cy="740" r="4" fill="#34D399"/>
      <text x="688" y="746" text-anchor="middle" fill="#F1F5F9"
            font-family="DejaVu Sans, Liberation Sans, sans-serif"
            font-size="16" font-weight="700" letter-spacing="1.6">RKM · MBBS</text>
    </svg>
  `);

  const fallbackSquareSvg = Buffer.from(`
    <svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fbg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#132642"/>
          <stop offset="100%" stop-color="#070D17"/>
        </linearGradient>
      </defs>
      <rect width="${S}" height="${S}" fill="url(#fbg)"/>
      <circle cx="400" cy="400" r="145" fill="#FFFFFF" fill-opacity="0.03"
              stroke="#34D399" stroke-opacity="0.4" stroke-width="2"/>
      <text x="400" y="422" text-anchor="middle" fill="#F8FAFC"
            font-family="DejaVu Serif, Georgia, serif" font-size="88" font-weight="700" letter-spacing="4">RKM</text>
    </svg>
  `);

  const base = hasPortrait
    ? sharp(PORTRAIT_SRC)
        .rotate()
        .resize(S, S, { fit: 'cover', position: 'north' })
    : sharp(fallbackSquareSvg);

  await base
    .composite([{ input: squareOverlaySvg, left: 0, top: 0 }])
    .jpeg({ quality: 86, progressive: false, mozjpeg: true })
    .toFile(SQUARE_OUT);

  const stat = fs.statSync(SQUARE_OUT);
  console.log(`Generated ${SQUARE_OUT} (${(stat.size / 1024).toFixed(1)} KB, baseline JPEG)`);
}

/* =========================================================================
   2. 1200x630 MINIMAL EDITORIAL BANNER (og-banner.jpg)
      Tailored for X / Twitter large cards — generous whitespace, zero
      redundant description paragraphs, crisp 4:5 portrait on the right.
   ========================================================================= */
async function buildWideBanner() {
  const W = 1200;
  const H = 630;
  const PW = 384;
  const PH = 480;
  const PX = 752;
  const PY = 75;
  const PR = 26;

  const bannerSvg = Buffer.from(`
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#09111E"/>
          <stop offset="55%" stop-color="#0F1E36"/>
          <stop offset="100%" stop-color="#060B14"/>
        </linearGradient>
        <radialGradient id="glow" cx="80%" cy="20%" r="55%">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="rule" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#34D399"/>
          <stop offset="100%" stop-color="#34D399" stop-opacity="0.2"/>
        </linearGradient>
      </defs>

      <rect width="${W}" height="${H}" fill="url(#bg)"/>
      <rect width="${W}" height="${H}" fill="url(#glow)"/>
      <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="24"
            fill="none" stroke="#94A3B8" stroke-opacity="0.16" stroke-width="1.5"/>

      <!-- Minimal Left Editorial Column -->
      <circle cx="88" cy="186" r="5" fill="#34D399"/>
      <text x="106" y="192" fill="#34D399"
            font-family="DejaVu Sans, Liberation Sans, sans-serif"
            font-size="16" font-weight="700" letter-spacing="3">MBBS</text>

      <text x="82" y="282" fill="#F8FAFC"
            font-family="DejaVu Serif, Liberation Serif, Georgia, serif"
            font-size="62" font-weight="700">Dr. Rishabh</text>
      <text x="82" y="352" fill="#F8FAFC"
            font-family="DejaVu Serif, Liberation Serif, Georgia, serif"
            font-size="62" font-weight="700">Kumar Mahato</text>

      <rect x="82" y="390" width="60" height="3.5" rx="2" fill="url(#rule)"/>

      <text x="82" y="454" fill="#94A3B8"
            font-family="DejaVu Sans Mono, Liberation Mono, monospace"
            font-size="18">rishabhkrmahato.github.io</text>

      <!-- Portrait Frame Border -->
      <rect x="${PX - 2}" y="${PY - 2}" width="${PW + 4}" height="${PH + 4}" rx="${PR + 2}"
            fill="#0E1726" stroke="#34D399" stroke-opacity="0.34" stroke-width="2"/>
    </svg>
  `);

  const maskSvg = Buffer.from(`
    <svg width="${PW}" height="${PH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${PW}" height="${PH}" rx="${PR}" ry="${PR}" fill="#FFFFFF"/>
    </svg>
  `);

  const fallbackPortraitSvg = Buffer.from(`
    <svg width="${PW}" height="${PH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${PW}" height="${PH}" rx="${PR}" fill="#0E1726"/>
      <circle cx="${PW / 2}" cy="${PH / 2}" r="76" fill="none"
              stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>
      <text x="${PW / 2}" y="${PH / 2 + 16}" text-anchor="middle" fill="#F8FAFC"
            font-family="DejaVu Serif, Georgia, serif" font-size="48" font-weight="700">RKM</text>
    </svg>
  `);

  let portraitLayer = fallbackPortraitSvg;
  if (hasPortrait) {
    portraitLayer = await sharp(PORTRAIT_SRC)
      .rotate()
      .resize(PW, PH, { fit: 'cover', position: 'north' })
      .composite([{ input: maskSvg, blend: 'dest-in' }])
      .png()
      .toBuffer();
  }

  await sharp(bannerSvg)
    .composite([{ input: portraitLayer, left: PX, top: PY }])
    .jpeg({ quality: 86, progressive: false, mozjpeg: true })
    .toFile(BANNER_OUT);

  const stat = fs.statSync(BANNER_OUT);
  console.log(`Generated ${BANNER_OUT} (${(stat.size / 1024).toFixed(1)} KB, baseline JPEG)`);
}

/* =========================================================================
   3. PWA ICONS (icon-192.png, icon-512.png, icon-maskable-512.png, favicon-tab.png)
      Derived from assets/icons/favicon.png into _site/assets/icons/.
   ========================================================================= */
async function buildPwaIcons() {
  if (!hasFavicon) {
    console.warn(`Skipping PWA icon generation: ${FAVICON_SRC} not found`);
    return;
  }

  const icon192Path = path.join(ICONS_OUT_DIR, 'icon-192.png');
  const icon512Path = path.join(ICONS_OUT_DIR, 'icon-512.png');
  const maskable512Path = path.join(ICONS_OUT_DIR, 'icon-maskable-512.png');
  const tabIconPath = path.join(ICONS_OUT_DIR, 'favicon-tab.png');

  await sharp(FAVICON_SRC)
    .resize(192, 192, { fit: 'cover' })
    .png()
    .toFile(icon192Path);

  await sharp(FAVICON_SRC)
    .resize(512, 512, { fit: 'cover' })
    .png()
    .toFile(icon512Path);

  const maskInnerSize = Math.round(512 * 0.7); // ~15% safe-zone padding on every edge
  const maskInnerBuf = await sharp(FAVICON_SRC)
    .resize(maskInnerSize, maskInnerSize, { fit: 'cover' })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 15, g: 30, b: 54, alpha: 1 } // #0F1E36
    }
  })
    .composite([{ input: maskInnerBuf, gravity: 'center' }])
    .png()
    .toFile(maskable512Path);

  const tabMaskSvg = Buffer.from(`
    <svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="31" fill="#FFFFFF"/>
    </svg>
  `);
  const tabRingSvg = Buffer.from(`
    <svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="31" fill="none" stroke="rgba(212,168,83,0.45)" stroke-width="1.5"/>
    </svg>
  `);
  const tabMaskedBuf = await sharp(FAVICON_SRC)
    .resize(64, 64, { fit: 'cover' })
    .ensureAlpha()
    .composite([{ input: tabMaskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  await sharp(tabMaskedBuf)
    .composite([{ input: tabRingSvg }])
    .png()
    .toFile(tabIconPath);

  console.log(`Generated PWA & tab icons in ${ICONS_OUT_DIR} (192, 512, maskable-512, favicon-tab)`);
}

/* =========================================================================
   4. RESPONSIVE PORTRAIT & HEADER AVATAR VARIANTS (_site/ only)
      Generates AVIF/WebP + baseline 800x1000 JPEG into _site/assets/.
   ========================================================================= */
async function buildResponsiveImages() {
  if (hasPortrait) {
    const portrait400 = sharp(PORTRAIT_SRC)
      .rotate()
      .resize(400, 500, { fit: 'cover', position: 'north' });
    const portrait800 = sharp(PORTRAIT_SRC)
      .rotate()
      .resize(800, 1000, { fit: 'cover', position: 'north' });
    const portrait168 = sharp(PORTRAIT_SRC)
      .rotate()
      .resize(168, 168, { fit: 'cover', position: 'north' });

    await Promise.all([
      portrait400.clone().avif({ quality: 58, effort: 5 }).toFile(path.join(OUT_DIR, 'portrait-400.avif')),
      portrait400.clone().webp({ quality: 82 }).toFile(path.join(OUT_DIR, 'portrait-400.webp')),
      portrait800.clone().avif({ quality: 58, effort: 5 }).toFile(path.join(OUT_DIR, 'portrait-800.avif')),
      portrait800.clone().webp({ quality: 82 }).toFile(path.join(OUT_DIR, 'portrait-800.webp')),
      portrait800
        .clone()
        .jpeg({ quality: 84, progressive: false, mozjpeg: true })
        .toFile(path.join(OUT_DIR, 'portrait-800.jpg')),
      portrait168.clone().avif({ quality: 60, effort: 5 }).toFile(path.join(OUT_DIR, 'portrait-168.avif')),
      portrait168.clone().webp({ quality: 84 }).toFile(path.join(OUT_DIR, 'portrait-168.webp'))
    ]);

    console.log(`Generated responsive portrait variants in ${OUT_DIR}`);
  } else {
    console.warn(`Skipping responsive portrait generation: ${PORTRAIT_SRC} not found`);
  }

  if (hasFavicon) {
    const avatar76 = sharp(FAVICON_SRC).resize(76, 76, { fit: 'cover' });
    await Promise.all([
      avatar76.clone().avif({ quality: 62, effort: 5 }).toFile(path.join(ICONS_OUT_DIR, 'avatar-76.avif')),
      avatar76.clone().webp({ quality: 86 }).toFile(path.join(ICONS_OUT_DIR, 'avatar-76.webp'))
    ]);
    console.log(`Generated header avatar variants in ${ICONS_OUT_DIR} (avatar-76.{avif,webp})`);
  } else {
    console.warn(`Skipping header avatar generation: ${FAVICON_SRC} not found`);
  }
}

/* =========================================================================
   5. BUILT HTML <picture> POST-PROCESSOR (_site/*.html only)
      Keeps source HTML clean for offline file:// while serving AVIF/WebP online.
   ========================================================================= */
function wrapImgInPicture(html, imgRegex, sources, label, filePath) {
  const match = imgRegex.exec(html);
  if (!match) {
    console.error(`Warning: expected target ${label} not found in ${filePath}`);
    return html;
  }

  const lineStart = html.lastIndexOf('\n', match.index) + 1;
  const leading = html.slice(lineStart, match.index);
  const indent = /^[ \t]*$/.test(leading) ? leading : '';
  const sourceLines = sources.map((s) => `${indent}  ${s}`).join('\n');
  const wrapped = `<picture style="display:contents">\n${sourceLines}\n${indent}  ${match[0]}\n${indent}</picture>`;

  return html.slice(0, match.index) + wrapped + html.slice(match.index + match[0].length);
}

function rewriteTabFavicon(html, tabHref, filePath) {
  const iconRegex = /<link\b(?=[^>]*\brel=["']icon["'])(?=[^>]*\bhref=["'][^"']*assets\/icons\/favicon\.png["'])[^>]*>/i;
  const match = iconRegex.exec(html);
  if (!match) {
    console.error(`Warning: expected <link rel="icon"> target not found in ${filePath}`);
    return html;
  }
  const updatedTag = match[0].replace(/\bhref=["'][^"']*["']/i, `href="${tabHref}"`);
  return html.slice(0, match.index) + updatedTag + html.slice(match.index + match[0].length);
}

function rewriteBuiltHtml() {
  const portraitSources = [
    '<source type="image/avif" srcset="./assets/img/portrait-400.avif 400w, ./assets/img/portrait-800.avif 800w" sizes="(max-width: 960px) 240px, 340px" />',
    '<source type="image/webp" srcset="./assets/img/portrait-400.webp 400w, ./assets/img/portrait-800.webp 800w" sizes="(max-width: 960px) 240px, 340px" />'
  ];
  const avatarSources = [
    '<source type="image/avif" srcset="./assets/img/portrait-168.avif" />',
    '<source type="image/webp" srcset="./assets/img/portrait-168.webp" />'
  ];
  const monogramSources = (prefix) => [
    `<source type="image/avif" srcset="${prefix}assets/icons/avatar-76.avif" />`,
    `<source type="image/webp" srcset="${prefix}assets/icons/avatar-76.webp" />`
  ];

  const targets = [
    {
      file: path.resolve('_site/index.html'),
      tabFaviconHref: './assets/icons/favicon-tab.png',
      transforms: [
        ...(hasFavicon
          ? [{
              label: '.brand-monogram',
              regex: /<img\b[^>]*\bclass=["'][^"']*\bbrand-monogram\b[^"']*["'][^>]*>/i,
              sources: monogramSources('./')
            }]
          : []),
        ...(hasPortrait
          ? [{
              label: '#portrait-img',
              regex: /<img\b[^>]*\bid=["']portrait-img["'][^>]*>/i,
              sources: portraitSources
            }]
          : [])
      ]
    },
    {
      file: path.resolve('_site/upi.html'),
      tabFaviconHref: './assets/icons/favicon-tab.png',
      transforms: [
        ...(hasFavicon
          ? [{
              label: '.brand-monogram',
              regex: /<img\b[^>]*\bclass=["'][^"']*\bbrand-monogram\b[^"']*["'][^>]*>/i,
              sources: monogramSources('./')
            }]
          : []),
        ...(hasPortrait
          ? [{
              label: '#avatar-img',
              regex: /<img\b[^>]*\bid=["']avatar-img["'][^>]*>/i,
              sources: avatarSources
            }]
          : [])
      ]
    },
    {
      file: path.resolve('_site/404.html'),
      tabFaviconHref: '/assets/icons/favicon-tab.png',
      transforms: hasFavicon
        ? [{
            label: '.brand-monogram',
            regex: /<img\b[^>]*\bclass=["'][^"']*\bbrand-monogram\b[^"']*["'][^>]*>/i,
            sources: monogramSources('/')
          }]
        : []
    }
  ];

  for (const { file, tabFaviconHref, transforms } of targets) {
    if (!fs.existsSync(file)) {
      console.error(`Warning: expected built HTML file not found: ${file}`);
      continue;
    }
    let html = fs.readFileSync(file, 'utf8');
    const before = html;
    if (hasFavicon && tabFaviconHref) {
      html = rewriteTabFavicon(html, tabFaviconHref, file);
    }
    for (const { label, regex, sources } of transforms) {
      html = wrapImgInPicture(html, regex, sources, label, file);
    }
    if (html !== before) {
      fs.writeFileSync(file, html, 'utf8');
      console.log(`Updated <picture> & tab favicon in ${file}`);
    }
  }
}

await Promise.all([buildSquarePreview(), buildWideBanner(), buildPwaIcons(), buildResponsiveImages()]);
rewriteBuiltHtml();
