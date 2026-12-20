import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const screenshotPath = path.join(root, 'docs/screenshots/desktop-workspace-dark.png');
const outputPath = path.join(root, 'docs/launch/social-preview.png');
const publicOutputPath = path.join(root, 'public/social-preview.png');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const screenshot = await sharp(screenshotPath)
  .extract({ left: 650, top: 0, width: 790, height: 900 })
  .resize(700, 630, { fit: 'cover', position: 'attention' })
  .png()
  .toBuffer();

const overlay = Buffer.from(`
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="seam" x1="0" x2="1">
      <stop offset="0" stop-color="#171411" stop-opacity="1"/>
      <stop offset="1" stop-color="#171411" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#f3eadd" stroke-opacity=".035" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="500" height="630" fill="#171411"/>
  <rect width="500" height="630" fill="url(#grid)"/>
  <rect x="500" width="90" height="630" fill="url(#seam)"/>
  <rect x="44" y="54" width="4" height="38" rx="2" fill="#ef5b22"/>
  <text x="64" y="83" fill="#f1e9da" font-family="Arial, sans-serif" font-size="35" font-weight="700" letter-spacing="-1.3">Query<tspan fill="#ef5b22">Forge</tspan></text>
  <text x="46" y="176" fill="#f5eee3" font-family="Arial, sans-serif" font-size="45" font-weight="700" letter-spacing="-1.5">Practice SQL.</text>
  <text x="46" y="229" fill="#f5eee3" font-family="Arial, sans-serif" font-size="45" font-weight="700" letter-spacing="-1.5">Right in your</text>
  <text x="46" y="282" fill="#ef5b22" font-family="Arial, sans-serif" font-size="45" font-weight="700" letter-spacing="-1.5">browser.</text>
  <text x="48" y="333" fill="#c5bbae" font-family="Arial, sans-serif" font-size="19">An open-source SQL practice platform</text>
  <text x="48" y="360" fill="#c5bbae" font-family="Arial, sans-serif" font-size="19">with local SQLite execution.</text>
  <rect x="46" y="418" width="186" height="35" rx="4" fill="#29231d" stroke="#5b493b"/>
  <circle cx="64" cy="435.5" r="4" fill="#e9733d"/>
  <text x="78" y="441" fill="#eadcc8" font-family="Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="1">368 SQL QUESTIONS</text>
  <text x="48" y="552" fill="#a89b89" font-family="Arial, sans-serif" font-size="13" letter-spacing="1.2">SQLITE  ·  WEBASSEMBLY  ·  LOCAL-FIRST</text>
  <path d="M48 580H238" stroke="#ef5b22" stroke-opacity=".65"/>
  <text x="48" y="607" fill="#887e72" font-family="Arial, sans-serif" font-size="12">Runs on your device. No account required.</text>
</svg>`);

await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#171411' } })
  .composite([
    { input: screenshot, left: 500, top: 0 },
    { input: overlay, left: 0, top: 0 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(outputPath);

const outputMetadata = await sharp(outputPath).metadata();
if (outputMetadata.width !== 1200 || outputMetadata.height !== 630) {
  throw new Error('Social preview must be exactly 1200x630 pixels.');
}
fs.copyFileSync(outputPath, publicOutputPath);

console.log(`Wrote ${outputPath} and ${publicOutputPath} (1200x630)`);
