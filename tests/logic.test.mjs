import assert from 'node:assert/strict';
import * as L from '../js/logic.js';

// Karten sind eindeutig und vollständig
const order = L.shuffled(42);
assert.equal(new Set(order).size, 52);
const st = L.newState(order, 1);
assert.equal(st.s.length, 24);
assert.deepEqual(st.t.map((c) => c.length), [1, 2, 3, 4, 5, 6, 7]);
assert.ok(st.t.every((c) => (c[c.length - 1] & 64) && c.slice(0, -1).every((x) => !(x & 64))));

// Regeln
assert.ok(L.canTable(12, [])); // Pik-König auf leere Spalte
assert.ok(!L.canTable(11, [])); // Dame nicht
assert.ok(L.canTable(13 + 8, [12 | 64]) === false); // Herz 9 auf Pik König: nein
assert.ok(L.canTable(13 + 11, [12 | 64])); // Herz Dame auf Pik König: ja
assert.ok(L.canFound(0, []) && !L.canFound(1, []));
assert.ok(L.canFound(1, [0]) && !L.canFound(0, [1]) && !L.canFound(14, [0])); // aufsteigend, gleiche Farbe

// Ziehen und Umdrehen des Stapels ist umkehrbar
const s2 = L.newState(order, 3);
const before = s2.s.slice();
for (let i = 0; i < 8; i++) L.applyMove(s2, { k: 'd' });
assert.equal(s2.s.length + s2.w.length, 24);
L.applyMove(s2, { k: 'd' }); // Umdrehen
assert.equal(s2.w.length, 0);
assert.deepEqual(s2.s, before);

// Zufallsspiele: Zugauswahl bleibt konsistent (52 Karten, keine Duplikate)
for (let seed = 1; seed <= 200; seed++) {
  const g = L.newState(L.shuffled(seed), seed % 2 ? 1 : 3);
  for (let i = 0; i < 300 && !L.isWon(g); i++) {
    const mv = L.legalMoves(g, true);
    const m = mv[(seed * 31 + i * 17) % mv.length];
    L.applyMove(g, m);
    const all = [...g.t.flat().map((c) => c & 63), ...g.f.flat(), ...g.s, ...g.w];
    assert.equal(all.length, 52); assert.equal(new Set(all).size, 52);
    assert.ok(g.t.every((c) => !c.length || (c[c.length - 1] & 64)), 'oberste Karte aufgedeckt');
  }
}

// Solver: gefundene Lösungen Zug für Zug mit den echten Regeln nachspielen
for (const draw of [1, 3]) {
  const N = 60; let solved = 0; let worst = 0; const t0 = Date.now();
  for (let seed = 1; seed <= N; seed++) {
    const g = L.newState(L.shuffled(seed), draw);
    const t = Date.now(); const path = L.solve(g); worst = Math.max(worst, Date.now() - t);
    if (!path) continue;
    solved++;
    for (const mv of path) {
      assert.ok(L.legalMoves(g).some((m) => JSON.stringify(m) === JSON.stringify(mv)), 'Lösungszug ist erlaubt');
      L.applyMove(g, mv);
    }
    assert.ok(L.isWon(g), 'Lösung führt zum Sieg');
  }
  console.log(`Solver, ${draw} Karte(n): ${solved}/${N} gelöst, ${Date.now() - t0} ms gesamt, max. ${worst} ms`);
  assert.ok(solved >= N * (draw === 1 ? 0.5 : 0.3));
}

// makeDeal ist deterministisch (Tagesspiel)
const a = await L.makeDeal(12345, 1, true); const b = await L.makeDeal(12345, 1, true);
assert.deepEqual(a.order, b.order);
console.log('Alle Tests bestanden');

// Offline: jede ausgelieferte Datei muss im Service Worker stehen
const { readdirSync, readFileSync } = await import('node:fs');
const root = new URL('..', import.meta.url);
const sw = readFileSync(new URL('sw.js', root), 'utf8');
for (const dir of ['js', 'css', 'icons', 'img']) for (const f of readdirSync(new URL(dir, root))) assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f} fehlt in sw.js`);

// Sammlung: eindeutige IDs je Art
const { CATALOG } = await import('../js/themes.js');
for (const list of Object.values(CATALOG)) assert.equal(new Set(list.map((x) => x.id)).size, list.length);

// Kaputte Sicherungen ergeben immer einen gültigen Stand
const { normalize, exportText, importText } = await import('../js/store.js');
for (const bad of [null, 5, [], { coins: '<b>', owned: { bg: 3 }, sel: { bg: 'x' }, stats: { top: [{ score: 9, day: '<i>' }], mode: 7 } }]) {
  const d = normalize(bad); assert.equal(d.coins, 0); assert.equal(d.sel.bg, 'green'); assert.equal(d.stats.top.length, 0);
}
assert.equal(normalize(null).settings.solvable, false); // Voreinstellung: aus
assert.equal(normalize({ settings: { solvable: true } }).settings.solvable, true);
assert.ok(!normalize(null).owned.bg.includes('swirl') && !normalize(null).owned.face.includes('pixel')); // Geheimes ist nicht vorab offen
assert.ok(normalize({ owned: { back: ['joker'] } }).owned.back.includes('joker'));
const full = normalize({ coins: 77, owned: { back: ['rose'] }, sel: { back: 'rose' }, settings: { draw: 3, solvable: false, hand: 'left' } });
assert.equal(full.settings.hand, 'left'); assert.equal(normalize({ settings: { hand: 'x' } }).settings.hand, 'off');
assert.deepEqual(importText(exportText(full)), full);
assert.throws(() => importText('{"a":1}'));
console.log('Offline-Liste und Sicherung in Ordnung');

// Ohne neue Kennung bekämen installierte Apps die Änderung nie
const { versions } = await import('./version.mjs');
const v = versions();
assert.equal(v.current, v.expected, 'Dateien geändert: bitte `npm run stamp` ausführen');
