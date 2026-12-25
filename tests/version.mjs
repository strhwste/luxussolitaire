// Kennung des Offline-Speichers = Prüfsumme aller ausgelieferten Dateien.
// `npm run stamp` schreibt sie in sw.js, `npm test` prüft, ob sie aktuell ist.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const swUrl = new URL('sw.js', root);
const LINE = /const CACHE = 'luxussolitaire-([^']*)';/;

export function versions() {
  const sw = readFileSync(swUrl, 'utf8');
  const files = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((f) => f !== './');
  const h = createHash('sha256').update(sw.replace(LINE, ''));
  for (const f of files) h.update(f).update(readFileSync(new URL(f, root)));
  return { sw, current: sw.match(LINE)[1], expected: h.digest('hex').slice(0, 12) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { sw, expected } = versions();
  writeFileSync(swUrl, sw.replace(LINE, `const CACHE = 'luxussolitaire-${expected}';`));
  console.log(`Version ${expected}`);
}
