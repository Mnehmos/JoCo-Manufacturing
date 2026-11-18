# Print materials

Business cards and a flyer in the site's copper/charcoal brand. Ready-to-print files are in `files/`.

| File | What it is | How to print |
|---|---|---|
| `business-card.pdf` | Front + back, 3.5×2 in with 0.125 in bleed | Upload to a print shop (Vistaprint, local printer) as a double-sided card. |
| `business-cards-10up-letter.pdf` | 10 cards per US Letter sheet, page 1 fronts / page 2 backs | Home printing on Avery 8371/5371-style perforated card stock, duplex. |
| `flyer-letter.pdf` | 8.5×11 flyer with 8 tear-off phone tabs | Print on white paper; cut the dashed lines between tabs. |
| `*.png` | Previews | — |

QR codes point to https://jocomanufacturing.com/.

## Editing

Text, phone numbers and services live in `build.mjs`. To regenerate:

```bash
cd print && npm install && node build.mjs
```
Needs Playwright with Chromium installed.
