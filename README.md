# rishabhkrmahato.github.io

Personal and professional medical website of **Dr. Rishabh Kumar Mahato (MBBS · GMC Reg. G-107873)**, built with zero-build-step vanilla HTML, CSS, and JavaScript and deployed to GitHub Pages via GitHub Actions.

## Repository Skeleton (v1.5)

```text
rishabhkrmahato.github.io/
├── index.html                        # Main semantic HTML page
├── upi.html                          # Standalone UPI card with self-hosted RKM QR & PNG export (/upi, noindex)
├── 404.html                          # Branded fallback page (auto-served by GitHub Pages)
├── site.webmanifest                  # Web App Manifest (maskable icon & "Dr. RKM" short name)
├── README.md                         # Architecture & maintenance notes
├── .github/
│   ├── workflows/
│   │   └── deploy.yml                # Builds og-preview.jpg automatically & deploys _site to GitHub Pages
│   └── scripts/
│       └── generate-og.mjs           # Composites 1200x630 social preview card from assets/img/current-me.jpg
├── assets/
│   ├── fonts/                        # Custom web fonts (e.g. rishabhkrm.woff2)
│   ├── icons/
│   │   └── favicon.png               # Site favicon, header avatar & maskable PWA icon (256x256 PNG)
│   ├── img/
│   │   ├── current-me.jpg            # Portrait photo (4:5 ratio) — single source for Hero, UPI & OG preview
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

- **Two-file media workflow:** Only `assets/img/current-me.jpg` (4:5 portrait) and `assets/icons/favicon.png` (256×256 PNG) need manual updating. Whenever you push a new portrait, GitHub Actions automatically generates a fresh `1200×630` `og-preview.jpg` during deployment—no extra preview file to maintain or pull.
- **Change colors or Dark/Light theme:** Edit `css/tokens.css` only.
- **Edit wording, timeline, or credentials:** Edit `index.html` only.
- **Add new features later:** Add a matching CSS file in `css/`, JS module in `js/`, data file in `data/`, or standalone page in `pages/` without bloating `index.html`.
- **Local preview:** Double-click `index.html` or `upi.html` directly in Chrome or Edge — all scripts (including the self-hosted `js/qr.js` renderer) use standard `defer` tags so both pages work completely offline (`file://`) and live on GitHub Pages without a build step (`404.html` uses root-relative `/...` paths for live GitHub Pages).
- **Edit UPI details:** Update `UPI_ID`, `PAYEE_NAME`, or `DEFAULT_NOTE` in `upi.html` (supports `?am=&tn=` URL parameters, e.g., `/upi?am=500&tn=Note`).
