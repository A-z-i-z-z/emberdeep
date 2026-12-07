/* ================= 00 · CORE UTILITIES ================= */
const CW = 960, CH = 540, T = 32;                 // canvas size, tile size
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1; return dx * dx + dy * dy; };
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let RNG = mulberry32(1);                           // global seeded rng (reseeded per floor)
const rf = (a, b) => a + RNG() * (b - a);
const ri = (a, b) => a + Math.floor(RNG() * (b - a + 1));
const pick = arr => arr[Math.floor(RNG() * arr.length)];
const chance = p => RNG() < p;
function fmtTime(s) { s = Math.floor(s); const m = Math.floor(s / 60); return m + 'm ' + String(s % 60).padStart(2, '0') + 's'; }

/* tile ids */
const TL = { VOID:0, FLOOR:1, WALL:2, LAVA:3, WATER:4, DOOR:5, DOOR_OPEN:6, STAIRS:7, PILLAR:8,
             GRAVE:9, CRATE:10, RUBBLE:11, BONES:12, SHRINE:13, FOUNTAIN:14, BRAZIER:15, SECRET:16 };
const SOLID = t => t === TL.WALL || t === TL.PILLAR || t === TL.GRAVE || t === TL.CRATE || t === TL.BRAZIER ||
                   t === TL.SHRINE || t === TL.FOUNTAIN || t === TL.SECRET || t === TL.DOOR;

/* ---------- audio (procedural, no assets) ---------- */
const AUD = {
  ctx: null, master: null, on: true, music: null,
  ensure() {
    if (this.ctx) return true;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.45;
      this.master.connect(this.ctx.destination);
    } catch (e) { return false; }
    return true;
  },
  tone(f, dur, type, vol, slide, delay) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(24, f + slide), t + dur);
    g.gain.setValueAtTime(vol || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.03);
  },
  noise(dur, vol, freq, delay) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + (delay || 0);
    const n = this.ctx.createBufferSource();
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900; f.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t);
  },
  sfx(name) {
    if (!this.on || !this.ensure()) return;
    switch (name) {
      case 'hit':    this.noise(0.09, 0.18, 700); this.tone(160, 0.08, 'square', 0.08, -60); break;
      case 'crit':   this.noise(0.12, 0.22, 900); this.tone(220, 0.12, 'square', 0.1, -120); break;
      case 'hurt':   this.tone(140, 0.16, 'sawtooth', 0.12, -70); this.noise(0.1, 0.1, 400); break;
      case 'miss':   this.noise(0.06, 0.06, 2000); break;
      case 'pick':   this.tone(660, 0.07, 'sine', 0.1, 120); this.tone(990, 0.08, 'sine', 0.07, 60, 0.05); break;
      case 'gold':   this.tone(1320, 0.06, 'triangle', 0.09, 200); this.tone(1760, 0.07, 'triangle', 0.07, 100, 0.05); break;
      case 'level':  [440, 550, 660, 880].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.1, 30, i * 0.09)); break;
      case 'door':   this.noise(0.25, 0.14, 300); this.tone(90, 0.25, 'sine', 0.1, -30); break;
      case 'stairs': this.tone(220, 0.4, 'sine', 0.12, -140); this.noise(0.3, 0.08, 250, 0.05); break;
      case 'shoot':  this.noise(0.08, 0.1, 1600); this.tone(520, 0.09, 'sawtooth', 0.06, -200); break;
      case 'fire':   this.noise(0.3, 0.16, 500); this.tone(110, 0.3, 'sawtooth', 0.08, -40); break;
      case 'boom':   this.noise(0.4, 0.25, 200); this.tone(70, 0.35, 'sine', 0.18, -30); break;
      case 'frost':  this.tone(880, 0.25, 'sine', 0.1, -300); this.noise(0.2, 0.08, 3000); break;
      case 'die':    this.tone(180, 0.5, 'sawtooth', 0.12, -140); this.noise(0.35, 0.12, 300); break;
      case 'talk':   this.tone(520, 0.05, 'sine', 0.05, 40); break;
      case 'ui':     this.tone(440, 0.05, 'sine', 0.06, 30); break;
      case 'error':  this.tone(180, 0.12, 'square', 0.07, -30); break;
      case 'secret': this.tone(330, 0.2, 'triangle', 0.1, 110); this.noise(0.3, 0.1, 500, 0.1); break;
      case 'boss':   this.tone(90, 0.8, 'sawtooth', 0.14, -20); this.tone(45, 0.9, 'sine', 0.16, -10, 0.1); break;
      case 'heal':   this.tone(520, 0.15, 'sine', 0.09, 200); this.tone(780, 0.2, 'sine', 0.06, 120, 0.08); break;
      case 'step':   this.noise(0.03, 0.025, 1200); break;
    }
  },
  startMusic(theme) {
    if (!this.on || !this.ensure()) return;
    this.stopMusic();
    const roots = [55, 49, 43.7, 58.3, 51.9, 46.2, 41.2, 49, 61.7];
    const root = roots[clamp(theme || 0, 0, roots.length - 1)];
    const g = this.ctx.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 3);
    g.connect(this.master);
    const oscs = [];
    [[root, 'sine'], [root * 1.5, 'sine'], [root * 2.02, 'triangle']].forEach(([f, tp], i) => {
      const o = this.ctx.createOscillator(); o.type = tp; o.frequency.value = f;
      const og = this.ctx.createGain(); og.gain.value = i === 2 ? 0.25 : 0.6;
      o.connect(og); og.connect(g); o.start(); oscs.push(o);
    });
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.08;
    const lg = this.ctx.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
    this.music = { g, oscs, lfo };
  },
  stopMusic() {
    if (!this.music) return;
    const m = this.music; this.music = null;
    try {
      m.g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.2);
      setTimeout(() => { m.oscs.forEach(o => { try { o.stop(); } catch (e) {} }); try { m.lfo.stop(); } catch (e) {} }, 1400);
    } catch (e) {}
  },
};

/* ---------- persistence ---------- */
const SAVE_KEY = 'emberdeep_save_v1', SET_KEY = 'emberdeep_settings_v1';
function storeSet(s) { try { localStorage.setItem(SET_KEY, JSON.stringify(s)); } catch (e) {} }
function loadSet() { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) { return {}; } }
function storeSave(o) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
function readSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function hasSave() { return !!readSave(); }

/* ---------- global state ---------- */
const G = {
  screen: 'boot',                    // boot,title,class,play,dialog,inv,codex,shop,menu,dead,victory
  run: null, world: null,
  cam: { x: 0, y: 0 },
  fx: { parts: [], texts: [], projs: [] },
  shake: 0, time: 0, busyUntil: 0,
  held: new Set(), lastAct: 0,
  settings: Object.assign({ sound: true, shake: true }, loadSet()),
  embers: [],                        // title-screen embers
  msgCount: 0,
};
AUD.on = G.settings.sound;