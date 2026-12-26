// Landschaften als Reiseposter. Maße: 400 x 867, unten liegen Schriftzug (~750) und Knopfleiste (ab ~770).
import { Poster, W, H, rng, ridge, close, poly, curve, hill, fir, firs, forest, branches, palm } from './poster.mjs';

const RIGHT = [0, 0, 1, 0]; const LEFT = [1, 0, 0, 0]; const DOWN = [0, 0, 0, 1]; const UP = [0, 1, 0, 0];
const f = (n) => Number(n).toFixed(1);

/** Alpen-Massiv: Licht von links, Schattenflanken rechts der Gipfel, Schnee oben */
function alps(p, peaks, base, seed, c) {
  for (const [x, y, w, k] of peaks) {
    const L = ridge([[x - w, base], [x - w * 0.52, y + (base - y) * 0.55], [x - w * 0.24, y + (base - y) * 0.22], [x, y]], seed + k, 0.3, 4);
    const Rr = ridge([[x, y], [x + w * 0.2, y + (base - y) * 0.2], [x + w * 0.5, y + (base - y) * 0.52], [x + w, base]], seed + k + 50, 0.3, 4);
    const spine = ridge([[x, y], [x + w * 0.1, y + (base - y) * 0.25], [x - w * 0.04, y + (base - y) * 0.5], [x + w * 0.16, base]], seed + k + 90, 0.35, 4);
    p.shape(poly([...L, ...Rr.slice(1)]), c.lit, [c.shade, UP, 0.5, 0]);
    p.shape(poly([...spine, ...Rr.slice().reverse()]), c.dark, [c.deep, UP, 0.7, 0.1]);
    // Schneefelder folgen den Flanken und laufen in Zungen aus
    const cut = (side, d) => side.filter(([, yy]) => yy < y + (base - y) * d);
    const r = rng(seed + k + 7); const teeth = (a, b, n, yy, amp) => Array.from({ length: n * 2 + 1 }, (_, i) => [a + ((b - a) * i) / (n * 2), yy + (i % 2 ? amp * (0.5 + r()) : -amp * 0.4 * r())]);
    const l = cut(L, 0.42); const s1 = cut(spine, 0.42); const rr = cut(Rr, 0.36); const s2 = cut(spine, 0.36);
    p.shape(poly([...l, ...s1, ...teeth(s1[s1.length - 1][0], l[0][0], 5, y + (base - y) * 0.42, 16)]), ['#fffdf4', '#ffe9cf']);
    p.shape(poly([...s2, ...teeth(s2[s2.length - 1][0], rr[rr.length - 1][0], 4, y + (base - y) * 0.36, 14), ...rr.slice().reverse()]), ['#b9cbe0', '#8fa9c9']);
  }
}

function castle(p, x, y, s) {
  // Lichtseite links, Schattenseite rechts; alle Baukörper reichen bis unter die Mauerkrone in den Fels
  const wall = (a, b, w, h, dark = 0.3) => p.shape(`M${f(x + a * s)} ${f(y + b * s)}h${f(w * s)}v${f(h * s)}h-${f(w * s)}Z`, p.grad([[0, '#fff6e2'], [1 - dark, '#f0dfc4'], [1 - dark + 0.01, '#b7a99f'], [1, '#9a94a0']], RIGHT));
  const cone = (cx, by, w, h) => p.shape(`M${f(x + (cx - w / 2) * s)} ${f(y + by * s)}L${f(x + cx * s)} ${f(y + (by - h) * s)}L${f(x + (cx + w / 2) * s)} ${f(y + by * s)}Z`, p.grad([[0, '#5f86a8'], [0.5, '#3f6488'], [0.52, '#294663'], [1, '#1f3650']], RIGHT));
  const win = (a, b, n, dx, w = 1.7, h = 4) => { let d = ''; for (let i = 0; i < n; i++) d += `M${f(x + (a + i * dx) * s)} ${f(y + (b + h) * s)}v-${f((h - w / 2) * s)}a${f((w / 2) * s)} ${f((w / 2) * s)} 0 0 1 ${f(w * s)} 0v${f((h - w / 2) * s)}Z`; p.add(`<path d="${d}" fill="#4a4e63"/>`); };
  // hinterer Hauptturm
  wall(43, -66, 9, 70); wall(41.5, -70, 12, 6); cone(47.5, -70, 13, 20); win(46, -58, 1, 0); win(46, -46, 1, 0);
  // Palas mit steilem Dach und Giebel
  wall(0, -38, 36, 46, 0.02); p.shape(`M${f(x - 1.5 * s)} ${f(y - 38 * s)}L${f(x + 6 * s)} ${f(y - 55 * s)}H${f(x + 33 * s)}L${f(x + 37.500 * s)} ${f(y - 38 * s)}Z`, ['#5b81a3', '#2f5070']);
  p.shape(`M${f(x + 36 * s)} ${f(y + 8 * s)}V${f(y - 38 * s)}L${f(x + 41 * s)} ${f(y - 53 * s)}L${f(x + 46 * s)} ${f(y - 38 * s)}V${f(y + 8 * s)}Z`, ['#b5a9a2', '#8c8896']);
  win(4, -32, 7, 4.4); win(4, -23, 7, 4.4); win(4, -14, 7, 4.4, 2, 5); win(39.500, -32, 1, 0); win(39.500, -21, 1, 0);
  // Ecktürme
  wall(-4, -50, 6, 60); cone(-1, -50, 8.500, 17); win(-2, -43, 1, 0); win(-2, -30, 1, 0);
  wall(31, -53, 5, 60); cone(33.500, -53, 7.500, 15); win(32.700, -47, 1, 0);
  // Verbindungsbau und Torbau rechts
  wall(46, -24, 26, 34, 0.02); p.shape(`M${f(x + 45 * s)} ${f(y - 24 * s)}l${f(4 * s)} ${f(-9 * s)}h${f(20 * s)}l${f(4 * s)} ${f(9 * s)}Z`, ['#55799b', '#2f5070']); win(49, -19, 5, 4.6); win(49, -10, 5, 4.6);
  wall(71, -34, 8, 46); cone(75, -34, 10, 15); win(74, -28, 1, 0); win(74, -16, 1, 0);
  wall(79, -14, 15, 26, 0.02); p.add(`<path d="M${f(x + 79 * s)} ${f(y - 14 * s)}${Array.from({ length: 5 }, () => `v${f(-2.500 * s)}h${f(1.500 * s)}v${f(2.500 * s)}h${f(1.500 * s)}`).join('')}Z" fill="#e7d3b8"/>`); win(82, -9, 3, 4); p.add(`<path d="M${f(x + 84 * s)} ${f(y + 12 * s)}v${f(-8 * s)}a${f(2.700 * s)} ${f(2.700 * s)} 0 0 1 ${f(5.400 * s)} 0v${f(8 * s)}Z" fill="#4b4450"/>`);
}

const S = {};

S.bavaria = () => {
  const p = new Poster();
  p.sky([[0, '#1f5c86'], [0.22, '#4b93ad'], [0.42, '#a9cdbd'], [0.56, '#fbdfa6'], [0.7, '#f7b97c']]);
  p.rays(64, 392, 30, '#fff3c4', 0.5); p.sun(64, 392, 26, ['#fffbe0', '#ffe39a'], '#ffe9a8');
  p.shape(close(ridge([[0, 430], [50, 396], [110, 424], [170, 372], [240, 410], [310, 366], [360, 392], [400, 372]], 4, 0.35)), [[0, '#9fb6cc'], [0.3, '#dfc9bd']]);
  alps(p, [[330, 318, 150, 1], [120, 352, 130, 2], [218, 300, 150, 3]], 520, 11, { lit: ['#8fa3bf', '#b9aab2'], dark: ['#4d6b92', '#6f7f9c'], shade: '#5d7599', deep: '#2f4c74' });
  p.mist(500, 44, '#fbe3bd', 0.85);
  p.shape(forest([[0, 512], [60, 496], [130, 518], [200, 505], [280, 520], [400, 488]], 15, null, 3).replace(/null/, ''), ['#6f9c91', '#3f7a70'], ['#2d6362', UP, 0.6, 0]);
  p.mist(530, 26, '#f5e2bd', 0.55);
  // bewaldete Vorberge, daraus wächst der Burgfelsen
  p.shape(forest([[0, 572], [70, 556], [140, 572], [190, 580], [400, 560]], 20, '', 9), ['#3d7a64', '#235446'], ['#153d38', LEFT, 0.6, 0.1]);
  const crag = [...ridge([[150, 640], [168, 596], [176, 566], [190, 538], [206, 531]], 21, 0.25, 3), ...ridge([[206, 531], [290, 529], [352, 531]], 22, 0.03, 2), ...ridge([[352, 531], [364, 552], [374, 590], [400, 622]], 23, 0.25, 3), [400, 680], [150, 680]];
  castle(p, 212, 520, 1.42);
  p.shape(poly(crag), p.grad([[0, '#e6c9a0'], [0.45, '#b79a86'], [1, '#6e6a7a']], RIGHT), [['#4d4c60', RIGHT, 0, 0.9], ['#5d5a63', DOWN, 0, 0.6]]);
  const r = rng(5); let cracks = ''; for (let i = 0; i < 17; i++) { const x = 180 + i * 12 + r() * 6; const y = 540 + r() * 22; cracks += `M${f(x)} ${f(y)}l${f(-3 + r() * 5)} ${f(14 + r() * 14)}l${f(3 + r() * 5)} ${f(10 + r() * 18)}`; }
  p.add(`<path d="${cracks}" fill="none" stroke="#4d4658" stroke-width="1.500" opacity=".55"/>`);
  // Bäume vor Mauerfuß und Fels, damit nichts schwebt
  p.add(firs([[184, 566, 30], [199, 549, 22], [214, 546, 19], [232, 549, 18], [252, 545, 14], [277, 548, 17], [296, 545, 13], [318, 547, 18], [338, 546, 20], [356, 556, 27], [370, 574, 34], [386, 596, 38], [170, 592, 36]], '#1d4a40', '#4f8a5d', 31));
  p.shape(forest([[120, 634], [180, 612], [230, 596], [290, 592], [340, 604], [400, 616]], 32, '', 13), ['#2f6b52', '#173f38'], ['#0e2e2c', LEFT, 0.7, 0.05]);
  // Alpsee mit Spiegelung
  p.shape(hill([[0, 629], [130, 628], [260, 630], [400, 629]]), [[0, '#f3cf97'], [0.12, '#8fbcb4'], [0.35, '#2f7486']], ['#174f63', LEFT, 0.7, 0]);
  let g = ''; const q = rng(8); for (let i = 0; i < 34; i++) { const y = 634 + i * 1.9; const w = 8 + q() * 40; g += `M${f(64 - w / 2 + (q() - 0.5) * 26)} ${f(y)}h${f(w)}`; } p.add(`<path d="${g}" stroke="#fff3c9" stroke-width="1.500" opacity=".75"/>`);
  // Blumenwiese und Rahmenbäume
  p.shape(hill([[0, 676], [90, 690], [190, 706], [300, 696], [400, 672]]), ['#86ab4c', '#3c7040', '#1d4a33'], ['#173f2e', RIGHT, 0.05, 0.75]);
  let fl = ''; const z = rng(15); for (let i = 0; i < 150; i++) { const x = z() * 400; const y = 704 + z() * 90; const c = ['#fff6dc', '#ffd45e', '#e8697d', '#b9a6ec'][Math.floor(z() * 4)]; fl += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.9 + (y - 700) / 50)}" fill="${c}"/>`; } p.add(fl);
  p.add(firs([[8, 742, 210], [48, 746, 142], [386, 738, 176], [350, 742, 112], [80, 742, 84]], '#0e322f', '#2c6148', 71));
  return p.text('BAYERN', '#fff4d6');
};

S.usa = () => {
  const p = new Poster(); const sx = 206; const sy = 468;
  p.sky([[0, '#1d3f66'], [0.2, '#3f7f95'], [0.38, '#e9b872'], [0.53, '#f58a4b'], [0.6, '#e4573d']]);
  p.rays(sx, sy, 36, '#ffe9ad', 0.6); p.sun(sx, sy, 40, ['#fff6cf', '#ffcf6a'], '#ffd98a');
  const r = rng(3); for (const [x, y, w] of [[70, 330, 120], [318, 300, 140], [250, 352, 90], [110, 376, 80]]) p.shape(curve([[x - w, y], [x - w * 0.5, y - 7], [x, y - 9], [x + w * 0.5, y - 5], [x + w, y], [x + w * 0.4, y + 3], [x - w * 0.4, y + 4], [x - w, y]]), p.grad([[0, '#fff0cc', 0.9], [1, '#f08a5a', 0.7]]));
  p.shape(close(ridge([[0, 494], [60, 488], [62, 478], [100, 478], [104, 490], [270, 494], [276, 480], [300, 480], [304, 492], [400, 488]], 8, 0.05)), ['#b45a5c', '#c96a4e']);
  // Tafelberg: senkrechte Wand mit Rippen, waagerechte Schichten, Schuttkegel
  const butte = (x, top, w, base, skirt, seed, spires) => {
    const q = rng(seed); const wallB = top + (base - top) * 0.56; const n = Math.round(w / 9); const crown = [[x, wallB], [x + 2, top + 7]];
    for (let i = 0; i <= n; i++) crown.push([x + 4 + ((w - 8) * i) / n, top + (q() - 0.4) * 5]); crown.push([x + w - 2, top + 9], [x + w, wallB]);
    p.shape(poly([[x - skirt, base], [x - skirt * 0.5, wallB + (base - wallB) * 0.55], [x - 2, wallB - 2], [x + w + 2, wallB - 2], [x + w + skirt * 0.5, wallB + (base - wallB) * 0.5], [x + w + skirt, base]]), ['#c2502f', '#8f3a2e'], ['#571f2a', x > 200 ? RIGHT : LEFT, 0, 0.9]);
    p.shape(poly(crown), p.grad(x > 200 ? [[0, '#ff9a5a'], [0.35, '#d4562f'], [1, '#7c2a2b']] : [[0, '#7c2a2b'], [0.65, '#d4562f'], [1, '#ff9a5a']], RIGHT), ['#4d1826', x > 200 ? RIGHT : LEFT, 0, 0.85]);
    let v = ''; for (let i = 1; i < n; i++) { const xx = x + (w * i) / n + (q() - 0.5) * 4; v += `M${f(xx)} ${f(top + 5 + q() * 10)}L${f(xx + (q() - 0.5) * 3)} ${f(wallB - q() * 12)}`; } p.add(`<path d="${v}" stroke="#5c1d28" stroke-width="2" opacity=".6"/>`);
    let h = ''; for (let i = 0; i < 4; i++) { const yy = wallB + 4 + i * (base - wallB) * 0.2; const e = skirt * (0.12 + i * 0.2); h += `M${f(x - e)} ${f(yy)}L${f(x + w + e)} ${f(yy)}`; } p.add(`<path d="${h}" stroke="#6e2630" stroke-width="1.800" opacity=".45"/>`);
    for (const [sx2, st, sw] of spires || []) p.shape(poly([[sx2, wallB], [sx2 + 1, st + 4], [sx2 + sw * 0.4, st], [sx2 + sw, st + 5], [sx2 + sw + 1, wallB]]), p.grad([[0, '#8a2f2c'], [1, '#f08a50']], RIGHT));
  };
  butte(32, 366, 84, 566, 46, 5, [[120, 402, 12]]); butte(284, 352, 92, 574, 50, 9, [[270, 392, 11]]); butte(176, 440, 26, 520, 22, 12);
  p.mist(530, 30, '#ffb877', 0.55);
  p.shape(hill([[0, 556], [100, 546], [200, 536], [300, 548], [400, 562]]), ['#e0713e', '#a83f2d'], ['#6b2230', DOWN, 0, 0.7]);
  p.shape(hill([[0, 612], [110, 596], [200, 600], [290, 594], [400, 618]]), ['#c95a35', '#6e2a2c'], ['#451724', DOWN, 0, 0.9]);
  // Straße bis zum Horizont
  p.shape('M196 538h12L330 867H74Z', ['#8a6470', '#3b3344', '#241f30'], ['#17131f', DOWN, 0, 0.7]);
  p.add(`<path d="M196 538L74 867h9L198 538ZM208 538L330 867h-9L206 538Z" fill="#ffdfae" opacity=".8"/>`);
  let d = ''; for (let i = 0; i < 9; i++) { const t = (i / 9) ** 1.9; const t2 = ((i + 0.52) / 9) ** 1.9; const a = 542 + t * 330; const b = 542 + t2 * 330; if (b > 660 && a < 742) continue; const wa = 0.6 + t * 4; const wb = 0.6 + t2 * 4; d += `M${f(202 - wa)} ${f(a)}h${f(wa * 2)}L${f(202 + wb)} ${f(b)}h${f(-wb * 2)}Z`; } p.add(`<path d="${d}" fill="#ffc94f"/>`);
  // alter Straßenkreuzer von hinten auf der rechten Spur
  p.add(`<g transform="translate(227 652) scale(.6)"><ellipse cx="0" cy="20" rx="36" ry="5" fill="#140f1a" opacity=".6"/><path d="M-26 14v8h9v-8ZM17 14v8h9v-8Z" fill="#17131f"/><path d="M-18-15C-16-22-10-24 0-24s16 2 18 9l3 9h-42Z" fill="#8fd0c6"/><path d="M-14-13c1-6 5-7 14-7s13 1 14 7l1 5h-30Z" fill="#29465a"/><path d="M-32 0c0-6 8-8 32-8s32 2 32 8l1 14c0 3-3 4-6 4h-54c-3 0-6-1-6-4Z" fill="${p.grad([[0, '#5bc0b4'], [0.5, '#2f9c96'], [1, '#176468']])}"/><path d="M-34-3l8-5 4 9h-11ZM34-3l-8-5-4 9h11Z" fill="#2f9c96"/><circle cx="-26" cy="5" r="3.500" fill="#ff5b4a"/><circle cx="26" cy="5" r="3.500" fill="#ff5b4a"/><path d="M-32 12h64v4h-64Z" fill="#f3ead8"/><path d="M-8 4H8v6H-8Z" fill="#fff4d8"/></g>`);
  // Salbeibüsche
  let sage = ''; const q = rng(77); for (let i = 0; i < 46; i++) { const y = 600 + (i / 46) * 104; const side = i % 2; const edge = 200 + (side ? 1 : -1) * (10 + (y - 538) * 0.4); const x = side ? edge + q() * (400 - edge) : q() * edge; const s = (y - 560) / 62; let b = ''; for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + 0.8 * (k / 8)); b += `M0 0L${f(Math.cos(a) * 9)} ${f(Math.sin(a) * 8 - 1)}`; } sage += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><ellipse cx="3" cy="1" rx="9" ry="2" fill="#2d1220" opacity=".6"/><path d="${b}" stroke="${i % 3 ? '#5d7a58' : '#8a9a62'}" stroke-width="2.600" stroke-linecap="round"/></g>`; } p.add(sage);
  return p.text('ARIZONA', '#ffedc2', 733, 60, 5);
};

S.thailand = () => {
  const p = new Poster(); const sx = 236; const sy = 470;
  p.sky([[0, '#2d2358'], [0.2, '#6b3478'], [0.36, '#c84f79'], [0.48, '#f58a63'], [0.57, '#ffd07f']]);
  p.rays(sx, sy, 32, '#ffe2a6', 0.4); p.sun(sx, sy, 50, ['#fff4c8', '#ffb45c'], '#ffcf85');
  for (const [x, y, w] of [[90, 330, 110], [300, 356, 120], [170, 392, 70], [330, 410, 60]]) p.shape(curve([[x - w, y], [x - w * 0.4, y - 7], [x + w * 0.1, y - 10], [x + w * 0.6, y - 4], [x + w, y], [x, y + 4], [x - w, y]]), p.grad([[0, '#ffc99a', 0.85], [1, '#c4507c', 0.7]]));
  // Karstinseln: steile, runde Kuppen mit Bewuchs, nach hinten heller
  const karst = (x, top, w, base, seed, a, b, sh, veg) => {
    const pts = ridge([[x - w * 0.5, base], [x - w * 0.47, base - (base - top) * 0.5], [x - w * 0.33, top + (base - top) * 0.14], [x - w * 0.05, top], [x + w * 0.24, top + (base - top) * 0.1], [x + w * 0.42, top + (base - top) * 0.42], [x + w * 0.5, base]], seed, 0.16, 4);
    p.shape(poly(pts), [a, b], [sh, x < sx ? LEFT : RIGHT, 0.05, 0.9]);
    const r = rng(seed); let v = ''; for (let i = 0; i < 7; i++) { const xx = x - w * 0.3 + r() * w * 0.6; const yy = top + (base - top) * (0.3 + r() * 0.35); v += `M${f(xx)} ${f(yy)}l${f((r() - 0.5) * 5)} ${f((base - top) * 0.2)}`; } p.add(`<path d="${v}" stroke="#ffd2a0" stroke-width="1.800" opacity=".28"/>`);
    if (veg) { let g = ''; for (const [px, py] of pts.filter((_, i) => i % 3 === 0)) if (py < top + (base - top) * 0.42) g += `<circle cx="${f(px + (x - px) * 0.12)}" cy="${f(py + 4)}" r="${f(4 + r() * 4)}"/>`; p.add(`<g fill="${veg}">${g}</g>`); }
  };
  karst(118, 420, 44, 532, 4, '#d3738a', '#e99a86', '#a8527e'); karst(168, 446, 34, 532, 5, '#d3738a', '#e99a86', '#a8527e'); karst(312, 432, 40, 532, 6, '#c9688a', '#e99a86', '#9c4a7c');
  p.mist(522, 22, '#ffd9a0', 0.7);
  karst(66, 388, 78, 540, 14, '#8a3f78', '#b85c7a', '#54265f', '#6d3069'); karst(358, 372, 92, 542, 17, '#7a3873', '#ad557a', '#4a2159', '#5d2a62');
  // Meer mit Sonnenbahn
  p.shape(`M0 536H${W}V${H}H0Z`, [[0, '#f7a071'], [0.12, '#b5597c'], [0.4, '#4c3a78'], [1, '#1b1b42']], ['#231c50', DOWN, 0, 0.6]);
  const q = rng(9); let g = ''; for (let i = 0; i < 90; i++) { const y = 540 + (i / 90) ** 1.3 * 130; const s = 10 + (y - 536) * 0.36; const w = 4 + q() * s * 0.8; g += `<path d="M${f(sx + (q() - 0.5) * s * 1.9 - w / 2)} ${f(y)}h${f(w)}" stroke-width="${f(1 + (y - 536) / 80)}"/>`; } p.add(`<g stroke="#ffe0a0" stroke-linecap="round" opacity=".85">${g}</g>`);
  // Landzunge mit Tempel: Bäume verdecken den Sockel
  p.shape(hill([[0, 514], [50, 516], [112, 524], [160, 536], [204, 551]], 556), ['#4c2560', '#2d1747'], ['#1b0f33', LEFT, 0.8, 0.1]);
  const chedi = (x, y, s) => { p.shape(`M${x} ${y - 92 * s}l${1.3 * s} ${34 * s}q${1 * s} ${9 * s} ${5 * s} ${13 * s}l${1 * s} ${4 * s}q${10 * s} ${5 * s} ${11 * s} ${22 * s}h${3 * s}v${5 * s}h${3 * s}v${6 * s}h${3 * s}v${10 * s}h${-54.600 * s}v${-10 * s}h${3 * s}v${-6 * s}h${3 * s}v${-5 * s}h${3 * s}q${1 * s} ${-17 * s} ${11 * s} ${-22 * s}l${1 * s} ${-4 * s}q${4 * s} ${-4 * s} ${5 * s} ${-13 * s}Z`, p.grad([[0, '#b8662c'], [0.45, '#f7bf52'], [0.75, '#ffe9a6'], [1, '#d98a3a']], RIGHT), ['#7a3a2a', LEFT, 0, 0.8]); p.add(`<path d="M${x - 12 * s} ${y - 19 * s}h${24 * s}M${x - 17 * s} ${y - 14 * s}h${34 * s}M${x - 5 * s} ${y - 41 * s}h${10 * s}M${x - 3 * s} ${y - 52 * s}h${6 * s}" stroke="#8a4a24" stroke-width="${1.300 * s}"/>`); };
  chedi(104, 530, 1); chedi(72, 526, 0.55); chedi(136, 533, 0.5);
  let bush = ''; const z = rng(21); for (let i = 0; i < 80; i++) { const x = i * 2.450; const y = 527 + Math.max(0, x - 130) * 0.3 + z() * 5; bush += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(4 + z() * 5)}"/>`; } p.add(`<g fill="#2a1545">${bush}</g>`); p.shape('M0 524H130L206 551 196 556H0Z', '#2a1545');
  // Longtailboot auf dem Wasser, mit Spiegelung und Blumenkranz am Bug
  p.add(`<g transform="translate(150 648)"><path d="M8 22c40 12 120 12 172 0-30 20-140 22-172 0Z" fill="#120c2c" opacity=".55"/><path d="M-6-44C2-16 14 2 34 8h118c14-1 26-6 34-14-12 26-24 30-40 32H44C16 24-2-6-12-40Z" fill="${p.grad([[0, '#b55a35'], [0.5, '#6e2f3a'], [1, '#33173a']])}"/><path d="M-4-36C6-10 18 4 36 9h114c12-1 22-5 30-11" stroke="#ffc56b" stroke-width="2.500" fill="none"/><path d="M54-28h84l9 8H45Z" fill="${p.grad([[0, '#ffb35c'], [1, '#c4483f']])}"/><path d="M56-20V8M80-20V8M106-20V8M132-20V8" stroke="#2b1430" stroke-width="2.500"/><path d="M168-2l34 26" stroke="#2b1430" stroke-width="3"/><circle cx="154" cy="-12" r="5" fill="#2b1430"/><path d="M147 6c0-10 3-13 7-13s8 4 8 13Z" fill="#2b1430"/><g stroke-width="4" fill="none" stroke-linecap="round"><path d="M-12-36c6 4 9 2 10-4" stroke="#ff5f8f"/><path d="M-9-30c6 3 9 1 10-4M-8-30c-4 10-2 18 1 26" stroke="#ffd45e"/><path d="M-4-28c-2 10 1 18 5 23" stroke="#7fd6c2"/></g></g>`);
  p.add(palm(10, 800, 420, 26, '#170d2e', '#4a2560', 3, 92) + palm(398, 800, 262, -30, '#170d2e', '#4a2560', 8, 74));
  p.shape(hill([[0, 716], [80, 742], [200, 764], [320, 752], [400, 720]]), ['#2a1742', '#120b26']);
  return p.text('THAILAND', '#ffe6b0', 736, 58, 4);
};

S.china = () => {
  const p = new Poster();
  p.sky([[0, '#164a50'], [0.2, '#3f8480'], [0.4, '#bcc9a0'], [0.55, '#f6d9a0'], [0.7, '#f2b988']]);
  p.sun(286, 384, 46, ['#f4694a', '#c92f2f'], '#ffc08a');
  const peaks = (list, base, a, b, sh, seed, veg) => { for (const [i, [x, top, w]] of list.entries()) { const e = ridge([[x - w * 0.62, base], [x - w * 0.42, top + (base - top) * 0.52], [x - w * 0.22, top + (base - top) * 0.12], [x, top], [x + w * 0.18, top + (base - top) * 0.09], [x + w * 0.4, top + (base - top) * 0.5], [x + w * 0.62, base]], seed + i, 0.2, 4); p.shape(poly(e), [a, b], [sh, RIGHT, 0.05, 0.85]); if (veg) { const r = rng(seed + i); let g = ''; for (const [px, py] of e.filter((_, k) => k % 4 === 0)) if (py < top + (base - top) * 0.4) g += `<ellipse cx="${f(px + (x - px) * 0.14)}" cy="${f(py + 4)}" rx="${f(5 + r() * 5)}" ry="${f(3 + r() * 3)}"/>`; p.add(`<g fill="${veg}">${g}</g>`); let v = ''; for (let k = 0; k < 6; k++) v += `M${f(x - w * 0.25 + r() * w * 0.5)} ${f(top + (base - top) * (0.25 + r() * 0.3))}l${f(r() * 4 - 2)} ${f(16 + r() * 22)}`; p.add(`<path d="${v}" stroke="#f3e3b8" stroke-width="1.800" opacity=".3"/>`); } } };
  peaks([[40, 400, 60], [98, 372, 58], [160, 412, 66], [230, 396, 52], [348, 380, 66], [394, 412, 50]], 540, '#8fb3a0', '#d3d2ac', '#6c9a90', 3);
  p.mist(500, 40, '#fbe6bd', 0.85);
  peaks([[8, 418, 84], [74, 446, 70], [196, 440, 78], [318, 432, 80], [382, 402, 88]], 600, '#4f877d', '#a3b795', '#2f6a68', 20, '#2f6a60');
  p.mist(566, 40, '#f7e3bd', 0.9);
  // Mauer läuft auf dem Bergkamm: vom fernen Grat in Schwüngen nach vorn
  const back = [[-10, 572], [50, 560], [104, 566], [160, 540], [196, 552], [232, 536], [270, 548], [312, 524], [352, 536], [400, 512]];
  p.shape(hill(back), ['#4b8272', '#8fa888'], ['#2a5f58', RIGHT, 0.1, 0.8]);
  const wall = (pts, h, lit, dark, crest) => {
    const top = curve(pts.map(([x, y]) => [x, y - h])); const rev = curve(pts.slice().reverse().map(([x, y]) => [x, y + h * 0.35])).replace('M', 'L');
    p.shape(`${top}${rev}Z`, p.grad([[0, lit], [1, dark]], DOWN), [dark, RIGHT, 0.05, 0.7]);
    p.add(`<path d="${top}" fill="none" stroke="${crest}" stroke-width="${f(h * 0.34)}" stroke-dasharray="${f(h * 0.4)} ${f(h * 0.3)}" transform="translate(0 ${f(-h * 0.12)})"/><path d="${top}" fill="none" stroke="#fff0cc" stroke-width="${f(h * 0.12)}" opacity=".8" transform="translate(0 ${f(h * 0.12)})"/>`);
  };
  const tower = (x, y, s) => { // y = Mauerkrone; Sockel reicht unter die Kammlinie
    p.shape(`M${f(x - 11 * s)} ${f(y + 16 * s)}l${f(1.500 * s)} ${f(-34 * s)}h${f(19 * s)}l${f(1.500 * s)} ${f(34 * s)}Z`, p.grad([[0, '#ffe2ac'], [0.58, '#d9ac78'], [0.6, '#96725f'], [1, '#75584f']], RIGHT), ['#5d4540', DOWN, 0, 0.6]);
    p.shape(`M${f(x - 12 * s)} ${f(y - 18 * s)}h${f(24 * s)}v${f(-3 * s)}h${f(-3.400 * s)}v${f(-4 * s)}h${f(-3.500 * s)}v${f(4 * s)}h${f(-3.400 * s)}v${f(-4 * s)}h${f(-3.500 * s)}v${f(4 * s)}h${f(-3.400 * s)}v${f(-4 * s)}h${f(-3.500 * s)}v${f(4 * s)}h${f(-3.300 * s)}Z`, '#c99c70');
    p.add(`<path d="M${f(x - 6.500 * s)} ${f(y - 4 * s)}v${f(-5 * s)}a${f(2 * s)} ${f(2 * s)} 0 0 1 ${f(4 * s)} 0v${f(5 * s)}ZM${f(x - 0.500 * s)} ${f(y - 4 * s)}v${f(-5 * s)}a${f(2 * s)} ${f(2 * s)} 0 0 1 ${f(4 * s)} 0v${f(5 * s)}Z" fill="#4a3338"/>`);
  };
  wall(back, 5, '#f3d6a2', '#a98566', '#e2be8a'); tower(232, 532, 0.6); tower(312, 520, 0.7); tower(160, 537, 0.5);
  p.mist(588, 26, '#f3dfb5', 0.6);
  const front = [[-10, 640], [40, 612], [92, 598], [140, 622], [190, 660], [246, 668], [300, 640], [350, 604], [410, 584]];
  p.shape(hill(front), ['#3b7360', '#1d4d47', '#12353a'], ['#0d2c33', DOWN, 0, 0.8]);
  p.add(`<g opacity="1">${firs([[18, 656, 34], [34, 664, 42], [52, 654, 30], [118, 646, 30], [130, 656, 40], [144, 664, 32], [262, 692, 30], [276, 700, 42], [292, 694, 34], [330, 660, 30], [344, 672, 44], [360, 666, 34], [382, 650, 32], [394, 660, 42]], '#0f3437', '#2f6d5a', 5)}</g>`);
  wall(front, 13, '#ffe0a8', '#a47c62', '#e6bd88'); tower(92, 588, 1.5); tower(350, 594, 1.6); tower(218, 660, 1.15);
  p.shape(hill([[0, 716], [90, 700], [210, 738], [320, 722], [400, 694]]), ['#1c4d44', '#0c2a2c'], ['#081f24', RIGHT, 0.1, 0.8]);
  // Kiefer im Vordergrund mit waagerechten Nadelwolken
  p.add(`<g fill="none" stroke="#1b1a20" stroke-linecap="round"><path d="M-6 742C30 690 24 640 60 590" stroke-width="13"/><path d="M36 660C60 640 84 640 112 634M46 618C28 600 14 592-4 586M58 596C66 572 80 562 100 556" stroke-width="6"/></g>`);
  const cloud = (x, y, w) => { const r = rng(x + 40); let a = ''; let b = ''; for (let i = 0; i < 9; i++) { const t = i / 8; const xx = x - w / 2 + w * t; const h = 6 + Math.sin(t * Math.PI) * w * 0.13 + r() * 3; a += `<ellipse cx="${f(xx)}" cy="${f(y)}" rx="${f(w * 0.11)}" ry="${f(h)}"/>`; b += `<ellipse cx="${f(xx - 2)}" cy="${f(y - h * 0.35)}" rx="${f(w * 0.08)}" ry="${f(h * 0.45)}"/>`; } p.add(`<g fill="#0f3533">${a}</g><g fill="#3c7a5e">${b}</g>`); };
  cloud(116, 630, 78); cloud(4, 582, 74); cloud(98, 550, 70); cloud(56, 572, 54);
  return p.text('CHINA', '#ffe9bf', 734, 64, 12);
};

S.australia = () => {
  const p = new Poster();
  p.sky([[0, '#141c4a'], [0.2, '#3c3277'], [0.36, '#a44a7e'], [0.49, '#f2795a'], [0.6, '#ffc46e']]);
  const r = rng(12); let st = ''; for (let i = 0; i < 110; i++) { const y = r() ** 1.5 * 330; st += `<circle cx="${f(r() * 400)}" cy="${f(y)}" r="${f(0.5 + r() * 1.1)}" opacity="${f((1 - y / 360) * (0.4 + r() * 0.6))}"/>`; } p.add(`<g fill="#fff6dc">${st}</g>`);
  const star = (x, y, s) => `<path d="M${x} ${y - s}q${s * 0.12} ${s * 0.88} ${s} ${s}q${-s * 0.88} ${s * 0.12} ${-s} ${s}q${-s * 0.12} ${-s * 0.88} ${-s} ${-s}q${s * 0.88} ${-s * 0.12} ${s} ${-s}Z" fill="#fff8e0"/>`;
  p.add(star(300, 318, 9) + star(296, 398, 10) + star(270, 352, 8) + star(326, 346, 8) + star(312, 372, 4));
  for (const [x, y, w] of [[80, 420, 120], [330, 446, 110], [200, 462, 90]]) p.shape(curve([[x - w, y], [x - w * 0.4, y - 6], [x + w * 0.2, y - 9], [x + w, y], [x, y + 4], [x - w, y]]), p.grad([[0, '#ffd092', 0.8], [1, '#d4567a', 0.6]]));
  p.shape(close(ridge([[0, 556], [60, 548], [130, 554], [260, 550], [330, 544], [400, 552]], 6, 0.08)), ['#a2506f', '#c96a5a']);
  // Uluru: breiter Rücken, senkrechte Rinnen, Glut im letzten Licht
  const top = ridge([[34, 566], [48, 530], [66, 500], [92, 484], [140, 474], [200, 470], [262, 472], [312, 480], [340, 496], [358, 524], [372, 566]], 31, 0.05, 3);
  p.shape(poly(top), p.grad([[0, '#ff8a48'], [0.4, '#e2502c'], [0.75, '#a92f2c'], [1, '#6a1f33']], RIGHT), [['#4d1430', RIGHT, 0, 0.85], ['#7a1f30', DOWN, 0, 0.55]]);
  const q = rng(41); for (let i = 0; i < 20; i++) { const x = 64 + i * 13.2 + q() * 6; const y0 = 492 - Math.sin(((x - 34) / 338) * Math.PI) * 16 + q() * 8; const h = 562 - y0; const w = 3 + q() * 6; p.shape(`M${f(x)} ${f(y0)}Q${f(x + w * 0.9)} ${f(y0 + h * 0.5)} ${f(x - 2 + q() * 5)} ${f(y0 + h * (0.75 + q() * 0.25))}Q${f(x + w * 1.700)} ${f(y0 + h * 0.5)} ${f(x + 1.500)} ${f(y0)}Z`, p.grad([[0, '#5c1631', 0.75], [1, '#5c1631', 0.25]])); }
  p.add(`<path d="M70 508C130 492 270 490 340 506M58 528C130 514 280 512 352 528" stroke="#ffb070" stroke-width="1.500" fill="none" opacity=".35"/>`);
  p.mist(566, 16, '#ffb877', 0.6);
  p.shape(hill([[0, 562], [130, 566], [260, 564], [400, 560]]), ['#dc6a3a', '#a33a2c', '#5a1f2c'], ['#4d1a2a', DOWN, 0, 0.7]);
  p.shape(hill([[0, 622], [120, 608], [260, 620], [400, 604]]), ['#b84a2e', '#4d1c2a'], ['#33121f', DOWN, 0, 0.9]);
  // Spinifex-Gras in Reihen, nach vorn größer
  let sp = ''; const z = rng(50); for (let i = 0; i < 95; i++) { const y = 574 + (i / 95) ** 1.5 * 108; const s = 0.25 + (y - 570) / 105; const x = z() * 400; let b = ''; for (let k = 0; k < 11; k++) { const a = -Math.PI * (0.06 + 0.88 * (k / 10)); b += `M0 0Q${f(Math.cos(a) * 5)} ${f(Math.sin(a) * 9)} ${f(Math.cos(a) * 12)} ${f(Math.sin(a) * 9)}`; } sp += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><ellipse cx="4" cy="1" rx="12" ry="2.500" fill="#2b0f1d" opacity=".55"/><path d="${b}" fill="none" stroke="${i % 3 ? '#b59a4c' : '#e5c56a'}" stroke-width="1.700"/></g>`; } p.add(sp);
  // Känguru-Gruppe als Silhouette, Füße auf dem Boden
  const roo = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M3-58c2-5 1-9 3-12 2 3 3 5 3 8 2-3 4-5 6-7 0 5-2 8-4 11 5 2 8 5 9 8-1 3-6 3-10 2-1 6-2 10-1 14 5 4 9 8 11 13l-3 1c-4-4-8-7-12-9 2 8 1 14-3 20 0 4 1 6 3 7h12c1 2 0 3-2 3H-2c-2-6-3-10-3-14-10 6-22 12-38 13 12-5 22-12 28-20-2-14 2-26 10-32 5-4 8-3 8-6Z"/></g>`;
  p.add(`<ellipse cx="292" cy="658" rx="34" ry="4" fill="#2b0f1d" opacity=".6"/><ellipse cx="232" cy="640" rx="20" ry="2.500" fill="#2b0f1d" opacity=".6"/>` + roo(292, 657, 0.95, '#26101f') + roo(234, 640, 0.58, '#3a1626'));
  // Geister-Eukalyptus rahmt links
  const t = branches(44, 752, 96, -1.42, 15, 5, 26, 0.46, 0.76); p.add(t.svg('#3b1c2e')); p.add(`<g transform="translate(-2.500 -1)">${t.svg('#f3cfae').replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${f(w * 0.42)}"`)}</g>`);
  let tuft = ''; for (let k = 0; k < 15; k++) { const a = -Math.PI * (0.04 + 0.92 * (k / 14)); tuft += `M44 758Q${f(44 + Math.cos(a) * 14)} ${f(758 + Math.sin(a) * 20)} ${f(44 + Math.cos(a) * 34)} ${f(758 + Math.sin(a) * 22)}`; } p.add(`<path d="${tuft}" fill="none" stroke="#c9a552" stroke-width="3"/>`);
  const c = rng(61); let leaves = ''; for (const [x, y] of t.tips) for (let i = 0; i < 9; i++) { const a = c() * 7; leaves += `<ellipse cx="${f(x + Math.cos(a) * c() * 17)}" cy="${f(y + Math.sin(a) * c() * 11)}" rx="${f(4 + c() * 5)}" ry="${f(2.200 + c() * 2)}" fill="${['#24303a', '#3d5a4c', '#6d8a5a'][Math.floor(c() * 2.7)]}" transform="rotate(${f(c() * 70 - 35)} ${f(x)} ${f(y)})"/>`; } p.add(leaves);
  return p.text('AUSTRALIEN', '#ffe5b5', 734, 54, 3);
};

S.southafrica = () => {
  const p = new Poster();
  p.sky([[0, '#134f7c'], [0.22, '#3b92ad'], [0.4, '#a7d3c2'], [0.52, '#fce3ae'], [0.62, '#f9c08a']]);
  p.rays(336, 402, 30, '#fff4cc', 0.42); p.sun(336, 402, 24, ['#fffbe4', '#ffe09a'], '#ffeab0');
  p.shape(close(ridge([[0, 520], [70, 500], [150, 512], [300, 506], [400, 494]], 3, 0.1)), ['#9db7c4', '#d9c3b0']);
  // Teufelsspitze, Tafelberg und Löwenkopf als zusammenhängendes Massiv
  const dev = ridge([[-60, 560], [-10, 500], [18, 456], [32, 438], [48, 458], [66, 480], [96, 560]], 5, 0.18, 4);
  p.shape(poly(dev), ['#7f8fa8', '#a88f93'], ['#3d5878', LEFT, 0.8, 0]);
  const table = [...ridge([[30, 562], [62, 512], [80, 476], [86, 430]], 7, 0.12, 3), ...ridge([[86, 430], [170, 427], [240, 429], [304, 427]], 8, 0.025, 4), ...ridge([[304, 427], [310, 472], [328, 510], [366, 562]], 9, 0.12, 3)];
  p.shape(poly(table), p.grad([[0, '#5f7896'], [0.6, '#b2989a'], [1, '#e2b796']], RIGHT), [['#2f4d72', LEFT, 0.85, 0], ['#5a6a86', DOWN, 0, 0.35]]);
  const r = rng(14); for (let i = 0; i < 15; i++) { const x = 104 + i * 13; const w = 4 + r() * 6; p.shape(`M${f(x)} ${f(446 + r() * 6)}l${f(w)} ${f(3)}L${f(x + w * 1.700)} ${f(478 + r() * 20)}L${f(x + w * 0.4)} ${f(526 + r() * 24)}L${f(x - 2)} ${f(480)}Z`, p.grad([[0, '#2c486d', 0.6], [1, '#2c486d', 0.1]])); }
  p.add('<path d="M84 474C150 468 240 469 306 474M74 496C150 489 250 490 314 497" stroke="#ffe0bb" stroke-width="1.800" fill="none" opacity=".4"/>');
  const lh = ridge([[318, 562], [340, 510], [354, 478], [364, 466], [374, 478], [390, 508], [420, 562]], 15, 0.14, 4); p.shape(poly(lh), ['#8a8ea2', '#b99a92'], ['#3f5a78', LEFT, 0.7, 0]);
  // Tischtuch: Wolke liegt auf der Kante und fließt über die Wand
  const c = rng(22); const up = []; const dn = []; for (let i = 0; i <= 26; i++) { const t = i / 26; up.push([66 + t * 262, 428 - Math.sin(t * Math.PI) ** 0.6 * (9 + c() * 9)]); dn.push([318 - t * 240, 432 + Math.sin(t * Math.PI) ** 0.5 * (3 + c() * 5) + (i % 7 === 3 ? 13 : 0)]); }
  p.shape(`${curve(up)}${curve(dn).replace('M', 'L')}Z`, p.grad([[0, '#fffdf2'], [0.6, '#f1f1ea'], [1, '#d3dfe4', 0.55]]));
  p.shape(hill([[0, 548], [70, 540], [150, 548], [240, 542], [330, 540], [400, 546]]), ['#6b9470', '#3f7566'], ['#2a5a5a', LEFT, 0.7, 0.1]);
  // Häuserband am Ufer
  const z = rng(30); let town = ''; for (let i = 0; i < 62; i++) { const x = 40 + i * 5.200 + z() * 2; const h = 3 + z() * (i > 20 && i < 42 ? 11 : 5); town += `<path d="M${f(x)} ${f(562 - h)}h${f(3 + z() * 2)}v${f(h)}h-5Z" fill="${['#fff4dd', '#f3d3b0', '#c9b9b4'][Math.floor(z() * 3)]}"/>`; } p.add(town);
  p.shape(`M0 560H${W}V${H}H0Z`, [[0, '#8fcbbd'], [0.12, '#3a9cab'], [0.35, '#16688c'], [1, '#0f3f63']], ['#0f4a72', LEFT, 0.6, 0]);
  for (const [y, s, a] of [[576, 0.5, 0.5], [592, 0.75, 0.6], [612, 1.1, 0.75], [636, 1.5, 0.9]]) { let d = ''; const q = rng(y); for (let x = -20; x < 420; x += 46 * s) d += `M${f(x + q() * 8)} ${y}q${f(11 * s)} ${f(-6 * s)} ${f(24 * s)} 0t${f(18 * s)} 0`; p.add(`<path d="${d}" fill="none" stroke="#e6fbf2" stroke-width="${f(1.800 * s)}" stroke-linecap="round" opacity="${a}"/>`); }
  // Brandung und Strand
  p.shape(hill([[0, 668], [80, 654], [170, 664], [260, 650], [400, 662]]), '#f4fff8'); p.shape(hill([[0, 674], [80, 661], [170, 672], [260, 657], [400, 669]]), ['#fbe4b2', '#d9a56e', '#8a5a50'], ['#93604f', LEFT, 0.6, 0]);
  // runde Granitfelsen wie in Boulders Beach
  const rock = (x, y, w, h, s) => p.shape(`M${x - w} ${y}C${x - w * 1.05} ${y - h * 0.8} ${x - w * 0.5} ${y - h} ${x} ${y - h}S${x + w * 1.08} ${y - h * 0.6} ${x + w} ${y}Z`, ['#d8bfa8', '#8f7d82', '#4c4a5c'], ['#2e3148', LEFT, 0.85, s]);
  rock(20, 742, 66, 90, 0.1); rock(384, 738, 52, 80, 0);
  const pen = (x, y, s, fl = 1) => p.add(`<g transform="translate(${x} ${y}) scale(${s * fl} ${s})"><ellipse cx="4" cy="0" rx="17" ry="3" fill="#6b4640" opacity=".5"/><path d="M-6-2l-6 3h11ZM5-2l-5 3h11Z" fill="#2a2a38"/><path d="M0-50c8 0 11 6 11 12 4 7 5 14 4 22-1 10-6 15-15 15s-14-5-14-15c0-8 1-15 4-22 0-6 3-12 10-12Z" fill="#1e2536"/><path d="M4-36c6 6 8 13 7 20-1 9-4 13-9 13-6 0-9-5-9-13 0-8 4-16 11-20Z" fill="#fff8ea"/><path d="M3-34c-8 3-11 11-10 24" stroke="#1e2536" stroke-width="2" fill="none"/><path d="M2-47c6 0 8 4 7 8-3 4-9 3-11 0 0-4 1-7 4-8Z" fill="#fff8ea"/><path d="M4-48c5 0 7 3 7 6l-8 1Z" fill="#1e2536"/><path d="M10-43l9 2-9 2Z" fill="#1e2536"/><circle cx="7" cy="-43" r="1.200" fill="#f28fa0"/><path d="M-10-33c-7 7-8 14-6 21 4-3 7-8 8-14Z" fill="#141a28"/></g>`);
  pen(18, 654, 0.95); pen(158, 688, 0.78); pen(190, 684, 0.64, -1); pen(352, 668, 0.7, -1);
  // Proteen im Vordergrund
  p.shape(hill([[0, 738], [90, 752], [220, 764], [330, 752], [400, 730]]), ['#3f7a55', '#143c3a'], ['#0d2f33', DOWN, 0, 0.8]);
  const protea = (x, y, s, rot) => { let o = ''; for (let i = 0; i < 9; i++) { const a = -62 + i * 15.500; o += `<path d="M0 0C-7-14-6-30 0-40 6-30 7-14 0 0Z" fill="${i % 2 ? '#f39ab0' : '#cf4470'}" transform="rotate(${a})"/>`; } for (let i = 0; i < 7; i++) o += `<path d="M0 0C-6-12-5-22 0-30 5-22 6-12 0 0Z" fill="${i % 2 ? '#ffd3d3' : '#ee7f9c'}" transform="rotate(${-36 + i * 12})"/>`; let lf = ''; for (let i = 0; i < 5; i++) lf += `<path d="M0 ${10 + i * 12}C${14} ${2 + i * 12} ${24} ${4 + i * 12} ${32} ${-6 + i * 12} ${28} ${10 + i * 12} ${14} ${16 + i * 12} 0 ${10 + i * 12}Z" fill="${i % 2 ? '#2f6a4c' : '#5a9a62'}" transform="scale(${i % 2 ? -1 : 1} 1)"/>`; p.add(`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0V80" stroke="#22503f" stroke-width="5"/>${lf}${o}</g>`); };
  protea(30, 742, 0.95, -10); protea(376, 732, 1.05, 9); protea(338, 766, 0.7, -6); protea(74, 768, 0.65, 8);
  return p.text('SÜDAFRIKA', '#17395c', 736, 56, 3);
};

S.namibia = () => {
  const p = new Poster();
  p.sky([[0, '#174f7d'], [0.2, '#3f8ea9'], [0.38, '#b5cfae'], [0.52, '#fbd894'], [0.65, '#f7a868']]);
  p.rays(70, 352, 32, '#fff1c2', 0.42); p.sun(70, 352, 30, ['#fffbe0', '#ffd98a'], '#ffe6a4');
  p.shape(close(ridge([[0, 500], [90, 470], [170, 492], [260, 462], [340, 484], [400, 460]], 2, 0.06)), ['#d99a7f', '#e8ab7c']);
  /** Düne: Licht links der Kammlinie, scharfe Schattenflanke rechts */
  const dune = (left, crest, right, base, litC, darkC, sh) => {
    const c = curve(crest); const l = curve([...left, crest[0]]);
    p.shape(`${l}${c.replace(/^M[\d.-]+ [\d.-]+/, '')}L${left[0][0]} ${base}Z`, litC, [sh[0], LEFT, 0.55, 0]);
    const rr = curve([crest[0], ...right]); p.shape(`${rr}L${crest[crest.length - 1][0]} ${base}${curve(crest.slice().reverse()).replace('M', 'L')}Z`, darkC, [sh[1], DOWN, 0.75, 0.1]);
    p.add(`<path d="${c}" fill="none" stroke="#ffe2a8" stroke-width="2" opacity=".85"/>`);
  };
  dune([[-20, 540], [40, 500], [90, 470]], [[128, 448], [146, 474], [132, 500], [156, 530], [150, 580]], [[176, 474], [230, 512], [300, 556]], 640, ['#f0925a', '#d9683c'], ['#a8453a', '#8a3438'], ['#c4553a', '#6b2438']);
  p.mist(556, 26, '#ffcf96', 0.4);
  dune([[60, 640], [130, 560], [200, 470], [244, 410]], [[270, 374], [286, 414], [262, 458], [292, 506], [272, 556], [312, 606], [300, 668]], [[310, 398], [350, 440], [420, 494]], 680, ['#ffa65c', '#ee7436', '#c94c2a'], ['#a03a30', '#6e2231', '#521a2c'], ['#d9562e', '#3d1228']);
  // Windrippen auf der Lichtseite
  const r = rng(4); let rip = ''; for (let i = 0; i < 26; i++) { const y = 470 + i * 7.400; const x0 = 264 - (y - 400) * 0.93 + r() * 10; const x1 = 262 + Math.sin(y / 24) * 16 - 14; if (x1 - x0 > 20) { const m = (x0 + x1) / 2; rip += `M${f(x0 + 12)} ${f(y + 8)}Q${f(m)} ${f(y - 5)} ${f(x1)} ${f(y - 2)}`; } } p.add(`<path d="${rip}" fill="none" stroke="#b8431f" stroke-width="1.300" opacity=".4"/>`);
  dune([[-20, 690], [-10, 640]], [[24, 584], [58, 606], [92, 616], [128, 646], [150, 676]], [[70, 588], [140, 622], [230, 676]], 690, ['#f7934c', '#d95f30'], ['#94352e', '#6b2230'], ['#c94f2a', '#45162a']);
  // Salzpfanne mit Trockenrissen
  p.shape(hill([[0, 664], [110, 670], [250, 666], [400, 660]]), ['#fff0cf', '#eccb9a', '#a8786a'], ['#b98a72', DOWN, 0, 0.6]);
  const q = rng(17); let cr = ''; const rows = [676, 684, 695, 709, 727, 750, 780]; for (let k = 0; k < rows.length - 1; k++) { const n = 15 - k * 1.6; for (let i = 0; i < n; i++) { const x = (400 * (i + q() * 0.6)) / n; cr += `M${f(x)} ${rows[k]}L${f(x + (x - 200) * 0.05 + (q() - 0.5) * 12)} ${rows[k + 1]}`; } let d = `M0 ${rows[k]}`; for (let x = 0; x <= 400; x += 26) d += `L${x} ${f(rows[k] + (q() - 0.5) * (3 + k * 1.500))}`; cr += d; } p.add(`<path d="${cr}" fill="none" stroke="#a87a62" stroke-width="1.200" opacity=".6"/>`);
  // tote Kameldornbäume mit langen Schatten
  const tree = (x, y, len, w, seed, ang = -1.52) => { const t = branches(x, y, len, ang, w, 6, seed, 0.56, 0.75); p.add(`<g transform="translate(${x} ${y}) matrix(1 0 1.500 -.2 0 0) translate(${-x} ${-y})" opacity=".45">${t.svg('#8a5a55')}</g>`); p.add(t.svg('#2a1420')); p.add(`<g transform="translate(-1.600 0)">${t.svg('#a35a44').replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${f(v * 0.3)}"`)}</g>`); };
  tree(330, 690, 34, 7, 12); tree(196, 678, 18, 4, 33); tree(76, 728, 62, 13, 45, -1.42);
  return p.text('NAMIBIA', '#7c2a26', 740, 62, 6);
};

S.sea = () => {
  const p = new Poster();
  p.sky([[0, '#1a4f86'], [0.2, '#3f93b8'], [0.4, '#b3dccb'], [0.52, '#ffe4ab'], [0.6, '#ffbf86']]);
  p.rays(120, 470, 32, '#fff5cf', 0.45); p.sun(120, 470, 34, ['#fffce6', '#ffdf96'], '#ffeab0');
  const cl = (x, y, s, seed) => { const c = rng(seed); let o = ''; for (let i = 0; i < 13; i++) { const t = i / 12; o += `<circle cx="${f(x + (t - 0.5) * 120 * s)}" cy="${f(y - Math.sin(t * Math.PI) * 15 * s)}" r="${f((7 + Math.sin(t * Math.PI) * 15 + c() * 6) * s)}"/>`; } const id = p.id(); p.defs += `<clipPath id="${id}"><path d="M0 0H400V${y + 5 * s}H0Z"/></clipPath>`; p.add(`<g clip-path="url(#${id})" fill="${p.grad([[0, '#fffdf2'], [0.7, '#ffe6c4'], [1, '#e9b39a']], [0, y - 40 * s, 0, y + 6 * s], true)}">${o}</g>`); };
  cl(300, 356, 1.1, 4); cl(70, 398, 0.7, 6); cl(230, 432, 0.5, 9);
  p.shape(`M0 520H${W}V${H}H0Z`, [[0, '#ffd9a0'], [0.05, '#7cc3bd'], [0.25, '#2586a4'], [1, '#0f3f6b']], ['#0f4f7c', RIGHT, 0, 0.6]);
  const q = rng(9); let g = ''; for (let i = 0; i < 60; i++) { const y = 523 + i * 2.300; const s = 14 + i * 1.200; const w = 4 + q() * s; g += `<path d="M${f(120 + (q() - 0.5) * s * 1.600 - w / 2)} ${f(y)}h${f(w)}" stroke-width="${f(1 + i / 40)}"/>`; } p.add(`<g stroke="#fff4cc" stroke-linecap="round" opacity=".85">${g}</g>`);
  // Segelboot
  p.add(`<g transform="translate(84 566)"><path d="M-20 6h42c-6 6-34 6-42 0Z" fill="#0f3f6b" opacity=".4"/><path d="M-22-3h46l-8 9h-30Z" fill="#a83a35"/><path d="M0-3v-52" stroke="#4a2f38" stroke-width="1.800"/><path d="M2-54C16-40 22-22 22-7H2Z" fill="${p.grad([[0, '#fffdf2'], [1, '#ffd3a4']])}"/><path d="M-2-48C-10-34-16-20-18-7h16Z" fill="#e6c4b0"/></g>`);
  for (const [y, s, a] of [[600, 0.7, 0.5], [622, 1, 0.65], [650, 1.4, 0.85]]) { let d = ''; const z = rng(y); for (let x = -20; x < 420; x += 46 * s) d += `M${f(x + z() * 10)} ${y}q${f(11 * s)} ${f(-6 * s)} ${f(24 * s)} 0t${f(18 * s)} 0`; p.add(`<path d="${d}" fill="none" stroke="#eafff6" stroke-width="${f(1.800 * s)}" stroke-linecap="round" opacity="${a}"/>`); }
  // Landzunge mit Leuchtturm: Turm steht im Fels, davor Grasnarbe
  const head = [...ridge([[214, 660], [232, 610], [244, 576], [262, 556]], 5, 0.2, 3), ...ridge([[262, 556], [320, 546], [400, 536]], 6, 0.05, 3), [400, 690], [214, 690]];
  const tx = 316;
  p.shape(`M${tx - 15} 560L${tx - 9} 424h18L${tx + 15} 560Z`, p.grad([[0, '#fffaf0'], [0.5, '#f3dccb'], [1, '#a88f98']], RIGHT), ['#6f6a86', RIGHT, 0, 0.75]);
  for (const [a, b] of [[448, 472], [496, 520]]) { const w = (y) => 9 + ((y - 424) / 136) * 6; p.shape(`M${f(tx - w(a))} ${a}H${f(tx + w(a))}L${f(tx + w(b))} ${b}H${f(tx - w(b))}Z`, p.grad([[0, '#e8574a'], [0.55, '#c23a3a'], [1, '#6e2238']], RIGHT)); }
  p.add(`<path d="M${tx - 13} 424h26v-4h-26Z" fill="#33364e"/><path d="M${tx - 7} 420v-15h14v15Z" fill="#ffe99a"/><path d="M${tx - 7} 420v-15M${tx} 420v-15M${tx + 7} 420v-15" stroke="#33364e" stroke-width="1.500"/><path d="M${tx - 10} 405Q${tx} 388 ${tx + 10} 405Z" fill="#b8353a"/><path d="M${tx} 396v-8" stroke="#33364e" stroke-width="2"/><path d="M${tx - 3} 484h6v8h-6ZM${tx - 4} 556v-13a4 4 0 0 1 8 0v13Z" fill="#33364e"/>`);
  p.shape('M338 556v-22h36v22Z', ['#fff6e6', '#d9b8a8']); p.shape('M333 535l8-14h30l8 14Z', ['#d9574a', '#8f2c3a']); p.add('<path d="M345 541h6v7h-6ZM361 541h6v7h-6Z" fill="#33364e"/>');
  p.shape(poly(head), ['#c99a7c', '#7d6472', '#3b3a56'], [['#2a2c4a', RIGHT, 0, 0.8], ['#4d3f55', DOWN, 0, 0.5]]);
  p.shape(`${curve([[240, 580], [256, 556], [300, 551], [350, 547], [402, 538]])}L402 556${curve([[402, 556], [340, 562], [290, 566], [262, 572], [240, 590]]).replace('M', 'L')}Z`, ['#a4b85a', '#4c7c4a']);
  p.shape(hill([[0, 672], [90, 686], [200, 672], [300, 684], [400, 668]]), '#f7fff8'); p.shape(hill([[0, 681], [90, 696], [200, 682], [300, 695], [400, 678]]), ['#ffe3ac', '#dba66c', '#8f6256'], ['#a3705a', RIGHT, 0, 0.6]);
  let gr = ''; const z = rng(70); for (let i = 0; i < 120; i++) { const side = i % 2; const x = side ? 400 - z() ** 1.6 * 110 : z() ** 1.6 * 100; const y = 766 + z() * 14; const h = 30 + z() * 60; const l = (z() - 0.5) * 40 + (side ? -12 : 12); gr += `<path d="M${f(x)} ${f(y)}Q${f(x)} ${f(y - h * 0.6)} ${f(x + l)} ${f(y - h)}" stroke="${['#2f5f48', '#7a9a4e', '#c9b25e'][i % 3]}"/>`; } p.add(`<g fill="none" stroke-width="2.200" stroke-linecap="round">${gr}</g>`);
  for (const [x, y, s] of [[190, 400, 1], [214, 414, 0.7], [160, 424, 0.6]]) p.add(`<path d="M${x - 10 * s} ${y - 4 * s}q${6 * s} ${-5 * s} ${10 * s} ${4 * s}q${4 * s} ${-9 * s} ${10 * s} ${-4 * s}" fill="none" stroke="#33506e" stroke-width="${2 * s}" stroke-linecap="round"/>`);
  return p;
};

S.night = () => {
  const p = new Poster();
  p.sky([[0, '#070b26'], [0.25, '#141d52'], [0.45, '#2b3f86'], [0.58, '#5a6fae'], [0.66, '#a88fb8']]);
  const r = rng(12); let mw = ''; for (let i = 0; i < 900; i++) { const t = r(); const w = (r() + r() + r() - 1.5) * 90; const x = 40 + t * 330 + w * 0.8; const y = 520 - t * 560 + w * 0.5; mw += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.3 + r() * 0.8)}" opacity="${f(0.25 + r() * 0.6)}"/>`; }
  p.defs += '<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>';
  p.add('<path d="M20 540L380-40" stroke="#8d9be6" stroke-width="80" opacity=".32" filter="url(#blur)"/><path d="M60 470L350 0" stroke="#e8b9d6" stroke-width="26" opacity=".3" filter="url(#blur)"/>'); p.add(`<g fill="#fff6e4">${mw}</g>`);
  let st = ''; for (let i = 0; i < 70; i++) st += `<circle cx="${f(r() * 400)}" cy="${f(r() * 440)}" r="${f(0.9 + r() * 1.300)}" fill="${r() > 0.7 ? '#ffe5a0' : '#fff'}"/>`; p.add(st);
  p.add('<path d="M330 344l-70 34" stroke="#fff6d8" stroke-width="2.500" stroke-linecap="round" opacity=".9"/><circle cx="260" cy="378" r="2.500" fill="#fff"/>');
  alps(p, [[70, 432, 130, 1], [338, 416, 140, 2], [206, 388, 150, 3]], 590, 60, { lit: ['#7f90cc', '#8a86ba'], dark: ['#2f3f80', '#454f8c'], shade: '#445298', deep: '#1a2558' });
  p.mist(584, 32, '#a9a6d8', 0.6);
  p.shape(forest([[0, 596], [90, 584], [180, 598], [280, 586], [400, 594]], 20, '', 5), ['#24346e', '#131d48'], ['#0b1233', DOWN, 0, 0.7]);
  p.shape(`M0 604H${W}V${H}H0Z`, [[0, '#7f86c4'], [0.1, '#3d4f98'], [0.4, '#141d50'], [1, '#080c28']], ['#0b1238', LEFT, 0.6, 0.1]);
  // Spiegelung der Gipfel
  let w = ''; for (let i = 0; i < 40; i++) w += `M${f(r() * 360)} ${f(612 + r() * 90)}h${f(12 + r() * 40)}`; p.add(`<path d="${w}" stroke="#dfe3ff" stroke-width="1.300" opacity=".4"/>`);
  p.shape(hill([[0, 698], [110, 716], [230, 726], [330, 712], [400, 690]]), ['#141f45', '#070b20'], ['#04071a', DOWN, 0, 0.8]);
  // Zelt mit warmem Licht
  p.add(`<g transform="translate(252 722) scale(1 .22)"><circle r="80" fill="${p.radial([[0, '#ffb95c', 0.8], [1, '#ffb95c', 0]], 0, 0, 80)}"/></g>`); p.shape('M216 722L250 682 288 722Z', ['#ffd685', '#e8763c'], ['#8a3340', RIGHT, 0, 0.7]); p.add('<path d="M250 682L244 722h14Z" fill="#fff0b8"/><path d="M250 682l-4-6M250 682l4-6" stroke="#2a1c30" stroke-width="2"/>');
  p.add(firs([[10, 760, 220], [52, 764, 150], [390, 756, 230], [348, 760, 140], [92, 762, 86]], '#050a1e', '#1c2c5e', 81));
  return p;
};

S.blossom = () => {
  const p = new Poster();
  p.sky([[0, '#3d3c74'], [0.2, '#7a5b94'], [0.38, '#cf86a4'], [0.52, '#f8c0ae'], [0.64, '#ffe3bd']]);
  p.sun(292, 416, 44, ['#fff6e0', '#ffc9b0'], '#ffe0c8');
  // Vulkan mit Schneehaube
  const left = [[20, 600], [70, 548], [118, 488], [152, 432], [166, 410]]; const right = [[214, 410], [230, 434], [264, 490], [314, 548], [372, 600]];
  p.shape(poly([...ridge(left, 3, 0.05, 3), [178, 414], [190, 408], [203, 413], ...ridge(right, 4, 0.05, 3)]), p.grad([[0, '#8a78ae'], [0.55, '#a98bb4'], [1, '#e2a7ae']], RIGHT), [['#4f4a86', LEFT, 0.7, 0], ['#5d5490', DOWN, 0, 0.4]]);
  p.shape('M118 488L152 432 166 410 178 414 190 408 203 413 214 410 230 434 264 490 250 478 243 504 230 474 218 512 206 476 192 520 180 478 166 508 154 474 140 502 133 474Z', p.grad([[0, '#d9d3ee'], [0.5, '#fffaf2'], [1, '#ffe6dc']], RIGHT));
  p.mist(560, 34, '#ffe6d2', 0.9);
  p.shape(forest([[0, 590], [90, 578], [200, 592], [300, 580], [400, 590]], 14, '', 5), ['#8b6d9e', '#5d4c82'], ['#3f3a70', DOWN, 0, 0.6]);
  p.shape(`M0 594H${W}V${H}H0Z`, [[0, '#ffd9c4'], [0.15, '#d795ae'], [0.45, '#7d5d97'], [1, '#33305f']], ['#3f3a72', LEFT, 0.6, 0]);
  const q = rng(9); let g = ''; for (let i = 0; i < 44; i++) { const y = 598 + i * 2.300; const s = 14 + i; const ww = 5 + q() * s; g += `M${f(292 + (q() - 0.5) * s * 1.500 - ww / 2)} ${f(y)}h${f(ww)}`; } p.add(`<path d="${g}" stroke="#fff0dc" stroke-width="1.800" stroke-linecap="round" opacity=".8"/>`);
  // Pagode auf bewaldetem Ufer, Bäume verdecken den Sockel
  const px = 72; const by = 622;
  p.shape(hill([[0, 604], [60, 602], [120, 612], [176, 634]], 640), ['#5a477c', '#352f60']);
  for (let i = 4; i >= 0; i--) { const y = by - i * 25; const w2 = 27 - i * 3; p.shape(`M${px - w2 * 0.62} ${y}v-18h${w2 * 1.24}v18Z`, p.grad([[0, '#8e3b52'], [0.6, '#d95f55'], [1, '#ff9a72']], RIGHT)); p.add(`<path d="M${f(px - w2 * 0.34)} ${y - 3}v-9h${f(w2 * 0.2)}v9ZM${f(px + w2 * 0.14)} ${y - 3}v-9h${f(w2 * 0.2)}v9Z" fill="#ffe0a0"/>`); p.shape(`M${f(px - w2 * 1.3)} ${y - 15}Q${f(px - w2 * 0.7)} ${y - 18} ${f(px - w2 * 0.55)} ${y - 27}H${f(px + w2 * 0.55)}Q${f(px + w2 * 0.7)} ${y - 18} ${f(px + w2 * 1.3)} ${y - 15}Q${px} ${y - 20} ${f(px - w2 * 1.3)} ${y - 15}Z`, ['#5b4a7e', '#2a2650']); }
  p.add(`<path d="M${px} ${by - 126}v-24M${px - 4} ${by - 134}h8M${px - 3} ${by - 140}h6" stroke="#2a2650" stroke-width="2"/>`);
  let bush = ''; const z = rng(6); for (let i = 0; i < 70; i++) { const x = i * 2.600; bush += `<circle cx="${f(x)}" cy="${f(618 + Math.max(0, x - 110) * 0.3 + z() * 6)}" r="${f(5 + z() * 6)}" fill="${['#e88fae', '#c96a96', '#ffc2cd'][Math.floor(z() * 3)]}"/>`; } p.add(bush); p.shape('M0 624H120L186 645 178 650H0Z', '#352f60');
  p.shape(hill([[0, 712], [110, 730], [230, 744], [330, 730], [400, 704]]), ['#45396f', '#1f1c40']);
  // Kirschzweige im Vordergrund
  const blossom = (x, y, s, rot, dark) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})">${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0C-7-4-7-12-2.500-14L0-12 2.500-14C7-12 7-4 0 0Z" fill="${dark ? '#e98bab' : '#ffd3da'}" transform="rotate(${a})"/>`).join('')}<circle r="2.600" fill="${dark ? '#a83a68' : '#e0638c'}"/></g>`;
  for (const [x, y, len, ang, w, seed] of [[408, 762, 92, -1.95, 14, 5], [-8, 740, 40, -0.5, 8, 11]]) { const t = branches(x, y, len, ang, w, 5, seed, 0.5, 0.78); p.add(t.svg('#2a1c38')); const c = rng(seed + 60); let o = ''; const pts = t.tips.flatMap(([a, b]) => Array.from({ length: 5 }, () => [a + (c() - 0.5) * 34, b + (c() - 0.5) * 26])); pts.forEach(([a, b], i) => { o += blossom(a, b, 0.5 + c() * 0.4, c() * 72, i % 3 === 0); }); p.add(o); }
  let pet = ''; for (let i = 0; i < 34; i++) pet += `<ellipse cx="${f(q() * 400)}" cy="${f(430 + q() * 360)}" rx="3.600" ry="2" fill="#ffd3da" opacity="${f(0.5 + q() * 0.5)}" transform="rotate(${f(q() * 90)} 200 600)"/>`; p.add(pet);
  return p;
};

export const SCENES = S;
