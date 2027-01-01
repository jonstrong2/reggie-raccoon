/* ===================== MAMA'S BASEMENT ===============================
   The first of the little item levels: under the run-down rental, in by a broken window round the back. This one is about the wand.
   One big unfinished cellar. The front two thirds is a step lower and knee deep, the back room is dry. Mama sleeps in the back. */
Object.assign(TX, {
  cinder: canvasTex(64, 64, g => { speckle(g, 64, 64, '#8f9290', ['#82868a', '#9a9d98', '#7c8078', '#a2a49c'], 420, 2); g.fillStyle = '#5f6362'; for (let j = 0; j < 4; j++) { g.fillRect(0, j * 16, 64, 1.6); for (let i = 0; i < 2; i++) g.fillRect((i * 32 + (j % 2) * 16) % 64, j * 16, 1.6, 16); } g.fillStyle = 'rgba(70,88,60,.28)'; for (let i = 0; i < 7; i++) g.fillRect(srand() * 64, srand() * 40, 2 + srand() * 3, 12 + srand() * 22); }),
  slab: canvasTex(64, 64, g => { speckle(g, 64, 64, '#8a8880', ['#7c7a74', '#94928a', '#706e68'], 380, 3); g.strokeStyle = '#5c5a56'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { let x = srand() * 64, y = srand() * 64; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += srand() * 18 - 9, y += srand() * 18 - 9); g.stroke(); } }),
  stud: canvasTex(32, 32, g => { speckle(g, 32, 32, '#c49a62', ['#b88c54', '#d0a870'], 60, 2); g.fillStyle = 'rgba(110,70,30,.4)'; for (let i = 0; i < 7; i++) g.fillRect(srand() * 32, 0, 1, 32); })
});
const CE = { x0: -32, x1: 32, z0: -20.5, z1: 20.5, wall: 9.5, low: -1.2, wet: -0.6, top: 12.6, door: -5, lid: 42, win: { x: -131, z: 9 } };
const CellarRed = [0xb01828, 0x8a1020, 0xd86a78];

/* ---------- getting from one room to the other ---------- */
function cellarLane(p, x, z) { // where to head for, so as not to walk into the stud wall
  const side = p.x > CE.wall ? 1 : -1; if ((x > CE.wall ? 1 : -1) === side && Math.abs(p.x - CE.wall) > 1.2) return [x, z];
  const ready = Math.abs(p.z - CE.door) < 1.5; if (Math.abs(p.x - CE.wall) < 4 && !ready && Math.abs(p.z - CE.door) > 3) return [CE.wall + side * 5, CE.door]; return ready ? [CE.wall + ((x > CE.wall) ? 5.5 : -5.5), CE.door] : [CE.wall + side * 4.4, CE.door];
}
const cellarFloor = x => x > CE.wall ? 0 : CE.low;

/* ---------- the soldiers ---------- */
class Pup extends SewerRat { // born running. After that it is a rat like any other, only it never loses interest
  constructor() { super(0, 0, 0); this.r = 0.5; this.born = 0; this.gone(); }
  gone() { this.dead = true; this.dieT = 0; this.model.visible = false; }
  birth(x, y, z, yaw) { this.pos.set(x, y, z); this.home.copy(this.pos); this.yaw = yaw; this.dead = false; this.dieT = 0; this.set('born'); this.born = 0; this.model.rotation.set(0, yaw, 0); this.model.scale.setScalar(0.5); this.model.position.copy(this.pos); }
  think(dt) {
    const P = Player, d = this.distToPlayer(), near = Math.abs(P.pos.y - this.pos.y) < 3; this.born += dt;
    if (this.state === 'born') { this.walk(10.5, dt); this.anim += dt * 24; this.parts.legs.forEach((l, i) => l.rotation.x = Math.sin(this.anim + (i % 3 ? Math.PI : 0)) * 0.8); if (this.t > 0.6) this.set('patrol'); return; }
    if (this.state === 'patrol') {
      const way = Math.sin(this.home.x * 7 + Game.time * 0.9) * 2.6, [x, z] = cellarLane(this.pos, P.pos.x + (near ? 0 : way * 2), P.pos.z + way); this.face(x, z, dt, 7); this.walk(near ? 5.6 : 3.6, dt); this.anim += dt * 14; this.parts.legs.forEach((l, i) => l.rotation.x = Math.sin(this.anim + (i % 3 ? Math.PI : 0)) * 0.7);
      if (d < 9 && near && (P.pos.x > CE.wall) === (this.pos.x > CE.wall)) { this.set('telegraph'); Sound.hiss(); } return;
    }
    super.think(dt);
  }
  update(dt) { super.update(dt); if (!this.dead) this.model.scale.setScalar(lerp(0.5, 1.2, Math.min(1, this.born / 0.9))); }
  kill() { if (this.dead) return; const W = World; this.dead = true; this.dieT = 0.35; Sound.stomp(); puff(this.pos.x, this.pos.y + 0.6, this.pos.z); if ((W.pupCaps = (W.pupCaps || 0) + 1) <= 12) spawnCapDrop(this.pos); else if (W.pupCaps % 4 === 0) { spawnCapDrop(this.pos); for (const c of W.caps.slice(-2)) c.free = true; } }   // the rest heal, but do not count toward the hundred
}

/* ---------- Mama: a rat four times the size. Charges like the others, only slower to turn. Every wand bolt counts ---------- */
class MamaRat extends Enemy {
  constructor(x, z) {
    super(x, 0, z); const q = this.parts = quadruped(TX.rat, 1.05, false); this.model = q.root; World.group.add(q.root); q.root.scale.setScalar(5.4);
    this.r = 2.2; this.h = 4.2; this.hp = this.full = 30; this.invuln = 0; this.flash = 0; this.nextWave = 20; this.left = 0; this.popT = 0; this.rest = 0; this.yaw = -2.1; this.set('sleep'); this.thud = 0; this.skins = []; const own = new Map();
    q.root.traverse(o => { if (!o.isMesh || !o.material.map || o.material.map === TX.plain) return; if (!own.has(o.material)) { const m = o.material.clone(); if (m.map === TX.rat) m.color.set(0x9a8078); own.set(o.material, m); this.skins.push(m); } o.material = own.get(o.material); });
  }
  get awake() { return this.state !== 'sleep' && !this.dead; }
  wake() { if (this.state !== 'sleep') return; this.set('rear'); Sound.roar(); Sound.rumble(); Cam.shake = 0.5; HUD.toast('MAMA RAT! Zap her!', 2.6); }
  labour(n) { this.set('labour'); this.left = Math.min(n, World.pups.filter(p => p.dead).length); this.popT = 0.75; Sound.gargle(); }
  step(speed, dt) { // like walk, but she tells what stopped her
    const x = this.pos.x, z = this.pos.z; World.touch = null; if (!this.walk(speed, dt)) return 0.01; const go = (this.pos.x - x) * Math.sin(this.yaw) + (this.pos.z - z) * Math.cos(this.yaw); return go / (speed * dt);
  }
  think(dt) {
    const P = Player, W = World, s = this.state, q = this.parts, d = this.distToPlayer(), near = Math.abs(P.pos.y - this.pos.y) < 7, same = (P.pos.x > CE.wall) === (this.pos.x > CE.wall); let go = 0, low = 0, nod = 0, shake = 0; this.invuln -= dt; this.rest -= dt;
    if (s === 'sleep') { low = 1; nod = 0.35 + Math.sin(this.t * 1.8) * 0.05; if (this.t % 3.5 < dt) Sound.tone(70, 52, 1.1, 'sawtooth', 0.06); if (d < 12.5 && P.pos.x > CE.wall) this.wake(); }
    else if (s === 'rear') { nod = -0.5; shake = 0.05; this.face(P.pos.x, P.pos.z, dt, 4); if (this.t > 1.2) this.labour(3); }
    else if (s === 'labour') { // down on her belly, and out they come from under her
      low = 1; shake = 0.07; nod = -0.2; this.popT -= dt;
      if (this.popT <= 0 && this.left > 0) {
        this.popT = 0.26; this.left--; const p = W.pups.find(p => p.dead), a = this.yaw + Math.PI + (this.left % 2 ? 1 : -1) * (0.35 + this.left * 0.22), x = this.pos.x - Math.sin(this.yaw) * 1.2, z = this.pos.z - Math.cos(this.yaw) * 1.2;
        if (p) p.birth(x, this.pos.y, z, a); Sound.squish(); for (const c of CellarRed) puff(x, this.pos.y + 0.7, z, c, 5, 4.5);
      } else if (!this.left && this.popT <= -0.35) { this.rest = 11; this.set('roam'); }
    }
    else if (s === 'roam') { // closing in
      if (this.rest <= 0 && W.pups.every(p => p.dead) || this.hp <= this.nextWave) { if (this.hp <= this.nextWave) this.nextWave -= 10; this.labour(3 + (this.hp <= 20 ? 1 : 0) + (this.hp <= 10 ? 1 : 0)); }
      else { const [x, z] = cellarLane(this.pos, P.pos.x, P.pos.z); this.face(x, z, dt, 3); if (this.step(4.4, dt) < 0.3) { this.stuck = (this.stuck || 0) + dt; if (this.stuck > 0.5) { this.stuck = 0; this.set('back'); } } else this.stuck = 0; go = 0.7; if (d < 17 && near && same && this.t > 0.6) { this.set('telegraph'); Sound.hiss(); Sound.tone(150, 80, 0.5, 'sawtooth', 0.2); } }
    }
    else if (s === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 6); low = 0.45; nod = 0.25; shake = 0.05; go = 1.1; if (this.t > 0.75) { this.set('attack'); Sound.roar(); } }
    else if (s === 'attack') {
      this.face(P.pos.x, P.pos.z, dt, 1.25); const f = this.step(7.2, dt); go = 1.3; this.thud -= dt; if (this.thud <= 0) { this.thud = 0.24; Sound.noise(0.09, 120, 0.5); if (d < 14) Cam.shake = Math.max(Cam.shake, 0.1); if (this.pos.x < CE.wall) puff(this.pos.x, CE.wet, this.pos.z, 0xbfd8d0, 5, 5); }
      if (f < 0.25 && this.t > 0.15) this.bonk(); else if (this.t > 2.3) this.set('back');
    }
    else if (s === 'dazed') { nod = 0.3 + Math.sin(this.t * 9) * 0.12; low = 0.3; if (this.t > 1.5) this.set('back'); }
    else if (s === 'back') { // off to somewhere with more room before the next go
      const [x, z] = cellarLane(this.pos, this.pos.x > CE.wall ? 19 : -11, this.pos.x > CE.wall ? -4 : -3); this.face(x, z, dt, 3.4); this.step(4.4, dt); go = 0.7; if (this.t > 1 || Math.hypot(x - this.pos.x, z - this.pos.z) < 1) this.set('roam');
    }
    this.anim += dt * go * 8; q.legs.forEach((l, i) => l.rotation.x = Math.sin(this.anim + (i % 3 ? Math.PI : 0)) * Math.min(1, go) * 0.55);
    this.low = lerp(this.low === undefined ? low : this.low, low, Math.min(1, 9 * dt)); q.body.position.y = 0.42 - this.low * 0.13 + rand(-1, 1) * shake * 0.18 + Math.abs(Math.sin(this.anim)) * go * 0.03; q.head.rotation.x = lerp(q.head.rotation.x, nod, Math.min(1, 8 * dt)); q.tail.rotation.y = Math.sin(Game.time * 3) * 0.35;
    this.flash = Math.max(0, this.flash - dt * 6); for (const m of this.skins) m.emissive.setRGB(this.flash * 0.35, this.flash * 0.6, this.flash);
  }
  bonk() { // head first into something solid. Anyone standing on it gets shaken off
    const P = Player, t = World.touch; this.set('dazed'); Sound.crash(); Sound.pound(); Cam.shake = 0.45; puff(this.pos.x + Math.sin(this.yaw) * 2.4, this.pos.y + 2, this.pos.z + Math.cos(this.yaw) * 2.4, 0xd8d0c0, 14, 7);
    if (t && P.state === 'ground' && P.ground === t) { const a = Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z) + (Math.random() < 0.5 ? 1 : -1); P.vel.set(Math.sin(a) * 7, 9, Math.cos(a) * 7); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; }
  }
  contact() {
    const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dz), dy = P.pos.y - this.pos.y; if (dy > this.h + 0.2 || dy < -CFG.height) return;
    if (P.whipT > 0.08 && d < 3.9 && itemKind() !== 'wand' && this.invuln <= 0) { this.invuln = 0.4; if (this.state === 'sleep') return this.wake(); Sound.land(); P.whipT = 0; this.shove(7, 6); HUD.toast('Too tough for a tail! Smash a blue can and get a wand.', 2.2); return; }
    if (d > this.r + CFG.radius) return;
    if (P.vel.y < -1 && dy > this.h * 0.5) { this.hit('stomp'); this.shove(6, 13); Sound.stomp(); return; }
    if (this.state === 'attack' || this.state === 'telegraph') { if (hurtPlayer(2, this.pos.x, this.pos.z)) { if (this.state === 'attack') this.set('back'); return; } }
    pushAway(P.pos, this.pos, this.r + CFG.radius); pushOut(P.pos, CFG.radius, CFG.height);
  }
  shove(v, up) { const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, k = Math.hypot(dx, dz) || 1; P.vel.set(dx / k * v, up, dz / k * v); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; }
  hit(how) {
    if (this.dead || this.invuln > 0) return; if (this.state === 'sleep') this.wake(); this.invuln = how === 'whip' ? 0.2 : 0.7; this.hp -= how === 'whip' ? 1 : 3; this.flash = 1; Sound.tone(620, 260, 0.14, 'square', 0.14); if (this.hp <= 0) this.kill();
  }
  kill() {
    if (this.dead) return; this.dead = true; this.hp = 0; this.dieT = 2.2; this.shown = false; Sound.roar(); Sound.crash(); Cam.shake = 0.7; for (const m of this.skins) m.emissive.setRGB(0, 0, 0); for (const p of World.pups) if (!p.dead) p.kill();
    for (const b of World.pellets) b.life = 0; puff(this.pos.x, this.pos.y + 3, this.pos.z, 0xffe060, 20, 8);
  }
  update(dt) {
    if (!this.dead) return super.update(dt); if (this.dieT <= 0) return; this.dieT -= dt; const k = smooth((2.2 - this.dieT) / 0.7); this.model.rotation.z = k * 1.5; this.model.position.set(this.pos.x, this.pos.y + k * 1.1, this.pos.z); this.parts.legs.forEach((l, i) => l.rotation.x = Math.sin(Game.time * 22 + i) * 0.3 * (1 - k));
    if (this.dieT < 0.5) this.model.scale.setScalar(5.4 * Math.max(0.02, this.dieT / 0.5)); if (this.dieT <= 0) { this.model.visible = false; puff(this.pos.x, this.pos.y + 1, this.pos.z, 0xd8d0c0, 26, 8); World.enemyStar(CE.lid, this.pos.x, this.pos.y + 1.6, this.pos.z, 'Mama is done!'); }
  }
}

/* ---------- the room ---------- */
function buildCellar() {
  seed = 4242; World = newWorld(); const W = World, C = CE, L = C.low, M = TX; Object.assign(W, { level: 8, mood: 'cellar', cell: 400, spawnYaw: Math.PI / 2, capFloor: -6, kill: p => p.y < -12 }); W.spawn.set(-26.5, 7.4, 0);
  const wood = 0xb08a58, rail = (w, h, d, hex, x, y, z) => paint(boxGeo(w, h, d, 0, 0.75), hex, x, y + h / 2, z), thin = s => { s.noCam = true; return s; }, W0 = C.x0, W1 = C.x1, mid = (W0 + C.wall) / 2, back = (C.wall + W1) / 2;
  /* shell: two floors, four walls, a ceiling */
  block(mid - 0.25, -3, 0, C.wall - W0 + 0.5, L + 3, 42, M.slab, { tile: 6 }); block(back + 0.25, -3, 0, W1 - C.wall + 0.5, 3, 42, M.slab, { tile: 6 });
  for (const s of [-1, 1]) { block(0, -3, s * 21.5, 68, C.top + 4, 2, M.cinder, { tile: 4 }); block(s * 33, -3, 0, 2, C.top + 4, 43, M.cinder, { tile: 4 }); }
  W.solids.push({ x0: -34, x1: 34, z0: -23, z1: 23, y0: C.top, y1: C.top + 3 }); deco(boxGeo(66, 0.3, 43, 5), M.wood, 0, C.top + 0.5, 0);
  for (let x = -30; x <= 31; x += 3.05) deco(boxGeo(0.45, 1, 42, 4), M.stud, x, C.top - 0.15, 0);                      // joists
  deco(boxGeo(63, 0.9, 1, 3), M.rust, 0, C.top - 1.05, 2); for (const [x, z] of [[-20, 2], [-4, 2], [20, 2]]) { const y = cellarFloor(x); thin(block(x, y, z, 0.7, C.top - y, 0.7, null)); paint(new THREE.CylinderGeometry(0.34, 0.34, C.top - y, 9), 0xa84a30, x, (C.top + y) / 2, z); rail(1.3, 0.25, 1.3, 0x6e7478, x, y, z); }
  for (const s of [-1, 1]) for (const [x0, x1, y] of [[W0, C.wall, L], [C.wall, W1, 0]]) { paint(boxGeo(x1 - x0, 1.1, 0.06, 0, 0.5), 0x4c5a4a, (x0 + x1) / 2, y + 0.5, s * 20.47); }                 // the damp line

  /* the wall between: drywall on one side of the door, bare studs on the other */
  const wx = C.wall, d0 = C.door - 4, d1 = C.door + 4, H = C.top; block(wx, L, (C.z0 + d0) / 2, 0.9, H - L, d0 - C.z0, M.plain, { ghost: true }); block(wx, -3, (C.z0 + d0) / 2, 0.9, H + 3, d0 - C.z0, null);
  for (const [z, y, w, h] of [[-18, 4, 3, 5], [-12.5, 1.5, 3.5, 4]]) for (const s of [-1, 1]) paint(boxGeo(0.06, h, w, 0, 0.9), 0xb9ac90, wx + s * 0.47, y, z); rail(1, 0.35, 11.5, 0xd8d4c8, wx, 0, -14.8);
  block(wx, 8.6, C.door, 0.9, H - 8.6, 8, M.plain); for (const z of [d0, d1]) deco(boxGeo(1.1, 8.8, 0.5, 3), M.stud, wx, 4.4, z); deco(boxGeo(1.1, 0.5, 8.5, 3), M.stud, wx, 8.7, C.door);
  for (const [a, b, top] of [[d1, 12.6, H], [12.6, 15.4, 9.2], [15.4, C.z1, H]]) block(wx, -3, (a + b) / 2, 0.8, top + 3, b - a, null); thin(block(wx, 12.1, 14, 0.8, 0.5, 2.8, null));
  for (let z = d1 + 1.7; z < C.z1; z += 1.75) if (Math.abs(z - 14) > 1.2) deco(boxGeo(0.8, H, 0.4, 3), M.stud, wx, H / 2, z); else deco(boxGeo(0.8, 9, 0.4, 3), M.stud, wx, 4.5, z); for (const y of [0.2, H - 0.3]) deco(boxGeo(0.85, 0.4, C.z1 - d1, 3), M.stud, wx, y, (C.z1 + d1) / 2); deco(boxGeo(0.5, 0.35, C.z1 - d1, 3), M.stud, wx, 4.6, (C.z1 + d1) / 2); block(wx - 0.25, L, (d1 + C.z1) / 2, 0.5, -L, C.z1 - d1, M.slab, { ghost: true, tile: 4 });
  block(6.9, L, C.door, 1.5, 0.4, 10, M.slab, { tile: 4, grind: false }); block(8.35, L, C.door, 1.4, 0.8, 10, M.slab, { tile: 4 });

  /* the flood */
  const washX = -3; W.waters.push({ inside: (x, z) => x < C.wall && !(z > d0 && z < d1 && x > 7.6), y: C.wet, deep: false, fog: 0x24332c, far: 30, flow: (x, z) => z > 7 && Math.abs(x - washX) < 2.4 ? { x: 0, z: -4.2 } : { x: 0, z: 0 } });
  const flood = waterSheet(new THREE.PlaneGeometry(41.5, 41, 12, 12), mid, C.wet, 0, 7, 0xa8c8b4, 0.72);
  /* the washer on top of the dryer, and it has lost its mind */
  const wz = 18.6; block(washX, L, wz, 3.8, 3.5, 3.6, null); paint(boxGeo(3.8, 3.5, 3.6, 0, 0.8), 0xd8d2bc, washX, L + 1.75, wz); paint(new THREE.CylinderGeometry(1.05, 1.05, 0.15, 16).rotateX(Math.PI / 2), 0x6a6a60, washX, L + 1.6, wz - 1.84); rail(3.2, 0.4, 0.1, 0xa8a290, washX, L + 2.9, wz - 1.83);
  block(washX, L + 3.5, wz, 3.8, 3.7, 3.6, null); const G = nest(washX, L + 3.5, wz), wy = 1.75; bit(BOX(3.7, 3.6, 3.5), 0xe8ecee, 0, 1.8, 0, G); bit(BOX(3.3, 0.45, 0.12), 0x3a4650, 0, 3.2, -1.78, G); for (const x of [-1.1, -0.5]) bit(CYL(0.15, 0.15, 0.16, 8), 0xe8c040, x, 3.2, -1.86, G, Math.PI / 2); lit(BOX(0.5, 0.2, 0.05), 0xff4030, 1.05, 3.2, -1.86, G); bit(new THREE.TorusGeometry(1.1, 0.14, 6, 18), 0x9aa4ac, 0, wy - 0.15, -1.78, G); bit(CYL(1.05, 1.05, 0.1, 18), 0x22343c, 0, wy - 0.15, -1.74, G, Math.PI / 2); { const door = nest(1.15, wy - 0.15, -1.8, 1.9, G); bit(new THREE.TorusGeometry(1.05, 0.15, 6, 18), 0xc4ccd2, 1.05, 0, 0, door); bit(CYL(0.95, 0.95, 0.08, 16), 0x8fb4c0, 1.05, 0, 0, door, Math.PI / 2); } melt(G);
  const gushTex = TX.water.clone(); gushTex.needsUpdate = true; { const g = new THREE.PlaneGeometry(1.9, 1, 4, 12), p = g.attributes.position, y0 = L + 3.5 + wy - 0.5; for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i), x = p.getX(i); p.setXYZ(i, washX + x * (1 + t * 0.35), lerp(y0 + 0.35, C.wet - 0.05, t * t * 0.85 + t * 0.15) + (1 - (x / 0.95) ** 2) * 0.35 * (1 - t), wz - 1.75 - t * 3.4); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: gushTex, color: 0xd8f0f0, emissive: 0x38504e, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })); gushTex.repeat.set(1, 2); m.renderOrder = 2; W.group.add(m); }
  const foam = new THREE.Mesh(new THREE.CircleGeometry(1.9, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf0fbf8, transparent: true, opacity: 0.5, depthWrite: false })); foam.position.set(washX, C.wet + 0.05, wz - 5.3); foam.renderOrder = 2; W.group.add(foam); let suds = 0;
  W.movers.push({ update: t => { gushTex.offset.y = t * 1.9 % 1; flood.material.map.offset.set(0, 0); G.position.x = washX + Math.sin(t * 47) * 0.05; G.rotation.z = Math.sin(t * 39) * 0.018; foam.scale.setScalar(1 + Math.sin(t * 9) * 0.08); if (t > suds) { suds = t + 0.16; if (Math.hypot(Player.pos.x - washX, Player.pos.z - 13) < 34) puff(washX + rand(-0.9, 0.9), C.wet, wz - 5.2, 0xf4fffc, 1, 3); } } });

  /* things to climb in the flooded room */
  const box = (x, y, z, w, h, d, hex, o) => { paint(boxGeo(w, h, d, 0, 0.72), hex, x, y + h / 2, z); return block(x, y, z, w, h, d, null, o); };
  box(-28.3, L, 0, 5, 1.5, 6, 0x6a5a7a); for (const [x, y, z, r, c] of [[-28.8, 0.4, -1.5, 1.3, 0xc84a3c], [-27.6, 0.3, 0.9, 1.4, 0xe8e0cc], [-29.4, 0.6, 1.2, 1.3, 0x3c6ab0], [-27, 0.1, -1.9, 1, 0xe0b040], [-28.2, 0.2, 2.5, 1.1, 0x58885a], [-26.4, 0, 0, 0.9, 0x8a5aa0]]) paint(new THREE.SphereGeometry(r, 9, 6).scale(1, 0.42, 1), c, x, y - 0.25, z);   // laundry day, some years ago
  box(-7, L, -18.4, 7.6, 2.8, 3.6, 0xe4e8e6); rail(7.8, 0.35, 3.8, 0xf6f8f6, -7, L + 2.8, -18.4); rail(1, 0.3, 0.2, 0x6a7074, -7, L + 2.4, -16.5); ledgeLine(-10.8, -16.55, -3.2, -16.55, L + 3.15); W.solids[W.solids.length - 1].y1 = L + 3.15;                            // the chest freezer
  block(-25, L + 2.9, -18.3, 9, 0.5, 4, M.wood, { tile: 3 }); for (const x of [-29, -21]) for (const z of [-19.8, -16.8]) rail(0.5, 2.9, 0.5, wood, x, L, z); W.solids.push({ x0: -29.5, x1: -20.5, z0: -20.3, z1: -16.3, y0: L, y1: L + 2.9 }); paint(boxGeo(8.6, 2.7, 0.2, 0, 0.5), 0x3a2e24, -25, L + 1.4, -19.5); deco(boxGeo(8, 3.6, 0.15, 3), M.wood, -25, 5.2, -20.3); for (const [x, h, c] of [[-27.8, 1.6, 0xc03a2a], [-26.3, 2.2, 0x9aa2a8], [-25, 1.5, 0xe0b040], [-23.4, 2, 0x9aa2a8]]) rail(0.28, h, 0.12, c, x, 4.2, -20.15); box(-22.2, L + 3.4, -17.6, 1.3, 1, 1.2, 0x3c5a78);                                                   // the workbench
  block(-12, L, 7, 9, 1.7, 3.6, M.flannel, { tile: 2 }); block(-12, L + 1.7, 8.4, 9, 1.7, 1, M.flannel, { tile: 2 }); for (const s of [-1, 1]) block(-12 + s * 4.1, L + 1.7, 6.6, 0.9, 0.8, 2.8, M.flannel, { tile: 2 });      // the couch they would not take
  for (const [x, z, s, y] of [[-17.5, -7.6, 2.5, L], [-15, -7.2, 2.3, L], [-16.3, -7.4, 2.3, L + 2.5], [3.2, 9.6, 2.6, L], [-28.9, 9.5, 2.4, L]]) crate(x, z, s, y);
  for (const y of [L + 0.9, L + 4.2, L + 7.7]) { thin(block(-21, y, 18.7, 10, 0.3, 3.4, M.tin, { tile: 3, grind: false })); ledgeLine(-25.6, 17, -16.4, 17, y + 0.3); } for (const x of [-25.9, -16.1]) for (const z of [17.2, 20.2]) rail(0.25, 8.2, 0.25, 0x6e767c, x, L, z);                                            // steel shelves, good for a ladder
  for (const [x, y, w, h, c] of [[-24.5, 0, 2, 1.7, 0xb8935c], [-18, 0, 2.4, 1.4, 0xa8824c], [-23.8, 3.3, 1.8, 1.5, 0xb8935c]]) box(x, L + y + 1.2, 19.3, w, h, 1.8, c); for (const [x, c] of [[-20.6, 0xc03a2a], [-19.6, 0x3c78b0], [-18.6, 0xe0b040]]) paint(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 9), c, x, L + 4.9, 19.6);
  thin(block(-18.5, L, 15.4, 3, 2.2, 2.6, M.crate, { tile: 2.4 }));
  /* the dry room */
  for (const [x, z, w, h, c, o] of [[13, 18.2, 3.6, 2.4, 0xb8935c, 0], [16.8, 18.4, 3.2, 4.4, 0xa8824c, 0], [13, 18.4, 2.6, 2, 0xc09a62, 2.4], [12.6, -18.4, 3.4, 2.6, 0xb8935c, 0]]) { box(x, o, z, w, h, w * 0.85, c); rail(0.5, 0.04, w * 0.85 + 0.05, 0xe4d4a0, x, o + h, z); paint(boxGeo(w * 0.62, 0.5, 0.05, 0), 0x5a3a1c, x, o + h * 0.55, z + (z < 0 ? 1 : -1) * w * 0.43); }
  paint(new THREE.CylinderGeometry(1.5, 1.5, 6.6, 14), 0xc8ccc4, 24.5, 3.5, 18.4); thin(block(24.5, 0, 18.4, 2.7, 6.8, 2.7, null)); rail(0.9, 0.7, 0.1, 0x3a4650, 24.5, 1, 16.9); paint(new THREE.CylinderGeometry(0.14, 0.14, 5, 7), 0xb87848, 24.1, 9.4, 18.8);                          // water heater
  box(29, 0, 13.5, 5.4, 7, 5, 0x5a6a62); rail(0.1, 2.2, 2.8, 0x2a2c2c, 26.28, 0.9, 13.5); { const F = nest(26.2, 2, 13.5); for (let i = 0; i < 4; i++) lit(BOX(0.06, 0.2, 2.3), i % 2 ? 0xff7a20 : 0xffb040, 0, i * 0.42 - 0.6, 0, F); melt(F); } const ember = shine(25.6, 2, 13.5, 6, 0xff7a20, 0.5, W.group); ember.material.fog = false;   // the furnace
  W.movers.push({ update: t => { ember.material.opacity = 0.42 + Math.sin(t * 7) * 0.06 + Math.sin(t * 17) * 0.05; } });
  thin(block(-0.5, 9.2, 14, 59, 1, 1.9, M.tin, { tile: 3, grind: false })); ledgeLine(-30, 14, 29, 14, 10.2); rail(1.8, 3.2, 1.8, 0x9aa2a4, 28, 7, 14); for (let x = -28; x < 29; x += 7) for (const s of [-1, 1]) rail(0.08, 2.4, 0.08, 0x6e767c, x, 10.2, 14 + s * 0.98);                                       // the big duct, one end to the other
  ramp(30, 0, -7, 4, 7.6, 18, '-z', M.wood); for (let i = 0; i < 12; i++) rail(4.05, 0.12, 0.35, 0x8a6a40, 30, (i + 0.5) / 12 * 7.6 + 0.02, 2 - (i + 0.5) * 1.5); block(30, 0, -18.25, 4, 7.6, 4.5, M.wood, { tile: 3 });                                      // stairs, and a door that goes nowhere
  rail(0.25, 4.6, 3.4, 0x6a8060, 31.9, 7.6, -18.3); for (const [y, r] of [[9, 0.14], [10.6, -0.1]]) { const g = boxGeo(0.2, 0.5, 4.6, 0, 0.8).rotateX(r); paint(g, 0xc49a62, 31.68, y, -18.3); } sign(31.6, 12, -18.3, ['NOPE', 'not coming down there'], 2.6, -Math.PI / 2);
  for (const [x, z, r] of [[16, 4, 2.4], [22, -12, 1.8], [13.5, 10, 1.4]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4e5a54, transparent: true, opacity: 0.55, depthWrite: false })); m.position.set(x, 0.03, z); W.group.add(m); }
  for (const [z, y, c] of [[-10, 10.6, 0xb87848], [-10.7, 10.8, 0x9aa2a4], [6, 10.5, 0xb87848]]) paint(new THREE.CylinderGeometry(0.16, 0.16, 62, 7).rotateZ(Math.PI / 2), c, 0, y, z);

  /* the window he came in by, and a few bare bulbs */
  rail(0.3, 4.2, 6.4, 0xe8e4d8, -31.95, 6.6, 0); { const w = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.4).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xa8dcff, fog: false })); w.position.set(-31.75, 8.7, 0); W.group.add(w); rail(0.2, 3.4, 0.25, 0xe8e4d8, -31.7, 7, 0.9);
    const g = new THREE.BufferGeometry(), v = []; for (const [a, b] of [[-1, 1]]) { const A = [[-31.7, 7, a * 2.7], [-31.7, 10.4, a * 2.7], [-20, -0.5, a * 4.4], [-25, -0.5, a * 4.4]], B = A.map(q => [q[0], q[1], -q[2]]); for (const [p, q, r, s] of [[A[0], A[1], A[2], A[3]], [B[0], B[1], B[2], B[3]], [A[1], B[1], B[2], A[2]]]) v.push(...p, ...q, ...r, ...p, ...r, ...s); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x9ad4ff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); W.group.add(m); const q = shine(-31, 8.7, 0, 11, 0x9ad4ff, 0.5, W.group); W.movers.push({ update: () => { const k = smooth((camera.position.x + 23) / 8); m.material.opacity = 0.07 * k; q.material.opacity = 0.12 + 0.38 * k; } }); }      // standing in the light himself he does not see the beam
  const bulbs = []; for (const [x, z] of [[-20, -8], [-6, 9], [0, -9], [18, 5], [22, -10]]) { paint(new THREE.CylinderGeometry(0.03, 0.03, 2, 4), 0x1a1a1a, x, 11, z); const m = new THREE.Mesh(SPH(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false })); m.position.set(x, 9.8, z); W.group.add(m); bulbs.push([m, shine(x, 9.8, z, 7, 0xffd890, 0.55, W.group)]); }
  W.movers.push({ update: t => { const on = Math.sin(t * 2.1) + Math.sin(t * 5.3) > -1.5 || Math.sin(t * 60) > 0, [m, q] = bulbs[2]; q.material.opacity = on ? 0.55 : 0.08; m.material.color.set(on ? 0xfff0b8 : 0x5a5040); } });

  /* wands. They always come back, or losing one would be the end of it */
  for (const [x, y, z] of [[-22.2, L, -2.5], [-7, L + 3.15, -18.4], [3.6, L, 2.6], [13.2, 0, 3.6]]) { const it = itemCan(x, z, y, 'wand'); it.refill = true; } for (const [x, y, z] of [[-29, L, -11], [5.5, L, 17.5], [26, 0, -17.5], [21.5, 0, 18]]) addCan(x, z, y);
  capLine(-18, 0, 2, -5, 6, L + 1.4); capLine(-26, 14, 26, 14, 14, 10.9); capRing(19, -4, 7, 8, 0.7); for (let i = 0; i < 6; i++) addCap(30, 0.5 - i * 3, 0.9 + (i + 0.5) * 1.27); addCap(30, -18, 8.4); capLine(-15, 7, -9, 7, 3, L + 2.5); capLine(-27.5, -18, -23.5, -18, 3, L + 4.2); capLine(-24, 18.4, -18, 18.4, 3, L + 8.7); addCap(washX, wz, L + 8); addCap(16.8, 18.4, 5.2); addCap(-16.3, -7.4, L + 5.5);
  /* who lives here */
  for (const [x, z] of [[-13, -12], [-5, -6], [0, 5], [-20, 9]]) W.enemies.push(new SewerRat(x, z, L)); W.mama = new MamaRat(20.5, -4.5); W.enemies.push(W.mama); W.pups = Array.from({ length: 8 }, () => new Pup()); W.enemies.push(...W.pups);
  if (stars[C.lid]) W.again = true; flushStatics(); W.arrive = () => { Player.set('air'); Player.softLand = true; };
}
function stepCellar() {
  const M = World.mama, on = !!M && (M.awake || (M.dead && M.dieT > 1.4)); if (on !== World.barOn) { World.barOn = on; $('boss').style.display = on ? 'block' : 'none'; } if (on && World.barAt !== M.hp) { World.barAt = M.hp; $('bossbar').style.width = Math.max(0, M.hp / M.full * 100) + '%'; }
}

/* ---------- the way in: a broken basement window round the back of the rental. Black, until something in there looks back ---------- */
function cellarWindow() {
  const { x, z } = CE.win, W = World, put = (w, h, d, hex, y, o, a = 0) => paint(boxGeo(d, h, w, 0, 0.85), hex, x - o, y, z + a); put(6.2, 3.9, 0.3, 0xe6dcc0, 1.95, 0.3); for (const s of [-1, 1]) put(0.5, 3.9, 0.7, 0xe6dcc0, 1.95, 0.35, s * 2.9); put(6.6, 0.45, 0.9, 0xe6dcc0, 3.95, 0.45); put(6.6, 0.3, 0.9, 0x8c8a82, 0.15, 0.5);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 3.5).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x020206, fog: false })); hole.position.set(x - 0.5, 1.98, z); W.group.add(hole);
  const g = new THREE.BufferGeometry(), v = []; for (const [a, b, c, d, e, f] of [[-2.6, 3.7, -2.6, 1.9, -1.5, 3.7], [-2.6, 0.3, -1.6, 0.3, -2.6, 1.3], [2.6, 3.7, 1.1, 3.7, 2.6, 2.3], [2.6, 0.3, 2.6, 1.5, 1.9, 0.3], [-0.3, 3.7, -0.9, 3.7, -0.5, 2.9]]) v.push(x - 0.56, b, z + a, x - 0.56, d, z + c, x - 0.56, f, z + e); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); W.group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xa8d0dc, transparent: true, opacity: 0.75, side: THREE.DoubleSide })));
  const board = boxGeo(0.2, 0.7, 5, 0, 0.8).rotateX(0.62); paint(board, 0x9a7448, x - 0.75, 1, z + 3.9); paint(boxGeo(0.3, 0.16, 3.4, 0, 0.8).rotateX(0.05), 0x9a7448, x - 2.2, 0.1, z - 3.4);
  const eyes = [-0.28, 0.28].map(a => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.15, 8).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3020, fog: false })); m.position.set(x - 0.54, 1.7, z + a); W.group.add(m); return m; });
  W.movers.push({ update: t => { const k = t % 7, P = Player.pos, far = Math.hypot(P.x - x, P.z - z), on = k > 2.5 && k < 6 && Math.abs(k - 4) > 0.08 && far > 5; for (const [i, m] of eyes.entries()) { m.visible = on; m.position.z = z + (i ? 0.28 : -0.28) + Math.sin(Math.floor(t / 7) * 2.3) * 1.3; } } });
  W.gates.push({ level: 8, enter: 'window', x: x - 1.4, y: 0, z, r: 2, n: [-1, 0], need: 0 });
}
