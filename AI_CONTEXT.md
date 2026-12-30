# Project: rishabhkrmahato.github.io

**Goal:** Minimalist Clinical Atlas medical profile website and standalone UPI QR payment utility hosted on GitHub Pages (`rishabhkrmahato.github.io`, also aliased via `drrkm.pages.dev/web` and `/upi`).

**Stack & Build:** Zero-build modular vanilla HTML/CSS/JS (`index.html`, `upi.html`, `404.html`, `css/`, `js/`), deployed via GitHub Actions (`.github/workflows/deploy.yml`) with Node.js 24 + `sharp@0.34` generating OG cards, PWA icons, and responsive AVIF/WebP `<picture>` wrappers into `_site/`.

## Key Files

- `index.html`, `upi.html`, `404.html`, `site.webmanifest`, `robots.txt`, `sitemap.xml` — Clinical Atlas medical profile (canonical + `Person` JSON-LD with `alternateName: "rishabhkrm"`, `portrait-800.jpg`, `og:site_name`, `#scroll-progress` reading thread, Ruled Registration Strip with deferred-load PDUGMC Google Maps institution card `#college-card`, offset-brass Portrait Plate `Plate 00` / `@rishabhkrm`, inline `#atlas` Life Journey Atlas Plate with DataMeet SoI outline + 3 stealth coordinate markers + chapters `01`–`04` including NEET-UG 2019 `617/720 · AIR 4558` metadata, concise Sections `01`–`05` copy, staggered reveals, asymmetric Focus hierarchy, Ruled Clinical Record, symmetrical 3-column Connect grid, stealth `rishabhkrm` search signature), `noindex` UPI QR page (`?am=&tn=`, PNG export, stealth BHIM scan tip), dual-exit `404.html` (`#notfound-path`, `Return to Portfolio`, `Main Link Hub ↗`), PWA manifest, and crawl directives.
- `css/` (`tokens.css`, `base.css`, `layout.css`, `components.css`, `upi.css`) — Monochrome Light (`#FFFFFF`) / Obsidian Dark (`#070708`) tokens with unified single-accent **Brass** (`--accent`: `#8C6314` light / `#D5A848` dark via `color-mix()`, `--status-active` green restricted to the 6px `Active` dot), fluid `--step-*` scale, self-hosted `@font-face` (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`, `RKMHand`), View Transition rules (no `will-change: clip-path`), zero tap-highlight + `:active` feedback, GPU-composited 120fps motion pack, dark-mode map harmonization, and `prefers-reduced-motion` & print fallbacks.
- `js/` (`theme-init.js`, `theme.js`, `nav.js`, `interactions.js`, `qr.js`, `upi.js`, `main.js`) — FOUC-free OS-matching theme controller (`rkm-theme`, `.js-reveal`, `#FFFFFF`/`#070708` `theme-color`), hardened radial View Transition theme switch (`vtToken`, standalone opacity fade, cross-tab `storage` & BFCache `pageshow` sync), 5-section scroll-spy/`pointerdown`-dismissed drawer nav, rAF-throttled `#scroll-progress` & clamped auto-fading mobile Back-to-Top, portrait fallback, `vt-running`-guarded 3D portrait plate tilt parallax, `#college-card` hover/pin-in-place/`.is-modal` controller (`navigator.onLine`-guarded `rAF`-deferred `360×148` map iframe, click-only focus move, `pointerdown` close), one-shot `#atlas` route draw & stop-map sync, accessible `#copy-status`, Brass-synced self-hosted ISO/IEC 18004 QR renderer (`Newsreader`), hardened UPI logic (Android-only `upi://` gating, `inert` `#custom-drawer`, async-safe PNG export), and `main.js` bootstrap (`#current-year`, `#notfound-path` via `textContent`).
- `assets/` — `icons/favicon.png` (256x256), `img/current-me.jpg`, `fonts/` (`newsreader-latin.woff2`, `newsreader-latin-italic.woff2`, `plus-jakarta-sans-latin.woff2`, `jetbrains-mono-latin.woff2`, `rishabhkrm.woff2`, `FONT-LICENSE.txt`; `ttf` gitignored), plus `.gitkeep` placeholders.
- `.github/workflows/deploy.yml` & `.github/scripts/generate-og.mjs` — Assembles `_site/`, generates `og-preview.jpg` (800x800), `og-banner.jpg` (1200x630), PWA icons + circular brass-ringed `favicon-tab.png` (64x64), responsive `portrait-{400,800}.{avif,webp}`, `portrait-800.jpg`, `portrait-168.{avif,webp}`, `avatar-76.{avif,webp}`, wraps built `_site/*.html` targets in `<picture>`, and rewrites `<link rel="icon">` to `favicon-tab.png`.
- `.githooks/pre-commit` & `.githooks/update-tree.awk` — Auto-updates `<!-- TREE:START/END -->` in `README.md` from `git ls-files`.

## Env / Secrets (Names Only)

None (uses GitHub Actions `permissions: contents: read, pages: write, id-token: write` for GitHub Pages deployment).

## Current State & Quirks

- **Latest Tag:** `v2.1.0` (rolling tag for README badge; single rolling tag policy—keep only latest `v*`, never `git push --tags`).
- **Deploy Trigger:** Push to `main` (or `workflow_dispatch`) builds `_site/` cleanly without committing artifacts back to `main`; includes single-accent Brass palette, radial View Transition, lazy-loaded PDUGMC institution card, NEET-UG 2019 metadata, and dual-exit `404.html`.
- **Cross-Repo Dependency:** Keep `assets/icons/favicon.png` exact (`my-links` pulls it); keep `site.webmanifest` `"display": "browser"` untouched.
- **Offline vs Live Paths:** `index.html` and `upi.html` use `./` relative `defer` scripts & inline `#india-map-outline` for offline `file://`; `404.html` uses root-relative `/...` paths.

## Next Up (Queue)

- Update `index.html` (`JSON-LD` & `#atlas`), `site.webmanifest`, and `.github/scripts/generate-og.mjs` labels together on residency/degree milestones.

## Licensing & Headers

- **License & Carve-Outs:** All Rights Reserved (no root `LICENSE`); personal handwriting font `rishabhkrm.woff2`/`.ttf` carries explicit `assets/fonts/FONT-LICENSE.txt`, while sibling webfonts keep their SIL OFL terms.
- **Headers:** Every new first-party source file (`.js`, `.mjs`, `.css`, `.html`; skip `.githooks/*`) must carry the 7-bit ASCII 2-line `Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | All Rights Reserved` + `https://github.com/rishabhkrmahato/rishabhkrmahato.github.io` header (lines 2–3 after `<!DOCTYPE html>` for HTML).
