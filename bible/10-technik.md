# Technik

## Engine

Web (HTML + JavaScript, ein Canvas). Grund: läuft sofort im Browser und auf dem iPhone ohne Installation und Claude kann es komplett selbst bauen, prüfen und ansehen. Dateien: `spiel/index.html`, `spiel/game.js`, `spiel/studio-kit.js`, `spiel/tuning.json`. Studio-Kit (Browser) ist eingebaut; der Cockpit-Schlüssel ist noch leer, weil das Cockpit hier nicht gestartet war. Feinschliff-Regler: Abstand zum Finger, Gnade bei vollem Feld, Chance auf Stern-Steine, Wackel-Stärke. Level-System: `levelDef(n)` in `game.js` berechnet Ziel, Füllung und Schwierigkeit aus der Nummer; Steine-Folge kommt aus einem festen Zufall pro Level (`mulberry`). Spielstand (Rekord, aktuelles Level, Tagesserie, laufende Runde, Ton/Vibration) liegt im Browser-Speicher (localStorage).

## Plattformen

Handy-Browser (iPhone, Android) und PC-Browser. Hochformat. Später möglich: als App auf den Startbildschirm legen oder in einen Store packen.


## Handy-App (Web-App)

Das Spiel ist als installierbare Web-App (PWA) vorbereitet: `manifest.webmanifest`, `sw.js` (Offline-Speicher), App-Symbole. Die Handy-Version entsteht mit `node veroeffentlichung/baue-docs.mjs` im Ordner `docs/` und wird über GitHub Pages ausgeliefert. Das Studio-Kit ist dort aus (läuft nur auf dem Test-Rechner oder mit `?test=1`). Spielstand liegt im Browser-Speicher des Handys (`localStorage`), das Spiel bittet um dauerhaften Speicher. Anleitung: `veroeffentlichung/handy-anleitung.md`.
