# rishabhkrmahato.github.io

Personal and professional medical website of **Dr. Rishabh Kumar Mahato (MBBS · GMC Reg. G-107873)**, built with zero-build-step vanilla HTML, CSS, and JavaScript and deployed to GitHub Pages via GitHub Actions (Node.js 24).

## Repository Skeleton (v1.5.3)

```text
rishabhkrmahato.github.io/
├── index.html                        # Main semantic HTML page
├── upi.html                          # Standalone UPI card with self-hosted RKM QR & PNG export (/upi, noindex)
├── 404.html                          # Branded fallback page (auto-served by GitHub Pages)
├── site.webmanifest                  # Web App Manifest (maskable icon & "Dr. RKM" short name)
├── README.md                         # Architecture & maintenance notes
├── .github/
│   ├── workflows/
│   │   └── deploy.yml                # Builds dual OG previews automatically & deploys _site (Node 24 native)
│   └── scripts/
│       └── generate-og.mjs           # Generates 800x800 square (og-preview.jpg) + 1200x630 banner (og-banner.jpg)
├── assets/
│   ├── fonts/                        # Custom web fonts (e.g. rishabhkrm.woff2)
│   ├── icons/
│   │   └── favicon.png               # Site favicon, header avatar & maskable PWA icon (256x256 PNG)
│   ├── img/
│   │   ├── current-me.jpg            # Portrait photo (4:5 ratio) — single source for Hero, UPI & social previews
│   │   └── gallery/                  # (Future) Internship & clinical journey photos
│   └── docs/                         # (Future) CV PDF, certificates, publications
├── css/
│   ├── tokens.css                    # Light & Dark mode color variables, typography, radii
│   ├── base.css                      # Reset, typography utilities (balance/pretty), scroll-reveal animation
│   ├── layout.css                    # Sticky header, circular avatar, mobile menu drawer, section rhythm & footer
│   └── components.css                # Hero, portrait frame, timeline, focus, credentials & connect cards
├── js/
│   ├── theme-init.js                 # Zero-flash theme initialization (loaded in <head>)
│   ├── theme.js                      # Theme toggle button & mobile theme-color sync
│   ├── nav.js                        # Scroll-spy active links, header elevation & mobile menu
│   ├── interactions.js               # Copy email, portrait detection, scroll reveals & copyright year
│   ├── qr.js                         # Self-hosted ISO/IEC 18004 EC-H QR encoder & modern RKM canvas renderer
│   └── main.js                       # Module initializer
├── data/                             # (Future) JSON feeds (gallery.json, publications.json, etc.)
└── pages/                            # (Future) Dedicated subpages (gallery.html, cv.html, notes.html)
```

## Quick Maintenance Guide

- **Two-file media workflow:** Only `assets/img/current-me.jpg` (4:5 portrait) and `assets/icons/favicon.png` (256×256 PNG) need manual updating. On every push to `main`, GitHub Actions automatically generates two fast baseline-JPEG social cards from `current-me.jpg` without committing back to `main`:
  - `assets/img/og-preview.jpg` (`800×800` minimal square) — used by `og:image` for WhatsApp Mobile/PC, Telegram, and LinkedIn.
  - `assets/img/og-banner.jpg` (`1200×630` minimal banner) — used by `twitter:image` for X / Twitter large cards.
- **Change colors or Dark/Light theme:** Edit `css/tokens.css` only.
- **Edit wording, timeline, or credentials:** Edit `index.html` only.
- **Add new features later:** Add a matching CSS file in `css/`, JS module in `js/`, data file in `data/`, or standalone page in `pages/` without bloating `index.html`.
- **Local preview:** Double-click `index.html` or `upi.html` directly in Chrome or Edge — all scripts (including the self-hosted `js/qr.js` renderer) use standard `defer` tags so both pages work completely offline (`file://`) and live on GitHub Pages without a build step (`404.html` uses root-relative `/...` paths for live GitHub Pages).
- **Edit UPI details:** Update `UPI_ID`, `PAYEE_NAME`, or `DEFAULT_NOTE` in `upi.html` (supports `?am=&tn=` URL parameters, e.g., `/upi?am=500&tn=Note`).

## Long-Term Update Checkpoints

Use this checklist as my career evolves from postgraduate preparation to residency and independent clinical practice:

### 1. Photos & Branding *(Anytime)*
- **`assets/img/current-me.jpg` (`4:5` portrait):** Updates the Hero portrait (`index.html`), UPI avatar (`upi.html`), and auto-rebuilds both social cards (`og-preview.jpg` and `og-banner.jpg`) on push.
- **`assets/icons/favicon.png` (`256×256` PNG):** Updates the browser tab icon, Apple touch icon, PWA icon (`site.webmanifest`), and sticky header avatar across `index.html`, `upi.html`, and `404.html`.

### 2. New Degree, Residency, or City Change
- **`index.html`:** Update `<title>`, `<meta name="description">`, `og:*` / `twitter:*` tags, sticky header subtitle, Hero eyebrow/intro/location chip, `#about` prose & vertical timeline, and `#credentials` ledger (`Postgraduate Residency`, certifications, publications).
- **`404.html` & `upi.html`:** Update header subtitles / `<title>` / `description` if your medical title or registration details change.
- **`site.webmanifest` & `.github/scripts/generate-og.mjs`:** Update `name` / `description` in `site.webmanifest` and the `RKM · MBBS` / `MBBS` labels in `generate-og.mjs` (plus the footer and `og:image:alt` in `index.html`) when adding postgraduate credentials (e.g., `M.S.` / `MD`).
- **Sibling repos:** Sync `Main quest` in `rishabhkrmahato/README.md` and add any new shortcuts (e.g., `/cv`, `/li`) in `my-links/_redirects`.

### 3. Clinical Practice, Publications & Contact Changes
- **`#connect` in `index.html`:** Update the clinical consultation notice, location/hospital details, or uncomment the LinkedIn / ORCID templates (and add clinic/appointment links once practicing).
- **`assets/docs/` & `assets/img/gallery/`:** Store CV PDFs, certificates, or clinical journey photos in their folders (linking any new subpages from `pages/` and `data/`).
- **`upi.html`:** Update `UPI_ID`, `PAYEE_NAME`, or `DEFAULT_NOTE` if your payment handle changes.
