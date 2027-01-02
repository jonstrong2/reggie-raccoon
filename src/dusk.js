/* =====================================================================
   THE NIGHT LOOP: with enough lids he comes home to the dark, and a van with its engine running.
   It stays night until he gets in. Lose, and there is one more day: one visit to one world, then night again.
   ===================================================================== */
const DUSK = { first: 20, forever: 23, park: [-9, 24], day: [20, 20], near: 40, closer: [27, 20, 14, 9, 6.5] };
const DUSK_KEY = i => 'reggie64-night' + (i + 1);
const Dusk = {
  // day: a day he still has to spend.  beaten: the sun is his.  rode: he has seen the ride.  falls: how often he was carried back
  S: null, van: null, coming: false, wakeT: 0, ridden: 0, rise: 0, chirp: 0, purr: 0, bolt: null,
  fresh: () => ({ day: false, beaten: false, rode: false, seen: false, falls: 0 }),
  read(i) { this.S = this.fresh(); try { const o = JSON.parse(localStorage.getItem(DUSK_KEY(i))); for (const k in this.S) if (o && typeof o[k] === typeof this.S[k]) this.S[k] = o[k]; } catch (e) {} },
  save() { try { localStorage.setItem(DUSK_KEY(slot), JSON.stringify(this.S)); } catch (e) {} },
  erase(i) { try { localStorage.removeItem(DUSK_KEY(i)); } catch (e) {} if (i === slot) this.S = this.fresh(); },
  due() { return !this.S.beaten && starCount() >= DUSK.first; },
  isNight() { return this.due() && !(this.S.day && starCount() < DUSK.forever); },
  lose() { this.S.day = true; this.save(); },
  win() { this.S.beaten = true; this.S.day = false; this.S.falls = 0; this.save(); },

  /* ---------- around every change of place ---------- */
  before(where, title) { // the old world is still there
    if (Night.isOn) Night.off(); Woozy.on = false; Woozy.auto = true; Woozy.free(); this.van = this.bolt = null; this.wakeT = this.rise = 0;
    if (where !== 'hub' && where !== 'van' && this.S.day) { this.S.day = false; this.save(); }      // that was the day he had
    this.coming = where === 'hub' && !title && this.isNight(); this.warm = where === 'hub' && !title && this.due() && !this.coming ? starCount() >= 22 ? 1 : starCount() === 21 ? 0.5 : 0 : 0; this.out = where === 'hub' && !title && this.due() && !this.coming;
  },
  after() { // the new one is built, and the camera is in it
    if (World.night) { moodCamera(); Night.on(true); this.makeVan(...DUSK.park, 0); this.van.openDoors(1); this.van.setGlow(1); const [x, z] = DUSK.park; Night.headlights(1, new V3(x, 3.6, z + 10), new V3(x, 0.5, z + 52)); this.lamp(); }
    else if (this.out) { const [x, z] = DUSK.day; this.makeVan(x, z, Math.atan2(7 - x, 62 - z)); this.van.openDoors(0); this.van.setGlow(0); this.sky(this.warm, 0); }
  },
  lamp() { const [x, z] = DUSK.park; Night.blast.set(x, 5, z - 11); Night.blastC.set(0xffc860); Night.glow.intensity = 26 + Math.sin(Game.time * 5) * 3; },
  makeVan(x, z, a) {
    const V = this.van = makeVan(), W = World, y = terrainAt(x, z); V.root.position.set(x, y, z); V.root.rotation.y = a; V.root.scale.setScalar(1); W.group.add(V.root); V.y = y; V.solids = [];
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(9, 21).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x05040c, transparent: true, opacity: 0.42, depthWrite: false })); dark.position.y = 0.16; V.root.add(dark);
    if (W.night) for (const [x0, x1, z0, z1, y0, y1] of [[-3.8, 3.8, -4.5, 9.8, 0, 9], [-3.8, 3.8, -9.7, -4.5, 0, 2.25], [-3.8, -3.3, -9.7, -4.5, 2.25, 9], [3.3, 3.8, -9.7, -4.5, 2.25, 9], [-3.8, 3.8, -9.7, -4.5, 8.5, 9]]) V.solids.push({ x0: x + x0, x1: x + x1, z0: z + z0, z1: z + z1, y0, y1 });
    else for (const k of [-6.4, 0, 6.4]) { const cx = x + Math.sin(a) * k, cz = z + Math.cos(a) * k; V.solids.push({ x0: cx - 3.8, x1: cx + 3.8, z0: cz - 3.8, z1: cz + 3.8, y0: 0, y1: k > 5 ? 5.2 : 9 }); }
    W.solids.push(...V.solids);
  },
  // at night every way in without a lock of its own is boarded up
  plug() {
    const W = World, plank = (w, h, d, x, y, z, rx = 0, rz = 0) => { const g = boxGeo(w, h, d, 0, 0.75); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); paint(g, 0x8a6a44, x, y, z); };
    for (const d of W.gates) {
      if (d.enter === 'walk') { for (const [y, r] of [[0.7, 0.08], [1.5, -0.1], [2.3, 0.05]]) plank(3.9, 0.62, 0.2, d.x, y, d.z + 0.16, 0, r); W.solids.push({ x0: d.x - 1.7, x1: d.x + 1.7, z0: d.z - 0.3, z1: d.z + 0.2, y0: 0, y1: 3 }); }
      if (d.enter === 'window') { const x = CE.win.x - 0.8; for (const [y, r] of [[0.9, 0.05], [2, -0.07], [3.1, 0.04]]) plank(0.2, 0.7, 6.8, x, y, d.z, r); W.solids.push({ x0: x - 0.2, x1: x + 1, z0: d.z - 3.2, z1: d.z + 3.2, y0: 0, y1: 4 }); }
      if (d.enter === 'drain') { for (const [y, r] of [[0.5, 0.05], [1.3, -0.05]]) plank(0.2, 0.6, 6, d.x + 0.1, y, d.z, r); W.solids.push({ x0: d.x - 0.6, x1: d.x + 0.2, z0: d.z - 2.7, z1: d.z + 2.7, y0: 0, y1: 2 }); }
    }
  },
  // k: how orange (1 is a full sunset).  dark: how much of the night is left in it
  sky(k, dark) {
    setMood(true); if (k > 0.75) sky.material.map = duskSky; else sky.material.color.lerp(new THREE.Color(0xffc896), k); const d = 1 - 0.72 * dark, c = h => new THREE.Color(h);
    hemi.color.lerp(c(0xffc8a4), k * 0.7); hemi.groundColor.lerp(c(0x9a6a58), k); hemi.intensity = (1.9 - 0.4 * k) * d; sun.color.lerp(c(0xff9a50), k * 0.9); sun.intensity = 1.9 * d; Mood.fog.lerp(c(0xf0a070), k).multiplyScalar(d); sky.material.color.multiplyScalar(d);
  },

  /* ---------- where he finds himself ---------- */
  put(x, z, yaw, lie) {
    const P = Player; P.reset(new V3(x, terrainAt(x, z), z), yaw); P.vel.set(0, 0, 0); if (lie) { P.set('getup'); P.stateT = -2.7; this.wakeT = 5; Woozy.on = true; Woozy.auto = false; Woozy.wink = -1; Woozy.lids = 1; }
    Cam.yaw = yaw; Cam.pitch = lie ? 0.24 : 0.3; Cam.idle = 0; updateCamera(0.016, true);
  },
  passOut() { const [x, z] = DUSK.park, n = clamp(this.S.falls - 1, 0, DUSK.closer.length - 1); this.put(x + (n % 2 ? -1.6 : 1.6), z - 9.8 - DUSK.closer[n], 0, true); HUD.toast(['How did you get here?', 'You were not lying here before.', 'Something dragged you. There are marks.', 'Closer.', 'It can wait. Can you?'][n], 4.5); },
  wake(won) { // out of the van, one way or the other
    if (won) { this.put(0, 100, Math.PI); this.rise = 6; this.sky(1, 1); HUD.toast('Morning. An actual, honest to god morning.', 5); return; }
    if (World.night) return this.passOut(); this.put(0, 104, Math.PI, true); HUD.toast('Daylight. You are on borrowed time: one world, then it gets dark.', 6);
  },
  carried() { if (this.isNight()) { this.S.falls++; this.save(); } },
  hello() { if (!World.night || this.S.seen) return false; this.S.seen = true; this.save(); return true; },

  /* ---------- getting in ---------- */
  climb() { const P = Player; if (P.sk) unmount(); if (P.item) loseItem(); this.ridden = 0; Game.state = 'ride'; HUD.toastT = 0; P.reset(new V3(DUSK.park[0], this.van.y + 2.3, DUSK.park[1] - 7), Math.PI); Sound.land(); },
  ride(dt) {
    const V = this.van, was = this.ridden, t = this.ridden += dt, long = !this.S.rode, hit = k => was < k && t >= k, P = Player; V.openDoors(1 - clamp((t - 0.55) / 0.16, 0, 1) ** 2);
    if (hit(0.71)) { Sound.crash(); Sound.pound(); Cam.shake = 0.4; V.setGlow(0); } if (t > 0.71) reggie.root.visible = false;
    if (long && hit(1.5)) { Sound.noise(1.5, 1900, 0.35); Sound.tone(70, 190, 2, 'sawtooth', 0.16); } if (long && t > 1.5) { const k = t - 1.5, z = DUSK.park[1] + 20 * k * k; V.root.position.z = z; for (const w of V.wheels) w.rotation.x = k * k * 11; P.pos.z = z - 7; Night.headlights(1, new V3(DUSK.park[0], 3.6, z + 10), new V3(DUSK.park[0], 0.5, z + 52)); if (k < 1.2) puff(DUSK.park[0] + rand(-3, 3), 0.5, z - 9, 0x9a98b0, 1, 3); }
    if (t > (long ? 3.1 : 1.1) && !Wipe.on) { this.S.rode = true; this.save(); Wipe.go(() => { reggie.root.visible = true; Game.state = 'play'; Game.load('van'); Game.noFade(); }); }
  },
  rideCamera(dt) { const [x, z] = DUSK.park, s = Cam.shake > 0 ? Cam.shake * 0.5 : 0; if (s) Cam.shake -= dt; camera.position.set(x + 4 + rand(-s, s), 5.6 + rand(-s, s), z - 25); camera.lookAt(x, 4.6, this.van.root.position.z - 9); },

  /* ---------- every step ---------- */
  step(dt, play) {
    const P = Player, V = this.van;
    if (this.wakeT > 0) { this.wakeT -= dt; const k = clamp(this.wakeT / 5, 0, 1), t = 1 - k; Woozy.lids = t < 0.14 ? 1 : t < 0.3 ? 1 - Math.sin((t - 0.14) / 0.16 * Math.PI) * 0.45 : Math.max(0, 1 - (t - 0.3) / 0.28); Woozy.blur = k; Woozy.double = k * 0.9; Woozy.k = k * 0.75; if (this.wakeT <= 0) { this.wakeT = 0; Woozy.on = false; Woozy.auto = true; Woozy.k = Woozy.lids = Woozy.blur = Woozy.double = 0; } }
    if (this.rise > 0) { this.rise = Math.max(0, this.rise - dt); const k = this.rise / 6; this.sky(smooth(k), smooth(k)); }
    if (World.night && V) {
      V.root.position.y = V.y + Math.sin(Game.time * 41) * 0.02; V.setGlow(1 + Math.sin(Game.time * 2.3) * 0.15);
      this.chirp -= dt; if (this.chirp <= 0) { this.chirp = rand(0.55, 1.1); const f = rand(4100, 4700), v = rand(0.008, 0.02); for (let i = 0; i < 3; i++) Sound.tone(f, f * 0.98, 0.035, 'sine', v, i * 0.055); }
      const [x, z] = DUSK.park, far = Math.hypot(P.pos.x - x, P.pos.z - z); this.purr -= dt; if (this.purr <= 0) { this.purr = 0.13; const v = 0.1 * clamp(1 - far / 75, 0, 1) ** 1.5; if (v > 0.002) Sound.tone(rand(44, 50), 38, 0.15, 'sawtooth', v); }
      if (play && Math.abs(P.pos.x - x) < 3.3 && P.pos.z > z - 10.9 && P.pos.z < z - 4 && P.pos.y < 8) this.climb();
    } else if (V) this.flee(dt, play);
  },
  flee(dt, play) { // it sits there until he comes near
    const P = Player, V = this.van, r = V.root, p = r.position, B = this.bolt;
    if (!B) { if (!play || this.wakeT > 0 || Math.hypot(P.pos.x - p.x, P.pos.z - p.z) > DUSK.near) return; this.bolt = { v: 0, t: 0, vy: 0, up: false, side: P.pos.x > 0 ? -8 : 8 }; for (const s of V.solids) wallOff(s); Sound.noise(1.8, 2100, 0.5); Sound.tone(80, 240, 2.4, 'sawtooth', 0.2); return; }
    if (B.gone) return; B.t += dt; B.v = Math.min(120, B.v + (B.t < 0.35 ? 12 : 62) * dt); const goal = p.z < 48 ? [7, 62] : [B.side, p.z + 40]; r.rotation.y = turnToward(r.rotation.y, Math.atan2(goal[0] - p.x, goal[1] - p.z), 2.6 * dt);
    p.x += Math.sin(r.rotation.y) * B.v * dt; p.z += Math.cos(r.rotation.y) * B.v * dt; for (const w of V.wheels) w.rotation.x += Math.max(B.v, 50) * dt / 1.9;
    const g = terrainAt(p.x, p.z); if (!B.up && p.z > 138) { B.up = true; B.vy = 24; Sound.noise(0.5, 400, 0.6); } if (B.up) { B.vy -= 34 * dt; p.y += B.vy * dt; r.rotation.x = -B.vy * 0.012; } else { p.y = g; r.rotation.x = B.t < 1 ? -0.07 * Math.sin(Math.min(1, B.t) * Math.PI) : 0; if (Math.random() < 0.7) puff(p.x - Math.sin(r.rotation.y) * 9, g + 0.6, p.z - Math.cos(r.rotation.y) * 9, 0xd8d4cc, 2, 4); }
    if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 6.5 && P.pos.y < p.y + 8) hurtPlayer(1, p.x, p.z);      // it does not brake for raccoons
    if (B.up && (p.y < g - 6 || p.z > 330)) { B.gone = true; r.visible = false; Sound.crash(); HUD.toast('Well. That was not suspicious at all.', 3); }
  }
};
Dusk.read(0);

/* ---------- where the van goes, for now: an empty room with two ways out ---------- */
function buildVan() {
  seed = 666; World = newWorld(); const W = World; Object.assign(W, { level: 12, mood: 'room', cell: 200, spawnYaw: 0, hush: true, kill: p => p.y < -12 }); W.spawn.set(0, 0.05, -13);
  block(0, -2, 0, 46, 2, 40, TX.concrete, { tile: 6 }); for (const s of [-1, 1]) { block(s * 23, 0, 0, 2, 16, 42, TX.concrete, { tile: 6 }); block(0, 0, s * 20, 46, 16, 2, TX.concrete, { tile: 6 }); } block(0, 16, 0, 48, 2, 42, TX.concrete, { tile: 6 });
  W.ways = [[9, 'win', 0xffd860, ['I BEAT HIM', 'the sun comes up']], [-9, 'lose', 0xff4a30, ['HE GOT ME', 'one more day']]].map(([x, way, hex, words]) => {
    for (const s of [-1, 1]) paint(boxGeo(0.7, 8, 0.7, 0), 0x3a3638, x + s * 2.9, 4, 18.7); paint(boxGeo(6.5, 0.7, 0.7, 0), 0x3a3638, x, 8.2, 18.7); const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 7.9).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: hex, fog: false })); m.position.set(x, 3.95, 18.9); W.group.add(m); sign(x, 10.2, 18.7, words, 7, Math.PI); return { x, way }; });
  sign(0, 5.2, 18.8, ['UNDER CONSTRUCTION', 'the showdown goes here'], 7.5, Math.PI); flushStatics();
}
function stepVan(play) {
  const P = Player; if (!play) return; const w = World.ways.find(q => Math.abs(P.pos.x - q.x) < 2.6 && P.pos.z > 17); if (!w) return;
  Game.state = 'leave'; Sound.appear(); const won = w.way === 'win'; Wipe.go(() => { won ? Dusk.win() : Dusk.lose(); Game.endBanner(); Game.state = 'play'; Game.load('hub'); Game.noFade(); Dusk.wake(won); });
}
