# faizalam.in — Portfolio Website & ATS CV Generation System

Personal portfolio website for **Faiz Alam** (`https://faizalam.in`) — Senior WordPress Developer, PHP Developer, and WooCommerce Specialist.

## Project Structure

- `index.html` — Semantic HTML5 portfolio website preserving layout, theme toggle, navigation, responsive design, and CV download CTAs (`[data-cv-download="pdf"]` and `[data-cv-download="docx"]`).
- `styles.css` — Responsive light/dark theme stylesheet and print-friendly layout rules.
- `cv-data.js` — Single structured source of truth (`window.FAIZ_CV_DATA`) for all CV content (Header, Summary, Technical Skills, Experience, Portfolio Websites, Projects, Education, Certifications, and Languages).
- `cv-generator.js` — Client-side CV generation engine (`window.FaizCvGenerator`) producing genuine **PDF 1.4** and **OOXML `.docx`** files with zero external dependencies.
- `script.js` — Portfolio UI interactions (theme switcher, mobile nav, skills filter, earlier-roles toggle, copy buttons, contact form, scroll reveal) and CV CTA event binding.
- `backup/script.legacy-cv.backup.js` — Backup of the previous CV generation implementation prior to this upgrade.
- `deliverables/` — Generated review copies of `Faiz_Alam_Senior_WordPress_Developer_CV.pdf` and `Faiz_Alam_Senior_WordPress_Developer_CV.docx`.

## How CV Generation Works

1. **Single Data Source (`cv-data.js`)**
   All CV sections are maintained in `window.FAIZ_CV_DATA` in `cv-data.js`. Updating a skill, role, project, education entry, or certification in `cv-data.js` updates both the PDF and DOCX exports simultaneously.

2. **ATS-Friendly PDF Generation (`FaizCvGenerator.downloadPdf()`)**
   - Generates a genuine A4 (`595.28 x 841.89 pt`) PDF 1.4 binary using built-in `Helvetica` and `Helvetica-Bold` Type1 fonts (`WinAnsiEncoding`)—ensuring 100% selectable, machine-readable text in logical reading order.
   - Uses single-column typography with clear uppercase section headings, horizontal rules, bullet lists, and automatic orphan/page-break prevention (`ensureSpace`).
   - Registers real PDF `/Annot` `/Subtype /Link` URI annotations for email (`mailto:`), portfolio, LinkedIn, GitHub, and all portfolio website URLs so links are clickable in PDF viewers.

3. **Genuine OOXML DOCX Generation (`FaizCvGenerator.downloadDocx()`)**
   - Builds a genuine OpenXML `.docx` ZIP archive (`[Content_Types].xml`, `_rels/.rels`, `word/_rels/document.xml.rels`, `word/styles.xml`, `word/document.xml`) using an internal PKZIP STORE writer with IEEE 802.3 CRC-32 checksums.
   - Uses A4 page setup (`11906 x 16838 twips`), single-column paragraphs, `Calibri` ATS-safe styles (`keepNext` on headings to avoid orphan headings), clickable `<w:hyperlink>` relationships, and zero tables, graphics, or textboxes.

4. **CTA Wiring (`script.js`)**
   - All buttons with `data-cv-download="pdf"` or `data-cv-download="docx"` in `index.html` (both in the Hero section and Experience section) bind via `addEventListener('click', ...)`—avoiding inline `onclick` handlers for Content-Security-Policy (CSP) compatibility on Nginx/Cloudflare deployments.

## Updating CV Content

1. Edit `cv-data.js` with any updated job dates, skills, or portfolio websites.
2. Bump the `?v=...` cache-busting query parameter on `cv-data.js`, `cv-generator.js`, and `script.js` inside `index.html` before uploading to production.
3. Optionally regenerate local review copies in `deliverables/` with Node.js:
   ```bash
   node -e "const fs=require('fs'); require('./cv-data.js'); require('./cv-generator.js'); fs.writeFileSync('deliverables/Faiz_Alam_Senior_WordPress_Developer_CV.pdf', Buffer.from(FaizCvGenerator.buildPdfBytes(FAIZ_CV_DATA))); fs.writeFileSync('deliverables/Faiz_Alam_Senior_WordPress_Developer_CV.docx', Buffer.from(FaizCvGenerator.buildDocxBytes(FAIZ_CV_DATA)));"
   ```
