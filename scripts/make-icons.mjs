// Builds the whole icon set from public/brand/icon.svg (the square SNAIRK icon):
//   favicon.ico            16, 32 and 48 px in one file
//   favicon-32.png         32 px, transparent corners
//   icon-192.png           192 px, transparent corners (manifest)
//   icon-512.png           512 px, transparent corners (manifest, Discord preview)
//   apple-touch-icon.png   180 px on the site's solid dark background (iOS shows transparency as black)
//   icon-maskable-512.png  512 px, the icon in the middle ~84% on the solid background (manifest, "maskable")
// Not part of the build: the files are committed. Re-run only if the icon changes.
//
//   PUPPETEER_DIR=/path/to/node_modules BROWSER=/path/to/chrome-or-edge node scripts/make-icons.mjs
//
// (puppeteer is deliberately not a project dependency.)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const BG = '#080808'; // the site's dark background, also the manifest's background_color

const dir = process.env.PUPPETEER_DIR;
const executablePath = process.env.BROWSER;
if (!dir || !executablePath) throw new Error('Set PUPPETEER_DIR and BROWSER (see the comment at the top).');
const puppeteer = createRequire(join(dir, 'x.js'))('puppeteer-core');

const svg = readFileSync(new URL('../public/brand/icon.svg', import.meta.url), 'utf8');
const out = (name) => new URL(`../public/${name}`, import.meta.url);

const browser = await puppeteer.launch({ executablePath, headless: true });
const page = await browser.newPage();

// Renders the icon at `size` px. With a background, the icon is drawn at `scale` of the canvas,
// centred on that solid colour; without one, it fills the canvas and the corners stay transparent.
async function render(size, { background = null, scale = 1 } = {}) {
  const inner = Math.round(size * scale);
  const offset = Math.round((size - inner) / 2);
  await page.setViewport({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;width:${size}px;height:${size}px;background:${background || 'transparent'}">` +
      `<div style="position:absolute;left:${offset}px;top:${offset}px;width:${inner}px;height:${inner}px">` +
      svg.replace(/width="200" height="200"/, `width="${inner}" height="${inner}"`) +
      `</div></body></html>`,
  );
  return page.screenshot({ omitBackground: !background, clip: { x: 0, y: 0, width: size, height: size } });
}

// An .ico whose entries are PNGs (supported by every browser since IE Vista-era).
function ico(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(([size, data], i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt8(0, e + 2); // no palette
    header.writeUInt8(0, e + 3); // reserved
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map(([, data]) => data)]);
}

for (const [name, size] of [
  ['favicon-32.png', 32],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  writeFileSync(out(name), await render(size));
  console.log('wrote', name);
}

writeFileSync(out('apple-touch-icon.png'), await render(180, { background: BG }));
console.log('wrote apple-touch-icon.png');

writeFileSync(out('icon-maskable-512.png'), await render(512, { background: BG, scale: 0.84 }));
console.log('wrote icon-maskable-512.png');

const sizes = [16, 32, 48];
const entries = [];
for (const size of sizes) entries.push([size, await render(size)]);
writeFileSync(out('favicon.ico'), ico(entries));
console.log('wrote favicon.ico');

await browser.close();
