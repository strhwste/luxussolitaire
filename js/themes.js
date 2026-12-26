// Alles, was man sammeln kann. Zeichnungen sind selbst gebaute SVGs, damit nichts nachgeladen werden muss.

import { LANDS } from './travel.js';

export const SUIT_PATH = [
  'M50 6C38 28 10 42 10 64c0 14 10 22 21 22 7 0 12-3 15-8-1 9-5 13-11 17h30c-6-4-10-8-11-17 3 5 8 8 15 8 11 0 21-8 21-22C90 42 62 28 50 6Z',
  'M50 92C36 74 8 58 8 34 8 20 18 10 30 10c9 0 16 5 20 13 4-8 11-13 20-13 12 0 22 10 22 24 0 24-28 40-42 58Z',
  'M50 4C60 22 74 38 88 50 74 62 60 78 50 96 40 78 26 62 12 50 26 38 40 22 50 4Z',
  'M50 6c-12 0-21 9-21 20 0 7 3 12 7 16-3-1-6-2-9-2C15 40 6 49 6 61s9 21 21 21c8 0 15-4 19-11-1 11-5 19-12 24h32c-7-5-11-13-12-24 4 7 11 11 19 11 12 0 21-9 21-21s-9-21-21-21c-3 0-6 1-9 2 4-4 7-9 7-16C71 15 62 6 50 6Z',
];

const GOLD = '#c9972b';
const suitSvg = (s) => `<path d="${SUIT_PATH[s]}" fill="currentColor"/>`;
const crown = `<path d="M14 74 8 28l22 18L50 14l20 32 22-18-6 46Z" fill="${GOLD}"/><path d="M14 78h72v9H14Z" fill="${GOLD}"/><circle cx="8" cy="26" r="6" fill="${GOLD}"/><circle cx="50" cy="12" r="7" fill="currentColor"/><circle cx="92" cy="26" r="6" fill="${GOLD}"/><circle cx="50" cy="62" r="6" fill="currentColor"/><circle cx="30" cy="64" r="4" fill="#fff"/><circle cx="70" cy="64" r="4" fill="#fff"/>`;
const tiara = `<path d="M6 74C14 48 28 40 34 52 38 30 44 22 50 12c6 10 12 18 16 40 6-12 20-4 28 22-28-12-60-12-88 0Z" fill="${GOLD}"/><path d="M50 26c6 8 9 13 9 19a9 9 0 0 1-18 0c0-6 3-11 9-19Z" fill="currentColor"/><circle cx="26" cy="60" r="5" fill="currentColor"/><circle cx="74" cy="60" r="5" fill="currentColor"/><path d="M8 80c28-12 56-12 84 0" stroke="${GOLD}" stroke-width="5" fill="none"/>`;
const plume = `<path d="M8 70c22 12 62 12 84 0-4-8-12-10-18-10L70 34H32l-6 26c-6 0-14 2-18 10Z" fill="currentColor"/><path d="M28 56h45l1 8H26Z" fill="${GOLD}"/><path d="M62 56C58 30 70 10 94 8c2 20-8 38-32 48Z" fill="${GOLD}"/><path d="M63 54c6-18 14-30 28-43" stroke="#fff" stroke-width="2.5" fill="none"/>`;
const petals = (n, rx, ry, dist, fill) => Array.from({ length: n }, (_, i) => `<ellipse cx="50" cy="${50 - dist}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${(360 / n) * i} 50 50)"/>`).join('');
const flowers = [
  // Glockenblume, Rose, Tulpe, Kleeblatt
  petals(6, 11, 22, 24, '#5d55b8') + petals(6, 5, 14, 20, '#8f88e0') + '<circle cx="50" cy="50" r="9" fill="#ffd65c"/>',
  petals(5, 21, 22, 23, '#c81f45') + petals(5, 14, 15, 13, '#e8486c') + '<circle cx="50" cy="50" r="12" fill="#9c1233"/><path d="M44 50a6 6 0 1 1 6 6" stroke="#ff9fb4" stroke-width="3" fill="none"/>',
  '<path d="M50 96V56" stroke="#3b8a3f" stroke-width="6"/><path d="M50 92C30 90 22 76 20 62c16 2 28 12 30 30ZM50 92c20-2 28-16 30-30-16 2-28 12-30 30Z" fill="#4aa04e"/><path d="M24 12c8 4 12 8 16 14 2-8 6-14 10-20 4 6 8 12 10 20 4-6 8-10 16-14 6 28-4 50-26 50S18 40 24 12Z" fill="#e8622a"/><path d="M50 8c10 18 10 36 0 52-10-16-10-34 0-52Z" fill="#ff9350"/>',
  '<path d="M50 54c2 18 8 30 18 40" stroke="#2c7a3a" stroke-width="6" fill="none"/>' + [0, 90, 180, 270].map((a) => `<path d="M50 50C34 40 26 26 34 16c6-7 13-3 16 3 3-6 10-10 16-3 8 10 0 24-16 34Z" fill="#2f9145" stroke="#1f6d31" stroke-width="2" transform="rotate(${a + 45} 50 50)"/>`).join(''),
];
const cat = (fur, dark, extra) => `<path d="M18 46 16 14l22 14h24l22-14-2 32c4 8 4 14 4 18 0 20-18 30-36 30S14 84 14 64c0-4 0-10 4-18Z" fill="${fur}"/><path d="m22 24 11 8-10 9ZM78 24l-11 8 10 9Z" fill="#f2a6a6"/><path d="M44 30h12l-6 16Z" fill="${dark}"/><ellipse cx="34" cy="58" rx="6" ry="8" fill="#1d2b22"/><ellipse cx="66" cy="58" rx="6" ry="8" fill="#1d2b22"/><circle cx="36" cy="55" r="2.4" fill="#fff"/><circle cx="68" cy="55" r="2.4" fill="#fff"/><path d="M45 70h10l-5 6Z" fill="#e07a86"/><path d="M50 76c-2 6-9 6-11 2M50 76c2 6 9 6 11 2M26 70 8 66M26 75 8 78M74 70l18-4M74 75l18 3" stroke="${dark}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${extra}`;
const catCrown = `<path d="M34 24 30 4l12 9 8-13 8 13 12-9-4 20Z" fill="${GOLD}"/>`;
const catBow = '<path d="M70 20 54 8v22ZM70 20 88 8v22Z" fill="currentColor"/><circle cx="71" cy="19" r="6" fill="currentColor"/>';
const catTie = '<path d="M50 94 28 84v16ZM50 94l22-10v16Z" fill="currentColor"/><circle cx="50" cy="93" r="5" fill="currentColor"/>';

// Pixelbilder: Zeilen aus Zeichen, jedes Zeichen außer "." ist ein Bildpunkt
const pixels = (rows, ch) => {
  const n = Math.max(rows.length, rows[0].length); const u = 100 / n; const ox = (n - rows[0].length) / 2; const oy = (n - rows.length) / 2;
  let d = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (ch ? c === ch : c !== '.') d += `M${((x + ox) * u).toFixed(2)} ${((y + oy) * u).toFixed(2)}h${(u + 0.15).toFixed(2)}v${(u + 0.15).toFixed(2)}h-${(u + 0.15).toFixed(2)}z`; }));
  return d;
};
const PIXEL_SUITS = [
  ['.....#.....', '....###....', '...#####...', '..#######..', '.#########.', '###########', '###########', '###########', '.####.####.', '.....#.....', '...#####...'],
  ['.###...###.', '#####.#####', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....', '...........'],
  ['.....#.....', '....###....', '...#####...', '..#######..', '.#########.', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
  ['....###....', '...#####...', '...#####...', '....###....', '.####.####.', '###########', '###########', '.####.####.', '.....#.....', '....###....', '...#####...'],
].map((x) => pixels(x));
const pixelArt = (rows, colors) => Object.entries(colors).map(([ch, c]) => `<path d="${pixels(rows, ch)}" fill="${c}"/>`).join('');
const pixelCap = pixelArt(['..a.....b..', '.y.a...b.y.', '...aa.bb...', '..aaa.bbb..', '..aaaabbb..', '..yyyyyyy..', '..ooooooo..', '..okooko...', '..ooooooo..', '..orrrro...', '...oooo....'], { a: '#e8483f', b: '#3b7fe0', y: '#f5b82e', o: '#ffe2c2', k: '#2a2a3a', r: '#c4161c' });
const pixelQueen = pixelArt(['...y.y.y...', '...yyyyy...', '..hhhhhhh..', '.hhooooohh.', '.hokoookoh.', '.hoooooooh.', '.hoporopoh.', '.hhooooohh.', '.hh.ooo.hh.', '..vvvvvvv..', '.vvvvyvvvv.'], { y: '#f5b82e', h: '#a34b1c', o: '#ffe2c2', k: '#2a2a3a', p: '#ff9d9d', r: '#c4161c', v: '#8a4fd0' });
const pixelKing = pixelArt(['.y..y..y...', '.yy.yy.yy..', '.yyyyyyyy..', '.yryyryyr..', '.oooooooo..', '.okoooko...', '.oooooooo..', '.gggrrggg..', '.gggggggg..', '..gggggg...', '....gg.....'], { y: '#f5b82e', r: '#c4161c', o: '#ffe2c2', k: '#2a2a3a', g: '#8d95a5' });
const jester = '<path d="M50 40C40 14 20 12 10 34c-4 8-4 18-2 26 6-14 14-18 22-14 2 6 4 10 6 14Z" fill="#d8343c"/><path d="M50 40c10-26 30-28 40-6 4 8 4 18 2 26-6-14-14-18-22-14-2 6-4 10-6 14Z" fill="#2f6fd6"/><path d="M34 58C34 36 42 18 50 6c8 12 16 30 16 52Z" fill="#7d45c8"/><circle cx="8" cy="63" r="6" fill="#f5c542"/><circle cx="92" cy="63" r="6" fill="#f5c542"/><circle cx="50" cy="7" r="6" fill="#f5c542"/><ellipse cx="50" cy="70" rx="20" ry="22" fill="#fff4e4"/><path d="M30 60c12-7 28-7 40 0l-2-9c-10-5-26-5-36 0Z" fill="#f5c542"/><path d="M39 66l4 4 4-4-4-5ZM53 66l4 4 4-4-4-5Z" fill="#1d1d33"/><circle cx="50" cy="75" r="3.500" fill="#d8343c"/><path d="M36 76c6 14 22 14 28 0-6 6-22 6-28 0Z" fill="#c4161c"/>';
const owl = '<path d="M22 26c-3-8-3-14-1-20 8 6 14 8 20 8h18c6 0 12-2 20-8 2 6 2 12-1 20 6 8 8 18 8 30 0 24-14 38-36 38S14 80 14 56c0-12 2-22 8-30Z" fill="#8a6239"/><path d="M50 46c14 0 22 12 22 26s-8 20-22 20-22-6-22-20 8-26 22-26Z" fill="#e2c391"/><path d="m38 66 4 5 4-5M54 66l4 5 4-5M46 76l4 5 4-5" stroke="#8a6239" stroke-width="3" fill="none"/><circle cx="35" cy="36" r="15" fill="#fff6d8"/><circle cx="65" cy="36" r="15" fill="#fff6d8"/><circle cx="36" cy="37" r="8" fill="#1d1d33"/><circle cx="64" cy="37" r="8" fill="#1d1d33"/><circle cx="39" cy="34" r="2.600" fill="#fff"/><circle cx="67" cy="34" r="2.600" fill="#fff"/><path d="m44 44 6 12 6-12Z" fill="#f0a02c"/>';

/** Verwirbelte Farbschlieren, einmal in grober Auflösung gerechnet. Ein Standbild spart Akku. */
let swirlUrl = '';
function swirl() {
  if (swirlUrl) return swirlUrl;
  const W = 100; const H = 216; const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); const img = x.createImageData(W, H);
  const pal = [[139, 32, 48], [27, 78, 122], [20, 28, 46]];
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let u = (i - W / 2) / W; let v = (j - H / 2) / W; const d = Math.hypot(u, v);
      const a = Math.atan2(v, u) + 3.4 * Math.exp(-d * 1.3); // zur Mitte hin stärker verdreht
      u = Math.cos(a) * d * 5; v = Math.sin(a) * d * 5;
      for (let k = 1; k < 5; k++) { u += Math.sin(v * 1.1 + k * 1.7) * 0.62; v += Math.cos(u * 1.2 - k * 0.9) * 0.62; }
      const t = Math.sin(u + v * 0.6); const p = t > 0.28 ? pal[0] : t < -0.28 ? pal[1] : pal[2];
      const light = 0.86 + 0.3 * Math.abs(t) - (j % 2) * 0.05;
      img.data.set([p[0] * light, p[1] * light, p[2] * light, 255], (j * W + i) * 4);
    }
  }
  x.putImageData(img, 0, 0); swirlUrl = `url("${c.toDataURL()}")`;
  return swirlUrl;
}

const courts = (j, q, k) => (s, r) => (r === 11 ? j : r === 12 ? q : r === 13 ? k : suitSvg(s));

// ink = Farben für Pik, Herz, Karo, Kreuz; art(s, r) = Inhalt der Kartenmitte (viewBox 0 0 100 100)
export const FACES = [
  { id: 'classic', name: 'Klassisch', price: 0, bg: '#fffdf6', line: '#cfc8b4', ink: ['#14213d', '#c4161c', '#c4161c', '#14213d'], art: suitSvg },
  { id: 'four', name: 'Vier Farben', price: 30, bg: '#ffffff', line: '#c9ced6', ink: ['#111111', '#d01a24', '#0a5fc4', '#0b7a35'], art: suitSvg },
  { id: 'royal', name: 'Königshof', price: 80, bg: '#fff6de', line: '#c9972b', ink: ['#1b2447', '#a5121f', '#a5121f', '#1b2447'], art: courts(plume, tiara, crown) },
  { id: 'garden', name: 'Blumengarten', price: 120, bg: '#fffafa', line: '#e3b7c3', ink: ['#3d3696', '#b8143a', '#c9430f', '#1c6b30'], art: (s) => flowers[s] },
  { id: 'cats', name: 'Katzenbande', price: 160, bg: '#fffaf0', line: '#d9bd92', ink: ['#26304f', '#bf1d2c', '#bf1d2c', '#26304f'], art: courts(cat('#e9a04c', '#a75f1c', catTie), cat('#f4ece0', '#b7a68c', catBow), cat('#8f98a8', '#4d5564', catCrown)) },
  { id: 'pixel', name: 'Pixelkarten', secret: 'Gewinne ganz allein: ohne Tipp und ohne Zurück.', bg: '#f7f1e3', line: '#8b8478', ink: ['#3a3f5c', '#e23c33', '#e8741e', '#2c7f86'], paths: PIXEL_SUITS, art: (s, r) => (r === 11 ? pixelCap : r === 12 ? pixelQueen : r === 13 ? pixelKing : `<path d="${PIXEL_SUITS[s]}" fill="currentColor"/>`) },
  { id: 'night', name: 'Mitternacht', price: 200, bg: '#17203a', line: '#d8b04a', ink: ['#f3ecd6', '#ff8a8a', '#ff8a8a', '#f3ecd6'], art: courts(plume, tiara, crown) },
];

const back = (color, tile, tw, th, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 145" preserveAspectRatio="none"><defs><pattern id="p" width="${tw}" height="${th}" patternUnits="userSpaceOnUse">${tile}</pattern></defs><rect width="100" height="145" rx="9" fill="#fffdf6"/><rect x="5" y="5" width="90" height="135" rx="6" fill="${color}"/><rect x="5" y="5" width="90" height="135" rx="6" fill="url(#p)"/>${body}${extra}</svg>`;
const frame = (c) => `<rect x="10" y="10" width="80" height="125" rx="4" fill="none" stroke="${c}" stroke-width="2"/>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)">${inner}</g>`;
const plaid = (a, b) => `<path d="M10 0 20 10 10 20 0 10Z" fill="${a}"/><path d="M0 0 20 20M20 0 0 20" stroke="${b}" stroke-width="1"/>`;

export const BACKS = [
  { id: 'blue', name: 'Blaue Raute', price: 0, svg: back('#2a3a9e', plaid('#4456c4', '#1c2875'), 20, 20, '') },
  { id: 'red', name: 'Rote Raute', price: 30, svg: back('#a3162a', plaid('#c93a4c', '#760c1c'), 20, 20, '') },
  { id: 'waves', name: 'Wellen', price: 40, svg: back('#0f5f78', [[10, 10], [0, 20], [20, 20]].map(([x, y]) => [10, 7, 4].map((r, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i === 1 ? '#dff3f2' : '#1c86a3'}" stroke="#dff3f2" stroke-width=".8"/>`).join('')).join(''), 20, 10, '') },
  { id: 'rose', name: 'Rosen', price: 60, svg: back('#f7d9df', '<circle cx="5" cy="5" r="1.4" fill="#e7a3b2"/>', 10, 10, frame('#c81f45') + at(50, 72, 0.52, flowers[1]) + at(26, 30, 0.24, flowers[1]) + at(74, 30, 0.24, flowers[1]) + at(26, 115, 0.24, flowers[1]) + at(74, 115, 0.24, flowers[1])) },
  { id: 'stars', name: 'Sternenhimmel', price: 80, svg: back('#141b45', '<circle cx="4" cy="6" r="1" fill="#fff"/><circle cx="15" cy="15" r=".7" fill="#ffe9a8"/><circle cx="20" cy="4" r=".5" fill="#fff"/>', 23, 21, `${frame('#e2bb55')}<path d="M62 50a26 26 0 1 0 8 40 21 21 0 1 1-8-40Z" fill="#f2cf6b"/><path d="m68 58 2.6 7.4 7.4 2.6-7.4 2.6L68 78l-2.6-7.4L58 68l7.4-2.6Z" fill="#fff"/>`) },
  { id: 'kitty', name: 'Katze', price: 100, svg: back('#3f7f73', '<path d="M8 11c3 0 4 4 0 4s-3-4 0-4Z" fill="#5fa397"/><circle cx="4.500" cy="9" r="1.200" fill="#5fa397"/><circle cx="8" cy="7.500" r="1.200" fill="#5fa397"/><circle cx="11.500" cy="9" r="1.200" fill="#5fa397"/>', 16, 18, `${frame('#f5dfae')}<g color="#c4161c">${at(50, 72, 0.6, cat('#e9a04c', '#a75f1c', catTie))}</g>`) },
  { id: 'gold', name: 'Schwarz-Gold', price: 150, svg: back('#12110f', `<path d="M0 20a10 10 0 0 1 20 0M3 20a7 7 0 0 1 14 0M6 20a4 4 0 0 1 8 0M10 10v10M0 10a10 10 0 0 0 10-10M20 10A10 10 0 0 1 10 0" stroke="${GOLD}" stroke-width=".9" fill="none"/>`, 20, 20, `${frame('#e2bb55')}<path d="M50 45 70 72 50 99 30 72Z" fill="#12110f" stroke="#e2bb55" stroke-width="2.500"/><g color="#e2bb55">${at(50, 72, 0.22, suitSvg(0))}</g>`) },
  { id: 'joker', name: 'Joker', secret: 'Der Narr lacht, wenn du dreimal hintereinander gewinnst.', svg: back('#8f1f33', '<path d="M0 0h10v10H0ZM10 10h10v10H10Z" fill="#1c4f7c"/>', 20, 20, `<circle cx="50" cy="72" r="34" fill="#141c2e"/><circle cx="50" cy="72" r="34" fill="none" stroke="#f5c542" stroke-width="2.500"/>${at(50, 72, 0.56, jester)}`) },
  { id: 'owl', name: 'Nachteule', secret: 'Sie erscheint nur, wenn du zwischen Mitternacht und fünf Uhr gewinnst.', svg: back('#1b2350', '<circle cx="5" cy="7" r=".9" fill="#ffe9a8"/><circle cx="17" cy="16" r=".7" fill="#fff"/>', 22, 21, `<circle cx="50" cy="52" r="30" fill="#f2dc97"/>${at(50, 76, 0.56, owl)}<path d="M5 107c30-6 60-4 90 2" stroke="#6b4423" stroke-width="5" fill="none"/>`) },
];

const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
export const backCss = (id) => uri((BACKS.find((b) => b.id === id) || BACKS[0]).svg);
const scene = (body) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice">${body}</svg>`);
const rnd = (n, seed) => { let x = seed; return Array.from({ length: n }, () => { x = (x * 16807) % 2147483647; return x / 2147483647; }); };
const sprinkle = (n, seed, f) => { const r = rnd(n * 4, seed); return Array.from({ length: n }, (_, i) => f(r[i * 4] * 400, r[i * 4 + 1] * 800, r[i * 4 + 2], r[i * 4 + 3])).join(''); };

export const BGS = [
  { id: 'green', name: 'Klassisch grün', price: 0, css: 'radial-gradient(ellipse at 50% 50%, #24832c, #1a6625 55%, #0d4218)' },
  { id: 'blue', name: 'Königsblau', price: 40, css: 'radial-gradient(ellipse at 50% 45%, #2b62ae, #1b4283 55%, #0b2250)' },
  { id: 'wine', name: 'Bordeaux', price: 40, css: 'radial-gradient(ellipse at 50% 45%, #952c44, #6b1a2f 55%, #3a0a18)' },
  { id: 'wood', name: 'Holztisch', price: 70, css: `radial-gradient(ellipse at 50% 45%, transparent, rgba(20,8,0,.55)), ${scene('<rect width="400" height="800" fill="#7a4b26"/>' + [0, 1, 2, 3, 4].map((i) => `<rect x="${i * 80}" width="78" height="800" fill="${['#87552d', '#7d4d27', '#8d5a31', '#784924', '#845229'][i]}"/><path d="M${i * 80 + 20} 0c14 200-12 420 6 800M${i * 80 + 46} 0c-16 260 16 500-4 800M${i * 80 + 62} 0c8 300-8 460 2 800" stroke="#5f3817" stroke-width="1.500" fill="none" opacity=".55"/>`).join(''))}` },
  { id: 'sea', name: 'Am Meer', price: 90, css: scene('<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#1c6fa3"/><stop offset=".6" stop-color="#3b9ab5"/><stop offset="1" stop-color="#2b8193"/></linearGradient></defs><rect width="400" height="800" fill="url(#g)"/><path d="M0 560c60-24 120 20 200 0s140-20 200 0v240H0Z" fill="#1d7690"/><path d="M0 625c70 22 130-20 200 0s130 22 200 0v175H0Z" fill="#155f78"/><path d="M0 705c80-26 150 14 220 0s120-18 180 0v95H0Z" fill="#d9b779"/><path d="M0 703c80-26 150 14 220 0s120-18 180 0" stroke="#eef9f7" stroke-width="6" fill="none"/>') },
  { id: 'blossom', name: 'Kirschblüten', price: 120, css: scene('<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#6d3f66"/><stop offset="1" stop-color="#a8617d"/></linearGradient></defs><rect width="400" height="800" fill="url(#g)"/>' + sprinkle(34, 77, (x, y, a, b) => `<g transform="translate(${x.toFixed()} ${y.toFixed()}) rotate(${(a * 360).toFixed()}) scale(${(0.18 + b * 0.24).toFixed(2)}) translate(-50 -50)" opacity="${(0.35 + a * 0.35).toFixed(2)}">${petals(5, 15, 21, 24, '#ffc9da')}<circle cx="50" cy="50" r="8" fill="#ffe7a6"/></g>`)) },
  { id: 'night', name: 'Sternennacht', price: 150, css: scene('<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#0a0f2c"/><stop offset="1" stop-color="#2c3a78"/></linearGradient></defs><rect width="400" height="800" fill="url(#g)"/>' + sprinkle(120, 5, (x, y, a, b) => `<circle cx="${x.toFixed()}" cy="${(y * 0.85).toFixed()}" r="${(0.6 + a * 1.6).toFixed(1)}" fill="${b > 0.7 ? '#ffe5a0' : '#fff'}" opacity="${(0.4 + b * 0.6).toFixed(2)}"/>`) + '<path d="M0 690 90 590l70 70 90-110 150 140v110H0Z" fill="#121a40"/><path d="M0 740c120-50 260-40 400 0v60H0Z" fill="#0b1130"/>') },
  { id: 'luxury', name: 'Samt und Gold', price: 220, css: `radial-gradient(ellipse at 50% 45%, transparent 20%, rgba(0,0,0,.6)), url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#0e3b2a"/><path d="M40 0 80 40 40 80 0 40Z" fill="none" stroke="${GOLD}" stroke-width="1" opacity=".55"/><path d="M40 28c3 8 4 9 12 12-8 3-9 4-12 12-3-8-4-9-12-12 8-3 9-4 12-12Z" fill="${GOLD}" opacity=".6"/></svg>`)}")` },
  { id: 'swirl', name: 'Farbstrudel', secret: 'Die Uhr mag es, wenn man sie siebenmal schnell antippt.', pixelated: true, get css() { return swirl(); } },
];

for (const l of LANDS) {
  const [color, tile, tw, th, rim, disc, hero] = l.back; const more = l.back[7] || '';
  const item = (label, price) => ({ id: l.id, land: l.id, label, name: `${l.name}-${label}`, price });
  BACKS.push({ ...item('Rücken', 40), svg: back(color, tile, tw, th, `${frame(rim)}<circle cx="50" cy="72" r="33" fill="${disc}" stroke="${rim}" stroke-width="2.500"/>${at(50, 72, 0.46, l.art[hero])}${more}`) });
  FACES.push({ ...item('Karten', 80), bg: l.bg, line: l.line, ink: l.ink, art: courts(...l.art) });
  BGS.push({ ...item('Hintergrund', 60), css: scene(l.scene) });
}

export const CATALOG = { bg: BGS, face: FACES, back: BACKS };
export const find = (kind, id) => CATALOG[kind].find((x) => x.id === id) || CATALOG[kind][0];
export const suitPaths = (face) => face.paths || SUIT_PATH;
export const suitIcon = (s, face) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${suitPaths(face)[s]}" fill="currentColor"/></svg>`;
export const SECRETS = Object.entries(CATALOG).flatMap(([kind, list]) => list.filter((x) => x.secret).map((x) => ({ kind, id: x.id, name: x.name, secret: x.secret })));
