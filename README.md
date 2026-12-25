# Luxussolitaire

Klassisches Klondike-Solitaire mit großen Karten, als installierbare Web-App. Ohne Werbung, ohne Konto, auch offline.

## Entwickeln

Kein Build-Schritt, keine Abhängigkeiten.

```sh
python3 -m http.server 8000   # dann http://localhost:8000 öffnen
npm test                      # Regeln, Löser, Sicherung, Offline-Dateiliste
```

- `js/logic.js` Spielregeln und Löser (ohne DOM)
- `js/main.js` Oberfläche und Eingabe
- `js/themes.js` Kartenrücken, Kartenbilder, Hintergründe und ihre Preise
- `js/effects.js` Siegesanimationen
- `js/store.js` Speichern und Sicherung
- `sw.js` Offline-Betrieb; neue Dateien müssen dort in die Liste

## Veröffentlichen

Jeder Push auf `main` veröffentlicht die Seite. Einmalig einrichten:

1. Settings → Pages → Source: **GitHub Actions**
2. DNS: CNAME-Eintrag `solitaire` → `strhwste.github.io`
3. Settings → Pages → Custom domain: `solitaire.hackspiel.studio`, danach **Enforce HTTPS** einschalten

HTTPS ist nötig, sonst funktionieren Installation und Offline-Betrieb nicht.
