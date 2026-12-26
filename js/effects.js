// Siegesanimationen auf einem Canvas über dem Spielfeld.
import { SUIT_PATH, suitPaths, find } from './themes.js';
import { RANK_CH } from './logic.js';

const GOLDS = ['#ffd65c', '#f2b134', '#fff1b8', '#ff7a59', '#7fd8ff', '#c6a2ff', '#9be68a'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const R = (a, b) => a + Math.random() * (b - a);

function cardImage(id, w, h, dpr, face) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const s = Math.floor(id / 13);
  const rad = w * 0.09;
  x.beginPath();
  x.moveTo(rad, 0.5); x.arcTo(w - 0.5, 0.5, w - 0.5, h, rad); x.arcTo(w - 0.5, h - 0.5, 0, h - 0.5, rad); x.arcTo(0.5, h - 0.5, 0.5, 0, rad); x.arcTo(0.5, 0.5, w, 0.5, rad); x.closePath();
  x.fillStyle = face.bg; x.fill(); x.strokeStyle = face.line; x.stroke();
  x.fillStyle = face.ink[s];
  x.font = `700 ${w * 0.54}px -apple-system, "Helvetica Neue", Arial, sans-serif`; x.textBaseline = 'top';
  x.fillText(RANK_CH[id % 13], w * 0.06, h * 0.03);
  const pip = (px, py, size) => { x.save(); x.translate(px, py); x.scale(size / 100, size / 100); x.fill(new Path2D(suitPaths(face)[s])); x.restore(); };
  pip(w * 0.61, h * 0.04, w * 0.35); pip(w * 0.17, h * 0.51, w * 0.66);
  return c;
}

function cascade(ctx, W, H, o) {
  const face = find('face', o.face); const live = []; let next = 0; let t = 0;
  const queue = [];
  for (let r = 12; r >= 0; r--) for (let i = 0; i < 4; i++) queue.push({ id: o.piles[i] * 13 + r, i });
  return () => {
    if (t++ % 9 === 0 && next < queue.length) {
      const { id, i } = queue[next++]; const p = o.spots[i];
      o.onLaunch(id);
      const dir = Math.random() < 0.35 ? -1 : 1;
      live.push({ img: cardImage(id, o.cw, o.ch, o.dpr, face), x: p.x, y: p.y, vx: dir * R(1.6, 4.6), vy: p.y > H / 2 ? R(-23, -14) : R(-5, 1) });
    }
    for (let k = live.length - 1; k >= 0; k--) {
      const c = live[k];
      c.vy += 0.42; c.x += c.vx; c.y += c.vy;
      if (c.y + o.ch > H) { c.y = H - o.ch; c.vy *= -0.82; }
      ctx.drawImage(c.img, c.x, c.y, o.cw, o.ch);
      if (c.x < -o.cw || c.x > W) live.splice(k, 1);
    }
    if (next >= queue.length && !live.length) { next = 0; ctx.clearRect(0, 0, W, H); }
  };
}

function fireworks(ctx, W, H) {
  const rockets = []; const sparks = []; let t = 0;
  return () => {
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    if (t++ % 26 === 0) rockets.push({ x: R(W * 0.15, W * 0.85), y: H, vx: R(-0.6, 0.6), vy: -R(H * 0.012, H * 0.016), c: pick(GOLDS) });
    for (let k = rockets.length - 1; k >= 0; k--) {
      const r = rockets[k]; r.x += r.vx; r.y += r.vy; r.vy += 0.12;
      ctx.fillStyle = '#ffeec2'; ctx.fillRect(r.x - 1.5, r.y, 3, 8);
      if (r.vy > -1.2) {
        rockets.splice(k, 1); const n = 70; const c2 = pick(GOLDS);
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const v = i % 2 ? R(2.6, 4.4) : R(1, 2.6); sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, d: R(0.009, 0.017), c: i % 2 ? r.c : c2 }); }
      }
    }
    for (let k = sparks.length - 1; k >= 0; k--) {
      const s = sparks[k]; s.x += s.vx; s.y += s.vy; s.vx *= 0.985; s.vy = s.vy * 0.985 + 0.035; s.l -= s.d;
      if (s.l <= 0) { sparks.splice(k, 1); continue; }
      ctx.globalAlpha = s.l; ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 2.3, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  };
}

function confetti(ctx, W, H) {
  const paths = SUIT_PATH.map((p) => new Path2D(p));
  const make = (y) => ({ x: R(0, W), y, s: R(9, 19), vy: R(2.4, 5), a: R(0, 7), va: R(-0.09, 0.09), w: R(0, 7), c: pick(GOLDS), p: Math.random() < 0.45 ? pick(paths) : null });
  const bits = Array.from({ length: 130 }, () => make(R(-H * 0.8, 0)));
  return () => {
    ctx.clearRect(0, 0, W, H);
    for (const b of bits) {
      b.y += b.vy; b.w += 0.04; b.x += Math.sin(b.w) * 1.1; b.a += b.va;
      if (b.y > H + 20) Object.assign(b, make(-20));
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(b.w * 1.6)));
      ctx.fillStyle = b.c;
      if (b.p) { ctx.scale(b.s / 80, b.s / 80); ctx.translate(-50, -50); ctx.fill(b.p); } else ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      ctx.restore();
    }
  };
}

/** Startet eine Animation, gibt eine Stopp-Funktion zurück. */
export function playWin(canvas, kind, opts) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = canvas.clientWidth; const H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const step = { cascade, fireworks, confetti }[kind](ctx, W, H, { ...opts, dpr });
  let raf = 0; let last = 0; let acc = 0;
  // Feste Schrittweite, damit es auf 60- und 120-Hz-Displays gleich schnell läuft
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    acc += Math.min(now - (last || now), 50); last = now;
    while (acc >= 16.6) { acc -= 16.6; step(); }
  };
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); };
}
