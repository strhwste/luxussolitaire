// Kleine Bausteine für die Motive der Weltreise (viewBox 0 0 100 100).
export const eyes = (x1, x2, y, r = 4) => [x1, x2].map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d1d28"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`).join('');
export const star = (cx, cy, r, fill) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.42 : r; return `${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z" fill="${fill}"/>`;
export const ring = (n, body, off = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${off + (360 / n) * i} 50 50)">${body}</g>`).join('');
