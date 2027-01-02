/* Buck, with an axe. A street fight in four rounds: he swings, he misses, the axe sticks, you get your lick in. */
const BK = {
  walk: [5, 6.4, 7.8, 9], turn: [2.6, 3.1, 3.6, 4.1], stuck: [2.2, 1.9, 1.6, 1.3],      // by how many hits he has taken
  chop: [1.05, 0.9, 0.78, 0.68], cut: [1, 0.88, 0.76, 0.68], crouch: [0.8, 0.8, 0.7, 0.62], fly: [0.75, 0.75, 0.68, 0.62], lock: 0.36,
  reach: 4.9, wide: 1.25, over: 1.2,      // how far ahead the blade lands, half the width of a chop, and how high you must be to clear a sweep
  lines: ['Evening, trash panda. I brung the axe.', 'Lucky lick! I have had worse off a house cat!', 'Now I am MAD, you ring-tailed little bastard!', 'HOLD! STILL! DAMN IT!'],
  /* ways to hold himself: grip, way to the axe head, way the edge looks, then lean, twist, drop, stride, head */
  carry: [-0.95, 3.6, 2.0, -0.35, 0.9, 0.15, 0.1, -0.15, 1, 0.06, 0, 0.12, 0.35, 0.05],
  lazy: [-2.05, 3.0, 0.5, -0.12, -1, 0.18, -0.3, 0.1, 1, 0.1, 0, 0.03, 0.1, 0.25],
  up: [-0.15, 6.9, 0.55, 0, 0.45, -0.9, 0, 0.9, 0.45, -0.22, 0, 0.15, 0.8, -0.1],
  top: [-0.1, 6.0, 2.5, 0, 0.9, 0.45, 0, -0.45, 0.9, 0.15, 0, 0.3, 1, 0.1],
  hit: [0, 2.0, 2.95, 0, -0.5, 0.87, 0, -0.87, -0.5, 0.62, 0, 0.62, 1.3, -0.35],
  coil: [-0.15, 6.5, 0.7, 0, 0.3, -0.95, 0, 0.95, 0.3, 0.12, 0, 1.0, 0.7, -0.3],
  reel: [-1.9, 4.4, 1.3, -0.6, 0.6, 0.5, 0.3, -0.2, 0.9, -0.42, -0.35, 0.35, -0.9, -0.35],
  roar: [-2.5, 4.6, 1.0, -0.45, 0.85, 0.2, 0.3, 0, 1, -0.28, 0, 0.3, 0.7, -0.3],
  sweep(f, low = 0) { const s = Math.sin(f), c = Math.cos(f), up = clamp((-0.7 - f) / 1.05, 0, 1); return [s * 1.75, 2.1 + up * 1.3, c * 1.75 + 0.25, s * 0.93, -0.38 - low * 0.3 + up * 0.85, c * 0.93, c, -low * 0.9, -s, 0.3, clamp(f * 0.42, -0.8, 0.8), 0.45, 1, 0.05]; },
  wall(f, D) { const s = Math.sin(f), c = Math.cos(f), z = D - 2.55; return [s * z, 2.5, c * z, s * 0.66, 0.75, c * 0.66, s, 0, c, 0.15, clamp(f * 0.5, -0.8, 0.8), 0.3, 1.1, -0.1]; },
  mix: (A, B, k) => A.map((a, i) => lerp(a, B[i], k)),
  crack() { // one picture of split tiles, made once
    if (!this.mat) { const t = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.lineCap = 'round'; for (let i = 0; i < 13; i++) { let a = i * 0.483 + Math.random() * 0.3, x = 64, y = 64, n = 4 + i % 4; for (let j = 0; j < n; j++) { const l = 7 + Math.random() * 8, u = x + Math.cos(a) * l, v = y + Math.sin(a) * l; g.strokeStyle = 'rgba(12,8,14,.9)'; g.lineWidth = 5 - j * 0.65; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); x = u; y = v; a += Math.random() * 1.1 - 0.55; } } g.fillStyle = '#08060a'; g.beginPath(); g.ellipse(64, 64, 6, 17, 0, 0, 7); g.fill(); }, false);
      this.mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.mat.userData.keep = true; } return this.mat;
  },
};
function makeBuckAxe() { // the grip is at 0, the head up at 2.7, the edge looks along +z
  const G = new THREE.Group(), WOOD = 0x9a6232, RED = 0xb02a1e, STEEL = 0xb4bcc8, BRIGHT = 0xf2f6ff, slab = (pts, w, c) => { const s = new THREE.Shape(); pts.forEach((q, i) => i ? s.lineTo(-q[0], q[1]) : s.moveTo(-q[0], q[1])); castBit(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(1.5708), c, 0, 2.7, 0, G); };
  castBit(castPipe([[0, -1.75, 0.1], [0, -1.3, -0.03], [0, 0, 0.03], [0, 1.4, -0.03], [0, 3.05, 0]], 0.115, 14, 8), WOOD, 0, 0, 0, G); castBit(egg(0.17, 0.2, 0.2, 9, 7), WOOD, 0, -1.78, 0.1, G); for (let i = 0; i < 5; i++) castBit(CYL(0.145, 0.145, 0.13, 9), 0x2c2628, 0, 0.9 + i * 0.16, 0, G, 0.12);
  slab([[-0.62, -0.3], [-0.62, 0.3], [0.22, 0.34], [0.62, 0.66], [0.72, 0], [0.62, -0.72], [0.22, -0.34]], 0.3, RED); slab([[-0.78, -0.26], [-0.78, 0.26], [-0.6, 0.26], [-0.6, -0.26]], 0.34, STEEL);
  slab([[0.6, 0.64], [0.84, 0.78], [0.94, 0.3], [0.95, -0.2], [0.86, -0.84], [0.6, -0.7], [0.7, 0]], 0.16, STEEL); slab([[0.84, 0.78], [0.94, 0.72], [1.06, 0.28], [1.07, -0.22], [0.97, -0.8], [0.86, -0.84], [0.93, -0.2], [0.92, 0.3]], 0.07, BRIGHT); castBit(BOX(0.16, 0.14, 0.3), 0x6a4020, 0, 3.05, 0, G);
  castMelt(G); return G;
}

class BuckBoss extends Enemy {
  constructor(room) {
    const d = room.drain; super(d.x, room.y, clamp(d.z + d.r + 3, room.z0 + 4, room.z1 - 4)); this.room = room; this.seen = 999; this.r = 1.35; this.h = 6.6; this.hp = this.full = 4; this.awake = false; this.state = 'back'; this.yaw = 0;
    this.cd = 0; this.leapCd = 0; this.chase = 0; this.w = 0; this.speed = 0; this.flick = 0; this.flare = 0.35; this.jolt = 0; this.bag = []; this.shown = false; this.y = 0; this.cur = BK.lazy.slice(); this.goal = BK.lazy; this.rate = 8; this.round = -1; this.log = { stuck: 0, wall: 0, hurt: 0, swings: 0, clinks: 0 };
    const B = this.rig = makeBuck(); B.rifle.visible = false; B.cigar.visible = false; this.model = new THREE.Group(); this.model.add(B.root); this.model.position.copy(this.pos); World.group.add(this.model);
    this.axe = makeBuckAxe(); B.root.add(this.axe); this.glint = shine(0, 2.7, 0.9, 2.6, 0xfff4c0, 0, this.axe);
    // his own hide, so that it can go red without anybody else going red
    this.hide = []; const own = new Map(), cloth = CastKit().cloth; for (const g of [B.skull, B.head, ...B.arms.map(a => a.elbow)]) g.traverse(o => { if (!o.isMesh || o.material !== cloth) return; if (!own.has(cloth)) { const m = cloth.clone(); m.userData.keep = false; own.set(cloth, m); this.hide.push(m); } o.material = own.get(cloth); });
    const gold = this.gold = new THREE.MeshBasicMaterial({ color: 0xffc830, fog: false }); this.eyes = []; for (const s of [-1, 1]) { const e = new THREE.Mesh(egg(0.098, 0.084, 0.06, 10, 7), gold); e.position.set(s * 0.2, 0.18, 0.505); e.rotation.y = s * 0.2; B.skull.add(e); this.eyes.push(shine(s * 0.2, 0.18, 0.66, 0.6, 0xffb020, 0.8, B.skull)); }
    const ray = this.ray = new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); this.rays = [[-0.2, 0.18, 0.55, -0.12, 1], [0.2, 0.18, 0.55, 0.12, 1], [0, -0.3, 0.6, 0, 1.7]].map(([x, y, z, a, k]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.75 * k, 6, 12, 1, true).translate(0, -3, 0).rotateX(-1.5708), ray); m.position.set(x, y, z); m.rotation.y = a; m.visible = false; B.skull.add(m); return m; });
    this.maw = shine(0, -0.28, 0.7, 2.4, 0xffb828, 0, B.skull);
    const ring = new THREE.RingGeometry(0.82, 1, 30).rotateX(-1.5708); this.mark = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xff5a28, transparent: true, opacity: 0.8, depthWrite: false, fog: false })); this.mark.renderOrder = 3; this.mark.visible = false; World.group.add(this.mark);
    this.cracks = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), BK.crack()); m.visible = false; m.renderOrder = 2; World.group.add(m); this.cracks.push(m); } this.crackAt = 0;
    // the level's other bosses write no name of their own, so the board goes back to what it said as soon as it is put away, whoever puts it away
    const el = $('boss'); if (!el.buckWatch) { const was = el.firstElementChild.textContent; el.buckWatch = new MutationObserver(() => { if (el.style.display === 'none') el.firstElementChild.textContent = was; }); el.buckWatch.observe(el, { attributes: true, attributeFilter: ['style'] }); }
    this.pose(0);
  }
  get n() { return clamp(this.full - this.hp, 0, 3); }
  say(line) { HUD.toast('BUCK: ' + line, 3); }      // the one place he talks from
  grunt(lo = 1) { Sound.tone(150 * lo, 75 * lo, 0.2, 'sawtooth', 0.13); Sound.noise(0.16, 420 * lo, 0.16); }
  bellow() { Sound.tone(120, 210, 0.3, 'sawtooth', 0.16); Sound.tone(215, 62, 0.85, 'sawtooth', 0.18, 0.28); Sound.noise(1.0, 330, 0.3, 0.1); }
  board(on) { if (on !== this.shown) { this.shown = on; $('boss').style.display = on ? 'block' : 'none'; if (on) $('boss').firstElementChild.textContent = 'BUCK MANGLE'; } if (on) $('bossbar').style.width = this.hp / this.full * 100 + '%'; }
  wake() { if (this.awake || this.dead || this.state !== 'back') return; this.awake = true; this.lamps = [hemi.intensity, sun.intensity]; this.board(true); this.set('turn'); this.grunt(0.8); }
  fwd(d, side = 0) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return new V3(this.pos.x + s * d + c * side, this.room.y, this.pos.z + c * d - s * side); }
  // how far from him, that way, until there is wall (or anything else that stands in the room)
  gap(f) { const R = this.room, a = this.yaw + f, s = Math.sin(a), c = Math.cos(a), p = this.pos, to = (v, lo, hi, k) => k > 1e-4 ? (hi - v) / k : k < -1e-4 ? (lo - v) / k : 99; const d = Math.min(to(p.x, R.x0, R.x1, s), to(p.z, R.z0, R.z1, c)), A = new V3(p.x, R.y + 3, p.z), q = rayBlocked(A, new V3(p.x + s * 9, R.y + 3, p.z + c * 9)) * 9; return Math.min(d, q < 8.99 ? q : 99); }
  keep(m = 1.9) { const R = this.room, p = this.pos; pushOut(p, this.r, this.h); if (!Number.isFinite(p.x + p.z)) { p.x = R.drain.x; p.z = R.drain.z; } p.x = clamp(p.x, R.x0 + m, R.x1 - m); p.z = clamp(p.z, R.z0 + m, R.z1 - m); p.y = R.y; }
  go(v, dt, a = this.yaw) { this.pos.x += Math.sin(a) * v * dt; this.pos.z += Math.cos(a) * v * dt; this.keep(); }
  tween(A, M, B, k) { this.cur = k < 0.5 ? BK.mix(A, M, k * 2) : BK.mix(M, B, k * 2 - 1); this.goal = this.cur; }

  /* ---- what he does ---- */
  begin(s) { this.set(s); this.got = this.rang = false; this.log.swings++; this.grunt(1 + this.n * 0.12); }
  choose(d) {
    const n = this.n; if (n > 0 && this.leapCd <= 0 && d > 6.5 && d < 17) return this.begin('coil'); if (d > 5) return;
    if (!this.bag.length) { this.bag = n > 1 ? ['chop', 'combo', 'sweep', 'combo'] : ['chop', 'sweep', 'chop']; this.bag.sort(() => Math.random() - 0.5); } this.begin(this.bag.pop());
  }
  ting() { if (this.rang) return; this.rang = true; this.gl = 1; Sound.tone(1900, 2500, 0.14, 'triangle', 0.13); }      // the edge flashes: from here on he no longer turns
  hurt() { if (this.got || Player.health <= 0) return; if (hurtPlayer(3, this.pos.x, this.pos.z)) { const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dz) || 1; if (P.health > 0) P.vel.set(dx / d * 15, 10.5, dz / d * 15); this.got = true; this.log.hurt++; Cam.shake = 0.6; Sound.crash(); } }
  lane(far) { const P = Player.pos, dx = P.x - this.pos.x, dz = P.z - this.pos.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw), a = dx * s + dz * c, b = dx * c - dz * s; if (a > 0 && a < far && Math.abs(b) < BK.wide + CFG.radius && P.y - this.room.y < 2.6) this.hurt(); }
  bite(f = 0) { // the blade is in something. f: which way from his nose
    const D = this.gap(f), wall = D < BK.reach + 0.25, a = this.yaw + f, s = Math.sin(a), c = Math.cos(a), R = this.room; let at;
    if (wall) { const w = clamp(D, 4, 5.3); this.slide = { x: -s * (w - D), z: -c * (w - D), t: 0.14 }; this.stuckPose = BK.wall(f, w); at = new V3(this.pos.x + s * (D - 0.05), R.y + 4.45, this.pos.z + c * (D - 0.05)); this.log.wall++; }
    else { this.stuckPose = f ? BK.sweep(f, 1) : BK.hit; const r = f ? 4.4 : 4.65; at = new V3(this.pos.x + s * r, R.y + 0.06, this.pos.z + c * r); }
    const m = this.cracks[this.crackAt++ % this.cracks.length]; m.visible = true; m.position.copy(at); m.rotation.set(-1.5708, 0, a + (f ? 1.57 : 0), 'XYZ');
    if (wall) { let nx = -s, nz = -c; const e = 0.5; if (at.x > R.x1 - e) { nx = -1; nz = 0; } else if (at.x < R.x0 + e) { nx = 1; nz = 0; } else if (at.z > R.z1 - e) { nx = 0; nz = -1; } else if (at.z < R.z0 + e) { nx = 0; nz = 1; } m.rotation.set(0, Math.atan2(nx, nz), 0); m.position.x += nx * 0.08; m.position.z += nz * 0.08; }
    puff(at.x, at.y + 0.3, at.z, 0xb4b8a8, 12, 7); puff(at.x, at.y + 0.3, at.z, 0x5c6460, 7, 5); Cam.shake = Math.max(Cam.shake, 0.4); Sound.noise(0.18, 900, 0.4); Sound.tone(130, 45, 0.25, 'square', 0.2); this.jolt = 1; this.tipAt = at;
    if (this.got) { this.set('gloat'); this.goal = this.stuckPose; this.rate = 30; } else { this.set('stuck'); this.log.stuck++; Sound.tone(620, 560, 0.5, 'triangle', 0.1); }
  }
  think(dt) {
    const P = Player, n = this.n, s = this.state, t = this.t, d = this.distToPlayer(), want = Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z), turn = (k = 1) => this.face(P.pos.x, P.pos.z, dt, BK.turn[n] * k); this.cd -= dt; this.leapCd -= dt; this.speed = 0; this.h = s === 'stuck' ? 3.4 : 6.6; this.mark.visible = s === 'coil' || s === 'fly';
    if (this.slide) { const q = this.slide, k = Math.min(dt, q.t); this.pos.x += q.x * k / 0.14; this.pos.z += q.z * k / 0.14; q.t -= k; if (q.t <= 1e-5) this.slide = null; this.keep(); }
    if (P.health <= 0 && ['walk', 'chop', 'sweep', 'combo', 'coil'].includes(s)) { this.set('gloat'); this.mark.visible = false; return; }
    if (s === 'back') { this.goal = BK.lazy; }
    else if (s === 'turn') { this.goal = BK.carry; this.rate = 5; if (t > 0.5) turn(); if (t > 1.5 || (t > 0.7 && Math.abs(angDiff(want, this.yaw)) < 0.15)) this.shout(); }
    else if (s === 'roar') { this.goal = BK.roar; this.rate = 9; turn(0.6); if (d < 6) { const k = (6 - d) * 3 * dt; P.pos.x += Math.sin(want) * k; P.pos.z += Math.cos(want) * k; } if (Math.random() < dt * 14) { const q = this.fwd(0.2, Math.random() < 0.5 ? 0.9 : -0.9); puff(q.x, q.y + 6.4, q.z, 0xffffff, 1, 3); } if (t > 1.15 - n * 0.1) { this.set('walk'); this.leapCd = 1; this.chase = 0; } }
    else if (s === 'walk') {
      this.goal = BK.carry; this.rate = 9; this.chase += dt; turn(1.25); const off = Math.abs(angDiff(want, this.yaw)), rush = this.chase > 3.5 ? 1.45 : 1; if (this.chase > 6) this.chase = 0; if (d > 3.2) { this.speed = BK.walk[n] * rush * (off > 1.2 ? 0.45 : 1); const x = this.pos.x, z = this.pos.z; let a = this.yaw; if (this.detour > 0) { this.detour -= dt; a += this.side * 1.3; } this.go(this.speed, dt, a); this.stall = Math.hypot(this.pos.x - x, this.pos.z - z) < this.speed * dt * 0.3 ? (this.stall || 0) + dt : 0; if (this.stall > 0.35) { this.stall = 0; this.detour = 0.7; this.side = Math.random() < 0.5 ? 1 : -1; } }
      if (t > 0.3 && off < 0.5) this.choose(d); else if (t > 1.2 && d < 5) this.begin('sweep');
    }
    else if (s === 'chop' || s === 'chop2') {
      const T = s === 'chop' ? BK.chop[n] : 0.62; this.goal = BK.up; this.rate = s === 'chop' ? 9 : 14; if (t < T - BK.lock) { turn(); if (d > 4.2) { this.speed = 3.5; this.go(3.5, dt); } } else this.ting();
      if (t >= T) { if (!this.wind) { this.wind = this.cur; this.whoosh(); } const k = (t - T) / 0.14, D = this.gap(0), end = D < BK.reach + 0.25 ? BK.wall(0, clamp(D, 4, 5.3)) : BK.hit; this.tween(this.wind, BK.top, end, clamp(k, 0, 1) ** 1.4); if (k > 0.55) this.lane(BK.reach + 0.55); if (k >= 1) { this.wind = null; this.bite(0); } }
    }
    else if (s === 'sweep' || s === 'combo') {
      const T = s === 'sweep' ? BK.cut[n] : BK.cut[n] * 0.9, A = -1.75, E = 1.2; this.goal = BK.sweep(A); this.rate = 9; if (t < T - BK.lock) { turn(); if (d > 3.6) { this.speed = 3.5; this.go(3.5, dt); } } else this.ting();
      if (t >= T) {
        if (!this.wind) { this.wind = this.cur; this.whoosh(); } const k = clamp((t - T) / 0.34, 0, 1), f = lerp(A, E, k * k * (1.6 - 0.6 * k)), was = this.f === undefined ? A : this.f; this.f = f; this.cur = BK.sweep(f, s === 'sweep' ? clamp(k * 4 - 3, 0, 1) : 0); this.goal = this.cur;
        const q = angDiff(want, this.yaw); if (d < BK.reach + 0.35 && P.pos.y - this.room.y < BK.over && q > was - 0.25 && q < f + 0.12) this.hurt();
        if (f > -1.3 && this.gap(f) < BK.reach - 0.3 && (s === 'sweep' || f > 0.2)) { this.wind = null; this.f = undefined; return this.bite(f); }
        if (k >= 1) { this.wind = null; this.f = undefined; if (s === 'sweep' || this.got) this.bite(E); else { this.set('chop2'); this.rang = false; this.grunt(1.5); } }
      }
    }
    else if (s === 'coil') { // down on his hunkers, then up
      const T = BK.crouch[n], to = new V3(P.pos.x + P.vel.x * 0.3, 0, P.pos.z + P.vel.z * 0.3), R = this.room; this.goal = BK.coil; this.rate = 8; if (!this.to || t < T - 0.12) { turn(2); this.to = to; to.x = clamp(to.x, R.x0 + 0.6, R.x1 - 0.6); to.z = clamp(to.z, R.z0 + 0.6, R.z1 - 0.6); } else this.ting(); this.aimAt(t / T * 0.5);
      if (t >= T) { const q = this.to, dx = q.x - this.pos.x, dz = q.z - this.pos.z, l = Math.hypot(dx, dz) || 1; this.yaw = Math.atan2(dx, dz); const m = Math.max(0, l - 4.6); this.from = this.pos.clone(); this.land = new V3(this.pos.x + dx / l * m, R.y, this.pos.z + dz / l * m); this.set('fly'); this.grunt(1.4); dust(this.pos.x, this.room.y + 0.2, this.pos.z, 8, 4); this.leapCd = 4.5 - n * 0.6; }
    }
    else if (s === 'fly') {
      const T = BK.fly[n], k = clamp(t / T, 0, 1); this.pos.lerpVectors(this.from, this.land, k); this.keep(); this.y = Math.sin(k * Math.PI) * 3.4; this.aimAt(0.5 + k * 0.5);
      if (k < 0.72) { this.goal = BK.up; this.rate = 12; } else { if (!this.wind) { this.wind = this.cur; this.whoosh(); } this.tween(this.wind, BK.top, BK.hit, (k - 0.72) / 0.28); }
      if (k >= 1) { this.y = 0; this.wind = null; this.mark.visible = false; const q = this.fwd(4.6); if (Math.hypot(P.pos.x - q.x, P.pos.z - q.z) < 2.3 && P.pos.y - this.room.y < 1.6) this.hurt(); this.lane(BK.reach); dust(this.pos.x, this.room.y + 0.2, this.pos.z, 10, 5); this.to = null; World.effects.push(this.ringAt(q)); this.bite(0); }
    }
    else if (s === 'stuck') { // now or never
      this.goal = this.stuckPose; this.rate = 40; const T = BK.stuck[n], g = Math.floor(t / 0.42); if (g !== this.heave) { this.heave = g; if (g > 0) { this.grunt(1.1 + g * 0.05); this.jolt = Math.max(this.jolt, 0.35); if (this.tipAt) puff(this.tipAt.x, this.tipAt.y + 0.2, this.tipAt.z, 0x8c9488, 3, 3); } } if (t > T) { this.heave = -1; this.set('free'); Sound.tone(300, 900, 0.16, 'square', 0.1); Sound.noise(0.15, 1500, 0.2); if (this.tipAt) puff(this.tipAt.x, this.tipAt.y + 0.3, this.tipAt.z, 0xb4b8a8, 8, 6); }
    }
    else if (s === 'free') { this.goal = BK.carry; this.rate = 10; if (t > 0.45 - n * 0.06) { this.set('walk'); this.chase = 0; } }
    else if (s === 'gloat') { if (t > 0.3) { this.goal = BK.carry; this.rate = 8; if (P.health > 0) turn(0.6); } if (t > 0.45 && t - dt <= 0.45) for (let i = 0; i < 3; i++) Sound.tone(190 - i * 22, 120 - i * 14, 0.13, 'sawtooth', 0.11, i * 0.17); if (t > 1.5 && P.health > 0) { this.set('walk'); this.chase = 0; } }
    else if (s === 'reel') { this.goal = BK.reel; this.rate = 16; this.go(-5 * Math.max(0, 1 - t / 0.5), dt); if (t > 0.85) this.shout(); }
  }
  whoosh() { Sound.noise(0.2, 1300, 0.3); Sound.tone(420, 130, 0.17, 'triangle', 0.1); }
  shout() { this.set('roar'); this.bellow(); Cam.shake = Math.max(Cam.shake, 0.35); if (this.round !== this.n) { this.round = this.n; this.say(BK.lines[this.n]); } }
  aimAt(k) { const m = this.mark, q = this.to; if (!q) return; m.position.set(q.x, this.room.y + 0.1, q.z); m.scale.setScalar(2.3 * (1.5 - 0.5 * k)); m.material.opacity = 0.35 + 0.5 * k; }
  ringAt(q) { const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 1, 24), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, depthWrite: false })); m.rotation.x = -1.5708; m.position.set(q.x, this.room.y + 0.12, q.z); World.group.add(m); return { m, ring: true, life: 0.4 }; }

  /* ---- what is done to him ---- */
  shove(v, up) { const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, k = Math.hypot(dx, dz) || 1; P.vel.set(dx / k * v, up, dz / k * v); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.whipT = 0; }
  contact() {
    const P = Player; if (!this.awake || this.ending !== undefined || this.dead || P.state === 'hurt') return; const open = this.state === 'stuck', q = this.fwd(open ? 0.8 : 0), d = Math.min(this.distToPlayer(), Math.hypot(P.pos.x - q.x, P.pos.z - q.z)), y = P.pos.y - this.room.y - this.y, near = d < this.r + CFG.radius + (open ? 0.7 : 0.15);
    const how = P.whipT > 0.08 && d < (open ? 3.5 : 3.2) && y < (open ? 4.5 : 6) ? 'whip' : near && y < this.h + 0.3 && P.state === 'pound' ? 'pound' : near && y < this.h && ['dive', 'slide', 'rollout'].includes(P.state) ? 'dive' : near && P.vel.y < -1 && y > this.h * 0.4 && y < this.h + 0.3 ? 'stomp' : '';
    if (how) { const was = this.state; this.hit(how); if (this.state !== was && was === 'stuck') this.shove(8, 10); else if (how === 'whip') { if (this.pushed) { this.pushed = false; const k = Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z) || 1; P.vel.x = (P.pos.x - this.pos.x) / k * 7; P.vel.z = (P.pos.z - this.pos.z) / k * 7; } } else this.shove(7, 9); return; }
    if (y < this.h - 0.5) pushAway(P.pos, this.pos, this.r + CFG.radius + 0.05);
  }
  hit(how) {
    if (this.dead || !this.awake || this.ending !== undefined) return;
    if (this.state !== 'stuck') { if (this.cd > 0) return; this.cd = 0.45; this.pushed = true; this.log.clinks++; Sound.tone(2300, 2100, 0.12, 'square', 0.1); Sound.tone(3400, 3300, 0.2, 'triangle', 0.1); const a = Math.atan2(Player.pos.x - this.pos.x, Player.pos.z - this.pos.z); puff(this.pos.x + Math.sin(a) * 1.5, this.room.y + 2, this.pos.z + Math.cos(a) * 1.5, 0xfff0b0, 5, 5); return; }
    this.cd = 0.9; this.heave = -1; this.slide = null; this.hp--; this.flick = 1.3; this.flash = 1; Sound.stomp(); Sound.pound(); this.grunt(1.9); Cam.shake = 0.6; puff(this.pos.x, this.room.y + 4, this.pos.z, 0xffd040, 18, 9); this.board(true);
    if (this.hp <= 0) { this.ending = 0; this.set('end'); this.mark.visible = false; if (Player.health > 0) Player.invuln = Math.max(Player.invuln, 1); } else this.set('reel');
  }
  kill() {}      // nothing in the house sends him off but the drain

  /* ---- and something takes him back ---- */
  finish(dt) {
    const t = this.ending += dt, was = t - dt, R = this.room, D = R.drain, B = this.rig, M = this.model, p = this.pos, at = q => was < q && t >= q, e = (a, b) => smooth(clamp((t - a) / (b - a), 0, 1)); this.h = 0.1; this.slide = null;
    if (!this.out) { // the line he will be dragged along. Flat out he is seven long, and the walls are where they are
      let dx = p.x - D.x, dz = p.z - D.z, l = Math.hypot(dx, dz); if (l < 0.5) { dx = -Math.sin(this.yaw); dz = -Math.cos(this.yaw); l = 1; } dx /= l; dz /= l; const room = (v, lo, hi, k) => k > 1e-3 ? (hi - v) / k : k < -1e-3 ? (lo - v) / k : 99, far = Math.min(room(D.x, R.x0, R.x1, dx), room(D.z, R.z0, R.z1, dz)) - 8.5;
      this.out = { dx, dz, l0: l === 1 ? 0 : l, l1: Math.max(D.r + 0.8, Math.min(l, far, 15)), yaw0: this.yaw, yaw: Math.atan2(dx, dz) }; this.board(false); this.y0 = this.y; this.y = 0;
      const A = this.axe; A.updateWorldMatrix(true, false); const q = new V3(), r = new THREE.Quaternion(), s = new V3(); A.matrixWorld.decompose(q, r, s); World.group.add(A); A.position.copy(q); A.rotation.set(0, this.yaw, 0); A.quaternion.copy(r); A.scale.copy(s); this.fall = { q: r, y: q.y }; for (const a of B.arms) a.grip(0.1); B.scratches.visible = false; this.bellow(); Sound.tone(70, 190, 1.2, 'sawtooth', 0.14);
      const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.5708, this.yaw, 0, 'YXZ')).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 1.5708, 0))); this.fall.to = flat;
    }
    const o = this.out, up = e(0, 0.35) * (1 - e(1.05, 1.3)), drag = clamp((t - 1.5) / 1.35, 0, 1), jerk = drag * 0.75 + 0.25 * drag ** 3 + Math.sin(drag * 18.85) * 0.03, sink = clamp((t - 3.2) / 0.75, 0, 1), lie = e(1.08, 1.34), l = t < 1.5 ? lerp(o.l0, o.l1, e(0.3, 1.3)) : lerp(o.l1, D.r * 0.72, clamp(jerk, 0, 1)), tilt = e(2.75, 3.15);
    { const k = clamp(t / 0.45, 0, 1); this.axe.quaternion.slerpQuaternions(this.fall.q, this.fall.to, k); this.axe.position.y = lerp(this.fall.y, R.y + 0.22, k * k); if (at(0.45)) { Sound.tone(900, 500, 0.2, 'square', 0.08); Sound.noise(0.1, 2000, 0.15); } }
    // over the hole the middle of him follows his feet down
    const inK = tilt * 1, lx = lerp(l, 0, inK * 0.9); p.set(D.x + o.dx * (t < 2.75 ? l : lx), R.y, D.z + o.dz * (t < 2.75 ? l : lx)); this.yaw = turnToward(o.yaw0, o.yaw, lie * 4); const tw = k => Math.sin(t * k) * (1 - e(1.1, 1.3)) * up;
    M.position.set(p.x, R.y + up * 1.9 + lie * 1.15 * (1 - tilt) - tilt * 4.3 - sink * sink * 8, p.z); M.rotation.set(lie * 1.5 * (1 - tilt), this.yaw, tw(31) * 0.1, 'YXZ'); const fold = 1 - sink * 0.62; M.scale.set(fold, 1 + sink * 0.25, fold);
    B.body.position.y = 2.75; B.torso.rotation.set(-0.35 * up + (lie * (1 - tilt)) * -0.22 + Math.sin(t * 15) * 0.06 * lie + tilt * 0.25, tw(23) * 0.35, 0); B.head.rotation.set(-0.35 * up - 0.55 * lie * (1 - tilt), tw(37) * 0.5, tw(29) * 0.35);
    B.arms.forEach((a, i) => { const s = i ? 1 : -1, c = Math.sin(t * 13 + i * 3.1); if (lie < 0.5) { a.shoulder.rotation.set(-0.2 + tw(27 + i * 6) * 0.5, 0, s * (0.3 + up * 1.35)); a.elbow.rotation.set(-0.3 - up * (0.9 + tw(33 - i * 7) * 0.5), 0, 0); } else { a.shoulder.rotation.set(lerp(-2.75 + c * 0.28, -1.5, tilt) - sink * 1.5, 0, s * lerp(0.28, 0.75, tilt) * (1 - sink)); a.elbow.rotation.set(lerp(-0.35 - Math.max(0, c) * 0.7, -0.5, tilt) * (1 - sink), 0, 0); } a.grip(lie > 0.5 ? 0.35 + c * 0.25 : 0.05); a.hand.rotation.set(0, 0, 0); });
    B.legs.forEach((q, i) => { q.hip.rotation.set(up * (0.25 + tw(25 + i * 8) * 0.35) + lie * Math.sin(t * 17 + i * 3) * 0.22 * (1 - tilt), 0, (i ? 1 : -1) * 0.08 * (1 - sink)); q.knee.rotation.x = up * 0.7 + lie * 0.15; q.foot.rotation.x = 0.5 * up; });
    B.setMouth(1); B.setBrows(-0.6); B.setLids(-0.5); const g = clamp(t / 0.3, 0, 1) * (1 - sink * 0.6) * (0.85 + Math.sin(t * 47) * 0.15); this.ray.opacity = 0.3 * g; for (const r of this.rays) { r.visible = true; r.scale.set(1, 1, 0.5 + g * 0.6); } this.maw.material.opacity = g; this.maw.scale.setScalar(2.2 + g); this.eyes.forEach(q => { q.material.opacity = 1; q.scale.setScalar(1.5 + g * 0.8); }); this.flash = Math.max(0, this.flash - dt * 3); this.tint(1); this.flick = Math.max(this.flick, t < 3.9 ? 0.5 : 0);
    if (at(1.1)) this.burst(); if (at(1.3)) { Sound.pound(); Cam.shake = 0.5; dust(p.x + o.dx * 3, R.y + 0.2, p.z + o.dz * 3, 12, 5); }
    if (t > 1.5 && t < 2.85) for (const k of [0, 1]) if (Math.floor(t * 9 + k * 0.5) !== Math.floor(was * 9 + k * 0.5)) { const x = (k ? 1 : -1) * 1.5, h = this.scuff(p.x + o.dx * 6.6 + o.dz * x, p.z + o.dz * 6.6 - o.dx * x, o.yaw); if (h && k) Sound.noise(0.09, 2600, 0.14); puff(p.x + o.dx * 6.6, R.y + 0.3, p.z + o.dz * 6.6, 0xc8ccb8, 1, 3); }
    if (at(1.6) || at(2.2)) this.grunt(1.7); if (at(3.2)) { this.bellow(); Sound.tone(500, 40, 0.8, 'sawtooth', 0.16); } if (this.hole) { const k = t > 3.7 ? 1 - e(3.7, 4) * 0.55 : 1; this.hole.material.opacity = 0.75 * k + Math.sin(t * 21) * 0.08; }
    if (t >= 4) { M.visible = false; this.dead = true; this.awake = false; this.dieT = 0; puff(D.x, R.y + 0.4, D.z, 0xffc840, 20, 9); Sound.tone(180, 30, 0.6, 'sine', 0.3); Sound.noise(0.5, 200, 0.4); Cam.shake = 0.5; if (this.lamps) [hemi.intensity, sun.intensity] = this.lamps; if (!this.told) { this.told = true; if (World.onBuckBeaten) World.onBuckBeaten(); } }
  }
  burst() { // room.drain.grate, if the level gave one, is the mesh to take away
    const R = this.room, D = R.drain; if (D.grate) D.grate.visible = false; this.open = true; const m = new THREE.Mesh(new THREE.CircleGeometry(D.r, 28).rotateX(-1.5708), new THREE.MeshBasicMaterial({ color: 0x040206 })); m.position.set(D.x, R.y + 0.09, D.z); m.renderOrder = 1; World.group.add(m); this.hole = shine(D.x, R.y + 0.9, D.z, D.r * 3.4, 0xffb020, 0.8, World.group); this.hole.material.depthTest = false;
    const iron = new THREE.MeshLambertMaterial({ color: 0x4c5258 }); for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(BOX(0.2, 0.2, D.r * (0.7 + Math.random() * 0.8)), iron.clone()); q.position.set(D.x + rand(-1, 1) * D.r * 0.6, R.y + 0.4, D.z + rand(-1, 1) * D.r * 0.6); q.rotation.set(rand(-1, 1), rand(0, 6), rand(-1, 1)); World.group.add(q); World.effects.push({ m: q, v: new V3(rand(-7, 7), rand(13, 20), rand(-7, 7)), life: 1.5, gravity: 30 }); } iron.dispose();
    puff(D.x, R.y + 0.6, D.z, 0xffc840, 20, 11); Sound.crash(); Sound.tone(90, 35, 0.7, 'square', 0.25); Cam.shake = 0.8;
  }
  scuff(x, z, a) { // where his fingers were
    if (!this.scuffs) { this.scuffs = []; this.scuffMat = new THREE.MeshBasicMaterial({ color: 0x15131a, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); } const g = []; for (let i = 0; i < 4; i++) g.push(new THREE.PlaneGeometry(0.07, 1.7).rotateX(-1.5708).translate((i - 1.5) * 0.2, 0, (i % 2) * 0.2)); const m = new THREE.Mesh(THREE.mergeGeometries(g), this.scuffMat); m.position.set(x, this.room.y + 0.07, z); m.rotation.y = a; World.group.add(m); this.scuffs.push(m); return true;
  }

  /* ---- looks ---- */
  tint(k) { for (const m of this.hide) { m.color.setRGB(1, 1 - 0.3 * k, 1 - 0.36 * k); m.emissive.setRGB(0.05 * k + (this.flash > 0 ? this.flash * 0.35 : 0), 0, 0); } }
  legs(i, z, lift, drop) { const q = this.rig.legs[i], A = 1.08, B = 1.27, y = 2.35 - drop - lift, d = Math.min(Math.hypot(z, y), (A + B) * 0.998), a = Math.atan2(z, y) + Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), k = Math.PI - Math.acos(clamp((A * A + B * B - d * d) / (2 * A * B), -1, 1)); q.hip.rotation.set(-a, 0, (i ? 1 : -1) * 0.1); q.knee.rotation.x = k; q.foot.rotation.x = a - k; }
  pose(dt) {
    const B = this.rig, s = this.state, n = this.n, T = Game.time || 0, k = 1 - Math.exp(-this.rate * dt); if (this.goal !== this.cur) this.cur = BK.mix(this.cur, this.goal, k); const c = this.cur.slice(), heave = s === 'stuck' ? Math.max(0, Math.sin(this.t / 0.42 * Math.PI * 2)) : 0; let w = 0;
    if (this.speed > 0) { const amp = 0.55 + this.speed * 0.075; this.w += this.speed * Math.PI / (2 * amp) * dt; const step = Math.floor(this.w / Math.PI); if (step !== this.step) { this.step = step; Sound.noise(0.07, 130, 0.22); } for (const i of [0, 1]) { const q = this.w + i * Math.PI; this.legs(i, Math.sin(q) * amp, Math.max(0, Math.cos(q)) * 0.5, c[11] + 0.1); } w = 1; }
    else { const air = this.y > 0.1 ? 0.7 : 0, j = s === 'roar' || s === 'reel' ? Math.sin(T * 40) * 0.02 : 0; this.legs(0, -c[12] * 0.55 + j, air, c[11] - heave * 0.1); this.legs(1, c[12] * 0.55, air * 1.2, c[11] - heave * 0.1); }
    const br = Math.sin(T * (2 + n * 1.2)) * 0.02 * (1 + n * 0.4); B.body.position.y = 2.75 - c[11] + heave * 0.1 - w * (0.1 - Math.abs(Math.sin(this.w)) * 0.14); B.body.rotation.z = w * Math.sin(this.w) * 0.05; B.belly.scale.setScalar(1 + br); B.torso.rotation.set(c[9] + br - heave * 0.32 + (s === 'walk' ? n * 0.06 : 0), c[10], s === 'reel' ? Math.sin(this.t * 11) * 0.12 * Math.max(0, 1 - this.t) : 0);
    B.head.rotation.set(c[13] - (w ? c[9] * 0.5 : 0) + heave * 0.25, -c[10] * 0.8, s === 'reel' ? Math.sin(this.t * 17) * 0.3 * Math.max(0, 1 - this.t) : s === 'gloat' ? Math.sin(T * 13) * 0.06 : n * 0.03 * Math.sin(T * 9));
    const laugh = s === 'gloat' && this.t > 0.4 ? Math.abs(Math.sin(this.t * 12)) * 0.6 : 0; B.setMouth(s === 'roar' ? Math.min(1, this.t * 6) : s === 'reel' ? 0.7 : s === 'stuck' ? 0.25 + heave * 0.3 : laugh || (s === 'fly' ? 0.8 : n * 0.08)); B.setBrows(s === 'back' ? 0.2 : s === 'reel' ? -0.5 : 1); B.setLids(s === 'reel' ? 0.9 : 0.1);
    // the axe goes where it goes, and the hands go to the axe
    this.jolt = Math.max(0, this.jolt - dt * 2.2); const g = new V3(c[0], c[1], c[2]), a = new V3(c[3], c[4], c[5]).normalize(), e = new V3(c[6], c[7], c[8]); const j = this.jolt ** 2 * 0.07 * Math.sin(T * 95); a.y += j; a.normalize(); e.addScaledVector(a, -a.dot(e)).normalize(); const side = new V3().crossVectors(a, e), A = this.axe; A.position.copy(g); A.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, a, e)); this.model.updateMatrixWorld(true);
    const one = s === 'back' || (s === 'turn' && this.t < 0.45) || s === 'roar' || s === 'reel'; B.arms.forEach((m, i) => { if (i && one) { const r = s === 'roar' ? [-0.5, 0.95, -1.5] : s === 'reel' ? [0.6, 1.0, -0.6] : [0.05, 0.16, -0.3]; m.shoulder.rotation.set(r[0], 0, r[1]); m.elbow.rotation.set(r[2], 0, 0); m.hand.rotation.set(0, 0, 0); m.grip(s === 'roar' ? 1 : 0.5); return; } this.hold(m, i ? -1.15 : 0, i, a); m.grip(0.95); });
    // temper
    this.flash = Math.max(0, (this.flash || 0) - dt * 3); this.flare += ((s === 'roar' ? 1.5 : 0.35 + n * 0.28) - this.flare) * Math.min(1, dt * 5); const f = this.flare * (0.9 + Math.sin(T * (9 + n * 6)) * 0.1); this.eyes.forEach(q => { q.scale.setScalar(0.5 + f * 0.62); q.material.opacity = Math.min(1, 0.55 + f * 0.4); }); this.gold.color.setRGB(1, 0.78 + f * 0.1, 0.2 + f * 0.25); this.tint(n / 3); this.gl = Math.max(0, (this.gl || 0) - dt * 3.2); this.glint.material.opacity = this.gl; this.glint.scale.setScalar(1.2 + this.gl * 2.6);
  }
  hold(m, at, i, a) { // fingers round the handle, thumb towards the head of it
    const A = this.axe, hp = A.localToWorld(new V3(0, at, 0)), up = a.clone().transformDirection(this.rig.root.matrixWorld), out = new V3(i ? 1 : -1, -0.55, -0.15), S = m.shoulder.getWorldPosition(new V3()), dir = hp.clone().sub(S); let el; for (let k = 0; k < 2; k++) { if (k) { m.elbow.updateWorldMatrix(true, false); el = m.elbow.getWorldPosition(new V3()); dir.copy(hp).sub(el); } dir.addScaledVector(up, -up.dot(dir)); if (dir.lengthSq() < 1e-4) dir.set(0, -1, 0.01); dir.normalize(); castReach(m, hp.clone().addScaledVector(dir, -0.34 * 0.97), out); } castAim(m, dir, up);
  }
  light(dt) { if (!this.lamps || this.flick <= 0) return; this.flick -= dt; const q = this.flick <= 0 ? 1 : Math.sin(this.flick * 61) * Math.sin(this.flick * 23) > 0.1 ? 0.35 : 0.9; hemi.intensity = this.lamps[0] * q; sun.intensity = this.lamps[1] * q; }
  shadow() { super.shadow(); if (this.blob.visible) this.blob.visible = this.ending === undefined || this.ending < 2.8; }
  update(dt) {
    if (this.dead) { this.model.visible = false; return; } this.t += dt; this.light(dt); if (this.ending !== undefined) return this.finish(dt);
    this.think(dt); if (Game.state === 'play') this.contact(); this.model.position.set(this.pos.x, this.pos.y + this.y, this.pos.z); this.model.rotation.y = this.yaw; this.pose(dt); if (this.ending !== undefined) this.board(false);
  }
}
