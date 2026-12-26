// Zweite Etappe der Weltreise: Laos, Indonesien, Malaysia, Spanien, Italien, Frankreich.
import { Poster, W, H, rng, ridge, close, poly, curve, hill, fir, forest, branches, palm } from './poster.mjs';

const RIGHT = [0, 0, 1, 0]; const LEFT = [1, 0, 0, 0]; const DOWN = [0, 0, 0, 1]; const UP = [0, 1, 0, 0];
const f = (n) => Number(n).toFixed(1);
const S = {};

/** Laubdach aus Kugeln mit Lichtkante oben links; y(x) = Oberkante */
function canopy(p, x0, x1, y, r, colors, seed, floorY = H) {
  const q = rng(seed); const [dark, mid, light] = colors; let a = ''; let b = ''; let c = ''; let floor = `M${x0} ${floorY}`;
  for (let x = x0; x <= x1; x += r * 0.72) {
    const rr = r * (0.75 + q() * 0.5); const yy = y(x) + q() * r * 0.5; floor += `L${f(x)} ${f(yy + rr * 0.4)}`;
    a += `<circle cx="${f(x)}" cy="${f(yy + rr)}" r="${f(rr * 1.05)}"/>`; b += `<circle cx="${f(x - rr * 0.12)}" cy="${f(yy + rr * 0.86)}" r="${f(rr * 0.82)}"/>`;
    for (let k = 0; k < 5; k++) { const t = q() * 2.2 + 3.1; c += `<circle cx="${f(x + Math.cos(t) * rr * 0.55)}" cy="${f(yy + rr * 0.85 + Math.sin(t) * rr * 0.5)}" r="${f(rr * 0.15)}"/>`; }
  }
  p.add(`<path d="${floor}L${x1} ${floorY}Z" fill="${dark}"/><g fill="${dark}">${a}</g><g fill="${mid}">${b}</g><g fill="${light}">${c}</g>`);
}
const cloud = (p, x, y, w, a, b, o = 0.85) => p.shape(curve([[x - w, y], [x - w * 0.4, y - 6], [x + w * 0.1, y - 9], [x + w * 0.6, y - 4], [x + w, y], [x, y + 4], [x - w, y]]), p.grad([[0, a, o], [1, b, o * 0.7]]));
function glints(p, x, y0, y1, n, spread, color, seed) {
  const q = rng(seed); let g = ''; for (let i = 0; i < n; i++) { const t = (i / n) ** 1.25; const s = spread * (0.35 + t); const w = 4 + q() * s * 0.8; g += `<path d="M${f(x + (q() - 0.5) * s * 1.6 - w / 2)} ${f(y0 + t * (y1 - y0))}h${f(w)}" stroke-width="${f(1 + t * 1.5)}"/>`; }
  p.add(`<g stroke="${color}" stroke-linecap="round" opacity=".8">${g}</g>`);
}
/** steiler, runder Karstberg mit Bewuchs oben */
function karst(p, x, top, w, base, seed, a, b, shade, veg) {
  const e = ridge([[x - w * 0.6, base], [x - w * 0.46, top + (base - top) * 0.5], [x - w * 0.27, top + (base - top) * 0.13], [x - w * 0.02, top], [x + w * 0.22, top + (base - top) * 0.1], [x + w * 0.44, top + (base - top) * 0.5], [x + w * 0.62, base]], seed, 0.16, 4);
  p.shape(poly(e), [a, b], [shade, RIGHT, 0.05, 0.85]); const r = rng(seed); let g = ''; let v = '';
  for (const [px, py] of e.filter((_, i) => i % 3 === 0)) if (veg && py < top + (base - top) * 0.4) g += `<ellipse cx="${f(px + (x - px) * 0.14)}" cy="${f(py + 4)}" rx="${f(5 + r() * 5)}" ry="${f(3 + r() * 3)}"/>`;
  for (let k = 0; k < 6; k++) v += `M${f(x - w * 0.25 + r() * w * 0.5)} ${f(top + (base - top) * (0.28 + r() * 0.3))}l${f(r() * 4 - 2)} ${f(14 + r() * 22)}`;
  p.add(`<g fill="${veg || 'none'}">${g}</g><path d="${v}" stroke="#ffe9bd" stroke-width="1.700" opacity=".26"/>`);
}
/** Reisterrassen: geschwungene Stufen mit Wasserkante */
function terraces(p, rows, colors, water, seed) {
  const q = rng(seed);
  rows.forEach(([y, tilt], i) => {
    const line = [0, 80, 160, 240, 320, 400].map((x) => [x, y + tilt * (x - 200) / 200 + Math.sin(x / 52 + i * 1.3) * (4 + i * 1.6) + q() * 3]);
    const [a, b] = colors[i % colors.length]; p.shape(hill(line), [a, b, b], [b, DOWN, 0, 0.4]);
    p.add(`<path d="${curve(line)}" fill="none" stroke="${water}" stroke-width="${f(2.2 + i * 0.7)}" opacity=".9"/>`);
    let s = ''; for (let k = 0; k < 40; k++) { const x = q() * 400; const yy = y + tilt * (x - 200) / 200 + 12 + i * 2 + q() * (8 + i * 4); s += `M${f(x)} ${f(yy)}l${f(-1.5 - i * 0.3)} ${f(-4 - i)}M${f(x)} ${f(yy)}l${f(1.5 + i * 0.3)} ${f(-4 - i)}`; }
    p.add(`<path d="${s}" stroke="${water}" stroke-width="${f(0.9 + i * 0.15)}" opacity=".45"/>`);
  });
}

S.laos = () => {
  const p = new Poster(); const sx = 96; const sy = 420;
  p.sky([[0, '#1d5a6b'], [0.2, '#3f9295'], [0.38, '#b8d3a8'], [0.5, '#ffe2a0'], [0.62, '#ffb978']]);
  p.rays(sx, sy, 32, '#fff3c6', 0.4); p.sun(sx, sy, 30, ['#fffbe0', '#ffd888'], '#ffe6a8');
  cloud(p, 300, 338, 110, '#fff4d8', '#f7b98a'); cloud(p, 60, 356, 80, '#fff4d8', '#f7b98a');
  for (const [i, k] of [[40, 432, 80], [140, 446, 70], [214, 420, 76], [300, 436, 74], [380, 414, 88]].entries()) karst(p, k[0], k[1], k[2], 560, 30 + i, '#8db7a0', '#d9d3a4', '#6a9d92');
  p.mist(520, 34, '#ffe7b4', 0.85);
  for (const [i, k] of [[8, 424, 110], [104, 474, 78], [262, 462, 92], [350, 418, 116]].entries()) karst(p, k[0], k[1], k[2], 610, 50 + i, '#3f8068', '#8cb27c', '#1f5a55', '#1f5e4c');
  p.mist(566, 26, '#ffe2ae', 0.7); p.shape(forest([[0, 588], [110, 578], [200, 584], [300, 578], [400, 588]], 13, '', 5), ['#5f9a78', '#3f7d5c']);
  // Heißluftballons
  const balloon = (x, y, s, a, b) => { p.add(`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 38 -4 50M9 38 4 50M0 40V50" stroke="#5a3b2c" stroke-width="1.200"/><path d="M-5 50H5L4 57H-4Z" fill="#8a5632"/><path d="M0-34C24-34 34-16 32 0 30 16 16 28 10 39H-10C-16 28-30 16-32 0-34-16-24-34 0-34Z" fill="${a}"/><path d="M0-34C-15-28-20-14-19 0-18 16-10 28-6 39H-10C-16 28-30 16-32 0-34-16-24-34 0-34ZM0-34C-6-24-7-12-7 0-7 16-3 28-2 39H2C3 28 7 16 7 0 7-12 6-24 0-34ZM0-34C15-28 20-14 19 0 18 16 10 28 6 39H10C16 28 30 16 32 0 34-16 24-34 0-34Z" fill="${b}"/><path d="M0-34C24-34 34-16 32 0 30 16 16 28 10 39H4C18 14 22-10 0-34Z" fill="#3b1c3c" opacity=".22"/></g>`); };
  balloon(196, 372, 1.05, '#ffd45e', '#e2503a'); balloon(330, 384, 0.62, '#fff1d0', '#2f8f8a'); balloon(262, 414, 0.4, '#ffd45e', '#8a4a9c');
  // Ebene, Fluss in Schleifen und Tempel zwischen Bäumen
  p.shape(hill([[0, 590], [100, 584], [220, 590], [320, 582], [400, 588]]), ['#8fb35a', '#3f7d4c', '#1c4f3e'], ['#22594a', LEFT, 0.5, 0.05]);
  p.shape(`${curve([[236, 590], [286, 602], [300, 616], [240, 632], [170, 650], [200, 680], [330, 714], [420, 730]])}L420 800${curve([[420, 800], [260, 742], [110, 690], [90, 650], [170, 626], [246, 612], [250, 602], [222, 591]]).replace('M', 'L')}Z`, [[0, '#ffe2a4'], [0.3, '#8fc4b6'], [1, '#2a7480']], ['#17596b', DOWN, 0, 0.55]);
  glints(p, 190, 636, 690, 18, 44, '#fff4cc', 5);
  const wx = 330; const wy = 640; // Wat: drei gestaffelte, tief gezogene Dächer
  p.shape(`M${wx - 34} ${wy}v-26h68v26Z`, p.grad([[0, '#fff3da'], [1, '#d8a98a']], RIGHT)); p.add(`<path d="M${wx - 27} ${wy}v-17h7v17ZM${wx - 13} ${wy}v-17h7v17ZM${wx + 6} ${wy}v-17h7v17ZM${wx + 20} ${wy}v-17h7v17Z" fill="#8c2f2c"/><path d="M${wx - 3.500} ${wy}v-20h7v20Z" fill="#f2c14e"/>`);
  for (const [w, y, h] of [[54, wy - 20, 24], [40, wy - 34, 24], [27, wy - 47, 28]]) { p.shape(`M${wx - w} ${y}C${wx - w * 0.5} ${y - 4} ${wx - w * 0.2} ${y - h * 0.5} ${wx} ${y - h}C${wx + w * 0.2} ${y - h * 0.5} ${wx + w * 0.5} ${y - 4} ${wx + w} ${y}L${wx + w * 0.86} ${y + 3}H${wx - w * 0.86}Z`, p.grad([[0, '#d9603a'], [0.5, '#b03c30'], [1, '#6e2434']], RIGHT)); p.add(`<path d="M${wx - w} ${y}C${wx - w * 0.5} ${y - 4} ${wx - w * 0.2} ${y - h * 0.5} ${wx} ${y - h}C${wx + w * 0.2} ${y - h * 0.5} ${wx + w * 0.5} ${y - 4} ${wx + w} ${y}" fill="none" stroke="#ffcf62" stroke-width="2"/>`); }
  p.add(`<path d="M${wx} ${wy - 74}v-13" stroke="#ffcf62" stroke-width="2.500" stroke-linecap="round"/>`);
  canopy(p, 262, 292, () => 626, 9, ['#1c4f3e', '#2f7350', '#7fae5c'], 4, 642); canopy(p, 366, 410, () => 620, 12, ['#1c4f3e', '#2f7350', '#7fae5c'], 6, 642);
  p.add('<path d="M246 646Q330 632 410 638V658Q330 660 246 646Z" fill="#8fb85a"/>');
  terraces(p, [[706, -14], [736, -10], [772, -6]], [['#a8c257', '#4f8a48'], ['#7fae50', '#2f6b45'], ['#5b9448', '#1c4a3a']], '#f6efb0', 8);
  p.add(palm(28, 830, 248, 12, '#143a34', '#2f6b4e', 5, 58));
  return p;
};

S.indonesia = () => {
  const p = new Poster(); const sx = 292; const sy = 446;
  p.sky([[0, '#27305e'], [0.18, '#5a4a86'], [0.34, '#b9607f'], [0.47, '#f28d62'], [0.58, '#ffd08a']]);
  p.rays(sx, sy, 34, '#ffe6b0', 0.4); p.sun(sx, sy, 38, ['#fff6d2', '#ffbe6a'], '#ffd694');
  // Vulkan mit Rauchfahne
  const q = rng(3); let smoke = ''; for (let i = 0; i < 26; i++) { const t = i / 25; smoke += `<circle cx="${f(134 + t * 128 + (q() - 0.5) * 14)}" cy="${f(392 - t ** 0.7 * 78 + (q() - 0.5) * 12)}" r="${f(5 + t * 17 + q() * 5)}" opacity="${f(0.75 - t * 0.6)}"/>`; } p.add(`<g fill="#ffdcc0">${smoke}</g>`);
  const vl = [[-40, 590], [20, 526], [70, 462], [104, 412], [118, 396]]; const vr = [[148, 394], [164, 414], [200, 466], [256, 526], [330, 590]];
  p.shape(poly([...ridge(vl, 3, 0.06, 4), [126, 400], [134, 396], [141, 400], ...ridge(vr, 4, 0.06, 4)]), p.grad([[0, '#5d4a80'], [0.5, '#7d5a86'], [1, '#c98079']], RIGHT), [['#3a2f63', LEFT, 0.85, 0], ['#4a3a6c', DOWN, 0, 0.3]]);
  let v = ''; for (let i = 0; i < 11; i++) { const a = (i - 5) / 5; v += `M${f(133 + a * 14)} 404Q${f(133 + a * 40)} ${f(450 + q() * 10)} ${f(133 + a * 112)} ${f(520 + q() * 30)}`; } p.add(`<path d="${v}" stroke="#ffc39a" stroke-width="1.600" fill="none" opacity=".25"/>`);
  p.mist(548, 30, '#ffd3a0', 0.75);
  canopy(p, -10, 410, (x) => 562 + Math.sin(x / 40) * 5, 9, ['#4a4070', '#5f5080', '#a87a8a'], 12);
  // Bergsee mit Meru-Tempel auf kleinen Inseln
  p.shape(`M0 584H${W}V${H}H0Z`, [[0, '#ffc78c'], [0.1, '#d98a86'], [0.3, '#6f5b8c'], [1, '#22264e']], ['#33305f', LEFT, 0.55, 0]);
  glints(p, sx, 588, 690, 50, 60, '#fff0c4', 9);
  const meru = (x, base, n, w, s) => {
    p.shape(`M${x - w * 0.9} ${base}l${3 * s} ${-9 * s}h${w * 1.8 - 6 * s}l${3 * s} ${9 * s}Z`, ['#b98a78', '#5d4660']); p.shape(`M${x - w * 0.55} ${base - 8 * s}v${-15 * s}h${w * 1.1}v${15 * s}Z`, p.grad([[0, '#a3413a'], [0.6, '#d9683f'], [1, '#ffb45c']], RIGHT)); p.add(`<path d="M${x - w * 0.16} ${base - 8 * s}v${-11 * s}h${w * 0.32}v${11 * s}Z" fill="#ffd97a"/>`);
    let y = base - 21 * s;
    for (let i = 0; i < n; i++) { const ww = w * (1.05 - (i / n) * 0.68); const hh = 11 * s; if (i) p.add(`<path d="M${f(x - ww * 0.42)} ${f(y + 1)}v${f(-5 * s)}h${f(ww * 0.84)}v${f(5 * s)}Z" fill="#c9553a"/>`); if (i) y -= 4 * s; p.shape(`M${f(x - ww)} ${f(y)}Q${f(x - ww * 0.5)} ${f(y - 3 * s)} ${f(x - ww * 0.36)} ${f(y - hh)}H${f(x + ww * 0.36)}Q${f(x + ww * 0.5)} ${f(y - 3 * s)} ${f(x + ww)} ${f(y)}Q${f(x)} ${f(y + 4 * s)} ${f(x - ww)} ${f(y)}Z`, p.grad([[0, '#2a2340'], [0.6, '#4a3650'], [1, '#8a5a52']], RIGHT)); p.add(`<path d="M${f(x - ww)} ${f(y)}Q${f(x)} ${f(y + 4 * s)} ${f(x + ww)} ${f(y)}" stroke="#f0b050" stroke-width="${f(1.300 * s)}" fill="none"/>`); y -= hh; }
    p.add(`<path d="M${x} ${f(y)}v${f(-9 * s)}" stroke="#f0b050" stroke-width="${2 * s}" stroke-linecap="round"/>`);
  };
  p.shape('M112 664C126 650 250 648 268 664 250 674 130 674 112 664Z', ['#4c6a4c', '#24383f']); p.add('<path d="M120 670C150 684 236 684 260 670" fill="#1b1d42" opacity=".5"/>');
  meru(172, 660, 9, 32, 1.05); meru(228, 662, 3, 25, 0.95);
  canopy(p, 118, 140, () => 648, 6, ['#24423f', '#3f6d4c', '#a8a85a'], 5, 664); canopy(p, 200, 206, () => 650, 5, ['#24423f', '#3f6d4c', '#a8a85a'], 8, 664); canopy(p, 254, 262, () => 650, 6, ['#24423f', '#3f6d4c', '#a8a85a'], 9, 664);
  let m = ''; const r = rng(19); for (let i = 0; i < 22; i++) { const y = 676 + i * 1.900; m += `M${f(172 + (r() - 0.5) * 44 - 8)} ${f(y)}h${f(10 + r() * 18)}`; } p.add(`<path d="${m}" stroke="#16183c" stroke-width="2.200" stroke-linecap="round" opacity=".55"/>`);
  terraces(p, [[712, 16], [742, 12], [776, 8]], [['#8aa84e', '#3d6b48'], ['#5f8f4a', '#27523f'], ['#3f7346', '#153832']], '#ffdf9a', 21);
  p.add(palm(386, 830, 342, -22, '#1c1a38', '#4a3a5c', 6, 76) + palm(356, 830, 240, -14, '#1c1a38', '#4a3a5c', 9, 56));
  return p;
};

S.malaysia = () => {
  const p = new Poster();
  p.sky([[0, '#101a45'], [0.2, '#2f3478'], [0.36, '#7f4589'], [0.5, '#e2697a'], [0.62, '#ffb277']]);
  const r = rng(12); let st = ''; for (let i = 0; i < 70; i++) { const y = r() ** 1.4 * 280; st += `<circle cx="${f(r() * 400)}" cy="${f(y)}" r="${f(0.5 + r())}" opacity="${f(1 - y / 320)}"/>`; } p.add(`<g fill="#fff6dc">${st}</g>`);
  p.add(`<circle cx="66" cy="344" r="110" fill="${p.radial([[0, '#ffe9c0', 0.5], [1, '#ffe9c0', 0]], 66, 344, 110)}"/><path d="M76 320a26 26 0 1 0 12 44 21 21 0 1 1-12-44Z" fill="#fff3d0"/>`);
  cloud(p, 320, 366, 110, '#ffc7a4', '#c25585'); cloud(p, 90, 424, 110, '#ffc7a4', '#c25585'); cloud(p, 340, 448, 90, '#ffd2a4', '#d9657f');
  // ferne und nahe Hochhäuser
  const city = (seed, y0, hMin, hMax, a, b, win, wMin) => { const q = rng(seed); let x = -6; while (x < 400) { const w = wMin + q() * wMin; const h = hMin + q() * (hMax - hMin); p.shape(`M${f(x)} ${y0}v${f(-h)}h${f(w * 0.3)}${q() > 0.6 ? 'v-7h' : 'h'}${f(w * 0.7)}V${y0}Z`, p.grad([[0, a], [1, b]], RIGHT)); let d = ''; for (let wy = y0 - h + 7; wy < y0 - 6; wy += 6) for (let wx = x + 4; wx < x + w - 4; wx += 5) if (q() > 0.55) d += `M${f(wx)} ${f(wy)}h2.400v2.800h-2.400Z`; p.add(`<path d="${d}" fill="${win}" opacity=".85"/>`); x += w + 1 + q() * 4; } };
  city(5, 660, 60, 150, '#b0567f', '#7c3f7c', '#ffc79a', 20); p.mist(600, 40, '#ff9f7f', 0.5);
  // Fernsehturm
  p.add(`<path d="M343 660 347 462h6l4 198Z" fill="#4a2f6c"/><path d="M336 462c0-6 6-9 14-9s14 3 14 9l-6 12h-16Z" fill="#5d3a7c"/><path d="M336 462h28" stroke="#ffd58a" stroke-width="2.500"/><path d="M350 453v-34" stroke="#4a2f6c" stroke-width="2.500"/><circle cx="350" cy="418" r="2" fill="#ff6b5a"/>`);
  // Zwillingstürme: runde Schäfte, Bänder aus Licht, zurückspringende Spitzen
  const tower = (x, side) => {
    const skin = () => p.grad([[0, '#fff0cf'], [0.25, '#d9c6cf'], [0.62, '#7f79ad'], [1, '#2e2f68']], RIGHT); const tiers = [[24, 700, 452], [21, 452, 432], [17, 432, 412], [13, 412, 395], [9, 395, 381], [5, 381, 368]];
    const bx = x + side * 25; p.shape(`M${bx - 11} 700V530h22V700Z`, skin()); let bb = ''; for (let y = 536; y < 700; y += 6) bb += `M${bx - 11} ${y}h22`; p.add(`<path d="${bb}" stroke="#2a2a5c" stroke-width="2.400" opacity=".75"/><path d="M${bx - 11} 530h22" stroke="#fff3cf" stroke-width="2"/>`);
    for (const [w, a, b] of tiers) { p.shape(`M${x - w} ${a}V${b}h${w * 2}V${a}Z`, skin()); let d = ''; let g = ''; for (let y = b + 5; y < a; y += 6) { d += `M${x - w} ${y}h${w * 2}`; g += `M${x - w * 0.9} ${y - 2.600}h${w * 1.1}`; } p.add(`<path d="${d}" stroke="#2a2a5c" stroke-width="2.400" opacity=".78"/><path d="${g}" stroke="#ffe7a8" stroke-width="1.200" opacity=".8"/><path d="M${x - w - 1.500} ${b}h${w * 2 + 3}" stroke="#fff3cf" stroke-width="2.400"/>`); }
    let rib = ''; for (const k of [-0.62, -0.2, 0.25, 0.66]) rib += `M${x + k * 24} 700V452`; p.add(`<path d="${rib}" stroke="#23234f" stroke-width="1.600" opacity=".45"/>`);
    p.add(`<path d="M${x - 3.500} 368 ${x} 352 ${x + 3.500} 368Z" fill="#fff0cf"/><circle cx="${x}" cy="350" r="4" fill="#ffe9b4"/><path d="M${x} 348V318" stroke="#ffe9b4" stroke-width="2"/>`);
  };
  tower(150, -1); tower(240, 1);
  p.shape('M173 548h44v11h-44Z', ['#fff0cf', '#8a82b4']); p.add('<path d="M173 553.500h44" stroke="#2a2a5c" stroke-width="2.500"/><path d="M194 559 175 612M196 559 215 612" stroke="#d9c6cf" stroke-width="3"/><circle cx="195" cy="561" r="3" fill="#fff0cf"/>');
  city(17, 700, 22, 62, '#3f2d68', '#241c4a', '#ffd27a', 24);
  // Regenwaldpark mit Teich im Vordergrund
  canopy(p, -10, 410, (x) => 650 + Math.sin(x / 37) * 7, 15, ['#17324a', '#1f4f58', '#5f9a78'], 3);
  p.shape(hill([[0, 706], [110, 690], [200, 694], [300, 690], [400, 704]]), [[0, '#f08a7c'], [0.12, '#8c4f86'], [0.4, '#2c2c66'], [1, '#0f1536']], ['#1b1c4a', LEFT, 0.5, 0.1]);
  let ref = ''; const q = rng(8); for (const x of [150, 240]) for (let i = 0; i < 24; i++) { const w = 12 + q() * 34; ref += `M${f(x - w / 2 + (q() - 0.5) * 12)} ${f(698 + i * 3)}h${f(w)}`; } p.add(`<path d="${ref}" stroke="#ffe3ac" stroke-width="1.700" stroke-linecap="round" opacity=".7"/>`);
  p.shape(hill([[0, 744], [90, 762], [200, 772], [310, 762], [400, 740]]), ['#17394a', '#0a1830']);
  // große Blätter rahmen den unteren Rand
  const leaf = (x, y, a, s, c1, c2) => p.add(`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C-26-20-24-62 0-96 24-62 26-20 0 0Z" fill="${c1}"/><path d="M0 0C24-20 24-62 0-96Z" fill="${c2}"/><path d="M0 0V-92M0-18-15-32M0-36-17-52M0-54-13-70M0-18 15-32M0-36 17-52M0-54 13-70" stroke="#0a1830" stroke-width="1.800" opacity=".55"/></g>`);
  leaf(-4, 790, 8, 1.2, '#1f5f5c', '#17474c'); leaf(6, 792, 42, 1.15, '#2f7a66', '#1f5a56'); leaf(8, 800, 72, 1, '#1f5f5c', '#17474c'); leaf(404, 790, -8, 1.25, '#1f5f5c', '#17474c'); leaf(394, 792, -40, 1.15, '#2f7a66', '#1f5a56'); leaf(392, 800, -70, 1, '#1f5f5c', '#17474c');
  return p;
};

S.spain = () => {
  const p = new Poster(); const sx = 78; const sy = 388;
  p.sky([[0, '#1c5c86'], [0.2, '#4b9aae'], [0.36, '#c6d6ac'], [0.48, '#ffdc8c'], [0.6, '#ff9f58']]);
  p.rays(sx, sy, 32, '#fff3bf', 0.45); p.sun(sx, sy, 38, ['#fffbdc', '#ffd06a'], '#ffe59c');
  cloud(p, 290, 332, 110, '#fff2d4', '#f7ad78'); cloud(p, 130, 330, 60, '#fff2d4', '#f7ad78');
  p.shape(close(ridge([[0, 560], [80, 530], [170, 548], [270, 522], [400, 546]], 4, 0.08)), ['#b98a8c', '#d99a72'], ['#8a6480', LEFT, 0.4, 0]);
  p.shape(hill([[0, 570], [120, 560], [250, 566], [400, 552]]), ['#e0a552', '#b9713a']);
  // Hügelkamm mit Burg und Windmühlen
  const top = (x) => 566 - Math.sin(((x + 40) / 520) * Math.PI) * 58 + Math.sin(x / 31) * 3;
  const line = Array.from({ length: 21 }, (_, i) => [i * 20, top(i * 20)]);
  p.shape(hill(line), ['#d98f45', '#a85a30', '#7a3d2a'], [['#6e3230', LEFT, 0.5, 0], ['#7a3a2c', DOWN, 0, 0.4]]);
  const mill = (x, s, rot) => {
    const y = top(x) + 6 * s; p.shape(`M${f(x - 17 * s)} ${f(y)}L${f(x - 14 * s)} ${f(y - 52 * s)}H${f(x + 14 * s)}L${f(x + 17 * s)} ${f(y)}Z`, p.grad([[0, '#fffaf0'], [0.5, '#f7e3c8'], [1, '#b08f8c']], RIGHT), ['#7d6a7c', RIGHT, 0, 0.55]);
    p.shape(`M${f(x - 17 * s)} ${f(y - 51 * s)}L${f(x)} ${f(y - 74 * s)}L${f(x + 17 * s)} ${f(y - 51 * s)}Z`, p.grad([[0, '#6d5560'], [1, '#2f2740']], RIGHT)); p.add(`<path d="M${f(x - 3 * s)} ${f(y)}v${f(-13 * s)}h${f(7 * s)}v${f(13 * s)}ZM${f(x - 9 * s)} ${f(y - 40 * s)}h${f(4 * s)}v${f(5 * s)}h${f(-4 * s)}ZM${f(x + 5 * s)} ${f(y - 40 * s)}h${f(4 * s)}v${f(5 * s)}h${f(-4 * s)}Z" fill="#3a5f8a"/>`);
    let sail = ''; for (let k = 0; k < 4; k++) sail += `<g transform="rotate(${rot + k * 90})"><path d="M0 0V-50" stroke="#4a2f2c" stroke-width="2.200"/><path d="M1-12H11V-49H1Z" fill="#fff6e2" opacity=".92"/><path d="M1-12H11V-49H1ZM1-21H11M1-30H11M1-40H11M6-12V-49" stroke="#6b4438" stroke-width="1.100" fill="none"/></g>`; p.add(`<g transform="translate(${f(x - 3 * s)} ${f(y - 56 * s)}) scale(${s})">${sail}<circle r="3.500" fill="#4a2f2c"/></g>`);
  };
  // Burgruine: Mauern reichen in den Hang
  const cx = 196; const cy = top(196) + 8; p.shape(`M${cx - 30} ${cy}v-26h6v-4h5v4h5v-4h5v4h4v-22h4v-4h5v4h5v-4h5v4h4v24h5v-4h5v4h5v-4h5v30Z`, p.grad([[0, '#f3cf98'], [0.55, '#c98f62'], [1, '#7d5350']], RIGHT), ['#6b3f44', RIGHT, 0, 0.6]); p.add(`<path d="M${cx + 1} ${cy - 36}v8M${cx - 18} ${cy - 16}v6M${cx + 20} ${cy - 16}v6" stroke="#5a3238" stroke-width="2.500"/>`);
  mill(258, 0.72, 20); mill(130, 0.62, 58); mill(344, 1.08, 34); mill(52, 1.0, 12);
  // Olivenhain und Felder
  p.shape(hill([[0, 616], [110, 604], [240, 618], [400, 600]]), ['#e8b655', '#b87a38'], ['#96552e', RIGHT, 0, 0.5]);
  const q = rng(7); let ol = ''; for (let row = 0; row < 4; row++) for (let i = 0; i < 12 - row * 2; i++) { const s = 0.55 + row * 0.24; const x = (i + 0.5 + (row % 2) * 0.4) * (400 / (12 - row * 2)) + (q() - 0.5) * 8; const y = 622 + row * 13 + (q() - 0.5) * 3; ol += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><ellipse cx="7" cy="1" rx="13" ry="3" fill="#7a4428" opacity=".5"/><path d="M-1 1-2-8h4L1 1Z" fill="#5a3d30"/><path d="M-12-12c0-7 6-10 12-10s13 3 13 10-7 8-13 8-12-1-12-8Z" fill="#4f6b48"/><path d="M-10-14c1-5 6-7 10-7 3 0 5 1 6 3-3 4-10 6-16 4Z" fill="#94a86c"/></g>`; } p.add(ol);
  p.shape(hill([[0, 688], [120, 676], [260, 688], [400, 674]]), ['#6f8a3c', '#2f5a36', '#173a2e'], ['#1c4030', DOWN, 0, 0.7]);
  // Sonnenblumen, nach vorn größer
  const flower = (x, y, s, tilt) => { let o = ''; for (let i = 0; i < 16; i++) o += `<path d="M0-6C-4-12-3-18 0-22 3-18 4-12 0-6Z" fill="${i % 2 ? '#ffc531' : '#f29a1f'}" transform="rotate(${i * 22.5})"/>`; return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M0 0C3 20 0 40 0 70" stroke="#4f8040" stroke-width="4.500" fill="none"/><path d="M0 34C-8 22-22 20-28 26-20 38-8 40 0 38ZM0 48C8 36 22 34 28 40 20 52 8 54 0 52Z" fill="#5f9445"/><g transform="rotate(${tilt})">${o}<circle r="9.500" fill="#4a2a20"/><circle r="6" fill="#6f4028"/></g></g>`; };
  let fl = ''; for (let row = 0; row < 5; row++) { const n = 12 - row * 1.5; for (let i = 0; i < n; i++) fl += flower(((i + 0.5 + (row % 2) * 0.5) * 400) / n + (q() - 0.5) * 9, 692 + row * 17 + (q() - 0.5) * 7, 0.36 + row * 0.17, -20 + q() * 20); } p.add(fl);
  return p;
};

S.italy = () => {
  const p = new Poster(); const sx = 306; const sy = 404;
  p.sky([[0, '#29547e'], [0.2, '#6b93ab'], [0.36, '#d9cda8'], [0.48, '#ffd79a'], [0.6, '#f7a271']]);
  p.rays(sx, sy, 32, '#fff1c6', 0.42); p.sun(sx, sy, 34, ['#fffbe0', '#ffd382'], '#ffe6a8');
  cloud(p, 110, 340, 110, '#fff2da', '#f2a98a'); cloud(p, 330, 340, 80, '#fff2da', '#f2a98a');
  p.shape(close(ridge([[0, 508], [70, 480], [150, 502], [230, 474], [310, 496], [400, 470]], 6, 0.08)), ['#9d9bb8', '#d9ab98'], ['#77789f', LEFT, 0.45, 0]);
  p.mist(520, 26, '#ffe0b4', 0.7);
  p.shape(hill([[0, 528], [90, 512], [180, 530], [290, 508], [400, 526]]), ['#b9b070', '#8a9a5c'], ['#5f7d5a', LEFT, 0.55, 0]);
  // ferne Zypressenreihe und Dorf auf dem Hügel
  const cy = (x, y, h) => { const w = h * 0.12; p.shape(`M${f(x)} ${f(y - h)}C${f(x + w * 0.7)} ${f(y - h * 0.8)} ${f(x + w * 1.3)} ${f(y - h * 0.3)} ${f(x + w * 0.7)} ${f(y - h * 0.04)}L${f(x + w * 0.15)} ${f(y)}h${f(-w * 0.3)}L${f(x - w * 0.7)} ${f(y - h * 0.04)}C${f(x - w * 1.3)} ${f(y - h * 0.3)} ${f(x - w * 0.7)} ${f(y - h * 0.8)} ${f(x)} ${f(y - h)}Z`, p.grad([[0, '#12382f'], [0.55, '#1f5540'], [1, '#6b9150']], RIGHT)); };
  const house = (x, y, w, h, roof = 0.36) => { p.shape(`M${x} ${y}v${-h}h${w}v${h}Z`, p.grad([[0, '#b98a6e'], [0.45, '#e9bd8a'], [1, '#ffe4b4']], RIGHT)); p.shape(`M${x - 2} ${y - h}L${f(x + w * 0.22)} ${f(y - h - w * roof)}H${f(x + w * 0.78)}L${x + w + 2} ${y - h}Z`, p.grad([[0, '#8a3a30'], [1, '#e0764a']], RIGHT)); };
  house(52, 520, 12, 14); house(64, 518, 10, 26, 0.5); house(76, 520, 16, 12); house(94, 522, 11, 16); for (const [x, y, h] of [[44, 522, 20], [110, 523, 22], [116, 524, 17], [230, 526, 18], [238, 525, 22], [246, 523, 19]]) cy(x, y, h);
  p.shape(hill([[0, 556], [110, 564], [220, 540], [310, 534], [400, 552]]), ['#d9b75a', '#9a9a4c'], ['#7d8a48', LEFT, 0.6, 0]);
  let fur = ''; for (let i = 0; i < 16; i++) fur += `M${f(180 + i * 15)} ${f(546 - Math.sin(i / 5) * 8)}Q${f(170 + i * 18)} 575 ${f(140 + i * 22)} 610`; p.add(`<path d="${fur}" stroke="#a88440" stroke-width="1.600" fill="none" opacity=".5"/>`);
  // Hügel mit Landgut, Weg schlängelt sich hinauf
  p.shape(hill([[0, 640], [70, 620], [150, 588], [226, 574], [300, 590], [400, 632]]), ['#a8b550', '#5f8a42', '#2f5a38'], [['#3a6a3c', LEFT, 0.65, 0], ['#2f5a38', DOWN, 0, 0.3]]);
  const hx = 200; const hy = 582; house(hx - 20, hy, 28, 21); house(hx + 6, hy, 40, 28); house(hx + 24, hy - 24, 14, 22, 0.4); house(hx + 44, hy + 1, 22, 16);
  p.add(`<path d="M${hx + 12} ${hy - 20}h4v6h-4ZM${hx + 38} ${hy - 20}h4v6h-4ZM${hx - 14} ${hy - 14}h4v5h-4ZM${hx - 3} ${hy - 14}h4v5h-4ZM${hx + 29} ${hy - 40}h4v6h-4ZM${hx + 24} ${hy}v-11a3.500 3.500 0 0 1 7 0v11ZM${hx + 52} ${hy - 9}h4v5h-4Z" fill="#6b3f3a"/>`);
  const mid = [[226, 584], [250, 600], [236, 616], [176, 630], [150, 650], [200, 676], [268, 704], [256, 744], [206, 800], [190, 880]]; const wid = [2, 2.6, 3.4, 5, 7, 10, 14, 20, 32, 46];
  p.shape(`${curve(mid.map(([x, y], i) => [x - wid[i], y - wid[i] * 0.15]))}${curve(mid.map(([x, y], i) => [x + wid[i], y + wid[i] * 0.15]).reverse()).replace('M', 'L')}Z`, ['#fff0cc', '#ecc690', '#b98a64'], ['#a8745a', LEFT, 0.5, 0]);
  // Weinreben links und rechts
  const q = rng(4); let vine = ''; for (let row = 0; row < 7; row++) { const y0 = 640 + row * 15; for (let x = -4; x < 120 - row * 4; x += 9 + row) vine += `<circle cx="${f(x)}" cy="${f(y0 - x * 0.12 + q() * 2)}" r="${f(3.6 + row * 0.75)}" fill="${q() > 0.45 ? '#3f7040' : '#8cab4c'}"/>`; for (let x = 300 + row * 5; x < 410; x += 9 + row) vine += `<circle cx="${f(x)}" cy="${f(y0 - 8 + (x - 300) * 0.1 + q() * 2)}" r="${f(3.6 + row * 0.75)}" fill="${q() > 0.45 ? '#3f7040' : '#8cab4c'}"/>`; } p.add(vine);
  for (const [x, y, h] of [[172, 588, 42], [163, 592, 36], [270, 590, 44], [280, 593, 38], [206, 628, 44], [164, 634, 48], [132, 648, 56], [132, 672, 66], [186, 690, 74], [290, 690, 80], [302, 722, 96], [226, 726, 90]]) { p.add(`<path d="M${x} ${y}l${f(-h * 0.5)} ${f(h * 0.07)} ${f(h * 0.06)} ${f(h * 0.03)}Z" fill="#23483a" opacity=".5"/>`); cy(x, y, h); }
  p.shape(hill([[0, 756], [90, 768], [140, 786], [152, 830]], H), ['#2f5a38', '#143528']); p.shape(hill([[246, 830], [262, 792], [330, 768], [400, 748]], H), ['#2f5a38', '#143528']);
  let pop = ''; for (let i = 0; i < 46; i++) { const side = i % 2; const x = side ? 270 + q() * 130 : q() * 160; const y = 764 + q() * 22 + (side ? (330 - x) * 0.06 : x * 0.05); pop += `<path d="M${f(x)} ${f(y)}v10" stroke="#5f8a42" stroke-width="1.300"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(2.4 + q() * 1.8)}" fill="${q() > 0.3 ? '#e2452f' : '#ff7a50'}"/><circle cx="${f(x)}" cy="${f(y)}" r="1" fill="#3a1c24"/>`; } p.add(pop);
  cy(18, 770, 250); cy(56, 776, 176); cy(388, 766, 214);
  return p;
};

S.france = () => {
  const p = new Poster(); const cx = 214;
  p.sky([[0, '#2c3f78'], [0.2, '#6d6ba4'], [0.36, '#d58fa6'], [0.49, '#ffbf9a'], [0.6, '#ffe2ac']]);
  p.rays(cx, 520, 36, '#fff0cc', 0.34); p.sun(98, 452, 34, ['#fff8e0', '#ffc694'], '#ffdcae');
  cloud(p, 80, 352, 110, '#ffe6d4', '#e5929c'); cloud(p, 330, 372, 100, '#ffe6d4', '#e5929c'); cloud(p, 300, 440, 70, '#ffe6d4', '#f0a08e');
  // ferne Dächer
  const q = rng(6); const roofs = (y0, hm, a, b, roof, win, wm, seed, gap = [0, 0]) => { const z = rng(seed); let x = -8; while (x < 404) { const w = wm * (0.8 + z() * 0.7); const h = hm * (0.75 + z() * 0.5); if (x + w > gap[0] && x < gap[1]) { x = gap[1]; gap = [0, 0]; continue; } p.shape(`M${f(x)} ${y0}v${f(-h)}h${f(w)}V${y0}Z`, p.grad([[0, a], [1, b]], RIGHT)); p.shape(`M${f(x - 1)} ${f(y0 - h)}l${f(w * 0.1)} ${f(-hm * 0.34)}h${f(w * 0.8)}l${f(w * 0.1 + 2)} ${f(hm * 0.34)}Z`, roof); p.add(`<path d="M${f(x + w * 0.2)} ${f(y0 - h - hm * 0.3)}v${f(-hm * 0.2)}h${f(w * 0.12)}v${f(hm * 0.2)}Z" fill="${b}"/>`); if (win) { let d = ''; const sx = w / Math.max(3, Math.round(w / 8)); for (let wy = y0 - h + 5; wy < y0 - 6; wy += 11) for (let wx = x + sx * 0.32; wx < x + w - 3; wx += sx) d += `M${f(wx)} ${f(wy)}h3v6h-3Z`; for (let wx = x + sx; wx < x + w - sx; wx += sx * 1.500) d += `M${f(wx)} ${f(y0 - h - 3)}v-5h3.500v5Z`; p.add(`<path d="${d}" fill="${win}"/>`); } x += w; } };
  roofs(628, 48, '#d9a2a0', '#c08a98', ['#a27f9c', '#8a6f94'], '', 26, 3); p.mist(606, 28, '#ffd9b4', 0.7);
  // Eiffelturm: Kontur, Fachwerk als Linien, Plattformen, Bogen
  const half = (y) => 3 + 62 * Math.exp(-(626 - y) / 74) * (1 - 0.0004 * (626 - y)); // halbe Breite
  const side = (s, y0, y1, k = 1) => Array.from({ length: 25 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / 24; return [cx + s * half(y) * k, y]; });
  const iron = () => p.grad([[0, '#d98a62'], [0.4, '#8f5560'], [1, '#43305a']], [cx - 64, 0, cx + 64, 0], true);
  const id = p.id(); const upper = poly([...side(-1, 512, 338), ...side(1, 338, 512)]); const lg = (s) => poly([...side(s, 634, 510), ...side(s, 510, 634, 0.42)]);
  const all = `${upper}${lg(-1)}${lg(1)}`; p.defs += `<clipPath id="${id}"><path d="${all}"/></clipPath>`; p.add(`<path d="${all}" fill="${iron()}"/>`);
  let x1 = ''; for (let y = 634; y > 350;) { const st = Math.max(5, half(y) * 0.42); const h1 = half(y); const h2 = half(y - st); if (y > 512) for (const s of [-1, 1]) x1 += `M${f(cx + s * h1)} ${f(y)}L${f(cx + s * h2 * 0.42)} ${f(y - st)}M${f(cx + s * h1 * 0.42)} ${f(y)}L${f(cx + s * h2)} ${f(y - st)}`; else x1 += `M${f(cx - h1)} ${f(y)}L${f(cx + h2)} ${f(y - st)}M${f(cx + h1)} ${f(y)}L${f(cx - h2)} ${f(y - st)}`; x1 += `M${f(cx - h1)} ${f(y)}H${f(cx + h1)}`; y -= st; }
  p.add(`<g clip-path="url(#${id})"><path d="${x1}" stroke="#ffd9ae" stroke-width="1.500" fill="none" opacity=".7"/></g>`);
  p.add(`<path d="M${f(cx - half(630) * 0.44)} 630Q${cx} 546 ${f(cx + half(630) * 0.44)} 630" fill="none" stroke="${iron()}" stroke-width="5"/>`);
  for (const [y, e, h] of [[574, 5, 7], [512, 4, 6], [366, 3, 5]]) { const w = half(y) + e; p.shape(`M${f(cx - w)} ${y}h${f(w * 2)}v${h}H${f(cx - w)}Z`, iron()); p.add(`<path d="M${f(cx - w)} ${y}h${f(w * 2)}" stroke="#ffe0b4" stroke-width="1.800"/>`); }
  p.add(`<path d="M${cx - 4} 340q4-7 8 0v5h-8ZM${cx} 336v-20" fill="#8f5560" stroke="#8f5560" stroke-width="2.200" stroke-linecap="round"/>`);
  // Sockel stehen im Park
  for (const s of [-1, 1]) p.shape(`M${f(cx + s * 47 - 21)} 640l3-12h36l3 12Z`, p.grad([[0, '#f3cfa8'], [1, '#8a6a80']], RIGHT));
  canopy(p, -10, 410, (x) => 622 + Math.sin(x / 33) * 4 + (Math.abs(x - cx) < 66 ? 13 : 0), 11, ['#3f5a58', '#5a7f62', '#c9b872'], 14);
  roofs(676, 48, '#ffe9cc', '#d9ad9a', ['#7f86a8', '#4d5580'], '#6d6480', 50, 9, [128, 300]);
  p.shape(hill([[128, 662], [214, 656], [300, 662]], 690), ['#b9bf78', '#6f9466']);
  // Lücke für den Turm: Uferpark vor den Häusern
  canopy(p, -10, 410, (x) => 668 + Math.sin(x / 26) * 3, 9, ['#2f4c50', '#476f58', '#b5ad68'], 23);
  // Kaimauer, Seine und Bogenbrücke
  p.shape(`M0 686H${W}v16H0Z`, ['#ecc9a8', '#a87f86']); p.shape(`M0 700H${W}V${H}H0Z`, [[0, '#ffd2a4'], [0.12, '#b98aa0'], [0.4, '#566a9c'], [1, '#22305c']], ['#33437a', RIGHT, 0, 0.5]);
  glints(p, 98, 704, 790, 40, 50, '#fff0d0', 11);
  let br = 'M-10 704V692Q200 672 410 692V704'; for (let i = 5; i > 0; i--) { const a = -10 + i * 84 - 8; br += `H${a}Q${a - 34} ${694 - (i > 1 && i < 5 ? 6 : 0)} ${a - 68} 740H${a - 68}`; }
  const deck = (d) => p.shape(d, p.grad([[0, '#fff0d4'], [0.5, '#e2bda4'], [1, '#8f7490']], RIGHT), ['#6d5a80', DOWN, 0, 0.55]);
  let arches = 'M-10 730V702Q200 684 410 702V730H400'; for (let i = 4; i >= 0; i--) { const b = i * 80 + 72; const a = i * 80 + 8; arches += `V752H${b}V736Q${(a + b) / 2} ${i === 0 || i === 4 ? 696 : 690} ${a} 736V752H${a - 8}`; } deck(`${arches}H-10Z`);
  p.add('<path d="M-10 702Q200 684 410 702" fill="none" stroke="#fff6e0" stroke-width="3.500"/>'); let lamp = ''; for (let i = 0; i < 6; i++) { const x = 0 + i * 80; const y = 702 - Math.sin((x + 10) / 420 * Math.PI) * 9; lamp += `<path d="M${x} ${f(y)}v-20" stroke="#3a3458" stroke-width="2.200"/><circle cx="${x}" cy="${f(y - 22)}" r="9" fill="#ffe2a0" opacity=".35"/><circle cx="${x}" cy="${f(y - 22)}" r="3.800" fill="#fff0bc"/>`; } p.add(lamp);
  let refl = ''; for (let i = 0; i < 34; i++) refl += `M${f(q() * 380)} ${f(754 + q() * 34)}h${f(14 + q() * 36)}`; p.add(`<path d="${refl}" stroke="#ffdcb8" stroke-width="1.600" stroke-linecap="round" opacity=".5"/>`);
  return p;
};

export const SCENES_2 = S;
