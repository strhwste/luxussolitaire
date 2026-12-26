// Rendert die Landschaften nach img/. Aufruf: node tools/render-scenes.mjs [name ...]
// Braucht Playwright mit Chromium und die Schrift League Gothic (SIL OFL) als FONT=/pfad/zur/datei.woff2.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SCENES } from './scenes.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const font = readFileSync(process.env.FONT).toString('base64');
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENES);
const out = new URL('../img/', import.meta.url); mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const n of names) {
  const page = await browser.newPage({ viewport: { width: 400, height: 867 }, deviceScaleFactor: 2.25 });
  await page.setContent(`<style>@font-face{font-family:Poster;src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block}#g{position:absolute;inset:0;mix-blend-mode:overlay;opacity:.34}</style>${SCENES[n]().svg()}<svg id="g" width="400" height="867"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="2.400" intercept="-.7"/><feFuncG type="linear" slope="2.400" intercept="-.7"/><feFuncB type="linear" slope="2.400" intercept="-.7"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter><rect width="400" height="867" filter="url(#gr)"/></svg>`);
  await page.evaluate(() => document.fonts.load('60px Poster')); await page.waitForTimeout(100);
  const png = (await page.screenshot()).toString('base64');
  // WebP über Canvas kodieren: volles Bild und kleine Vorschau
  for (const [suffix, w, q] of [['', 900, 0.55], ['-klein', 168, 0.75]]) {
    const b64 = await page.evaluate(async ([src, width, quality]) => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = document.createElement('canvas'); c.width = width; c.height = Math.round((width * i.height) / i.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', quality).split(',')[1]; }, [png, w, q]);
    writeFileSync(new URL(`${n}${suffix}.webp`, out), Buffer.from(b64, 'base64'));
  }
  await page.close();
}
await browser.close();
