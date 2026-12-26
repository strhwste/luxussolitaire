// Zeichenhelfer für die Landschaften: Ebenen, Verläufe, gekörnte Schatten, Bäume.
export const W = 400; export const H = 867;

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => Number(n).toFixed(1);
const pts = (p) => p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');

export class Poster {
  constructor() { this.defs = ''; this.body = ''; this.n = 0; }
  id() { return `i${this.n++}`; }
  add(s) { this.body += s; return this; }
  /** Verlauf; dir = [x1,y1,x2,y2] in Flächenanteilen, stops = [Position, Farbe, Deckkraft] */
  grad(stops, dir = [0, 0, 0, 1], abs = false) {
    const id = this.id();
    this.defs += `<linearGradient id="${id}" ${abs ? 'gradientUnits="userSpaceOnUse"' : ''} x1="${dir[0]}" y1="${dir[1]}" x2="${dir[2]}" y2="${dir[3]}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
    return `url(#${id})`;
  }
  radial(stops, cx, cy, r) {
    const id = this.id();
    this.defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
    return `url(#${id})`;
  }
  /** Punktraster wie im Siebdruck: Deckkraft des Verlaufs wird zur Körnungsdichte */
  stipple(color) {
    const id = this.id();
    this.defs += `<filter id="${id}" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${this.n}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 0 0 0 -1" result="a"/><feComposite in="SourceAlpha" in2="a" operator="arithmetic" k2="1" k3="1" k4="-1"/><feComponentTransfer result="m"><feFuncA type="linear" slope="3.5"/></feComponentTransfer><feFlood flood-color="${color}"/><feComposite in2="m" operator="in"/></filter>`;
    return `url(#${id})`;
  }
  /** Fläche mit Verlauf und optional gekörntem Schatten: shade = [Farbe, Richtung, von, bis] */
  shape(d, fill, shade) {
    const c = Array.isArray(fill) ? this.grad(fill.map((x, i) => (Array.isArray(x) ? x : [i / (fill.length - 1), x]))) : fill;
    this.body += `<path d="${d}" fill="${c}"/>`;
    for (const s of shade ? (Array.isArray(shade[0]) ? shade : [shade]) : []) {
      const [color, dir, a, b] = s;
      this.body += `<path d="${d}" fill="${this.grad([[0, '#000', a], [1, '#000', b]], dir)}" filter="${this.stipple(color)}"/>`;
    }
    return this;
  }
  sky(stops) { return this.shape(`M0 0H${W}V${H}H0Z`, stops); }
  sun(x, y, r, colors, glow) {
    this.body += `<circle cx="${x}" cy="${y}" r="${r * 6}" fill="${this.radial([[0, glow, 0.75], [0.35, glow, 0.3], [1, glow, 0]], x, y, r * 6)}"/>`;
    this.body += `<circle cx="${x}" cy="${y}" r="${r}" fill="${this.grad([[0, colors[0]], [1, colors[1]]])}"/>`;
    return this;
  }
  /** Sonnenstrahlen: Keile, nach außen auslaufend, gekörnt */
  rays(x, y, n, color, alpha = 0.4, len = 900, off = 0) {
    const w = (Math.PI * 2) / n; let d = '';
    for (let i = 0; i < n; i++) { const a = i * w + off; d += `M${x} ${y}L${f(x + Math.cos(a) * len)} ${f(y + Math.sin(a) * len)}L${f(x + Math.cos(a + w / 2) * len)} ${f(y + Math.sin(a + w / 2) * len)}Z`; }
    this.body += `<path d="${d}" fill="${this.radial([[0, color, alpha], [1, color, 0]], x, y, len * 0.75)}"/>`;
    return this;
  }
  mist(y, h, color, a = 0.6) {
    this.body += `<rect x="0" y="${y - h}" width="${W}" height="${h * 2}" fill="${this.grad([[0, color, 0], [0.5, color, a], [1, color, 0]])}"/>`;
    return this;
  }
  text(s, color, y = 733, size = 62, spacing = 6) {
    this.body += `<text x="${W / 2 + spacing / 2}" y="${y}" text-anchor="middle" font-family="Poster" font-size="${size}" letter-spacing="${spacing}" fill="${color}">${s}</text>`;
    return this;
  }
  svg() { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${this.defs}</defs>${this.body}<rect width="${W}" height="${H}" fill="${this.grad([[0, '#000', 0.28], [0.3, '#000', 0.05], [0.7, '#000', 0], [1, '#000', 0.3]])}"/></svg>`; }
}

/** Zackiger Kamm durch Stützpunkte, rough = Rauheit */
export function ridge(points, seed, rough = 0.12, depth = 5) {
  const r = rng(seed); let p = points;
  for (let k = 0; k < depth; k++) { const q = []; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); q.push(a, [(a[0] + b[0]) / 2 + (r() - 0.5) * l * rough * 0.5, (a[1] + b[1]) / 2 + (r() - 0.5) * l * rough]); } q.push(p[p.length - 1]); p = q; }
  return p;
}
export const close = (p, y = H) => `M${pts(p)}L${f(p[p.length - 1][0])} ${y}L${f(p[0][0])} ${y}Z`;
export const poly = (p) => `M${pts(p)}Z`;
/** weiche Kurve durch Punkte (Catmull-Rom) */
export function curve(p) {
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i]; const b = p[i]; const c = p[i + 1]; const e = p[i + 2] || c; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }
  return d;
}
export const hill = (p, y = H) => `${curve(p)}L${p[p.length - 1][0]} ${y}L${p[0][0]} ${y}Z`;

/** Nadelbaum mit Lichtseite rechts */
export function fir(x, y, h, dark, light, seed = 1) {
  const r = rng(seed); const n = Math.max(5, Math.round(h / 11)); const L = [[x, y - h]]; const Rr = [[x, y - h]];
  for (let i = 1; i <= n; i++) {
    const t = i / n; const w = h * 0.21 * t; const yy = y - h + h * 0.93 * t;
    L.push([x - w * (0.85 + r() * 0.3), yy + r() * 2], [x - w * 0.45, yy - h * 0.018]);
    Rr.push([x + w * (0.85 + r() * 0.3), yy + r() * 2], [x + w * 0.45, yy - h * 0.018]);
  }
  return `<path d="M${f(x - h * 0.014)} ${y}h${f(h * 0.028)}v-${f(h * 0.1)}h-${f(h * 0.028)}Z" fill="${dark}"/><path d="${poly([...L, ...Rr.slice().reverse()])}" fill="${dark}"/><path d="${poly([...Rr, [x + h * 0.03, y - h * 0.07]])}" fill="${light}"/>`;
}
export function firs(list, dark, light, seed = 1) { return list.map(([x, y, h], i) => fir(x, y, h, dark, light, seed + i)).join(''); }
/** dichte Waldkante auf einer Linie */
export function forest(p, h, color, seed) {
  const r = rng(seed); const out = [[p[0][0], H]];
  for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; const n = Math.max(1, Math.round((b[0] - a[0]) / (h * 0.32))); for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n; const y = a[1] + ((b[1] - a[1]) * k) / n; const hh = h * (0.6 + r() * 0.6); const s = (b[0] - a[0]) / n; out.push([x, y], [x + s * 0.28, y - hh * 0.55], [x + s * 0.2, y - hh * 0.52], [x + s * 0.5, y - hh], [x + s * 0.8, y - hh * 0.52], [x + s * 0.72, y - hh * 0.55]); } }
  out.push(p[p.length - 1], [p[p.length - 1][0], H]);
  return poly(out);
}
/** verzweigter Baum als Striche */
export function branches(x, y, len, ang, w, depth, seed, spread = 0.55, shrink = 0.74) {
  const r = rng(seed); const segs = []; const tips = [];
  const go = (x0, y0, l, a, ww, d) => {
    const x1 = x0 + Math.cos(a) * l; const y1 = y0 + Math.sin(a) * l; const k = (r() - 0.5) * l * 0.3;
    segs.push(`<path d="M${f(x0)} ${f(y0)}Q${f((x0 + x1) / 2 + k)} ${f((y0 + y1) / 2)} ${f(x1)} ${f(y1)}" stroke-width="${f(ww)}"/>`);
    if (!d) { tips.push([x1, y1]); return; }
    const m = r() < 0.25 ? 3 : 2;
    for (let i = 0; i < m; i++) go(x1, y1, l * (shrink - 0.12 + r() * 0.2), a + (i / (m - 1) - 0.5) * 2 * spread * (0.7 + r() * 0.6) + (r() - 0.5) * 0.25, ww * 0.66, d - 1);
  };
  go(x, y, len, ang, w, depth);
  return { svg: (c) => `<g fill="none" stroke="${c}" stroke-linecap="round">${segs.join('')}</g>`, tips };
}
export function palm(x, y, h, lean, color, light, seed = 1, size = 96) {
  const r = rng(seed); const tx = x + lean; const ty = y - h; const w = 5.500;
  const trunk = `<path d="M${f(x - w * 1.5)} ${y}Q${f(x + lean * 0.1 - w)} ${f(y - h * 0.5)} ${f(tx - w * 0.5)} ${f(ty)}h${f(w)}Q${f(x + lean * 0.1 + w)} ${f(y - h * 0.5)} ${f(x + w * 1.6)} ${y}Z" fill="${color}"/>`;
  // Wedel: gebogene Rippe, nach unten hängende, spitze Fiedern als eine Fläche
  const frond = (a, L, c) => {
    const ex = tx + Math.cos(a) * L; const ey = ty - Math.sin(a) * L * 0.62 + L * 0.34; const cx = tx + Math.cos(a) * L * 0.5; const cy = ty - Math.sin(a) * L * 0.8 - L * 0.16;
    const q = (t) => [(1 - t) ** 2 * tx + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) ** 2 * ty + 2 * (1 - t) * t * cy + t * t * ey];
    const n = 15; const top = []; const low = [];
    for (let k = 0; k <= n; k++) top.push(q(k / n));
    for (let k = n; k > 0; k--) { const [px, py] = q((k - 0.35) / n); const ll = L * 0.3 * Math.sin((k / n) * 2.5 + 0.35) * (0.85 + r() * 0.3); low.push([px + Math.cos(a) * ll * 0.55, py + ll], [px - Math.cos(a) * 1.5, py + ll * 0.22]); }
    return `<path d="${poly([...top, ...low])}" fill="${c}"/>`;
  };
  const dirs = [2.95, 0.2, 2.5, 0.65, 2.05, 1.1, 1.57]; let s = '';
  for (const a of dirs) s += frond(a + 0.3 * (a > 1.57 ? 1 : -1), size * (0.86 + r() * 0.2), light);
  for (const [i, a] of dirs.entries()) s += frond(a, size * (0.9 + r() * 0.2) * (i > 4 ? 0.8 : 1), color);
  return trunk + s + `<circle cx="${f(tx - 5)}" cy="${f(ty + 5)}" r="5" fill="${color}"/><circle cx="${f(tx + 5)}" cy="${f(ty + 6)}" r="5.500" fill="${color}"/>`;
}
