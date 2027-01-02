/* =====================================================================
   THE NIGHT LOOP: with enough lids he comes home to the dark, and a van with its engine running.
   It stays night until he beats what is in the can. Lose every life, and there is one more day: one visit to one world, then night again.
   ===================================================================== */
// spots: [x, z, which way it faces]. It waits at whichever end of the street he is not
const DUSK = { first: 20, forever: 23, spots: [[-9, 24, 1], [-7, 132, -1]], day: [20, 20], near: 40, closer: [27, 20, 14, 9, 6.5] };
const DUSK_KEY = i => 'reggie64-night' + (i + 1);
const Dusk = {
  // day: a day he still has to spend.  check: he got as far as Buck's door.  falls: how often he was carried back
  S: null, van: null, coming: false, wakeT: 0, ridden: 0, rise: 0, chirp: 0, purr: 0, bolt: null,
  spot: [-9, 24, 1],
  fresh: () => ({ day: false, check: false, seen: false, falls: 0 }),
  read(i) { this.S = this.fresh(); try { const o = JSON.parse(localStorage.getItem(DUSK_KEY(i))); for (const k in this.S) if (o && typeof o[k] === typeof this.S[k]) this.S[k] = o[k]; } catch (e) {} },
  save() { try { localStorage.setItem(DUSK_KEY(slot), JSON.stringify(this.S)); } catch (e) {} },
  erase(i) { try { localStorage.removeItem(DUSK_KEY(i)); } catch (e) {} if (i === slot) this.S = this.fresh(); },
  due() { return !stars[PD.lid] && starCount() >= DUSK.first; },
  isNight() { return this.due() && !(this.S.day && starCount() < DUSK.forever); },
  lose() { this.S.day = true; this.save(); },
  // a place by the van: x to its left, z ahead of its middle
  by(x, z) { const [X, Z, s] = this.spot; return [X + s * x, Z + s * z]; },

  /* ---------- around every change of place ---------- */
  before(where, title) { // the old world is still there
    if (Night.isOn) Night.off(); Woozy.on = false; Woozy.auto = true; Woozy.free(); this.van = this.bolt = null; this.wakeT = this.rise = 0;
    if (where !== 'hub' && where !== 'van' && this.S.day) { this.S.day = false; this.save(); }      // that was the day he had
    this.dawn = !!Game.pendingStar && Game.pendingStar.i === PD.lid; this.from = World ? World.level : 0; this.coming = where === 'hub' && !title && this.isNight(); this.warm = where === 'hub' && !title && this.due() && !this.coming ? starCount() >= 22 ? 1 : starCount() === 21 ? 0.5 : 0 : 0; this.out = where === 'hub' && !title && this.due() && !this.coming;
  },
  after() { // the new one is built, and the camera is in it
    if (Game.where === 'hub' && (World.dark || stars[PD.lid])) {
      if (this.from !== 12 || this.dawn) { const g = World.gates.find(d => d.level === this.from), z = this.from === 11 ? 24 : this.from === 6 ? -160 : g ? g.z : 106; this.spot = stars[PD.lid] ? DUSK.spots[0] : Math.abs(z - 24) > Math.abs(z - 132) ? DUSK.spots[0] : DUSK.spots[1]; }
      const [x, z, s] = this.spot; if (World.dark) { moodCamera(); Night.on(true); } this.makeVan(x, z, s > 0 ? 0 : Math.PI); this.van.openDoors(1); this.van.setGlow(1); this.van.can.rotation.set(-1.5708, 0, 0.5); this.van.can.position.set(0.5, 1, -5.4);      // it fell over, and it is not empty
      for (const [r, y, c] of [[0.99, 2.78, 0xffb020], [0.78, 2.8, 0xffe08a], [0.5, 2.82, 0xfffbe0]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.y = y; this.van.can.add(m); } shine(0, 3, 0, 5.5, 0xffc040, 0.75, this.van.can);
      if (World.dark) { const a = this.by(0, 10), b = this.by(0, 52); Night.headlights(1, new V3(a[0], 3.6, a[1]), new V3(b[0], 0.5, b[1])); this.lamp(); nightStreet({ x, z, yaw: s > 0 ? 0 : Math.PI }); this.clear = true; }
    }
    else if (this.out) { const [x, z] = DUSK.day; this.makeVan(x, z, Math.atan2(7 - x, 62 - z)); this.van.openDoors(0); this.van.setGlow(0); this.sky(this.warm, 0); }
  },
  lamp() { const [x, z] = this.by(0, -11); Night.blast.set(x, 5, z); Night.blastC.set(0xffc860); Night.glow.intensity = 26 + Math.sin(Game.time * 5) * 3; },
  makeVan(x, z, a) {
    const V = this.van = makeVan(), W = World, y = terrainAt(x, z); V.root.position.set(x, y, z); V.root.rotation.y = a; V.root.scale.setScalar(1); W.group.add(V.root); V.y = y; V.solids = [];
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(9, 21).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x05040c, transparent: true, opacity: 0.42, depthWrite: false })); dark.position.y = 0.16; V.root.add(dark);
    if (W.dark || stars[PD.lid]) for (const [x0, x1, z0, z1, y0, y1] of [[-3.8, 3.8, -4.5, 9.8, 0, 9], [-3.8, 3.8, -9.7, -4.5, 0, 2.25], [-3.8, -3.3, -9.7, -4.5, 2.25, 9], [3.3, 3.8, -9.7, -4.5, 2.25, 9], [-3.8, 3.8, -9.7, -4.5, 8.5, 9]]) V.solids.push(a ? { x0: x - x1, x1: x - x0, z0: z - z1, z1: z - z0, y0, y1 } : { x0: x + x0, x1: x + x1, z0: z + z0, z1: z + z1, y0, y1 });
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
  passOut() { const [vx, vz, s] = this.spot, n = clamp(this.S.falls - 1, 0, DUSK.closer.length - 1), [x, z] = this.by(n % 2 ? -1.6 : 1.6, -9.8 - Math.min(DUSK.closer[n], s > 0 ? 99 : 9)); this.put(x, z, s > 0 ? 0 : Math.PI, true); HUD.toast(['How did you get here?', 'You were not lying here before.', 'Something dragged you. There are marks.', 'Closer.', 'It can wait. Can you?'][n], 4.5); },
  // out of the can: on his own feet, thrown out on his back, or by way of the sky
  spit(how) {
    const P = Player, s = this.spot[2], a = s > 0 ? Math.PI : 0;
    if (how === 'sky') { const [x, z] = this.by(8.5, -9); P.reset(new V3(x, SKY.y, z), Math.PI); P.ground = null; P.set('ragdoll'); P.comet = true; P.tossed = true; P.vel.set(0, -6, 0); Sound.hurt(); Cam.yaw = Math.PI; Cam.pitch = 0.95; Cam.idle = 0; return updateCamera(0.016, true); }
    const [x, z] = this.by(0, how ? -10.6 : -14); P.reset(new V3(x, this.van.y + (how ? 2.6 : 0), z), a); if (how === 'died') { P.set('ragdoll'); P.vel.set(0, 8, -s * 9); P.bounced = false; P.tossed = true; Sound.hurt(); } if (how === 'star') { P.set('eject'); P.vel.set(0, 11.5, -s * 7); Sound.triple(); }
    Cam.yaw = s > 0 ? 0 : Math.PI; Cam.pitch = 0.3; Cam.idle = 0; updateCamera(0.016, true);
  },
  wake(won) { // out of the van, one way or the other
    if (won) { this.put(0, 100, Math.PI); this.rise = 6; this.sky(1, 1); HUD.toast('Morning. An actual, honest to god morning.', 5); return; }
    if (World.dark) return this.passOut(); this.put(0, 104, Math.PI, true); HUD.toast('Daylight. You are on borrowed time: one world, then it gets dark.', 6);
  },
  carried() { if (this.isNight()) { this.S.falls++; this.save(); } },
  hello() { if (!World.dark || this.S.seen) return false; this.S.seen = true; this.save(); return true; },

  /* ---------- getting in ---------- */
  climb() { const P = Player, [x, z] = this.by(0, -8.6); if (P.sk) unmount(); if (P.item) loseItem(); this.ridden = 0; HUD.toastT = 0; P.reset(new V3(x, this.van.y + 2.3, z), this.spot[2] > 0 ? 0 : Math.PI); Sound.land(); Game.state = 'ride'; Pound.scene('dive', () => { this.ridden = 0.001; }); },
  ride(dt) { // the plain way in: one hop, and the can does the rest. A scene that wants its own way in runs first
    if (!this.ridden) return; const V = this.van, P = Player, t = this.ridden += dt, k = clamp((t - 0.35) / 0.75, 0, 1), a = this.by(0, -8.6), m = V.can.localToWorld(new V3(0, 2.9, 0)), r = reggie.root; V.setGlow(1 + k * 1.4);
    if (t - dt < 0.35 && t >= 0.35) { Sound.double(); Sound.tone(900, 60, 1.3, 'sine', 0.3); Sound.noise(1.2, 700, 0.35); Cam.shake = 0.5; }
    P.pos.set(lerp(a[0], m.x, k), lerp(V.y + 2.3, m.y - 0.75, k) + Math.sin(k * 3.14) * 1.5, lerp(a[1], m.z, k)); r.position.copy(P.pos); r.rotation.y = P.yaw + k * k * 14; const q = Math.max(0.02, 1 - k ** 3); r.scale.set(q * (1 + Math.sin(t * 50) * 0.25 * k), q * (1 + k * 1.3), q);
    if (t > 1.25 && !Wipe.on) { Wipe.go(() => { r.scale.setScalar(1.02); Game.state = 'play'; Game.load('van'); Game.noFade(); }); this.ridden = 1.26; } if (t > 1.1) r.visible = false; if (Wipe.on) this.ridden = Math.min(this.ridden, 1.25);
  },
  rideCamera(dt) { if (!this.van) return; const s = Cam.shake > 0 ? Cam.shake * 0.5 : 0; if (s) Cam.shake -= dt; const a = this.by(2.2, -19 + Math.min(4, this.ridden * 4)), b = this.by(0, -6), y = this.van.y; camera.position.set(a[0] + rand(-s, s), y + 5.6 + rand(-s, s), a[1]); camera.lookAt(b[0], y + 4, b[1]); },

  /* ---------- every step ---------- */
  step(dt, play) {
    const P = Player, V = this.van;
    if (this.clear) { this.clear = false; World.enemies = World.enemies.filter(e => { const near = Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) < 15; if (near) { World.group.remove(e.model); if (e.blob) e.blob.visible = false; } return !near; }); }      // nobody is waiting where he lands
    if (this.wakeT > 0) { this.wakeT -= dt; const k = clamp(this.wakeT / 5, 0, 1), t = 1 - k; Woozy.lids = t < 0.14 ? 1 : t < 0.3 ? 1 - Math.sin((t - 0.14) / 0.16 * Math.PI) * 0.45 : Math.max(0, 1 - (t - 0.3) / 0.28); Woozy.blur = k; Woozy.double = k * 0.9; Woozy.k = k * 0.75; if (this.wakeT <= 0) { this.wakeT = 0; Woozy.on = false; Woozy.auto = true; Woozy.k = Woozy.lids = Woozy.blur = Woozy.double = 0; } }
    if (this.rise > 0) { this.rise = Math.max(0, this.rise - dt); const k = this.rise / 6; this.sky(smooth(k), smooth(k)); }
    if (V && stars[PD.lid]) { V.setGlow(0.7 + Math.sin(Game.time * 1.7) * 0.25); if (play) this.door(); } else if (World.dark && V) {
      V.root.position.y = V.y + Math.sin(Game.time * 41) * 0.02; V.setGlow(1 + Math.sin(Game.time * 2.3) * 0.15);
      this.chirp -= dt; if (this.chirp <= 0) { this.chirp = rand(0.55, 1.1); const f = rand(4100, 4700), v = rand(0.008, 0.02); for (let i = 0; i < 3; i++) Sound.tone(f, f * 0.98, 0.035, 'sine', v, i * 0.055); }
      const [x, z] = this.spot, far = Math.hypot(P.pos.x - x, P.pos.z - z); this.purr -= dt; if (this.purr <= 0) { this.purr = 0.13; const v = 0.1 * clamp(1 - far / 75, 0, 1) ** 1.5; if (v > 0.002) Sound.tone(rand(44, 50), 38, 0.15, 'sawtooth', v); }
      if (play) this.door();
    } else if (V) this.flee(dt, play);
  },
  door() { const P = Player, [x, z, s] = this.spot, d = (P.pos.z - z) * s; if (Math.abs(P.pos.x - x) < 3.3 && d > -10.7 && d < -4 && P.pos.y > this.van.y - 1 && P.pos.y < this.van.y + 8 && !P.comet && !['ragdoll', 'eject', 'getup'].includes(P.state)) this.climb(); },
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
