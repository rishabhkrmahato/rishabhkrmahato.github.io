# Project: rishabhkrmahato.github.io

**Goal:** Minimalist personal medical profile website and standalone UPI QR payment utility hosted on GitHub Pages (`rishabhkrmahato.github.io`, also aliased via `drrkm.pages.dev/web` and `/upi`).

**Stack & Build:** Zero-build modular vanilla HTML/CSS/JS (`index.html`, `upi.html`, `404.html`, `css/`, `js/`), deployed via GitHub Actions (`.github/workflows/deploy.yml`) with Node.js 24 + `sharp` generating Open Graph images into `_site/`.

## Key Files

- `index.html`, `upi.html`, `404.html`, `site.webmanifest` — Main medical profile, `noindex` UPI QR card page (`?am=&tn=` query params, PNG card export), 404 fallback, and PWA manifest.
- `css/` (`tokens.css`, `base.css`, `layout.css`, `components.css`) — Light/AMOLED-dark theme tokens and responsive styles.
- `js/` (`theme-init.js`, `theme.js`, `nav.js`, `interactions.js`, `qr.js`, `main.js`) — FOUC-free theme toggle (`rkm-theme`), scroll-spy nav, email copy/photo reveal, and self-hosted ISO/IEC 18004 QR renderer.
- `assets/` — `icons/favicon.png` (256x256 source icon), `img/current-me.jpg`, `fonts/rishabhkrm.{ttf,woff2}`, plus `.gitkeep` placeholders in `docs/`, `img/gallery/`, `data/`, `pages/`.
- `.github/workflows/deploy.yml` & `.github/scripts/generate-og.mjs` — Assembles `_site/`, builds `og-preview.jpg` (800x800) & `og-banner.jpg` (1200x630) via `sharp`, and deploys to GitHub Pages.
- `.githooks/pre-commit` & `.githooks/update-tree.awk` — Auto-updates `<!-- TREE:START/END -->` in `README.md` from `git ls-files`.

## Env / Secrets (Names Only)

None (uses GitHub Actions `permissions: contents: read, pages: write, id-token: write` for GitHub Pages deployment).

## Current State & Quirks

- **HEAD / Tag:** `97f18f9` (`Polish README layout and ignore diff export`); latest tag `v1.5.4` (`2d13b2b`).
- **Deploy Trigger:** Every push to `main` (or `workflow_dispatch`) runs `deploy.yml`; generated `og-preview.jpg` and `og-banner.jpg` live only in `_site/` (never committed back to `main`).
- **Cross-Repo Dependency:** Keep `assets/icons/favicon.png` at its exact path and `.png` extension — both `my-links` (`/_assets/favicon`) and `drrkm-app` CI pull it directly (`assets/icons/*.favicon.svg` is gitignored).
- **Offline vs Live Paths:** `index.html` and `upi.html` use `./` relative `defer` scripts so they work offline (`file://`), whereas `404.html` uses root-relative `/...` paths for live GitHub Pages.
- **Git Hook Setup:** Pre-commit `README.md` tree sync requires `git config core.hooksPath .githooks` once per clone; `ideas.txt` is gitignored for local notes.

## Next Up (Queue)

- None queued yet — add next task here (update `index.html`, `site.webmanifest`, and `.github/scripts/generate-og.mjs` labels together on residency/degree milestones).
