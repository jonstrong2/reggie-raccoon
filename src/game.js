'use strict';
/* =====================================================================
   REGGIE RACCOON 64
   Sections: CONFIG · INPUT · AUDIO · TEXTURES · SCENE & LEVEL ·
   REGGIE MODEL & ANIMATION · MARIO 64 PHYSICS CONTROLLER ·
   ENEMIES & PROJECTILES · CAMERA · HUD & GAME LOOP
   ===================================================================== */

/* =========================== CONFIG ================================== */
const CFG = {
  renderHeight: 360,            // internal resolution, upscaled for the soft 1996 look
  radius: 0.42, height: 1.5, step: 0.43,
  run: 9, accel: 38, decel: 34, airAccel: 16,
  gravity: 32, fallGravity: 40, maxFall: 34,
  jump: [11.8, 13.8, 17.2], tripleWindow: 0.28,
  coyote: 0.11, buffer: 0.14,
  longJump: { up: 9.2, speed: 16, gravity: 26 },
  sideFlip: { up: 16, speed: 5.5 },
  wallKick: { up: 13.8, speed: 9.5, window: 0.22 },
  dive: { speed: 13.5, up: 5 },
  ledge: { reach: 1.9, hang: 1.7, slow: 0.65, fast: 0.28 },
  maxHealth: 8, startLives: 3
};
const STAR_NAMES = ['THE CLIMB', '100 BOTTLECAPS', 'WHOLE PIE', 'BRUISER BEATDOWN', 'STOP, THIEF!'];
const STAR_HINTS = [
  'Scale the scrap mountain and ride the magnet to the crane.',
  'Grab 100 bottlecaps in one visit.',
  'Find all 8 pizza slices in one visit.',
  'Climb the tower. Beat the Junkyard Bruiser.',
  'A cat swiped a star. Run them down by the sinkhole.'
];

const V3 = THREE.Vector3;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const turnToward = (a, b, max) => a + clamp(angDiff(b, a), -max, max);

/* ---------- save data ---------- */
const SAVE_KEY = 'reggie64-save';
let stars = [false, false, false, false, false];
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (Array.isArray(s)) stars = stars.map((_, i) => !!s[i]); } catch (e) {}
const saveStars = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(stars)); } catch (e) {} };

/* =========================== INPUT =================================== */
const Input = {
  keys: {}, pressed: {}, mx: 0, my: 0, pad: false, prevPad: [],
  moveX: 0, moveY: 0, camX: 0, camY: 0, jumpHeld: false, crouchHeld: false
};
const KEYMAP = { Space: 'jump', KeyE: 'attack', ShiftLeft: 'crouch', ShiftRight: 'crouch', KeyC: 'crouch', Escape: 'pause', KeyP: 'pause', Enter: 'start', KeyM: 'mute' };
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'Enter' || e.code.startsWith('Arrow')) e.preventDefault();
  if (!Input.keys[e.code] && KEYMAP[e.code]) Input.pressed[KEYMAP[e.code]] = true;
  Input.keys[e.code] = true; Input.pad = false;
});
addEventListener('keyup', e => { Input.keys[e.code] = false; });
addEventListener('blur', () => { Input.keys = {}; });
addEventListener('mousemove', e => { if (document.pointerLockElement) { Input.mx += e.movementX; Input.my += e.movementY; } });
addEventListener('mousedown', e => {
  if (e.button !== 0 || Game.state !== 'play') return;
  Input.pressed.attack = true; lockPointer();
});
function lockPointer() {
  if (document.pointerLockElement || Input.pad) return;
  try { const p = document.body.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}

function pollInput() {
  const k = Input.keys;
  let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
  let y = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
  let camX = (k.KeyR ? 1 : 0) - (k.KeyQ ? 1 : 0), camY = 0;
  let jump = !!k.Space, crouch = !!(k.ShiftLeft || k.ShiftRight || k.KeyC);
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = [...pads].find(p => p && p.connected);
  if (gp) {
    const dz = v => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;
    const b = gp.buttons.map(q => q.pressed || q.value > 0.4);
    const edge = i => b[i] && !Input.prevPad[i];
    const lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
    if (b.some(Boolean) || lx || ly || rx) Input.pad = true;
    x += lx + (b[15] ? 1 : 0) - (b[14] ? 1 : 0);
    y += -ly + (b[12] ? 1 : 0) - (b[13] ? 1 : 0);
    camX += rx + (b[5] ? 1 : 0) - (b[4] ? 1 : 0); camY += ry;
    jump = jump || b[0]; crouch = crouch || b[1] || b[6] || b[7];
    if (edge(0)) Input.pressed.jump = true;
    if (edge(2) || edge(3)) Input.pressed.attack = true;
    if (edge(1) || edge(6) || edge(7)) Input.pressed.crouch = true;
    if (edge(9)) { Input.pressed.pause = true; Input.pressed.start = true; }
    if (edge(0)) Input.pressed.start = true;
    Input.prevPad = b;
  }
  const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
  Input.moveX = x; Input.moveY = y; Input.camX = camX; Input.camY = camY;
  Input.jumpHeld = jump; Input.crouchHeld = crouch;
}

/* =========================== AUDIO =================================== */
const Sound = {
  ctx: null, out: null, muted: false, musicT: 0, step: 0,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.out = this.ctx.createGain(); this.out.gain.value = 0.5; this.out.connect(this.ctx.destination);
      const n = this.ctx.sampleRate; this.noiseBuf = this.ctx.createBuffer(1, n, n);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(f0, f1, dur, type = 'square', vol = 0.18, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, freq, vol = 0.25, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + dur);
  },
  jump() { this.tone(300, 620, 0.14); },
  double() { this.tone(380, 780, 0.16); },
  triple() { this.tone(400, 900, 0.18); this.tone(600, 1300, 0.25, 'square', 0.14, 0.1); },
  longJump() { this.tone(220, 700, 0.3, 'sawtooth', 0.14); },
  whip() { this.noise(0.22, 900, 0.5); this.tone(500, 150, 0.2, 'triangle', 0.15); },
  dive() { this.noise(0.25, 500, 0.4); },
  pound() { this.tone(140, 30, 0.45, 'sawtooth', 0.35); this.noise(0.4, 150, 0.8); },
  land() { this.noise(0.07, 250, 0.2); },
  plink() { this.tone(1800, 300, 0.09, 'square', 0.2); this.noise(0.05, 3000, 0.4); },
  aim() { this.tone(880, 880, 0.06, 'square', 0.08); this.tone(880, 880, 0.06, 'square', 0.08, 0.6); },
  cap() { this.tone(1318, 1318, 0.07, 'square', 0.12); this.tone(1976, 1976, 0.16, 'square', 0.12, 0.06); },
  slice() { [660, 880, 1100].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', 0.22, i * 0.07)); },
  hurt() { this.tone(400, 90, 0.35, 'sawtooth', 0.22); },
  stomp() { this.tone(200, 600, 0.12, 'square', 0.2); this.noise(0.1, 400, 0.4); },
  hiss() { this.noise(0.3, 4500, 0.2); },
  crash() { this.noise(0.5, 300, 0.9); this.tone(90, 40, 0.4, 'square', 0.25); },
  die() { [500, 400, 300, 200].forEach((f, i) => this.tone(f, f * 0.8, 0.22, 'triangle', 0.25, i * 0.18)); },
  appear() { [523, 784, 1046, 1568].forEach((f, i) => this.tone(f, f, 0.25, 'triangle', 0.2, i * 0.1)); },
  fanfare() {
    [[523, 0], [523, .14], [523, .28], [659, .42], [784, .7], [659, .9], [784, 1.05], [1046, 1.3]].forEach(([f, t]) => {
      this.tone(f, f, t > 1.2 ? 0.8 : 0.18, 'square', 0.14, t); this.tone(f / 2, f / 2, 0.2, 'triangle', 0.2, t);
    });
  },
  // a tiny original chiptune loop
  music(dt, on) {
    if (!this.ctx || this.muted || !on) return;
    this.musicT -= dt; if (this.musicT > 0) return;
    this.musicT += 0.19; if (this.musicT < 0) this.musicT = 0.19;
    const bass = [110, 0, 165, 0, 131, 0, 196, 0, 98, 0, 147, 0, 123, 0, 165, 185];
    const lead = [440, 0, 523, 587, 0, 523, 440, 0, 392, 0, 440, 494, 0, 392, 330, 0, 440, 0, 523, 659, 0, 587, 523, 0, 494, 440, 392, 0, 440, 0, 0, 0];
    const b = bass[this.step % 16], l = lead[this.step % 32];
    if (b) this.tone(b, b, 0.17, 'triangle', 0.11);
    if (l && (this.step % 64) >= 16) this.tone(l, l, 0.14, 'square', 0.03);
    if (this.step % 4 === 2) this.noise(0.04, 6000, 0.08);
    this.step++;
  }
};

/* =========================== TEXTURES ================================ */
// Tiny canvases + bilinear filtering = the blurry 64-bit cartridge look.
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
let seed = 7;
const srand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function speckle(g, w, h, base, cols, n, s = 2) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[(srand() * cols.length) | 0]; g.fillRect((srand() * w) | 0, (srand() * h) | 0, 1 + srand() * s, 1 + srand() * s); }
}
const corrugated = (base, dark, light) => canvasTex(32, 32, (g) => {
  speckle(g, 32, 32, base, [dark, base], 40);
  for (let x = 0; x < 32; x += 8) { g.fillStyle = dark; g.fillRect(x, 0, 3, 32); g.fillStyle = light; g.fillRect(x + 4, 0, 2, 32); }
  for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(120,60,20,.55)'; g.fillRect(srand() * 32, 24 + srand() * 8, 1 + srand() * 3, 1 + srand() * 4); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 32, 2); g.fillRect(0, 30, 32, 2);
});
const planks = (base, gap) => canvasTex(32, 32, (g) => {
  speckle(g, 32, 32, base, ['#a0743f', '#7d5228', base], 90);
  g.fillStyle = gap; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 1); g.fillRect((y * 5 + 6) % 32, y, 1, 8); g.fillRect((y * 5 + 9) % 32, y + 3, 1, 1); }
});
const cloth = (base, alt) => canvasTex(16, 16, g => speckle(g, 16, 16, base, [alt, base], 50, 1));
const TX = {
  grass: canvasTex(64, 64, g => speckle(g, 64, 64, '#4f9a32', ['#3f8028', '#66b23e', '#57a536', '#7fbf4a', '#8a7a3a'], 620, 3)),
  dirt: canvasTex(64, 64, g => speckle(g, 64, 64, '#9a7248', ['#7d5a36', '#b08a5a', '#6e5236', '#a9906a'], 500, 3)),
  wood: planks('#916434', '#4a2e16'),
  crate: canvasTex(32, 32, g => {
    speckle(g, 32, 32, '#b08040', ['#94682f', '#c49450'], 80);
    g.strokeStyle = '#5a3a18'; g.lineWidth = 4; g.strokeRect(2, 2, 28, 28);
    g.beginPath(); g.moveTo(3, 3); g.lineTo(29, 29); g.stroke();
    g.fillStyle = '#2e2e2e'; [[3, 3], [28, 3], [3, 28], [28, 28]].forEach(p => g.fillRect(p[0], p[1], 2, 2));
  }),
  red: corrugated('#b0432f', '#7c2a1e', '#d0634a'),
  blue: corrugated('#2f6a9c', '#1d466a', '#4d8cc0'),
  green: corrugated('#4a7d52', '#2f5436', '#6b9e70'),
  yellow: corrugated('#cf9a22', '#946c14', '#eabc4c'),
  tin: corrugated('#9aa3a6', '#6c7477', '#c5ced0'),
  rust: canvasTex(32, 32, g => speckle(g, 32, 32, '#8a4a24', ['#6a3418', '#a86232', '#5c5450', '#b8743a', '#4a2a18'], 220, 3)),
  scrap: canvasTex(64, 64, g => {
    speckle(g, 64, 64, '#6e625a', ['#564a44', '#85786c', '#7a4628'], 500, 3);
    const c = ['#8a4a24', '#46708a', '#9aa3a6', '#8d3a30', '#56704a', '#c2a03a', '#3c3836'];
    for (let i = 0; i < 46; i++) {
      g.save(); g.translate(srand() * 64, srand() * 64); g.rotate(srand() * 3);
      const w = 4 + srand() * 12, h = 2 + srand() * 6;
      g.fillStyle = c[(srand() * c.length) | 0]; g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-w / 2, h / 2 - 1, w, 2); g.restore();
    }
  }),
  trailer: canvasTex(64, 64, g => {
    speckle(g, 64, 64, '#d9d3bd', ['#cbc4aa', '#e6e0cc'], 200);
    g.fillStyle = '#a89f86'; for (let y = 0; y < 64; y += 6) g.fillRect(0, y, 64, 1);
    g.fillStyle = '#3aa0a0'; g.fillRect(0, 40, 64, 6);
    g.fillStyle = '#5a4a3a'; g.fillRect(10, 12, 20, 18); g.fillStyle = '#ffd97a'; g.fillRect(12, 14, 7, 14); g.fillRect(21, 14, 7, 14);
  }),
  fence: canvasTex(32, 32, g => {
    speckle(g, 32, 32, '#7a5530', ['#634222', '#8c663c'], 120);
    g.fillStyle = '#2c1b0c'; for (let x = 0; x < 32; x += 8) g.fillRect(x, 0, 2, 32);
    g.fillStyle = '#4a3018'; g.fillRect(0, 6, 32, 3); g.fillRect(0, 24, 32, 3);
  }),
  concrete: canvasTex(32, 32, g => { speckle(g, 32, 32, '#8d8a84', ['#7c7972', '#a09d96', '#6c6a66'], 160); g.fillStyle = '#5c5a56'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); }),
  hazard: canvasTex(32, 32, g => {
    g.fillStyle = '#e8b818'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#222';
    for (let i = -32; i < 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, 0); g.lineTo(i + 40, 32); g.lineTo(i + 32, 32); g.fill(); }
  }),
  car: ['#b83a30', '#3a6ea8', '#6a8f58', '#c8a23c'].map(col => canvasTex(32, 32, g => {
    speckle(g, 32, 32, col, [col, col, '#7a4020', '#9a5a2a'], 45, 3);
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, 3, 32, 3); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 26, 32, 6);
  })),
  glass: canvasTex(32, 32, g => { g.fillStyle = '#2a3c4c'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#8fb8cc'; g.beginPath(); g.moveTo(4, 32); g.lineTo(18, 0); g.lineTo(26, 0); g.lineTo(12, 32); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 3; g.strokeRect(0, 0, 32, 32); }),
  tire: cloth('#26242a', '#3c3a42'),
  sludge: canvasTex(64, 64, g => { speckle(g, 64, 64, '#2a3318', ['#3b4a1c', '#1c2410', '#55702a'], 300, 6); for (let i = 0; i < 18; i++) { g.strokeStyle = '#8ab030'; g.beginPath(); g.arc(srand() * 64, srand() * 64, 1 + srand() * 3, 0, 7); g.stroke(); } }),
  fur: cloth('#8c8c94', '#73737c'), furDark: cloth('#2c2a30', '#3a3840'), white: cloth('#eeeae0', '#d8d4ca'),
  shirt: cloth('#d42c28', '#b42220'), shorts: cloth('#33363f', '#272a32'), cap: cloth('#1c1c22', '#2a2a32'),
  shoe: cloth('#e8e4da', '#cfcac0'), sole: cloth('#c0392b', '#a02f23'), skin: cloth('#d9a47a', '#c89068'),
  denim: cloth('#3d5a86', '#2f486e'), boot: cloth('#5a3a22', '#48301c'),
  flannel: canvasTex(32, 32, g => {
    g.fillStyle = '#a83228'; g.fillRect(0, 0, 32, 32); g.fillStyle = 'rgba(20,20,20,.5)';
    for (let i = 0; i < 32; i += 8) { g.fillRect(i, 0, 4, 32); g.fillRect(0, i, 32, 4); }
    g.fillStyle = 'rgba(255,230,180,.45)'; for (let i = 2; i < 32; i += 16) { g.fillRect(i, 0, 1, 32); g.fillRect(0, i, 32, 1); }
  }),
  catO: canvasTex(16, 16, g => { speckle(g, 16, 16, '#d88a34', ['#c87a28', '#e09a44'], 30, 1); g.fillStyle = '#8a4a18'; for (let x = 1; x < 16; x += 5) g.fillRect(x, 0, 2, 16); }),
  rat: cloth('#6e5e54', '#5c4e46'), pink: cloth('#d89090', '#c87c7c'),
  cheese: canvasTex(32, 32, g => { speckle(g, 32, 32, '#f4c23c', ['#e8a828', '#ffd65c'], 90, 3); g.fillStyle = '#c23a22'; [[8, 8], [22, 14], [10, 24], [25, 27]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 4, 0, 7); g.fill(); }); }),
  crust: cloth('#c88a40', '#a86c28')
};
const matCache = new Map();
function mat(tex, color = 0xffffff, opts = {}) {
  const key = tex.uuid + color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshLambertMaterial(Object.assign({ map: tex, color }, opts)));
  return matCache.get(key);
}
const flat = color => new THREE.MeshLambertMaterial({ color });

/* ---------- geometry helpers ---------- */
// Box whose texture tiles by world size, with darkened lower vertices (cheap baked shading).
function boxGeo(w, h, d, tile = 2, shade = 0.62) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const su = ax > 0.5 ? d : w, sv = ay > 0.5 ? d : h;
    if (tile) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(su / tile)), uv.getY(i) * Math.max(1, Math.round(sv / tile)));
    const v = n.getY(i) > 0.5 ? 1 : p.getY(i) < 0 ? shade : 0.96;
    col.set([v, v, v], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
function wedgeGeo(w, h, d) { // slope rising toward -z
  const x = w / 2, z = d / 2;
  const A = [-x, 0, z], B = [x, 0, z], C = [x, 0, -z], D = [-x, 0, -z], E = [-x, h, -z], F = [x, h, -z];
  const pos = [], uv = [], col = [];
  const tri = (a, b, c, ua, ub, uc) => { [a, b, c].forEach(v => { pos.push(...v); const s = v[1] > 0 ? 1 : 0.72; col.push(s, s, s); }); uv.push(...ua, ...ub, ...uc); };
  const U = w / 2, V = Math.hypot(h, d) / 2;
  tri(A, B, F, [0, 0], [U, 0], [U, V]); tri(A, F, E, [0, 0], [U, V], [0, V]);
  tri(C, D, E, [0, 0], [U, 0], [U, h / 2]); tri(C, E, F, [0, 0], [U, h / 2], [0, h / 2]);
  tri(B, C, F, [0, 0], [d / 2, 0], [d / 2, h / 2]); tri(D, A, E, [0, 0], [d / 2, 0], [0, h / 2]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/* ======================== SCENE & LEVEL ============================== */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, 0.3, 600);
function resize() {
  renderer.setPixelRatio(Math.min(1, CFG.renderHeight / innerHeight));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const hemi = new THREE.HemisphereLight(0xbcd8ff, 0x9a6a48, 1.55);
const sun = new THREE.DirectionalLight(0xffc680, 2.1);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 140 });
sun.shadow.bias = -0.0015; sun.shadow.normalBias = 0.04;
scene.add(hemi, sun, sun.target);
scene.fog = new THREE.Fog(0xf0a878, 60, 190);

// dusk sky dome with painted clouds and a ring of low hills
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 16, 12), new THREE.MeshBasicMaterial({
  side: THREE.BackSide, fog: false, depthWrite: false,
  map: canvasTex(256, 128, g => {
    const gr = g.createLinearGradient(0, 0, 0, 72);
    gr.addColorStop(0, '#2c3a8c'); gr.addColorStop(0.5, '#8a68b0'); gr.addColorStop(0.8, '#f08a64'); gr.addColorStop(1, '#ffd08a');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 70; i++) {
      const x = srand() * 256, y = 24 + srand() * 34;
      g.fillStyle = srand() > 0.5 ? 'rgba(255,205,170,.45)' : 'rgba(255,170,160,.35)';
      for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + j * 5, y + srand() * 2, 6 + srand() * 8, 2 + srand() * 2, 0, 0, 7); g.fill(); }
    }
    const hills = (col, base, a, f) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 128); for (let x = 0; x <= 256; x += 4) g.lineTo(x, base - Math.abs(Math.sin(x / 256 * Math.PI * f)) * a); g.lineTo(256, 128); g.fill(); };
    hills('#7a5478', 70, 8, 7); hills('#4a3c58', 73, 6, 12); g.fillStyle = '#4a3c58'; g.fillRect(0, 73, 256, 55);
  })
}));
scene.add(sky);

let World = null;
function newWorld() {
  return { group: new THREE.Group(), solids: [], statics: new Map(), caps: [], slices: [], enemies: [], pellets: [], effects: [], movers: [], stars: [], spawn: new V3(), spawnYaw: Math.PI, capCount: 0, sliceCount: 0 };
}
function addStatic(geo, material) {
  if (!World.statics.has(material)) World.statics.set(material, []);
  World.statics.get(material).push(geo);
}
function flushStatics() { // merge geometry per material to keep draw calls low
  for (const [m, list] of World.statics) {
    const mesh = new THREE.Mesh(THREE.mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g)), m);
    mesh.castShadow = mesh.receiveShadow = true; World.group.add(mesh);
  }
  World.statics.clear();
}
const vmat = (tex, color) => mat(tex, color, { vertexColors: true });

// A solid block: centre x/z, bottom y, size. Returns its collision record.
function block(x, y, z, w, h, d, tex, opts = {}) {
  const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h };
  if (!opts.ghost) World.solids.push(s);
  if (tex) { const g = boxGeo(w, h, d, opts.tile || 2); g.translate(x, y + h / 2, z); addStatic(g, vmat(tex)); }
  return s;
}
// Ramp: dir is the side that is high: '-z', '+z', '-x', '+x'
function ramp(x, y, z, w, h, d, dir, tex) {
  World.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ramp: dir });
  const along = dir[1] === 'x';
  const g = wedgeGeo(along ? d : w, h, along ? w : d);
  g.rotateY({ '-z': 0, '+z': Math.PI, '-x': Math.PI / 2, '+x': -Math.PI / 2 }[dir]);
  g.translate(x, y, z); addStatic(g, vmat(tex));
}
function deco(geo, tex, x, y, z, ry = 0, rz = 0) {
  if (rz) geo.rotateZ(rz); geo.rotateY(ry); geo.translate(x, y, z);
  if (!geo.attributes.color) geo.setAttribute('color', new THREE.Float32BufferAttribute(new Array(geo.attributes.position.count * 3).fill(1), 3));
  addStatic(geo, vmat(tex));
}
function car(x, z, tex, alongX = true, y = 0) {
  const w = alongX ? 4.4 : 2.2, d = alongX ? 2.2 : 4.4;
  block(x, y + 0.35, z, w, 0.8, d, tex, { ghost: true, tile: 3 }); World.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + 1.15 });
  block(x + (alongX ? -0.3 : 0), y + 1.15, z + (alongX ? 0 : -0.3), alongX ? 2.2 : 2, 0.85, alongX ? 2 : 2.2, TX.glass, { tile: 2 });
  deco(boxGeo(alongX ? 2.3 : 2.1, 0.12, alongX ? 2.1 : 2.3), tex, x + (alongX ? -0.3 : 0), y + 2.0, z + (alongX ? 0 : -0.3));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const t = new THREE.CylinderGeometry(0.48, 0.48, 0.34, 8); t.rotateX(alongX ? Math.PI / 2 : 0); if (!alongX) t.rotateZ(Math.PI / 2);
    deco(t, TX.tire, x + sx * (alongX ? 1.45 : 1.05), y + 0.46, z + sz * (alongX ? 1.05 : 1.45));
  }
}
function crate(x, z, size, y = 0) { block(x, y, z, size, size, size, TX.crate, { tile: size }); }
function dumpster(x, z) {
  block(x, 0, z, 3, 1.5, 1.8, TX.green);
  deco(boxGeo(3.1, 0.14, 1.9), TX.tin, x, 1.55, z);
}
function barrel(x, z, y = 0) {
  World.solids.push({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.6, z1: z + 0.6, y0: y, y1: y + 1.4 });
  deco(new THREE.CylinderGeometry(0.65, 0.65, 1.4, 8), TX.rust, x, y + 0.7, z);
}
function tireStack(x, z, n) {
  World.solids.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.7, z1: z + 0.7, y0: 0, y1: n * 0.42 });
  for (let i = 0; i < n; i++) { const t = new THREE.TorusGeometry(0.5, 0.26, 5, 9); t.rotateX(Math.PI / 2); deco(t, TX.tire, x, 0.22 + i * 0.42, z); }
}

/* ---------- collision queries ---------- */
function topAt(s, x, z) {
  if (!s.ramp) return s.y1;
  const a = s.ramp;
  let t = a[1] === 'z' ? (z - s.z0) / (s.z1 - s.z0) : (x - s.x0) / (s.x1 - s.x0);
  if (a[0] === '-') t = 1 - t;
  return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
}
function groundAt(x, y, z, r = CFG.radius * 0.7) {
  let h = -Infinity, hit = null;
  for (const s of World.solids) {
    const cx = clamp(x, s.x0, s.x1), cz = clamp(z, s.z0, s.z1);
    if ((x - cx) ** 2 + (z - cz) ** 2 > r * r) continue;
    const t = topAt(s, cx, cz);
    if (t <= y + CFG.step && t > h) { h = t; hit = s; }
  }
  return { h, s: hit };
}
// push a vertical cylinder out of walls; returns the wall normal if it touched one
function pushOut(p, r, h) {
  let n = null;
  for (const s of World.solids) {
    if (s.y0 >= p.y + h || s.y1 <= p.y + CFG.step) continue;
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r || topAt(s, cx, cz) <= p.y + CFG.step) continue;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2); n = { x: dx / d, z: dz / d };
      p.x = cx + n.x * r; p.z = cz + n.z * r;
    } else {
      const f = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      p.x += f[1] * (f[0] + r); p.z += f[2] * (f[0] + r); n = { x: f[1], z: f[2] };
    }
  }
  return n;
}
function rayBlocked(a, b) { // fraction along a->b of the first solid hit (1 = clear)
  const o = [a.x, a.y, a.z], d = [b.x - a.x, b.y - a.y, b.z - a.z];
  let best = 1;
  for (const s of World.solids) {
    if (s.ramp) continue;
    const lo = [s.x0, s.y0, s.z0], hi = [s.x1, s.y1, s.z1];
    let t0 = 0, t1 = best, ok = true;
    for (let i = 0; i < 3 && ok; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo[i] || o[i] > hi[i]) ok = false; continue; }
      let u = (lo[i] - o[i]) / d[i], v = (hi[i] - o[i]) / d[i];
      if (u > v) [u, v] = [v, u];
      t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) ok = false;
    }
    if (ok && t0 > 0.001) best = Math.min(best, t0);
  }
  return best;
}

/* ---------- collectibles ---------- */
const capSide = canvasTex(32, 32, g => {
  g.fillStyle = '#d8dce4'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(16, 16, 11, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 16px Arial'; g.textAlign = 'center'; g.fillText('R', 16, 22);
}, false);
const capGeo = (() => { const g = new THREE.CylinderGeometry(0.34, 0.38, 0.12, 10); g.rotateX(Math.PI / 2); return g; })();
const capMats = [flat(0xe8c040), new THREE.MeshLambertMaterial({ map: capSide, emissive: 0x333333 }), new THREE.MeshLambertMaterial({ map: capSide, emissive: 0x333333 })];
function addCap(x, z, y) {
  if (y === undefined) { const g = groundAt(x, 40, z, 0.2).h; y = (g === -Infinity ? 0 : g) + 0.7; }
  for (const s of World.solids) if (!s.ramp && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < s.y1) y = s.y1 + 0.7;
  const m = new THREE.Mesh(capGeo, capMats); m.position.set(x, y, z); World.group.add(m);
  const c = { m, live: true }; World.caps.push(c); return c;
}
function capLine(x0, z0, x1, z1, n, y0, y1, arc = 0) {
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const y = y0 === undefined ? undefined : lerp(y0, y1 === undefined ? y0 : y1, t) + Math.sin(t * Math.PI) * arc;
    addCap(lerp(x0, x1, t), lerp(z0, z1, t), y);
  }
}
function capRing(x, z, r, n, y) { for (let i = 0; i < n; i++) addCap(x + Math.cos(i / n * 6.283) * r, z + Math.sin(i / n * 6.283) * r, y); }
function addSlice(x, y, z) {
  const g = new THREE.Group();
  const shape = new THREE.Shape(); shape.moveTo(0, -0.6); shape.lineTo(0.45, 0.4); shape.quadraticCurveTo(0, 0.62, -0.45, 0.4); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false }); geo.translate(0, 0, -0.07);
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: TX.cheese, emissive: 0x443300 })));
  const crustM = new THREE.Mesh(boxGeo(0.95, 0.17, 0.24, 0), mat(TX.crust)); crustM.position.y = 0.45; g.add(crustM);
  g.position.set(x, y, z); World.group.add(g); World.slices.push({ m: g, live: true });
}
const starShape = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + Math.PI / 2, r = i % 2 ? 0.5 : 1.1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath(); return s;
})();
function starMesh(got) {
  const geo = new THREE.ExtrudeGeometry(starShape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.2, bevelSegments: 1 });
  geo.translate(0, 0, -0.1);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial(got ? { color: 0x60a0ff, emissive: 0x102860, transparent: true, opacity: 0.6, flatShading: true } : { color: 0xffd428, emissive: 0x7a5200, flatShading: true }));
  for (const x of [-0.17, 0.17]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.72), flat(0x141008)); e.position.set(x, 0.08, 0); m.add(e); }
  m.castShadow = true; return m;
}
function addStar(i, x, y, z) {
  const m = starMesh(stars[i]); m.position.set(x, y, z); World.group.add(m);
  World.stars.push({ i, m, y, live: true, delay: 0 });
}

/* ---------- level: hub (Reggie's den) ---------- */
function signTexture(lines, bg = '#5a3a1c') {
  return canvasTex(128, 64, g => {
    g.fillStyle = bg; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#2a1808'; g.lineWidth = 5; g.strokeRect(0, 0, 128, 64);
    g.fillStyle = '#ffe070'; g.textAlign = 'center';
    lines.forEach((l, i) => { g.font = 'bold ' + (i ? 13 : 17) + 'px Arial'; g.fillText(l, 64, 27 + i * 21); });
  }, false);
}
function sign(x, y, z, lines, w = 4, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: signTexture(lines) }));
  m.position.set(x, y, z); m.rotation.y = ry; World.group.add(m);
}
function buildHub() {
  World = newWorld();
  World.spawn.set(0, 0, 7);
  block(0, -2, 0, 28, 2, 28, TX.dirt, { tile: 4 });
  block(0, 0, -14.5, 30, 7, 1, TX.fence, { tile: 3 }); block(0, 0, 14.5, 30, 7, 1, TX.fence, { tile: 3 });
  block(-14.5, 0, 0, 1, 7, 28, TX.fence, { tile: 3 }); block(14.5, 0, 0, 1, 7, 28, TX.fence, { tile: 3 });
  // trailer doorway into level 1
  block(-4, 0, -11, 4, 5, 3, TX.trailer, { tile: 5 }); block(4, 0, -11, 4, 5, 3, TX.trailer, { tile: 5 });
  block(0, 3.6, -11, 4, 1.4, 3, TX.trailer, { tile: 5 }); block(0, 0, -12.6, 4, 3.6, 0.4, TX.wood);
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.6), new THREE.MeshBasicMaterial({
    map: canvasTex(64, 64, g => { for (let r = 46; r > 0; r -= 5) { g.fillStyle = `hsl(${30 + r * 3},90%,${70 - r}%)`; g.beginPath(); g.arc(32, 32, r, 0, 7); g.fill(); } g.fillStyle = '#ffd428'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; g.fillText('1', 32, 46); }, false),
    transparent: true, opacity: 0.92
  }));
  portal.position.set(0, 1.8, -11.6); World.group.add(portal); World.portal = portal;
  sign(0, 6, -9.45, ['TRAILER PARK', '& SCRAPYARD'], 4.4);
  // star shelf: five pedestals
  STAR_NAMES.forEach((name, i) => {
    const x = -8 + i * 4, z = -3;
    if (i === 2) return pedestal(12, 2, i);
    pedestal(x, z, i);
  });
  function pedestal(x, z, i) {
    block(x, 0, z, 1.4, 1, 1.4, TX.concrete);
    const m = starMesh(!stars[i]); m.scale.setScalar(0.6); m.position.set(x, 1.9, z); World.group.add(m);
    if (!stars[i]) { m.material.color.set(0x555560); m.material.emissive.set(0); }
    World.movers.push({ update: (t) => { m.rotation.y = stars[i] ? t * 1.6 : 0; } });
    sign(x, 0.55, z + 0.72, [STAR_NAMES[i].split(' ')[0], STAR_NAMES[i].split(' ').slice(1).join(' ')], 1.3);
  }
  crate(-11, 8, 2); crate(-11, 5.8, 1.6); car(9, 9, TX.car[1]); tireStack(11, -8, 3); barrel(-12, -8); barrel(-10.6, -8.6);
  sign(-13.9, 3, 0, ['REGGIE\'S DEN', 'walk in door 1'], 5, Math.PI / 2);
  flushStatics();
}

/* ---------- level 1: Trailer Park & Scrapyard ---------- */
function buildLevel() {
  World = newWorld();
  World.spawn.set(0, 0, 42);

  // ground, with a sinkhole at x 14..40, z -36..-16
  const ground = (x0, x1, z0, z1, tex) => block((x0 + x1) / 2, -12, (z0 + z1) / 2, x1 - x0, 12, z1 - z0, tex, { tile: 6 });
  ground(-50, 14, -50, 50, TX.grass); ground(14, 40, -50, -36, TX.dirt); ground(14, 40, -16, 50, TX.grass); ground(40, 50, -50, 50, TX.dirt);
  const sludge = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), new THREE.MeshBasicMaterial({ map: TX.sludge }));
  TX.sludge.repeat.set(5, 4); sludge.rotation.x = -Math.PI / 2; sludge.position.set(27, -6, -26); World.group.add(sludge);
  World.movers.push({ update: t => { TX.sludge.offset.set(t * 0.03, Math.sin(t * 0.4) * 0.1); } });
  for (let x = 15; x < 40; x += 4) { deco(boxGeo(2, 0.03, 0.6), TX.hazard, x + 0.5, 0.02, -15.6); deco(boxGeo(2, 0.03, 0.6), TX.hazard, x + 0.5, 0.02, -36.4); }
  // dirt paths
  deco(boxGeo(5, 0.02, 34, 5), TX.dirt, 0, 0.015, 27); deco(boxGeo(40, 0.02, 4, 4), TX.dirt, 2, 0.02, 12);

  // perimeter walls
  block(0, 0, -50.5, 102, 7, 1, TX.tin, { tile: 4 }); block(0, 0, 50.5, 102, 7, 1, TX.fence, { tile: 4 });
  block(-50.5, 0, 0, 1, 7, 100, TX.fence, { tile: 4 }); block(50.5, 0, 0, 1, 7, 100, TX.tin, { tile: 4 });
  // junk skyline outside the walls
  for (let i = 0; i < 44; i++) {
    const side = i % 4, t = -46 + srand() * 92, far = 54 + srand() * 8, h = 6 + srand() * 8;
    const x = side < 2 ? t : (side === 2 ? -far : far), z = side < 2 ? (side ? far : -far) : t;
    deco(boxGeo(5 + srand() * 6, h, 5 + srand() * 4, 6), [TX.scrap, TX.scrap, TX.rust, TX.red, TX.blue][i % 5], x, h / 2 - 1, z, srand());
  }

  /* --- central tower with Bruiser arena on the roof --- */
  block(0, 0, 0, 12, 14, 12, TX.scrap, { tile: 6 });
  deco(boxGeo(12.4, 0.5, 12.4, 2), TX.hazard, 0, 13.7, 0);
  [[-6, 9, 1.7], [-0.5, 8.3, 3.5], [5, 8.3, 5.3], [8.3, 3.2, 7.1], [8.3, -2.8, 8.9], [8, -8, 10.7], [2, -8.3, 12.4]].forEach(([x, z, top], i) => {
    block(x, top - 0.6, z, 3.2, 0.6, 3.2, i % 2 ? TX.tin : TX.wood);
    if (top > 2) deco(boxGeo(0.35, top - 0.6, 0.35), TX.rust, x, (top - 0.6) / 2, z);
    addCap(x, z, top + 0.7);
  });

  /* --- scrap mountain + crane (The Climb) --- */
  block(-30, 0, -28, 20, 3, 20, TX.scrap, { tile: 5 });
  ramp(-25.5, 0, -14, 5, 3, 8, '-z', TX.wood);
  block(-31, 3, -30, 14, 3, 14, TX.scrap, { tile: 5 });
  crate(-22.7, -28, 1.5, 3);
  block(-33, 6, -32, 8, 3, 8, TX.scrap, { tile: 5 });
  crate(-27.8, -31, 1.5, 6);
  block(-33, 10.2, -25.5, 3, 0.6, 3, TX.tin); deco(boxGeo(0.3, 4.2, 0.3), TX.rust, -33, 8.1, -24.5);
  block(-27.5, 12, -23.5, 3, 0.6, 3, TX.wood); deco(boxGeo(0.3, 9, 0.3), TX.rust, -27.5, 7.5, -23);
  // swinging electromagnet (moving platform)
  const magnet = { x0: -24, x1: -20, z0: -25.5, z1: -21.5, y0: 13.2, y1: 13.8 };
  World.solids.push(magnet);
  const magM = new THREE.Group();
  const disc = new THREE.Mesh(boxGeo(4, 0.6, 4), vmat(TX.hazard)); disc.castShadow = disc.receiveShadow = true;
  const cable = new THREE.Mesh(boxGeo(0.14, 9, 0.14), vmat(TX.tire)); cable.position.y = 4.8; magM.add(disc, cable); World.group.add(magM);
  magnet.update = t => {
    const cx = -18.2 + Math.sin(t * 0.85) * 4.7, dx = cx - (magnet.x0 + 2);
    magnet.x0 += dx; magnet.x1 += dx; magnet.dx = dx; magM.position.set(cx, 13.5, -23.5);
  };
  World.movers.push(magnet);
  block(-7.5, 0, -24, 1.4, 14, 1.4, TX.yellow); block(-7.5, 14, -23.5, 6, 0.5, 6, TX.yellow);
  deco(boxGeo(30, 0.7, 0.7), TX.yellow, -19, 23, -23.5); deco(boxGeo(0.8, 8.6, 0.8), TX.yellow, -6, 18.8, -23.5);
  deco(boxGeo(2.4, 2, 2.4), TX.glass, -4, 22, -23.5); deco(boxGeo(3, 2.2, 2), TX.concrete, -2, 23, -23.5);
  addStar(0, -8.4, 16.2, -23.5);

  /* --- house trailer and porch --- */
  block(33, 0, 12, 14, 4.5, 8, TX.trailer, { tile: 6 });
  deco(boxGeo(14.6, 0.3, 8.6), TX.tin, 33, 4.55, 12);
  block(33, 0, 19, 14, 1.2, 6, TX.wood);
  block(33, 0, 22.4, 6, 0.8, 0.8, TX.wood); block(33, 0, 23.2, 6, 0.4, 0.8, TX.wood);
  for (const x of [26.3, 30, 36, 39.7]) deco(boxGeo(0.25, 2.6, 0.25), TX.wood, x, 2.5, 21.8);
  deco(boxGeo(14.2, 0.2, 0.3), TX.wood, 33, 3.8, 21.8);
  block(37, 1.2, 20, 1.4, 1.3, 1.4, TX.crate, { tile: 1.4 });
  crate(24.6, 12, 2.4); barrel(24.6, 9.5);
  // ramp up to a lookout deck
  ramp(20, 0, 3, 4, 3, 8, '-z', TX.wood);
  block(20, 2.4, -4, 6, 0.6, 6, TX.wood); deco(boxGeo(0.4, 2.4, 0.4), TX.rust, 18, 1.2, -6); deco(boxGeo(0.4, 2.4, 0.4), TX.rust, 22, 1.2, -6);
  block(28, 4.4, -5, 4, 0.5, 4, TX.tin); deco(boxGeo(0.4, 4.4, 0.4), TX.rust, 28, 2.2, -5);
  block(36, 6, -6, 4, 0.5, 4, TX.tin); deco(boxGeo(0.4, 6, 0.4), TX.rust, 36, 3, -6);

  /* --- shipping container alley (wall kicks) --- */
  block(-30, 0, 10, 12, 3.2, 4, TX.red, { tile: 3.2 }); block(-30, 0, 18, 12, 3.2, 4, TX.blue, { tile: 3.2 });
  block(-33, 3.2, 10, 6, 3.2, 4, TX.green, { tile: 3.2 }); block(-33, 3.2, 18, 6, 3.2, 4, TX.yellow, { tile: 3.2 });
  block(-33, 6.4, 10, 6, 3.2, 4, TX.blue, { tile: 3.2 }); block(-33, 6.4, 18, 6, 3.2, 4, TX.red, { tile: 3.2 });
  car(-20.5, 10, TX.car[0], false); crate(-22.8, 18, 1.6);
  block(-44, 0, 26, 6, 6, 3, TX.concrete, { tile: 3 }); block(-44, 0, 31.5, 6, 9, 3, TX.concrete, { tile: 3 });

  /* --- junk cars, clutter --- */
  car(-12, 24, TX.car[2]); car(-12, 24, TX.car[3], true, 2.05); car(-6, 30, TX.car[1], false);
  car(14, 34, TX.car[0]); car(20, 37, TX.car[2], false); car(-38, -2, TX.car[3]); car(44, 34, TX.car[1], false);
  dumpster(16, 26); dumpster(-14, -40); dumpster(-40, 40);
  tireStack(8, 20, 2); tireStack(10, 19, 4); tireStack(-18, 36, 3);
  barrel(-9, 14); barrel(10, -12); barrel(11.4, -12.6); barrel(45, 2);
  crate(-24, 32, 2); crate(-26.4, 32, 2); crate(-25.2, 32, 2, 2); crate(-22, 34, 1.4);

  /* --- sinkhole stepping stones --- */
  for (const [x, c] of [[18, TX.tin], [27, TX.car[0]], [36, TX.tin]]) {
    block(x, -0.3, -26, 3.4, 0.8, 3.4, c); deco(boxGeo(1, 6, 1), TX.rust, x, -3.3, -26);
  }

  /* --- bottlecaps --- */
  capLine(0, 38, 0, 16, 10); capRing(0, 30, 6, 10); capLine(-10, 12, 16, 12, 9);
  capLine(-30, 14, -30, 14, 1, 1); capLine(-35, 14, -25, 14, 6, 1, 1, 2);
  capLine(-12, 24, -12, 24, 1, 5.2); capRing(-12, 24, 3.4, 6);
  capLine(-25.5, -11, -25.5, -17, 4); capRing(-30, -28, 8.6, 10, 3.8);
  capRing(-33, -32, 2.6, 5, 9.8); capLine(-22, -23.5, -14, -23.5, 4, 15.4);
  capLine(20, 5, 20, -4, 5); capLine(23.5, -4.5, 25.5, -5, 2, 4.8, 5.6, 0.6); capLine(31, -5.5, 33, -5.8, 2, 6.4, 7, 0.8);
  capLine(14.5, -26, 39.5, -26, 9, 1.3, 1.3, 1.8);
  capLine(28, 18, 38, 18, 5); capRing(33, 12, 3, 6, 5.4);
  capLine(-44, 0, -44, -44, 8); capLine(44, -10, 44, -44, 7); capLine(30, -44, -2, -44, 8);
  capRing(0, 0, 3.8, 6, 14.8);

  /* --- eight pizza slices --- */
  addSlice(-34, 10.6, 10);    // top of the container chimney
  addSlice(-44, 10.2, 31.5);  // wall-kick pillars
  addSlice(36, 7.6, -6);      // high lookout
  addSlice(27, 1.6, -26);     // sinkhole middle stone
  addSlice(33, 5.6, 9);       // trailer roof
  addSlice(-38, 4, -20);      // hidden ledge of the scrap mountain
  addSlice(-12, 6.2, 24);     // above stacked cars
  addSlice(8.3, 10, 3);       // out over the tower ledges

  /* --- enemies --- */
  World.enemies.push(new Plinker(30, 1.2, 19.5, 28, 38));
  World.enemies.push(new Plinker(-27, 3.2, 18, -29, -25));
  World.enemies.push(new Plinker(44, 0, -14, 43, 47));
  World.enemies.push(new Plinker(-31, 3, -21.5, -35, -27));
  for (const [t, x, z] of [['cat', 16, 30], ['rat', 12, 24], ['rat', 19, 23], ['cat', -14, -36], ['rat', -9, -39], ['rat', -18, -39], ['cat', -38, 36], ['rat', -41, 34], ['rat', 6, -24], ['cat', -14, 4]])
    World.enemies.push(new Critter(t, x, z));
  World.enemies.push(new Bruiser(0, 14, -2));
  World.enemies.push(new Thief());
  flushStatics();
}
