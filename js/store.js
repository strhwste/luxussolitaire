// Dauerhafte Daten (nur auf diesem Gerät) plus Sicherung als Datei.
import { CATALOG } from './themes.js';

const KEY = 'luxussolitaire.v1';
const GAME = 'luxussolitaire.spiel';
const MODES = ['1', '3'];

const num = (v, max = 1e9) => (Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : 0);
const best = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : null);
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);

// Baut aus beliebigen (auch kaputten oder fremden) Daten immer einen gültigen Stand.
export function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const d = { v: 1, coins: num(r.coins), owned: {}, sel: {}, settings: {}, stats: {}, daily: {} };
  for (const kind of Object.keys(CATALOG)) {
    const had = Array.isArray(r.owned?.[kind]) ? r.owned[kind] : [];
    d.owned[kind] = CATALOG[kind].filter((x) => x.price === 0 || had.includes(x.id)).map((x) => x.id);
    d.sel[kind] = d.owned[kind].includes(r.sel?.[kind]) ? r.sel[kind] : CATALOG[kind][0].id;
  }
  d.settings.draw = r.settings?.draw === 3 ? 3 : 1;
  d.settings.solvable = r.settings?.solvable === true;
  d.settings.anim = ['cascade', 'fireworks', 'confetti'].includes(r.settings?.anim) ? r.settings.anim : 'random';
  d.settings.hand = ['right', 'left'].includes(r.settings?.hand) ? r.settings.hand : 'off';
  const s = r.stats || {};
  d.stats = { played: num(s.played), wins: num(s.wins), streak: num(s.streak), bestStreak: num(s.bestStreak), mode: {}, top: [] };
  for (const m of MODES) d.stats.mode[m] = { wins: num(s.mode?.[m]?.wins), score: best(s.mode?.[m]?.score), time: best(s.mode?.[m]?.time), moves: best(s.mode?.[m]?.moves) };
  d.stats.top = (Array.isArray(s.top) ? s.top : [])
    .filter((x) => x && best(x.score) && isDay(x.day))
    .map((x) => ({ score: best(x.score), time: num(x.time), moves: num(x.moves), draw: x.draw === 3 ? 3 : 1, day: x.day }))
    .sort((a, b) => b.score - a.score).slice(0, 10);
  d.daily = { last: isDay(r.daily?.last) ? r.daily.last : '', streak: num(r.daily?.streak), total: num(r.daily?.total) };
  return d;
}

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const load = () => normalize(read(KEY));
export const save = (d) => write(KEY, d);
export const loadGame = () => {
  const g = read(GAME);
  const st = g?.st;
  if (!st || !Array.isArray(st.t) || !Array.isArray(g.order) || !Array.isArray(g.hist)) return null;
  const ids = [...st.t.flat().map((c) => c & 63), ...st.f.flat(), ...st.s, ...st.w];
  return ids.length === 52 && new Set(ids).size === 52 ? g : null;
};
export const saveGame = (g) => write(GAME, { st: g.st, order: g.order, daily: g.daily, hist: g.hist, won: g.won, helped: g.helped });

export const exportText = (d) => JSON.stringify({ app: 'luxussolitaire', data: d });
export function importText(text) {
  const o = JSON.parse(text);
  if (o?.app !== 'luxussolitaire' || !o.data) throw new Error('Keine Solitaire-Sicherung');
  return normalize(o.data);
}
