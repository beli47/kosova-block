// Baut die Handy-Version: kopiert das Spiel (ohne Test-Werkzeuge) nach docs/ und stempelt eine neue Versionsnummer,
// damit Handys beim nächsten Start die neue Fassung holen. Aufruf aus dem Spiel-Ordner: node veroeffentlichung/baue-docs.mjs
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const quelle = path.join(wurzel, 'spiel');
const ziel = path.join(wurzel, 'docs');
if (existsSync(ziel)) rmSync(ziel, { recursive: true, force: true });
mkdirSync(ziel, { recursive: true });
for (const d of ['index.html', 'game.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  cpSync(path.join(quelle, d), path.join(ziel, d));
}
const stempel = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
const swPfad = path.join(ziel, 'sw.js');
writeFileSync(swPfad, readFileSync(swPfad, 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = 'kosova-blocks-${stempel}';`));
writeFileSync(path.join(ziel, '.nojekyll'), '');
console.log('Fertig: docs/ ist bereit (Version ' + stempel + ').');
