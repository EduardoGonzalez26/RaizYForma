import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(__dirname, '..', 'src');

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);

const executablePath = chromeCandidates.find((candidate) => fs.existsSync(candidate));

if (!executablePath) {
  throw new Error('No se encontró Chrome o Edge. Define CHROME_PATH.');
}

const docs = [
  {
    id: 'cliente',
    html: 'cliente.html',
    pdf: path.resolve(__dirname, '..', 'cliente', 'Reglas-de-Negocio_Raiz-y-Forma.pdf'),
    footerLeft: 'Raíz y Forma · Reglas del negocio y requerimientos',
    footerColor: '#8b887f',
    footerBorder: '#e6dfd2',
    margin: { top: '16mm', bottom: '17mm', left: '17mm', right: '17mm' },
  },
  {
    id: 'interno',
    html: 'interno.html',
    pdf: path.resolve(__dirname, '..', 'interno', 'Plan-Fase-1_Raiz-y-Forma.pdf'),
    footerLeft: 'Webi · Plan de desarrollo Fase 1 · Documento interno',
    footerColor: '#7b828d',
    footerBorder: '#e3e6ea',
    margin: { top: '16mm', bottom: '17mm', left: '17mm', right: '17mm' },
  },
];

const requested = process.argv.slice(2);
const selected = requested.length ? docs.filter((doc) => requested.includes(doc.id)) : docs;

if (!selected.length) {
  throw new Error('Documento no reconocido. Usa: cliente, interno o ambos.');
}

function footerTemplate(doc) {
  return `
    <div style="width:100%; padding:0 ${doc.margin.left}; font-family: 'Segoe UI', Arial, sans-serif; font-size:7pt; color:${doc.footerColor};">
      <div style="display:flex; justify-content:space-between; align-items:center; border-top:0.5pt solid ${doc.footerBorder}; padding-top:2.6mm;">
        <span>${doc.footerLeft}</span>
        <span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span>
      </div>
    </div>`;
}

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
});

try {
  for (const doc of selected) {
    const page = await browser.newPage();
    await page.emulateMediaType('print');

    const url = pathToFileURL(path.join(srcDir, doc.html)).href;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => {
      const pending = Array.from(document.images).filter((image) => !image.complete);
      await Promise.all(
        pending.map(
          (image) =>
            new Promise((resolve) => {
              image.onload = resolve;
              image.onerror = resolve;
            }),
        ),
      );
    });

    fs.mkdirSync(path.dirname(doc.pdf), { recursive: true });
    await page.pdf({
      path: doc.pdf,
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: footerTemplate(doc),
      margin: doc.margin,
      preferCSSPageSize: false,
      tagged: true,
      outline: true,
    });

    const stats = fs.statSync(doc.pdf);
    console.log(`OK ${doc.id}: ${doc.pdf} (${(stats.size / 1024).toFixed(0)} KB)`);
    await page.close();
  }
} finally {
  await browser.close();
}
