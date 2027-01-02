/* =========================== DEVELOPER MODE ===========================
   Hold both bumpers on the title screen and spell BAD BABY: B, A, down, B, A, B, Y (or type it).
   It keeps a save of its own, so nothing in here can touch a real file. */
const Dev = {
  on: false, typed: '', at: 0, held: false, both: false, was: [false, false],
  cam: 0, freeze: false, slow: false, god: false, info: false, hud: true, keep: false,
  show: { health: false, counts: false, words: false, tricks: false },      // what goes into the video on top of the picture. Nothing, unless he asks for it
  eye: { p: new V3(), v: new V3(), yaw: 0, pitch: 0, wy: 0, wp: 0 }, world: null, safe: null, fate: '', spot: null,
  msgT: 0, infoT: 0, reel: null, loops: [], last: null,

  /* ---------- getting in ---------- */
  spell(k) { const now = performance.now(); if (now - this.at > 3000) this.typed = ''; this.at = now; this.typed = (this.typed + k).slice(-7); if (this.typed === 'BADBABY') { this.typed = ''; this.enter(); } },
  pad(b, edge) {
    this.held = Game.state === 'title' && b[4] && b[5];
    if (this.held) { if (edge(1)) this.spell('B'); if (edge(0)) this.spell('A'); if (edge(13)) this.spell('D'); if (edge(3)) this.spell('Y'); if (this.held) { Input.pressed = {}; Input.moveX = Input.moveY = 0; } return; }
    if (!this.on) return; const L = !!b[10], R = !!b[11], [l, r] = this.was; this.was = [L, R];      // a stick click counts when it is let go, so that both together can mean something else
    if (L && R && !this.both) { this.both = true; this.menu(); }
    if (!this.both && l && !L) this.clip(); if (!this.both && r && !R) this.record(); if (!L && !R) this.both = false;
  },
  enter() {
    this.on = true; this.held = false; this.keep = this.canRecord() && !this.small(); this.safe = this.world = null; useSlot('D'); Game.lives = CFG.startLives; Title.files(false); Game.load('hub'); Game.start(); HUD.toastT = 0; Sound.fanfare(); this.say('DEVELOPER MODE', 3.5, Input.pad ? 'Right stick click: record · Left: save the last 30 seconds · Both: menu' : '1: record · 2: save the last 30 seconds · 3: menu');
  },
  leave() { if (!this.on) return; if (this.reel) this.record(); this.dropLoops(); Object.assign(this, { on: false, cam: 0, freeze: false, slow: false, god: false, info: false, hud: true }); document.body.classList.remove('nohud'); $('devrec').style.display = $('devinfo').style.display = $('devmsg').style.display = 'none'; },
  menu() { if (Game.state === 'play') { Game.pause(true); Menu.go('dev'); } else if (Game.state === 'pause') Menu.page.startsWith('dev') ? Menu.close() : Menu.go('dev'); },
  say(text, t = 2.4, small = '') { $('devmsg').firstElementChild.textContent = text; $('devmsg').lastElementChild.textContent = small; $('devmsg').style.display = 'block'; this.msgT = t; },

  /* ---------- time and the camera ---------- */
  rate() { return !this.on ? 1 : this.freeze ? 0 : this.slow ? 0.25 : 1; },
  // while he flies the camera, the sticks belong to it and Reggie stands where he is
  take() {
    if (this.cam !== 1 || Game.state !== 'play') { this.hands = null; return; } const I = Input;
    this.hands = { x: I.moveX, y: I.moveY, cx: I.camX + I.spin * (I.pad ? -1 : 0), cy: I.camY, up: I.jumpHeld, down: I.crouchHeld, fast: I.pad ? I.spin > 0 : !!I.keys.KeyE, slow: I.pad ? I.spin < 0 : false };
    I.moveX = I.moveY = I.camX = I.camY = I.spin = 0; I.jumpHeld = I.crouchHeld = I.slideHeld = I.grabHeld = I.grindHeld = false; I.pressed = I.pressed.pause ? { pause: true, start: I.pressed.start } : {};
  },
  setCam(n) { const E = this.eye, d = new V3(); if (!this.cam) { E.p.copy(camera.position); camera.getWorldDirection(d); E.yaw = Math.atan2(d.x, d.z); E.pitch = Math.asin(clamp(d.y, -1, 1)); } E.v.set(0, 0, 0); E.wy = E.wp = 0; this.cam = n; this.world = World; if (!n) updateCamera(0.016, true); },
  camera(dt) {
    const E = this.eye, H = this.hands; if (this.world !== World) { this.cam = 0; return false; }
    if (H) { // everything eases in and out, so a shot never starts or stops with a jerk
      const turn = [0, 0.55, 0.75, 1, 1.35, 1.75][Opt.speed], k = 1 - Math.exp(-5 * dt), v = 12 * (H.fast ? 3 : H.slow ? 0.25 : 1), s = Math.sin(E.yaw), c = Math.cos(E.yaw), cp = Math.cos(E.pitch);
      E.v.lerp(new V3((s * cp * H.y - c * H.x) * v, (Math.sin(E.pitch) * H.y + (H.up ? 1 : 0) - (H.down ? 1 : 0)) * v, (c * cp * H.y + s * H.x) * v), k); E.p.addScaledVector(E.v, dt);
      E.wy += (-H.cx * 1.7 * turn - E.wy) * k; E.wp += (-H.cy * 1.2 * turn * (Opt.flip ? -1 : 1) - E.wp) * k; E.yaw += E.wy * dt - Input.mx * 0.0026 * turn; E.pitch = clamp(E.pitch + E.wp * dt - Input.my * 0.0022 * turn, -1.5, 1.5);
    }
    Input.mx = Input.my = 0; const cp = Math.cos(E.pitch); camera.position.copy(E.p); Cam.look.set(E.p.x + Math.sin(E.yaw) * cp, E.p.y + Math.sin(E.pitch), E.p.z + Math.cos(E.yaw) * cp); camera.lookAt(Cam.look); Cam.yaw = E.yaw; return true;      // pushing up still runs him away from the lens
  },

  /* ---------- Reggie ---------- */
  guard() { // called for every step: remembers firm ground, and keeps him topped up
    const P = Player; if (this.guarded !== World) { this.guarded = World; this.safe = null; } if (P.state === 'ground' && !(P.ground && (P.ground.dx || P.ground.dz || P.ground.spin || P.ground.belt))) this.safe = P.pos.clone();
    if (this.god && Game.state === 'play') { P.health = CFG.maxHealth; if (P.state === 'swim') P.air = 0; }
  },
  rescue(fell) { const P = Player; P.health = CFG.maxHealth; if (!fell) return; if (P.sk) { World.board = null; unmount(); } P.reset(this.safe || World.spawn, P.yaw); P.health = CFG.maxHealth; P.invuln = 2; updateCamera(0.016, true); },
  death(kind) { if (Game.state !== 'play') return; const P = Player; if (P.sk) { World.board = null; unmount(); } this.fate = kind; this.spot = { p: P.pos.clone(), yaw: P.yaw, cam: Cam.yaw, lives: Game.lives, swim: P.state === 'swim' }; Game.lives = 9; Game.die({ drown: 'drown', freeze: 'drown', lava: 'lava', void: 'void', sink: true }[kind]); Game.lives = this.spot.lives; HUD.last = ''; },
  revive() { const S = this.spot, P = Player; this.fate = ''; P.reset(S.p, S.yaw); P.health = CFG.maxHealth; if (S.swim) P.set('swim'); P.invuln = 1; Cam.yaw = S.cam; Game.state = 'play'; updateCamera(0.016, true); },
  give(kind) {
    const P = Player, W = World; if (P.sk) hopOff(); if (!['ground', 'air', 'slide', 'dive', 'rollout', 'swim'].includes(P.state)) return this.say('Not while he is doing that'); if (!kind) { P.item = null; P.fuel = 0; if (P.rabid > 0.01) P.rabid = 0.01; return; }
    const it = { kind, can: { x: P.pos.x, y: P.pos.y, z: P.pos.z, live: false }, drop: null, refill: false, refills: 1, used: true }; if (W.trickCaps === undefined) { W.trickCaps = 0; W.trickLife = false; } (W.items = W.items || []).push(it);
    if (kind === 'lid') { P.item = null; W.board = it; mount(); } else if (kind === 'rabid') chug(it); else takeItem(it);
  },
  // any number of lids, in the order he would win them
  lids(n) { const all = LEVEL_ORDER.flatMap(l => LEVEL_LIDS[l]), order = [...all, ...stars.map((_, i) => i).filter(i => !all.includes(i))]; n = clamp(n, 0, stars.length); order.forEach((i, k) => { stars[i] = k < n; }); this.reset(); },
  reset() { Dusk.S = Dusk.fresh(); Dusk.save(); saveStars(); Game.fresh = []; HUD.last = ''; this.dirty = true; Menu.draw(); },
  settle() { if (this.dirty && Game.state === 'play') { this.dirty = false; if (!World.level) Game.load('hub'); } },      // the street is built again, as it is with that many
  go(where, lid) {
    Menu.close(); this.cam = 0; Game.fresh = []; Game.state = 'play'; Game.load(where); if (lid === undefined) return;
    const s = World.stars.find(q => q.i === lid && q.live), P = Player; if (!s) return this.say('That lid is not out yet', 3.5, STAR_HINTS[lid]); if (Game.state === 'trip') { World.group.remove(World.trip.m); World.trip = null; Game.state = 'play'; }
    const q = s.m.position; let at = null; for (const r of [4, 3, 5.5]) for (let i = 0; i < 12 && !at; i++) at = roomFor(q.x + Math.sin(i * 0.524) * r, q.y, q.z + Math.cos(i * 0.524) * r); at = at || new V3(q.x + 3, q.y + 0.5, q.z); const yaw = Math.atan2(q.x - at.x, q.z - at.z);
    P.reset(at, yaw); Cam.yaw = yaw; if (waterAt(at.x, at.z) && at.y < waterAt(at.x, at.z).y - 1) P.set('swim'); updateCamera(0.016, true);
  },

  /* ---------- the videos ----------
     The picture is copied to a bigger canvas as it is drawn, pixel for pixel three times the size (twice on a phone), and the browser films that canvas.
     Nothing that belongs to this mode is ever drawn on it. */
  small: () => /Android|iPhone|iPad|Mobile|TV/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && !matchMedia('(pointer: fine)').matches),
  canRecord: () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream),
  TYPES: ['video/mp4;codecs=avc1.64002A,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'],
  film() { // the canvas and the stream every recording shares; made again when the shape of the window has changed
    const c = renderer.domElement, k = Math.max(1, Math.round((this.small() ? 720 : 1080) / c.height)), even = n => Math.round(n / 2) * 2; let w = even(c.width * k), h = even(c.height * k); if (Math.abs(h - 360 * k) < 8) h = 360 * k; if (w > 2560) { h = even(h * 1920 / w); w = 1920; }
    if (this.cv && this.cv.width === w && this.cv.height === h) return; this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d', { alpha: false }); this.g.fillRect(0, 0, w, h); this.stream = this.cv.captureStream();
    if (Sound.ctx) { if (!this.ear) { this.ear = Sound.ctx.createMediaStreamDestination(); Sound.out.connect(this.ear); } for (const t of this.ear.stream.getAudioTracks()) this.stream.addTrack(t); }
  },
  roll() {
    for (const type of this.TYPES) if (MediaRecorder.isTypeSupported(type)) try {
      const T = { rec: new MediaRecorder(this.stream, { mimeType: type, videoBitsPerSecond: this.small() ? 5e6 : 9e6, audioBitsPerSecond: 160000 }), chunks: [], t: 0, type, where: Game.state === 'title' ? 'title' : Game.where };
      T.rec.ondataavailable = e => { if (e.data.size) T.chunks.push(e.data); }; T.rec.onerror = () => { T.bad = true; }; T.rec.start(1000); return T;
    } catch (e) {}
    return null;
  },
  finish(T, save) { T.rec.onstop = () => { if (save) this.save(T); T.chunks = []; }; if (T.rec.state !== 'inactive') T.rec.stop(); else T.rec.onstop(); },
  dropLoops() { for (const T of this.loops) this.finish(T, false); this.loops = []; },
  record() {
    if (this.reel) { const T = this.reel; this.reel = null; this.finish(T, true); return; }
    if (!this.canRecord()) return this.say('This browser can not record', 4, 'Chrome on a computer or an Android phone can'); this.dropLoops(); this.film(); this.reel = this.roll(); if (!this.reel) this.say('The recorder would not start', 4);
  },
  clip() { // at any moment the older of two overlapping recordings holds at least the last 30 seconds
    if (this.reel) return this.say('Already recording'); if (!this.keep) return this.say(this.canRecord() ? 'Switch on KEEP LAST 30 SECONDS in the menu first' : 'This browser can not record', 3.5); const T = this.loops.shift(); if (!T) return; this.finish(T, true); this.dropLoops();
  },
  async save(T) {
    if (!T.chunks.length) return this.say('Nothing was recorded', 3); const mp4 = T.type.includes('mp4'), raw = new Blob(T.chunks, { type: mp4 ? 'video/mp4' : 'video/webm' }); let blob = raw; try { blob = await (mp4 ? Mux.mp4(raw) : Mux.webm(raw, T.t)); } catch (e) { console.warn('kept the video as the browser wrote it', e); } const d = new Date(), h = d.getHours(), two = n => String(n).padStart(2, '0');
    const name = 'reggie-' + ({ hub: 'street', level: 'trailer-park', snow: 'snow-globe', cave: 'undercroft', cellar: 'basement', skate: 'night-grind', castle: 'sky-castle' }[T.where] || T.where) + '-' + two(h % 12 || 12) + two(d.getMinutes()) + (h < 12 ? 'am' : 'pm') + (mp4 ? '.mp4' : '.webm');
    if (PhoneApp && PhoneApp.begin) { const ok = await this.hand(blob, name); this.last = null; return this.say(ok ? 'Saved to your gallery' : 'The phone would not save it', 4, name + ' · ' + this.clock(T.t) + ' · ' + Math.max(1, Math.round(blob.size / 1e6)) + ' MB'); }
    const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); this.last = { blob, name }; this.say('Saved to Downloads', 4, name + ' · ' + this.clock(T.t) + ' · ' + Math.max(1, Math.round(blob.size / 1e6)) + ' MB');
  },
  async hand(blob, name) { // to the app, a piece at a time
    if (!PhoneApp.begin(name, blob.type)) return false; const n = 3 << 18; let ok = true; for (let i = 0; ok && i < blob.size; i += n) { const d = await new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => done(''); r.readAsDataURL(blob.slice(i, i + n)); }); ok = !!d && PhoneApp.chunk(d.slice(d.indexOf(',') + 1)); } return PhoneApp.end(ok) && ok;
  },
  canShare() { try { return !!(this.last && navigator.canShare && navigator.canShare({ files: [new File([this.last.blob], this.last.name, { type: this.last.blob.type })] })); } catch (e) { return false; } },
  share() { const L = this.last; navigator.share({ files: [new File([L.blob], L.name, { type: L.blob.type })] }).catch(e => { if (e.name !== 'AbortError') this.say('Tap SHARE with your finger', 3, 'The browser will not open it from a controller'); }); },
  clock: t => (t / 60 | 0) + ':' + String(t % 60 | 0).padStart(2, '0'),

  // after the picture is drawn
  frame(dt) {
    const now = performance.now(), took = Math.min(1, (now - (this.clockAt || now)) / 1000); this.clockAt = now; if (!this.on) return; const live = !document.hidden && Game.state !== 'pause';
    if (this.keep && !this.reel && live) { const L = this.loops, n = L[L.length - 1]; if (!n || n.t >= 30) { if (!n) this.film(); const T = this.roll(); if (T) L.push(T); else this.keep = false; } if (L.length && L[0].t >= 60) this.finish(L.shift(), false); } else if (!this.keep && this.loops.length) this.dropLoops();
    const all = this.reel ? [this.reel] : this.loops; this.hold(!live); if (all.length && live) { this.paint(); for (const T of all) T.t += took; }
    if (this.reel && this.reel.bad) { this.say('The recording broke off', 4, 'What there is of it is being saved'); this.record(); } else if (this.reel && this.reel.t > 600) this.record(); else if (this.loops.some(T => T.bad)) { this.dropLoops(); this.keep = false; }
    const r = $('devrec'), t = this.reel ? '● REC ' + this.clock(this.reel.t) : ''; if (r.textContent !== t) { r.textContent = t; r.style.display = t ? 'block' : 'none'; }
    if (this.msgT > 0 && (this.msgT -= dt) <= 0) $('devmsg').style.display = 'none';
    this.infoT -= dt; if (this.infoT <= 0) { this.infoT = 0.2; const P = Player, i = $('devinfo'); i.style.display = this.info ? 'block' : 'none'; if (this.info) i.textContent = `${Game.where}  x ${P.pos.x.toFixed(1)}  y ${P.pos.y.toFixed(1)}  z ${P.pos.z.toFixed(1)}  facing ${Math.round(((P.yaw * 57.296) % 360 + 360) % 360)}  ${P.state}  ${$('fps').textContent}  ${renderer.info.render.calls} draws`; }
  },
  hold(stop) { for (const T of this.reel ? [this.reel, ...this.loops] : this.loops) if (stop && T.rec.state === 'recording') T.rec.pause(); else if (!stop && T.rec.state === 'paused') T.rec.resume(); },
  paint() {
    const c = renderer.domElement, g = this.g, W = this.cv.width, H = this.cv.height, k = Math.min(W / c.width, H / c.height), full = Math.abs(W / H - c.width / c.height) < 0.02, w = full ? W : c.width * k, h = full ? H : c.height * k, x = (W - w) / 2, y = (H - h) / 2;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; if (!full) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); } g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, h); g.imageSmoothingEnabled = true;
    const over = (a, fill) => { if (a > 0.005) { g.globalAlpha = a; g.fillStyle = fill; g.fillRect(x, y, w, h); g.globalAlpha = 1; } };
    if (+$('wet').style.opacity) { const q = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(w, h) / 2); q.addColorStop(0, 'rgba(60,190,220,.05)'); q.addColorStop(1, 'rgba(0,50,90,.45)'); over(1, q); }
    const S = this.show; if (S.health) over(+$('flash').style.opacity || 0, '#e02010'); g.setTransform(h / innerHeight, 0, 0, h / innerHeight, x, y); if (S.health || S.counts || S.words || S.tricks) this.overlay(g, S); g.setTransform(1, 0, 0, 1, 0, 0);
    const f = getComputedStyle($('fade')); over(+f.opacity, f.backgroundColor);
  },
  // the same things the page shows, in the same places, drawn again by hand: the browser films the canvas, not the page
  overlay(g, S) {
    const rect = e => e.getBoundingClientRect(), box = (e, fill) => { const r = rect(e); if (!r.width || !r.height) return; const s = getComputedStyle(e), b = parseFloat(s.borderTopWidth) || 0; g.beginPath(); g.roundRect(r.x + b / 2, r.y + b / 2, Math.max(0, r.width - b), Math.max(0, r.height - b), Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2, r.width / 2)); g.fillStyle = fill || s.backgroundColor; g.fill(); if (b) { g.lineWidth = b; g.strokeStyle = s.borderTopColor; g.stroke(); } };
    const put = (t, e, r, mid) => { const s = getComputedStyle(e), z = parseFloat(s.fontSize); g.font = `${s.fontWeight} ${z}px ${s.fontFamily}`; g.textAlign = mid ? 'center' : 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#141018'; g.fillStyle = s.color; if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; const x = mid ? r.x + r.width / 2 : r.x, y = r.y + r.height / 2 + z * 0.36; g.strokeText(t, x, y); g.fillText(t, x, y); };
    const words = (e, mid) => { for (const n of e.childNodes) { if (n.nodeType === 1) words(n, mid); else if (n.nodeType === 3 && n.data.trim()) { const q = document.createRange(); q.selectNodeContents(n); const r = q.getBoundingClientRect(); if (r.width) put(n.data, e, r, mid); } } };
    const bar = (i, u, fill) => { box(i); box(u, fill); }, fit = (c, r) => { if (r.width) g.drawImage(c, r.x, r.y, r.width, r.height); };
    if (S.health) { const m = $('mood'), r = rect(m); if (r.width) { box(m); g.save(); g.beginPath(); const b = r.height * 0.035; g.roundRect(r.x + b, r.y + b, r.width - 2 * b, r.height - 2 * b, r.height * 0.13); g.clip(); fit(m, r); g.restore(); for (const p of Mood8.pips) box(p); } const B = $('boss'); if (rect(B).width) { words(B, true); bar(B.querySelector('i'), $('bossbar')); } }
    if (S.counts) { fit($('face'), rect($('face'))); words($('lives')); words($('tr')); fit(TX.lid.image, rect(document.querySelector('#starrow .lid'))); const I = $('item'), b = I.querySelector('b'); if (I.className && rect(I).width) { put(I.className === 'jet' ? 'JET' : '✦ WAND', b, rect(b)); if (I.className === 'jet') bar(I.querySelector('i'), $('fuel')); } const Z = $('buzz'); if (rect(Z).width) { words(Z); bar(Z.querySelector('i'), $('buzzbar'), '#a4ee48'); } }
    if (S.words) { words($('big'), true); words($('sub'), true); }
    if (HUD.trick ? S.tricks : S.words) { const a = +getComputedStyle($('toast')).opacity; if (a > 0.01) { g.globalAlpha = a; words($('toast'), true); g.globalAlpha = 1; } }
    if (S.tricks) { const e = $('bal'), r = rect(e); if (r.width) { const up = r.height > r.width, q = up ? g.createLinearGradient(0, r.bottom, 0, r.top) : g.createLinearGradient(r.left, 0, r.right, 0); [[0, '#e01818'], [0.25, '#ffd428'], [0.42, '#3ecc60'], [0.58, '#3ecc60'], [0.75, '#ffd428'], [1, '#e01818']].forEach(s => q.addColorStop(...s)); box(e, q); box($('needle')); } }
  }
};
addEventListener('keydown', e => {
  if (e.repeat) return; if (Game.state === 'title') { const k = { KeyB: 'B', KeyA: 'A', KeyD: 'D', KeyY: 'Y' }[e.code]; if (k) Dev.spell(k); else Dev.typed = ''; }
  if (Dev.on) ({ Digit1: () => Dev.record(), Digit2: () => Dev.clip(), Digit3: () => Dev.menu() }[e.code] || (() => 0))();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) Dev.hold(true); });

/* ---------- its pages in the pause menu: [name, what it does, -, a note, the value, lit up] ---------- */
{
  const flip = (name, o, k, note, done) => [name, () => { o[k] = !o[k]; if (done) done(); Menu.draw(); }, 0, note, o[k] ? 'ON' : 'OFF', o[k]], sub = (name, page) => [name, () => Menu.go(page), 0, '', '▶'], act = (name, f) => [name, () => { Menu.close(); f(); }];
  Object.assign(Menu.LISTS, {
    dev: () => [
      [Dev.reel ? 'STOP AND SAVE' : 'START RECORDING', () => { Menu.close(); Dev.record(); }, 0, 'Videos go to your Downloads folder. This menu is never in them.', Dev.reel ? Dev.clock(Dev.reel.t) : ''],
      ['SAVE LAST 30 SECONDS', () => { Menu.close(); Dev.clip(); }, 0, 'You get at least the last 30 seconds, up to a minute.'],
      flip('KEEP LAST 30 SECONDS', Dev, 'keep', 'Always filming quietly in the background. Extra work for a phone or a TV box.', () => { if (!Dev.canRecord()) Dev.keep = false; }),
      flip('VIDEO: HEALTH FACE', Dev.show, 'health', 'Puts his face and the boss meter in the video.'), flip('VIDEO: LIDS, CAPS, LIVES', Dev.show, 'counts', 'Puts the counters and the item gauge in the video.'), flip('VIDEO: POP-UP MESSAGES', Dev.show, 'words', 'Puts YOU GOT A LID! and other messages in the video.'), flip('VIDEO: TRICK TEXT', Dev.show, 'tricks', 'Puts trick names and the balance bar in the video.'),
      ...(Dev.canShare() ? [['SHARE LAST VIDEO', () => Dev.share(), 0, Dev.last.name]] : []),
      ['FREE CAMERA', () => { Dev.setCam((Dev.cam + 1) % 3); Menu.draw(); }, 0, ['', Input.pad ? 'Sticks fly and look, A up, B down, RB fast. Reggie waits.' : 'WASD and mouse, Space up, Shift down, E fast. Reggie waits.', 'The camera stays where you left it, and you play in front of it.'][Dev.cam] || 'Fly the camera, or park it and play in front of it.', ['OFF', 'FLY', 'PARKED'][Dev.cam], Dev.cam > 0],
      flip('FREEZE THE WORLD', Dev, 'freeze', 'Everything stops dead. Fly the camera around it.'), flip('SLOW MOTION', Dev, 'slow', 'Quarter speed.'), flip("CAN'T DIE", Dev, 'god', 'Hits do not hurt, and falls put him back.'),
      flip('SCREEN: SHOW THE HUD', Dev, 'hud', 'Only for your own screen. The video has its own switches.', () => document.body.classList.toggle('nohud', !Dev.hud)), flip('SPEED AND POSITION', Dev, 'info', 'Frame rate, and exactly where he is. Send me that when you find a bug.'),
      sub('GO TO LEVEL', 'devlevel'), sub('GIVE ITEM', 'devitem'), sub('PLAY A DEATH', 'devdeath'), sub('SET LIDS', 'devset')],
    devset: () => { const n = starCount(), at = (k, name) => [name, () => Dev.lids(k), 0, 'Only in developer mode. Your own files are never touched.', k === n ? '◀' : '', k === n]; return [['ONE MORE', () => Dev.lids(n + 1), 0, 'In the order you would win them.', String(n)], ['ONE LESS', () => Dev.lids(n - 1), 0, 'In the order you would win them.', String(n)], at(0, 'NONE'), at(DUSK.first - 1, 'ONE BEFORE THE NIGHT'), at(DUSK.first, 'FIRST NIGHT'), at(DUSK.forever, 'NIGHT FOR GOOD'), at(stars.length, 'ALL'), sub('ONE LID AT A TIME', 'devpick'), [`THE NIGHT'S BOSS`, () => { Dusk.S = { ...Dusk.fresh(), beaten: !Dusk.S.beaten }; Dusk.save(); Dev.dirty = true; Menu.draw(); }, 0, 'Beaten means daylight, however many lids.', Dusk.S.beaten ? 'BEATEN' : 'NOT BEATEN', Dusk.S.beaten]]; },
    devpick: () => LEVEL_ORDER.map(l => [LEVEL_NAMES[l], () => { Dev.level = l; Menu.go('devflip'); }, 0, '', starsIn(l) + ' / ' + LEVEL_LIDS[l].length]),
    devflip: () => LEVEL_LIDS[Dev.level].map(i => [STAR_NAMES[i].toUpperCase(), () => { stars[i] = !stars[i]; Dev.reset(); }, 0, STAR_HINTS[i], stars[i] ? 'ON' : 'OFF', stars[i]]),
    devlevel: () => [act('THE STREET', () => Dev.go('hub')), ...LEVEL_ORDER.map(l => [LEVEL_NAMES[l], () => { Dev.level = l; Menu.go('devlid'); }, 0, '', '▶'])],
    devlid: () => { const where = ['', 'level', 'sewer', 'snow', 'dump', 'diner', 'bay', 'cave', 'cellar', 'factory', 'skate', 'castle', 'van'][Dev.level]; return [['START OF THE LEVEL', () => Dev.go(where)], ...LEVEL_LIDS[Dev.level].map(i => [STAR_NAMES[i].toUpperCase(), () => Dev.go(where, i), 0, STAR_HINTS[i]])]; },
    devitem: () => [act('SKATE LID', () => Dev.give('lid')), act('JETPACK', () => Dev.give('jet')), act('MAGIC WAND', () => Dev.give('wand')), act('RABID POP!', () => Dev.give('rabid')), act('NOTHING', () => Dev.give(''))],
    devdeath: () => [['KNOCKED OUT', 'ko'], ['FLATTENED', 'flat'], ['DROWNED', 'drown'], ['FROZEN', 'freeze'], ['LAVA', 'lava'], ['GOO', 'sink'], ['INTO THE DARK', 'void']].map(([n, k]) => act(n, () => Dev.death(k)))
  });
}
// which row starts the second column
const devCut = () => { const n = Menu.LISTS[Menu.page]().length; return Menu.page === 'dev' ? n - 10 : n > 7 ? Math.ceil(n / 2) : n; };
