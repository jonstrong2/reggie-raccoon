'use strict';
/* =====================================================================
   REGGIE RACCOON 64
   Sections: CONFIG · INPUT · AUDIO · TEXTURES · SCENE & LEVEL ·
   REGGIE MODEL & ANIMATION · PLATFORMING CONTROLLER ·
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
const STAR_NAMES = ['THE CLIMB', '100 BOTTLECAPS', 'WHOLE PIE', 'BRUISER BEATDOWN', 'STOP, THIEF!', 'TURN IT UP', 'BIG STINKY', 'THE DEEP DIVE', 'THE BIG FLUSH', '100 BOTTLECAPS',
  'BRAIN FREEZE', 'SHAKE IT UP', 'SOME ASSEMBLY REQUIRED', 'UNDER THE ICE', 'TEA TRAY DOWNHILL',
  'PIZZA NIGHT', 'KING OF TRASHMORE', 'PLOWED', 'MAGNET RIDE', 'CRUSHED IT',
  'HELL PEPPERS', 'LONG HAUL', 'SIGN OF THE BEAST', 'KITCHEN NIGHTMARE', 'HIGHWAY TO HELL',
  'LIGHT THE LAMP', "DEAD MAN'S CARGO", 'HOLD ON TIGHT', 'TAKE OUT THE TRASH', '8 BLACK PEARLS',
  'REPO MAN', 'RAT RACE', '100 BOTTLECAPS', '100 BOTTLECAPS', '100 BOTTLECAPS', '100 BOTTLECAPS',
  'MIND THE GAP', 'OFF THE DEEP END', 'WATCH YOUR STEP', 'BUCKET LIST', 'CLUB GRUNK', '100 BOTTLECAPS', 'EVICTION NOTICE', 'PRODUCT RECALL', 'HIGH ROLLER', 'STREET SWEEPER', 'FULL OF HOT AIR',
  'STREETFIGHT', 'RINSE CYCLE', 'LOST AND FOUND', 'BOILING POINT', 'TOP SHELF', 'THE ONE THAT GOT AWAY'
];
const STAR_HINTS = [
  'Scale the scrap mountain and ride the magnet to the crane.',
  'Bonus! Grab 100 bottlecaps in one visit.',
  'Find all 8 pizza slices in one visit.',
  'Climb the tower. Beat the Junkyard Bruiser.',
  'A cat swiped a golden lid. Run them down by the sinkhole.',
  'Open the 3 red valves, then swim up the big glass tube.',
  'Beat the squid on the floating deck.',
  'Reach the drain at the bottom of the squid pool.',
  'Ride the sludge slide from the top of the Junction.',
  'Bonus! Grab 100 bottlecaps in one visit.',
  'Climb the mountain. Make the yeti headbutt his own ice.',
  'Grab the 5 pink gems on the floating islands while the globe shakes.',
  'A very polite snowman was built upside down. Find his hat, nose and arm.',
  'Down one fishing hole, up inside the igloo. Do not dawdle.',
  'Ride the tea tray from the summit to the village. Beat the avalanche.',
  'Find all 8 pizza slices in one visit.',
  'Get to the very top of Mt. Trashmore.',
  'The Rat King stole a plow. Stomp the button on its roof.',
  'Bounce up Tire Hill and catch the crane to the tower.',
  'Run the compactor by the front gate. Do not stop underneath.',
  'Find all 8 habanero hell peppers in one visit. Some of them are moving.',
  'Ride the trucks one full lap without touching the ground.',
  'Climb the giant neon sign on the diner roof.',
  'Get through the diner kitchen. Mind the fryers.',
  'Honk the horn in the truck graveyard, then stomp the engine of the Devil\'s rig.',
  'Climb the old lighthouse and wake it up.',
  'A pirate ship was lost here. The light knows the way in.',
  'Make a new friend, hang on, and take him through 6 rings.',
  'He bites first. Give him something better to chew on, then bop him.',
  'Find all 8 black pearls in one visit.',
  'A tow truck is hauling off a trailer with a lid on the roof. Get on it.',
  'A rat in the Junction bets you are slow. Beat him round the pipes.',
  ...Array(4).fill('Bonus! Grab 100 bottlecaps in one visit.'),
  'Jump the stones on the bottom floor to the island under the falls.',
  'Something huge sits at the bottom of the lake. See what it is holding.',
  'One room has no door. Drop in, and beat everyone buried there.',
  'Ride the buckets over the void and jump at the right moment.',
  'Stomp your way down to the cave beast. Get his club stuck in a pillar.',
  'Bonus! Grab 100 bottlecaps in one visit.',
  'The run-down rental has a broken window round the back. Something in there keeps having babies.',
  'The big pop machine down the road is chained up. Free it, hit it, and shut the factory down.',
  'It hangs over the giant halfpipe. Crouch into the ramp for the biggest jump you have got.',
  'A hundred bottlecaps in one visit to your own street.',
  'He wears a crown he never earned. Wait until he runs out of puff, get on top, and butt stomp a patch.',
  'At the end of the pound waits a man with an axe. Make him miss, then hit him while it is stuck. Four times.',
  'The wash room is off the long hallway. Climb the tubs and pipes to the top.',
  'Lost and found is off the long run of cracking squares. It is a lot of cabinets.',
  'The boiler room is next to the kennels. All the way down. Then back.',
  'Top shelf in the vet room. Mind the patients.',
  'In the kennels there is a tin ledge off to the side of the swinging cages.'
];
// Each level's five goals and its bonus lid, by their place in the save. New ones go on the end of the lists above, so old saves still line up.
const LEVEL_LIDS = { 1: [0, 30, 2, 3, 4, 1], 2: [5, 6, 7, 8, 31, 9], 3: [10, 11, 12, 13, 14, 32], 4: [15, 16, 17, 18, 19, 33], 5: [20, 21, 22, 23, 24, 34], 6: [25, 26, 27, 28, 29, 35], 7: [36, 37, 38, 39, 40, 41], 8: [42], 9: [43], 10: [44], 11: [46], 12: [47, 48, 49, 50, 51, 52] };
const BONUS_LID = { 0: 45, 1: 1, 2: 9, 3: 32, 4: 33, 5: 34, 6: 35, 7: 41 };   // a hundred caps in one visit
const LEVEL_NAMES = { 1: 'TRAILER PARK', 2: 'DOWN THE DRAIN', 3: 'SNOW GLOBE', 4: 'CITY DUMP', 5: "DANTE'S DINER", 6: 'LIGHTHOUSE BAY', 7: 'THE UNDERCROFT', 8: "MAMA'S BASEMENT", 9: 'THE POP FACTORY', 10: 'NIGHT GRIND', 11: 'SKY CASTLE', 12: 'THE POUND' };
const HUSH_LEVELS = [6, 11, 12];        // found, not told: their names stay out of the menu until he has won something there
// Hidden lids: put the name on the end of STAR_NAMES (and an empty hint) and its number here. The pause menu only ever shows how many there are.
const SECRET_LIDS = [45], GOALS = STAR_NAMES.length - SECRET_LIDS.length;
const LEVEL_ORDER = [1, 3, 4, 2, 7, 5, 6, 8, 9, 10, 11, 12];

const V3 = THREE.Vector3;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const turnToward = (a, b, max) => a + clamp(angDiff(b, a), -max, max);

/* ---------- save data: three files ---------- */
const SLOT_KEY = i => 'reggie64-slot' + (i + 1);
const stars = new Array(STAR_NAMES.length).fill(false);
const starsIn = level => LEVEL_LIDS[level].filter(i => stars[i]).length;
const goalsIn = s => s.filter((v, i) => v && !SECRET_LIDS.includes(i)).length;
let slot = 0;
// options: the camera ones go with the file, the two volumes with the machine
const OPT_FILE = { easy: false, speed: 3, flip: false }, OPT_ALL = { music: 10, sounds: 10 }, Opt = { ...OPT_FILE, ...OPT_ALL }, OPT_KEY = i => 'reggie64-options' + (i + 1);
function readOpt(key, base) { let o = null; try { o = JSON.parse(localStorage.getItem(key)); } catch (e) {} for (const k in base) Opt[k] = o && typeof o[k] === typeof base[k] ? o[k] : base[k]; }
function saveOpt() { const some = base => JSON.stringify(Object.fromEntries(Object.keys(base).map(k => [k, Opt[k]]))); try { localStorage.setItem(OPT_KEY(slot), some(OPT_FILE)); localStorage.setItem('reggie64-volume', some(OPT_ALL)); } catch (e) {} }
function readSlot(i) { try { const s = JSON.parse(localStorage.getItem(SLOT_KEY(i))); return Array.isArray(s) ? s : null; } catch (e) { return null; } }
function useSlot(i) { slot = i; const s = readSlot(i) || []; stars.forEach((_, k) => { stars[k] = !!s[k]; }); saveStars(); readOpt(OPT_KEY(i), OPT_FILE); Dusk.read(i); }
function eraseSlot(i) { try { localStorage.removeItem(SLOT_KEY(i)); localStorage.removeItem(OPT_KEY(i)); } catch (e) {} Dusk.erase(i); if (i === slot) { stars.fill(false); readOpt(OPT_KEY(i), OPT_FILE); } }
const saveStars = () => { try { localStorage.setItem(SLOT_KEY(slot), JSON.stringify(stars)); } catch (e) {} };
try { // the old single save becomes File 1
  const old = localStorage.getItem('reggie64-save');
  if (old) { if (!localStorage.getItem(SLOT_KEY(0))) localStorage.setItem(SLOT_KEY(0), old); localStorage.removeItem('reggie64-save'); }
} catch (e) {}
{ const s = readSlot(0); if (s) s.forEach((v, k) => { stars[k] = !!v; }); }
readOpt(OPT_KEY(0), OPT_FILE); readOpt('reggie64-volume', OPT_ALL);

/* =========================== INPUT =================================== */
const Input = {
  keys: {}, pressed: {}, mx: 0, my: 0, pad: false, prevPad: [],
  moveX: 0, moveY: 0, camX: 0, camY: 0, jumpHeld: false, crouchHeld: false
};
const KEYMAP = { Space: 'jump', KeyE: 'attack', ShiftLeft: 'crouch', ShiftRight: 'crouch', KeyC: 'crouch', KeyJ: 'attack', KeyK: 'grab', KeyL: 'grind', Escape: 'pause', KeyP: 'pause', Enter: 'start', KeyM: 'mute', KeyF: 'fps', KeyX: 'drop' };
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
  let left = !!k.KeyQ, right = !!k.KeyR, slide = !!(k.ShiftLeft || k.ShiftRight), grab = !!k.KeyK, rail = !!k.KeyL, camR = 0;
  let jump = !!k.Space, crouch = !!(k.ShiftLeft || k.ShiftRight || k.KeyC);
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = [...pads].find(p => p && p.connected);
  if (gp) {
    const dz = v => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;
    const b = gp.buttons.map(q => q.pressed || q.value > 0.4);
    const edge = i => b[i] && !Input.prevPad[i];
    const lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0); let rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
    if (b.some(Boolean) || lx || ly || rx) Input.pad = true;
    x += lx + (b[15] ? 1 : 0) - (b[14] ? 1 : 0);
    y += -ly + (b[12] ? 1 : 0) - (b[13] ? 1 : 0);
    if (Opt.easy) rx = ry = 0;                       // easy camera: the right stick is only for mashing
    camX += rx + (b[5] ? 1 : 0) - (b[4] ? 1 : 0); camY += ry; left = left || b[4]; right = right || b[5]; slide = slide || b[6] || b[7]; camR = rx; grab = grab || b[1]; rail = rail || b[3];
    if (edge(1)) Input.pressed.grab = true; if (edge(3)) Input.pressed.grind = true; if (edge(6) || edge(7)) Input.pressed.slide = true;
    jump = jump || b[0]; crouch = crouch || b[1] || b[6] || b[7];
    if (edge(0)) Input.pressed.jump = true;
    if (edge(2) || edge(3)) Input.pressed.attack = true;
    if (edge(1) || edge(6) || edge(7)) Input.pressed.crouch = true;
    if (edge(9)) { Input.pressed.pause = true; Input.pressed.start = true; }
    if (edge(0)) Input.pressed.start = true;
    if (edge(8)) Input.pressed[Player.sk ? 'drop' : 'fps'] = true;
    Cheat.pad(b, edge, lx, ly); var padNow = b, padEdge = edge;
  }
  const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
  const spin = left && right ? Input.spin || 1 : right ? 1 : left ? -1 : 0;      // both held: he keeps going the way he was going
  Input.slideHeld = slide; Input.moveX = x; Input.moveY = y; Input.camX = Player.sk ? camR : camX; Input.camY = camY; Input.spin = spin; Input.grabHeld = grab; Input.grindHeld = rail;
  Input.jumpHeld = jump; Input.crouchHeld = crouch; if (padNow) { Dev.pad(padNow, padEdge); Input.prevPad = padNow; }
}

/* =========================== AUDIO =================================== */
const Sound = {
  ctx: null, out: null, muted: false,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.out = this.ctx.createGain(); this.out.gain.value = 0.5; this.out.connect(this.ctx.destination);
      this.fx = this.ctx.createGain(); this.fx.connect(this.out); this.tunes = this.ctx.createGain(); this.tunes.connect(this.out); this.mix();
      const n = this.ctx.sampleRate; this.noiseBuf = this.ctx.createBuffer(1, n, n);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.loadSongs();
    }
    if (this.ctx.state !== 'running' && Game.state !== 'off') this.ctx.resume().catch(() => 0);
  },
  mix() { if (this.ctx) { this.fx.gain.value = (Opt.sounds / 10) ** 1.6; this.tunes.gain.value = (Opt.music / 10) ** 1.6; } },
  tick() { this.tone(880, 1175, 0.06, 'triangle', 0.16); },
  tone(f0, f1, dur, type = 'square', vol = 0.18, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, freq, vol = 0.25, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.fx); s.start(t); s.stop(t + dur);
  },
  jump() { this.tone(300, 620, 0.14); },
  double() { this.tone(380, 780, 0.16); },
  triple() { this.tone(400, 900, 0.18); this.tone(600, 1300, 0.25, 'square', 0.14, 0.1); },
  longJump() { this.tone(220, 700, 0.3, 'sawtooth', 0.14); },
  whip() { this.noise(0.22, 900, 0.5); this.tone(500, 150, 0.2, 'triangle', 0.15); },
  dive() { this.noise(0.25, 500, 0.4); },
  pound() { this.tone(140, 30, 0.45, 'sawtooth', 0.35); this.noise(0.4, 150, 0.8); },
  land() { this.noise(0.07, 250, 0.2); },
  splash() { this.noise(0.45, 900, 0.6); this.noise(0.3, 2600, 0.3, 0.05); this.tone(300, 90, 0.25, 'sine', 0.2); },
  stroke() { this.noise(0.3, 420, 0.35); this.tone(180, 320, 0.2, 'sine', 0.1); },
  glub() { this.tone(260, 520, 0.09, 'sine', 0.12); this.tone(340, 640, 0.09, 'sine', 0.1, 0.1); },
  lowAir() { this.tone(988, 988, 0.09, 'square', 0.16); this.tone(740, 740, 0.12, 'square', 0.16, 0.13); },
  gargle() { for (let i = 0; i < 6; i++) this.tone(110 + (i % 2) * 70, 90 + (i % 2) * 110, 0.1, 'sawtooth', 0.12, i * 0.11); },
  spit() { this.noise(0.18, 700, 0.6); this.tone(260, 90, 0.2, 'sawtooth', 0.2); },
  squish() { this.noise(0.25, 300, 0.6); this.tone(220, 70, 0.22, 'sine', 0.3); },
  valve() { [0, 0.16, 0.32].forEach(d => this.tone(520, 300, 0.12, 'sawtooth', 0.14, d)); this.noise(0.9, 2400, 0.4, 0.4); },
  rumble() { this.noise(1.6, 110, 0.9); this.tone(60, 38, 1.4, 'sawtooth', 0.16); },
  roar() { this.tone(170, 60, 0.9, 'sawtooth', 0.28); this.noise(0.8, 260, 0.6); },
  gasp() { this.noise(0.25, 1500, 0.35); },
  plink() { this.tone(1800, 300, 0.09, 'square', 0.2); this.noise(0.05, 3000, 0.4); },
  aim() { this.tone(880, 880, 0.06, 'square', 0.08); this.tone(880, 880, 0.06, 'square', 0.08, 0.6); },
  cap() { this.tone(1318, 1318, 0.07, 'square', 0.12); this.tone(1976, 1976, 0.16, 'square', 0.12, 0.06); },
  chirp() { [0, 0.07, 0.14, 0.24].forEach((d, i) => this.tone(1900 + i * 260, 2700 + i * 200, 0.06, 'sine', 0.13, d)); },
  sting() { this.tone(98, 92, 0.22, 'sawtooth', 0.3); this.tone(104, 98, 0.3, 'sawtooth', 0.3, 0.26); },
  ring(n) { const f = [523, 587, 659, 784, 880, 1046][n - 1]; [1, 1.5, 2].forEach((k, i) => this.tone(f * k, f * k, 0.22, 'triangle', 0.2, i * 0.06)); },
  dip(n) { const f = [523, 659, 784][n - 1]; [1, 2, 3.01, 4.2].forEach((k, i) => this.tone(f * k, f * k, 1.6 - i * 0.3, 'sine', 0.2 / (i + 1), i * 0.05)); this.tone(f * 1.5, f * 1.5, 1.2, 'sine', 0.07, 0.22); },   // a bell from nowhere
  slice() { [660, 880, 1100].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', 0.22, i * 0.07)); },
  hurt() { this.tone(400, 90, 0.35, 'sawtooth', 0.22); },
  stomp() { this.tone(200, 600, 0.12, 'square', 0.2); this.noise(0.1, 400, 0.4); },
  hiss() { this.noise(0.3, 4500, 0.2); },
  crash() { this.noise(0.5, 300, 0.9); this.tone(90, 40, 0.4, 'square', 0.25); },
  die() { [500, 400, 300, 200].forEach((f, i) => this.tone(f, f * 0.8, 0.22, 'triangle', 0.25, i * 0.18)); },
  gameOver() { [[392, 0], [370, 0.28], [349, 0.56], [330, 0.84], [262, 1.3]].forEach(([f, d]) => { const l = d > 1.2 ? 1.3 : 0.26; this.tone(f, f * 0.97, l, 'square', 0.13, d); this.tone(f / 2, f / 2.06, l, 'triangle', 0.24, d); }); },
  appear() { [523, 784, 1046, 1568].forEach((f, i) => this.tone(f, f, 0.25, 'triangle', 0.2, i * 0.1)); },
  fanfare() {
    [[523, 0], [523, .14], [523, .28], [659, .42], [784, .7], [659, .9], [784, 1.05], [1046, 1.3]].forEach(([f, t]) => {
      this.tone(f, f, t > 1.2 ? 0.8 : 0.18, 'square', 0.14, t); this.tone(f / 2, f / 2, 0.2, 'triangle', 0.2, t);
    });
  },
  /* Three songs, packed in as mp3: "hub" for the cul-de-sac, "level" for the trailer park, "sewer" below.
     Each ends on a ringing chord, so the next lap starts on its last beat while the old one fades: beats * 60 / bpm. */
  songs: {}, packed: {}, opening: '', heard: [], song: '', songGain: null, nextLap: 0, LAP: { hub: 176 * 60 / 145, level: 176 * 60 / 145, sewer: 128 * 60 / 105, snow: 176 * 60 / 135, dump: 160 * 0.4795, diner: 144 * 60 / 115, bay: 192 * 60 / 150 },
  LOOP: { boss: [33.9336, 78.505], skate: [6.9, 75.0294], castle: [13.44, 71.04] },   // the end of the boss song leads straight back into its middle
  loadSongs() {
    this.bus = this.ctx.createBiquadFilter(); this.bus.type = 'lowpass'; this.bus.frequency.value = 20000; this.bus.connect(this.tunes);
    for (const k in MUSIC) {
      const raw = atob(MUSIC[k]), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      delete MUSIC[k]; this.packed[k] = bytes.buffer;
    }
  },
  unpack(want) { if (!this.songs[want] && !this.opening && this.packed[want]) { this.opening = want; const done = b => { this.opening = ''; if (b) this.songs = { [want]: b }; else delete this.packed[want]; }; this.ctx.decodeAudioData(this.packed[want].slice(0), done, () => done(null)); } },
  lap(at) {
    if (!this.songs[this.song]) return;                            // still being unpacked
    const s = this.ctx.createBufferSource();
    s.buffer = this.songs[this.song]; s.connect(this.songGain); const loop = this.LOOP[this.song]; if (loop) { s.loop = true; [s.loopStart, s.loopEnd] = loop; } s.start(at); this.heard.push(s); if (this.heard.length > 2) this.heard.shift(); this.nextLap = loop ? Infinity : at + this.LAP[this.song];
  },
  /* His own song while the drink lasts: one bar of build-up for the chug, the drop on the burp, eleven bars, and it runs down.
     It follows the drink's clock, so a pause or a slow moment can not pull them apart. The level's song waits underneath. */
  buzz: null, buzzBuf: null,
  buzzSong(state = Game.state) {
    const now = this.ctx.currentTime, on = state === 'play' && buzzing(), B = this.buzz;
    if (!this.buzzBuf && this.packed.rabid && World.items && World.items.some(i => i.kind === 'rabid')) { const raw = this.packed.rabid; delete this.packed.rabid; this.ctx.decodeAudioData(raw, b => this.buzzBuf = b, () => 0); }
    const at = on ? (Player.chugT > 0 ? RABID.chug - Player.chugT : RABID.chug + RABID.time - Player.rabid) : 0;
    if (B && (on ? Math.abs(now - B.t0 - at) > 0.12 : !(state === 'play' && Player.yawnT > 0))) { B.g.gain.setTargetAtTime(0, now, 0.02); B.s.stop(now + 0.15); this.buzz = null; }
    if (on && !this.buzz && this.buzzBuf) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buzzBuf; s.connect(g); g.connect(this.bus); s.start(now, at); this.buzz = { s, g, t0: now - at }; }
    if (this.buzz) { const cut = !on && RABID.time < 10 ? clamp(Player.yawnT / 1.3, 0, 1) : 1; this.buzz.g.gain.value = this.muted ? 0 : 0.54 * cut; this.buzz.s.playbackRate.value = 0.35 + 0.65 * cut; }     // a short can winds down like a dying tape
    return !!this.buzz;
  },
  // the song stops, and the next one starts from its beginning
  hold: 0,
  rest() { if (!this.songGain) return; const now = this.ctx.currentTime, old = this.songGain, was = this.heard; old.gain.cancelScheduledValues(now); old.gain.setTargetAtTime(0, now, 0.12); setTimeout(() => { for (const s of was) s.stop(); old.disconnect(); }, 800); this.songGain = null; this.song = ''; this.heard = []; },
  music(state) {
    if (!this.ctx || !this.bus || this.ctx.currentTime < this.hold) return;
    const now = this.ctx.currentTime, want = World.fight > 0 ? 'boss' : World.day ? 'hub' : World.mood === 'cave' || World.mood === 'cellar' ? 'sewer' : World.mood === 'factory' ? 'dump' : ['sewer', 'snow', 'dump', 'diner', 'bay', 'skate', 'castle'].includes(World.mood) ? World.mood : 'level';
    // unpacked, a song is 30 MB: only the one that is playing stays open
    this.unpack(want);
    if (want !== this.song && this.songs[want]) {
      const slow = want === 'boss' || this.song === 'boss'; this.ease = slow ? 0.5 : 0.15;   // into and out of a fight one song melts into the other
      if (this.songGain) { const old = this.songGain; old.gain.cancelScheduledValues(now); old.gain.setTargetAtTime(0, now, slow ? 0.6 : 0.12); const was = this.heard; this.heard = []; setTimeout(() => { for (const s of was) s.stop(); old.disconnect(); }, slow ? 3200 : 900); }
      this.song = want; this.songGain = this.ctx.createGain(); this.songGain.gain.value = 0; this.songGain.connect(this.bus);
      this.easeEnd = now + 2; this.lap(now + 0.15);
    }
    if (!this.songGain) return;
    if (now > this.nextLap - 0.5) this.lap(Math.max(now + 0.02, this.nextLap));
    const buzz = this.buzzSong(), vol = this.muted || buzz || World.hush ? 0 : { play: 0.5, title: 0.45, pause: 0.16, star: 0.1, dead: 0.14, finale: 0.22, over: 0.05 }[state] ?? 0.14;
    if (vol !== this.vol || this.volFor !== this.songGain) { this.vol = vol; this.volFor = this.songGain; this.songGain.gain.setTargetAtTime(vol, now, this.ease); if (now > this.easeEnd) this.ease = 0.15; }
    const cut = Mood.under ? (this.song === 'boss' ? 9000 : World.mood === 'bay' ? 2600 : 520) : 20000; if (cut !== this.cut) { this.cut = cut; this.bus.frequency.setTargetAtTime(cut, now, 0.08); }   // muffled under water
  }
};
document.addEventListener('visibilitychange', () => { const c = Sound.ctx; if (c) document.hidden || Game.state === 'off' ? c.suspend() : c.resume().catch(() => 0); });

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
scene.add(hemi, sun, sun.target);
scene.fog = new THREE.Fog(0xf0a878, 65, 175);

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
// two moods: a sunny day on Reggie's street, dusk in the scrapyard
const duskSky = sky.material.map;
const daySky = canvasTex(8, 128, g => {
  const gr = g.createLinearGradient(0, 0, 0, 66);
  gr.addColorStop(0, '#1f6fd0'); gr.addColorStop(0.55, '#55aeee'); gr.addColorStop(1, '#c6e8fa'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128);
});
const snowSky = canvasTex(256, 256, g => {              // candy dusk with a few early stars
  const q = g.createLinearGradient(0, 0, 0, 150); q.addColorStop(0, '#3a2f86'); q.addColorStop(0.45, '#7f6fd0'); q.addColorStop(0.8, '#f3a9cf'); q.addColorStop(1, '#ffe3c4'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + srand() * 0.6) + ')'; g.fillRect(srand() * 256, srand() * 75, 1.2, 1.2); }
});
const cloudTex = canvasTex(128, 64, g => {
  for (const [c, oy] of [['#c4d8ea', 5], ['#ffffff', 0]]) { g.fillStyle = c; for (const [x, y, r] of [[28, 42, 13], [46, 32, 17], [68, 27, 20], [90, 34, 16], [106, 43, 11], [66, 44, 16]]) { g.beginPath(); g.arc(x, y + oy - (oy ? 0 : 2), r - 1, 0, 7); g.fill(); } }
}, false);
const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(0.3, '#fff6c0'); r.addColorStop(0.42, 'rgba(255,236,150,.45)'); r.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false), transparent: true, depthWrite: false, fog: false }));
sunDisc.scale.setScalar(120); scene.add(sunDisc);
const Mood = { fog: new THREE.Color(), near: 65, far: 175, under: false };
const indoors = () => World.mood === 'sewer' || World.mood === 'cave' || World.mood === 'cellar' || World.mood === 'factory' || World.mood === 'room';     // no sky down here
function setMood(day) {
  const sewer = World.mood === 'sewer'; sky.visible = !indoors();
  sky.material.map = day ? daySky : duskSky; sunDisc.visible = day; sky.material.color.set(0xffffff);
  hemi.color.set(day ? 0xe6f4ff : 0xbcd8ff); hemi.groundColor.set(day ? 0xa8b88a : 0x9a6a48); hemi.intensity = day ? 1.9 : 1.55;
  sun.color.set(day ? 0xfff3d2 : 0xffc680); sun.intensity = day ? 1.9 : 2.1;
  Mood.fog.set(day ? 0xc2e4f8 : 0xf0a878); Mood.near = day ? 190 : 65; Mood.far = day ? 560 : 175; Mood.under = null;
  if (sewer) { hemi.color.set(0xe4f0c0); hemi.groundColor.set(0x5c6a34); hemi.intensity = 1.7; sun.color.set(0xfff0c8); sun.intensity = 0.9; Mood.fog.set(0x1a2412); Mood.near = 34; Mood.far = 135; }
  if (World.mood === 'cave') { hemi.color.set(0xd2daf0); hemi.groundColor.set(0x6c748c); hemi.intensity = 2.3; sun.color.set(0xdce6ff); sun.intensity = 1.1; Mood.fog.set(0x04060c); Mood.near = 26; Mood.far = 96; }
  if (World.mood === 'cellar') { hemi.color.set(0xe8e6d4); hemi.groundColor.set(0x6c6a60); hemi.intensity = 1.75; sun.color.set(0xffe4b4); sun.intensity = 1; Mood.fog.set(0x0c0e0e); Mood.near = 34; Mood.far = 105; }
  if (World.mood === 'factory') { hemi.color.set(0xc4dce8); hemi.groundColor.set(0x4c5c48); hemi.intensity = 1.6; sun.color.set(0xffe2a8); sun.intensity = 1.15; Mood.fog.set(0x0a1210); Mood.near = 45; Mood.far = 165; }
  if (World.mood === 'room') { hemi.color.set(0xc8c0d8); hemi.groundColor.set(0x6a6274); hemi.intensity = 1.7; sun.color.set(0xffd8a8); sun.intensity = 0.9; Mood.fog.set(0x0a080c); Mood.near = 20; Mood.far = 90; }
  if (World.mood === 'dump') { sky.material.map = nightSky; hemi.color.set(0xd2d2ee); hemi.groundColor.set(0x6a5a48); hemi.intensity = 1.55; sun.color.set(0xffeccc); sun.intensity = 1.35; Mood.fog.set(0x3c4066); Mood.near = 90; Mood.far = 430; }
  if (World.mood === 'diner') { sky.material.map = hellSky; hemi.color.set(0xffc8a8); hemi.groundColor.set(0xe0501c); hemi.intensity = 1.7; sun.color.set(0xffc890); sun.intensity = 1.35; Mood.fog.set(0x8a2414); Mood.near = 110; Mood.far = 460; }
  if (World.mood === 'bay') { sky.material.map = baySky; hemi.color.set(0xd8b4d8); hemi.groundColor.set(0x6a4a6a); hemi.intensity = 1.6; sun.color.set(0xffb48c); sun.intensity = 1.1; Mood.fog.set(0xc85a58); Mood.near = 130; Mood.far = 430; }
  if (World.mood === 'castle') { sky.material.map = baySky; hemi.color.set(0xd8b0e8); hemi.groundColor.set(0xe08878); hemi.intensity = 1.75; sun.color.set(0xffb070); sun.intensity = 2.2; Mood.fog.set(0xc8607a); Mood.near = 260; Mood.far = 1500; }
  if (World.mood === 'skate') { sky.material.map = citySky; hemi.color.set(0xb8c2f4); hemi.groundColor.set(0x6c5474); hemi.intensity = 1.75; sun.color.set(0xd8deff); sun.intensity = 1.15; Mood.fog.set(0x3c2a5c); Mood.near = 120; Mood.far = 480; }
  if (World.mood === 'snow') { sky.material.map = snowSky; hemi.color.set(0xeceaff); hemi.groundColor.set(0xb8a0d0); hemi.intensity = 1.65; sun.color.set(0xffe0c0); sun.intensity = 1.35; Mood.fog.set(0xcdb4e6); Mood.near = 90; Mood.far = 430; }
}
// thick blue-green haze while the lens is below the surface
function moodCamera() {
  const w = waterAt(camera.position.x, camera.position.z), under = !!w && camera.position.y < w.y;
  // where the haze is a plain wall with no sky behind it, nothing past it can be seen, so nothing past it gets drawn
  const far = indoors() && !under ? Mood.far + 1 : World.mood === 'castle' ? 1300 : 600; if (camera.far !== far) { camera.far = far; camera.updateProjectionMatrix(); }
  if (under !== Mood.under) {
    Mood.under = under; sky.visible = !under && !indoors(); sunDisc.visible = !under && World.day; for (const c of World.clouds) c.visible = !under;
    if (under) { scene.fog.color.set(w.fog); scene.fog.near = 2; scene.fog.far = w.far || 58; scene.background = new THREE.Color(w.fog); }
    else { scene.fog.color.copy(Mood.fog); scene.fog.near = Mood.near; scene.fog.far = Mood.far; scene.background = indoors() ? Mood.fog : null; }
    document.getElementById('wet').style.opacity = under ? 1 : 0;
  }
}

// a hidden thing needs no sums done for it: three.js would still place every piece of it in the world for every picture
{ const place = THREE.Object3D.prototype.updateMatrixWorld; THREE.Object3D.prototype.updateMatrixWorld = function (force) { if (this.visible) place.call(this, force); }; }
let World = null;
function newWorld() {
  return { group: new THREE.Group(), solids: [], statics: new Map(), caps: [], slices: [], enemies: [], pellets: [], effects: [], movers: [], stars: [], poles: [], wires: [], cans: [], gates: [], holes: [], waters: [], clouds: [], cell: 80, day: false, mood: 'dusk', level: 0, spaces: null, shells: [], slide: null, balls: [], valves: [], vents: [], decals: [], grav: 1, cliffs: false, ride: null, air: 0, icy: null, terrain: null, spawn: new V3(), spawnYaw: Math.PI, capCount: 0, sliceCount: 0 };
}
function addStatic(geo, material) {
  geo.computeBoundingBox();
  const b = geo.boundingBox, key = material.uuid + Math.floor((b.min.x + b.max.x) / World.cell) + ',' + Math.floor((b.min.z + b.max.z) / World.cell);
  if (!World.statics.has(key)) World.statics.set(key, { material, list: [] });
  World.statics.get(key).list.push(geo);
}
function flushStatics() { // merge geometry per material to keep draw calls low
  for (const { material: m, list } of World.statics.values()) {
    const mesh = new THREE.Mesh(THREE.mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g)), m);
    mesh.castShadow = mesh.receiveShadow = true; World.group.add(mesh);
  }
  World.statics.clear();
}
const vmat = (tex, color) => mat(tex, color, { vertexColors: true });

// A solid block: centre x/z, bottom y, size. Returns its collision record.
const ROUGH = ['crag', 'snow', 'scrapHill', 'ice', 'leaves', 'bark', 'glass'];       // pictures of rock, snow, junk, hedge, branch and car window: never a clean edge, whatever the box says
function block(x, y, z, w, h, d, tex, opts = {}) {
  const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h };
  if (!opts.ghost) { World.solids.push(s); s.grind = !!tex && opts.grind !== false && !ROUGH.some(k => TX[k] === tex); }      // what is drawn square and smooth can be ground
  if (tex && y <= 0.05 && y >= -0.5 && h > 0.6 && w < 22 && d < 22) groundShade(x, z, w * 1.3 + 0.5, d * 1.3 + 0.5);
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
function car(x, z, tex, alongX = true, y) {
  if (y === undefined) y = Math.max(0, terrainAt(x, z));
  const w = alongX ? 4.4 : 2.2, d = alongX ? 2.2 : 4.4;
  groundShade(x, z, w + 0.8, d + 0.8);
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
  block(x, 0, z, 3, 1.5, 1.8, TX.green, { grind: false }); for (const k of [-0.95, 0.95]) ledgeLine(x - 1.55, z + k, x + 1.55, z + k, 1.62);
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
// A solid is a box square to the map, or (rot) a box turned by some angle: middle cx,cz, half width hw, from l0 to l1 along its own nose.
const NEAR = { x: 0, z: 0 };
function nearOn(s, x, z) { // the spot on the box closest to x,z
  if (s.round) { const dx = x - s.cx, dz = z - s.cz, k = s.round / Math.max(s.round, Math.hypot(dx, dz)); NEAR.x = s.cx + dx * k; NEAR.z = s.cz + dz * k; return NEAR; }
  if (!s.rot) { NEAR.x = clamp(x, s.x0, s.x1); NEAR.z = clamp(z, s.z0, s.z1); return NEAR; }
  const dx = x - s.cx, dz = z - s.cz, a = clamp(dx * s.c - dz * s.s, -s.hw, s.hw), b = clamp(dx * s.s + dz * s.c, s.l0, s.l1);
  NEAR.x = s.cx + a * s.c + b * s.s; NEAR.z = s.cz - a * s.s + b * s.c; return NEAR;
}
function turnSolid(s, cx, cz, yaw) { // put a turned box somewhere; x0..z1 stay the square around it
  const c = s.c = Math.cos(yaw), n = s.s = Math.sin(yaw), m = (s.l0 + s.l1) / 2, l = (s.l1 - s.l0) / 2, ex = Math.abs(c) * s.hw + Math.abs(n) * l, ez = Math.abs(n) * s.hw + Math.abs(c) * l; s.cx = cx; s.cz = cz;
  s.x0 = cx + n * m - ex; s.x1 = cx + n * m + ex; s.z0 = cz + c * m - ez; s.z1 = cz + c * m + ez; return s;
}
function topAt(s, x, z) {
  if (!s.ramp) return s.tilt ? s.y1 + (x - (s.x0 + s.x1) / 2) * s.tilt.x + (z - (s.z0 + s.z1) / 2) * s.tilt.z : s.y1;
  const a = s.ramp;
  let t = a[1] === 'z' ? (z - s.z0) / (s.z1 - s.z0) : (x - s.x0) / (s.x1 - s.x0);
  if (a[0] === '-') t = 1 - t;
  return s.y0 + (s.y1 - s.y0) * clamp(t, 0, 1);
}
function groundAt(x, y, z, r = CFG.radius * 0.7) {
  let h = -Infinity, hit = null;
  for (const s of World.near ? World.near(x, z) : World.solids) {
    const q = nearOn(s, x, z), cx = q.x, cz = q.z;
    if ((x - cx) ** 2 + (z - cz) ** 2 > r * r) continue;
    const t = topAt(s, cx, cz);
    if (t <= y + CFG.step && t > h) { h = t; hit = s; }
  }
  const th = terrainAt(x, z);
  if (th <= y + CFG.step && th > h) { h = th; hit = null; }
  for (const w of World.wires) {
    const dx = w.x1 - w.x0, dz = w.z1 - w.z0, t = clamp(((x - w.x0) * dx + (z - w.z0) * dz) / (dx * dx + dz * dz), 0, 1);
    const px = w.x0 + dx * t, pz = w.z0 + dz * t;
    if (w.y <= y + CFG.step && w.y > h && (x - px) ** 2 + (z - pz) ** 2 < 0.3) { h = w.y; hit = { wire: true, px, pz }; }
  }
  return { h, s: hit };
}
// a height field steeper than Reggie can step is a wall: shove him back downhill
function pushCliff(p) {
  let n = null;
  for (let i = 0; i < 12 && World.terrain(p.x, p.z) > p.y + CFG.step - 0.02; i++) {
    const g = slopeAt(p.x, p.z); if (g.m < 0.3) break;
    n = { x: -g.x / g.m, z: -g.z / g.m }; p.x += n.x * 0.12; p.z += n.z * 0.12;
  }
  return n;
}
// push a vertical cylinder out of walls; returns the wall normal if it touched one
function pushOut(p, r, h) {
  let n = null;
  for (const s of World.near ? World.near(p.x, p.z) : World.solids) {
    if (s.y0 >= p.y + h || s.y1 <= p.y + CFG.step) continue;
    const q = nearOn(s, p.x, p.z), cx = q.x, cz = q.z;
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r || topAt(s, cx, cz) <= p.y + CFG.step) continue;
    World.touch = s;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2); n = { x: dx / d, z: dz / d };
      p.x = cx + n.x * r; p.z = cz + n.z * r;
    } else if (s.round) {
      const ex = p.x - s.cx, ez = p.z - s.cz, d = Math.hypot(ex, ez) || 1e-6; n = { x: ex / d, z: ez / d }; p.x = s.cx + n.x * (s.round + r); p.z = s.cz + n.z * (s.round + r);
    } else if (s.rot) {
      const ex = p.x - s.cx, ez = p.z - s.cz, a = ex * s.c - ez * s.s, b = ex * s.s + ez * s.c;
      const f = [[a + s.hw, -s.c, s.s], [s.hw - a, s.c, -s.s], [b - s.l0, -s.s, -s.c], [s.l1 - b, s.s, s.c]].sort((u, v) => u[0] - v[0])[0];
      p.x += f[1] * (f[0] + r); p.z += f[2] * (f[0] + r); n = { x: f[1], z: f[2] };
    } else {
      const f = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      p.x += f[1] * (f[0] + r); p.z += f[2] * (f[0] + r); n = { x: f[1], z: f[2] };
    }
  }
  if (World.cliffs) n = pushCliff(p) || n;
  return World.spaces ? pushSpaces(p, r, h) || n : n;
}
// A solid may also be round: a drum standing upright, `round` is its radius.
function roundSolid(x, z, r, y0, y1, o = {}) { const s = { round: r, cx: x, cz: z, x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0, y1, ...o }; World.solids.push(s); return s; }
function rayRound(s, o, d, best) { // the same question as below, asked of a drum
  const x = o[0] - s.cx, z = o[2] - s.cz, a = d[0] * d[0] + d[2] * d[2], b = x * d[0] + z * d[2], c = x * x + z * z - s.round * s.round; let t0 = 0, t1 = best;
  if (a < 1e-12) { if (c > 0) return best; } else { const q = b * b - a * c; if (q < 0) return best; const e = Math.sqrt(q); t0 = Math.max(t0, (-b - e) / a); t1 = Math.min(t1, (e - b) / a); }
  if (Math.abs(d[1]) < 1e-9) { if (o[1] < s.y0 || o[1] > s.y1) return best; } else { const u = (s.y0 - o[1]) / d[1], v = (s.y1 - o[1]) / d[1]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
  return t0 <= t1 && t0 > 0.001 ? Math.min(best, t0) : best;
}
function rayBlocked(a, b, forCamera) { // fraction along a->b of the first hit (1 = clear)
  const o = [a.x, a.y, a.z], d = [b.x - a.x, b.y - a.y, b.z - a.z];
  let best = 1;
  if (World.terrain) for (let i = 1; i <= 14; i++) {
    const t = i / 14, th = World.terrain(o[0] + d[0] * t, o[2] + d[2] * t);
    if (th > 0.05 && o[1] + d[1] * t < th + (forCamera ? 0.5 : 0)) { best = (i - 1) / 14; break; }
  }
  if (World.spaces) for (let i = 1; i <= 26; i++) {
    const t = i / 26; if (!inSpace(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, forCamera ? 0.5 : 0.1)) { best = Math.min(best, (i - 1) / 26); break; }
  }
  for (const s of World.solids) {
    if (s.ramp || (forCamera && s.noCam)) continue;
    if (s.round) { best = rayRound(s, o, d, best); continue; }
    let lo = [s.x0, s.y0, s.z0], hi = [s.x1, s.y1, s.z1], O = o, D = d;
    if (s.rot) { // look at it along its own sides
      const x = o[0] - s.cx, z = o[2] - s.cz; lo = [-s.hw, s.y0, s.l0]; hi = [s.hw, s.y1, s.l1];
      O = [x * s.c - z * s.s, o[1], x * s.s + z * s.c]; D = [d[0] * s.c - d[2] * s.s, d[1], d[0] * s.s + d[2] * s.c];
    }
    let t0 = 0, t1 = best, ok = true;
    for (let i = 0; i < 3 && ok; i++) {
      if (Math.abs(D[i]) < 1e-9) { if (O[i] < lo[i] || O[i] > hi[i]) ok = false; continue; }
      let u = (lo[i] - O[i]) / D[i], v = (hi[i] - O[i]) / D[i];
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
  if (y === undefined) { const g = groundAt(x, 60, z, 0.2).h; y = (g === -Infinity ? 0 : g) + 0.7; }
  for (const s of World.solids) if (!s.ramp && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < s.y1) y = s.y1 + 0.7;
  const m = new THREE.Object3D(); m.position.set(x, y, z);                       // only a place: drawCaps draws them all in one go
  const c = { m, live: true, safe: m.position.clone() }; World.caps.push(c); return c;
}
function drawCaps(px, pz) {
  const W = World, n = W.caps.length;
  if (!W.capMesh || W.capMesh.instanceMatrix.count < n) {
    if (W.capMesh) { W.group.remove(W.capMesh); W.capMesh.dispose(); }
    W.capMesh = new THREE.InstancedMesh(capGeo, capMats, n + 40); W.capMesh.frustumCulled = false; W.group.add(W.capMesh);
  }
  let k = 0; for (const c of W.caps) if (c.live && c.m.visible && Math.abs(c.m.position.x - px) < 70 && Math.abs(c.m.position.z - pz) < 70) { c.m.updateMatrix(); W.capMesh.setMatrixAt(k++, c.m.matrix); }
  W.capMesh.count = k; W.capMesh.visible = k > 0; W.capMesh.instanceMatrix.needsUpdate = true;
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
function addStar(i, x, y, z) {
  const m = starMesh(stars[i]); m.position.set(x, y, z); World.group.add(m);
  World.stars.push({ i, m, y, live: true, delay: 0 });
}

/* ---------- trash cans: smash one for five bottlecaps ---------- */
const canMat = new THREE.MeshLambertMaterial({ map: TX.tin, emissive: 0x333018 });
const glowTex = canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 3, 16, 16, 16); r.addColorStop(0, 'rgba(255,230,120,.9)'); r.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }, false);
const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
// one mesh for the ribbed body, to keep draw calls down
const canBodyGeo = (() => {
  const parts = [new THREE.CylinderGeometry(0.62, 0.52, 1.2, 10).translate(0, 0.6, 0)];
  for (const h of [0.28, 0.62, 0.96]) parts.push(new THREE.CylinderGeometry(0.56 + h * 0.09, 0.56 + h * 0.09, 0.07, 10, 1, true).translate(0, h, 0));
  return THREE.mergeGeometries(parts);
})();
function addCan(x, z, y) {
  if (y === undefined) y = Math.max(0, terrainAt(x, z));
  const g = new THREE.Group(); g.position.set(x, y, z);
  const body = new THREE.Mesh(canBodyGeo, canMat); body.castShadow = true; g.add(body);
  const lid = new THREE.Group(); lid.position.set(0.1, 1.36, 0); lid.rotation.z = -0.3;
  lid.add(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.1, 10), canMat));
  g.add(lid);
  const glow = new THREE.Sprite(glowMat); glow.position.y = 1.35; glow.scale.setScalar(1.9); g.add(glow);
  const sh = new THREE.Mesh(blob.geometry, blob.material); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.08; sh.scale.setScalar(1.3); g.add(sh);
  World.group.add(g);
  const solid = { x0: x - 0.5, x1: x + 0.5, z0: z - 0.5, z1: z + 0.5, y0: y, y1: y + 1.25, can: true };
  World.solids.push(solid);
  World.cans.push({ x, y, z, g, solid, live: true });
}
function breakCan(c) {
  if (!c.live) return; if (c.locked) { rattle(c); return; }
  c.live = false; World.group.remove(c.g);
  World.solids.splice(World.solids.indexOf(c.solid), 1);
  Sound.crash(); puff(c.x, c.y + 0.9, c.z, 0xd0d6dc, 12, 5);
  spillCaps(c.x, c.y + 1, c.z, 5);
}
// caps that pop out, bounce, then wait to be picked up
function spillCaps(x, y, z, n) {
  const turn = rand(0, 6.28);
  for (let i = 0; i < n; i++) {
    const c = addCap(x, z, y), a = turn + i / n * 6.283;
    c.m.position.set(x, y, z); c.v = new V3(Math.cos(a) * 3.2, 7.5, Math.sin(a) * 3.2); c.wait = 0.45;
  }
}
function updateCapPhysics(dt) {
  for (const c of World.caps) {
    if (!c.v) continue;
    const p = c.m.position; c.wait -= dt; c.v.y -= 22 * dt;
    const nx = p.x + c.v.x * dt, nz = p.z + c.v.z * dt;
    const inWall = World.solids.some(s => !s.ramp && nx > s.x0 && nx < s.x1 && nz > s.z0 && nz < s.z1 && p.y > s.y0 && p.y < s.y1 - 0.3) || (World.spaces && !inSpace(nx, p.y, nz, 0.5));
    if (inWall) c.v.x = c.v.z = 0; else { p.x = nx; p.z = nz; }
    p.y += c.v.y * dt;
    const g = groundAt(p.x, p.y, p.z, 0.2).h;
    if (c.v.y < 0 && p.y < g + 0.6) { p.y = g + 0.6; if (c.v.y > -4) c.v = null; else { c.v.y *= -0.4; c.v.x *= 0.5; c.v.z *= 0.5; } }
    else if (p.y < (World.capFloor || (World.spaces ? -48 : -5))) { c.v = null; p.set(c.safe.x, c.safe.y, c.safe.z); }
  }
}

/* ---------- signs ---------- */
function signTexture(lines, bg = '#5a3a1c') {
  return canvasTex(128, 64, g => {
    g.fillStyle = bg; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#2a1808'; g.lineWidth = 5; g.strokeRect(0, 0, 128, 64);
    g.fillStyle = '#ffe070'; g.textAlign = 'center';
    lines.forEach((l, i) => { g.font = 'bold ' + (i ? 13 : 17) + 'px Arial'; g.fillText(l, 64, 27 + i * 21, 118); });
  }, false);
}
function sign(x, y, z, lines, w = 4, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: signTexture(lines) }));
  m.position.set(x, y, z); m.rotation.y = ry; World.group.add(m);
}

const shadeMat = new THREE.MeshBasicMaterial({
  map: canvasTex(32, 32, g => { g.filter = 'blur(3px)'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(4, 4, 24, 24); }, false),
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
});
function groundShade(x, z, w, d) {
  const q = new THREE.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); q.translate(x, Math.max(0, terrainAt(x, z)) + 0.07, z); addStatic(q, shadeMat);
}
