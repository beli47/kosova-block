// Kosova Blocks – ein Block-Puzzle mit Reise durch Kosovo.
// Alles in einer Datei, zeichnet auf ein Canvas, Töne kommen aus dem Spiel selbst (kostenlos).
// Studio-Kit (F7/F8-Berichte) läuft nur auf dem Test-Rechner, nicht auf dem Handy der Spieler
let StudioKit = { tuning: (i, d) => d, starte() {}, meldeEreignis() {} };
{
  const q = new URLSearchParams(location.search);
  const lokal = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  if ((lokal || q.has('test')) && !q.has('release')) {
    try {
      ({ StudioKit } = await import('./studio-kit.js'));
    } catch {
      /* ohne Kit weiterspielen */
    }
  }
}

const VERSION = '0.1.0';
const SPIEL = 'kosova-blocks';

// ---------------------------------------------------------------- Einstellungen & Regler
const tun = (id, standard) => {
  try {
    const v = StudioKit.tuning(id, standard);
    return typeof v === 'number' && isFinite(v) ? v : standard;
  } catch {
    return standard;
  }
};

// ---------------------------------------------------------------- Maße
const W = 450;
let H = 800;
const N = 8;
const CELL = 48;
const GX = (W - N * CELL) / 2;
const TRAY_CELL = 27;
let GY = 200;
let TRAY_Y = 680;
let scale = 1;
let dpr = 1;

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

// ---------------------------------------------------------------- Farben, Städte, Formen
const COLORS = ['#3b6dff', '#f2b632', '#ef4b4b', '#2fc27a', '#a45cf0', '#ff8a2a', '#1fbfe0'];
const GOLD = '#e8c05a';
const BLAU = '#244aa5';

// Die Reise durch Kosovo: Städte, alle Gemeinden, Orte, Regionen, Seen, Berge und einige Dörfer.
// [Name, Hintergrund-Art, Länge, Breite, Art, (eigener deutscher Gruß)]
const ORTE = [
  ['Prishtinë', 'skyline', 21.166, 42.667, 'Stadt'],
  ['Prizren', 'bruecke', 20.742, 42.213, 'Stadt'],
  ['Rugovë', 'berge', 20.18, 42.7, 'Berge', 'Willkommen in den Bergen von Rugovë'],
  ['Gjakovë', 'turm', 20.431, 42.38, 'Stadt'],
  ['Mitrovicë', 'stahl', 20.867, 42.883, 'Stadt'],
  ['Gjilan', 'huegel', 21.469, 42.463, 'Stadt'],
  ['Brezovicë', 'lift', 21.02, 42.2, 'Berge', 'Willkommen in Brezovicë – hoch oben!'],
  ['Pejë', 'berge', 20.288, 42.66, 'Stadt'],
  ['Ferizaj', 'skyline', 21.155, 42.37, 'Stadt'],
  ['Vushtrri', 'turm', 20.968, 42.823, 'Stadt'],
  ['Podujevë', 'huegel', 21.19, 42.91, 'Stadt'],
  ['Suharekë', 'huegel', 20.826, 42.358, 'Stadt'],
  ['Rahovec', 'huegel', 20.654, 42.399, 'Stadt', 'Willkommen in Rahovec, im Weinland'],
  ['Gërmia', 'huegel', 21.22, 42.68, 'Natur', 'Willkommen im Park Gërmia'],
  ['Lipjan', 'huegel', 21.126, 42.523, 'Stadt'],
  ['Fushë Kosovë', 'skyline', 21.096, 42.64, 'Stadt'],
  ['Obiliq', 'stahl', 21.07, 42.688, 'Stadt'],
  ['Drenas', 'huegel', 20.893, 42.626, 'Stadt'],
  ['Malishevë', 'huegel', 20.745, 42.482, 'Stadt'],
  ['Skenderaj', 'huegel', 20.789, 42.746, 'Stadt'],
  ['Deçan', 'berge', 20.288, 42.54, 'Stadt', 'Willkommen in Deçan, am Fuß der Berge'],
  ['Istog', 'huegel', 20.485, 42.782, 'Stadt'],
  ['Klinë', 'huegel', 20.578, 42.62, 'Stadt'],
  ['Kamenicë', 'huegel', 21.58, 42.578, 'Stadt'],
  ['Viti', 'huegel', 21.363, 42.32, 'Stadt'],
  ['Kaçanik', 'berge', 21.26, 42.232, 'Stadt'],
  ['Shtime', 'huegel', 21.04, 42.433, 'Stadt'],
  ['Dragash', 'berge', 20.653, 42.062, 'Stadt'],
  ['Junik', 'berge', 20.277, 42.477, 'Stadt'],
  ['Hani i Elezit', 'berge', 21.297, 42.15, 'Stadt'],
  ['Shtërpcë', 'berge', 21.024, 42.24, 'Stadt'],
  ['Novobërdë', 'bruecke', 21.43, 42.61, 'Ort', 'Willkommen bei der Burg von Novobërdë'],
  ['Graçanicë', 'huegel', 21.19, 42.6, 'Stadt'],
  ['Zubin Potok', 'berge', 20.69, 42.915, 'Stadt'],
  ['Leposaviq', 'huegel', 20.8, 43.1, 'Stadt'],
  ['Zveçan', 'stahl', 20.835, 42.905, 'Stadt'],
  ['Kllokot', 'huegel', 21.37, 42.37, 'Stadt'],
  ['Partesh', 'huegel', 21.45, 42.5, 'Stadt'],
  ['Ranillug', 'huegel', 21.6, 42.45, 'Stadt'],
  ['Mamushë', 'huegel', 20.72, 42.28, 'Stadt'],
  ['Radoniq', 'see', 20.53, 42.41, 'See'],
  ['Badovc', 'see', 21.26, 42.7, 'See'],
  ['Gazivodë', 'see', 20.66, 42.96, 'See'],
  ['Batllavë', 'see', 21.3, 42.93, 'See'],
  ['Mirusha', 'berge', 20.62, 42.51, 'Natur', 'Willkommen bei den Mirusha-Wasserfällen'],
  ['Gadime', 'huegel', 21.05, 42.5, 'Natur', 'Willkommen in der Gadime-Höhle'],
  ['Gjeravica', 'berge', 20.23, 42.5, 'Berge', 'Willkommen am Gjeravica, Kosovos höchstem Berg'],
  ['Sharr', 'berge', 20.95, 42.12, 'Berge', 'Willkommen in den Sharr-Bergen'],
  ['Drelaj', 'berge', 20.2, 42.68, 'Dorf'],
  ['Isniq', 'huegel', 20.33, 42.57, 'Dorf'],
  ['Gjurakoc', 'huegel', 20.52, 42.74, 'Dorf'],
  ['Hoçë e Madhe', 'huegel', 20.6, 42.37, 'Dorf'],
  ['Dukagjin', 'huegel', 20.4, 42.55, 'Region', 'Willkommen im Dukagjin, der weiten Ebene'],
  ['Drenicë', 'huegel', 20.85, 42.7, 'Region', 'Willkommen in der Region Drenicë'],
  ['Opojë', 'berge', 20.6, 42.1, 'Region', 'Willkommen in der Region Opojë'],
];
const HIMMEL7 = [['#0b1d52', '#2457c4'], ['#1a1b5e', '#8a4fb0'], ['#082b4a', '#2f8aa8'], ['#3a1255', '#d0566f'], ['#0e2740', '#3f7f9a'], ['#0c2e27', '#3a9a6e'], ['#14123e', '#5663da']];
function hsl2hex(h, sa, li) {
  h = ((h % 360) + 360) % 360;
  const a = sa * Math.min(li, 1 - li);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = li - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const DE_ART = { Stadt: 'Willkommen in', Dorf: 'Willkommen im Dorf', See: 'Willkommen am See', Berge: 'Willkommen in den Bergen:', Natur: 'Willkommen:', Ort: 'Willkommen in', Region: 'Willkommen in der Region' };
const CITIES = ORTE.map(([name, art, lon, lat, tag, de], i) => {
  const h = (i * 47 + 200) % 360;
  return {
    name, art, lon, lat, tag, ab: 0,
    gruss: `Mirë se vini në ${name}!`,
    de: de || `${DE_ART[tag]} ${name}`,
    himmel: HIMMEL7[i] || [hsl2hex(h, 0.55, 0.14), hsl2hex(h + 25, 0.5, 0.34)],
  };
});
const PF = 10; // Punkte-Faktor: alle Punkte zählen zehnfach (große Zahlen!)

// Umriss von Kosovo (grob, Länge/Breite) – nur als Schmuck
const UMRISS = [
  [20.65, 43.27], [20.9, 43.2], [21.15, 43.1], [21.3, 42.9], [21.55, 42.85], [21.7, 42.62], [21.79, 42.4], [21.55, 42.25], [21.35, 42.2],
  [21.2, 42.05], [21.05, 41.9], [20.78, 41.86], [20.58, 42.08], [20.45, 42.3], [20.2, 42.5], [20.02, 42.56], [20.1, 42.75], [20.3, 42.85],
  [20.2, 42.98], [20.35, 43.1], [20.5, 43.2],
];

// Formen: '#' = Block
const FORM_TEXTE = [
  ['#'],
  ['##'], ['#', '#'],
  ['###'], ['#', '#', '#'],
  ['####'], ['#', '#', '#', '#'],
  ['#####'], ['#', '#', '#', '#', '#'],
  ['##', '##'],
  ['###', '###', '###'],
  ['###', '###'], ['##', '##', '##'],
  ['#.', '##'], ['.#', '##'], ['##', '#.'], ['##', '.#'],
  ['#..', '#..', '###'], ['..#', '..#', '###'], ['###', '#..', '#..'], ['###', '..#', '..#'],
  ['###', '.#.'], ['.#.', '###'], ['#.', '##', '#.'], ['.#', '##', '.#'],
  ['.##', '##.'], ['##.', '.##'], ['#.', '##', '.#'], ['.#', '##', '#.'],
  ['#.', '#.', '##'], ['.#', '.#', '##'], ['##', '#.', '#.'], ['##', '.#', '.#'],
];
const FORMEN = FORM_TEXTE.map((zeilen) => {
  const zellen = [];
  zeilen.forEach((z, r) => [...z].forEach((ch, c) => ch === '#' && zellen.push([r, c])));
  return { zellen, h: zeilen.length, w: zeilen[0].length };
});
const GEWICHT = (f) => {
  const n = f.zellen.length;
  if (n === 1) return 0.45;
  if (n === 9) return 0.55;
  if (n === 5 && (f.w === 5 || f.h === 5)) return 0.75;
  return 1;
};

// ---------------------------------------------------------------- Speicher
const KEY = 'kosova-blocks-v1';
const standardSpeicher = () => ({ best: 0, spiele: 0, linien: 0, tage: 0, letzterTag: '', maxStadt: 0, level: 1, bestLevel: 0, ton: true, musik: false, vibration: true, tippGesehen: false, lauf: null });
let save = standardSpeicher();
try {
  save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
} catch {
  /* ohne Speicher weiterspielen */
}
function speichern() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* egal */
  }
}
(function tagesSerie() {
  const heute = new Date();
  const tag = `${heute.getFullYear()}-${heute.getMonth() + 1}-${heute.getDate()}`;
  if (save.letzterTag === tag) return;
  const gestern = new Date(heute.getTime() - 86400000);
  const gTag = `${gestern.getFullYear()}-${gestern.getMonth() + 1}-${gestern.getDate()}`;
  save.tage = save.letzterTag === gTag ? save.tage + 1 : 1;
  save.letzterTag = tag;
  speichern();
})();

// ---------------------------------------------------------------- Töne (WebAudio, alles selbst erzeugt)
const A = { ctx: null };
function audioCtx() {
  if (!A.ctx) {
    try {
      A.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      /* kein Ton */
    }
  }
  if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  return A.ctx;
}
function ton(freq, dauer = 0.15, o = {}) {
  if (!save.ton) return;
  const c = audioCtx();
  if (!c) return;
  const { type = 'sine', vol = 0.2, delay = 0, slide = 0 } = o;
  const t = c.currentTime + delay;
  const osz = c.createOscillator();
  const g = c.createGain();
  osz.type = type;
  osz.frequency.setValueAtTime(freq, t);
  if (slide) osz.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dauer);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  osz.connect(g);
  g.connect(c.destination);
  osz.start(t);
  osz.stop(t + dauer + 0.03);
}
function rauschen(dauer = 0.1, vol = 0.2, freq = 1200, o = {}) {
  if (!save.ton) return;
  const c = audioCtx();
  if (!c) return;
  const { delay = 0, typ = 'lowpass', ziel = 0 } = o;
  const n = Math.max(1, Math.floor(c.sampleRate * dauer));
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const q = c.createBufferSource();
  q.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = typ;
  const t = c.currentTime + delay;
  f.frequency.setValueAtTime(freq, t);
  if (ziel) f.frequency.exponentialRampToValueAtTime(ziel, t + dauer);
  const g = c.createGain();
  g.gain.value = vol;
  q.connect(f);
  f.connect(g);
  g.connect(c.destination);
  q.start(t);
}
const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
const sfx = {
  nimm: () => ton(540, 0.07, { type: 'triangle', vol: 0.08 }),
  setz: () => {
    const v = 1 + Math.random() * 0.08;
    ton(160 * v, 0.2, { vol: 0.42, slide: 0.4 });
    ton(70, 0.24, { vol: 0.4, slide: 0.55 });
    ton(520 * v, 0.06, { type: 'triangle', vol: 0.12 });
    rauschen(0.05, 0.3, 3500, { typ: 'highpass' });
  },
  nein: () => ton(130, 0.16, { type: 'square', vol: 0.07, slide: 0.7 }),
  loesch: (n, serie) => {
    const basis = Math.min(Math.max(serie - 1, 0) * 1.2, 6) | 0;
    for (let i = 0; i < 3 + Math.min(n, 4); i++) ton(PENTA[Math.min(i + basis, PENTA.length - 1)], 0.26, { type: 'triangle', vol: 0.2, delay: i * 0.055 });
    ton(PENTA[basis] / 2, 0.34, { vol: 0.24 });
    ton(52, 0.45, { vol: 0.5, slide: 0.5 });
    rauschen(0.4, 0.22, 7000, { typ: 'bandpass', ziel: 900 });
    for (let i = 0; i < 4 + n; i++) ton(1500 + Math.random() * 2200, 0.12, { vol: 0.05, delay: 0.1 + i * 0.045 });
  },
  gross: (wucht) => {
    rauschen(0.7, 0.28, 300, { typ: 'lowpass', ziel: 5000 });
    [PENTA[2], PENTA[4], PENTA[6], PENTA[8]].forEach((f, i) => ton(f, 0.7, { type: 'sawtooth', vol: 0.06 + wucht * 0.005, delay: 0.12 + i * 0.03 }));
    ton(41, 0.7, { vol: 0.55, slide: 0.6, delay: 0.12 });
  },
  stern: () => {
    ton(1318, 0.25, { vol: 0.14 });
    ton(1760, 0.32, { vol: 0.11, delay: 0.08 });
  },
  stadt: () => [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, 0.55, { type: 'triangle', vol: 0.17, delay: i * 0.1 })),
  flagge: () => [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => ton(f, 0.6, { type: 'triangle', vol: 0.17, delay: i * 0.08 })),
  rekord: () => [784, 988, 1175, 1568].forEach((f, i) => ton(f, 0.4, { vol: 0.15, delay: i * 0.09 })),
  vorbei: () => [392, 330, 262, 196].forEach((f, i) => ton(f, 0.4, { type: 'sawtooth', vol: 0.07, delay: i * 0.2 })),
  klick: () => ton(660, 0.06, { type: 'triangle', vol: 0.1 }),
  rettung: () => [262, 330, 392, 523, 659].forEach((f, i) => ton(f, 0.4, { type: 'triangle', vol: 0.16, delay: i * 0.07 })),
};
// Kleine Hintergrundmusik: Balkan-Tonleiter (A phrygisch-dominant), wird mit der Serie lebendiger
const M = { timer: null, naechste: 0, schritt: 0, gain: null };
const SKALA = [220, 233.08, 277.18, 293.66, 329.63, 349.23, 392, 440, 466.16, 554.37, 587.33, 659.25];
const PHRASE = [7, 6, 4, 3, 4, 6, 7, 9, 7, 6, 4, 2, 3, 4, 3, 0];
function mNote(freq, t, dauer, vol, typ = 'triangle', slide = 0) {
  const c = A.ctx;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = typ;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dauer);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g);
  g.connect(M.gain);
  o.start(t);
  o.stop(t + dauer + 0.05);
}
function musikPlan() {
  const c = A.ctx;
  if (!c) return;
  const an = save.ton && save.musik && S.bildschirm !== 'pause' && !document.hidden;
  const sechzehntel = 60 / 100 / 4;
  if (M.naechste < c.currentTime - 0.5) M.naechste = c.currentTime + 0.05;
  while (M.naechste < c.currentTime + 0.3) {
    const t = M.naechste;
    const st = M.schritt % 32;
    if (an) {
      const energie = S.bildschirm === 'menue' ? 0.3 : klemme(0.25 + S.serie / 4, 0, 1);
      if (st % 8 === 0) {
        mNote([110, 110, 82.41, 98][(st / 8) | 0], t, 0.5, 0.09, 'sine');
        mNote(55, t, 0.18, 0.1, 'sine', 0.6);
      }
      if (st % 2 === 0) {
        const i = (st / 2) | 0;
        if (!(i % 4 === 3 && Math.random() < 0.3)) {
          const f = SKALA[PHRASE[i] + (energie > 0.7 && i % 8 === 7 ? 1 : 0)] || 440;
          mNote(f, t, 0.28, 0.05, 'triangle');
          mNote(f, t + 0.14, 0.2, 0.018, 'triangle');
        }
      } else if (energie > 0.45 && st % 4 === 3) {
        mNote(6000 + Math.random() * 1500, t, 0.04, 0.012, 'square');
      }
      if (energie > 0.6 && st % 8 === 4) mNote(SKALA[4], t, 0.5, 0.03, 'sawtooth');
    }
    M.naechste += sechzehntel;
    M.schritt++;
  }
}
function musikStart() {
  if (M.timer) return;
  const c = audioCtx();
  if (!c) return;
  M.gain = c.createGain();
  M.gain.gain.value = 0.9;
  M.gain.connect(c.destination);
  M.naechste = c.currentTime + 0.1;
  M.timer = setInterval(musikPlan, 100);
}
const rattern = (ms) => {
  if (save.vibration && navigator.vibrate) {
    try {
      navigator.vibrate(ms);
    } catch {
      /* egal */
    }
  }
};

// ---------------------------------------------------------------- Zeichen-Helfer
const farbCache = new Map();
function schatten(hex, a) {
  const k = hex + a;
  if (farbCache.has(k)) return farbCache.get(k);
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const ziel = a < 0 ? 0 : 255;
  const p = Math.abs(a);
  r = Math.round((ziel - r) * p + r);
  g = Math.round((ziel - g) * p + g);
  b = Math.round((ziel - b) * p + b);
  const s = `rgb(${r},${g},${b})`;
  farbCache.set(k, s);
  return s;
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function stern(c, cx, cy, R, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? R : R * 0.42;
    const w = rot + (i * Math.PI) / 5;
    c.lineTo(cx + Math.cos(w) * rad, cy + Math.sin(w) * rad);
  }
  c.closePath();
}
function text(t, x, y, size, farbe = '#fff', ausricht = 'center', gewicht = 800, c = ctx) {
  c.font = `${gewicht} ${size}px system-ui, -apple-system, "Segoe UI", "Trebuchet MS", sans-serif`;
  c.textAlign = ausricht;
  c.textBaseline = 'middle';
  c.fillStyle = farbe;
  c.fillText(t, x, y);
}
const zahl = (n) => Math.round(n).toLocaleString('de-DE');
const lerp = (a, b, t) => a + (b - a) * t;
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => 1 - Math.pow(1 - klemme(t, 0, 1), 3);
const rnd = (a, b) => a + Math.random() * (b - a);

function kachel(c, x, y, s, farbe, hatStern = false, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  const p = s * 0.04;
  const w = s - p * 2;
  rr(c, x + p, y + p, w, w, s * 0.2);
  c.fillStyle = schatten(farbe, 0.42);
  c.fill();
  const q = s * 0.1;
  const g = c.createLinearGradient(x, y + q, x, y + s - q);
  g.addColorStop(0, schatten(farbe, 0.12));
  g.addColorStop(1, schatten(farbe, -0.28));
  rr(c, x + q, y + q, s - q * 2, s - q * 2, s * 0.14);
  c.fillStyle = g;
  c.fill();
  // Muster: kleine Raute wie auf Trachten
  const cx = x + s / 2;
  const cy = y + s / 2;
  c.beginPath();
  c.moveTo(cx, cy - s * 0.2);
  c.lineTo(cx + s * 0.2, cy);
  c.lineTo(cx, cy + s * 0.2);
  c.lineTo(cx - s * 0.2, cy);
  c.closePath();
  c.strokeStyle = 'rgba(255,255,255,0.32)';
  c.lineWidth = Math.max(1, s * 0.04);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.14)';
  c.fill();
  // Glanz
  c.beginPath();
  c.ellipse(x + s * 0.34, y + s * 0.24, s * 0.2, s * 0.07, -0.4, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.fill();
  if (hatStern) {
    c.shadowColor = 'rgba(255,255,255,0.9)';
    c.shadowBlur = s * 0.35;
    stern(c, cx, cy + s * 0.02, s * 0.3);
    c.fillStyle = '#fff';
    c.fill();
    c.shadowBlur = 0;
    stern(c, cx, cy + s * 0.02, s * 0.3);
    c.strokeStyle = GOLD;
    c.lineWidth = Math.max(1, s * 0.04);
    c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- Zustand
const S = {
  bildschirm: 'menue', // menue | spiel | pause | vorbei | geschafft
  modus: 'endlos', // endlos | level
  level: 1,
  ziel: null,
  fortLinien: 0,
  fortSterne: 0,
  trayN: 0,
  dschwer: 0,
  geschafftWarte: 0,
  gitter: [],
  tablett: [null, null, null],
  punkte: 0,
  punkteAnzeige: 0,
  serie: 0,
  seitKlar: 0,
  sterne: 0,
  rettung: 1,
  rettungGenutzt: false,
  stadt: 0,
  neuerRekord: false,
  zuege: 0,
  linienLauf: 0,
  bestVorher: 0,
  zeit: 0,
  ziehen: null,
  teilchen: [],
  texte: [],
  banner: [],
  geister: [],
  blitze: [],
  wackeln: 0,
  blitz: 0,
  vorbeiT: 0,
  vorbeiWarte: 0,
  stadtBlend: 1,
  stadtAlt: 0,
  gedrueckt: null,
  schaltflaechen: [],
  menueT: 0,
  etappe: 0,
  stopp: 0,
  slow: 0,
  zoom: 0,
  stoss: 0,
  ringe: [],
  punktePop: 0,
  glut: 0,
  blitzFarbe: '255,255,255',
};

function leeresGitter() {
  return Array.from({ length: N }, () => Array(N).fill(null));
}

// ---------------------------------------------------------------- Level (jedes Level entsteht aus seiner Nummer)
function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function levelDef(n) {
  const R = mulberry(n * 2654435 + 11);
  let d = 1 - Math.exp(-n / 70);
  if (n % 10 === 0) d = Math.min(1, d + 0.15); // jedes 10. Level ist ein "Boss-Level"
  const art = n <= 2 ? 'linien' : ['linien', 'punkte', 'sterne'][(n - 1) % 3];
  let ziel;
  if (art === 'linien') ziel = Math.round(3 + 11 * d + R() * 2);
  else if (art === 'punkte') ziel = Math.round(((400 + 4600 * d + R() * 300) * PF) / 500) * 500;
  else ziel = Math.round(2 + 5 * d + R() * 1.5);
  let fuell = n <= 2 ? 0 : Math.round(2 + 22 * d);
  if (n <= 5) fuell = Math.min(fuell, 4);
  return { n, art, ziel, fuell, d, boss: n % 10 === 0, stadt: Math.floor((n - 1) / 5) % CITIES.length };
}
function zielText() {
  const z = S.ziel;
  if (!z) return '';
  if (z.art === 'linien') return `Ziel: ${z.ziel} Linien`;
  if (z.art === 'sterne') return `Ziel: ${z.ziel} Sterne`;
  return `Ziel: ${zahl(z.ziel)} Punkte`;
}
function zielWert() {
  const z = S.ziel;
  return z.art === 'linien' ? S.fortLinien : z.art === 'sterne' ? S.fortSterne : S.punkte;
}
function zielErreicht() {
  return S.modus === 'level' && !!S.ziel && zielWert() >= S.ziel.ziel;
}

// ---------------------------------------------------------------- Regeln
const belegt = () => {
  const o = new Uint8Array(N * N);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (S.gitter[r][c]) o[r * N + c] = 1;
  return o;
};
const passt = (o, f, r, c) => {
  if (r < 0 || c < 0 || r + f.h > N || c + f.w > N) return false;
  for (const [zr, zc] of f.zellen) if (o[(r + zr) * N + c + zc]) return false;
  return true;
};
function vollLinien(o) {
  const zeilen = [];
  const spalten = [];
  for (let i = 0; i < N; i++) {
    let z = true;
    let s = true;
    for (let j = 0; j < N; j++) {
      if (!o[i * N + j]) z = false;
      if (!o[j * N + i]) s = false;
    }
    if (z) zeilen.push(i);
    if (s) spalten.push(i);
  }
  return { zeilen, spalten };
}
function setzeUndLoesche(o, f, r, c) {
  const n = o.slice();
  for (const [zr, zc] of f.zellen) n[(r + zr) * N + c + zc] = 1;
  const { zeilen, spalten } = vollLinien(n);
  for (const z of zeilen) for (let j = 0; j < N; j++) n[z * N + j] = 0;
  for (const s of spalten) for (let j = 0; j < N; j++) n[j * N + s] = 0;
  return n;
}
function loesbar(o, formen) {
  let budget = 5000;
  const rek = (occ, rest) => {
    if (!rest.length) return true;
    if (budget-- <= 0) return true;
    for (let i = 0; i < rest.length; i++) {
      const f = rest[i];
      for (let r = 0; r <= N - f.h; r++) {
        for (let c = 0; c <= N - f.w; c++) {
          if (!passt(occ, f, r, c)) continue;
          if (rek(setzeUndLoesche(occ, f, r, c), rest.filter((_, j) => j !== i))) return true;
        }
      }
    }
    return false;
  };
  return rek(o, formen);
}
function passtIrgendwo(o, f) {
  for (let r = 0; r <= N - f.h; r++) for (let c = 0; c <= N - f.w; c++) if (passt(o, f, r, c)) return true;
  return false;
}

function waehleForm(fuell, gnade, R) {
  const f = klemme((fuell - 0.35) / 0.65, 0, 1);
  const ws = FORMEN.map((fo) => {
    const n = fo.zellen.length;
    let w = GEWICHT(fo);
    if (n <= 3) w *= 1 + gnade * f * 3;
    if (n >= 6) w *= Math.max(0.15, 1 - gnade * f * 0.8);
    return w;
  });
  let summe = ws.reduce((a, b) => a + b, 0);
  let x = R() * summe;
  for (let i = 0; i < ws.length; i++) {
    x -= ws[i];
    if (x <= 0) return FORMEN[i];
  }
  return FORMEN[0];
}
function sterneImSpiel() {
  let n = 0;
  for (const z of S.gitter) for (const k of z) if (k && k.stern) n++;
  for (const p of S.tablett) if (p && p.stern >= 0) n++;
  return n;
}
function neuesTablett() {
  const o = belegt();
  const fuell = o.reduce((a, b) => a + b, 0) / (N * N);
  const R = S.modus === 'level' ? mulberry(S.level * 7919 + S.trayN++ * 104729) : Math.random;
  const gnade = tun('gnade', 0.5) * (S.modus === 'level' ? 1 - 0.4 * S.dschwer : 1);
  const sc = S.modus === 'level' && S.ziel && S.ziel.art === 'sterne' ? 0.55 : tun('sternchance', 0.24);
  let beste = null;
  for (let versuch = 0; versuch < 60; versuch++) {
    const wahl = [0, 1, 2].map(() => waehleForm(fuell, gnade + (versuch > 40 ? 1 : 0), R));
    if (!beste) beste = wahl;
    if (loesbar(o, wahl)) {
      beste = wahl;
      break;
    }
  }
  const farben = [...COLORS].sort(() => R() - 0.5);
  S.tablett = beste.map((form, i) => ({ form, farbe: farben[i], stern: -1, t: S.zeit + i * 0.08 }));
  for (const p of S.tablett) {
    if (p.form.zellen.length >= 2 && sterneImSpiel() < 2 && R() < sc) p.stern = (R() * p.form.zellen.length) | 0;
  }
}
function vorfuellen(def) {
  const R = mulberry(def.n * 40503 + 7);
  let n = 0;
  let guard = 0;
  const o = belegt();
  while (n < def.fuell && guard++ < 300) {
    const f = FORMEN[(R() * FORMEN.length) | 0];
    if (f.zellen.length > 4) continue;
    const r = (R() * (N - f.h + 1)) | 0;
    const c = (R() * (N - f.w + 1)) | 0;
    if (!passt(o, f, r, c)) continue;
    const o2 = o.slice();
    for (const [zr, zc] of f.zellen) o2[(r + zr) * N + c + zc] = 1;
    const v = vollLinien(o2);
    if (v.zeilen.length || v.spalten.length) continue;
    const farbe = COLORS[(R() * COLORS.length) | 0];
    for (const [zr, zc] of f.zellen) {
      o[(r + zr) * N + c + zc] = 1;
      S.gitter[r + zr][c + zc] = { farbe, stern: false, t: -9 };
    }
    n += f.zellen.length;
  }
  if (def.art === 'sterne') {
    const belegte = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (S.gitter[r][c]) belegte.push([r, c]);
    for (let i = 0; i < Math.min(2, belegte.length); i++) {
      const [r, c] = belegte[(R() * belegte.length) | 0];
      S.gitter[r][c].stern = true;
    }
  }
}
function neuesSpiel(modus = 'endlos', level = 1) {
  S.modus = modus;
  S.level = level;
  S.ziel = modus === 'level' ? levelDef(level) : null;
  S.dschwer = S.ziel ? S.ziel.d : 0;
  S.fortLinien = 0;
  S.fortSterne = 0;
  S.trayN = 0;
  S.geschafftWarte = 0;
  S.gitter = leeresGitter();
  S.punkte = 0;
  S.punkteAnzeige = 0;
  S.serie = 0;
  S.seitKlar = 0;
  S.sterne = 0;
  S.rettung = 1;
  S.rettungGenutzt = false;
  S.stadt = S.ziel ? S.ziel.stadt : 0;
  S.etappe = 0;
  S.stadtAlt = S.stadt;
  S.stadtBlend = 1;
  S.neuerRekord = false;
  S.zuege = 0;
  S.linienLauf = 0;
  S.bestVorher = save.best;
  S.vorbeiWarte = 0;
  S.teilchen.length = 0;
  S.texte.length = 0;
  S.banner.length = 0;
  S.geister.length = 0;
  S.blitze.length = 0;
  S.ziehen = null;
  if (S.ziel) vorfuellen(S.ziel);
  neuesTablett();
  S.bildschirm = 'spiel';
  save.lauf = null;
  if (S.ziel) {
    save.maxStadt = Math.max(save.maxStadt, Math.min(CITIES.length - 1, Math.floor((level - 1) / 5)));
    banner(S.ziel.boss ? `Level ${level} · Boss!` : `Level ${level}`, zielText(), GOLD, 2.6);
    if ((level - 1) % 5 === 0) banner(CITIES[S.stadt].gruss, CITIES[S.stadt].de, GOLD, 2.6);
  }
  speichern();
}
function laufSichern() {
  if (S.bildschirm === 'vorbei' || S.bildschirm === 'geschafft') return;
  save.lauf = {
    gitter: S.gitter.map((z) => z.map((k) => (k ? { c: k.farbe, s: k.stern ? 1 : 0 } : null))),
    tablett: S.tablett.map((p) => (p ? { f: FORMEN.indexOf(p.form), c: p.farbe, s: p.stern } : null)),
    punkte: S.punkte, serie: S.serie, seitKlar: S.seitKlar, sterne: S.sterne, rettung: S.rettung, rg: S.rettungGenutzt,
    stadt: S.stadt, zuege: S.zuege, linien: S.linienLauf, bv: S.bestVorher, nr: S.neuerRekord,
    modus: S.modus, level: S.level, fl: S.fortLinien, fs: S.fortSterne, tn: S.trayN,
  };
  speichern();
}
function laufLaden() {
  const l = save.lauf;
  if (!l) return false;
  try {
    S.gitter = l.gitter.map((z) => z.map((k) => (k ? { farbe: k.c, stern: !!k.s, t: -9 } : null)));
    S.tablett = l.tablett.map((p) => (p && FORMEN[p.f] ? { form: FORMEN[p.f], farbe: p.c, stern: p.s, t: S.zeit } : null));
    Object.assign(S, { punkte: l.punkte, serie: l.serie, seitKlar: l.seitKlar, sterne: l.sterne, rettung: l.rettung, rettungGenutzt: l.rg, stadt: l.stadt, zuege: l.zuege, linienLauf: l.linien, bestVorher: l.bv, neuerRekord: l.nr });
    S.modus = l.modus || 'endlos';
    S.level = l.level || 1;
    S.ziel = S.modus === 'level' ? levelDef(S.level) : null;
    S.dschwer = S.ziel ? S.ziel.d : 0;
    S.etappe = S.modus === 'endlos' ? etappeVon(S.punkte) : 0;
    S.fortLinien = l.fl || 0;
    S.fortSterne = l.fs || 0;
    S.trayN = l.tn || 0;
    S.geschafftWarte = 0;
    S.vorbeiWarte = 0;
    S.punkteAnzeige = S.punkte;
    S.stadtAlt = S.stadt;
    S.stadtBlend = 1;
    S.ziehen = null;
    S.teilchen.length = 0;
    S.texte.length = 0;
    S.banner.length = 0;
    S.geister.length = 0;
    S.blitze.length = 0;
    if (S.tablett.every((p) => !p)) neuesTablett();
    S.bildschirm = 'spiel';
    return true;
  } catch {
    save.lauf = null;
    return false;
  }
}

// ---------------------------------------------------------------- Platzieren & Löschen
function gitterPos(r, c) {
  return { x: GX + c * CELL, y: GY + r * CELL };
}
function funken(x, y, farbe, n, st = 1) {
  n = Math.round(n * tun('wumms', 1));
  for (let i = 0; i < n; i++) {
    const w = rnd(0, Math.PI * 2);
    const v = rnd(100, 420) * st;
    const r = Math.random();
    const b = { x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 100, rot: rnd(0, 6), vrot: rnd(-8, 8) };
    if (r < 0.5) S.teilchen.push({ ...b, typ: 'funke', g: 500, leben: rnd(0.35, 0.8), max: 0.8, groesse: rnd(3, 7) * Math.min(st, 1.6), farbe: Math.random() < 0.4 ? '#fff2b0' : farbe });
    else if (r < 0.82) S.teilchen.push({ ...b, g: 700, leben: rnd(0.5, 1.1), max: 1.1, groesse: rnd(4, 11) * Math.min(st, 1.5), farbe });
    else S.teilchen.push({ ...b, typ: 'stern', g: 400, leben: rnd(0.5, 1), max: 1, groesse: rnd(5, 10), farbe: '#ffe08a' });
  }
}
function ring(x, y, farbe = '#ffffff', max = 160, dauer = 0.5, verz = 0) {
  S.ringe.push({ x, y, farbe, max, dauer, t: -verz });
}
function fontaene(n) {
  const farben = [BLAU, '#ffffff', GOLD, '#4f7dff', '#f5d77a', '#ef4b4b'];
  for (let i = 0; i < n; i++) {
    const links = i % 2 === 0;
    S.teilchen.push({
      x: links ? -10 : W + 10, y: H * 0.78, vx: (links ? 1 : -1) * rnd(120, 420), vy: rnd(-900, -450), g: 900, leben: rnd(1.6, 2.6), max: 2.6,
      groesse: rnd(7, 13), farbe: farben[(Math.random() * farben.length) | 0], rot: rnd(0, 6), vrot: rnd(-9, 9), flach: true,
    });
  }
}
function konfetti(n) {
  const farben = [BLAU, '#ffffff', GOLD, '#4f7dff', '#f5d77a'];
  for (let i = 0; i < n; i++) {
    S.teilchen.push({
      x: rnd(0, W), y: rnd(-60, GY + 40), vx: rnd(-60, 60), vy: rnd(40, 220), g: 140, leben: rnd(1.8, 3.2), max: 3.2,
      groesse: rnd(6, 12), farbe: farben[(Math.random() * farben.length) | 0], rot: rnd(0, 6), vrot: rnd(-6, 6), flach: true,
    });
  }
}
function floatText(t, x, y, farbe = '#fff', groesse = 26, leben = 1.1) {
  S.texte.push({ t, x: klemme(x, 115, W - 115), y, farbe, groesse, leben, max: leben });
}
function banner(titel, unter, farbe = GOLD, dauer = 2.4) {
  S.banner.push({ titel, unter, farbe, t: 0, dauer });
}
function wackeln(st) {
  S.wackeln = Math.max(S.wackeln, st * tun('wackeln', 1));
}

const LOB = [
  ['', ''],
  ['Mirë!', 'Gut!'],
  ['Shumë mirë!', 'Sehr gut!'],
  ['Bravo!', 'Bravo!'],
  ['Fantastik!', 'Fantastisch!'],
  ['Legjendë!', 'Legende!'],
];

// Endlos-Reise ohne Ende: nach Brezovica geht es in einer neuen Runde wieder bei Prishtina los, jede Etappe wird länger
function etappeAb(i) {
  return i <= 0 ? 0 : Math.round((900 * PF * Math.pow(i, 1.7)) / 100) * 100;
}
function etappeVon(p) {
  let i = 0;
  while (p >= etappeAb(i + 1)) i++;
  return i;
}
function stadtVon(p) {
  let s = 0;
  CITIES.forEach((c, i) => p >= c.ab && (s = i));
  return s;
}
function punkteDazu(n, x, y) {
  if (!n) return;
  S.punkte += n;
  S.punktePop = 1;
  if (S.modus !== 'endlos') return;
  if (!S.neuerRekord && S.bestVorher > 0 && S.punkte > S.bestVorher) {
    S.neuerRekord = true;
    banner('Neuer Rekord!', `Mehr als ${zahl(S.bestVorher)} Punkte`, '#ffd34d', 2.2);
    sfx.rekord();
    konfetti(60);
  }
  const neu = etappeVon(S.punkte);
  if (neu > S.etappe) {
    S.etappe = neu;
    const si = neu % CITIES.length;
    S.stadtAlt = S.stadt;
    S.stadt = si;
    S.stadtBlend = 0;
    save.maxStadt = Math.max(save.maxStadt, Math.min(CITIES.length - 1, neu));
    speichern();
    const runde = Math.floor(neu / CITIES.length) + 1;
    banner(CITIES[si].gruss, runde > 1 ? `Runde ${runde} · ${CITIES[si].name}` : CITIES[si].de, GOLD, 3.2);
    sfx.stadt();
    konfetti(90);
    fontaene(70);
    ring(W / 2, GY + (N * CELL) / 2, GOLD, 300, 0.8);
    S.zoom = Math.max(S.zoom, 0.05);
    wackeln(8);
    rattern([30, 40, 30, 40, 60]);
  }
}

function lege(slot, r, c) {
  const p = S.tablett[slot];
  p.form.zellen.forEach(([zr, zc], i) => {
    S.gitter[r + zr][c + zc] = { farbe: p.farbe, stern: i === p.stern, t: S.zeit };
  });
  S.tablett[slot] = null;
  S.zuege++;
  save.tippGesehen = true;
  const mitteX = GX + (c + p.form.w / 2) * CELL;
  const mitteY = GY + (r + p.form.h / 2) * CELL;
  sfx.setz();
  rattern(12);
  S.stoss = 1;
  wackeln(1.6);
  ring(mitteX, mitteY, p.farbe, 70 + p.form.zellen.length * 6, 0.35);
  p.form.zellen.forEach(([zr, zc]) => {
    const q = gitterPos(r + zr, c + zc);
    funken(q.x + CELL / 2, q.y + CELL / 2, p.farbe, 3, 0.45);
  });
  let gewinn = p.form.zellen.length;

  // Volle Linien finden
  const ob = belegt();
  const { zeilen, spalten } = vollLinien(ob);
  const n = zeilen.length + spalten.length;
  if (n > 0) {
    S.serie++;
    S.seitKlar = 0;
    save.linien += n;
    S.linienLauf += n;
    S.fortLinien += n;
    const mult = Math.min(1 + (S.serie - 1) * 0.5, 4);
    const basis = [0, 100, 260, 480, 760, 1100, 1500][Math.min(n, 6)];
    const zellenSet = new Set();
    zeilen.forEach((z) => { for (let j = 0; j < N; j++) zellenSet.add(z * N + j); });
    spalten.forEach((s) => { for (let j = 0; j < N; j++) zellenSet.add(j * N + s); });
    let sterneGeholt = 0;
    zellenSet.forEach((id) => {
      const rr_ = (id / N) | 0;
      const cc = id % N;
      const k = S.gitter[rr_][cc];
      if (!k) return;
      const q = gitterPos(rr_, cc);
      const dist = Math.hypot(q.x + CELL / 2 - mitteX, q.y + CELL / 2 - mitteY) / CELL;
      S.geister.push({ x: q.x, y: q.y, farbe: k.farbe, stern: k.stern, t: 0, verz: Math.min(dist * 0.045, 0.4), b: false, n });
      if (k.stern) sterneGeholt++;
      S.gitter[rr_][cc] = null;
    });
    zeilen.forEach((z) => S.blitze.push({ art: 'z', i: z, t: 0 }));
    spalten.forEach((s) => S.blitze.push({ art: 's', i: s, t: 0 }));
    gewinn += Math.round(basis * mult);
    sfx.loesch(n, S.serie);
    // Wucht: wie stark soll es knallen?
    const wucht = n + (S.serie - 1) * 0.6;
    const wm = tun('wumms', 1);
    wackeln(3 + wucht * 3);
    rattern(n > 1 ? [20, 30, 40] : 25);
    if (wucht >= 1.5) S.stopp = Math.max(S.stopp, 0.04 * wm * Math.min(wucht, 4));
    S.zoom = Math.max(S.zoom, Math.min(0.1, 0.015 * wucht) * wm);
    ring(mitteX, mitteY, '#ffffff', 130 + wucht * 40, 0.55);
    if (wucht >= 2.5) ring(mitteX, mitteY, GOLD, 200 + wucht * 50, 0.7, 0.08);
    if (n >= 2) S.blitz = Math.min(0.55, 0.15 + n * 0.08);
    S.blitzFarbe = wucht >= 3.5 ? '255,226,140' : '255,255,255';
    if (wucht >= 3) {
      sfx.gross(wucht);
      fontaene(Math.min(80, 20 + wucht * 12));
      konfetti(30);
    }
    if (wucht >= 4 || n >= 4) {
      S.slow = 0.55;
      S.stopp = Math.max(S.stopp, 0.09 * wm);
    }
    const lob = LOB[Math.min(n + (S.serie >= 3 ? 1 : 0), 5)];
    if (lob[0]) {
      banner(lob[0], lob[1] + (mult > 1 ? `  ·  Serie ×${S.serie}` : ''), n >= 3 ? '#ffd34d' : '#ffffff', n >= 3 || S.serie >= 3 ? 1.7 : 1.2);
    }
    if (sterneGeholt) {
      gewinn += sterneGeholt * 50;
      sfx.stern();
      S.sterne += sterneGeholt;
      S.fortSterne += sterneGeholt;
      for (let i = 0; i < sterneGeholt; i++) S.texte.push({ t: '★', x: mitteX, y: mitteY, farbe: '#fff', groesse: 34, leben: 1, max: 1, flug: { x: W / 2 + (S.sterne - 3.5) * 30, y: 170 } });
    }
    // Perfekter Treffer: alles leer
    if (belegt().every((v) => !v)) {
      gewinn += 600;
      banner('Gjithçka!', `Alles leer – +${zahl(600 * PF)}`, '#ffd34d', 2.4);
      konfetti(80);
      sfx.flagge();
      wackeln(10);
    }
  } else {
    S.seitKlar++;
    if (S.seitKlar >= 3 && S.serie > 0) {
      S.serie = 0;
      floatText('Serie vorbei', W / 2, GY + N * CELL + 28, '#c5d3ff', 26, 1.2);
    }
  }
  if (S.sterne >= 6) {
    S.sterne -= 6;
    gewinn += 1000;
    S.rettung = Math.min(3, S.rettung + 1);
    banner('Flamuri!', `6 Sterne – +${zahl(1000 * PF)} und eine Rettung`, '#ffd34d', 3);
    konfetti(160);
    fontaene(90);
    ring(W / 2, 180, '#ffffff', 280, 0.8);
    S.zoom = Math.max(S.zoom, 0.06);
    S.stopp = Math.max(S.stopp, 0.1);
    sfx.flagge();
    wackeln(12);
    rattern([40, 40, 40, 40, 80]);
  }
  gewinn *= PF;
  punkteDazu(gewinn, mitteX, mitteY);
  floatText(`+${zahl(gewinn)}`, mitteX, mitteY - 10, n > 0 ? '#ffd34d' : '#ffffff', n > 0 ? 44 : 32);
  if (S.serie > 1) {
    floatText(`Serie ×${S.serie}`, mitteX, mitteY + 34, '#8fd0ff', 28, 1.2);
  }

  if (S.tablett.every((t) => !t)) neuesTablett();
  if (zielErreicht()) {
    S.geschafftWarte = 1.2;
    S.ziehen = null;
  } else prüfeEnde();
  laufSichern();
}
function prüfeEnde() {
  const o = belegt();
  const rest = S.tablett.filter(Boolean);
  if (rest.some((p) => passtIrgendwo(o, p.form))) return;
  S.vorbeiWarte = 0.9;
}
function levelGeschafft() {
  S.bildschirm = 'geschafft';
  S.vorbeiT = 0;
  save.level = Math.max(save.level, S.level + 1);
  save.bestLevel = Math.max(save.bestLevel, S.level);
  save.spiele++;
  save.lauf = null;
  speichern();
  sfx.stadt();
  konfetti(150);
  wackeln(6);
  rattern([30, 40, 30, 40, 60]);
}
function ende() {
  S.bildschirm = 'vorbei';
  S.vorbeiT = 0;
  sfx.vorbei();
  rattern([60, 60, 120]);
  save.spiele++;
  if (S.modus === 'endlos' && S.punkte > save.best) save.best = S.punkte;
  save.lauf = null;
  speichern();
  try {
    StudioKit.meldeEreignis('tod', { x: 0, y: 0, z: 0 });
  } catch {
    /* egal */
  }
}
function rettungNutzen() {
  if (S.rettung <= 0) return;
  S.rettung--;
  S.rettungGenutzt = true;
  // Die 3 vollsten Zeilen räumen
  const zeilen = [...Array(N).keys()].map((r) => ({ r, n: S.gitter[r].filter(Boolean).length })).sort((a, b) => b.n - a.n).slice(0, 3);
  for (const { r } of zeilen) {
    for (let c = 0; c < N; c++) {
      const k = S.gitter[r][c];
      if (!k) continue;
      const q = gitterPos(r, c);
      S.geister.push({ x: q.x, y: q.y, farbe: k.farbe, stern: k.stern, t: 0, verz: c * 0.03 });
      funken(q.x + CELL / 2, q.y + CELL / 2, k.farbe, 5, 1.2);
      S.gitter[r][c] = null;
    }
    S.blitze.push({ art: 'z', i: r, t: 0 });
  }
  neuesTablett();
  S.bildschirm = 'spiel';
  S.vorbeiWarte = 0;
  sfx.rettung();
  wackeln(8);
  banner('Rettung!', 'Weiter geht’s', '#8fffc0', 1.6);
  laufSichern();
}

// ---------------------------------------------------------------- Hintergründe
const bgCache = new Map();
function seedRnd(seed) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
function hintergrund(idx) {
  if (bgCache.has(idx)) return bgCache.get(idx);
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * scale * dpr);
  cv.height = Math.round(H * scale * dpr);
  const c = cv.getContext('2d');
  c.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  const st = CITIES[idx];
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, st.himmel[0]);
  g.addColorStop(1, st.himmel[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const zu = seedRnd(idx + 3);
  // Sterne am Himmel
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) {
    c.globalAlpha = 0.15 + zu() * 0.45;
    c.fillRect(zu() * W, zu() * H * 0.45, 1.5, 1.5);
  }
  c.globalAlpha = 1;
  // Mond / Sonne
  const mx = 60 + zu() * 330;
  const rg = c.createRadialGradient(mx, 118, 4, mx, 118, 60);
  rg.addColorStop(0, 'rgba(255,240,200,0.55)');
  rg.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = rg;
  c.fillRect(mx - 70, 48, 140, 140);
  // Muster-Band (Rauten)
  c.save();
  c.globalAlpha = 0.05;
  c.strokeStyle = '#fff';
  c.lineWidth = 1.5;
  for (let y = -20; y < H + 40; y += 56) {
    for (let x = ((y / 56) % 2 ? 0 : 28) - 28; x < W + 56; x += 56) {
      c.beginPath();
      c.moveTo(x, y - 16);
      c.lineTo(x + 16, y);
      c.lineTo(x, y + 16);
      c.lineTo(x - 16, y);
      c.closePath();
      c.stroke();
    }
  }
  c.restore();
  silhouette(c, st.art, idx, zu);
  // Dunkle Fläche hinter dem Tablett
  const vg = c.createLinearGradient(0, H * 0.55, 0, H);
  vg.addColorStop(0, 'rgba(5,10,35,0)');
  vg.addColorStop(1, 'rgba(5,10,35,0.55)');
  c.fillStyle = vg;
  c.fillRect(0, H * 0.55, W, H * 0.45);
  bgCache.set(idx, cv);
  return cv;
}
function silhouette(c, art, idx, zu) {
  const y0 = H;
  const nah = 'rgba(6,12,40,0.72)';
  const fern = 'rgba(255,255,255,0.09)';
  const hell = 'rgba(255,214,120,0.85)';
  const bergReihe = (basis, hoehe, farbe, rauh) => {
    c.beginPath();
    c.moveTo(0, y0);
    for (let x = 0; x <= W + 20; x += 18) c.lineTo(x, basis - hoehe * (0.5 + 0.5 * Math.sin(x * 0.012 * rauh + idx)) - zu() * hoehe * 0.35);
    c.lineTo(W + 20, y0);
    c.closePath();
    c.fillStyle = farbe;
    c.fill();
  };
  if (art === 'skyline') {
    bergReihe(y0 - 90, 60, fern, 0.7);
    let x = -6;
    while (x < W) {
      const w = 26 + zu() * 30;
      const h = 50 + zu() * 110;
      c.fillStyle = nah;
      c.fillRect(x, y0 - h, w, h);
      c.fillStyle = hell;
      for (let wy = y0 - h + 8; wy < y0 - 12; wy += 14) for (let wx = x + 5; wx < x + w - 6; wx += 10) if (zu() > 0.62) c.fillRect(wx, wy, 4, 5);
      x += w + 2 + zu() * 4;
    }
    // Kathedrale Mutter Teresa: hoher Turm mit Spitze
    c.fillStyle = 'rgba(6,12,40,0.9)';
    c.fillRect(W * 0.62, y0 - 230, 24, 230);
    c.beginPath();
    c.moveTo(W * 0.62 - 3, y0 - 230);
    c.lineTo(W * 0.62 + 12, y0 - 290);
    c.lineTo(W * 0.62 + 27, y0 - 230);
    c.fill();
    c.fillStyle = hell;
    c.fillRect(W * 0.62 + 10, y0 - 210, 4, 10);
  } else if (art === 'bruecke') {
    bergReihe(y0 - 150, 90, fern, 0.9);
    // Burg auf dem Hügel
    c.fillStyle = 'rgba(6,12,40,0.6)';
    c.fillRect(W * 0.1, y0 - 250, 90, 40);
    for (let i = 0; i < 6; i++) c.fillRect(W * 0.1 + i * 16, y0 - 258, 9, 8);
    // Minarett
    c.fillStyle = 'rgba(6,12,40,0.85)';
    c.fillRect(W * 0.78, y0 - 210, 9, 140);
    c.beginPath();
    c.moveTo(W * 0.78 - 2, y0 - 210);
    c.lineTo(W * 0.78 + 4.5, y0 - 250);
    c.lineTo(W * 0.78 + 11, y0 - 210);
    c.fill();
    // Steinbrücke mit Bögen
    c.fillStyle = nah;
    c.fillRect(0, y0 - 110, W, 18);
    for (let i = 0; i < 5; i++) {
      const bx = 20 + i * 90;
      c.beginPath();
      c.moveTo(bx, y0 - 92);
      c.lineTo(bx, y0 - 60);
      c.quadraticCurveTo(bx + 45, y0 - 150, bx + 90, y0 - 60);
      c.lineTo(bx + 90, y0 - 92);
      c.closePath();
      c.fill();
    }
    c.fillRect(0, y0 - 60, W, 60);
  } else if (art === 'berge') {
    bergReihe(y0 - 220, 190, 'rgba(255,255,255,0.1)', 0.6);
    bergReihe(y0 - 120, 140, 'rgba(10,30,60,0.55)', 0.9);
    // Schneekappen
    c.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 6; i++) {
      const bx = 30 + i * 75 + zu() * 20;
      const by = y0 - 330 + zu() * 70;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + 18, by + 30);
      c.lineTo(bx - 18, by + 30);
      c.fill();
    }
    bergReihe(y0 - 50, 70, nah, 1.4);
    // Tannen
    c.fillStyle = 'rgba(4,18,30,0.8)';
    for (let i = 0; i < 18; i++) {
      const tx = zu() * W;
      const th = 22 + zu() * 22;
      c.beginPath();
      c.moveTo(tx, y0 - 30 - th);
      c.lineTo(tx + 10, y0 - 30);
      c.lineTo(tx - 10, y0 - 30);
      c.fill();
    }
  } else if (art === 'turm') {
    bergReihe(y0 - 100, 50, fern, 0.8);
    // Uhrturm
    const tx = W * 0.3;
    c.fillStyle = 'rgba(30,6,40,0.85)';
    c.fillRect(tx, y0 - 250, 38, 250);
    c.beginPath();
    c.moveTo(tx - 4, y0 - 250);
    c.lineTo(tx + 19, y0 - 300);
    c.lineTo(tx + 42, y0 - 250);
    c.fill();
    c.fillStyle = 'rgba(255,225,160,0.9)';
    c.beginPath();
    c.arc(tx + 19, y0 - 215, 9, 0, 6.3);
    c.fill();
    c.strokeStyle = 'rgba(30,6,40,0.9)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(tx + 19, y0 - 215);
    c.lineTo(tx + 19, y0 - 222);
    c.moveTo(tx + 19, y0 - 215);
    c.lineTo(tx + 25, y0 - 212);
    c.stroke();
    // Basar-Dächer
    for (let i = 0; i < 9; i++) {
      const hx = i * 54 - 10;
      const hh = 36 + zu() * 30;
      c.fillStyle = nah;
      c.fillRect(hx, y0 - hh - 40, 48, hh + 40);
      c.fillStyle = 'rgba(120,30,40,0.75)';
      c.beginPath();
      c.moveTo(hx - 4, y0 - hh - 40);
      c.lineTo(hx + 24, y0 - hh - 66);
      c.lineTo(hx + 52, y0 - hh - 40);
      c.fill();
    }
  } else if (art === 'stahl') {
    bergReihe(y0 - 140, 90, fern, 0.8);
    bergReihe(y0 - 60, 60, nah, 1.2);
    // Stahlbrücke über den Fluss
    c.strokeStyle = 'rgba(6,12,40,0.85)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, y0 - 118);
    c.lineTo(W, y0 - 118);
    c.moveTo(20, y0 - 168);
    c.lineTo(W - 20, y0 - 168);
    c.stroke();
    c.lineWidth = 2;
    for (let x = 20; x < W - 20; x += 36) {
      c.beginPath();
      c.moveTo(x, y0 - 118);
      c.lineTo(x + 18, y0 - 168);
      c.lineTo(x + 36, y0 - 118);
      c.stroke();
    }
    c.fillStyle = nah;
    c.fillRect(0, y0 - 114, W, 114);
    c.fillStyle = 'rgba(120,200,255,0.25)';
    c.fillRect(0, y0 - 60, W, 6);
  } else if (art === 'huegel') {
    bergReihe(y0 - 140, 70, fern, 0.8);
    bergReihe(y0 - 70, 60, 'rgba(8,40,30,0.55)', 1.1);
    bergReihe(y0 - 20, 40, nah, 1.7);
    c.strokeStyle = 'rgba(255,255,255,0.07)';
    c.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      c.beginPath();
      c.moveTo(0, y0 - 40 - i * 7);
      c.quadraticCurveTo(W / 2, y0 - 70 - i * 7 + (i % 2) * 8, W, y0 - 36 - i * 7);
      c.stroke();
    }
    c.fillStyle = 'rgba(6,12,40,0.85)';
    for (let i = 0; i < 5; i++) {
      const hx = 40 + zu() * 370;
      c.fillRect(hx, y0 - 74, 20, 16);
      c.beginPath();
      c.moveTo(hx - 3, y0 - 74);
      c.lineTo(hx + 10, y0 - 88);
      c.lineTo(hx + 23, y0 - 74);
      c.fill();
    }
  } else if (art === 'see') {
    bergReihe(y0 - 190, 110, fern, 0.7);
    bergReihe(y0 - 120, 80, 'rgba(8,30,50,0.55)', 1.1);
    c.fillStyle = 'rgba(110,180,255,0.2)';
    c.fillRect(0, y0 - 100, W, 100);
    c.strokeStyle = 'rgba(255,255,255,0.16)';
    c.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const lx = zu() * W;
      const ly = y0 - 92 + zu() * 88;
      c.beginPath();
      c.moveTo(lx, ly);
      c.lineTo(lx + 20 + zu() * 40, ly);
      c.stroke();
    }
    bergReihe(y0 - 20, 30, nah, 1.6);
  } else if (art === 'lift') {
    bergReihe(y0 - 240, 200, 'rgba(255,255,255,0.12)', 0.6);
    bergReihe(y0 - 110, 140, 'rgba(10,12,60,0.5)', 0.9);
    c.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 6; i++) {
      const bx = 40 + i * 72 + zu() * 20;
      const by = y0 - 360 + zu() * 80;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + 20, by + 34);
      c.lineTo(bx - 20, by + 34);
      c.fill();
    }
    bergReihe(y0 - 40, 60, nah, 1.5);
    // Skilift-Seil
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, y0 - 80);
    c.lineTo(W, y0 - 330);
    c.stroke();
    c.fillStyle = 'rgba(255,200,90,0.9)';
    for (let i = 0; i < 3; i++) {
      const t = 0.2 + i * 0.3;
      c.fillRect(W * t - 7, y0 - 80 - 250 * t + 2, 14, 10);
    }
  }
}

// ---------------------------------------------------------------- Maße / Größe
function groesse() {
  const sx = innerWidth / W;
  const sy = innerHeight / 800;
  scale = Math.min(sx, sy);
  H = klemme(innerHeight / scale, 800, 1000);
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  GY = 206 + (H - 800) * 0.3;
  TRAY_Y = 716 + (H - 800) * 0.45;
  bgCache.clear();
}
window.addEventListener('resize', groesse);
groesse();

// ---------------------------------------------------------------- Eingabe
function zuLogisch(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}
function slotMitte(i) {
  return { x: W / 2 + (i - 1) * 146, y: TRAY_Y };
}
function ziehHoehe(p) {
  return tun('finger_abstand', 95) * 0.6 + p.form.h * CELL * 0.5;
}
function snap(px, py, p) {
  const cy = py - ziehHoehe(p);
  const fx = (px - (p.form.w * CELL) / 2 - GX) / CELL;
  const fy = (cy - (p.form.h * CELL) / 2 - GY) / CELL;
  const o = belegt();
  const kandidaten = [];
  for (const r of [Math.floor(fy), Math.ceil(fy)]) {
    for (const c of [Math.floor(fx), Math.ceil(fx)]) {
      const d = Math.hypot(r - fy, c - fx);
      kandidaten.push({ r, c, d });
    }
  }
  kandidaten.sort((a, b) => a.d - b.d);
  const nah = kandidaten.find((k) => passt(o, p.form, k.r, k.c) && k.d < 0.85);
  if (nah) return { r: nah.r, c: nah.c, ok: true };
  return { r: Math.round(fy), c: Math.round(fx), ok: false };
}

function knopfTreffer(x, y) {
  for (let i = S.schaltflaechen.length - 1; i >= 0; i--) {
    const b = S.schaltflaechen[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audioCtx();
  musikStart();
  const { x, y } = zuLogisch(e);
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    /* egal */
  }
  const b = knopfTreffer(x, y);
  if (b) {
    S.gedrueckt = b.id;
    return;
  }
  if (S.bildschirm !== 'spiel' || S.geschafftWarte > 0) return;
  for (let i = 0; i < 3; i++) {
    const p = S.tablett[i];
    if (!p) continue;
    const m = slotMitte(i);
    if (Math.abs(x - m.x) < 72 && Math.abs(y - m.y) < 78) {
      S.ziehen = { slot: i, x, y, lift: 0, snap: null };
      sfx.nimm();
      rattern(6);
      break;
    }
  }
});
canvas.addEventListener('pointermove', (e) => {
  const { x, y } = zuLogisch(e);
  if (S.ziehen) {
    S.ziehen.vx = (S.ziehen.vx || 0) + (x - S.ziehen.x);
    S.ziehen.x = x;
    S.ziehen.y = y;
    S.ziehen.snap = snap(x, y, S.tablett[S.ziehen.slot]);
  }
});
function loslassen(e, abbruch) {
  const { x, y } = zuLogisch(e);
  if (S.gedrueckt) {
    const b = knopfTreffer(x, y);
    const id = S.gedrueckt;
    S.gedrueckt = null;
    if (b && b.id === id && !abbruch) {
      sfx.klick();
      b.tun();
    }
    return;
  }
  if (S.ziehen) {
    const z = S.ziehen;
    const p = S.tablett[z.slot];
    S.ziehen = null;
    if (!p || abbruch) return;
    const s = snap(x, y, p);
    if (s.ok && S.bildschirm === 'spiel') lege(z.slot, s.r, s.c);
    else if (y < TRAY_Y - 80) sfx.nein();
  }
}
canvas.addEventListener('pointerup', (e) => loslassen(e, false));
canvas.addEventListener('pointercancel', (e) => loslassen(e, true));
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && S.bildschirm === 'spiel') {
    S.bildschirm = 'pause';
    S.ziehen = null;
  }
});

// ---------------------------------------------------------------- Zeichnen: Bausteine
function passendeW(t, groesse, maxB, gew = 800) {
  ctx.font = `${gew} ${groesse}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  while (groesse > 13 && ctx.measureText(t).width > maxB) {
    groesse -= 1;
    ctx.font = `${gew} ${groesse}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  }
  return groesse;
}
function passendeSchrift(t, groesse, w) {
  ctx.font = `800 ${groesse}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  while (groesse > 14 && ctx.measureText(t).width > w - 36) {
    groesse -= 1;
    ctx.font = `800 ${groesse}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  }
  return groesse;
}
function knopf(id, x, y, w, h, beschriftung, stil, tun_) {
  S.schaltflaechen.push({ id, x, y, w, h, tun: tun_ });
  const druck = S.gedrueckt === id ? 0.95 : 1;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(druck, druck);
  ctx.translate(-w / 2, -h / 2);
  if (stil === 'gold') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffe08a');
    g.addColorStop(1, '#d9a02e');
    rr(ctx, 0, 0, w, h, h / 2);
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    text(beschriftung, w / 2, h / 2 + 1, passendeSchrift(beschriftung, h * 0.42, w), '#3a2500');
  } else if (stil === 'blau') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#4a7bff');
    g.addColorStop(1, '#2149b8');
    rr(ctx, 0, 0, w, h, h / 2);
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    text(beschriftung, w / 2, h / 2 + 1, passendeSchrift(beschriftung, h * 0.4, w), '#fff');
  } else if (stil === 'leise') {
    rr(ctx, 0, 0, w, h, h / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(beschriftung, w / 2, h / 2 + 1, passendeSchrift(beschriftung, h * 0.38, w), '#ffffff', 'center', 800);
  } else if (stil === 'rund') {
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2, 0, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}
function symbol(art, cx, cy, s, an = true) {
  ctx.save();
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  if (art === 'pause') {
    ctx.fillRect(cx - s * 0.5, cy - s * 0.6, s * 0.35, s * 1.2);
    ctx.fillRect(cx + s * 0.15, cy - s * 0.6, s * 0.35, s * 1.2);
  } else if (art === 'ton') {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.6, cy - s * 0.25);
    ctx.lineTo(cx - s * 0.25, cy - s * 0.25);
    ctx.lineTo(cx + s * 0.15, cy - s * 0.6);
    ctx.lineTo(cx + s * 0.15, cy + s * 0.6);
    ctx.lineTo(cx - s * 0.25, cy + s * 0.25);
    ctx.lineTo(cx - s * 0.6, cy + s * 0.25);
    ctx.closePath();
    ctx.fill();
    if (an) {
      ctx.beginPath();
      ctx.arc(cx + s * 0.1, cy, s * 0.5, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * 0.1, cy, s * 0.85, -0.9, 0.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.35, cy - s * 0.3);
      ctx.lineTo(cx + s * 0.85, cy + s * 0.3);
      ctx.moveTo(cx + s * 0.85, cy - s * 0.3);
      ctx.lineTo(cx + s * 0.35, cy + s * 0.3);
      ctx.stroke();
    }
  } else if (art === 'musik') {
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.3, cy + s * 0.45, s * 0.34, s * 0.26, -0.4, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.02, cy + s * 0.38);
    ctx.lineTo(cx - s * 0.02, cy - s * 0.65);
    ctx.lineTo(cx + s * 0.6, cy - s * 0.35);
    ctx.stroke();
    if (!an) {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.75, cy + s * 0.7);
      ctx.lineTo(cx + s * 0.75, cy - s * 0.7);
      ctx.stroke();
    }
  } else if (art === 'vibration') {
    rr(ctx, cx - s * 0.3, cy - s * 0.55, s * 0.6, s * 1.1, 3);
    ctx.stroke();
    if (an) {
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + d * s * 0.6, cy - s * 0.3);
        ctx.lineTo(cx + d * s * 0.6, cy + s * 0.3);
        ctx.moveTo(cx + d * s * 0.9, cy - s * 0.15);
        ctx.lineTo(cx + d * s * 0.9, cy + s * 0.15);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.6, cy + s * 0.6);
      ctx.lineTo(cx + s * 0.6, cy - s * 0.6);
      ctx.stroke();
    }
  }
  ctx.restore();
}
const lon0 = 20.0;
const lat0 = 43.3;
function umriss() {
  const pts = UMRISS.map(([lo, la]) => [(lo - lon0) * 0.74, lat0 - la]);
  return pts;
}
function zeichneKarte(cx, cy, breite, erreicht, leuchten) {
  const pts = umriss();
  const k = breite / 1.33;
  const ox = cx - breite / 2;
  const oy = cy - (1.45 * k) / 2;
  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(ox + x * k, oy + y * k) : ctx.moveTo(ox + x * k, oy + y * k)));
  ctx.closePath();
  const g = ctx.createLinearGradient(0, oy, 0, oy + 1.45 * k);
  g.addColorStop(0, 'rgba(232,192,90,0.9)');
  g.addColorStop(1, 'rgba(190,140,40,0.85)');
  ctx.shadowColor = 'rgba(232,192,90,0.5)';
  ctx.shadowBlur = leuchten ? 30 : 12;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#e4ebff';
  ctx.stroke();
  // Städte
  CITIES.forEach((s, i) => {
    const x = ox + (s.lon - lon0) * 0.74 * k;
    const y = oy + (lat0 - s.lat) * k;
    const da = i <= erreicht;
    ctx.beginPath();
    ctx.arc(x, y, da ? 5.5 : 3.2, 0, 7);
    ctx.fillStyle = da ? BLAU : 'rgba(20,30,80,0.55)';
    ctx.fill();
    if (da) {
      stern(ctx, x, y, 4.2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- Zeichnen: Spiel
function zeichneHUD() {
  knopf('pause', 14, 12, 58, 58, '', 'rund', () => {
    if (S.bildschirm === 'spiel') S.bildschirm = 'pause';
  });
  symbol('pause', 43, 41, 15);
  knopf('tonhud', W - 72, 12, 58, 58, '', 'rund', () => {
    save.ton = !save.ton;
    speichern();
  });
  symbol('ton', W - 43, 41, 15, save.ton);

  const lvl = S.modus === 'level';
  text(lvl ? CITIES[S.stadt].name.toUpperCase() : `REKORD ${zahl(Math.max(save.best, S.punkte))}`, W / 2, 22, 21, GOLD, 'center', 800);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  const pop = 1 + S.punktePop * 0.3;
  ctx.translate(W / 2, 70);
  ctx.scale(pop, pop);
  if (S.punktePop > 0.05) {
    ctx.shadowColor = '#ffd34d';
    ctx.shadowBlur = 26 * S.punktePop;
  }
  const zt = zahl(S.punkteAnzeige);
  text(zt, 0, 0, Math.min(62, 300 / (zt.length * 0.6)), S.punktePop > 0.4 ? '#fff3b8' : '#fff');
  ctx.restore();

  const bx = GX;
  const bw = N * CELL;
  const by = 124;
  const bh = 26;
  let anteil;
  let balken;
  if (lvl) {
    text(`LEVEL ${S.level}`, bx, 110, 30, GOLD, 'left', 900);
    text(zielText(), bx + bw, 110, 23, '#ffffff', 'right', 800);
    anteil = klemme(zielWert() / S.ziel.ziel, 0, 1);
    balken = `${Math.min(zielWert(), S.ziel.ziel)} / ${S.ziel.ziel}`;
    if (S.ziel.art === 'punkte') balken = `${zahl(Math.min(zielWert(), S.ziel.ziel))} / ${zahl(S.ziel.ziel)}`;
  } else {
    const st = CITIES[S.stadt];
    const nx = CITIES[(S.etappe + 1) % CITIES.length];
    const ln = st.name.toUpperCase();
    const rn = `Weiter: ${nx.name}`;
    text(ln, bx, 110, passendeW(ln, 28, 205, 900), GOLD, 'left', 900);
    text(rn, bx + bw, 110, passendeW(rn, 22, 175, 800), '#ffffff', 'right', 800);
    anteil = klemme((S.punkte - etappeAb(S.etappe)) / (etappeAb(S.etappe + 1) - etappeAb(S.etappe)), 0, 1);
    balken = '';
  }
  rr(ctx, bx, by, bw, bh, bh / 2);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const fb = Math.max(bh, bw * anteil);
  rr(ctx, bx, by, fb, bh, bh / 2);
  const gg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  gg.addColorStop(0, '#4a7bff');
  gg.addColorStop(1, GOLD);
  ctx.fillStyle = gg;
  ctx.fill();
  if (balken) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 5;
    text(balken, bx + bw / 2, by + bh / 2 + 1, 19, '#fff', 'center', 900);
    ctx.restore();
  }

  for (let i = 0; i < 6; i++) {
    const x = W / 2 + (i - 2.5) * 38;
    const y = 180;
    const voll = i < S.sterne;
    stern(ctx, x, y, 15);
    if (voll) {
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#fff';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  }
  for (let i = 0; i < S.rettung; i++) herz(GX + bw - 12 - i * 30, 180, 12);
}
function herz(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.9);
  ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.6, -s * 1.2, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.6, -s * 1.2, s * 1.6, -s * 0.2, 0, s * 0.9);
  ctx.fillStyle = '#ff5a7a';
  ctx.shadowColor = '#ff5a7a';
  ctx.shadowBlur = 8;
  ctx.fill();
  ctx.restore();
}
function zeichneBrett(dt) {
  const bw = N * CELL;
  ctx.save();
  ctx.translate(0, S.stoss * 6);
  S.stoss = Math.max(0, S.stoss - dt * 7);
  S.glut += ((S.serie >= 2 ? Math.min(1, (S.serie - 1) / 4) : 0) - S.glut) * Math.min(1, dt * 4);
  if (S.glut > 0.05 && Math.random() < S.glut * dt * 45) {
    S.teilchen.push({ typ: 'glut', x: GX + Math.random() * bw, y: GY + bw + 6, vx: rnd(-25, 25), vy: rnd(-90, -230), g: -30, leben: rnd(0.6, 1.3), max: 1.3, groesse: rnd(2.5, 6), farbe: Math.random() < 0.5 ? '#ff9a3c' : '#ffd34d', rot: 0, vrot: 0 });
  }
  // Rahmen
  ctx.save();
  rr(ctx, GX - 8, GY - 8, bw + 16, bw + 16, 16);
  ctx.fillStyle = 'rgba(4,10,40,0.78)';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(232,192,90,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (S.glut > 0.03) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = '#ff8a2a';
    ctx.shadowBlur = 18 + 22 * S.glut + Math.sin(S.zeit * 12) * 5;
    ctx.strokeStyle = `rgba(255,${150 + ((Math.sin(S.zeit * 9) * 40) | 0)},50,${0.35 + 0.5 * S.glut})`;
    ctx.lineWidth = 3 + S.glut * 5;
    ctx.stroke();
  } else {
    let voll = 0;
    for (const zl of S.gitter) for (const k of zl) if (k) voll++;
    if (voll > N * N * 0.72 && S.bildschirm === 'spiel') {
      ctx.shadowColor = '#ff3b5c';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = `rgba(255,70,100,${0.35 + 0.3 * Math.sin(S.zeit * 6)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  ctx.restore();
  // Leere Felder
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const { x, y } = gitterPos(r, c);
      rr(ctx, x + 2, y + 2, CELL - 4, CELL - 4, 8);
      ctx.fillStyle = (r + c) % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.15)';
      ctx.fill();
    }
  }
  // Vorschau: Linien, die gleich verschwinden würden
  let vorschau = null;
  const z = S.ziehen;
  if (z && z.snap && z.snap.ok) {
    const p = S.tablett[z.slot];
    const o = belegt();
    const o2 = o.slice();
    for (const [zr, zc] of p.form.zellen) o2[(z.snap.r + zr) * N + z.snap.c + zc] = 1;
    const { zeilen, spalten } = vollLinien(o2);
    vorschau = { zeilen, spalten, p };
    const pulse = 0.35 + 0.2 * Math.sin(S.zeit * 9);
    ctx.save();
    ctx.fillStyle = `rgba(255,224,130,${pulse})`;
    for (const r of zeilen) {
      rr(ctx, GX + 1, GY + r * CELL + 1, bw - 2, CELL - 2, 8);
      ctx.fill();
    }
    for (const c of spalten) {
      rr(ctx, GX + c * CELL + 1, GY + 1, CELL - 2, bw - 2, 8);
      ctx.fill();
    }
    ctx.restore();
  }
  // Steine
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const k = S.gitter[r][c];
      if (!k) continue;
      const { x, y } = gitterPos(r, c);
      const t = S.zeit - k.t;
      const eb = t >= 0 && t < 0.55 ? Math.exp(-t * 9) * Math.cos(t * 26) : 0;
      const pop = 1 + eb * 0.22;
      const popY = 1 - eb * 0.22;
      let hell = false;
      if (vorschau) hell = vorschau.zeilen.includes(r) || vorschau.spalten.includes(c);
      ctx.save();
      ctx.translate(x + CELL / 2, y + CELL / 2);
      ctx.scale(pop, popY);
      kachel(ctx, -CELL / 2, -CELL / 2, CELL, k.farbe, k.stern);
      if (t >= 0 && t < 0.12) {
        rr(ctx, -CELL / 2 + 3, -CELL / 2 + 3, CELL - 6, CELL - 6, 8);
        ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - t / 0.12)})`;
        ctx.fill();
      }
      if (hell) {
        rr(ctx, -CELL / 2 + 3, -CELL / 2 + 3, CELL - 6, CELL - 6, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // Schatten-Vorschau des Steins
  if (z && z.snap && z.snap.ok) {
    const p = S.tablett[z.slot];
    p.form.zellen.forEach(([zr, zc], i) => {
      const { x, y } = gitterPos(z.snap.r + zr, z.snap.c + zc);
      kachel(ctx, x, y, CELL, p.farbe, i === p.stern, 0.5);
    });
  }
  // Linien-Blitze
  for (const b of S.blitze) {
    const a = 1 - b.t / 0.45;
    if (a <= 0) continue;
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    const g = b.art === 'z' ? ctx.createLinearGradient(GX, 0, GX + bw, 0) : ctx.createLinearGradient(0, GY, 0, GY + bw);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    const m = klemme(b.t / 0.35, 0, 1);
    g.addColorStop(klemme(m, 0.01, 0.98), 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    if (b.art === 'z') rr(ctx, GX, GY + b.i * CELL, bw, CELL, 8);
    else rr(ctx, GX + b.i * CELL, GY, CELL, bw, 8);
    ctx.fill();
    ctx.restore();
    b.t += dt;
  }
  S.blitze = S.blitze.filter((b) => b.t < 0.45);
  // Geister (verschwindende Steine): eine Welle läuft vom gelegten Stein nach außen
  for (const g of S.geister) {
    g.verz -= dt;
    ctx.save();
    ctx.translate(g.x + CELL / 2, g.y + CELL / 2);
    if (g.verz > 0) {
      // wartet noch: leuchtet kurz auf
      const w = 1 + Math.sin(S.zeit * 30) * 0.02;
      ctx.scale(w, w);
      kachel(ctx, -CELL / 2, -CELL / 2, CELL, g.farbe, g.stern);
      rr(ctx, -CELL / 2 + 3, -CELL / 2 + 3, CELL - 6, CELL - 6, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (!g.b) {
      g.b = true;
      funken(g.x + CELL / 2, g.y + CELL / 2, g.farbe, 6 + g.n * 2, 1 + g.n * 0.25);
    }
    g.t += dt;
    const t = g.t / 0.42;
    if (t < 1) {
      const s = t < 0.22 ? 1 + (t / 0.22) * 0.4 : 1.4 * (1 - (t - 0.22) / 0.78);
      ctx.globalAlpha = t < 0.22 ? 1 : 1 - (t - 0.22) / 0.78;
      ctx.scale(Math.max(0.01, s), Math.max(0.01, s));
      ctx.rotate(t * 0.5 * (g.x % 2 ? 1 : -1));
      kachel(ctx, -CELL / 2, -CELL / 2, CELL, g.farbe, g.stern);
      ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - t)})`;
      rr(ctx, -CELL / 2 + 3, -CELL / 2 + 3, CELL - 6, CELL - 6, 8);
      ctx.fill();
    }
    ctx.restore();
  }
  S.geister = S.geister.filter((g) => g.t < 0.42);
  ctx.restore();
}
function zeichneTablett() {
  // Streifen
  rr(ctx, 14, TRAY_Y - 76, W - 28, 152, 22);
  ctx.fillStyle = 'rgba(4,10,40,0.65)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const o = belegt();
  // Serien-Anzeige zwischen Brett und Tablett
  if (S.serie > 0) {
    const y = GY + N * CELL + 28;
    const w = 236;
    rr(ctx, W / 2 - w / 2, y - 17, w, 34, 17);
    ctx.fillStyle = 'rgba(255,211,77,0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,211,77,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(`SERIE ×${S.serie}`, W / 2 - 36, y + 1, 23, '#ffd34d');
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(W / 2 + 62 + i * 18, y, 6, 0, 7);
      ctx.fillStyle = i < 3 - S.seitKlar ? '#ffd34d' : 'rgba(255,255,255,0.25)';
      ctx.fill();
    }
  }
  for (let i = 0; i < 3; i++) {
    const p = S.tablett[i];
    if (!p) continue;
    const m = slotMitte(i);
    const ziehend = S.ziehen && S.ziehen.slot === i;
    const kann = passtIrgendwo(o, p.form);
    const t = klemme((S.zeit - p.t) / 0.45, 0, 1);
    const eintritt = t <= 0 ? 0 : 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
    const s = TRAY_CELL * eintritt * (ziehend ? 0.92 : 1);
    const pw = p.form.w * s;
    const ph = p.form.h * s;
    ctx.save();
    ctx.globalAlpha = ziehend ? 0.25 : kann ? 1 : 0.35;
    const bob = kann && !ziehend ? Math.sin(S.zeit * 2.2 + i * 2) * 2.5 : 0;
    p.form.zellen.forEach(([zr, zc], k) => kachel(ctx, m.x - pw / 2 + zc * s, m.y + bob - ph / 2 + zr * s, s, p.farbe, k === p.stern));
    ctx.restore();
  }
  // Erster-Start-Tipp
  if (!save.tippGesehen && S.zuege === 0 && !S.ziehen) {
    const w = Math.sin(S.zeit * 3) * 6;
    text('Zieh einen Stein aufs Feld', W / 2, TRAY_Y - 96 + w, 25, '#ffffff', 'center', 800);
  }
  // Der gezogene Stein
  const z = S.ziehen;
  if (z) {
    const p = S.tablett[z.slot];
    z.lift = Math.min(1, z.lift + 0.22);
    const l = ease(z.lift);
    const m = slotMitte(z.slot);
    const s = lerp(TRAY_CELL, CELL, l);
    const cx = lerp(m.x, z.x, Math.min(1, l * 1.4));
    const cy = lerp(m.y, z.y - ziehHoehe(p), l);
    z.tilt = (z.tilt || 0) + (klemme((z.vx || 0) * 0.012, -0.28, 0.28) - (z.tilt || 0)) * 0.25;
    z.vx = (z.vx || 0) * 0.6;
    if (Math.random() < 0.6) {
      S.teilchen.push({ typ: 'funke', x: cx + rnd(-12, 12), y: cy + rnd(-12, 12), vx: rnd(-40, 40), vy: rnd(20, 90), g: 200, leben: rnd(0.25, 0.5), max: 0.5, groesse: rnd(2.5, 5), farbe: p.farbe, rot: 0, vrot: 0 });
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(z.tilt);
    const gr = 1 + 0.05 * l;
    ctx.scale(gr, gr);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 14;
    const pw = p.form.w * s;
    const ph = p.form.h * s;
    p.form.zellen.forEach(([zr, zc], k) => kachel(ctx, -pw / 2 + zc * s, -ph / 2 + zr * s, s, p.farbe, k === p.stern));
    ctx.restore();
  }
}

function zeichneEffekte(dt) {
  for (const p of S.teilchen) {
    p.leben -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.99;
    p.rot += p.vrot * dt;
    const a = klemme(p.leben / (p.flach ? 0.8 : 0.5), 0, 1);
    if (a <= 0) continue;
    ctx.save();
    ctx.globalAlpha = a;
    if (p.typ === 'funke' || p.typ === 'glut') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.farbe;
      ctx.lineCap = 'round';
      ctx.lineWidth = p.groesse * (0.5 + a * 0.5);
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.groesse * 0.35, 0, 7);
      ctx.fill();
    } else if (p.typ === 'stern') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      stern(ctx, 0, 0, p.groesse * (0.6 + a * 0.4));
      ctx.fillStyle = p.farbe;
      ctx.fill();
    } else {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.farbe;
      if (p.flach) ctx.fillRect(-p.groesse / 2, -p.groesse / 4, p.groesse, p.groesse / 2);
      else {
        ctx.shadowColor = p.farbe;
        ctx.shadowBlur = 8;
        ctx.fillRect(-p.groesse / 2, -p.groesse / 2, p.groesse, p.groesse);
      }
    }
    ctx.restore();
  }
  S.teilchen = S.teilchen.filter((p) => p.leben > 0);
  if (S.teilchen.length > 900) S.teilchen.splice(0, S.teilchen.length - 900);

  // Druckwellen
  for (const r of S.ringe) {
    r.t += dt;
    const u = r.t / r.dauer;
    if (u < 0 || u >= 1) continue;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (1 - u) * 0.9;
    ctx.strokeStyle = r.farbe;
    ctx.lineWidth = 3 + 16 * (1 - u);
    ctx.beginPath();
    ctx.arc(r.x, r.y, ease(u) * r.max, 0, 7);
    ctx.stroke();
    ctx.restore();
  }
  S.ringe = S.ringe.filter((r) => r.t < r.dauer);

  for (const t of S.texte) {
    t.leben -= dt;
    const f = 1 - t.leben / t.max;
    let x = t.x;
    let y = t.y - f * 50;
    if (t.flug) {
      const k = ease(f);
      x = lerp(t.x, t.flug.x, k);
      y = lerp(t.y, t.flug.y, k);
    }
    ctx.save();
    ctx.globalAlpha = klemme(t.leben / (t.max * 0.4), 0, 1);
    const sc = 1 + Math.sin(Math.min(f * 4, 1) * Math.PI) * 0.25;
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 8;
    text(t.t, 0, 0, t.groesse, t.farbe);
    ctx.restore();
  }
  S.texte = S.texte.filter((t) => t.leben > 0);

  // Banner (nur eines gleichzeitig)
  const b = S.banner[0];
  if (b) {
    b.t += dt;
    const ein = ease(b.t / 0.28);
    const aus = klemme((b.dauer - b.t) / 0.4, 0, 1);
    const y = GY + (N * CELL) / 2 - 20;
    const bk = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2));
    ctx.save();
    ctx.globalAlpha = Math.min(ein, aus);
    ctx.translate(W / 2, y);
    if (b.dauer >= 2.2) {
      // Strahlen hinter großen Meldungen
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.rotate(b.t * 0.5);
      ctx.fillStyle = b.farbe;
      ctx.globalAlpha = 0.14 * Math.min(ein, aus);
      for (let i = 0; i < 14; i++) {
        ctx.rotate((Math.PI * 2) / 14);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(420, -26);
        ctx.lineTo(420, 26);
        ctx.fill();
      }
      ctx.restore();
    }
    let gross = b.titel.length > 14 ? 31 : b.titel.length > 9 ? 42 : 54;
    ctx.font = `900 ${gross}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    while (gross > 18 && ctx.measureText(b.titel).width > 390) {
      gross -= 1;
      ctx.font = `900 ${gross}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    }
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(10,20,70,0.9)';
    ctx.font = `900 ${gross}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const zeichen = [...b.titel];
    const breiten = zeichen.map((ch) => ctx.measureText(ch).width);
    let gx = -breiten.reduce((a, c) => a + c, 0) / 2;
    const fg = ctx.createLinearGradient(0, -gross / 2, 0, gross / 2);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.5, b.farbe);
    fg.addColorStop(1, b.farbe);
    zeichen.forEach((ch, i) => {
      const k = bk((b.t - i * 0.03) / 0.32);
      ctx.save();
      ctx.translate(gx + breiten[i] / 2, -Math.sin(b.t * 8 + i * 0.6) * 4 * aus - (1 - k) * 30);
      ctx.scale(k, k);
      ctx.strokeText(ch, 0, 0);
      ctx.shadowBlur = 0;
      ctx.fillStyle = fg;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      gx += breiten[i];
    });
    ctx.shadowBlur = 0;
    const ku = bk((b.t - 0.15) / 0.3);
    ctx.lineWidth = 5;
    ctx.font = `800 ${b.unter.length > 30 ? 19 : 25}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.save();
    ctx.translate(0, gross * 0.85);
    ctx.scale(ku, ku);
    ctx.strokeText(b.unter, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillText(b.unter, 0, 0);
    ctx.restore();
    ctx.restore();
    if (b.t >= b.dauer) S.banner.shift();
  }
}

// ---------------------------------------------------------------- Zeichnen: Bildschirme
function dim(a = 0.6) {
  ctx.fillStyle = `rgba(3,8,30,${a})`;
  ctx.fillRect(0, 0, W, H);
}
function tafel(x, y, w, h) {
  rr(ctx, x, y, w, h, 26);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1a3c9a');
  g.addColorStop(1, '#0d2268');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(232,192,90,0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}
function zeichnePause() {
  dim(0.72);
  const x = 36;
  const w = W - 72;
  const y = H / 2 - 250;
  tafel(x, y, w, 500);
  text('Pause', W / 2, y + 52, 46, GOLD);
  knopf('weiter', x + 26, y + 100, w - 52, 84, 'Weiter', 'gold', () => (S.bildschirm = 'spiel'));
  knopf('neu', x + 26, y + 200, w - 52, 72, S.modus === 'level' ? 'Level neu starten' : 'Neues Spiel', 'blau', () => (S.modus === 'level' ? neuesSpiel('level', S.level) : neuesSpiel()));
  knopf('menue1', x + 26, y + 288, w - 52, 68, 'Hauptmenü', 'leise', () => {
    laufSichern();
    S.bildschirm = 'menue';
  });
  umschalter(W / 2 - 110, y + 428, 'ton', save.ton, () => {
    save.ton = !save.ton;
    speichern();
  });
  umschalter(W / 2, y + 428, 'musik', save.musik, () => {
    save.musik = !save.musik;
    speichern();
  });
  umschalter(W / 2 + 110, y + 428, 'vibration', save.vibration, () => {
    save.vibration = !save.vibration;
    speichern();
  });
}
function umschalter(cx, cy, art, an, tun_) {
  knopf(`u-${art}-${cx}`, cx - 34, cy - 34, 68, 68, '', 'rund', tun_);
  symbol(art, cx, cy, 15, an);
}
function zeichneVorbei(dt) {
  S.vorbeiT += dt;
  const a = ease(S.vorbeiT / 0.5);
  ctx.save();
  ctx.globalAlpha = a;
  dim(0.78);
  ctx.translate(0, (1 - a) * 40);
  const x = 30;
  const w = W - 60;
  const kannRetten = S.rettung > 0;
  const h = kannRetten ? 618 : 548;
  const y = H / 2 - h / 2;
  tafel(x, y, w, h);
  const lvl = S.modus === 'level';
  text(lvl ? `Level ${S.level}` : 'Spiel vorbei', W / 2, y + 52, 42, '#fff');
  text(lvl ? 'Noch nicht geschafft' : `Reise bis ${CITIES[S.stadt].name}`, W / 2, y + 98, 25, GOLD, 'center', 800);
  text('PUNKTE', W / 2, y + 140, 21, '#cfdcff');
  const zz = Math.round(S.punkte * ease(S.vorbeiT / 1.0));
  text(zahl(zz), W / 2, y + 196, Math.min(66, 330 / (zahl(zz).length * 0.6)), '#fff');
  if (lvl) {
    text(`${zielText()}  ·  geschafft: ${Math.min(zielWert(), S.ziel.ziel)}`, W / 2, y + 252, 23, '#ffffff', 'center', 800);
  } else if (S.neuerRekord || (S.punkte >= save.best && S.punkte > 0 && S.bestVorher === 0)) {
    ctx.save();
    ctx.translate(W / 2, y + 252);
    const q = 1 + Math.sin(S.zeit * 6) * 0.05;
    ctx.scale(q, q);
    text('★ Neuer Rekord! ★', 0, 0, 29, '#ffd34d');
    ctx.restore();
  } else {
    text(`Rekord ${zahl(save.best)}`, W / 2, y + 252, 28, '#ffffff', 'center', 800);
  }
  text(`${S.linienLauf} ${S.linienLauf === 1 ? 'Linie' : 'Linien'} · ${S.zuege} Züge`, W / 2, y + 292, 22, '#dbe5ff', 'center', 700);
  let by = y + 328;
  if (kannRetten) {
    knopf('rettung', x + 24, by, w - 48, 76, `Rettung nutzen  ×${S.rettung}`, 'blau', () => rettungNutzen());
    by += 92;
  }
  knopf('nochmal', x + 24, by, w - 48, 84, lvl ? 'Level nochmal' : 'Nochmal!', 'gold', () => (lvl ? neuesSpiel('level', S.level) : neuesSpiel()));
  knopf('menue2', x + 24, by + 98, w - 48, 66, 'Hauptmenü', 'leise', () => (S.bildschirm = 'menue'));
  ctx.restore();
}
function zeichneGeschafft(dt) {
  S.vorbeiT += dt;
  const a = ease(S.vorbeiT / 0.5);
  ctx.save();
  ctx.globalAlpha = a;
  dim(0.6);
  ctx.translate(0, (1 - a) * 40);
  const x = 30;
  const w = W - 60;
  const h = 520;
  const y = H / 2 - h / 2;
  tafel(x, y, w, h);
  text('Bravo!', W / 2, y + 60, 54, GOLD);
  text(`Level ${S.level} geschafft`, W / 2, y + 116, 34, '#fff');
  for (let i = 0; i < 3; i++) {
    stern(ctx, W / 2 + (i - 1) * 64, y + 190, i === 1 ? 32 : 26);
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  }
  text(`${zahl(S.punkte)} Punkte  ·  ${S.linienLauf} ${S.linienLauf === 1 ? 'Linie' : 'Linien'}`, W / 2, y + 252, 24, '#ffffff', 'center', 800);
  text(`Nächstes Level: ${S.level + 1}`, W / 2, y + 298, 25, '#dbe5ff', 'center', 700);
  knopf('naechstes', x + 24, y + 334, w - 48, 92, `Weiter zu Level ${S.level + 1}`, 'gold', () => neuesSpiel('level', S.level + 1));
  knopf('menue3', x + 24, y + 440, w - 48, 62, 'Hauptmenü', 'leise', () => (S.bildschirm = 'menue'));
  ctx.restore();
}
function zeichneMenue(dt) {
  S.menueT += dt;
  const erreicht = save.maxStadt;
  ctx.save();
  ctx.globalAlpha = 0.95;
  zeichneKarte(W / 2, 330, 210, erreicht, true);
  ctx.restore();
  ctx.save();
  ctx.translate(W / 2, 84);
  const sw = 1 + Math.sin(S.menueT * 2) * 0.012;
  ctx.scale(sw, sw);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.lineJoin = 'round';
  ctx.font = '900 72px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#0a1a55';
  ctx.strokeText('KOSOVA', 0, 0);
  ctx.shadowBlur = 0;
  const tg = ctx.createLinearGradient(0, -30, 0, 30);
  tg.addColorStop(0, '#fff3c2');
  tg.addColorStop(1, '#e0a92c');
  ctx.fillStyle = tg;
  ctx.fillText('KOSOVA', 0, 0);
  ctx.font = '900 46px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.lineWidth = 9;
  ctx.strokeText('BLOCKS', 0, 58);
  ctx.fillStyle = '#fff';
  ctx.fillText('BLOCKS', 0, 58);
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const x = W / 2 + (t - 0.5) * 220;
    const y = 192 - Math.sin(t * Math.PI) * 14 + Math.sin(S.menueT * 2 + i) * 1.5;
    stern(ctx, x, y, 10 + (i === 2 || i === 3 ? 3 : 0));
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  }
  text(`Besuchte Orte: ${erreicht + 1} von ${CITIES.length}`, W / 2, 470, 25, '#ffffff', 'center', 800);
  const hatLauf = !!save.lauf;
  const lvlText = `Level ${save.level}`;
  if (hatLauf) {
    const mode = save.lauf.modus === 'level' ? `Level ${save.lauf.level}` : 'Endlos';
    knopf('weiterspielen', 40, 500, W - 80, 88, `WEITER · ${mode}`, 'gold', () => {
      if (!laufLaden()) neuesSpiel('level', save.level);
    });
    knopf('neulevel', 40, 604, 190, 70, lvlText, 'blau', () => neuesSpiel('level', save.level));
    knopf('endlos', 240, 604, 170, 70, 'Endlos', 'blau', () => neuesSpiel());
  } else {
    knopf('spielen', 40, 500, W - 80, 96, `LEVEL ${save.level}`, 'gold', () => neuesSpiel('level', save.level));
    knopf('endlos', 60, 612, W - 120, 68, 'Endlos-Spiel', 'blau', () => neuesSpiel());
  }
  text(`Rekord ${zahl(save.best)}`, W / 2, 702, 28, GOLD, 'center', 900);
  text(save.tage > 1 ? `Tag ${save.tage} in Folge` : `${save.spiele} Spiele gespielt`, W / 2, 730, 23, '#ffffff', 'center', 700);
  umschalter(100, 780, 'ton', save.ton, () => {
    save.ton = !save.ton;
    speichern();
  });
  umschalter(225, 780, 'musik', save.musik, () => {
    save.musik = !save.musik;
    speichern();
  });
  umschalter(W - 100, 780, 'vibration', save.vibration, () => {
    save.vibration = !save.vibration;
    speichern();
  });
}

// ---------------------------------------------------------------- Hauptschleife
let letzte = performance.now();
function bild(jetzt) {
  const echt = Math.min(0.05, (jetzt - letzte) / 1000);
  letzte = jetzt;
  let dt = echt;
  if (S.stopp > 0) {
    S.stopp -= echt;
    dt = 0;
  } else if (S.slow > 0) {
    S.slow -= echt;
    dt = echt * 0.32;
  }
  S.zeit += dt;
  S.punktePop = Math.max(0, S.punktePop - echt * 2.5);
  S.schaltflaechen = [];
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);

  // Hintergrund
  const imMenue = S.bildschirm === 'menue';
  const idx = imMenue ? Math.min(save.maxStadt, CITIES.length - 1) : S.stadt;
  if (S.stadtBlend < 1) S.stadtBlend = Math.min(1, S.stadtBlend + dt / 1.4);
  if (!imMenue && S.stadtBlend < 1) {
    ctx.drawImage(hintergrund(S.stadtAlt), 0, 0, W, H);
    ctx.globalAlpha = S.stadtBlend;
    ctx.drawImage(hintergrund(idx), 0, 0, W, H);
    ctx.globalAlpha = 1;
  } else ctx.drawImage(hintergrund(idx), 0, 0, W, H);

  if (!imMenue) {
    ctx.save();
    if (S.wackeln > 0.05) {
      ctx.translate((Math.random() - 0.5) * S.wackeln, (Math.random() - 0.5) * S.wackeln);
      S.wackeln *= Math.pow(0.0005, dt);
    } else S.wackeln = 0;
    if (S.zoom > 0.001) {
      const zz = 1 + S.zoom;
      ctx.translate(W / 2, H * 0.45);
      ctx.scale(zz, zz);
      ctx.translate(-W / 2, -H * 0.45);
      S.zoom *= Math.pow(0.003, dt);
    } else S.zoom = 0;
    // Punkte zählen hoch
    if (S.punkteAnzeige < S.punkte) S.punkteAnzeige = Math.min(S.punkte, S.punkteAnzeige + Math.max(3, (S.punkte - S.punkteAnzeige) * 7 * Math.max(dt, echt * 0.4)));
    zeichneHUD();
    zeichneBrett(dt);
    zeichneTablett();
    zeichneEffekte(dt);
    ctx.restore();
    if (S.blitz > 0) {
      ctx.fillStyle = `rgba(${S.blitzFarbe},${S.blitz})`;
      ctx.fillRect(0, 0, W, H);
      S.blitz = Math.max(0, S.blitz - echt * 1.4);
    }
    if (S.vorbeiWarte > 0 && S.bildschirm === 'spiel') {
      S.vorbeiWarte -= dt;
      if (S.vorbeiWarte <= 0) ende();
    }
    if (S.geschafftWarte > 0 && S.bildschirm === 'spiel') {
      S.geschafftWarte -= dt;
      if (S.geschafftWarte <= 0) levelGeschafft();
    }
    if (S.bildschirm === 'geschafft') zeichneGeschafft(dt);
    if (S.bildschirm === 'pause') zeichnePause();
    if (S.bildschirm === 'vorbei') zeichneVorbei(dt);
  } else {
    zeichneMenue(dt);
    // Konfetti im Menü
    zeichneEffekte(dt);
  }
  requestAnimationFrame(bild);
}

// ---------------------------------------------------------------- Studio-Kit
try {
  StudioKit.starte({
    canvas,
    cockpitUrl: 'http://127.0.0.1:4747',
    spiel: SPIEL,
    schluessel: '',
    tester: 'beli',
    version: VERSION,
    szene: () => `${S.modus === 'level' ? 'Level ' + S.level : 'Endlos'} · ${CITIES[S.stadt].name} (${S.bildschirm})`,
    position: () => `punkte=${S.punkte} serie=${S.serie} sterne=${S.sterne} zuege=${S.zuege}`,
    pausiert: () => S.bildschirm !== 'spiel',
    beiPause: (an) => {
      if (an && S.bildschirm === 'spiel') S.bildschirm = 'pause';
    },
    spielerPosition: () => ({ x: S.punkte, y: S.zuege, z: 0 }),
    festgesteckt: { erkennen: false, abstand: 8 },
    sounds: '',
  });
} catch {
  /* Spiel läuft auch ohne Kit */
}

// Spielstand dauerhaft sichern lassen (damit das Handy ihn nicht aufräumt)
try {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
} catch {
  /* egal */
}
// Offline-Fähigkeit: Service Worker
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Test-/Entwickler-Zugang (nur für Prüfungen)
window.__kb = { etappeVon, etappeAb, levelDef, zielText, S, N, CELL, get GX() { return GX; }, get GY() { return GY; }, slotMitte, lege, neuesSpiel, ende, save, CITIES, belegt, FORMEN, neuesTablett, punkteDazu, get TRAY_Y() { return TRAY_Y; } };

{
  const q = new URLSearchParams(location.search);
  if (q.get('level')) neuesSpiel('level', Number(q.get('level')));
  else if (q.get('spielen') === '1') neuesSpiel();
}
requestAnimationFrame(bild);
