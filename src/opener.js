/* =====================================================================
   THE OPENING: trash night, a dart in the butt, and the can that should not have been kicked.
   Everything hangs on one clock, the sound's own, and every shot works out where everybody is from that clock alone.
   CUE comes from opener/cue.py: when each line starts, how long it is, and how loud it is from moment to moment.
   ===================================================================== */
const CUE = "/*OPENERCUE*/";
const Opener = {
  t: 0, live: false, into: false,      // into: it leads straight into a new game, not back to the title
  wait: 0, sure: 0, buf: {}, play: [], C: null, shot: -1, line: '',

  /* ---------- sound ---------- */
  unpack() { // true once both halves are ready. Asked for as soon as an empty file is on show, so there is little left to wait for
    const buf = this.buf; if (!Sound.ctx) return true;
    for (const k of ['openerMusic', 'openerSounds']) if (this.buf[k] === undefined && Sound.packed[k]) { this.buf[k] = null; Sound.ctx.decodeAudioData(Sound.packed[k].slice(0), b => { buf[k] = b; }, () => { buf[k] = false; }); }
    return ['openerMusic', 'openerSounds'].every(k => this.buf[k] || this.buf[k] === false || !Sound.packed[k]);
  },
  begin() { // both halves of the sound start on the same tick
    const c = Sound.ctx; this.play = []; if (!c) return; this.t0 = c.currentTime + 0.12; this.out = c.createGain(); this.out.gain.value = 1;
    this.a = [['openerMusic', Sound.tunes, 0.95], ['openerSounds', Sound.fx, 1.5]].map(([k, to, v]) => { const g = c.createGain(); g.gain.value = Sound.muted ? 0 : v; g.connect(to); if (this.buf[k]) { const s = c.createBufferSource(); s.buffer = this.buf[k]; s.connect(g); s.start(this.t0); this.play.push(s); } return g; });
  },
  hush(time) { const c = Sound.ctx, was = this.play; if (!c || !was.length) return; for (const g of this.a) { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, time / 4); } setTimeout(() => { for (const s of was) try { s.stop(); } catch (e) {} }, time * 1000 + 200); this.play = []; },

  /* ---------- in and out ---------- */
  start(into = false) {
    if (this.live) return; this.live = true; this.into = into; this.goal = null; this.ready = false; this.wait = 0; this.t = 0; this.shot = -1; this.line = ''; this.sure = 0; this.fired = this.glinted = this.dayed = false; this.done = {};
    Sound.init(); Sound.rest(); Sound.hold = Infinity; goFullScreen(); Game.state = 'opener'; $('title').style.display = $('files').style.display = 'none'; $('hud').style.display = 'none'; const o = $('opener'); o.style.display = 'block'; o.classList.remove('out'); o.querySelector('p').textContent = ''; this.black(1); Input.pressed = {};
  },
  build() {
    if (Game.where !== 'hub') Game.load('hub'); Player.reset(World.spawn, 0);
    const C = this.C = { all: new THREE.Group() }, own = r => r.root ? r : { root: r }, put = (r, n) => { C[n] = own(r); C.all.add(C[n].root); };
    put(addMouth(makeReggie(), true), 'R'); put(makeRoxy(), 'X'); put(makeBuck(), 'B'); put(makeVan(), 'V'); put(makeStreetCan(), 'c1'); put(makeStreetCan(), 'c2'); put(makeLasagna(), 'food'); put(makeBow(), 'bow'); put(makePeel(), 'peel');
    C.dart = own(makeDart()); C.dart2 = own(makeDart()); put(makeDart(), 'fly'); C.R.body.add(C.dart.root); C.X.torso.add(C.dart2.root); C.shade = ['R', 'X', 'B', 'V'].map((n, i) => { const m = new THREE.Mesh(blob.geometry, blob.material); C.all.add(m); m.scale.setScalar([1.15, 1.1, 3.4, 11][i]); m.rotation.x = -Math.PI / 2; return m; });
    scene.add(C.all); this.day(false); moodCamera(); Night.on(); this.seat();
  },
  // his things and hers, put where a scene starts
  seat() {
    const C = this.C; C.c1.root.position.set(18.4, 0.13, 110); C.c2.root.position.set(18.4, 0.13, 114.5); C.c1.root.rotation.set(0, 0.4, 0); C.c2.root.rotation.set(0, -0.3, 0); C.X.setLids(0);
  },
  day(on) { for (const m of [reggie.root, blob]) m.visible = on; aimArrow.visible = false; },
  black(k) { const f = $('fade'); f.style.transition = 'none'; f.style.background = '#000'; f.style.opacity = k; this.dark = k; },
  nudge() { if (!this.ready) return; if (this.sure > 0) return this.end(true); this.sure = 3; },
  // Whoever does not come back is thrown out while the screen is black, so there is nothing left to clear up when the game takes over
  toss(list) { const keep = new Set(); World.group.traverse(o => { if (o.material) [].concat(o.material).forEach(m => keep.add(m)); }); reggie.root.traverse(o => { if (o.material) [].concat(o.material).forEach(m => keep.add(m)); }); keep.add(blob.material); for (const r of list) r.traverse(o => { if (!o.isMesh || o.geometry === blob.geometry) return; o.geometry.dispose(); for (const m of [].concat(o.material)) if (!keep.has(m)) m.dispose(); }); },
  strike() { // everybody off the street
    Burst.stop(); Night.off(); if (Night.free) Night.free(); Woozy.on = false; Woozy.step(0); Woozy.k = Woozy.lids = Woozy.blur = Woozy.double = 0; const C = this.C; if (C) { scene.remove(C.all); this.toss([C.all]); } this.C = null; this.day(true);
  },
  end(cut) {
    const c = Sound.ctx, rest = c && !cut && this.play.length ? this.t0 + CUE.length + 0.1 - c.currentTime : 0.4; this.strike(); this.live = false; if (cut) this.hush(0.5); else this.play = []; this.buf = {};
    const o = $('opener'); o.classList.add('out'); o.querySelector('p').textContent = ''; o.querySelector('small').style.opacity = 0; setTimeout(() => { if (!this.live) o.style.display = 'none'; }, 900);
    const f = $('fade'); f.style.background = ''; f.style.transition = cut ? 'opacity .5s' : 'none'; f.style.opacity = 0; Sound.hold = c ? c.currentTime + Math.max(0, rest) : 0;
    camera.fov = this.fov0 || 62; camera.up.set(0, 1, 0); camera.updateProjectionMatrix(); Input.pressed = {};
    if (this.into) { Player.reset(World.spawn, World.spawnYaw); animateReggie(0.016); Cam.yaw = World.spawnYaw; Cam.pitch = 0.33; Game.start(); updateCamera(0.016, true); return; }
    Player.reset(World.spawn, 0); animateReggie(0.016); $('title').style.display = 'flex'; Title.t = cut ? 0 : 0.01; Title.select(0); Input.pressed = {}; Game.state = 'title';
  },

  /* ---------- a frame ---------- */
  tick(dt) {
    const P = Input.pressed, hit = P.jump || P.start || P.pause || P.attack; Input.pressed = {};
    if (!this.ready) { if (!this.unpackedFor(dt)) return; this.fov0 = camera.fov; this.build(); this.show(0, 0); this.begin(); this.ready = true; return; }
    if (hit && this.t > 0.6) { this.nudge(); if (!this.live) return; }
    const c = Sound.ctx, heard = c && this.play.length && c.state === 'running' ? c.currentTime - this.t0 : null;
    let t = this.t + dt; if (heard !== null && Math.abs(heard - t) > 0.05) t = heard > t + 0.4 || heard < t - 0.4 ? heard : lerp(t, heard, 0.15);      // the sound leads: small slips are eased away, big ones jumped
    if (c && this.play.length && c.state !== 'running') return;                                                                               // the page is out of sight
    dt = clamp(t - this.t, 0, 0.1); this.t = t = Math.max(0, t); if (this.sure > 0) this.sure -= dt; $('opener').querySelector('small').style.opacity = this.sure > 0 ? 1 : 0; $('opener').querySelector('small').textContent = 'PRESS AGAIN TO SKIP';
    if (t > CUE.at.day - 1 && Sound.ctx && !Sound.songs.hub) Sound.unpack('hub');
    if (t >= CUE.at.logo + (this.into ? 2.7 : -1.2)) return this.end(false);
    this.show(t, dt); if (this.into) this.handOver(t, t - CUE.at.logo + 1.2);
  },
  unpackedFor(dt) { this.wait += dt; return this.wait > 0.1 && (!Sound.ctx || this.unpack() || this.wait > 15); },
  show(t, dt) {
    Game.time += dt; for (const m of World.movers) m.update(Game.time); this.stage(t, dt); this.turn(t); this.puffs(dt);
    sun.position.set(Player.pos.x + 18, Player.pos.y + 42, Player.pos.z + 30); sun.target.position.copy(Player.pos); camera.updateMatrixWorld(); sky.position.copy(camera.position); sunDisc.position.copy(camera.position).add(new V3(170, 190, -260)); moodCamera();
    Night.step(dt); Burst.step(dt); Woozy.step(dt); this.C.all.updateMatrixWorld(true); Woozy.on ? Woozy.draw() : renderer.render(scene, camera); this.words(t);
  },
  dust(x, y, z, c, n, v) { const k = World.effects.length; puff(x, y, z, c, n, v); for (const e of World.effects.slice(k)) e.m.scale.setScalar(0.3 + Math.random() * 0.4); },
  // A new game: the logo slams on, flies off again, and he turns round with the lens behind him, ready to go
  handOver(t, u) {
    if (u <= 0) return; $('opener').classList.add('out'); Title.t = u < 2 ? u : Math.max(0, 2 - (u - 2) * 1.6); if (Title.t > 0) Title.render(0);
  },
  turn(t) {
    const u = t - CUE.at.logo - 1.5, { R, bow } = this.C; if (!this.into || u <= 0) return; const k = smooth(u / 1.1), W = World;
    if (!this.goal) { const p = camera.position.clone(), q = camera.quaternion.clone(); Player.reset(W.spawn, W.spawnYaw); Cam.yaw = W.spawnYaw; Cam.pitch = 0.33; Cam.idle = 9; updateCamera(0.016, true); this.day(false); this.goal = { p: camera.position.clone(), q: camera.quaternion.clone() }; camera.position.copy(p); camera.quaternion.copy(q); }
    const step = Math.sin(Math.min(1, u / 0.8) * Math.PI * 3) * 0.45 * (1 - k); R.root.rotation.y = W.spawnYaw * k; this.pose(R, this.mix({ cx: -0.5, cz: 0.5, az: 0.5, brow: 1, lid: 0.2 }, { cx: 0, lx: step, mx: -step, brow: 0.4, hx: 0.05 }, k), t); if (k > 0.45) bow.root.visible = false; else { R.root.updateMatrixWorld(true); bow.root.position.copy(R.arms[1].localToWorld(new V3(0, -0.66, 0.1))); }
    camera.position.lerp(this.goal.p, k); camera.quaternion.slerp(this.goal.q, k);
  },
  puffs(dt) { World.effects = World.effects.filter(e => { e.life -= dt; if (!e.ring) { e.v.y -= e.gravity * dt; e.m.position.addScaledVector(e.v, dt); } if (e.life <= 0) { World.group.remove(e.m); return false; } return true; }); },
  words(t) { let s = ''; for (const k in CUE.voice) { const v = CUE.voice[k]; if (v.say && t >= v.t - 0.05 && t < v.t + v.d + 0.35) s = v.say; } if (s !== this.line) { this.line = s; $('opener').querySelector('p').textContent = s; } },
  loud(who, t) { let k = 0; for (const id in CUE.voice) if (id[0] === who) { const v = CUE.voice[id], i = (t - v.t) * 30; if (i >= 0 && i < v.env.length - 1) k = lerp(+v.env[i | 0], +v.env[(i | 0) + 1], i % 1) / 9; } return k; },
  once(name, t, at) { if (t >= at && !this.done[name]) { this.done[name] = true; return true; } return false; },

  /* ---------- posing ----------
     A pose is a handful of numbers; anything left out stands easy. Reggie and Roxy share the same joints. */
  EASY: { y: 0.72, bx: 0, by: 0, bz: 0, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, ax: 0, ay: 0, az: 0.28, cx: 0, cy: 0, cz: 0.28, lx: 0, lz: 0, mx: 0, mz: 0, tail: -0.5, wag: 0.3, brow: 0, lid: 0 },      // a: his right arm (-x), c: his left; l and m: the legs
  pose(r, p, t) {
    const q = Object.assign({}, this.EASY, p), w = Math.sin(t * 3) * q.wag; r.body.position.y = q.y; r.body.rotation.set(q.bx, q.by, q.bz); r.torso.rotation.set(q.tx, q.ty, q.tz + Math.sin(t * 2.2) * 0.012); r.head.rotation.set(q.hx, q.hy, q.hz);
    r.arms[0].rotation.set(q.ax, q.ay, -q.az); r.arms[1].rotation.set(q.cx, q.cy, q.cz); r.legs[0].rotation.set(q.lx, 0, -q.lz); r.legs[1].rotation.set(q.mx, 0, q.mz); if (r.elbows) { r.elbows[0].rotation.x = -(q.ae || 0.15); r.elbows[1].rotation.x = -(q.ce || 0.15); }
    r.tail.forEach((s, i) => s.rotation.set(i ? 0.12 : q.tail, w * 0.35, 0)); r.setBrows(q.brow); r.setLids(q.lid);
  },
  mix(a, b, k) { const o = {}, E = this.EASY; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) o[n] = lerp(a[n] ?? E[n] ?? 0, b[n] ?? E[n] ?? 0, k); return o; },
  keys(list, t) { // [[time, pose, seconds to get there], ...]
    let p = list[0][1]; for (const [at, q, d = 0.25] of list.slice(1)) if (t >= at) p = this.mix(p, q, smooth((t - at) / d)); return p;
  },
  talk(r, k, big = 1) { r.setMouth(clamp(k * 1.25 * big, 0, 1)); return k; },
  buck(t, o = {}) { // on his feet; walk: steps, each with its own time
    const B = this.C.B, s = Math.sin(t * 1.7) * 0.02, w = o.walk || 0; B.body.position.y = 2.75 + Math.abs(Math.sin(w)) * 0.12 + (o.y || 0); B.body.rotation.set(o.bx || 0, o.by || 0, (o.bz || 0) + Math.sin(w) * 0.05); B.torso.rotation.set((o.tx || 0) + s, o.ty || 0, o.tz || 0); B.belly.scale.setScalar(1 + s); B.head.rotation.set(o.hx || 0, o.hy || 0, o.hz || 0);
    const A = [o.a || [0.1 + Math.sin(w) * 0.3, -0.35], o.c || [0.1 - Math.sin(w) * 0.3, -0.35]]; B.arms.forEach((a, i) => { a.shoulder.rotation.set(A[i][0], A[i][3] || 0, (i ? 1 : -1) * (A[i][2] ?? 0.22)); a.elbow.rotation.set(A[i][1], A[i][4] || 0, 0); });
    B.legs.forEach((l, i) => { const q = Math.sin(w) * (i ? -1 : 1), on = o.walk !== undefined ? 1 : 0; l.hip.rotation.set(-q * 0.5 * on + (o.hip || 0), 0, (i ? 1 : -1) * 0.06); l.knee.rotation.x = Math.max(0, -Math.cos(w) * (i ? -1 : 1)) * 0.7 * on + (o.knee || 0); });
    B.setBrows(o.brow ?? 0.6); B.setLids(o.lid ?? 0.15);
  },
  cam(from, at, fov = 50, roll = 0, shake = 0) {
    const t = this.t, n = (a, b) => (Math.sin(t * a) + Math.sin(t * b + 1)) * 0.5, j = shake * 0.16, h = 0.012; camera.position.set(from[0] + n(0.9, 1.7) * h * 3 + n(61, 83) * j, from[1] + n(1.1, 2.1) * h * 2 + n(73, 97) * j, from[2] + n(0.7, 1.9) * h * 3);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } camera.up.set(0, 1, 0); camera.lookAt(at[0], at[1], at[2]); if (roll) camera.rotateZ(roll);
  },
  glide(a, b, k) { return a.map((v, i) => lerp(v, b[i], k)); },
  hide(...n) { const C = this.C; for (const k of ['R', 'X', 'B', 'V', 'c1', 'c2', 'food', 'bow', 'peel', 'fly']) C[k].root.visible = !n.includes(k); C.dart.root.visible = C.dart2.root.visible = false; },
  ground() { // soft shadows under whoever is standing about
    const C = this.C; [C.R, C.X, C.B, C.V].forEach((r, i) => { const m = C.shade[i], p = r.root.position; m.visible = r.root.visible && p.y < 3 && !(r.inCan); m.position.set(p.x, (p.x > 15.6 ? 0.13 : 0.05) + 0.03 + i * 0.004, p.z); if (i === 3) { m.scale.set(8, 19, 1); m.rotation.z = r.root.rotation.y; } });
  },
  van(x, z, turn) { const V = this.C.V; V.root.position.set(x, 0.05, z); V.root.rotation.set(0, turn, 0); V.root.updateMatrixWorld(true); return V; },

  /* ---------- the scene ---------- */
  stage(t, dt) {
    const A = CUE.at, C = this.C, { R, X, B, V } = C, E = (n, d) => smooth((t - A[n]) / d), since = n => t - A[n], r = this.loud('r', t), x = this.loud('x', t), b = this.loud('b', t); let dark = 0;
    R.inCan = X.inCan = false; C.R.root.scale.setScalar(1.02); R.root.rotation.set(0, -Math.PI / 2, 0); X.root.rotation.set(0, -Math.PI / 2, 0); R.setMouth(0); X.setMouth(0); B.setMouth(0); B.scratches.visible = t > A.claw; X.bow.visible = true; B.rifle.visible = t < A.blink; if (B.cigar) B.cigar.visible = t < A.claw; Woozy.on = false; this.hide('fly');
    const from = new V3(5.6, 2.9, 113.6), face = Math.atan2(22.4, -4.6);      // where the van stands, nose to the cans
    if (t < A.eyes2) { const k = 1 - (1 - clamp((t - A.lights) / 1.5, 0, 1)) ** 2.4; this.van(-4 - 34 * (1 - k), 116.6 + 7 * (1 - k), face + 0.1 * (1 - k)); V.root.visible = t > A.lights; V.openDoors(0); V.setGlow(0); }

    /* 1. down from the moon */
    if (t < A.close) {
      const k = smooth(t / A.close), j = Math.max(0, 1 - Math.abs(t - A.rattle1 - 0.3) * 3) + Math.max(0, 1 - Math.abs(t - A.rattle2 - 0.4) * 2.2); dark = 1 - smooth(t / 0.9);
      this.cam(this.glide([3, 11, 128], [9.5, 2.6, 113.5], k), this.glide([118, 64, 6], [18.4, 1.4, 111.6], smooth((t - 0.3) / (A.close - 1.2))), lerp(46, 44, k)); this.hide('R', 'X', 'B', 'V', 'food', 'bow', 'peel', 'fly');
      C.c1.root.rotation.set(Math.sin(t * 47) * 0.07 * j, 0.4, Math.sin(t * 39) * 0.08 * j); C.c1.lid.position.y = 2.1 + Math.abs(Math.sin(t * 31)) * 0.22 * j; C.c1.lid.rotation.x = Math.sin(t * 29) * 0.12 * j;
      if (since('junk') > 0) for (const [n, s, h] of [['peel', 1, 5.5], ['food', -1, 0]]) if (h) { const u = since('junk'), g = C[n].root; g.visible = true; g.position.set(18.4 - 5 * u, 2.3 + 8 * u - 9 * u * u, 110 + 2.2 * u * s); g.rotation.set(u * 9, u * 5, 0); }
      if (this.once('junk', t, A.junk)) this.dust(18.4, 2.5, 110, 0xd8c8a0, 7, 4);
    } else {
      C.c1.root.rotation.set(0, 0.4, 0); C.c1.lid.position.y = 2.1; C.c1.lid.rotation.set(0, 0, 0);
      /* 2 to 4. two raccoons and a lasagna */
      const foodAt = (p, turn) => { C.food.root.position.copy(p); C.food.root.rotation.set(0.25, turn, 0.1); };
      if (t < A.buck) {
        const up = E('pop', 0.22) - 0.12 * Math.sin(clamp((t - A.pop) / 0.5, 0, 1) * Math.PI), ux = E('roxpop', 0.2), scared = E('lights', 0.2), lid = since('pop');
        C.bow.root.visible = false; C.c1.lid.position.set(-2.4 * smooth(lid / 0.9), lid > -0.05 ? Math.max(-1.95, 2.1 + 9 * lid - 14 * lid * lid) : 2.1, 1.6 * smooth(lid / 0.9)); C.c1.lid.rotation.x = lid > 0 ? Math.min(lid * 8, 6.28) : 0; if (ux > 0) { C.c2.lid.position.set(1.1, 0.95, 0.6); C.c2.lid.rotation.set(0.4, 0, -1.25); }
        R.inCan = X.inCan = true; R.root.visible = up > 0.02 || lid > 0; X.root.visible = ux > 0.02; R.root.position.set(18.3, lerp(-1.4, 1.12, up), 110); X.root.position.set(18.3, lerp(-1.4, 1.14, ux), 114.5);
        const nod = Math.sin(t * 9) * r * 0.1;
        this.pose(R, this.keys([[0, { ax: -2.85, cx: -2.85, az: 0.2, cz: 0.2, brow: -0.8, hx: -0.12 }], [A.r1 + 1.0, { ax: -0.95, cx: -0.95, az: 0, cz: 0, brow: -0.9, hx: 0.2, hz: 0.12 }, 0.35], [A.r1 + 2.1, { ax: -2.85, cx: -2.85, az: 0.15, cz: 0.15, brow: -0.6, hx: -0.15, hz: -0.1, tx: -0.1, y: 0.8 }, 0.2], [A.roxpop, { ax: -1.1, cx: -1.1, az: 0, cz: 0, hy: -0.9, brow: 0.2 }, 0.2], [A.x1 + 0.9, { ax: -1.2, cx: -1.2, hy: -0.8, brow: 0.9, lid: 0.3, hx: 0.1 }, 0.25], [A.lights + 0.12, { ax: -1.5, cx: -1.5, az: 0.1, cz: 0.1, hy: 0.15, hx: -0.12, brow: -1, lid: -0.5, y: 0.66 }, 0.12], [A.r2, { ax: -1.1, cx: -1.1, az: 0.2, cz: 0.2, hy: -0.55, brow: -1, lid: -0.4, hz: 0.1 }, 0.3], [A.r2 + 1.2, { ax: -1.0, cx: -1.0, az: 0.2, cz: 0.2, hy: 0.1, brow: -1, lid: -0.6, y: 0.6 }, 0.25]], t), t);
        R.head.rotation.x += nod; this.talk(R, r);
        const bite = since('x1') > CUE.voice.x1.d ? 1 : 0;
        this.pose(X, this.keys([[0, { brow: 0, az: 0.4, cz: 0.5 }], [A.snatch - 0.15, { hy: 0.75, ty: 0.35, ax: -1.45, az: -0.5, cz: 0.5, brow: 0.3, ae: 0.1 }, 0.15], [A.snatch + 0.2, { hy: 0.4, ax: -1.5, ae: 1.2, az: 0.2, cz: 0.7, ce: 1.6, cx: 0.3, brow: 0.35, lid: 0.35, hz: 0.14 }, 0.25], [A.x1 + 0.8, { hy: 0.75, ax: -1.2, ae: 1.4, az: 0.3, cz: 0.7, ce: 1.6, cx: 0.3, brow: 0.5, lid: 0.4, hz: -0.12, hx: 0.05 }, 0.2], [A.lights + 0.12, { hy: -0.1, ax: -1.2, ae: 1.2, az: 0.3, brow: -0.9, lid: -0.4, y: 0.68 }, 0.12], [A.r2 + 1.2, { hy: -0.1, ax: -1.0, ae: 1.2, az: 0.3, brow: 0.9, lid: 0.25, hz: 0.06, hx: 0.08 }, 0.4]], t), t); this.talk(X, x);
        R.root.updateMatrixWorld(true); X.root.updateMatrixWorld(true); const hr = new V3(0, 0, 0); for (const a of R.arms) hr.add(a.localToWorld(new V3(0, -0.6, 0.05))); hr.multiplyScalar(0.5); foodAt(hr.add(new V3(-0.12, lerp(-0.12, 0.05, clamp((hr.y - 2.2) / 0.6, 0, 1)), 0)), 0); C.food.root.visible = R.root.visible && t > A.pop;
        if (C.food.corner) { const c = C.food.corner; if (!c.userData.home) c.userData.home = c.position.clone(); C.food.root.updateMatrixWorld(true); if (t > A.snatch) { const q = X.arms[0], h = (X.hands ? X.hands[0].getWorldPosition(new V3()) : q.localToWorld(new V3(0, -0.6, 0.05))); h.y += 0.1; c.position.copy(C.food.root.worldToLocal(h)); } else c.position.copy(c.userData.home); }
        C.peel.root.visible = R.root.visible; R.head.updateWorldMatrix(true, false); C.peel.root.position.copy(R.head.localToWorld(new V3(-0.05, 0.47, 0))); R.head.getWorldQuaternion(C.peel.root.quaternion);
        if (this.once('pop', t, A.pop)) this.dust(18.4, 2.6, 110, 0xe8d8a8, 10, 4); if (this.once('roxpop', t, A.roxpop)) this.dust(18.4, 2.6, 114.5, 0xffb0d8, 8, 3);
        if (t < A.roxpop) this.cam(this.glide([13.9, 3.0, 111.0], [14.5, 2.9, 110.7], E('close', 4)), [18.3, 2.75, 110.15], 42);
        else if (t < A.lights) this.cam(this.glide([12.6, 3.0, 113.9], [13.2, 2.9, 113.4], E('roxpop', 2.5)), this.glide([18.3, 2.45, 112.2], [18.3, 2.45, 112.9], E('roxpop', 0.5)), 42);
        else this.cam(this.glide([10.9, 2.5, 112.7], [12.6, 2.5, 112.4], E('lights', 4.5)), [18.3, 2.3, 112.25], 44, 0, since('lights') < 1.5 ? 0.25 : 0);
        const k = clamp(since('lights') / 1.5, 0, 1); if (k > 0) { const s = smooth(k); Night.headlights(Math.min(1, k * 4), new V3(lerp(-24, 5.6, s), 2.9, lerp(150, 113.6, s)), new V3(18.5, 1.6, lerp(90, 112.3, smooth(k * 1.3)))); } B.root.visible = false;
      }
      /* 5. Buck */
      else if (t < A.run) {
        const go = clamp((t - A.step1 + 0.35) / (A.step3 - A.step1 + 0.5), 0, 1), px = lerp(6.9, 9.3, go), pz = lerp(109.3, 110.9, go), yaw = Math.atan2(18.4 - px, 112 - pz), aim = E('cock', 0.35); Night.headlights(0.6, from, new V3(15, 2, 112.2)); this.hide('food', 'bow', 'peel', 'fly', 'R', 'X'); B.root.position.set(px, 0.05, pz); B.root.rotation.set(0, yaw, 0);
        const bl = E('b1', 0.4); this.buck(t, { walk: go < 1 ? go * Math.PI * 3 : undefined, a: [lerp(-0.25, -1.3, aim), lerp(-0.9, -0.55, aim), lerp(0.3, 0.05, aim)], c: [lerp(0.1, -1.15, aim), lerp(-0.5, -0.8, aim), lerp(0.3, -0.35, aim)], hx: 0.12 + Math.sin(t * 7) * b * 0.06, hz: bl * 0.1 * Math.sin(t * 1.4), brow: 0.8, lid: 0.25, tx: 0.06 }); this.talk(B, b); if (t > A.cock) { B.root.updateMatrixWorld(true); castStance(B, 'aim', 1 - aim); }
        for (const n of ['step1', 'step2', 'step3']) if (this.once(n, t, A[n])) { this.dust(px + 0.6, 0.3, pz, 0x8c8a98, 6, 3); this.jolt = 1; } this.jolt = Math.max(0, (this.jolt || 0) - dt * 4);
        if (t < A.b1 - 0.15) { const k = E('step2', 1.4); this.cam([13.2, 0.55, 112.6], this.glide([7.6, 0.9, 110.2], [8.9, 5.2, 110.8], k), 46, 0, this.jolt); } else this.cam(this.glide([14.6, 1.7, 112.9], [13.4, 2.6, 112.6], E('b1', 4)), this.glide([9.3, 5.7, 110.9], [9.3, 6.0, 110.9], E('b1', 3)), 42, -0.05);
      }
      /* 6. thwip */
      else if (t < A.rox) {
        Night.headlights(0.85, from, new V3(14, 1.4, 111)); this.hide('food', 'bow', 'peel', 'fly', 'B'); X.inCan = true; X.root.position.set(18.3, 1.02, 114.5); this.pose(X, { hy: -0.5, ax: -1.3, cx: -1.3, ae: 0.5, ce: 0.5, brow: -0.9, lid: -0.3 }, t); C.c1.lid.position.set(-2.4, -1.95, 1.6); C.c2.lid.position.set(1.1, 0.95, 0.6); C.c2.lid.rotation.set(0.4, 0, -1.25);
        const j = clamp(since('run') / 0.6, 0, 1), run = t < A.hit1, x0 = lerp(18.3, 15.0, j), y0 = j < 1 ? lerp(1.0, 0.05, j) + Math.sin(j * Math.PI) * 1.3 : 0.05, z0 = lerp(110, 107.6, j); C.dart.root.visible = !run; C.dart.root.position.set(0.17, -0.04, -0.3); C.dart.root.rotation.set(0.25, -0.25, 0);
        const hop = Math.max(0, Math.sin(clamp(since('hit1') / 0.45, 0, 1) * Math.PI)) * 1.1, sway = E('wooz', 0.8), fall = E('fall', 0.55), q = since('hit1'), wob = Math.sin(t * 2.6) * 0.22 * sway; R.root.position.set(lerp(x0, 12.6, fall * 0.75), y0 + hop, z0 + lerp(0, 1.2, fall));
        const turn = run ? 2.9 : lerp(lerp(2.9, 0.25, smooth(q / 0.4)), -2.1, smooth((t - A.wooz) / 0.9)); R.root.rotation.y = turn + wob * 0.5;
        this.pose(R, this.keys([[0, { ax: -1.2, cx: 0.9, lx: -0.9, mx: 0.8, brow: -1, lid: -0.5, bx: 0.2 }], [A.hit1, { ax: -2.7, cx: -2.7, az: 0.6, cz: 0.6, brow: -1, lid: -0.8, tx: -0.35, hx: -0.4, lz: 0.5, mz: 0.5, tail: 0.6 }, 0.08], [A.r3 + 0.35, { ty: -0.5, hy: -1.0, hx: 0.3, ax: 0.9, az: 0.25, cx: -0.5, cz: 0.5, brow: 0.9, lid: 0.1, tx: 0.1 }, 0.3], [A.wooz, { ty: -0.45, hy: -0.9, hx: 0.25, ax: 0.5, az: 0.3, cx: 0.1, brow: -0.9, lid: 0.45 }, 0.7], [A.r4 + 1.2, { ty: 0.1, hy: 0.1, hx: 0.1, hz: 0.35, ax: -0.9, az: 0.2, cx: 0, brow: -1, lid: 0.6, bz: 0.1 }, 0.8], [A.fall, { bx: 1.45, y: 0.36, ax: -2.6, cx: -2.4, az: 0.5, cz: 0.5, hy: 0.5, hx: -0.15, lid: 0.85, lz: 0.2, mz: 0.3, tail: -1.5 }, 0.5]], t), t); R.body.rotation.z += wob; R.head.rotation.z += wob * 0.8; if (run && j >= 1) R.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 22 + i * Math.PI) * 1.1; }); this.talk(R, r);
        if (t > A.shot1 && run) { const k = (t - A.shot1) / 0.15; C.fly.root.visible = true; C.fly.root.position.set(lerp(9.5, R.root.position.x - 0.3, k), lerp(4, 0.9, k), lerp(111, R.root.position.z + 0.2, k)); C.fly.root.lookAt(R.root.position.x + 9, 0.3, R.root.position.z); } if (this.once('hit1', t, A.hit1)) this.dust(R.root.position.x, 0.9, R.root.position.z + 0.3, 0xff9ad0, 9, 4); if (this.once('fell', t, A.fall + 0.35)) this.dust(R.root.position.x, 0.3, R.root.position.z, 0xa8a4b8, 8, 3);
        if (t < A.wooz) this.cam(this.glide([9.6, 1.9, 104.6], [11.1, 1.7, 105.2], E('hit1', 1.6)), [15, 1.15 + hop * 0.4, 107.7], 44, 0, Math.max(0, 1 - q * 4) * (q > 0 ? 1 : 0)); else this.cam(this.glide([11.6, 1.5, 105.0], [12.0, 1.35, 105.6], E('wooz', 4)), [lerp(15, 13.5, fall), lerp(1.3, 0.6, fall), lerp(107.8, 108.4, fall)], 40, 0.09 * Math.sin(t * 1.3) * sway);
      }
      /* 7. one for her */
      else if (t < A.eyes) {
        Night.headlights(0.85, from, new V3(16, 1.8, 114)); this.hide('food', 'bow', 'peel', 'fly', 'B'); X.inCan = true; X.root.position.set(18.3, 1.05, 114.5); C.c2.lid.position.set(1.1, 0.95, 0.6); C.c2.lid.rotation.set(0.4, 0, -1.25); C.c1.lid.position.set(-2.4, -1.95, 1.6); this.lie(t); C.dart2.root.visible = t > A.hit2 && t < A.pull2; C.dart2.root.position.set(-0.3, 0.42, 0.14); C.dart2.root.rotation.set(0, Math.PI - 0.6, 0);
        this.pose(X, this.keys([[0, { hy: 0.5, hx: 0.25, ax: -1.3, cx: -1.3, ae: 0.5, ce: 0.5, brow: -1, lid: -0.5 }], [A.hit2, { hx: -0.1, tx: -0.14, ax: -1, cx: -1, brow: 0.3, lid: -0.4 }, 0.07], [A.hit2 + 0.35, { hx: 0.35, hy: -0.5, ax: -0.6, cx: -0.6, brow: 0.8, lid: 0.35 }, 0.25], [A.pull2 - 0.25, { hx: 0.3, hy: -0.4, cx: -1.3, ce: 1.6, cz: -0.5, ax: -0.5, brow: 0.9, lid: 0.3 }, 0.2], [A.pull2 + 0.1, { hx: 0.02, hy: -0.2, cx: -1.0, ce: 1.0, cz: 0.9, ax: -0.5, brow: 1, lid: 0.3 }, 0.18], [A.claws, { hx: 0.16, hy: -0.12, ax: -1.75, ae: 1.35, az: 0.55, cx: -1.75, ce: 1.35, cz: 0.55, tx: 0.16, brow: 1.1, lid: 0.25, y: 0.76 }, 0.14]], t), t); X.setMouth(t > A.claws ? 0.55 : 0);
        if (t > A.shot2 && t < A.hit2) { const k = (t - A.shot2) / 0.15; C.fly.root.visible = true; C.fly.root.position.set(lerp(10, 17.7, k), lerp(4.2, 2.3, k), lerp(111.4, 114.3, k)); C.fly.root.lookAt(30, 1, 117); } if (this.once('hit2', t, A.hit2)) this.dust(17.9, 2.3, 114.4, 0xff9ad0, 8, 3);
        this.cam(this.glide([14.0, 2.7, 113.4], [15.0, 2.6, 113.7], E('hit2', 2.2)), [18.3, 2.5, 114.45], 40, 0, t > A.claws ? 0.3 * Math.max(0, 1 - since('claws') * 2) : 0);
      }
      /* 8 to 10. from where Reggie is lying */
      else if (t < A.boom) {
        R.root.visible = false; this.hide('food', 'bow', 'peel', 'fly', 'R'); Woozy.on = true; const nap = t > A.blink, eye = [12.7, 0.62, 109.6]; C.c1.lid.position.set(-2.4, -1.95, 1.6);
        if (!nap) {
          const go = clamp((t - A.near1 + 0.4) / (A.near3 - A.near1 + 0.4), 0, 1), bend = E('b2', 0.6) * 0.85 - 0.3 * (1 - E('near3', 0.5)) * 0, px = lerp(4.2, 7.4, go), pz = lerp(112.5, 110.6, go); X.root.visible = C.c2.root.visible = true; Night.headlights(0.4, from, new V3(13, 2, 110)); B.root.position.set(px, 0.05, pz); B.root.rotation.set(0, Math.atan2(eye[0] - px, eye[2] - pz), 0);
          this.buck(t, { walk: go < 1 ? go * Math.PI * 3 : undefined, bx: bend * 0.5, tx: bend * 0.25, hx: bend * 0.05 + Math.sin(t * 7) * b * 0.06, hip: -bend * 0.5, a: [0.1, -0.5, 0.35], c: [-0.2 - bend * 0.6, -0.6, 0.3], brow: 0.5, lid: 0.3 }); this.talk(B, b);
          for (const n of ['near1', 'near2', 'near3']) if (this.once(n, t, A[n])) this.jolt = 0.6; this.jolt = Math.max(0, (this.jolt || 0) - dt * 3);
          Object.assign(Woozy, { k: 0.75, blur: lerp(0.6, 0.3, E('eyes', 1.5)), double: 0.5 + 0.1 * Math.sin(t), lids: t < A.eyes + 0.6 ? 1 - 0.85 * smooth(since('eyes') / 0.55) : E('blink', 0) + 0.15 }); Woozy.lids = t > A.blink - 0.35 ? lerp(0.15, 1, smooth((t - A.blink + 0.35) / 0.35)) : Woozy.lids;
          this.cam(eye, this.glide([6.5, 1.3, 111.2], [7.4, 5.2, 110.6], E('near2', 1.5)), 62, 0.26, this.jolt);
        } else {
          /* the van has been backed up to them, doors open */
          const hx = -0.94, hz = -0.34, cx = 4.2 + hx * 9.8, cz = 111 + hz * 9.8; this.van(cx, cz, Math.atan2(hx, hz)); V.openDoors(1); V.root.visible = true; Night.headlights(0.35, new V3(22, 5, 112), new V3(6, 3.5, 107)); X.root.visible = true; C.c2.root.visible = false; const reel = E('claw', 0.25) * (1 - E('b3', 2.6) * 0.5), thr = clamp((t - A.throw) / (A.thud - A.throw), 0, 1), gone = t > A.throw;
          const bx = lerp(6.6, 7.0, E('b3', 1)), bz = lerp(105.6, 105.0, E('b3', 1)); B.root.position.set(bx, 0.05, bz); B.root.rotation.set(0, lerp(1.0, -0.15, E('throw', 0.3) * (1 - E('b4', 0.4))) , 0);
          const clutch = E('claw', 0.12) * (1 - E('throw', 0.1) * 0.25), wind = smooth((t - A.throw + 0.3) / 0.3) * (1 - thr);
          this.buck(t, { a: [lerp(-0.3, -2.35, clutch), lerp(-0.4, -1.95, clutch), lerp(0.3, -0.1, clutch)], c: gone ? t > A.b4 - 0.1 ? [-1.5, -0.3, 0.2] : [-1.9, -0.2, 0.1] : [-1.5 - wind * 0.7, -0.35, 0.15], tx: -0.3 * reel + 0.05, hx: -0.45 * reel + Math.sin(t * 8) * b * 0.08, hz: 0.25 * Math.sin(t * 13) * reel, brow: t > A.b4 - 0.1 ? -1 : t > A.claw ? -0.7 : 0.8, lid: t > A.b4 - 0.1 ? -0.5 : t > A.claw && !gone ? 0.9 : 0.2 }); this.talk(B, b, t > A.claw ? 1.3 : 1);
          B.root.updateMatrixWorld(true); const hand = (B.arms[1].hand || B.arms[1].elbow).localToWorld(new V3(0, -0.45, 0)); const fight = t < A.throw;
          if (fight) { const s = Math.sin(t * 9) * 0.22; X.root.position.set(hand.x + 0.1, hand.y - 2.25, hand.z); X.root.rotation.set(0, lerp(0.9, -1.9, E('claw', 0)) , s * 0.5); const sl = since('claw'), c = sl > -0.1 && sl < 0.5 ? Math.sin(sl * 38) : 0; X.root.rotation.y = lerp(1.9, B.root.rotation.y + Math.PI + 0.9, E('claw', 0.15)) + Math.sin(t * 5) * 0.35; this.pose(X, { y: 0.72, lx: Math.sin(t * 14) * 0.9, mx: -Math.sin(t * 14) * 0.9, ax: -1.7 + Math.sin(t * 11) * 0.5 - c * 0.9, ae: 0.7, cx: -1.7 - Math.sin(t * 11) * 0.5 + c * 0.9, ce: 0.7, brow: 1.1, lid: 0.15, hx: -0.15, hz: s, wag: 0.8 }, t); this.talk(X, x, 1.2); }
          else { // over his shoulder and in
            const floor = V.root.localToWorld(new V3(-1.2, 2.3, -7.3)); if (!this.from) this.from = X.root.position.clone(); if (thr < 1) { X.root.position.lerpVectors(this.from, floor, thr); X.root.position.y += Math.sin(thr * Math.PI) * 1.6; X.root.rotation.set(-thr * 6.28, B.root.rotation.y, 0); this.pose(X, { ax: -2.6, cx: -2.6, lx: -0.5, mx: 0.5, brow: -1, lid: -0.5 }, t); X.setMouth(0.8); }
            else { X.root.position.copy(floor); const kick = Math.max(...['kick1', 'kick2', 'kick3'].map(n => since(n) > -0.22 && since(n) < 0.3 ? 1 - Math.abs(since(n)) * 3.2 : 0)), call = t < A.kick1 - 0.3, out = new V3(eye[0], 2, eye[2]), lookOut = Math.atan2(out.x - floor.x, out.z - floor.z), can = V.can.getWorldPosition(new V3()), toCan = Math.atan2(can.x - floor.x, can.z - floor.z); X.root.rotation.set(0, call ? lookOut : toCan + 0.25, 0);
              this.pose(X, call ? { y: 0.7, ax: -1.6, cx: -1.5, ae: 0.1, ce: 0.3, tx: 0.3, hx: -0.2, brow: -1, lid: -0.5 } : { y: 0.7, lx: -1.7 * kick, tx: -0.35 * kick, ax: 0.5, cx: 0.3, az: 0.7, cz: 0.7, brow: 1.1, lid: 0.2 }, t); this.talk(X, x, 1.3); V.can.rotation.z = -0.16 * kick * Math.sin(t * 40) - 0.12 * E('kick3', 0.3); }
          }
          const g = E('glow', 1.2) * 0.55 + E('kick1', 0.2) * 0.15 + E('kick2', 0.2) * 0.3; V.setGlow(g * (0.85 + 0.15 * Math.sin(t * 17))); for (const n of ['claw', 'thud', 'kick1', 'kick2', 'kick3']) if (this.once(n, t, A[n])) this.jolt = n === 'claw' ? 1 : 0.7; this.jolt = Math.max(0, (this.jolt || 0) - dt * 3);
          if (this.once('clawp', t, A.claw)) { const h = B.head.getWorldPosition(new V3()); this.dust(h.x + 0.6, h.y + 0.3, h.z + 0.6, 0xff4030, 8, 4); }
          if (!this.fired && t >= A.boom - Burst.BOOM) { this.fired = true; Burst.fire(V.can.localToWorld(new V3(0, 1.4, 0))); }
          const wide = E('throw', 0.5); Object.assign(Woozy, { k: 0.6, blur: lerp(0.28, 0.14, E('eyes2', 2)), double: 0.3 + 0.08 * Math.sin(t * 1.3), lids: lerp(1, 0.1, smooth(since('eyes2') / 0.5)) }); if (t < A.eyes2) Woozy.lids = 1;
          this.cam(eye, this.glide(this.glide([7.3, 4.5, 105.2], [4.8, 3.3, 109.0], wide), [6.4, 4.5, 106.9], E('b4', 0.35)), lerp(62, 52, E('glow', 1.5) * (1 - E('b4', 0.3))), lerp(0.2, 0.12, wide), this.jolt);
        }
      }
      /* 11. and off they go over the rooftops */
      else if (t < A.day) {
        const u = since('boom'), p = Math.max(0, since('peel')), ang = lerp(Math.atan2(-0.94, -0.34), Math.PI * -1, smooth(p / 1.3)), hx = Math.sin(ang), hz = Math.cos(ang), run = 2 * p + 6.8 * p * p, cx = lerp(4.2 - 0.94 * 9.8, -6.5, smooth(p / 1.6)), cz = 111 - 0.34 * 9.8 - run; this.hide('food', 'bow', 'peel', 'fly', 'B', 'X'); this.lie(t); this.van(cx + (p > 0 ? Math.sin(t * 30) * 0.05 : 0), cz, Math.atan2(hx, hz) + Math.sin(p * 5) * 0.14 * Math.max(0, 1 - p * 0.5)); V.root.rotation.x = -0.05 * smooth(p * 4) * Math.max(0, 1 - p); V.openDoors(p > 0 ? 0.55 + 0.45 * Math.sin(t * 9) : 1); V.setGlow(Math.max(0, 1 - u)); V.can.rotation.z = -1.45; V.wheels.forEach(w => { w.rotation.x += dt * (p > 0 ? 24 : 0); }); C.c1.lid.position.set(-2.4, -1.95, 1.6); C.c2.root.rotation.z = 1.5 * E('boom', 0.5); C.c2.root.position.set(18.0, 0.13 + 0.8 * E('boom', 0.5), 115.4); C.c2.lid.position.set(1.1, 2.1, 2.6);
        if (p > 0 && Math.random() < dt * 30) this.dust(cx - hx * 7, 0.4, cz - hz * 7, 0xb8b4c4, 2, 3);
        if (t < A.eyes3) this.cam(this.glide([-13, 6, 143], [-15, 9, 146], u / 4.4), this.glide([4, 9, 104], [4, 19, 90], smooth(u / 2.2)), 66, 0, Math.max(0, 1.4 - u));
        else { R.root.visible = false; Woozy.on = true; const s = since('eyes3'), n = A.shut - A.eyes3; Object.assign(Woozy, { k: 0.9, blur: 0.3 + 0.35 * s / n, double: 0.4 + 0.3 * s / n, lids: s < 0.4 ? 1 - s * 2.2 : s < n * 0.42 ? 0.12 : s < n * 0.55 ? 0.75 : lerp(0.35, 1, smooth((s / n - 0.6) / 0.4)) }); this.cam([12.7, 0.62, 109.6], [-4, 5.5, 92], 60, 0.24); }
        dark = E('shut', 0.3);
      }
      /* 13 to 15. the morning after */
      else {
        if (!this.dayed) { this.dayed = true; Burst.stop(); Night.off(); Woozy.step(0); Woozy.free(); this.toss([X.root, B.root, V.root, C.food.root, C.peel.root]); C.c2.root.position.set(18.0, 0.93, 115.4); } dark = 1 - E('day', 1.4); this.hide('X', 'B', 'V', 'food', 'peel', 'fly'); C.c1.lid.position.set(-2.4, -1.95, 1.6); C.c2.root.rotation.z = 1.5; C.c2.lid.position.set(1.1, 2.1, 2.6); const bow = C.bow.root, lay = [1.2, 0.24, t < A.wide ? 107.65 : 107.1];
        bow.scale.setScalar(1.25); bow.position.set(...lay); bow.rotation.set(-1.1, 0.5, 0.2);
        if (t < A.look) { // face down on the road
          C.dart.root.visible = t < A.pluck; C.dart.root.position.set(0.17, -0.04, -0.3); C.dart.root.rotation.set(0.25, -0.25, 0); R.root.position.set(12.6, 0.05, 109); R.root.rotation.y = -2.1; const held = t > A.pluck;
          this.pose(R, this.keys([[0, this.FLAT], [A.r5 - 0.2, { bx: 1.2, y: 0.4, ax: -2.0, cx: -2.0, az: 0.5, cz: 0.5, hx: -0.5, hy: 0.1, brow: -0.6, lid: 0.65, lz: 0.2, mz: 0.3, tail: 0.3 }, 0.7], [A.r5 + 0.7, { bx: 0.15, y: 0.3, lx: -1.45, mx: -1.45, lz: 0.25, mz: 0.25, ax: 0.5, cx: -2.2, az: 0.5, cz: 0.1, hx: 0.15, hz: 0.1, brow: -0.5, lid: 0.5, tail: 0.3 }, 0.6], [A.pluck - 0.3, { bx: 0.15, y: 0.34, lx: -1.45, mx: -1.45, lz: 0.25, mz: 0.25, ax: 0.8, az: 0.15, cx: -0.4, hx: 0.1, hy: -0.7, ty: -0.3, brow: 0.7, lid: 0.3, tail: 0.3 }, 0.3], [A.pluck, { bx: 0.05, y: 0.36, lx: -1.45, mx: -1.45, lz: 0.25, mz: 0.25, ax: -1.75, az: -0.15, cx: -0.3, hx: -0.05, hy: -0.2, brow: -1, lid: -0.5, tail: 0.3 }, 0.14], [A.pluck + 0.6, { bx: 0.1, y: 0.31, lx: -1.45, mx: -1.45, lz: 0.25, mz: 0.25, ax: -1.6, az: -0.1, cx: -0.3, hx: 0.1, hy: -0.15, brow: 0.8, lid: 0.35, tail: 0.3 }, 0.25]], t), t); this.talk(R, r);
          if (held) { R.root.updateMatrixWorld(true); C.fly.root.visible = true; C.fly.root.position.copy(R.arms[0].localToWorld(new V3(0.0, -0.62, 0.25))); C.fly.root.rotation.set(-1.2, 0.5, 0); } bow.visible = false;
          const near = E('r5', 1.0); this.cam(this.glide([9.3, 3.8, 104.4], [9.9, 1.5, 104.9], near), this.glide([12.6, 0.3, 109], [12.5, 1.1, 108.8], near), 42);
        } else if (t < A.wide) { // what is that on the road
          const go = smooth(since('look') / 1.3); R.root.position.set(lerp(7.5, 2.4, go), 0.05, lerp(108.6, 107.3, go)); R.root.rotation.y = -1.45; this.pose(R, go < 0.98 ? { bx: 0.12, hx: 0.1, brow: -0.9, lx: Math.sin(t * 11) * 0.8, mx: -Math.sin(t * 11) * 0.8, ax: -Math.sin(t * 11) * 0.7, cx: Math.sin(t * 11) * 0.7 } : this.keys([[0, { hx: 0.45, brow: -1, lid: -0.3, tx: 0.1 }], [A.r6 + CUE.voice.r6.d * 0.5, { hx: 0.3, hy: 0.5, brow: -1, lid: -0.5 }, 0.3]], t), t); this.talk(R, r); this.cam(this.glide([-0.6, 0.75, 108.6], [-0.9, 0.8, 108.3], go), this.glide([5, 1.5, 107.9], [2.4, 1.45, 107.3], go), 48);
        } else if (t < A.bow) { const u = since('wide') / (A.bow - A.wide); R.root.position.set(1.9, 0.05, 107); R.root.rotation.y = -0.4; this.pose(R, { tx: -0.25, hx: -0.5, ax: -2.3, cx: -2.3, az: 0.35, cz: 0.35, brow: -1, lid: 0.3, tail: -0.1 }, t); R.setMouth(0.95); this.cam(this.glide([7, 9, 119], [11, 24, 133], smooth(u)), this.glide([1.9, 1.5, 107], [0, 2, 92], smooth(u)), 52);
        } else { // the hero of the piece
          const k = E('bow', 0.5), up = t > A.pick, n = E('cap', 0.18) * (1 - smooth((t - A.cap - 0.4) / 0.3)); R.root.position.set(0, 0.05, 106); R.root.rotation.y = up ? 0 : 0.35; if (up) { R.root.updateMatrixWorld(true); bow.position.copy(R.arms[1].localToWorld(new V3(0, -0.66, 0.1))); bow.rotation.set(0.2, 0.2, 0.2); bow.scale.setScalar(1.1); } else bow.position.set(0.35, 0.2, 107.0);
          const close = E('r7', 2.5); this.pose(R, this.keys([[0, { bx: 0.9, y: 0.5, lx: -1.0, mx: -1.0, cx: -1.5, cz: 0.1, hx: -0.1, brow: -0.9, lid: 0.3 }], [A.pick, { cx: -1.55, cz: -0.12, hx: 0.34, brow: -1, lid: 0.35 }, 0.5], [A.glint + 1.1, { cx: -1.1, cz: 0.1, hx: -0.3, hy: -0.45, brow: -0.4, lid: 0 }, 0.35], [A.r7 - 0.45, { cx: -0.95, cz: 0.15, hx: 0.06, brow: 1, lid: 0.3, tx: 0.03 }, 0.4], [A.r7 + CUE.voice.r7.d * 0.55, { cx: -0.5, cz: 0.5, az: 0.5, hx: 0.1, brow: 1.1, lid: 0.35, tx: 0.05, lz: 0.12, mz: 0.12 }, 0.25], [A.cap - 0.2, { ax: -2.75, az: -0.05, cz: 0.5, hx: 0.12, brow: 0.9, lid: 0.3, lz: 0.12, mz: 0.12 }, 0.2], [A.cap + 0.45, { az: 0.45, cz: 0.45, hx: 0, brow: 0.5, lid: 0.15, lz: 0.1, mz: 0.1 }, 0.3]], t), t); R.head.rotation.y += n * 0.25; this.talk(R, r);
          if (!this.glinted && t >= A.glint) { this.glinted = true; Burst.glint(new V3(-52, 50, -130)); }
          const end = smooth((t - A.cap - 0.35) / (A.logo - 1.35 - A.cap)), z = 106; if (t > A.glint + 0.75 && t < A.r7 - 0.5) this.cam(this.glide([3.2, 1.0, 111.5], [2.9, 1.05, 111], E('glint', 2.4)), this.glide([-4, 7.5, 86], [-5, 8.5, 86], E('glint', 2.4)), 60); else this.cam(this.glide(this.glide([1.5, 1.35, z + 3.9], [0.7, 1.5, z + 2.9], close), [0, 2.1, z + 5.3], end), this.glide([0, 1.5, z], [0, 1.75, z], end), lerp(44, this.fov0, end));
        }
      }
    }
    this.ground(); this.black(clamp(dark, 0, 1));
  },
  FLAT: { bx: 1.5, y: 0.34, ax: -2.6, cx: -2.4, az: 0.5, cz: 0.5, hy: 0.5, hx: -0.15, lid: 1, lz: 0.2, mz: 0.3, tail: -1.5 },
  lie(t) { const C = this.C, R = C.R; R.root.visible = true; R.root.position.set(12.6, 0.05, 109); R.root.rotation.set(0, -2.1, 0); this.pose(R, this.FLAT, t); C.dart.root.visible = true; C.dart.root.position.set(0.17, -0.04, -0.3); C.dart.root.rotation.set(0.25, -0.25, 0); }
};
