# rishabhkrmahato.github.io

Personal and professional medical website of **Dr. Rishabh Kumar Mahato (MBBS · GMC Reg. G-107873)**, built with zero-build-step vanilla HTML, CSS, and JavaScript for GitHub Pages (`main` branch).

## Repository Skeleton (v1.4)

```text
rishabhkrmahato.github.io/
├── index.html                # Main semantic HTML page
├── upi.html                  # Standalone UPI card & QR PNG export page (/upi, noindex)
├── 404.html                  # Branded fallback page (auto-served by GitHub Pages)
├── README.md                 # Architecture & maintenance notes
├── assets/
│   ├── fonts/                # Custom fonts (e.g. rishabhkrm.woff2)
│   ├── icons/
│   │   └── favicon.png       # Site favicon & header avatar
│   ├── img/
│   │   ├── current-me.jpg    # Portrait photo (4:5 ratio)
│   │   ├── og-preview.jpg    # (Add) Social link preview — 1200x630 px
│   │   └── gallery/          # (Future) Internship & clinical journey photos
│   └── docs/                 # (Future) CV PDF, certificates, publications
├── css/
│   ├── tokens.css            # Light & Dark mode color variables, typography, radii
│   ├── base.css              # Reset, typography utilities, scroll-reveal animation
│   ├── layout.css            # Sticky header, mobile menu drawer, section rhythm, footer
│   └── components.css        # Hero, portrait frame, timeline, focus, credentials & connect cards
├── js/
│   ├── theme-init.js         # Zero-flash theme initialization (loaded in <head>)
│   ├── theme.js              # Theme toggle button & mobile theme-color sync
│   ├── nav.js                # Scroll-spy active links, header elevation & mobile menu
│   ├── interactions.js       # Copy email, portrait detection, scroll reveals & copyright year
│   └── main.js               # Module initializer
├── data/                     # (Future) JSON feeds (gallery.json, publications.json, etc.)
└── pages/                    # (Future) Dedicated subpages (gallery.html, cv.html, notes.html)
```

## Quick Maintenance Guide

- **Change colors or Dark/Light theme:** Edit `css/tokens.css` only.
- **Edit wording, timeline, or credentials:** Edit `index.html` only.
- **Update portrait or icon:** Replace `assets/img/current-me.jpg` (4:5 ratio) or `assets/icons/favicon.png` — `RKM` monogram fallbacks activate automatically if the portrait is missing.
- **Add new features later:** Add a matching CSS file in `css/`, JS module in `js/`, data file in `data/`, or standalone page in `pages/` without bloating `index.html`.
- **Local preview:** Double-click `index.html` or `upi.html` directly in Chrome or Edge — scripts use standard `defer` tags so both work offline (`file://`) and live on GitHub Pages without a build step (`404.html` uses root-relative `/...` paths for live GitHub Pages).
- **Edit UPI details:** Update `UPI_ID`, `PAYEE_NAME`, or `DEFAULT_NOTE` in `upi.html` (supports `?am=&tn=` URL parameters, e.g., `/upi?am=500&tn=Note`).
