// Reine Spiellogik (ohne DOM) – läuft im Browser und in Node-Tests.
// Karte = Zahl: Bits 0-5 = ID (0-51), Bit 6 (64) = aufgedeckt (nur im Tableau relevant).
// ID: Farbe = floor(id/13) (0 Pik, 1 Herz, 2 Karo, 3 Kreuz), Wert = id%13+1 (1 = Ass, 13 = König).

export const SUIT_CH = ['♠\uFE0E', '♥\uFE0E', '♦\uFE0E', '♣\uFE0E'];
export const SUIT_NAME = ['Pik', 'Herz', 'Karo', 'Kreuz'];
export const RANK_CH = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const RANK_NAME = ['Ass', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Bube', 'Dame', 'König'];

export const suit = (id) => Math.floor((id & 63) / 13);
export const rank = (id) => ((id & 63) % 13) + 1;
export const isRed = (s) => s === 1 || s === 2;
export const cardName = (id) => `${SUIT_NAME[suit(id)]} ${RANK_NAME[rank(id) - 1]}`;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function shuffled(seed) {
  const rnd = mulberry32(seed);
  const a = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newState(order, draw) {
  const t = [[], [], [], [], [], [], []];
  let k = 0;
  for (let i = 0; i < 7; i++) for (let j = 0; j <= i; j++) { const id = order[k++]; t[i].push(j === i ? id | 64 : id); }
  return { t, f: [[], [], [], []], s: order.slice(k), w: [], draw, score: 0, moves: 0, time: 0, started: false };
}

export function canTable(id, col) {
  if (!col.length) return rank(id) === 13;
  const top = col[col.length - 1];
  return (top & 64) !== 0 && isRed(suit(top)) !== isRed(suit(id)) && rank(top) === rank(id) + 1;
}

export function canFound(id, pile) {
  if (!pile.length) return rank(id) === 1;
  const top = pile[pile.length - 1];
  return suit(top) === suit(id) && rank(id) === rank(top) + 1;
}

export function findFound(st, id) {
  for (let i = 0; i < 4; i++) if (st.f[i].length && canFound(id, st.f[i])) return i;
  if (rank(id) === 1) for (let i = 0; i < 4; i++) if (!st.f[i].length) return i;
  return -1;
}

export const firstUp = (col) => { for (let i = 0; i < col.length; i++) if (col[i] & 64) return i; return -1; };
export const foundTotal = (st) => st.f[0].length + st.f[1].length + st.f[2].length + st.f[3].length;
export const isWon = (st) => foundTotal(st) === 52;

export function legalMoves(st, withFT = false) {
  const m = [];
  if (st.w.length) {
    const id = st.w[st.w.length - 1];
    const fi = findFound(st, id);
    if (fi >= 0) m.push({ k: 'wf', to: fi });
    for (let t = 0; t < 7; t++) if (canTable(id, st.t[t])) m.push({ k: 'wt', to: t });
  }
  for (let t = 0; t < 7; t++) {
    const col = st.t[t];
    const first = firstUp(col);
    if (first < 0) continue;
    const fi = findFound(st, col[col.length - 1] & 63);
    if (fi >= 0) m.push({ k: 'tf', from: t, to: fi });
    for (let i = first; i < col.length; i++) {
      const id = col[i] & 63;
      for (let t2 = 0; t2 < 7; t2++) {
        if (t2 === t || !canTable(id, st.t[t2])) continue;
        if (!st.t[t2].length && i === 0) continue; // König von ganz unten in leere Spalte: sinnlos
        m.push({ k: 'tt', from: t, to: t2, n: col.length - i });
      }
    }
  }
  if (withFT) {
    for (let f = 0; f < 4; f++) {
      if (!st.f[f].length) continue;
      const id = st.f[f][st.f[f].length - 1];
      for (let t = 0; t < 7; t++) if (canTable(id, st.t[t])) m.push({ k: 'ft', from: f, to: t });
    }
  }
  if (st.s.length || st.w.length) m.push({ k: 'd' });
  return m;
}

function flip(st, col) {
  if (col.length && !(col[col.length - 1] & 64)) { col[col.length - 1] |= 64; st.score += 5; return true; }
  return false;
}

export function applyMove(st, mv) {
  switch (mv.k) {
    case 'd':
      if (st.s.length) {
        const n = Math.min(st.draw, st.s.length);
        for (let i = 0; i < n; i++) st.w.push(st.s.pop());
      } else {
        st.s = st.w.reverse(); st.w = [];
        st.score = Math.max(0, st.score - 20);
      }
      break;
    case 'wf': st.f[mv.to].push(st.w.pop()); st.score += 10; break;
    case 'wt': st.t[mv.to].push(st.w.pop() | 64); st.score += 5; break;
    case 'tf': { const col = st.t[mv.from]; st.f[mv.to].push(col.pop() & 63); st.score += 10; flip(st, col); break; }
    case 'tt': { const col = st.t[mv.from]; const cards = col.splice(col.length - mv.n); st.t[mv.to].push(...cards); flip(st, col); break; }
    case 'ft': st.t[mv.to].push(st.f[mv.from].pop() | 64); st.score = Math.max(0, st.score - 15); break;
  }
  st.moves++;
}

const clone = (st) => ({ t: st.t.map((c) => c.slice()), f: st.f.map((p) => p.slice()), s: st.s.slice(), w: st.w.slice(), draw: st.draw, score: 0, moves: 0, time: 0, started: false });
export const cloneState = clone;

function foundHeight(st, su) {
  for (let i = 0; i < 4; i++) if (st.f[i].length && suit(st.f[i][0]) === su) return st.f[i].length;
  return 0;
}

function isSafe(st, id) {
  const r = rank(id);
  if (r <= 2) return true;
  const red = isRed(suit(id));
  for (let s = 0; s < 4; s++) if (isRed(s) !== red && foundHeight(st, s) < r - 1) return false;
  return true;
}

// Spielt sichere Ablage-Züge sofort aus und hängt sie an den Lösungsweg an.
function autoSafe(st, path) {
  for (;;) {
    let mv = null;
    if (st.w.length) {
      const id = st.w[st.w.length - 1]; const to = findFound(st, id);
      if (to >= 0 && isSafe(st, id)) mv = { k: 'wf', to };
    }
    for (let t = 0; t < 7 && !mv; t++) {
      const col = st.t[t]; if (!col.length) continue;
      const id = col[col.length - 1] & 63; const to = findFound(st, id);
      if (to >= 0 && isSafe(st, id)) mv = { k: 'tf', from: t, to };
    }
    if (!mv) return path;
    applyMove(st, mv);
    path = { mv, prev: path };
  }
}

// Bei "1 Karte" ist jede Karte im Stapel erreichbar, die Position ist also egal.
const key = (st) => st.t.map((c) => String.fromCharCode(...c.map((x) => x + 1))).sort().join('|') + '#'
  + (st.draw === 1 ? st.w.concat(st.s.slice().reverse()).join() : st.w.join() + '/' + st.s.join())
  + '#' + st.f.map((p) => (p.length ? p[p.length - 1] : -1)).sort().join();

function rate(st) {
  let down = 0; let empty = 0; let blocked = 0;
  for (const col of st.t) {
    if (!col.length) empty++;
    for (let i = 0; i < col.length; i++) {
      if (!(col[i] & 64)) down++;
      // Niedrige Karte liegt unter höherer derselben Farbe: blockiert die Ablage
      for (let j = i + 1; j < col.length; j++) if (suit(col[i]) === suit(col[j]) && rank(col[i]) < rank(col[j])) { blocked++; break; }
    }
  }
  return foundTotal(st) * 4 - down * 7 - blocked * 3 + empty * 2 - (st.s.length + st.w.length) * 3;
}

/**
 * Bestensuche. Ziehen wird zusammengefasst: Ein Suchschritt ist "x-mal ziehen, dann Karte spielen".
 * Ergebnis: Zugliste bis zum Sieg, false = keine Lösung gefunden (alles durchsucht), null = Suchlimit erreicht.
 */
export function solve(st0, limit = 6000) {
  const seen = new Set();
  const buckets = new Map(); let top = -Infinity; let open = 0; let nodes = 0;
  const push = (st, path) => {
    path = autoSafe(st, path);
    const k = key(st);
    if (seen.has(k)) return null;
    seen.add(k);
    if (isWon(st)) return path;
    const r = rate(st);
    if (!buckets.has(r)) buckets.set(r, []);
    buckets.get(r).push({ st, path }); open++;
    if (r > top) top = r;
    return null;
  };
  const unwind = (p) => { const out = []; for (; p; p = p.prev) out.push(p.mv); return out.reverse(); };
  if (isWon(st0)) return [];
  let win = push(clone(st0), null);
  while (!win && open) {
    if (++nodes > limit) return null;
    while (!buckets.get(top)?.length) top--;
    const { st, path } = buckets.get(top).pop(); open--;
    const expand = (base, p, moves) => {
      for (const mv of moves) {
        const c = clone(base); applyMove(c, mv);
        win = push(c, { mv, prev: p });
        if (win) return;
      }
    };
    expand(st, path, legalMoves(st).filter((m) => m.k !== 'd'));
    const cur = clone(st); let p = path; const visited = new Set([cur.w.length]);
    while (!win && (cur.s.length || cur.w.length)) {
      const mv = { k: 'd' };
      applyMove(cur, mv); p = { mv, prev: p };
      if (visited.has(cur.w.length)) break;
      visited.add(cur.w.length);
      expand(cur, p, legalMoves(cur).filter((m) => m.k[0] === 'w'));
    }
  }
  return win ? unwind(win) : false;
}

export const isSolvable = (st, limit) => { const r = solve(st, limit); return r ? true : r; };

export async function makeDeal(seed, draw, solvable, yieldFn) {
  let s = seed >>> 0; let last;
  const tries = solvable ? 40 : 1;
  for (let a = 0; a < tries; a++) {
    const order = shuffled(s);
    const st = newState(order, draw);
    last = { st, order, seed: s };
    if (!solvable || isSolvable(st) === true) return last;
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    if (yieldFn) await yieldFn();
  }
  return last;
}

export function bestHint(st) {
  const moves = legalMoves(st);
  let best = null; let bs = -1;
  for (const m of moves) {
    let sc = 0;
    if (m.k === 'wf' || m.k === 'tf') sc = 100;
    else if (m.k === 'tt') {
      const col = st.t[m.from]; const i = col.length - m.n;
      sc = i > 0 && !(col[i - 1] & 64) ? 80 + i : (i === 0 ? 40 : 30);
    } else if (m.k === 'wt') sc = 60;
    else if (m.k === 'd') sc = 10;
    if (sc > bs) { bs = sc; best = m; }
  }
  return best;
}

export function canAutoFinish(st) {
  if (isWon(st)) return false;
  return st.t.every((c) => c.every((x) => x & 64));
}

export function timeBonus(sec) { return Math.round(50000 / Math.max(sec, 60)); }
