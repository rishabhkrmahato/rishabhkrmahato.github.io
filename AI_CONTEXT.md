# Project: rishabhkrmahato.github.io

**Goal:** Minimalist personal medical profile website and standalone UPI QR payment utility hosted on GitHub Pages (`rishabhkrmahato.github.io`, also aliased via `drrkm.pages.dev/web` and `/upi`).

**Stack & Build:** Zero-build modular vanilla HTML/CSS/JS (`index.html`, `upi.html`, `404.html`, `css/`, `js/`), deployed via GitHub Actions (`.github/workflows/deploy.yml`) with Node.js 24 + `sharp@0.34` generating Open Graph images and PWA icons into `_site/`.

## Key Files

- `index.html`, `upi.html`, `404.html`, `site.webmanifest` — Main medical profile (canonical + `Person` JSON-LD with Rajkot `alumniOf` address, `PDUGMC` link, DataMeet SoI Life Journey Map symbol & `#journey-modal` with stealth unnamed coordinate markers & legend sync, `Profile Hub` stretched card + nested `UPI` pill, stealth `rishabhkrm` search signature, mobile right-edge Back-to-Top), `noindex` UPI QR page (`?am=&tn=`, PNG export, stealth BHIM scan tip), 404 fallback, and PWA manifest.
- `css/` (`tokens.css`, `base.css`, `layout.css`, `components.css`, `upi.css`) — Light/AMOLED-dark theme tokens, animated `theme-switch` pill slider, `RKMHand` `@font-face`, print styles, Life Journey Map modal styles (decoupled backdrop blur + choreographed routes), and responsive layouts.
- `js/` (`theme-init.js`, `theme.js`, `nav.js`, `interactions.js`, `qr.js`, `upi.js`, `main.js`) — FOUC-free OS-matching theme controller (`rkm-theme` with synchronous `theme-color` & OS auto-sync reset), scroll-spy/drawer nav & mobile Back-to-Top, portrait fallback, Life Journey Map modal & legend sync, self-hosted ISO/IEC 18004 QR renderer, and hardened UPI logic.
- `assets/` — `icons/favicon.png` (256x256 source icon), `img/current-me.jpg`, `fonts/rishabhkrm.woff2` (signature font, `ttf` gitignored), plus `.gitkeep` placeholders in `docs/`, `img/gallery/`, `data/`, `pages/`.
- `.github/workflows/deploy.yml` & `.github/scripts/generate-og.mjs` — Assembles `_site/`, builds `og-preview.jpg` (800x800), `og-banner.jpg` (1200x630), and PWA icons (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) via `sharp@0.34`.
- `.githooks/pre-commit` & `.githooks/update-tree.awk` — Auto-updates `<!-- TREE:START/END -->` in `README.md` from `git ls-files` (skips if `README.md` has unstaged edits).

## Env / Secrets (Names Only)

None (uses GitHub Actions `permissions: contents: read, pages: write, id-token: write` for GitHub Pages deployment).

## Current State & Quirks

- **Latest Tag:** `v1.6.1` (rolling tag for README badge; see `git log` for HEAD).
- **Deploy Trigger:** Every push to `main` (or `workflow_dispatch`) runs `deploy.yml`; generated OG images and PWA icons (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) live only in `_site/` (never committed back to `main`).
- **Cross-Repo Dependency:** Keep `assets/icons/favicon.png` at its exact path and `.png` extension — both `my-links` (`/_assets/favicon`) and `drrkm-app` CI pull it directly (`assets/icons/*.favicon.svg` is gitignored).
- **Offline vs Live Paths:** `index.html` and `upi.html` use `./` relative `defer` scripts & inline `<symbol id="india-map-outline">` so they work offline (`file://`), whereas `404.html` uses root-relative `/...` paths for live GitHub Pages.
- **Manifest Display Mode:** `site.webmanifest` intentionally uses `"display": "browser"` so the root site does not register a `/` WebAPK that hijacks subpath PWAs like `/de-reddit/`.
- **Git Hook Setup:** Pre-commit `README.md` tree sync requires `git config core.hooksPath .githooks` once per clone; `ideas.txt`, diff/audit `.txt` exports, `*_changes_ai.md`, and `*.diff` are gitignored.
- **Tag Policy:** Single rolling tag only (used purely for the README version badge). Keep only the latest `v*` tag locally and on `origin`; when cutting a new tag, delete all older tags locally and on `origin`, push only the new tag (`git push origin <tag>`), and never run `git push --tags`.

## Next Up (Queue)

- None queued yet — update `index.html` (`JSON-LD` & `#journey-modal`), `site.webmanifest`, and `.github/scripts/generate-og.mjs` labels together on residency/degree milestones.
