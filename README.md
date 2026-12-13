# faizalam.in — Portfolio Website & ATS CV Generator

Personal portfolio website for **Faiz Alam** (`https://faizalam.in`) — **Senior Web Developer • Full-Stack Development • AI-Assisted Development • Cloud & Security • DevOps**.

## Folder Structure

```text
faizalam.in/
├── index.html                 # Main portfolio page & ATS CV download CTAs
├── favicon.svg                # Site icon
├── CNAME                      # Custom domain (faizalam.in) for GitHub Pages
├── robots.txt                 # Search crawler directives
├── sitemap.xml                # XML sitemap
├── README.md                  # Project documentation
├── .gitignore                 # Ignores personal original photo backups
└── assets/
    ├── css/
    │   └── styles.css         # Responsive light/dark theme & print styles
    ├── js/
    │   ├── cv-data.js         # Single source of truth (FAIZ_CV_DATA)
    │   ├── cv-generator.js    # Client-side ATS PDF 1.4 & OOXML DOCX generator
    │   └── script.js          # UI interactions, Back-to-Top & CV CTA binding
    └── images/
        ├── faiz-photo.jpg     # Profile photo
        └── favicon-share.png  # Social share icon matching favicon.svg
```

## How CV Generation Works

1. **Single Data Source (`assets/js/cv-data.js`)**
   - `window.FAIZ_CV_DATA` stores all CV sections in one structured object consumed by both the PDF and DOCX exporters.

2. **ATS-Friendly PDF Generation (`FaizCvGenerator.downloadPdf()`)**
   - Generates a genuine A4 (`595.28 x 841.89 pt`) PDF 1.4 binary using built-in `Helvetica` and `Helvetica-Bold` Type1 fonts (`WinAnsiEncoding`) for 100% selectable, ATS-parseable text.
   - Prevents orphan headings and includes clickable `/Annot` `/Subtype /Link` URI annotations for email, portfolio, LinkedIn, GitHub, and portfolio project URLs.

3. **Genuine OOXML DOCX Generation (`FaizCvGenerator.downloadDocx()`)**
   - Generates a genuine OpenXML `.docx` ZIP archive (`[Content_Types].xml`, `_rels/.rels`, `word/_rels/document.xml.rels`, `word/styles.xml`, `word/document.xml`) with A4 setup, single-column `Calibri` styles, and clickable `<w:hyperlink>` relationships.

4. **CSP-Safe CTA Wiring (`assets/js/script.js`)**
   - `data-cv-download="pdf"` and `data-cv-download="docx"` buttons bind cleanly via `addEventListener('click', ...)`.
