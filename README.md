<div align="center">

<img src="assets/icons/favicon.png" width="84" height="84" alt="rishabhkrmahato.github.io" />

# rishabhkrmahato.github.io

Personal and professional medical website of<br>
**Dr. Rishabh Kumar Mahato** (`MBBS` · `GMC Reg. G-107873`),<br>
built with zero-build-step vanilla <kbd>HTML</kbd>, <kbd>CSS</kbd>, and <kbd>JavaScript</kbd><br>
and deployed to <kbd>GitHub Pages</kbd> via <kbd>GitHub Actions</kbd> (<kbd>Node.js 24</kbd>).

</div>

---

## Repository Skeleton [![Version](https://img.shields.io/github/v/tag/rishabhkrmahato/rishabhkrmahato.github.io?label=&color=0F766E&style=flat-square)](https://github.com/rishabhkrmahato/rishabhkrmahato.github.io/tags)

<!-- TREE:START -->
<details>
<summary><strong>Repository Tree</strong> · 32 tracked files (auto-updated on commit)</summary>

```text
rishabhkrmahato.github.io/
├── 404.html
├── AI_CONTEXT.md
├── index.html
├── README.md
├── robots.txt
├── site.webmanifest
├── sitemap.xml
├── upi.html
├── .githooks/
│   ├── pre-commit
│   └── update-tree.awk
├── .github/
│   ├── scripts/
│   │   └── generate-og.mjs
│   └── workflows/
│       └── deploy.yml
├── assets/
│   ├── docs/  (placeholder)
│   ├── fonts/
│   │   ├── FONT-LICENSE.txt
│   │   ├── jetbrains-mono-latin.woff2
│   │   ├── newsreader-latin-italic.woff2
│   │   ├── newsreader-latin.woff2
│   │   ├── plus-jakarta-sans-latin.woff2
│   │   └── rishabhkrm.woff2
│   ├── icons/
│   │   └── favicon.png
│   └── img/
│       ├── gallery/  (placeholder)
│       └── current-me.jpg
├── css/
│   ├── base.css
│   ├── components.css
│   ├── layout.css
│   ├── tokens.css
│   └── upi.css
├── data/  (placeholder)
├── js/
│   ├── interactions.js
│   ├── main.js
│   ├── nav.js
│   ├── qr.js
│   ├── theme-init.js
│   ├── theme.js
│   └── upi.js
└── pages/  (placeholder)
```
</details>
<!-- TREE:END -->

## Quick Maintenance Guide

- **Two-file media workflow:**<br>
  Only `assets/img/current-me.jpg` (4:5 portrait) and `assets/icons/favicon.png` (256×256 PNG) need manual updating.

  On every push to `main`, GitHub Actions automatically generates two fast baseline-JPEG social cards and three PWA icons without committing back to `main`:

  - `assets/img/og-preview.jpg` (`800×800` minimal square) — used by `og:image` for WhatsApp Mobile/PC, Telegram, and LinkedIn.
  - `assets/img/og-banner.jpg` (`1200×630` minimal banner) — used by `twitter:image` for X / Twitter large cards.
  - `assets/icons/icon-192.png`, `icon-512.png`, and `icon-maskable-512.png` — auto-generated from `favicon.png` into `_site/assets/icons/` for `site.webmanifest`.

- **Auto-updating tree & version badge:**<br>
  A local pre-commit hook (`.githooks/pre-commit`) refreshes the `Repository Tree` above automatically on commit whenever tracked files are added, renamed, or deleted *(enable once per clone with `git config core.hooksPath .githooks`)*.

  Tag any commit (`v1.5.4`, `v1.6`, etc.) and push tags to update the live version badge automatically.

- **Theme auto-match, palette & transitions:** Light/dark theme auto-matches the visitor's OS/browser `prefers-color-scheme` on first visit until toggled manually (`rkm-theme`) with a hardened radial View Transition theme switch; edit colors or tokens in `css/tokens.css` only (unified single-accent **Brass** via `--accent` and `color-mix()`, with green reserved for the 6px `Active` dot).

- **Edit wording, timeline, or credentials:** Edit `index.html` only (including the hero's deferred-load `#college-card` PDUGMC Google Maps institution card).

- **Add new features later:**<br>
  Add a matching CSS file in `css/`, JS module in `js/`, data file in `data/`, or standalone page in `pages/` without bloating `index.html`.

- **Local preview:**<br>
  Double-click `index.html` or `upi.html` directly in Chrome or Edge — all scripts (including the self-hosted `js/qr.js` renderer) use standard `defer` tags so both pages work completely offline (`file://`) and live on GitHub Pages without a build step<br>
  *(dual-exit `404.html` displays missing paths and links back to `/` or `drrkm.pages.dev`, using root-relative `/...` paths for live GitHub Pages)*.

- **Edit UPI details or styling:**<br>
  Update `UPI_ID`, `PAYEE_NAME`, or `DEFAULT_NOTE` in `js/upi.js` and page styles in `css/upi.css` *(supports `?am=&tn=` URL parameters, e.g., `/upi?am=500&tn=Note`)*.

## Long-Term Update Checkpoints

> Use this checklist as my career evolves from postgraduate preparation to residency and independent clinical practice:

### 1. Photos & Branding *(Anytime)*

- [ ] **`assets/img/current-me.jpg` (`4:5` portrait):**<br>
  Updates the Hero portrait (`index.html`), UPI avatar (`upi.html`), and auto-rebuilds both social cards (`og-preview.jpg` and `og-banner.jpg`) on push.

- [ ] **`assets/icons/favicon.png` (`256×256` PNG):**<br>
  Updates the browser tab icon, Apple touch icon, PWA icon (`site.webmanifest`), and sticky header avatar across `index.html`, `upi.html`, and `404.html`.

### 2. New Degree, Residency, or City Change

- [ ] **`index.html`:**<br>
  Update `<title>`, `<meta name="description">`, `og:*` / `twitter:*` tags, `JSON-LD` (`alumniOf` / `address`), sticky header subtitle, Hero eyebrow/intro/registration strip, `#about` prose & vertical timeline, `#atlas` Life Journey Atlas Plate (`01`–`04` chapters & trajectory arcs), and `#credentials` record (`Postgraduate Residency`, certifications, publications).

- [ ] **`404.html` & `upi.html`:**<br>
  Update header subtitles / `<title>` / `description` if your medical title or registration details change.

- [ ] **`site.webmanifest` & `.github/scripts/generate-og.mjs`:**<br>
  Update `name` / `description` in `site.webmanifest` and the `RKM · MBBS` / `MBBS` labels in `generate-og.mjs` *(plus the footer and `og:image:alt` in `index.html`)* when adding postgraduate credentials (e.g., `M.S.` / `MD`).

- [ ] **Sibling repos:**<br>
  Sync `Main quest` in `rishabhkrmahato/README.md` and add any new shortcuts (e.g., `/cv`, `/li`) in `my-links/_redirects`.

### 3. Clinical Practice, Publications & Contact Changes

- [ ] **`#connect` in `index.html`:**<br>
  Update the clinical consultation notice, location/hospital details, or uncomment the LinkedIn / ORCID templates *(and add clinic/appointment links once practicing)*.

- [ ] **`assets/docs/` & `assets/img/gallery/`:**<br>
  Store CV PDFs, certificates, or clinical journey photos in their folders *(linking any new subpages from `pages/` and `data/`)*.

- [ ] **`js/upi.js`:**<br>
  Update `UPI_ID`, `PAYEE_NAME`, or `DEFAULT_NOTE` if your payment handle changes.

---

## License

Source code, personal media, and `assets/fonts/rishabhkrm.woff2` are **All Rights Reserved** (public for reference only — see [`assets/fonts/FONT-LICENSE.txt`](./assets/fonts/FONT-LICENSE.txt)). Sibling third-party webfonts in `assets/fonts/` remain under their own original licenses.
