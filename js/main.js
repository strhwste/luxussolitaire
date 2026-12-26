import * as L from './logic.js';
import * as S from './store.js';
import { CATALOG, SECRETS, find, backCss, grain, suitIcon } from './themes.js';
import { LANDS } from './travel.js';
import { playWin } from './effects.js';

const $ = (s) => document.querySelector(s);
const board = $('#board'); const sheet = $('#sheet'); const dlg = $('#dialog'); const fx = $('#fx');
const data = S.load();
let g = null;          // laufendes Spiel: { st, order, daily, hist, won }
let plan = null;       // Restweg aus dem Tipp-Löser
let busy = false;      // Mischen oder automatisches Fertigspielen läuft
let stopFx = null; let winTimer = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const pad2 = (n) => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };
const save = () => S.save(data);

/* ---------- Karten und Layout ---------- */
let cw; let ch; let pad; let gap; let tabY; const EDGE = 10;
let rowY = EDGE;       // Reihe mit Ablage und Stapel: oben, im Einhandmodus unten
let low = false;       // Einhandmodus wirksam?
let left = false;      // für die linke Hand gespiegelt?
const colX = (i) => pad + i * (cw + gap);
const foundX = (i) => colX(left ? 3 + i : i);
const stockX = () => colX(left ? 0 : 6);
const wasteX = (three) => colX(left ? 1 : three ? 4 : 5);
const cards = []; const slots = { f: [], t: [] };

function faceHtml(id, face) {
  const s = L.suit(id); const r = L.rank(id);
  return `<div class="rk${r === 10 ? ' ten' : ''}">${L.RANK_CH[r - 1]}</div><div class="su">${suitIcon(s, face)}</div><div class="art"><svg viewBox="0 0 100 100" aria-hidden="true">${face.art(s, r)}</svg></div>`;
}
function build() {
  const slot = (cls, html) => { const e = document.createElement('div'); e.className = `slot ${cls}`; e.innerHTML = html; board.append(e); return e; };
  for (let i = 0; i < 4; i++) slots.f.push(slot('', 'A'));
  for (let i = 0; i < 7; i++) slots.t.push(slot('', ''));
  slots.s = slot('stock', '<svg viewBox="0 0 48 48"><path d="M38 14A17 17 0 1 0 41 26" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M41 4v13H28Z" fill="currentColor"/></svg>');
  for (let id = 0; id < 52; id++) {
    const e = document.createElement('div');
    e.className = `card s${L.suit(id)}`; e.dataset.id = id;
    e.innerHTML = '<div class="face"></div><div class="back"></div>';
    board.append(e); cards.push(e);
  }
  slots.count = document.createElement('div'); slots.count.className = 'count'; board.append(slots.count);
}
function faceVars(el, face) {
  el.style.setProperty('--f-bg', face.bg); el.style.setProperty('--f-line', face.line);
  face.ink.forEach((c, i) => el.style.setProperty(`--ink${i}`, c));
}
function applyTheme() {
  const face = find('face', data.sel.face);
  const bg = find('bg', data.sel.bg);
  const plain = !bg.thumb && !bg.pixelated; const { style } = document.body; // Poster bringen ihr Korn selbst mit
  style.backgroundImage = plain ? `${grain()}, ${bg.css}` : bg.css; style.imageRendering = bg.pixelated ? 'pixelated' : '';
  style.backgroundSize = `${plain ? '128px 128px, ' : ''}cover${bg.id === 'luxury' ? ', 80px 80px' : ''}`;
  board.style.setProperty('--back', backCss(data.sel.back));
  faceVars(board, face);
  cards.forEach((e, id) => { e.firstChild.innerHTML = faceHtml(id, face); });
}
function layout() {
  const W = board.clientWidth; const H = board.clientHeight;
  pad = Math.max(4, W * 0.01); gap = Math.max(3, W * 0.009);
  // Querformat/kleine Höhe: Karten so weit verkleinern, dass das Spielfeld passt
  cw = Math.min((W - 2 * pad - 6 * gap) / 7, H / 5.4);
  pad = (W - 7 * cw - 6 * gap) / 2; ch = cw * 1.5;
  const { hand } = data.settings;
  low = hand !== 'off' && H > 6 * cw; left = low && hand === 'left';
  document.body.classList.toggle('low', low); document.body.classList.toggle('left', left);
  rowY = low ? H - ch - 8 : EDGE;
  $('#app').style.setProperty('--lift', low ? `${ch + 14}px` : '0px');
  placeTableau(g?.st);
  board.style.setProperty('--cw', `${cw}px`); board.style.setProperty('--ch', `${ch}px`);
  const put = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; };
  slots.f.forEach((e, i) => put(e, foundX(i), rowY)); slots.t.forEach((e, i) => put(e, colX(i), tabY));
  put(slots.s, stockX(), rowY); put(slots.count, stockX(), rowY);
  if (g) render(true);
}
const STEP_UP = 0.56; const STEP_DOWN = 0.2; // sichtbarer Streifen verdeckter Kartenreihen, in Kartenbreiten
const colNeed = (col) => { const up = col.filter((c) => c & 64).length; return ((col.length - up) * STEP_DOWN + Math.max(0, up - 1) * STEP_UP) * cw; };
/** Oberkante der Spalten. Im Einhandmodus so tief wie möglich, bei langen Spalten rückt alles nach oben. */
function placeTableau(st) {
  const space = Math.max(12, cw * 0.28);
  if (!low) { tabY = EDGE + ch + space; return; }
  const start = (6 * STEP_DOWN + 4 * STEP_UP) * cw; // Platz, den ein frisches Spiel ohne Verschieben braucht
  const longest = st ? Math.max(...st.t.map(colNeed)) : 0;
  // In Dreierschritten rücken, damit nicht jeder Zug das ganze Feld unter dem Daumen verschiebt
  const step = 3 * STEP_UP * cw;
  tabY = Math.max(EDGE, rowY - space - ch - start - Math.ceil(Math.max(0, longest - start - 0.5) / step) * step);
}
function positions(st) {
  placeTableau(st);
  const P = [];
  st.f.forEach((p, i) => p.forEach((id, j) => { P[id] = { x: foundX(i), y: rowY, z: j + 1, up: true, under: j < p.length - 1 }; }));
  st.s.forEach((id, j) => { P[id] = { x: stockX(), y: rowY, z: j + 1, up: false, under: j < st.s.length - 1 }; });
  const n = st.w.length; const three = st.draw === 3;
  st.w.forEach((id, j) => {
    const fan = three ? (n > 3 ? Math.max(0, j - (n - 3)) : j) : 0;
    P[id] = { x: wasteX(three) + fan * (cw + gap) * 0.48, y: rowY, z: j + 1, up: true, under: three ? j < n - 3 : j < n - 1 };
  });
  const room = (low ? rowY : board.clientHeight) - tabY - ch - 10;
  st.t.forEach((col, i) => {
    const up = col.filter((c) => c & 64).length; const down = col.length - up;
    let du = cw * STEP_UP; let dd = cw * STEP_DOWN;
    const need = colNeed(col);
    if (need > room) { dd = Math.max(cw * 0.08, dd * (room / need)); if (up > 1) du = Math.max(cw * 0.13, (room - down * dd) / (up - 1)); }
    let y = tabY;
    col.forEach((c, j) => { P[c & 63] = { x: colX(i), y, z: j + 1, up: (c & 64) !== 0 }; y += c & 64 ? du : dd; });
  });
  return P;
}
let P = [];
function render(instant = false) {
  const { st } = g; const old = P; P = positions(st);
  if (instant) board.classList.add('instant');
  cards.forEach((e, id) => {
    const p = P[id]; const o = old[id];
    const moved = !o || Math.abs(o.x - p.x) > 0.5 || Math.abs(o.y - p.y) > 0.5 || e.classList.contains('drag');
    e.classList.remove('drag');
    e.classList.toggle('up', p.up);
    e.classList.toggle('under', Boolean(p.under));
    e.style.transform = `translate(${p.x}px,${p.y}px)`;
    clearTimeout(e.zt);
    if (moved && !instant) { e.style.zIndex = 100 + p.z; e.zt = setTimeout(() => { e.style.zIndex = p.z; }, 220); } else e.style.zIndex = p.z;
  });
  slots.t.forEach((e, i) => { e.style.transform = `translate(${colX(i)}px,${tabY}px)`; });
  if (instant) { void board.offsetWidth; board.classList.remove('instant'); }
  hud();
}
function hud() {
  const { st } = g;
  $('#score').textContent = st.score; $('#moves').textContent = st.moves; $('#time').textContent = fmt(st.time);
  slots.count.innerHTML = st.s.length ? `<span>${st.s.length}</span>` : '';
  slots.s.style.visibility = st.s.length || st.w.length ? '' : 'hidden';
  $('#undo').disabled = busy || !g.hist.length || g.won;
  $('#finish').hidden = busy || g.won || !L.canAutoFinish(st);
  $('#dailydot').hidden = data.daily.last === dayKey();
}

/* ---------- Spielablauf ---------- */
function store() { S.saveGame(g); }
async function newGame({ order, daily = null } = {}) {
  if (busy) return;
  if (g && g.st.started && !g.won) { data.stats.streak = 0; save(); }
  busy = true; endFx(); closeAll(); clearHint(); plan = null;
  const { draw, solvable } = data.settings;
  let st;
  if (order) st = L.newState(order, draw);
  else {
    toast('Karten werden gemischt …', 0); await sleep(30);
    const seed = daily ? L.hashStr(`tag-${daily}-${draw}`) : crypto.getRandomValues(new Uint32Array(1))[0];
    ({ st, order } = await L.makeDeal(seed, draw, solvable || Boolean(daily), () => sleep(0)));
    toast('');
  }
  g = { st, order, daily, hist: [], won: false, helped: false };
  store();
  // Austeilen: erst alles auf den Stapel, dann nacheinander auf die Spalten
  board.classList.add('instant');
  cards.forEach((e, id) => { e.classList.remove('up', 'gone', 'drag'); clearTimeout(e.zt); e.style.transform = `translate(${stockX()}px,${rowY}px)`; });
  void board.offsetWidth; board.classList.remove('instant');
  let k = 0;
  for (let r = 0; r < 7; r++) for (let c = r; c < 7; c++) cards[st.t[c][r] & 63].style.transitionDelay = `${k++ * 18}ms`;
  P = []; render();
  await sleep(720);
  cards.forEach((e) => { e.style.transitionDelay = ''; });
  busy = false; hud();
}
function move(mv, auto = false) {
  clearHint();
  if (plan && same(plan[0], mv)) plan.shift(); else plan = null;
  if (!g.st.started) { g.st.started = true; data.stats.played++; save(); }
  g.hist.push(JSON.stringify(g.st)); if (g.hist.length > 300) g.hist.shift();
  L.applyMove(g.st, mv);
  render();
  if (L.isWon(g.st)) win(); else if (!auto) store();
}
function undo() {
  if (busy || g.won || !g.hist.length) return;
  clearHint(); plan = null; g.helped = true;
  const { time } = g.st;
  g.st = JSON.parse(g.hist.pop()); g.st.time = time;
  render(); store();
}
async function autoFinish() {
  if (busy || g.won) return;
  busy = true; hud(); clearHint();
  let idle = 0;
  while (!g.won) {
    const ms = L.legalMoves(g.st);
    const mv = ms.find((m) => m.k === 'tf' || m.k === 'wf') || ms.find((m) => m.k === 'd');
    if (!mv) break;
    idle = mv.k === 'd' ? idle + 1 : 0;
    if (idle > 60) break;
    move(mv, true); await sleep(mv.k === 'd' ? 45 : 80);
  }
  busy = false;
  if (!g.won) { store(); toast('Hier musst du noch selbst ein paar Karten legen.'); }
  hud();
}
/** Bester Zug beim Antippen: Ablage, dann passende Spalte, dann leere Spalte. */
function tapMove(loc) {
  const { st } = g; let mv = null;
  if (loc.pile === 'f') return null;
  const n = loc.pile === 't' ? st.t[loc.i].length - loc.j : 1;
  const ms = L.legalMoves(st).filter((m) => (loc.pile === 'w' ? m.k[0] === 'w' : (m.k === 'tf' && m.from === loc.i && n === 1) || (m.k === 'tt' && m.from === loc.i && m.n === n)));
  mv = ms.find((m) => m.k === 'wf' || m.k === 'tf') || ms.find((m) => st.t[m.to].length) || ms[0];
  return mv || null;
}

/* ---------- Tippen und Ziehen ---------- */
function locate(id) {
  const { st } = g;
  if (st.s.includes(id)) return { pile: 's' };
  if (st.w.includes(id)) return st.w[st.w.length - 1] === id ? { pile: 'w', ids: [id] } : null;
  for (let i = 0; i < 4; i++) if (st.f[i].includes(id)) return { pile: 'f', i, ids: [st.f[i][st.f[i].length - 1]] };
  for (let i = 0; i < 7; i++) {
    const j = st.t[i].findIndex((c) => (c & 63) === id);
    if (j >= 0) return st.t[i][j] & 64 ? { pile: 't', i, j, ids: st.t[i].slice(j).map((c) => c & 63) } : null;
  }
  return null;
}
let drag = null;
board.addEventListener('pointerdown', (e) => {
  if (busy || !g || g.won || drag || !e.isPrimary || e.button > 0) return;
  const c = e.target.closest('.card');
  const loc = c ? locate(Number(c.dataset.id)) : e.target.closest('.stock') ? { pile: 's' } : null;
  if (!loc) return;
  clearHint();
  if (loc.pile === 's') { if (g.st.s.length || g.st.w.length) move({ k: 'd' }); return; }
  drag = { loc, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false };
  board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pid) return;
  const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
  if (!drag.on && Math.hypot(dx, dy) < 9) return;
  drag.on = true;
  drag.loc.ids.forEach((id, k) => {
    const el = cards[id]; clearTimeout(el.zt); el.classList.add('drag'); el.style.zIndex = 500 + k;
    el.style.transform = `translate(${P[id].x + dx}px,${P[id].y + dy}px)`;
  });
});
function dropMove(d, dx, dy) {
  const { loc } = d; const { st } = g; const lead = loc.ids[0]; const n = loc.ids.length;
  const x = P[lead].x + dx; const y = P[lead].y + dy;
  const overlap = (tx, ty, th) => Math.max(0, cw - Math.abs(x - tx)) * Math.max(0, Math.min(y + ch, ty + th) - Math.max(y, ty));
  let bestMv = null; let area = cw * ch * 0.1;
  const test = (mv, a) => { if (a > area) { area = a; bestMv = mv; } };
  if (n === 1 && loc.pile !== 'f') for (let i = 0; i < 4; i++) if (L.canFound(lead, st.f[i])) test(loc.pile === 'w' ? { k: 'wf', to: i } : { k: 'tf', from: loc.i, to: i }, overlap(foundX(i), rowY, ch));
  for (let t = 0; t < 7; t++) {
    if ((loc.pile === 't' && loc.i === t) || !L.canTable(lead, st.t[t])) continue;
    const col = st.t[t]; const ty = col.length ? P[col[col.length - 1] & 63].y : tabY;
    test(loc.pile === 'w' ? { k: 'wt', to: t } : loc.pile === 'f' ? { k: 'ft', from: loc.i, to: t } : { k: 'tt', from: loc.i, to: t, n }, overlap(colX(t), ty, ch * 1.6));
  }
  return bestMv;
}
function drop(e, cancelled) {
  if (!drag || e.pointerId !== drag.pid) return;
  const d = drag; drag = null;
  if (cancelled) { render(); return; }
  if (d.on) { const mv = dropMove(d, e.clientX - d.x, e.clientY - d.y); if (mv) move(mv); else render(); return; }
  const mv = tapMove(d.loc);
  if (mv) move(mv);
  else if (d.loc.pile !== 'f') d.loc.ids.forEach((id) => { const el = cards[id]; el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); });
}
board.addEventListener('pointerup', (e) => drop(e, false));
board.addEventListener('pointercancel', (e) => drop(e, true));

/* ---------- Tipp ---------- */
let hintTimer = 0;
function clearHint() { clearTimeout(hintTimer); document.querySelectorAll('.glow').forEach((e) => e.classList.remove('glow')); $('#toast').classList.remove('on'); }
function hint() {
  if (busy || g.won) return;
  clearHint(); g.helped = true;
  const { st } = g;
  if (!plan) plan = L.solve(st, 5000);
  const lost = plan === false;
  const mv = (plan && plan[0]) || (lost ? null : L.bestHint(st));
  if (!mv) { plan = null; toast('Ich finde von hier keinen Weg zum Sieg. Geh ein paar Züge zurück oder starte neu.', 6000); return; }
  const glow = (e) => e.classList.add('glow');
  const topOf = (t) => { const c = st.t[t]; return c.length ? c[c.length - 1] & 63 : -1; };
  if (mv.k === 'd') {
    glow(st.s.length ? cards[st.s[st.s.length - 1]] : slots.s);
    toast(st.s.length ? 'Zieh vom Stapel.' : 'Dreh den Stapel um.');
  } else {
    const ids = mv.k[0] === 'w' ? [st.w[st.w.length - 1]] : st.t[mv.from].slice(-(mv.n || 1)).map((c) => c & 63);
    ids.forEach((id) => glow(cards[id]));
    if (mv.k[1] === 'f') { const p = st.f[mv.to]; glow(p.length ? cards[p[p.length - 1]] : slots.f[mv.to]); toast(`${L.cardName(ids[0])} auf die Ablage legen.`); } else {
      const id = topOf(mv.to); glow(id < 0 ? slots.t[mv.to] : cards[id]);
      toast(id < 0 ? `${L.cardName(ids[0])} in die leere Spalte legen.` : `${L.cardName(ids[0])} auf ${L.cardName(id)} legen.`);
    }
  }
  hintTimer = setTimeout(clearHint, 4500);
}
let toastTimer = 0;
function toast(text, ms = 4000) {
  const t = $('#toast'); clearTimeout(toastTimer);
  if (text) t.textContent = text;
  t.classList.toggle('on', Boolean(text));
  if (text && ms) toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}

/* ---------- Sieg ---------- */
function endFx() { clearTimeout(winTimer); if (stopFx) stopFx(); stopFx = null; fx.hidden = true; }
function nextGoal() {
  return Object.entries(CATALOG).flatMap(([kind, list]) => list.map((x) => ({ kind, ...x })))
    .filter((x) => !x.secret && !data.owned[x.kind].includes(x.id)).sort((a, b) => a.price - b.price)[0];
}
function win() {
  g.won = true;
  const { st } = g; const s = data.stats; const today = dayKey();
  const bonus = L.timeBonus(st.time); st.score += bonus;
  const m = s.mode[st.draw]; const first = !m.wins;
  const rec = { score: !m.score || st.score > m.score, time: !m.time || st.time < m.time, moves: !m.moves || st.moves < m.moves };
  if (rec.score) m.score = st.score; if (rec.time) m.time = Math.max(1, st.time); if (rec.moves) m.moves = st.moves;
  m.wins++; s.wins++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
  s.top.push({ score: st.score, time: st.time, moves: st.moves, draw: st.draw, day: today });
  s.top.sort((a, b) => b.score - a.score); s.top.length = Math.min(s.top.length, 10);
  const gains = [['Sieg', 15]];
  if (st.time <= 300) gains.push(['Schnell gespielt', 5]);
  if (s.streak > 1) gains.push([`${s.streak} Siege in Folge`, Math.min(s.streak, 5) * 2]);
  if (!first && rec.score) gains.push(['Neuer Punkterekord', 10]);
  if (g.daily === today && data.daily.last !== today) {
    data.daily.streak = data.daily.last === yesterday() ? data.daily.streak + 1 : 1;
    data.daily.last = today; data.daily.total++;
    gains.push(['Tagesspiel', 20 + 5 * Math.min(data.daily.streak, 6)]);
  }
  const sum = gains.reduce((a, x) => a + x[1], 0); data.coins += sum;
  const found = [!g.helped && ['face', 'pixel'], s.streak >= 3 && ['back', 'joker'], new Date().getHours() < 5 && ['back', 'owl']]
    .filter((x) => x && reveal(...x)).map(([kind, id]) => find(kind, id).name);
  save(); store(); hud(); closeAll();

  const kinds = ['cascade', 'fireworks', 'confetti'];
  const kind = data.settings.anim === 'random' ? kinds[Math.floor(Math.random() * 3)] : data.settings.anim;
  const br = board.getBoundingClientRect();
  winTimer = setTimeout(() => {
    fx.hidden = false; fx.className = kind;
    if (kind !== 'cascade') cards.forEach((e) => e.classList.add('gone'));
    stopFx = playWin(fx, kind, {
      face: data.sel.face, cw, ch, piles: st.f.map((p) => L.suit(p[0])),
      spots: st.f.map((_, i) => ({ x: br.left + foundX(i), y: br.top + rowY })), onLaunch: (id) => cards[id].classList.add('gone'),
    });
    winTimer = setTimeout(show, kind === 'cascade' ? 5200 : 2600);
    fx.onclick = () => { clearTimeout(winTimer); show(); };
  }, 350);
  function show() {
    fx.onclick = null;
    const goal = nextGoal(); const mark = (k) => (!first && rec[k] ? '<span class="rec">Rekord!</span>' : '&nbsp;');
    const goalHtml = !goal ? '<p>Du hast alles freigespielt. Bravo!</p>'
      : data.coins >= goal.price ? `<p class="rec">Du kannst „${goal.name}“ freischalten!</p>`
        : `<div class="goal"><i style="width:${(data.coins / goal.price) * 100}%"></i></div><p class="note">Noch ${goal.price - data.coins} Münzen bis „${goal.name}“</p>`;
    dialog(`<h2>Gewonnen!</h2><div class="result"><div>Punkte<b>${st.score}</b>${mark('score')}</div><div>Zeit<b>${fmt(st.time)}</b>${mark('time')}</div><div>Züge<b>${st.moves}</b>${mark('moves')}</div></div>
      <p><span class="coins">+${sum} Münzen</span></p><p class="note">${gains.map(([n, c]) => `${n} +${c}`).join(' · ')}</p>${found.length ? `<p class="rec">${found.length > 1 ? 'Geheimnisse' : 'Geheimnis'} gefunden: ${found.map((n) => `„${n}“`).join(', ')}</p>` : ''}${goalHtml}`,
    [['Neues Spiel', () => newGame(), true], ['Zur Sammlung', () => menu('shop')]], true);
  }
}

/* ---------- Geheimnisse ---------- */
function reveal(kind, id) {
  if (data.owned[kind].includes(id)) return false;
  data.owned[kind].push(id); return true;
}
let taps = [];
$('#time').addEventListener('click', () => {
  if (busy || !g || g.won) return;
  const now = Date.now(); taps = [...taps.filter((t) => now - t < 4000), now];
  if (taps.length === 4 && !data.owned.bg.includes('swirl')) toast('Die Uhr kichert …', 1500);
  if (taps.length < 7) return;
  taps = [];
  if (!reveal('bg', 'swirl')) return;
  save(); toast('');
  dialog('<h2>Geheimnis gefunden!</h2><p>Der Hintergrund „Farbstrudel“ gehört jetzt dir.</p>', [['Gleich anschauen', () => { data.sel.bg = 'swirl'; save(); applyTheme(); }, true], ['Später']]);
});

/* ---------- Dialoge und Menü ---------- */
function closeAll() { dlg.hidden = true; sheet.hidden = true; }
function dialog(html, buttons, clear = false) {
  dlg.className = `overlay${clear ? ' clear' : ''}`;
  dlg.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`;
  for (const [label, fn, main] of buttons) {
    const b = document.createElement('button'); b.className = `btn${main ? ' main' : ''}`; b.textContent = label;
    b.onclick = () => { dlg.hidden = true; fn?.(); }; dlg.firstChild.append(b);
  }
  dlg.hidden = false;
}
const running = () => g && g.st.started && !g.won;
function askNew() {
  if (busy) return;
  if (!running()) { newGame(); return; }
  dialog('<h2>Neues Spiel?</h2><p>Das laufende Spiel wird beendet.</p>', [['Neu mischen', () => newGame(), true], ['Gleiche Karten nochmal', () => newGame({ order: g.order, daily: g.daily })], ['Weiterspielen']]);
}
function askDaily() {
  if (busy) return;
  const today = dayKey(); const done = data.daily.last === today;
  const date = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const streak = done || data.daily.last === yesterday() ? data.daily.streak : 0;
  const reward = 20 + 5 * Math.min(streak + 1, 6);
  const playing = g?.daily === today && !g.won;
  dialog(`<h2>Tagesspiel</h2><p>${date}</p>${done ? '<p>Für heute geschafft! Morgen wartet ein neues Spiel.</p>' : `<p>Jeden Tag ein neues, lösbares Spiel.</p><p><span class="coins">+${reward} Münzen extra</span></p>`}${streak ? `<p class="note">${streak} ${streak === 1 ? 'Tag' : 'Tage'} in Folge geschafft</p>` : ''}${running() && !playing ? '<p class="note">Das laufende Spiel wird dabei beendet.</p>' : ''}`,
    playing ? [['Weiterspielen', null, true]] : [[done ? 'Nochmal spielen' : 'Los geht’s', () => newGame({ daily: today }), !done], ['Schließen', null, done]]);
}
let tab = 'set'; let installEvt = null;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function menu(t = tab, keep = false) {
  if (busy) return;
  const y = keep ? sheet.querySelector('.body')?.scrollTop || 0 : 0;
  tab = t;
  const seg = (key, opts, cls = '') => `<div class="seg ${cls}">${opts.map(([v, n]) => `<button data-set="${key}" data-v="${v}" class="${String(data.settings[key]) === String(v) ? 'on' : ''}" aria-pressed="${String(data.settings[key]) === String(v)}">${n}</button>`).join('')}</div>`;
  const views = {
    set: () => `<h3>Karten ziehen</h3>${seg('draw', [[1, '1 Karte'], [3, '3 Karten']])}
      <h3>Nur lösbare Spiele</h3>${seg('solvable', [[true, 'An'], [false, 'Aus']])}<p class="note">Beides gilt ab dem nächsten Spiel.</p>
      <h3>Einhandmodus</h3>${seg('hand', [['off', 'Aus'], ['left', 'Links'], ['right', 'Rechts']])}<p class="note">Holt Stapel, Ablage und Karten nach unten in Reichweite des Daumens.</p>
      <h3>Siegesanimation</h3>${seg('anim', [['random', 'Zufall'], ['cascade', 'Karten'], ['fireworks', 'Feuerwerk'], ['confetti', 'Konfetti']], 'two')}
      ${standalone() ? '' : `<h3>Als App</h3>${installEvt ? '<button class="btn main" data-do="install">Auf dem Handy installieren</button>' : `<p class="note">${installText()}</p>`}`}
      <h3>Sicherung</h3><p class="note">Punkte, Münzen und Freigespieltes liegen nur auf diesem Gerät. Mit einer Sicherung ziehst du auf ein neues Handy um.</p>
      <button class="btn" data-do="export">Sicherung speichern</button><button class="btn" data-do="import">Sicherung laden</button>`,
    shop: () => [['back', 'Kartenrücken'], ['face', 'Kartenbilder'], ['bg', 'Hintergründe']].map(([kind, title]) => shelf(title, CATALOG[kind].filter((x) => !x.land && (!x.secret || data.owned[kind].includes(x.id))).map((x) => [kind, x]))).join('')
      + LANDS.map((l, i) => shelf(`${i ? '' : '<span class="trip">Weltreise</span>'}${l.name}`, ['back', 'face', 'bg'].map((kind) => [kind, find(kind, kind === 'bg' ? l.poster || l.id : l.id)]))).join('') + secretsHtml(),
    best: () => {
      const s = data.stats; const m1 = s.mode[1]; const m3 = s.mode[3]; const row = (n, a, b) => `<tr><td>${n}</td><td>${a ?? '–'}</td><td>${b ?? '–'}</td></tr>`;
      const tm = (v) => (v ? fmt(v) : null);
      return `<h3>Rekorde</h3><table><tr><th></th><th>1 Karte</th><th>3 Karten</th></tr>${row('Punkte', m1.score, m3.score)}${row('Schnellster Sieg', tm(m1.time), tm(m3.time))}${row('Wenigste Züge', m1.moves, m3.moves)}${row('Siege', m1.wins, m3.wins)}</table>
      <h3>Insgesamt</h3><table><tr><td>Gespielt</td><td>${s.played}</td></tr><tr><td>Gewonnen</td><td>${s.wins}</td></tr><tr><td>Längste Siegesserie</td><td>${s.bestStreak}</td></tr><tr><td>Tagesspiele geschafft</td><td>${data.daily.total}</td></tr></table>
      <h3>Bestenliste</h3>${s.top.length ? `<table>${s.top.map((x, i) => `<tr><td>${i + 1}. &nbsp;<b>${x.score}</b></td><td>${fmt(x.time)}</td><td>${x.day.split('-').reverse().join('.')}</td></tr>`).join('')}</table>` : '<p class="note">Hier stehen deine zehn besten Spiele, sobald du gewonnen hast.</p>'}`;
    },
  };
  sheet.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="Menü"><div class="top"><span class="coins">${data.coins}</span><button class="close" data-do="close">Fertig</button></div>
    <div class="tabs">${[['set', 'Optionen'], ['shop', 'Sammlung'], ['best', 'Rekorde']].map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="body">${views[tab]()}</div></div>`;
  sheet.querySelectorAll('.item').forEach((b) => {
    const { kind, item } = b.dataset; const prev = b.firstChild; const x = find(kind, item);
    if (kind === 'face') { faceVars(prev, x); prev.innerHTML = `<div class="card up s1"><div class="face">${faceHtml(13 + 11, x)}</div></div>`; } else if (kind === 'back') { prev.style.backgroundImage = backCss(item); prev.style.backgroundSize = '100% 100%'; } else { prev.style.backgroundImage = x.thumb || x.css; if (item === 'luxury') prev.style.backgroundSize = 'cover, 28px 28px'; if (x.pixelated) prev.style.imageRendering = 'pixelated'; }
  });
  sheet.hidden = false; sheet.querySelector('.body').scrollTop = y;
}
function shelf(title, items) {
  return `<h3>${title}</h3><div class="shop">${items.map(([kind, x]) => {
    const own = data.owned[kind].includes(x.id); const on = data.sel[kind] === x.id;
    return `<button class="item${on ? ' on' : ''}" data-kind="${kind}" data-item="${x.id}"><div class="prev ${kind === 'bg' ? 'wide' : ''} ${own ? '' : 'locked'}"></div>${x.label || x.name}<span class="state ${on ? 'ok' : ''}">${on ? 'Ausgewählt' : own ? 'Auswählen' : `<span class="coins">${x.price}</span>`}</span></button>`;
  }).join('')}</div>`;
}
function secretsHtml() {
  const open = SECRETS.filter((x) => !data.owned[x.kind].includes(x.id));
  return `<h3>Geheimnisse (${SECRETS.length - open.length} von ${SECRETS.length})</h3>${open.length ? open.map((x) => `<div class="riddle"><b>?</b><span>${x.secret}</span></div>`).join('') : '<p class="note">Du hast alle Geheimnisse gefunden!</p>'}`;
}
const installText = () => (isIos ? 'In Safari unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Danach das Spiel immer über das Symbol öffnen.' : 'Im Browser-Menü (⋮) auf „App installieren“ oder „Zum Startbildschirm hinzufügen“ tippen.');
function choose(kind, id) {
  const x = find(kind, id);
  if (data.owned[kind].includes(id)) { data.sel[kind] = id; save(); applyTheme(); menu(tab, true); return; }
  if (data.coins < x.price) { dialog(`<h2>${x.name}</h2><p>Dafür fehlen dir noch <b>${x.price - data.coins} Münzen</b>.</p><p class="note">Münzen gibt es für jeden Sieg, extra viele beim Tagesspiel.</p>`, [['Alles klar', null, true]]); return; }
  dialog(`<h2>${x.name}</h2><p>Für <span class="coins">${x.price}</span> Münzen freischalten?</p>`, [['Freischalten', () => {
    data.coins -= x.price; data.owned[kind].push(id); data.sel[kind] = id; save(); applyTheme(); menu(tab, true);
  }, true], ['Lieber nicht']]);
}
async function exportData() {
  const name = `solitaire-sicherung-${dayKey()}.txt`;
  const file = new File([S.exportText(data)], name, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const d = S.importText(await f.text());
    dialog(`<h2>Sicherung laden?</h2><p>Darin: ${d.stats.wins} Siege und ${d.coins} Münzen.</p><p class="note">Der jetzige Stand auf diesem Gerät (${data.stats.wins} Siege, ${data.coins} Münzen) wird ersetzt.</p>`, [['Ersetzen', () => { Object.assign(data, d); save(); applyTheme(); layout(); menu(tab); }, true], ['Abbrechen']]);
  } catch { dialog('<h2>Das hat nicht geklappt</h2><p>Diese Datei ist keine Solitaire-Sicherung.</p>', [['Okay', null, true]]); }
});
sheet.addEventListener('click', async (e) => {
  if (e.target === sheet) { closeMenu(); return; }
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.tab) menu(d.tab);
  else if (d.set) { data.settings[d.set] = d.set === 'draw' ? Number(d.v) : d.set === 'solvable' ? d.v === 'true' : d.v; save(); if (d.set === 'hand') layout(); menu(tab, true); } else if (d.item) choose(d.kind, d.item);
  else if (d.do === 'close') closeMenu();
  else if (d.do === 'export') exportData();
  else if (d.do === 'import') $('#file').click();
  else if (d.do === 'install' && installEvt) { const ev = installEvt; installEvt = null; await ev.prompt(); menu(tab, true); }
});
function closeMenu() { sheet.hidden = true; if (g?.won) newGame(); }

$('#bar').addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.act;
  if (a) ({ menu: () => menu(), daily: askDaily, new: askNew, hint, undo })[a]();
});
$('#finish').addEventListener('click', autoFinish);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });

/* ---------- Start ---------- */
setInterval(() => {
  if (!running() || document.hidden || !sheet.hidden || !dlg.hidden) return;
  g.st.time++; $('#time').textContent = fmt(g.st.time);
}, 1000);
document.addEventListener('visibilitychange', () => { if (!g) return; if (document.hidden) { if (!busy) store(); } else hud(); });
new ResizeObserver(() => { if (!drag) layout(); }).observe(board);

build(); applyTheme(); layout();
const old = S.loadGame();
if (old && !old.won) { g = old; render(true); } else newGame();
if (!standalone() && !data.stats.played) {
  try {
    if (!localStorage.getItem('luxussolitaire.hinweis')) {
      localStorage.setItem('luxussolitaire.hinweis', '1');
      setTimeout(() => { if (sheet.hidden && dlg.hidden) dialog(`<h2>Als App aufs Handy</h2><p>${installText()}</p><p class="note">Dann klappt es auch ohne Internet.</p>`, [['Verstanden', null, true]]); }, 1500);
    }
  } catch { /* privater Modus */ }
}
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
