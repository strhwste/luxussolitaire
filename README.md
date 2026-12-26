# Luxussolitaire

Klassisches Klondike-Solitaire mit großen Karten, als installierbare Web-App. Ohne Werbung, ohne Konto, auch offline.

## Entwickeln

Kein Build-Schritt, keine Abhängigkeiten.

```sh
python3 -m http.server 8000   # dann http://localhost:8000 öffnen
npm run stamp                 # nach jeder Änderung: neue Version für installierte Apps
npm test                      # Regeln, Löser, Sicherung, Offline-Dateiliste
```

- `js/logic.js` Spielregeln und Löser (ohne DOM)
- `js/main.js` Oberfläche und Eingabe
- `js/themes.js` Kartenrücken, Kartenbilder, Hintergründe und ihre Preise
- `js/travel.js` Weltreise: Motive und Landschaften je Land
- `js/effects.js` Siegesanimationen
- `js/store.js` Speichern und Sicherung
- `sw.js` Offline-Betrieb; neue Dateien müssen dort in die Liste

## Veröffentlichen

GitHub Pages veröffentlicht jeden Stand von `main` (Settings → Pages → Deploy from a branch). Die Domain steht in `CNAME`, dazu gehört der DNS-Eintrag CNAME `solitaire` → `strhwste.github.io`.

**Enforce HTTPS** muss eingeschaltet sein, sonst funktionieren Installation und Offline-Betrieb nicht.

## Landschaften neu rendern

Die Poster in `img/` entstehen aus `tools/scenes.mjs` (Ebenen, Verläufe, Korn) und werden fertig gerendert ausgeliefert, damit das Handy keine Filter berechnen muss:

```
FONT=/pfad/league-gothic.woff2 node tools/render-scenes.mjs [name ...]
npm run stamp
```

Benötigt Playwright mit Chromium und die Schrift [League Gothic](https://github.com/theleagueof/league-gothic) (SIL Open Font License).
