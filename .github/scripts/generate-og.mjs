import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;
const PORTRAIT_SRC = path.resolve('assets/img/current-me.jpg');
const OUTPUT_PATH = path.resolve('_site/assets/img/og-preview.jpg');

const PORTRAIT_W = 368;
const PORTRAIT_H = 460;
const PORTRAIT_X = 768;
const PORTRAIT_Y = 85;
const PORTRAIT_R = 26;

const baseSvg = `
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0A1220"/>
      <stop offset="55%" stop-color="#0F1E36"/>
      <stop offset="100%" stop-color="#070D17"/>
    </linearGradient>
    <radialGradient id="glow" cx="78%" cy="22%" r="55%">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentRule" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#34D399"/>
      <stop offset="100%" stop-color="#34D399" stop-opacity="0.25"/>
    </linearGradient>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
  <rect x="24" y="24" width="${WIDTH - 48}" height="${HEIGHT - 48}" rx="24" fill="none" stroke="#94A3B8" stroke-opacity="0.18" stroke-width="1.5"/>

  <!-- Eyebrow -->
  <circle cx="84" cy="128" r="5" fill="#34D399"/>
  <text x="102" y="134" fill="#34D399" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="16" font-weight="700" letter-spacing="2.4">MBBS · REGISTERED MEDICAL PRACTITIONER</text>

  <!-- Main Display Name -->
  <text x="78" y="224" fill="#F8FAFC" font-family="DejaVu Serif, Liberation Serif, Georgia, serif" font-size="58" font-weight="700">Dr. Rishabh</text>
  <text x="78" y="290" fill="#F8FAFC" font-family="DejaVu Serif, Liberation Serif, Georgia, serif" font-size="58" font-weight="700">Kumar Mahato</text>

  <!-- Emerald Divider -->
  <rect x="78" y="322" width="68" height="3.5" rx="2" fill="url(#accentRule)"/>

  <!-- Concise Subtitle -->
  <text x="78" y="376" fill="#CBD5E1" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="22">MBBS Graduate · PDUGMC, Rajkot</text>
  <text x="78" y="410" fill="#94A3B8" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="20">Postgraduate Medical Entrance Aspirant (OB-GYN)</text>

  <!-- Verified Credential Pill -->
  <rect x="78" y="456" width="276" height="44" rx="22" fill="#34D399" fill-opacity="0.12" stroke="#34D399" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="216" y="484" text-anchor="middle" fill="#D1FAE5" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="17" font-weight="700">GMC Reg. G-107873</text>

  <!-- Footer URL -->
  <text x="78" y="556" fill="#64748B" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="17">rishabhkrmahato.github.io</text>

  <!-- Portrait Frame Border -->
  <rect x="${PORTRAIT_X - 2}" y="${PORTRAIT_Y - 2}" width="${PORTRAIT_W + 4}" height="${PORTRAIT_H + 4}" rx="${PORTRAIT_R + 2}" fill="#0E1726" stroke="#34D399" stroke-opacity="0.38" stroke-width="2"/>
</svg>
`;

const maskSvg = Buffer.from(
  `<svg width="${PORTRAIT_W}" height="${PORTRAIT_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${PORTRAIT_W}" height="${PORTRAIT_H}" rx="${PORTRAIT_R}" ry="${PORTRAIT_R}" fill="#FFFFFF"/>
  </svg>`
);

const fallbackCrestSvg = Buffer.from(
  `<svg width="${PORTRAIT_W}" height="${PORTRAIT_H}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${PORTRAIT_W}" height="${PORTRAIT_H}" rx="${PORTRAIT_R}" fill="#0E1726"/>
    <circle cx="${PORTRAIT_W / 2}" cy="${PORTRAIT_H / 2}" r="76" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>
    <text x="${PORTRAIT_W / 2}" y="${PORTRAIT_H / 2 + 16}" text-anchor="middle" fill="#F8FAFC" font-family="DejaVu Serif, Georgia, serif" font-size="48" font-weight="700">RKM</text>
  </svg>`
);

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });

let portraitLayer = fallbackCrestSvg;
if (fs.existsSync(PORTRAIT_SRC)) {
  portraitLayer = await sharp(PORTRAIT_SRC)
    .rotate()
    .resize(PORTRAIT_W, PORTRAIT_H, { fit: 'cover', position: 'north' })
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

await sharp(Buffer.from(baseSvg))
  .composite([{ input: portraitLayer, left: PORTRAIT_X, top: PORTRAIT_Y }])
  .jpeg({ quality: 88, progressive: true, mozjpeg: true })
  .toFile(OUTPUT_PATH);

const stat = fs.statSync(OUTPUT_PATH);
console.log(`Generated ${OUTPUT_PATH} (${(stat.size / 1024).toFixed(1)} KB)`);
