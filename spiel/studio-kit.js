// beli&beli Studio-Kit für Browser-Spiele (ohne Abhängigkeiten, ES-Modul)
//
//   import { StudioKit } from './studio-kit.js';
//   StudioKit.starte({ canvas, cockpitUrl, spiel, schluessel, tester, version });
//
// Tasten: F1 / Alt+1 Info, F7 / Alt+7 Idee, F8 / Alt+8 Bericht.
// F5, F11, F12 gehören im Browser dem Browser und werden nicht benutzt.

const MAX_BILD_BREITE = 1280;
const MAX_LOG_ZEILEN = 200;
const MAX_FOTO_BREITE = 1920;
const EREIGNIS_ABSTAND_MS = 30_000;
const MAX_EREIGNISSE = 500;
const STECK_ZEIT_MS = 20_000;
const STECK_PAUSE_MS = 60_000;
const TUNING_ABSTAND_MS = 2_000;

const kit = {
  aktiv: false,
  optionen: null,
  log: [],
  letzterAutoBericht: 0,
  dialogOffen: false,
  el: {},
  fps: 0,
  ereignisse: [],
  steck: { start: null, seit: 0, eingabe: false, gemeldet: -Infinity },
};

function optionenMitStandard(o) {
  return {
    canvas: null,
    cockpitUrl: 'http://127.0.0.1:4747',
    spiel: '',
    schluessel: '',
    tester: '',
    version: '0.0.0',
    // Rückrufe, die das Spiel angeben kann:
    szene: () => '', // z. B. () => aktuellesLevel.name
    position: () => null, // z. B. () => `x=${p.x.toFixed(1)} y=${p.y.toFixed(1)}`
    beiPause: () => {}, // wird mit true/false aufgerufen, wenn ein Dialog auf-/zugeht
    spielerPosition: () => null, // z. B. () => ({ x: p.x, y: p.y, z: 0 }) – für Heatmap und "festgesteckt"
    pausiert: () => false, // z. B. () => spiel.pausiert – dann keine Festgesteckt-Erkennung
    festgesteckt: { erkennen: true, abstand: 8 }, // Mindest-Weg in 20 s (in Spiel-Einheiten, oft Pixel)
    tuning: 'tuning.json', // Feinschliff-Werte: Adresse (relativ zur Seite) oder gleich das Objekt { werte: [...] }
    sounds: 'sounds.json', // Sound-Plätze: Adresse (relativ zur Seite) oder gleich das Objekt { plaetze: [...] }
    ...o,
  };
}

function aufrufen(fn, ersatz) {
  try {
    const wert = typeof fn === 'function' ? fn() : fn;
    return wert ?? ersatz;
  } catch {
    return ersatz;
  }
}

// ------------------------------------------------------------------ Protokoll

function logZeile(art, teile) {
  const text = teile
    .map((t) => (t instanceof Error ? `${t.message}\n${t.stack || ''}` : typeof t === 'object' ? sicherJson(t) : String(t)))
    .join(' ');
  kit.log.push(`[${art}] ${text}`);
  if (kit.log.length > MAX_LOG_ZEILEN) kit.log.splice(0, kit.log.length - MAX_LOG_ZEILEN);
}

function sicherJson(wert) {
  try {
    return JSON.stringify(wert);
  } catch {
    return String(wert);
  }
}

function protokollAbhoeren() {
  for (const art of ['log', 'warn', 'error']) {
    const original = console[art].bind(console);
    console[art] = (...teile) => {
      logZeile(art, teile);
      original(...teile);
    };
  }
  window.addEventListener('error', (e) => fehlerGefangen(e.error || e.message));
  window.addEventListener('unhandledrejection', (e) => fehlerGefangen(e.reason));
}

function fehlerGefangen(fehler) {
  const text = fehler instanceof Error ? fehler.message : String(fehler);
  logZeile('Fehler', [fehler]);
  // Höchstens ein automatischer Bericht pro Minute
  if (Date.now() - kit.letzterAutoBericht < 60_000) return;
  kit.letzterAutoBericht = Date.now();
  abschicken('berichte', { ...grundBericht(), notiz: `Fehler im Spiel: ${text}`, screenshotBase64: bildschirmfoto() });
}

// ------------------------------------------------------------------ Oberfläche

const CSS = `
.sk-ebene { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000;
  font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff; }
.sk-panel { position: absolute; background: rgba(18,18,26,.88); border-radius: 8px; padding: 10px 12px; }
.sk-version { position: absolute; right: 8px; bottom: 6px; font-size: 12px; opacity: .8; text-shadow: 0 1px 2px #000; }
.sk-info { left: 12px; top: 12px; white-space: pre; }
.sk-toast { left: 50%; bottom: 48px; transform: translateX(-50%); font-size: 16px; max-width: 80vw; }
.sk-dialog-hg { position: absolute; inset: 0; background: rgba(0,0,0,.45); pointer-events: auto;
  display: flex; align-items: center; justify-content: center; }
.sk-dialog { position: static; width: min(520px, 90vw); display: flex; flex-direction: column; gap: 8px; }
.sk-dialog h2 { margin: 0; font-size: 20px; }
.sk-dialog textarea { width: 100%; box-sizing: border-box; height: 120px; font: inherit; border-radius: 6px;
  border: 1px solid #555; background: #111; color: #fff; padding: 8px; resize: vertical; }
.sk-hinweis { font-size: 12px; opacity: .6; }
.sk-knoepfe { display: flex; justify-content: flex-end; gap: 8px; }
.sk-knoepfe button { font: inherit; padding: 6px 16px; border-radius: 6px; border: 0; cursor: pointer; }
.sk-sound-knoepfe { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.sk-sound-knoepfe button { font: inherit; padding: 6px 10px; border-radius: 6px; border: 0; cursor: pointer; background: rgba(255,255,255,.14); color: #fff; }
.sk-sound-knoepfe button:hover { background: rgba(255,255,255,.26); }
.sk-senden { background: #4f7cff; color: #fff; }
.sk-versteckt { display: none !important; }
`;

function uiBauen() {
  const stil = document.createElement('style');
  stil.textContent = CSS;
  document.head.appendChild(stil);

  const ebene = document.createElement('div');
  ebene.className = 'sk-ebene';
  ebene.innerHTML = `
    <div class="sk-version"></div>
    <div class="sk-panel sk-info sk-versteckt"></div>
    <div class="sk-panel sk-toast sk-versteckt"></div>
    <div class="sk-dialog-hg sk-versteckt">
      <div class="sk-panel sk-dialog">
        <h2></h2>
        <label class="sk-frage"></label>
        <textarea></textarea>
        <div class="sk-hinweis">Ein Bild vom Spiel wird automatisch mitgeschickt. Strg+Enter sendet, Esc bricht ab.</div>
        <div class="sk-knoepfe">
          <button type="button" class="sk-abbrechen">Abbrechen</button>
          <button type="button" class="sk-senden">Senden</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(ebene);

  const $ = (s) => ebene.querySelector(s);
  kit.el = {
    version: $('.sk-version'),
    info: $('.sk-info'),
    toast: $('.sk-toast'),
    dialogHg: $('.sk-dialog-hg'),
    titel: $('.sk-dialog h2'),
    frage: $('.sk-frage'),
    text: $('.sk-dialog textarea'),
    abbrechen: $('.sk-abbrechen'),
    senden: $('.sk-senden'),
  };
  kit.el.version.textContent = `v${kit.optionen.version} · Test`;
}

let toastTimer = 0;
function toast(text, sekunden = 4) {
  kit.el.toast.textContent = text;
  kit.el.toast.classList.remove('sk-versteckt');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => kit.el.toast.classList.add('sk-versteckt'), sekunden * 1000);
}

function fpsMessen() {
  let bilder = 0;
  let start = performance.now();
  const schritt = (jetzt) => {
    bilder++;
    if (jetzt - start >= 500) {
      kit.fps = Math.round((bilder * 1000) / (jetzt - start));
      bilder = 0;
      start = jetzt;
      if (!kit.el.info.classList.contains('sk-versteckt')) infoAktualisieren();
    }
    requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

function infoAktualisieren() {
  const o = kit.optionen;
  kit.el.info.textContent = [
    `Bilder pro Sekunde: ${kit.fps}`,
    `Szene: ${aufrufen(o.szene, '') || '–'}`,
    `Position: ${aufrufen(o.position, null) || 'unbekannt'}`,
    `Version: ${o.version}`,
  ].join('\n');
}

/** Zeigt den Dialog. Ergebnis: Text oder null (abgebrochen). */
function frage(titel, frageText) {
  return new Promise((fertig) => {
    const { dialogHg, titel: t, frage: f, text, abbrechen, senden } = kit.el;
    t.textContent = titel;
    f.textContent = frageText;
    text.value = '';
    dialogHg.classList.remove('sk-versteckt');
    kit.dialogOffen = true;
    aufrufen(() => kit.optionen.beiPause(true));
    if (document.pointerLockElement) document.exitPointerLock();
    setTimeout(() => text.focus(), 0);

    const ende = (ergebnis) => {
      dialogHg.classList.add('sk-versteckt');
      kit.dialogOffen = false;
      abbrechen.onclick = senden.onclick = text.onkeydown = null;
      aufrufen(() => kit.optionen.beiPause(false));
      fertig(ergebnis);
    };
    abbrechen.onclick = () => ende(null);
    senden.onclick = () => ende(text.value.trim());
    text.onkeydown = (e) => {
      e.stopPropagation(); // Tippen soll nicht im Spiel landen
      if (e.key === 'Escape') ende(null);
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ende(text.value.trim());
    };
  });
}

// ------------------------------------------------------------------ Bild, Senden, Warteschlange

function bildschirmfoto(maxBreite = MAX_BILD_BREITE) {
  const canvas = kit.optionen.canvas;
  if (!canvas || !canvas.width) return '';
  try {
    let quelle = canvas;
    if (canvas.width > maxBreite) {
      const klein = document.createElement('canvas');
      klein.width = maxBreite;
      klein.height = Math.round((canvas.height * maxBreite) / canvas.width);
      klein.getContext('2d').drawImage(canvas, 0, 0, klein.width, klein.height);
      quelle = klein;
    }
    // Bei WebGL muss das Spiel preserveDrawingBuffer: true setzen, sonst ist das Bild leer.
    return quelle.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
  } catch (e) {
    logZeile('warn', ['Studio-Kit: Bildschirmfoto ging nicht', e]);
    return '';
  }
}

function grundBericht() {
  const o = kit.optionen;
  return {
    notiz: '',
    von: o.tester || 'unbekannt',
    version: o.version,
    szene: aufrufen(o.szene, ''),
    position: aufrufen(o.position, null),
    system: `${navigator.userAgent}`,
    fps: kit.fps,
    log: kit.log.slice(-80).join('\n'),
    screenshotBase64: '',
  };
}

async function senden(art, daten) {
  const o = kit.optionen;
  if (!o.spiel || !o.cockpitUrl) {
    console.warn('Studio-Kit: "spiel" oder "cockpitUrl" fehlt.');
    return false;
  }
  try {
    const antwort = await fetch(`${o.cockpitUrl}/api/spiele/${encodeURIComponent(o.spiel)}/${art}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Studio-Schluessel': o.schluessel || '' },
      body: JSON.stringify(daten),
    });
    return antwort.ok;
  } catch {
    return false;
  }
}

function warteschlangeSchluessel() {
  return `studioKitWarteschlange:${kit.optionen.spiel}`;
}

function warteschlangeLesen() {
  try {
    return JSON.parse(localStorage.getItem(warteschlangeSchluessel()) || '[]');
  } catch {
    return [];
  }
}

function warteschlangeSchreiben(liste) {
  try {
    localStorage.setItem(warteschlangeSchluessel(), JSON.stringify(liste));
    return true;
  } catch {
    return false; // Speicher voll oder gesperrt
  }
}

function inWarteschlange(art, daten) {
  const liste = warteschlangeLesen();
  liste.push({ art, daten });
  if (!warteschlangeSchreiben(liste)) {
    // Bilder sind groß – notfalls ohne Bild aufheben
    liste[liste.length - 1].daten = { ...daten, screenshotBase64: '' };
    warteschlangeSchreiben(liste);
  }
}

let warteschlangeLaeuft = false;
async function warteschlangeSenden() {
  if (warteschlangeLaeuft) return;
  warteschlangeLaeuft = true;
  let liste = warteschlangeLesen();
  let nachgesendet = 0;
  while (liste.length > 0) {
    if (!(await senden(liste[0].art, liste[0].daten))) break;
    liste = liste.slice(1);
    warteschlangeSchreiben(liste);
    nachgesendet++;
  }
  warteschlangeLaeuft = false;
  if (nachgesendet > 0) toast(`${nachgesendet} gespeicherte Meldung(en) ans Cockpit nachgesendet.`);
}

async function abschicken(art, daten) {
  const wort = { ideen: 'Idee', fotos: 'Foto' }[art] || 'Bericht';
  const ok = await senden(art, daten);
  if (ok) {
    toast(art === 'fotos' ? 'Foto ist in der Galerie im Cockpit.' : `${wort} ist im Cockpit angekommen.`);
    warteschlangeSenden();
  } else {
    inWarteschlange(art, daten);
    toast(`Kein Cockpit erreichbar – ${wort} wird später gesendet.`);
  }
  return ok;
}

// ------------------------------------------------------------------ Abläufe

async function bericht() {
  if (kit.dialogOffen) return;
  const daten = grundBericht();
  daten.screenshotBase64 = bildschirmfoto(); // vor dem Dialog
  const notiz = await frage('Fehler melden', 'Was ist passiert?');
  if (notiz === null) {
    toast('Bericht abgebrochen.');
    return;
  }
  daten.notiz = notiz;
  daten.log = kit.log.slice(-80).join('\n');
  await abschicken('berichte', daten);
}

async function idee() {
  if (kit.dialogOffen) return;
  const o = kit.optionen;
  const bild = bildschirmfoto();
  const text = await frage('Deine Idee', 'Was ist dir eingefallen?');
  if (!text) {
    toast('Keine Idee gesendet.');
    return;
  }
  await abschicken('ideen', {
    text,
    von: o.tester || 'unbekannt',
    quelle: 'spiel',
    szene: aufrufen(o.szene, ''),
    position: aufrufen(o.position, null),
    screenshotBase64: bild,
  });
}

// ------------------------------------------------------------------ Foto, Ereignisse (Heatmap)

async function foto() {
  const bild = bildschirmfoto(MAX_FOTO_BREITE);
  if (!bild) {
    toast('Foto ging nicht (kein Canvas?).');
    return false;
  }
  const zeit = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  return abschicken('fotos', {
    dateiname: `foto-${zeit}.png`,
    bildBase64: bild,
    szene: aufrufen(kit.optionen.szene, ''),
    von: kit.optionen.tester || 'unbekannt',
  });
}

function meldeEreignis(art, ort = null, notiz = '') {
  if (!kit.aktiv) return;
  const p = ort || aufrufen(kit.optionen.spielerPosition, null);
  if (!p) {
    console.warn(`Studio-Kit: Ereignis "${art}" ohne Position.`);
    return;
  }
  kit.ereignisse.push({
    art,
    x: Number(p.x) || 0,
    y: Number(p.y) || 0,
    z: Number(p.z) || 0,
    szene: aufrufen(kit.optionen.szene, ''),
    zeit: new Date().toISOString(),
    notiz,
  });
}

function ereignisPaket() {
  const teil = kit.ereignisse.splice(0, MAX_EREIGNISSE);
  if (teil.length === 0) return null;
  return { ereignisse: teil, von: kit.optionen.tester || 'unbekannt', version: kit.optionen.version };
}

async function ereignisseSenden() {
  let paket;
  while ((paket = ereignisPaket())) {
    if (!(await senden('ereignisse', paket))) inWarteschlange('ereignisse', paket);
  }
}

// Beim Schließen der Seite bleibt keine Zeit zum Senden: für den nächsten Start aufheben.
function ereignisseSichern() {
  let paket;
  while ((paket = ereignisPaket())) inWarteschlange('ereignisse', paket);
}

function festgestecktPruefen() {
  const o = kit.optionen;
  const st = kit.steck;
  const p = o.festgesteckt?.erkennen === false || kit.dialogOffen || aufrufen(o.pausiert, false)
    ? null
    : aufrufen(o.spielerPosition, null);
  if (!p) {
    st.start = null;
    return;
  }
  const jetzt = performance.now();
  const abstand = Math.hypot((p.x || 0) - (st.start?.x || 0), (p.y || 0) - (st.start?.y || 0), (p.z || 0) - (st.start?.z || 0));
  if (!st.start || abstand > (o.festgesteckt?.abstand ?? 8)) {
    st.start = { x: p.x || 0, y: p.y || 0, z: p.z || 0 };
    st.seit = jetzt;
    st.eingabe = false;
    return;
  }
  if (jetzt - st.seit < STECK_ZEIT_MS) return;
  if (st.eingabe && jetzt - st.gemeldet >= STECK_PAUSE_MS) {
    st.gemeldet = jetzt;
    meldeEreignis('festgesteckt', p, 'Automatisch: in 20 s kaum bewegt, obwohl Tasten gedrückt wurden.');
  }
  st.start = null;
}

// ------------------------------------------------------------------ Feinschliff (tuning.json)
// Funktioniert auch ohne starte() – dann nur mit Datei-Werten oder Standardwerten.

const tuningWerte = new Map();
const tuningHoerer = [];

function tuning(id, standard) {
  if (!tuningWerte.has(id)) tuningWerte.set(id, Number(standard));
  return tuningWerte.get(id);
}

function beiTuning(rueckruf) {
  tuningHoerer.push(rueckruf);
  return () => {
    const i = tuningHoerer.indexOf(rueckruf);
    if (i >= 0) tuningHoerer.splice(i, 1);
  };
}

function tuningUebernehmen(daten, melden) {
  if (!daten || !Array.isArray(daten.werte)) return;
  for (const eintrag of daten.werte) {
    if (!eintrag || typeof eintrag.id !== 'string' || typeof eintrag.wert !== 'number') continue;
    const geaendert = tuningWerte.get(eintrag.id) !== eintrag.wert;
    tuningWerte.set(eintrag.id, eintrag.wert);
    if (melden && geaendert) {
      for (const h of tuningHoerer) {
        try {
          h(eintrag.id, eintrag.wert);
        } catch (e) {
          console.error(e);
        }
      }
    }
  }
}

/** Lädt Werte aus einer Datei (Adresse) oder einem Objekt { werte: [...] }. Fehler werden ignoriert. */
async function ladeTuning(quelle = 'tuning.json') {
  try {
    const daten = typeof quelle === 'string' ? await (await fetch(quelle, { cache: 'no-store' })).json() : quelle;
    tuningUebernehmen(daten, false);
  } catch {
    /* keine Datei – dann gelten die Standardwerte */
  }
}

// ------------------------------------------------------------------ Sounds (sounds.json)
// Lädt die Sound-Plätze, spielt die gewählte Version, und mit F6 schaltet man im Spiel live um + bewertet.
const soundKatalog = { plaetze: [] };
const soundBasis = () => 'sounds'; // Ordner relativ zur Seite (spiel/sounds/)
const soundElemente = new Map(); // datei -> HTMLAudioElement
const sessionWahl = new Map(); // platzId -> versionId (nur für diese Spielsitzung, zum Ausprobieren)
let letzterPlatz = null;

async function ladeSounds(quelle = 'sounds.json') {
  try {
    const daten = typeof quelle === 'string' ? await (await fetch(quelle, { cache: 'no-store' })).json() : quelle;
    if (daten && Array.isArray(daten.plaetze)) soundKatalog.plaetze = daten.plaetze;
  } catch {
    /* keine Datei – dann gibt es eben keine verwalteten Sounds */
  }
}

function platzVon(id) {
  return soundKatalog.plaetze.find((p) => p.id === id) || null;
}

function aktiveVersion(platz) {
  const wahl = sessionWahl.get(platz.id) || platz.gewaehlt;
  return platz.versionen.find((v) => v.id === wahl) || platz.versionen[0] || null;
}

function audioFuer(datei) {
  if (!soundElemente.has(datei)) {
    const a = new Audio(`${soundBasis()}/${datei}`);
    a.preload = 'auto';
    soundElemente.set(datei, a);
  }
  return soundElemente.get(datei);
}

/** Einen Sound-Platz abspielen, z. B. StudioKit.sound('schritt-stein'). */
function sound(platzId, { lautstaerke = 1 } = {}) {
  const platz = platzVon(platzId);
  if (!platz) return null;
  letzterPlatz = platzId;
  const v = aktiveVersion(platz);
  if (!v) return null;
  const a = audioFuer(v.datei);
  try {
    const kopie = a.cloneNode(); // mehrfaches Abspielen überlappend erlauben
    kopie.volume = Math.max(0, Math.min(1, lautstaerke));
    kopie.play().catch(() => {});
    return kopie;
  } catch {
    return null;
  }
}

// ---- F6: Sounds im Spiel live umschalten und bewerten ----
let soundPanel = null;
let soundState = null; // { platzIdx, versionIdx }

function soundSchalterZu() {
  soundPanel?.remove();
  soundPanel = null;
  soundState = null;
  kit.dialogOffen = false;
}

function soundSchalterZeichnen() {
  const plaetze = soundKatalog.plaetze.filter((p) => p.versionen.length);
  if (!plaetze.length) {
    toast('Noch keine Sounds angelegt (im Cockpit: Sound-Werkstatt).');
    return soundSchalterZu();
  }
  soundState.platzIdx = (soundState.platzIdx + plaetze.length) % plaetze.length;
  const platz = plaetze[soundState.platzIdx];
  if (soundState.versionIdx == null) {
    const akt = aktiveVersion(platz);
    soundState.versionIdx = Math.max(0, platz.versionen.findIndex((v) => v.id === akt?.id));
  }
  soundState.versionIdx = (soundState.versionIdx + platz.versionen.length) % platz.versionen.length;
  const v = platz.versionen[soundState.versionIdx];
  sessionWahl.set(platz.id, v.id);
  const imSpiel = platz.gewaehlt === v.id;
  soundPanel.querySelector('.sk-sound-inhalt').innerHTML =
    `<div style="font-size:13px;opacity:.75">Sound-Platz ${soundState.platzIdx + 1}/${plaetze.length} — ↑↓ wechseln</div>
     <h2 style="margin:.2em 0">${platz.titel}</h2>
     <div>Version <b>${soundState.versionIdx + 1} / ${platz.versionen.length}</b> ${imSpiel ? '· <span style="color:#6ee7a0">im Spiel</span>' : ''} — ← → umschalten</div>
     <div style="opacity:.75;font-size:13px">Bewertung: ${v.bewertung > 0 ? '👍 ' + v.bewertung : v.bewertung < 0 ? '👎 ' + -v.bewertung : '–'}</div>
     <div class="sk-sound-knoepfe">
       <button data-a="play">▶ Anhören</button>
       <button data-a="up">👍</button>
       <button data-a="down">👎</button>
       <button data-a="choose">★ Im Spiel behalten</button>
       <button data-a="close">Schließen</button>
     </div>
     <div style="opacity:.6;font-size:12px">Tasten: ← → Version · ↑ ↓ Platz · + / − bewerten · Enter behalten · Esc zu</div>`;
}

async function soundBewerte(richtung) {
  const plaetze = soundKatalog.plaetze.filter((p) => p.versionen.length);
  const platz = plaetze[soundState.platzIdx];
  const v = platz.versionen[soundState.versionIdx];
  v.bewertung = (v.bewertung || 0) + richtung;
  soundSchalterZeichnen();
  await senden(`sounds/${platz.id}/bewerte`, { version: v.id, richtung });
}

async function soundWaehle() {
  const plaetze = soundKatalog.plaetze.filter((p) => p.versionen.length);
  const platz = plaetze[soundState.platzIdx];
  const v = platz.versionen[soundState.versionIdx];
  platz.gewaehlt = v.id;
  soundSchalterZeichnen();
  toast('Als Spiel-Sound gewählt.');
  await senden(`sounds/${platz.id}/waehle`, { version: v.id });
}

function soundSchalter() {
  if (soundPanel) return soundSchalterZu();
  if (!soundKatalog.plaetze.some((p) => p.versionen.length)) {
    return toast('Noch keine Sounds angelegt (im Cockpit: Sound-Werkstatt).');
  }
  kit.dialogOffen = true;
  soundPanel = document.createElement('div');
  soundPanel.className = 'sk-panel';
  soundPanel.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;max-width:min(360px,90vw);';
  soundPanel.innerHTML = '<div class="sk-sound-inhalt"></div>';
  document.body.appendChild(soundPanel);
  const startPlatz = letzterPlatz ? soundKatalog.plaetze.filter((p) => p.versionen.length).findIndex((p) => p.id === letzterPlatz) : 0;
  soundState = { platzIdx: Math.max(0, startPlatz), versionIdx: null };
  soundSchalterZeichnen();
  soundPanel.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'play') { const pl = soundKatalog.plaetze.filter((p) => p.versionen.length)[soundState.platzIdx]; audioFuer(pl.versionen[soundState.versionIdx].datei).cloneNode().play().catch(() => {}); }
    else if (a === 'up') soundBewerte(1);
    else if (a === 'down') soundBewerte(-1);
    else if (a === 'choose') soundWaehle();
    else if (a === 'close') soundSchalterZu();
  });
}

function soundTaste(e) {
  if (!soundPanel) return false;
  const schritt = (richtung, feld) => { soundState[feld] += richtung; if (feld === 'platzIdx') soundState.versionIdx = null; soundSchalterZeichnen(); };
  if (e.key === 'ArrowRight') schritt(1, 'versionIdx');
  else if (e.key === 'ArrowLeft') schritt(-1, 'versionIdx');
  else if (e.key === 'ArrowUp') schritt(-1, 'platzIdx');
  else if (e.key === 'ArrowDown') schritt(1, 'platzIdx');
  else if (e.key === '+') soundBewerte(1);
  else if (e.key === '-') soundBewerte(-1);
  else if (e.key === 'Enter') soundWaehle();
  else if (e.key === 'Escape') soundSchalterZu();
  else return false;
  e.preventDefault();
  e.stopPropagation();
  return true;
}

let tuningAbfrageLaeuft = false;
async function tuningAbrufen() {
  const o = kit.optionen;
  if (tuningAbfrageLaeuft || !o.spiel || !o.cockpitUrl) return;
  tuningAbfrageLaeuft = true;
  try {
    const antwort = await fetch(`${o.cockpitUrl}/api/spiele/${encodeURIComponent(o.spiel)}/tuning`, {
      headers: { 'X-Studio-Schluessel': o.schluessel || '' },
      cache: 'no-store',
    });
    if (antwort.ok) tuningUebernehmen(await antwort.json(), true);
  } catch {
    /* still ignorieren */
  } finally {
    tuningAbfrageLaeuft = false;
  }
}

function tasteGedrueckt(e) {
  if (soundTaste(e)) return; // Sound-Schalter (F6) fängt Pfeiltasten usw. ab
  if (kit.dialogOffen) return;
  const alt = (ziffer) => e.altKey && e.code === `Digit${ziffer}`;
  let aktion = null;
  if (e.key === 'F1' || alt(1)) aktion = () => {
    kit.el.info.classList.toggle('sk-versteckt');
    infoAktualisieren();
  };
  else if (e.key === 'F6' || alt(6)) aktion = soundSchalter;
  else if (e.key === 'F7' || alt(7)) aktion = idee;
  else if (e.key === 'F8' || alt(8)) aktion = bericht;
  if (!aktion) return;
  e.preventDefault();
  e.stopPropagation();
  aktion();
}

// ------------------------------------------------------------------ Öffentlich

export const StudioKit = {
  /**
   * Startet das Kit.
   * @param {object} optionen { canvas, cockpitUrl, spiel, schluessel, tester, version, szene?, position?, beiPause? }
   */
  starte(optionen = {}) {
    if (kit.aktiv) return;
    kit.optionen = optionenMitStandard(optionen);
    kit.optionen.cockpitUrl = String(kit.optionen.cockpitUrl || '').trim().replace(/\/+$/, '');
    kit.aktiv = true;
    const los = () => {
      uiBauen();
      protokollAbhoeren();
      fpsMessen();
      window.addEventListener('keydown', tasteGedrueckt, true);
      for (const art of ['keydown', 'pointerdown', 'gamepadconnected']) {
        window.addEventListener(art, () => (kit.steck.eingabe = true), true);
      }
      setInterval(ereignisseSenden, EREIGNIS_ABSTAND_MS);
      setInterval(festgestecktPruefen, 500);
      window.addEventListener('pagehide', ereignisseSichern);
      if (kit.optionen.tuning) ladeTuning(kit.optionen.tuning);
      if (kit.optionen.sounds) ladeSounds(kit.optionen.sounds);
      setInterval(tuningAbrufen, TUNING_ABSTAND_MS);
      warteschlangeSenden();
    };
    if (document.body) los();
    else window.addEventListener('DOMContentLoaded', los, { once: true });
  },
  /** Bericht ohne Taste öffnen (z. B. über einen Knopf im Spiel). */
  bericht,
  /** Idee ohne Taste öffnen. */
  idee,
  /** Bild vom Canvas in die Galerie im Cockpit schicken (z. B. über eine eigene Foto-Taste). */
  foto,
  /** Ereignis für die Heatmap: art "tod" | "festgesteckt" | "frei", ort {x,y,z} (ohne: spielerPosition()). */
  meldeEreignis,
  /** Feinschliff-Wert lesen, z. B. StudioKit.tuning('sprunghoehe', 5.5). Bei jeder Benutzung neu abfragen. */
  tuning,
  /** Rückruf (id, wert), wenn ein Wert im Cockpit geändert wurde. Gibt eine Abmelde-Funktion zurück. */
  beiTuning,
  /** Werte ohne starte() laden (fertige Version): Adresse oder Objekt { werte: [...] }. */
  ladeTuning,
  /** Einen Sound-Platz abspielen, z. B. StudioKit.sound('schritt-stein'). */
  sound,
  /** Sound-Plätze ohne starte() laden: Adresse oder Objekt { plaetze: [...] }. */
  ladeSounds,
  /** Kurze Meldung unten anzeigen. */
  meldung: (text) => kit.aktiv && toast(text),
};

export default StudioKit;
