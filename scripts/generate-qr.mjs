import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import QRCode from 'qrcode';

const rawUrl = process.argv[2]?.trim();

let parsedUrl;
try {
  if (!rawUrl) {
    throw new Error('empty');
  }
  parsedUrl = new URL(rawUrl);
  if (
    (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') ||
    !parsedUrl.hostname
  ) {
    throw new Error('invalid');
  }
} catch {
  console.error(
    'Укажи корректный URL, например: npm run qr -- "https://<username>.github.io/<repo>/"',
  );
  process.exit(1);
}

const url = parsedUrl.toString();

const outDir = resolve(process.cwd(), 'qr-output');
await mkdir(outDir, { recursive: true });

const qrOptions = {
  errorCorrectionLevel: 'H',
  margin: 4,
  color: {
    dark: '#09090b',
    light: '#ffffff',
  },
};

const svgMarkup = await QRCode.toString(url, {
  ...qrOptions,
  type: 'svg',
});

await writeFile(resolve(outDir, 'gift-qr.svg'), svgMarkup, 'utf8');
await QRCode.toFile(resolve(outDir, 'gift-qr.png'), url, {
  ...qrOptions,
  width: 2048,
});

const escapedUrl = url
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const printCardHtml = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Открытка с QR-кодом</title>
    <style>
      @page {
        size: A6 portrait;
        margin: 10mm;
      }
      * {
        box-sizing: border-box;
      }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #f4f4f5;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #18181b;
        padding: 24px;
      }
      .card {
        width: 100%;
        max-width: 360px;
        background: #ffffff;
        border: 1px solid #e4e4e7;
        border-radius: 20px;
        padding: 28px 24px 24px;
        text-align: center;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.06);
      }
      .eyebrow {
        font-size: 11px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #71717a;
        margin: 0 0 10px;
      }
      h1 {
        font-family: Georgia, "Times New Roman", serif;
        font-size: 24px;
        font-weight: 500;
        margin: 0 0 18px;
      }
      .qr-box {
        width: 220px;
        height: 220px;
        margin: 0 auto 18px;
        padding: 10px;
        border: 1px solid #f4f4f5;
        border-radius: 14px;
        background: #ffffff;
      }
      .qr-box svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .subtitle {
        font-size: 13px;
        line-height: 1.5;
        color: #52525b;
        margin: 0 0 22px;
      }
      .code-line {
        border-top: 1px dashed #d4d4d8;
        padding-top: 14px;
        font-size: 12px;
        color: #71717a;
      }
      .handwrite {
        margin-top: 18px;
        border-bottom: 1px solid #a1a1aa;
        height: 22px;
      }
      .url-note {
        margin-top: 14px;
        font-size: 10px;
        color: #a1a1aa;
        word-break: break-all;
      }
      @media print {
        body {
          background: #ffffff;
          padding: 0;
        }
        .card {
          box-shadow: none;
          border-color: #d4d4d8;
        }
      }
    </style>
  </head>
  <body>
    <article class="card">
      <p class="eyebrow">Цифровой сюрприз</p>
      <h1>Отсканируй меня</h1>
      <div class="qr-box">${svgMarkup}</div>
      <p class="subtitle">Откроется 31 декабря.<br />Сохрани страницу в закладки.</p>
      <div class="code-line">
        Кодовое слово для входа:
        <div class="handwrite"></div>
      </div>
      <div class="url-note">${escapedUrl}</div>
    </article>
  </body>
</html>
`;

await writeFile(resolve(outDir, 'print-card.html'), printCardHtml, 'utf8');

console.log(`QR-коды сгенерированы для: ${url}`);
console.log(`- ${resolve(outDir, 'gift-qr.svg')} (вектор)`);
console.log(`- ${resolve(outDir, 'gift-qr.png')} (2048x2048 для печати)`);
console.log(`- ${resolve(outDir, 'print-card.html')} (готовая карточка — открой в браузере и нажми Ctrl+P)`);
