// Generates print-ready business cards + flyer (HTML -> PDF/PNG) for JoCo Manufacturing.
// Usage: cd print && npm install && node build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import QRCode from 'qrcode';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'files');
mkdirSync(out, { recursive: true });

const SITE = 'jocomanufacturing.com';
const C = {
  copper: '#b1551f', copperDeep: '#8a3f15', copperBright: '#d4691e',
  charcoal: '#1a1612', charcoal2: '#2a241e', bone: '#f4ede0', bone2: '#e8dfcd', hivis: '#f5c518',
};

const qrDark = await QRCode.toString(`https://${SITE}/`, {
  type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: C.charcoal, light: '#0000' },
});
const qrLight = await QRCode.toString(`https://${SITE}/`, {
  type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: C.charcoal, light: C.bone },
});

const fonts = `<link href="https://fonts.googleapis.com/css2?family=Anton&family=Work+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">`;

const glyph = (size, bg = C.copper, fg = C.charcoal) => `
  <div style="width:${size};height:${size};background:${bg};color:${fg};display:grid;place-items:center;
    font-family:Anton;font-size:calc(${size} * .5);letter-spacing:.02em;clip-path:polygon(0 0,100% 0,100% 78%,78% 100%,0 100%);">JC</div>`;

const topo = (stroke, opacity = .35) => `
  <svg class="topo" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true" style="opacity:${opacity}">
    <g fill="none" stroke="${stroke}" stroke-width=".6">
      <path d="M0,170 Q60,150 120,160 T240,140 T400,150"/>
      <path d="M0,140 Q60,110 120,128 T240,105 T400,118"/>
      <path d="M0,110 Q60,72 120,95 T240,70 T400,86"/>
      <path d="M0,80 Q60,36 120,60 T240,36 T400,54"/>
      <path d="M0,50 Q60,6 120,28 T240,4 T400,22"/>
    </g>
  </svg>`;

/* ---------------- BUSINESS CARD ----------------
   Trim 3.5in x 2in, 0.125in bleed each side -> 3.75 x 2.25in page.
   Safe area: 0.125in inside trim (0.25in from page edge). */
const cardCss = `
  @page { size: 3.75in 2.25in; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  body { font-family:'Work Sans',sans-serif; }
  .card { width:3.75in; height:2.25in; position:relative; overflow:hidden; page-break-after:always; }
  .safe { position:absolute; inset:.25in; }
  .topo { position:absolute; inset:0; width:100%; height:100%; }
  .mono { font-family:'JetBrains Mono',monospace; }
`;

const cardFront = `
<div class="card" style="background:${C.charcoal};color:${C.bone}">
  ${topo(C.copper, .45)}
  <div style="position:absolute;left:0;right:0;bottom:0;height:.42in;background:${C.copper}"></div>
  <div class="safe" style="display:flex;flex-direction:column;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:.12in">
      ${glyph('.5in')}
      <div>
        <div style="font-family:Anton;font-size:20pt;line-height:.95;letter-spacing:.01em;text-transform:uppercase">JoCo<br>Manufacturing</div>
      </div>
    </div>
    <div>
      <div style="font-family:Anton;font-size:12.5pt;text-transform:uppercase;letter-spacing:.03em;line-height:1">
        Welding <span style="color:${C.copperBright}">&amp;</span> Fabrication
      </div>
      <div class="mono" style="font-size:6pt;letter-spacing:.14em;color:${C.bone2};margin-top:.05in;opacity:.85">
        12 YRS · 2G / 3G / 4G CERTIFIED · MOBILE
      </div>
      <div class="mono" style="font-size:6.3pt;font-weight:700;letter-spacing:.12em;color:${C.charcoal};margin-top:.11in">
        SAFFORD, AZ · COPPER CORRIDOR
      </div>
    </div>
  </div>
</div>`;

const cardBack = `
<div class="card" style="background:${C.bone};color:${C.charcoal}">
  <div style="position:absolute;left:0;top:0;bottom:0;width:.36in;background:${C.copper}"></div>
  <div class="safe" style="left:.5in;display:grid;grid-template-columns:1fr auto;gap:.12in">
    <div style="display:flex;flex-direction:column;justify-content:space-between">
      <div>
        <div class="mono" style="font-size:5.6pt;font-weight:700;letter-spacing:.16em;color:${C.copperDeep}">WE WELD</div>
        <div style="font-family:Anton;font-size:9.6pt;text-transform:uppercase;line-height:1.18;margin-top:.03in">
          Small Jobs &amp; Repairs<br>Fences &amp; Gates<br>Trailers<br>Custom Fab
        </div>
      </div>
      <div style="font-size:7.2pt;line-height:1.35">
        <div><b>Josephine</b> <span class="mono">(928) 875-5058</span></div>
        <div><b>Levario</b> <span class="mono">(928) 322-6084</span></div>
        <div style="font-size:6.4pt;margin-top:.02in">joco457535@gmail.com</div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;justify-content:space-between;align-items:center;width:.82in">
      <div style="width:.82in;height:.82in">${qrDark}</div>
      <div class="mono" style="font-size:5pt;font-weight:700;letter-spacing:.02em;text-align:center;line-height:1.3">
        ${SITE.toUpperCase()}
      </div>
    </div>
  </div>
</div>`;

const cardHtml = `<!doctype html><html><head><meta charset="utf-8">${fonts}<title>JoCo Business Card</title><style>${cardCss}</style></head>
<body>${cardFront}${cardBack}</body></html>`;

/* 10-up letter sheet for home printing on perforated card stock (Avery 8371/5371 layout: 2 cols x 5 rows,
   3.5x2 cards, 0.75in side margins, 0.5in top/bottom). Back sheet is mirrored horizontally for duplex. */
const sheet = (face, mirror) => {
  const inner = face.replace('class="card"', 'class="card in-sheet"');
  const cells = Array.from({ length: 10 }, () => `<div class="cell">${inner}</div>`).join('');
  return `<div class="sheet ${mirror ? 'mirror' : ''}">${cells}</div>`;
};
const sheetHtml = `<!doctype html><html><head><meta charset="utf-8">${fonts}<title>JoCo Cards 10-up</title><style>
  ${cardCss}
  @page { size: 8.5in 11in; margin: 0; }
  .sheet { width:8.5in; height:11in; padding:.5in .75in; display:grid; grid-template-columns:3.5in 3.5in;
    grid-template-rows:repeat(5,2in); page-break-after:always; }
  .cell { width:3.5in; height:2in; overflow:hidden; position:relative; outline:.2pt dashed #bbb; }
  .cell .card { position:absolute; left:-.125in; top:-.125in; page-break-after:auto; }
</style></head><body>${sheet(cardFront)}${sheet(cardBack)}</body></html>`;

/* ---------------- FLYER (US Letter, light background for cheap printing) ---------------- */
const tabs = Array.from({ length: 8 }, () => `
  <div class="tab"><div class="tab-in">
    <b>JoCo Welding</b><br><span class="mono">(928) 875-5058</span><br><span class="mono small">${SITE}</span>
  </div></div>`).join('');

const svc = (n, title, body) => `
  <div class="svc">
    <div class="svc-n mono">${n}</div>
    <div><h3>${title}</h3><p>${body}</p></div>
  </div>`;

const flyerHtml = `<!doctype html><html><head><meta charset="utf-8">${fonts}<title>JoCo Welding Flyer</title><style>
  @page { size: 8.5in 11in; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  html,body { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  body { font-family:'Work Sans',sans-serif; color:${C.charcoal}; }
  .mono { font-family:'JetBrains Mono',monospace; }
  .page { width:8.5in; height:11in; position:relative; overflow:hidden; background:#fff; display:flex; flex-direction:column; }
  .head { background:${C.charcoal}; color:${C.bone}; padding:.5in .5in .35in; position:relative; overflow:hidden; }
  .topo { position:absolute; inset:0; width:100%; height:100%; }
  .brand { display:flex; align-items:center; gap:.14in; position:relative; }
  .brand-name { font-family:Anton; font-size:20pt; text-transform:uppercase; letter-spacing:.02em; line-height:1; }
  .brand-sub { font-size:7.5pt; letter-spacing:.2em; color:${C.bone2}; margin-top:.04in; }
  h1 { font-family:Anton; font-weight:400; text-transform:uppercase; font-size:62pt; line-height:.92; margin-top:.28in; position:relative; }
  h1 em { font-style:normal; color:${C.copperBright}; }
  .lede { font-size:13pt; margin-top:.16in; max-width:6.6in; color:${C.bone2}; position:relative; line-height:1.4; }
  .stripe { background:${C.copper}; color:${C.charcoal}; padding:.12in .5in; font-size:9pt; font-weight:700; letter-spacing:.16em;
    display:flex; justify-content:space-between; }
  .body { padding:.32in .5in .2in; display:grid; grid-template-columns:1fr 1fr; gap:.2in .3in; }
  .svc { display:flex; gap:.14in; border-top:2.5pt solid ${C.charcoal}; padding-top:.1in; }
  .svc-n { font-size:10pt; font-weight:700; color:${C.copper}; padding-top:.04in; }
  .svc h3 { font-family:Anton; font-weight:400; font-size:19pt; text-transform:uppercase; line-height:1.05; }
  .svc p { font-size:10pt; line-height:1.4; margin-top:.04in; color:#3d352d; }
  .cta { margin:.08in .5in 0; border:2.5pt solid ${C.charcoal}; display:grid; grid-template-columns:1fr auto; }
  .cta-l { padding:.16in .22in; }
  .cta-k { font-size:8pt; font-weight:700; letter-spacing:.18em; color:${C.copperDeep}; }
  .phones { display:flex; gap:.35in; margin-top:.06in; }
  .phone b { display:block; font-size:9pt; text-transform:uppercase; letter-spacing:.08em; }
  .phone span { font-family:Anton; font-size:24pt; letter-spacing:.01em; }
  .meta { font-size:9.5pt; margin-top:.06in; color:#3d352d; }
  .cta-r { background:${C.bone}; border-left:2.5pt solid ${C.charcoal}; padding:.14in; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.05in; }
  .qr { width:1.05in; height:1.05in; }
  .cta-r .mono { font-size:6.5pt; font-weight:700; letter-spacing:.06em; }
  .tabs { margin-top:auto; display:grid; grid-template-columns:repeat(8,1fr); border-top:1pt dashed #777; height:1.7in; }
  .tab { border-right:1pt dashed #777; position:relative; }
  .tab:last-child { border-right:none; }
  .tab-in { position:absolute; left:50%; top:50%; width:1.6in; transform:translate(-50%,-50%) rotate(-90deg);
    text-align:center; font-size:8.5pt; line-height:1.3; }
  .tab-in .small { font-size:6.5pt; }
  .scissors { position:absolute; bottom:1.62in; left:.15in; font-size:9pt; color:#777; background:#fff; padding:0 .04in; }
</style></head><body>
<div class="page">
  <div class="head">
    ${topo(C.copper, .35)}
    <div class="brand">
      ${glyph('.62in')}
      <div><div class="brand-name">JoCo Manufacturing</div><div class="brand-sub mono">WELDING · FABRICATION · SAFFORD, AZ</div></div>
    </div>
    <h1>Broke it?<br><em>We weld it.</em></h1>
    <p class="lede">No job too small. Shop work or we come to you &mdash; 12 years on the torch, certified 2G / 3G / 4G. MIG, TIG &amp; stick on steel, stainless, aluminum and pipe.</p>
  </div>
  <div class="stripe mono"><span>SMALL JOBS WELCOME</span><span>MOBILE SERVICE · 50 MI RADIUS</span><span>FREE ESTIMATES</span></div>
  <div class="body">
    ${svc('01', 'Small Welding Jobs', 'Cracked brackets, broken hinges, equipment repairs, ag &amp; ranch fixes. Bring it by or we&rsquo;ll come out.')}
    ${svc('02', 'Fences &amp; Gates', 'Security fencing, drive-through gates, livestock panels, pipe fence, and repairs.')}
    ${svc('03', 'Trailers', 'Trailer repair, hitches, ramps, frames, fenders, and custom utility trailer builds.')}
    ${svc('04', 'Custom Fab', 'Racks, tank stands, brackets, pump stands, one-off builds &mdash; if it&rsquo;s metal, we can make it.')}
  </div>
  <div class="cta">
    <div class="cta-l">
      <div class="cta-k mono">CALL FOR A FREE ESTIMATE</div>
      <div class="phones">
        <div class="phone"><b>Josephine</b><span>(928) 875-5058</span></div>
        <div class="phone"><b>Levario</b><span>(928) 322-6084</span></div>
      </div>
      <div class="meta">joco457535@gmail.com &nbsp;·&nbsp; Safford · Thatcher · Pima · Clifton · Morenci · Willcox</div>
    </div>
    <div class="cta-r"><div class="qr">${qrLight}</div><div class="mono">${SITE.toUpperCase()}</div></div>
  </div>
  <div style="height:.22in"></div>
  <div class="tabs">${tabs}</div>
  <div class="scissors">✂</div>
</div>
</body></html>`;

/* ---------------- RENDER ---------------- */
const files = {
  'business-card.html': cardHtml,
  'business-cards-10up-letter.html': sheetHtml,
  'flyer-letter.html': flyerHtml,
};
for (const [name, html] of Object.entries(files)) writeFileSync(path.join(out, name), html);

const browser = await chromium.launch();
const page = await browser.newPage();
async function render(name, pdfOpts, shots) {
  await page.goto('file://' + path.join(out, name));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.pdf({ path: path.join(out, name.replace('.html', '.pdf')), printBackground: true, preferCSSPageSize: true, ...pdfOpts });
  for (const s of shots) await s();
}
// Business card
await page.setViewportSize({ width: 360, height: 216 });
await render('business-card.html', {}, [async () => {
  const cards = await page.$$('.card');
  // Preview PNGs cropped to trim size (bleed removed) at 2x
  const ctx = await browser.newContext({ deviceScaleFactor: 4, viewport: { width: 360, height: 216 } });
  const p = await ctx.newPage();
  await p.goto('file://' + path.join(out, 'business-card.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const els = await p.$$('.card');
  for (const [i, el] of els.entries()) {
    const b = await el.boundingBox();
    await p.screenshot({ fullPage: true, path: path.join(out, `business-card-${i ? 'back' : 'front'}.png`),
      clip: { x: b.x + 12, y: b.y + 12, width: b.width - 24, height: b.height - 24 } });
  }
  await ctx.close();
  void cards;
}]);
await render('business-cards-10up-letter.html', {}, []);
// Flyer
const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 816, height: 1056 } });
const fp = await ctx.newPage();
await fp.goto('file://' + path.join(out, 'flyer-letter.html'));
await fp.evaluate(() => document.fonts.ready);
await fp.waitForTimeout(300);
await fp.screenshot({ path: path.join(out, 'flyer-preview.png'), fullPage: false });
await render('flyer-letter.html', {}, []);
await browser.close();
console.log('Wrote', Object.keys(files).length, 'designs to', out);
