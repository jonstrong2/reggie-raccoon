/* ===================== THE POP FACTORY ===============================
   Where RABID POP! is made, and where he learns what it is for. In through the can slot of a tipped-over machine on the street.
   Three long lanes of conveyor belt over a pit of green slime: the last two run faster than he can, so only the drink gets him up them.
   Then a magnet carries him over the wall to the packing floor: three shifts of rats, and the Rat King on his mended plow. */
const PF = { lid: 43, key: 42, buzz: 8, hall: { x: 176, z: 0, r: 37 }, half: 42, slime: -8, top: 32, x0: -12, z: 40, pad: [115, 8, -26], drop: [176, 0, 16],
  waves: [[6, 0], [4, 3], [3, 6]], fast: 10 };
Object.assign(TX, {
  plate: canvasTex(64, 64, g => { speckle(g, 64, 64, '#626b74', ['#586068', '#6c757e', '#525a62'], 240, 3); g.strokeStyle = '#353b42'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); g.fillStyle = '#8d97a0'; for (const a of [6, 58]) for (const b of [6, 32, 58]) g.fillRect(a - 1.5, b - 1.5, 3, 3); g.fillStyle = 'rgba(120,60,20,.25)'; for (let i = 0; i < 5; i++) g.fillRect(srand() * 64, srand() * 30, 2, 10 + srand() * 24); }),
  tread: canvasTex(32, 32, g => { speckle(g, 32, 32, '#4a5158', ['#424950', '#525a62'], 60, 2); g.strokeStyle = '#788189'; g.lineWidth = 2; for (const [a, b, c] of [[4, 12, 1], [20, 12, 0], [4, 28, 0], [20, 28, 1]]) { g.beginPath(); g.moveTo(a, c ? b : b - 8); g.lineTo(a + 8, c ? b - 8 : b); g.stroke(); } }),
  stripe: canvasTex(64, 64, g => { g.fillStyle = '#f2b90c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#17161a'; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 16, 64); g.lineTo(i * 32 + 80, 0); g.lineTo(i * 32 + 64, 0); g.fill(); } g.fillStyle = 'rgba(60,40,20,.25)'; for (let i = 0; i < 40; i++) g.fillRect(srand() * 64, srand() * 64, 3, 2); })
});
const beltTex = c => canvasTex(32, 32, g => { speckle(g, 32, 32, '#26262c', ['#303038', '#1e1e24'], 70, 2); g.fillStyle = '#42424c'; g.fillRect(0, 0, 3, 32); g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.moveTo(11, 7); g.lineTo(21, 16); g.lineTo(11, 25); g.stroke(); });
TX.fizz = canvasTex(64, 128, g => { const q = g.createLinearGradient(0, 0, 64, 0); for (const [a, c] of [[0, '#a8b8a0'], [0.3, '#ffffff'], [0.6, '#c8d4c0'], [1, '#a8b8a0']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 46; i++) { const x = srand() * 64, y = srand() * 128, b = 1 + srand() * 3.4; for (const k of [-128, 0, 128]) { g.fillStyle = 'rgba(40,90,10,.35)'; g.beginPath(); g.arc(x, y + k, b + 0.8, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 0.5, y + k - 0.5, b * 0.7, 0, 7); g.fill(); } } });
const vatMat = new THREE.MeshBasicMaterial({ vertexColors: true, map: TX.fizz }), glowMat2 = new THREE.MeshBasicMaterial({ vertexColors: true });
function vatGlow(geo, hex, x, y, z, m = glowMat2) { const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.translate(x, y, z); addStatic(geo, m); }

/* ---------- the rats on shift ---------- */
class HatRat extends SewerRat { // a hard hat on everyone. The green ones have been at the product: nothing but the product stops them
  constructor(x, z, y = 0, green = false, hunt = false) {
    super(x, z, y); this.green = green; this.hunt = hunt; this.bonk = 0; this.fall = 0; const H = this.parts.head; part(new THREE.SphereGeometry(0.25, 9, 5, 0, 6.3, 0, 1.57), TX.dozer, 0, 0.17, 0.04, H); part(CYL(0.33, 0.33, 0.04, 10), TX.dozer, 0, 0.17, 0.08, H); bake(H);
    if (green) { this.speed = 9.6; const m = mat(TX.rat, 0xa0ff40, { emissive: 0x2c7a08 }); this.model.traverse(o => { if (o.isMesh && o.material.map === TX.rat) o.material = m; }); shine(0, 0.5, 0, 2.7, 0x7cff20, 0.5, this.model); }
  }
  think(dt) {
    this.bonk -= dt; if (this.bonk > 0) { const k = 11 * this.bonk * dt, x = this.pos.x + this.away[0] * k, z = this.pos.z + this.away[1] * k; if (groundAt(x, this.pos.y, z, 0.2).h > this.pos.y - 0.6) { this.pos.x = x; this.pos.z = z; pushOut(this.pos, this.r, this.h); } return; }
    if (this.hunt) { const d = this.distToPlayer(); if (this.state === 'patrol') this.set('telegraph'); if (this.state === 'attack' && d > 7) this.t = Math.min(this.t, 0.6);      // on the packing floor they come from anywhere
      for (const e of World.shift || []) if (e !== this && !e.dead) { const dx = this.pos.x - e.pos.x, dz = this.pos.z - e.pos.z, q = Math.hypot(dx, dz); if (q < 1.5 && q > 0.01) { this.pos.x += dx / q * 2.5 * dt; this.pos.z += dz / q * 2.5 * dt; } } }
    super.think(dt);
  }
  update(dt) {
    if (this.fall) { const v = this.vy -= 30 * dt; this.pos.y += v * dt; if (this.pos.y <= 0) { this.pos.y = 0; this.fall = 0; Sound.land(); dust(this.pos.x, 0.2, this.pos.z, 6, 4); } this.model.position.copy(this.pos); this.model.rotation.y = this.yaw; return; }
    super.update(dt);
  }
  hit(how) {
    const P = Player; if (!this.green || P.rabid > 0 || how === 'ball') return super.hit(how); if (this.bonk > 0) return;
    const d = this.distToPlayer() || 1; this.away = [(this.pos.x - P.pos.x) / d, (this.pos.z - P.pos.z) / d]; this.bonk = 0.55; this.set('cooldown'); Sound.plink(); Sound.tone(300, 90, 0.16, 'square', 0.2); puff(this.pos.x, this.pos.y + 0.8, this.pos.z, 0x9cff20, 6, 5);
    if (!(Game.time - World.greenTip < 5)) { World.greenTip = Game.time; HUD.toast('Green rats shrug that off. Chug a can!', 2.5); }
  }
}
class PlowKing extends RatKing { // the same king, the same plow, and a door he did not open first
  constructor(A) { super(A, PF.lid, 'THE RAT KING! He fixed his plow!'); this.coming = true; this.pos.set(A.x, 0, A.z - 62); this.model.position.copy(this.pos); }
  here() { const q = Player.pos, A = this.A; return Math.abs(q.x - A.x) < PF.half && Math.abs(q.z - A.z) < PF.half; }
  think(dt) { if (!this.coming) super.think(dt); }
  drive(dt) { // in through the shutter, wherever Reggie is standing
    this.pos.z += 19 * dt; this.model.position.copy(this.pos); this.model.rotation.y = 0; this.model.visible = true; this.yaw = 0; this.birds.visible = false; this.m.root.position.y = Math.abs(Math.sin(Game.time * 53)) * 0.08;
    const W = World, z = this.pos.z - this.A.z; if (W.shutter.visible && z > -PF.half - 4) { W.shutter.visible = false; Cam.shake = 0.7; Sound.crash(); Sound.pound(); Sound.roar(); for (let i = -2; i < 3; i++) { puff(this.pos.x + i * 2.4, 4, this.A.z - PF.half + 1, i % 2 ? 0x9aa3a6 : 0xffa020, 8, 11); } }
    if (this.distToPlayer() < 4.2) hurtPlayer(2, this.pos.x, this.pos.z); if (z > -14) this.coming = false;
  }
  contact() { if (!this.coming) super.contact(); }
}

/* ---------- machinery ---------- */
function popBelt(x0, x1, y, z, v, w, tex, alongZ) { // v: which way it runs, and how fast
  const L = x1 - x0, c = (x0 + x1) / 2, s = alongZ ? block(z, y - 1, c, w, 1, L, null) : block(c, y - 1, z, L, 1, w, null); s.belt = alongZ ? { x: 0, z: v } : { x: v, z: 0 }; s.fast = Math.abs(v) >= PF.fast; World.belts.push(s);
  const g = new THREE.PlaneGeometry(L, w - 1.6).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L / 4, u.getY(i) * Math.max(1, Math.round((w - 1.6) / 4)));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })); m.receiveShadow = true; m.rotation.y = (alongZ ? -Math.PI / 2 : 0) + (v < 0 ? Math.PI : 0); alongZ ? m.position.set(z, y + 0.03, c) : m.position.set(c, y + 0.03, z); World.group.add(m); if (alongZ) { for (const k of [-1, 1]) deco(boxGeo(0.8, 0.1, L, 2.6), TX.stripe, z + k * (w / 2 - 0.4), y, c); return s; }
  for (const k of [-1, 1]) { deco(boxGeo(L, 1.3, 0.8, 2.6), TX.stripe, c, y - 0.64, z + k * (w / 2 - 0.4)); for (let i = x0 + 2; i < x1; i += 4) paint(new THREE.CylinderGeometry(0.34, 0.34, 0.5, 8).rotateX(Math.PI / 2), 0x8a949c, i, y - 0.6, z + k * (w / 2 + 0.2)); }
  deco(boxGeo(L, 0.5, w - 1.4, 4), TX.plate, c, y - 1, z); for (let i = x0 + 4; i < x1 - 1; i += 11) { for (const k of [-1, 1]) deco(boxGeo(1, y - PF.slime, 1, 3), TX.plate, i, (y + PF.slime) / 2 - 1, z + k * (w / 2 - 0.9)); paint(boxGeo(0.4, 0.4, w - 2, 0), 0x3c444c, i, y - 3.5, z); }
  return s;
}
function popDeck(x0, x1, y, z0, z1) { // somewhere to stand. Falling in the slime puts him back on the last one
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, s = block(x, y - 1, z, w, 1, d, TX.tread, { tile: 3 }); s.deck = { x, y, z }; for (const k of [-1, 1]) { deco(boxGeo(w + 0.1, 0.5, 0.25, 2), TX.stripe, x, y - 0.3, z + k * (d / 2 + 0.06)); deco(boxGeo(0.25, 0.5, d + 0.1, 2), TX.stripe, x + k * (w / 2 + 0.06), y - 0.3, z); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) deco(boxGeo(1.2, y - PF.slime, 1.2, 3), TX.plate, x + a * (w / 2 - 1), (y + PF.slime) / 2 - 1, z + b * (d / 2 - 1)); return s;
}
function popPress(x, y, z, back, cyc, phase) { // back: the side he gets thrown out on
  const w = 9, up = 6, s = { x0: x - 2, x1: x + 2, z0: z - 4.4, z1: z + 4.4, y0: y + up, y1: y + up + 3, noCam: true }, m = new THREE.Group(); World.solids.push(s);
  part(boxGeo(4, 2.6, 8.8, 3), TX.plate, 0, 1.3, 0, m); part(boxGeo(4.1, 0.8, 8.9, 2.4), TX.stripe, 0, 0.45, 0, m); const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 9, 10), mat(TX.plain, 0xc8d0d8)); rod.position.y = 7; m.add(rod); bake(m); m.position.set(x, y + up, z); World.group.add(m);
  for (const k of [-1, 1]) { block(x, PF.slime, z + k * (w / 2 + 1.1), 2.2, y + 14 - PF.slime, 1.6, TX.plate, { tile: 3 }).noCam = true; deco(boxGeo(2.3, 3, 1.7, 2.4), TX.stripe, x, y + 2, z + k * (w / 2 + 1.1)); } deco(boxGeo(3.4, 2.8, w + 5, 3), TX.plate, x, y + 14.6, z); deco(boxGeo(3.5, 0.6, w + 5.1, 2.4), TX.stripe, x, y + 13.4, z);
  const lamp = new THREE.Mesh(SPH(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0x401008 })); lamp.position.set(x + back * 1.9, y + 12.3, z); World.group.add(lamp); World.presses.push({ x, y, z, back, cyc, t: phase * cyc, up, was: up, s, m, lamp });
}
function popPresses(dt, playing) {
  const P = Player; for (const c of World.presses) {
    c.t = (c.t + dt) % c.cyc; const hold = c.cyc - 1.75, t = c.t; let up;                                        // open, rattle, slam, sit, lift
    if (t < hold) up = c.up; else if (t < hold + 0.45) up = c.up + Math.sin(t * 90) * 0.12; else if (t < hold + 0.58) up = lerp(c.up, 0.05, (t - hold - 0.45) / 0.13); else if (t < hold + 1.05) up = 0.05; else up = lerp(0.05, c.up, smooth((t - hold - 1.05) / 0.7));
    const d = Math.hypot(P.pos.x - c.x, P.pos.z - c.z); c.lamp.material.color.set(t > hold - 0.25 ? 0xff3018 : 0x401008);
    if (up === 0.05 && c.was !== 0.05) { if (d < 34) { Sound.pound(); Sound.noise(0.35, 2400, 0.16); Cam.shake = Math.max(Cam.shake, d < 14 ? 0.2 : 0.07); for (const k of [-1, 1]) puff(c.x + k * 2.2, c.y + 0.4, c.z + rand(-3, 3), 0xdfe8ea, 4, 5); } }
    const falling = up < c.was - 0.01 || up === 0.05; c.was = up; c.s.y0 = c.y + up; c.s.y1 = c.y + up + 2.6; c.m.position.y = c.y + up;
    if (playing && falling && P.pos.y > c.y - 0.5 && P.pos.y < c.y + 3 && c.s.y0 < P.pos.y + 1.4 && Math.abs(P.pos.x - c.x) < 2.3 && Math.abs(P.pos.z - c.z) < 4.7) { P.pos.x = c.x + c.back * 2.6; if (hurtPlayer(2, c.x, c.z)) { P.vel.set(c.back * 8, 7, 0); HUD.toast('FLATTENED!', 1.4); } else { P.vel.x = 0; } }
  }
}
function popVat(x, y, z, r, h, solid = true) {
  for (const k of [0.125, 0.875]) paint(new THREE.CylinderGeometry(r, r, h * 0.25, 16), 0x5c666e, x, y + h * k, z); { const g = new THREE.CylinderGeometry(r * 0.94, r * 0.94, h * 0.5, 16, 1, true), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.round(r * 0.9), u.getY(i) * h * 0.5 / 12); vatGlow(g, 0x62c814, x, y + h / 2, z, vatMat); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047; paint(new THREE.CylinderGeometry(0.18, 0.18, h * 0.5, 5), 0x3c444c, x + Math.cos(a) * r, y + h / 2, z + Math.sin(a) * r); }
  for (const k of [0.25, 0.75]) { const g = new THREE.CylinderGeometry(r + 0.15, r + 0.15, 0.9, 16, 1, true); g.attributes.uv.array.forEach((v, i, a) => { if (i % 2 === 0) a[i] = v * Math.round(r * 2.4); }); deco(g, TX.stripe, x, y + h * k, z); }
  if (solid) World.solids.push({ x0: x - r * 0.8, x1: x + r * 0.8, z0: z - r * 0.8, z1: z + r * 0.8, y0: y, y1: y + h, noCam: true });
}
function popLamp(x, y, z, drop) { // a caged light, and the dust in its beam
  paint(boxGeo(2.4, 0.5, 2.4, 0), 0x2a3036, x, y + 0.3, z); paint(boxGeo(0.14, PF.top - y, 0.14, 0), 0x2a3036, x, (PF.top + y) / 2, z); vatGlow(new THREE.BoxGeometry(2, 0.15, 2), 0xffe8b8, x, y, z); shine(x, y - 0.5, z, 11, 0xffd890, 0.45, World.group);
  const c = new THREE.CylinderGeometry(1, 5.5, drop, 16, 4, true).translate(0, -drop / 2, 0), v = []; for (let i = 0; i < c.attributes.position.count; i++) { const k = (1 + c.attributes.position.getY(i) / drop) ** 1.3; v.push(k, k, k); } c.setAttribute('color', new THREE.Float32BufferAttribute(v, 3));
  const m = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffe0a0, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.set(x, y, z); World.group.add(m);
}
function popGear(x, y, z, r, v, ry) {
  const g = nest(x, y, z, ry), b = new THREE.Group(); g.add(b); bit(CYL(r, r, 1.2, 20), 0x8a5a34, 0, 0, 0, b, Math.PI / 2); bit(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 1.8, 12), 0xf2b90c, 0, 0, 0, b, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; bit(BOX(r * 0.24, r * 0.3, 1.2), 0x8a5a34, Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0, b, 0, 0, a + 1.57); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; bit(CYL(r * 0.15, r * 0.15, 1.3, 9), 0x2a3036, Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64, 0, b, Math.PI / 2); } melt(b); World.movers.push({ update: q => { b.rotation.z = q * v; } });
}

/* ---------- the building ---------- */
function buildFactory() {
  seed = 8080; World = newWorld(); const W = World, M = TX, T = PF.top, S = PF.slime, A = PF.hall, H = PF.half, hx0 = A.x - H, hx1 = A.x + H; Player.steep = 0;
  Object.assign(W, { level: 9, mood: 'factory', cell: 70, spawnYaw: Math.PI / 2, capFloor: S, kill: p => p.y < -40, belts: [], presses: [], wrecks: [], riders: [], shift: [], greenTip: -9, slimed: 0 }); W.spawn.set(-7.5, 7, 26);
  const go = beltTex('#58b8ff'), slow = beltTex('#e8b818'), hot = beltTex('#ff4a2c'); W.movers.push({ update: t => { go.offset.x = -t * 6 / 4 % 1; slow.offset.x = -t % 1; hot.offset.x = -t * PF.fast / 4 % 1; TX.fizz.offset.y = -t * 0.16 % 1; } });
  const pipe = (c, r, l, x, y, z, ax) => { const g = new THREE.CylinderGeometry(r, r, l, 9); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); paint(g, c, x, y, z); }, bx = (t, x, y, z, w, h, d, tile = 4) => deco(boxGeo(w, h, d, tile), t, x, y + h / 2, z);

  /* shell: the belt room, then the packing floor, one roof over both */
  const X0 = PF.x0, X1 = hx0 - 2, Z = PF.z, mx = (X0 + X1) / 2, L = X1 - X0; block(X0 - 1, -12, 0, 2, T + 12, Z * 2, M.plate, { tile: 7 }); for (const k of [-1, 1]) block(mx, -12, k * (Z + 1), L + 4, T + 12, 2, M.plate, { tile: 7 }); block(hx0 - 1, -12, 0, 2, 27, H * 2 + 2, M.plate, { tile: 7 }); bx(M.stripe, hx0 - 1, 14.4, 0, 2.3, 1, H * 2, 3);
  W.solids.push({ x0: X0 - 2, x1: hx1 + 2, z0: -H - 20, z1: H + 2, y0: T, y1: T + 3 }); bx(M.tin, (X0 + hx1) / 2, T, 0, hx1 - X0, 0.5, H * 2, 6); for (const k of [-1, 1]) bx(M.plate, hx0 - 1, 15, k * (Z + 1), 3, T - 15, 4, 5);
  for (const k of [-1, 1]) { bx(M.stripe, mx, 11, k * (Z - 0.1), L, 1.3, 0.3, 3); for (let x = X0 + 6; x < X1; x += 16) bx(M.plate, x, -10, k * (Z - 0.9), 1.8, T + 10, 1.8, 3); for (const [y, c] of [[15, 0x3a8a28], [17.5, 0xa85a28], [20, 0x8a949c]]) pipe(c, 0.55, L, mx, y, k * (Z - 1.5), 'x'); }
  for (let x = X0 + 10; x < hx1; x += 18) { bx(M.plate, x, T - 1.6, 0, 1, 1.2, Z * 2, 4); bx(M.plate, x, T - 4.6, 0, 0.8, 0.5, Z * 2, 4); for (let z = -36; z <= 36; z += 9) paint(boxGeo(0.4, 3, 0.4, 0), 0x343c44, x, T - 3, z); }
  const ooze = TX.water.clone(); ooze.needsUpdate = true; { const g = new THREE.PlaneGeometry(L, Z * 2).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L / 11, u.getY(i) * Z / 5.5); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: ooze, color: 0x7cf030, emissive: 0x2c7c08 })); m.position.set(mx, S, 0); W.group.add(m); W.movers.push({ update: t => { ooze.offset.set(t * 0.03, Math.sin(t * 0.4) * 0.06); } }); }
  for (const [x, z] of [[20, 13], [60, 12], [50, -13], [95, -12], [66, 36], [30, -37]]) glowPool(x, S + 0.2, z, 30, 30, 0x9cff30, 0.35);

  /* lane one: a belt that helps, and one that does not */
  const w = 9, z1 = 26, z2 = 0, z3 = -26, h = w / 2; popDeck(-8, 8, 0, z1 - h, z1 + h); popBelt(8, 38, 0, z1, 6, w, go); popDeck(38, 44, 0, z1 - h, z1 + h); popBelt(44, 78, 0, z1, -4, w, slow); popDeck(78, 92, 0, z1 - h, z1 + h);
  for (const [x, p] of [[52, 0], [61, 0.35], [70, 0.7]]) popPress(x, 0, z1, -1, 3.9, p); ramp(86, 0, 13, 8, 4, 17, '-z', M.tread); for (const k of [-1, 1]) bx(M.stripe, 86 + k * 4.1, -0.9, 13, 0.3, 0.9, 17, 2); bx(M.plate, 86, S, 13, 3, 8, 3, 3);
  /* lane two: too fast for feet */
  popDeck(78, 92, 4, z2 - h, z2 + h); popBelt(54, 78, 4, z2, PF.fast, w, hot); popDeck(46, 54, 4, z2 - h, z2 + h); popBelt(22, 46, 4, z2, PF.fast, w, hot); popDeck(8, 22, 4, z2 - h, z2 + h); popPress(34, 4, z2, 1, 3.4, 0.2); ramp(15, 4, -13, 8, 4, 17, '-z', M.tread); for (const k of [-1, 1]) bx(M.stripe, 15 + k * 4.1, 3.1, -13, 0.3, 0.9, 17, 2); bx(M.plate, 15, S, -13, 3, 12, 3, 3);
  /* lane three: the long one */
  popDeck(8, 22, 8, z3 - h, z3 + h); popBelt(22, 46, 8, z3, -PF.fast, w, hot); popDeck(46, 52, 8, z3 - h, z3 + h); popBelt(52, 76, 8, z3, -PF.fast, w, hot); popDeck(76, 82, 8, z3 - h, z3 + h); popBelt(82, 106, 8, z3, -PF.fast, w, hot); popDeck(106, 122, 8, z3 - 7, z3 + 7);
  for (const [x, p] of [[34, 0.1], [64, 0.5], [94, 0.8]]) popPress(x, 8, z3, -1, 3.4, p);
  for (const [x, y, z] of [[80.5, 4, 0], [50, 4, 0], [19.5, 8, z3], [49, 8, z3], [79, 8, z3]]) { itemCan(x, z, y, 'rabid').refill = true; glowPool(x, y + 0.12, z, 7, 7, 0x6cff18, 0.5); }
  for (const [x, z] of [[20, 24.5], [30, 27.5]]) W.enemies.push(new HatRat(x, z, 0)); W.enemies.push(new HatRat(85, 24, 0), new HatRat(12, -2, 4, true), new HatRat(111, z3 + 3, 8));
  capLine(12, z1, 34, z1, 8, 0.8); capLine(47, z1, 75, z1, 9, 0.8); capLine(86, 20, 86, 6, 5, 1.2, 4.6); capLine(75, 0, 57, 0, 5, 4.8); capLine(43, 0, 25, 0, 5, 4.8); capLine(15, -6, 15, -20, 5, 5.2, 8.6); for (const x of [25, 55, 85]) capLine(x, z3, x + 18, z3, 5, 8.8); addCan(-5, z1 - 3.4, 0); addCan(90, z1 + 3.4, 0); addCan(109, z3 - 5.5, 8);

  /* what fills the room */
  for (const x of [-2, 16, 34, 52, 68]) popVat(x, S - 2, 13, 3.4, 22); popVat(104, S - 2, 12, 4.6, 26); popVat(118, S - 2, 24, 4.6, 26); for (const x of [-4, 32, 50, 68, 86, 102]) popVat(x, S - 2, -13, 3.4, 26);
  for (const [x, y, z, n] of [[14, 14, z1, 15], [41, 14, z1, 15], [84, 16, 14, 16], [66, 18, 0, 15], [28, 18, 0, 15], [14, 21, -14, 16], [49, 22, z3, 15], [79, 22, z3, 15], [114, 23, z3, 16]]) popLamp(x, y, z, n);
  popGear(60, 12, Z - 1.8, 5, 0.5, 0); popGear(68.6, 7.2, Z - 1.8, 3.8, -0.66, 0); popGear(X0 + 1, 17, 0, 5.5, 0.4, Math.PI / 2); popGear(X0 + 1, 10.2, 8.2, 4, -0.55, Math.PI / 2); popGear(66, 20, -Z + 1.8, 5, -0.5, 0);
  neonBoard(['RABID POP!'], 30, 8.5, '#101416', '#c8ff50', mx + 4, 25, -Z + 0.6, W.group); deco(boxGeo(31.4, 9.9, 0.4, 3), M.stripe, mx + 4, 25, -Z + 0.3); shine(mx + 4, 25, -Z + 2, 40, 0x7cff20, 0.3, W.group);
  for (const [x, y, z, a, b, r] of [[-4, 5.6, z1 - 7, 'KEEP MOVING', 'or be recycled', 0], [93.4, 8, 0, 'TOO FAST?', 'try the product', -Math.PI / 2], [6.6, 12.6, z3, 'SPRINT', 'or be a stain', Math.PI / 2]]) { sign(x, y, z, [a, b], 6, r); }
  deco(boxGeo(6.5, 3.5, 0.2, 3), M.stripe, -4, 5.6, z1 - 7.15); paint(boxGeo(0.3, 4.2, 0.3, 0), 0x3c444c, -4, 2, z1 - 7.3); deco(boxGeo(0.2, 3.5, 6.5, 3), M.stripe, 93.55, 8, 0); paint(boxGeo(0.3, 8, 0.3, 0), 0x3c444c, 93.7, 4, 0); deco(boxGeo(0.2, 3.5, 6.5, 3), M.stripe, 6.45, 12.6, z3); paint(boxGeo(0.3, 8, 0.3, 0), 0x3c444c, 6.3, 8.6, z3);
  // the slot he fell in by
  bx(M.stripe, X0 + 0.3, 5.2, z1, 0.8, 6.4, 5.4, 2.4); vatGlow(new THREE.BoxGeometry(0.3, 5, 4), 0xd8ff70, X0 + 0.75, 8.4, z1); shine(X0 + 1.6, 8.4, z1, 12, 0x8cff20, 0.55, W.group);
  // cans going the other way, overhead, forever
  const n = 22, body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.95, 0.95, 2.6, 14), new THREE.MeshLambertMaterial({ map: M.rabid, emissiveMap: M.rabid, emissive: 0x404040 }), n), lids = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.76, 0.95, 2.95, 14), mat(M.plain, 0xc8ccd4), n), O = new THREE.Object3D(); body.frustumCulled = lids.frustumCulled = false; W.group.add(body, lids);
  for (const k of [33.5, -36]) { deco(boxGeo(L, 0.5, 3, 4), M.plate, mx, 8.2, k); for (const q of [-1, 1]) deco(boxGeo(L, 0.9, 0.4, 2), M.stripe, mx, 8.3, k + q * 1.6); for (let x = X0 + 6; x < X1; x += 16) deco(boxGeo(0.7, 18, 0.7, 3), M.plate, x, -1, k); }
  W.movers.push({ update: t => { for (let i = 0; i < n; i++) { const f = i % 2, u = ((i * L / n + t * 4) % L), x = f ? X0 + u : X1 - u; O.position.set(x, 9.85, f ? 33.5 : -36); O.rotation.y = i * 1.3; O.updateMatrix(); body.setMatrixAt(i, O.matrix); lids.setMatrixAt(i, O.matrix); } body.instanceMatrix.needsUpdate = lids.instanceMatrix.needsUpdate = true; } });

  /* the magnet */
  const [px, py, pz] = PF.pad; { const g = new THREE.RingGeometry(2.4, 3.2, 28, 1).rotateX(-Math.PI / 2); hoopUV(g, 7); const m = new THREE.Mesh(g, mat(M.stripe)); m.position.set(px, py + 0.05, pz); W.group.add(m); glowPool(px, py + 0.1, pz, 8, 8, 0xff5030, 0.5); }
  const mag = W.mag = new THREE.Group(); bit(CYL(1.6, 1.6, 0.8, 18), 0xc02a1c, 0, 0, 0, mag); bit(CYL(1.7, 1.7, 0.3, 18), 0xc4ccd6, 0, -0.45, 0, mag); part(CYL(0.7, 0.9, 0.6, 10), M.tin, 0, 0.7, 0, mag); for (const k of [-1, 1]) part(BOX(0.14, 24, 0.14), M.tire, k * 0.35, 12.5, 0, mag); melt(mag); mag.position.set(px, py + 8, pz); W.group.add(mag); W.lift = { on: false, t: 0 };
  { const dx = PF.drop[0] - px, dz = PF.drop[2] - pz, l = Math.hypot(dx, dz), g = boxGeo(1.4, 1.2, l + 12, 0); g.rotateY(Math.atan2(dx, dz)); paint(g, 0xe8a020, px + dx / 2, T - 5.4, pz + dz / 2); } W.ride = () => W.lift.on;

  /* the packing floor */
  block(A.x, -3, A.z, H * 2, 3, H * 2, M.tread, { tile: 3 }); block(hx1 + 1, -3, 0, 2, T + 3, H * 2 + 4, M.plate, { tile: 7 }); block(A.x, -3, H + 1, H * 2, T + 3, 2, M.plate, { tile: 7 });
  for (const k of [-1, 1]) block(A.x + k * (H + 8) / 2, -3, -H - 1, H - 8, T + 3, 2, M.plate, { tile: 7 }); block(A.x, 11, -H - 1, 16, T - 11, 2, M.plate, { tile: 7 }); W.solids.push({ x0: A.x - 9, x1: A.x + 9, z0: -H - 2, z1: -H, y0: 0, y1: 12 });
  for (const k of [-1, 1]) { bx(M.stripe, A.x + k * 8.4, 0, -H + 0.2, 1.4, 11.4, 1, 2.4); bx(M.plate, A.x + k * 8.6, 0, -H - 12, 1, 12, 20, 4); } bx(M.stripe, A.x, 11, -H + 0.2, 18, 1.4, 1, 2.4); paint(boxGeo(17, 0.2, 20, 0), 0x14171a, A.x, 0, -H - 11.5); paint(boxGeo(17, 12, 0.4, 0), 0x0a0c0e, A.x, 6, -H - 21); paint(boxGeo(17, 0.4, 20, 0), 0x0a0c0e, A.x, 11.6, -H - 12);
  { const m = W.shutter = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 11), mat(M.tin)); const u = m.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getY(i) * 5, u.getX(i) * 6); m.position.set(A.x, 5.5, -H - 0.6); W.group.add(m); }
  for (const [r, k] of [[9, 1], [32, 1.4]]) { const g = new THREE.RingGeometry(r, r + k, 56, 1).rotateX(-Math.PI / 2); hoopUV(g, Math.round(r * 6.283 / 3)); const m = new THREE.Mesh(g, mat(M.stripe)); m.position.set(A.x, 0.05, A.z); W.group.add(m); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = A.x + a * 17, z = A.z + b * 16; W.wrecks.push(block(x, 0, z, 5, 4.6, 5, M.plate, { tile: 3 })); for (const [y, q] of [[0, 2.2], [3.5, 1.15]]) bx(M.stripe, x, y, z, 5.2, q, 5.2, 2.6); pipe(0xc8d0d8, 0.9, T - 4, x, 4 + (T - 4) / 2, z); W.solids.push({ x0: x - 0.9, x1: x + 0.9, z0: z - 0.9, z1: z + 0.9, y0: 4, y1: T, noCam: true });
    popVat(A.x + a * 34, 0, A.z + b * 34, 7.4, 19); }
  for (const k of [-1, 1]) { const x = A.x + k * 36.5; popBelt(-25, 25, 0.12, x, k * 4, 6.4, slow, true); for (const b of [-1, 1]) { bx(M.plate, x, 0, b * 25.6, 8, 7, 3, 3); bx(M.stripe, x, 5.6, b * 25.6, 8.2, 1.4, 3.2, 2.4); paint(boxGeo(5.6, 4, 0.1, 0), 0x0a0c0e, x, 2, b * 24.06); W.solids.push({ x0: x - 4, x1: x + 4, z0: b * 25.6 - 1.5, z1: b * 25.6 + 1.5, y0: 0, y1: 7 }); } for (let i = 0; i < 2; i++) { const it = itemCan(x, i * 24 - 12, 0.12, 'rabid'); it.refill = true; W.riders.push({ c: it.can, v: k * 4 }); } }
  neonBoard(['RABID POP!'], 34, 9, '#101416', '#c8ff50', A.x, 21, -H + 0.7, W.group); deco(boxGeo(35.4, 10.4, 0.4, 3), M.stripe, A.x, 21, -H + 0.3); shine(A.x, 21, -H + 2.5, 44, 0x7cff20, 0.3, W.group); popGear(A.x - 28, 21, H - 1, 6, 0.4, 0); popGear(A.x - 17.8, 17, H - 1, 4, -0.6, 0); popGear(A.x + 24, 21, H - 1, 7, -0.35, 0);
  for (const [x, z] of [[-17, 0], [17, 0], [0, -20], [0, 22]]) popLamp(A.x + x, 23, A.z + z, 23); for (const k of [-1, 1]) { pipe(0x3a8a28, 0.6, H * 2, hx1 - 0.9, 14 + k, 0, 'z'); bx(M.stripe, A.x + k * (H - 0.15), 10, 0, 0.3, 1.3, H * 2, 3); }
  W.chutes = [[-12, -24], [12, -24], [-26, -6], [26, -6], [-10, 26], [10, 26]].map(([x, z]) => [A.x + x, A.z + z]); for (const [x, z] of W.chutes) { bx(M.plate, x, 17, z, 3.4, 5, 3.4, 3); bx(M.stripe, x, 16.4, z, 3.6, 1, 3.6, 2); pipe(0x8a949c, 1.3, T - 22, x, (T + 22) / 2, z); }
  capRing(A.x, A.z, 12, 10, 0.8); capRing(A.x, A.z, 28, 12, 0.8); for (const x of [-22, 22]) addCan(A.x + x, A.z + 27, 0);
  const red = [-1, 1].map(k => { const m = shine(A.x + k * 10.5, 12.6, -H + 1.6, 9, 0xff3818, 0, W.group); vatGlow(new THREE.SphereGeometry(0.6, 8, 6), 0xff4020, A.x + k * 10.5, 12.6, -H + 0.9); return m; }); W.siren = 0; W.movers.push({ update: t => { for (const [i, m] of red.entries()) m.material.opacity = W.siren > 0 ? 0.5 + Math.sin(t * 9 + i * 3.14) * 0.5 : 0; } });
  W.plow = new PlowKing(A); W.plow.model.visible = false; W.fightAt = { st: 'wait', n: 0, t: 0, left: [] }; flushStatics(); W.arrive = () => { const P = Player; P.set('air'); P.jumpType = 'triple'; P.vel.set(4.5, 5, 0); P.softLand = true; puff(X0 + 1.5, 8, z1, 0x9cff20, 16, 6); };
}
function hoopUV(g, n) { const u = g.attributes.uv, N = u.count / 2; for (let i = 0; i < u.count; i++) u.setXY(i, (i % N) / (N - 1) * n, i < N ? 0 : 1); }

/* ---------- every step ---------- */
function stepFactory(dt, playing) {
  const W = World, P = Player; popPresses(dt, playing); W.siren -= dt;
  for (const q of W.riders) { const c = q.c; c.z += q.v * dt; if (Math.abs(c.z) > 24.4) c.z = -Math.sign(q.v) * 24.3; c.g.position.z = c.z; c.solid.z0 = c.z - 0.5; c.solid.z1 = c.z + 0.5; }
  if (playing) {
    for (const b of W.belts) { // a jump does not get him off the belt: it goes on moving underneath
      if (P.pos.x < b.x0 || P.pos.x > b.x1 || P.pos.z < b.z0 - 0.3 || P.pos.z > b.z1 + 0.3 || P.pos.y < b.y1 - 0.6 || P.pos.y > b.y1 + 9 || W.lift.on) continue;
      if (P.state !== 'ground' && P.state !== 'slide') { P.pos.x += b.belt.x * dt; P.pos.z += b.belt.z * dt; }
      if (b.fast && !(P.rabid > 0) && P.vel.x * Math.sign(b.belt.x) < -CFG.run) P.vel.x = -Math.sign(b.belt.x) * CFG.run;      // no long-jumping up the fast ones: that is what the drink is for
      break;
    }
    if (P.state === 'ground' && P.ground && P.ground.deck) W.safe = P.ground.deck;
    if (P.pos.y < PF.slime - 0.4 && P.pos.x < PF.hall.x - PF.half) slimeDip();
  }
  magnetLift(dt, playing); if (playing) shifts(dt);
}
function slimeDip() {
  const W = World, P = Player, s = W.safe || { x: 0, y: 0, z: 26 }; puff(P.pos.x, PF.slime + 0.5, P.pos.z, 0x9cff20, 22, 8); Sound.splash(); Sound.squish(); P.health = Math.max(0, P.health - 1); HUD.hurt(); if (P.health <= 0) { Game.die(true); return; }
  const r = P.rabid; P.reset(new V3(s.x, s.y + 0.02, s.z), P.yaw); P.rabid = r; P.set('getup'); P.invuln = 2.5; puff(s.x, s.y + 0.6, s.z, 0x9cff20, 16, 5); HUD.toast('Blorp. The slime spits you back out.', 1.8); updateCamera(0.016, true);
}
function magnetLift(dt, playing) { // stand on the ring and it grabs him by the buckle
  const W = World, L = W.lift, P = Player, [px, py, pz] = PF.pad, [dx, , dz] = PF.drop, m = W.mag.position, hang = 3.1, high = 21; if (!playing) return;
  if (!L.on) { if (L.t > 0) { L.t = Math.max(0, L.t - dt * 0.4); const k = smooth(L.t); m.set(lerp(px, dx, k), lerp(py + 8, high, Math.min(1, k * 4)), lerp(pz, dz, k)); return; } if (P.state === 'ground' && !(P.chugT > 0) && P.pos.y > py - 1 && Math.hypot(P.pos.x - px, P.pos.z - pz) < 2.5) { L.on = true; L.at = 0; L.from = P.pos.clone(); P.whipT = 0; Sound.tone(90, 420, 0.5, 'sawtooth', 0.16); } return; }
  const a = L.at += dt; P.vel.set(0, 0, 0); P.ground = null; P.invuln = 0; if (P.state !== 'hang') P.set('hang'); P.ledge = null; let k = 0, y;
  if (a < 0.45) { const q = smooth(a / 0.45); P.pos.set(lerp(L.from.x, px, q), lerp(L.from.y, py + 8 - hang, q * q), lerp(L.from.z, pz, q)); if (a + dt >= 0.45) { Sound.stomp(); Sound.plink(); Cam.shake = 0.3; HUD.toast('CLANK! Going up.', 2); } return; }
  const run = (a - 0.7) / 4.2; k = smooth(clamp(run, 0, 1)); y = lerp(py + 8, high, smooth(clamp((a - 0.45) / 1.3, 0, 1))); if (run > 0.85) y = lerp(high, 15, smooth((run - 0.85) / 0.15)); m.set(lerp(px, dx, k), y, lerp(pz, dz, k));
  P.pos.set(m.x, m.y - hang, m.z); P.yaw = turnToward(P.yaw, run > 0.6 ? Math.PI : Math.atan2(dx - px, dz - pz), 3 * dt); if (Cam.idle > 0.4) { Cam.yaw += angDiff(P.yaw, Cam.yaw) * Math.min(1, 2 * dt); Cam.pitch += ((run > 0.55 ? 0.3 : 0.06) - Cam.pitch) * Math.min(1, 3 * dt); }
  if (run >= 1.04) { L.on = false; L.t = 1; P.set('air'); P.jumpType = 'fall'; P.airT = 0; P.peak = P.pos.y; P.softLand = true; P.vel.y = -2; Sound.tone(420, 90, 0.4, 'sawtooth', 0.14); }
}
function shifts(dt) {
  const W = World, F = W.fightAt, P = Player, inside = P.pos.x > PF.hall.x - PF.half; F.t += dt; if (F.st === 'done') { if (W.plow.coming) W.plow.drive(dt); return; }
  if (F.st === 'wait') { if (inside && P.state === 'ground' && P.pos.y < 2) { F.st = 'call'; F.t = 0; } return; }
  if (F.st === 'call') { if (F.t < 1.3 || F.called === F.n) { if (F.t < 2.2) return; } else { F.called = F.n; W.siren = 3; Sound.horn ? Sound.horn() : 0; for (let i = 0; i < 3; i++) { Sound.tone(520, 760, 0.3, 'square', 0.1, i * 0.4); Sound.tone(390, 570, 0.3, 'square', 0.07, i * 0.4); }
      if (F.n < 3) HUD.toast(['SHIFT 1 OF 3! Clock in.', 'SHIFT 2 OF 3! Green ones need a can.', 'LAST SHIFT! Chug and charge.'][F.n], 2.6); return; }
    F.t = 0; if (F.n === 3) { F.st = 'done'; W.boss = W.plow; W.enemies.push(W.plow); W.plow.model.visible = true; Sound.horn ? Sound.horn() : 0; return; }
    const [a, b] = PF.waves[F.n]; F.left = [...Array(Math.max(a, b)).keys()].flatMap(i => [i < a ? [false] : [], i < b ? [true] : []].flat()); F.st = 'wave'; return; }
  if (F.left.length && F.t > 0.3) { F.t = 0; const green = F.left.shift(), far = [...W.chutes].sort((p, q) => Math.hypot(q[0] - P.pos.x, q[1] - P.pos.z) - Math.hypot(p[0] - P.pos.x, p[1] - P.pos.z)), [x, z] = far[F.left.length % 4], e = new HatRat(x, z, 0, green, true); e.pos.y = 16; e.vy = 0; e.fall = 1; e.yaw = Math.atan2(P.pos.x - x, P.pos.z - z); W.shift.push(e); W.enemies.push(e); Sound.hiss(); }
  if (!F.left.length && W.shift.every(e => e.dead)) { W.shift = []; F.n++; F.st = 'call'; F.t = 0; }
}

/* ---------- the way in: a pop machine on its side by the kerb. Chained and dead until Mama is beaten ---------- */
const VEND = { x: -37, z: -37, slot: 3.8 };
function popMachine() {
  const W = World, open = !!stars[PF.key], { x, z } = VEND, yaw = Math.atan2(-x, -z), G = nest(x, 0.16, z, yaw), m = new THREE.Group(), LT = (hex, w, h, d, a, b, c) => bit(BOX(w, h, d), hex, a, b, c, m), paints = (w, h, draw) => canvasTex(w, h, draw, false), face = (tex, w, h, lamb, p, a, b, c) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new (lamb ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial)({ map: tex })); q.position.set(a, b, c); q.userData.live = true; p.add(q); return q; };
  m.rotation.z = Math.PI / 2; m.position.y = 3.1; G.add(m); LT(open ? 0x3f9a1c : 0x3a6a2a, 6.4, 11.4, 5, 0, 0, 0); for (const k of [-1, 1]) { LT(0x1c1c22, 6.7, 0.5, 5.3, 0, k * 5.6, 0); LT(0x1c1c22, 0.3, 11.2, 0.3, k * 3.15, 0, 2.45); }
  face(paints(256, 256, g => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 180); r.addColorStop(0, open ? '#d8ff40' : '#5a7a30'); r.addColorStop(1, open ? '#3fae10' : '#22381a'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 220, i * 0.5236, i * 0.5236 + 0.26); g.fill(); } g.translate(128, 128); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.lineWidth = 14; g.lineJoin = 'round'; g.strokeStyle = '#14141a'; g.font = '900 78px Arial'; for (const [t, y, c, n] of [['RABID', -8, open ? '#ffffff' : '#b8c0a8', 230], ['POP!', 68, open ? '#ffe030' : '#a89a50', 200]]) { g.strokeText(t, 0, y, n); g.fillStyle = c; g.fillText(t, 0, y, n); } }), 5.5, 6.6, !open, m, 0, 1.9, 2.53);
  LT(0x15151a, 5.2, 2.9, 0.3, 0, -3.7, 2.45); LT(0x9aa2aa, 1, 1.5, 0.3, 2.5, -1.9, 2.55); LT(0x101014, 0.14, 0.7, 0.1, 2.5, -1.7, 2.72); LT(0xf2b90c, 5.9, 0.22, 0.2, 0, -2.05, 2.6); const hole = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.1), new THREE.MeshBasicMaterial({ color: open ? 0xb8ff30 : 0x050506, fog: false })); hole.position.set(0, -3.8, 2.64); hole.userData.live = true; m.add(hole); melt(m);
  if (open) { const core = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshBasicMaterial({ color: 0xf6ffd0, fog: false })), q = shine(0, -3.8, 3.6, 13, 0x8cff20, 0.9, m); core.position.set(0, -3.8, 2.66); m.add(core); W.movers.push({ update: t => { const k = Math.sin(t * 31) * Math.sin(t * 2.3) > 0.82 ? 0.25 : 1; q.material.opacity = (0.72 + Math.sin(t * 3) * 0.18) * k; core.visible = k === 1; } }); glowPool(x + Math.sin(yaw) * 6.5 + Math.cos(yaw) * 3.8, 0.25, z + Math.cos(yaw) * 6.5 - Math.sin(yaw) * 3.8, 15, 15, 0x8cff20, 0.6); }
  else { const C = new THREE.Group(), link = new THREE.TorusGeometry(0.34, 0.1, 4, 7); G.add(C); let n = 0; for (const [X, sl] of [[-2.4, 0.25], [2.6, -0.2]]) { const P = [[0, -0.1, 2.75], [0, 6.4, 2.75], [0, 6.4, -2.8], [0, -0.1, -2.8]].map(p => new V3(...p)); for (let e = 0; e < 3; e++) { const k = Math.round(P[e].distanceTo(P[e + 1]) / 0.56); for (let i = 0; i < k; i++) { const u = P[e].clone().lerp(P[e + 1], i / k); bit(link.clone(), 0xb8c0ca, X + (u.y - 3) * sl, u.y, u.z, C, e === 1 ? 1.57 : 0, n++ % 2 ? 0 : 1.57).scale.set(0.75, 1.15, 1); } } } link.dispose();
    const d = nest(-2.4, 2.6, 3.1, 0, C); bit(BOX(1.5, 1.3, 0.5), 0xf0b428, 0, 0, 0, d); bit(new THREE.TorusGeometry(0.5, 0.13, 6, 12, Math.PI), 0xb8c0ca, 0, 0.6, 0, d); bit(BOX(0.2, 0.5, 0.1), 0x181008, 0, 0, 0.28, d); melt(C); W.vendChain = C;
    face(paints(200, 128, g => { g.fillStyle = '#efe6c8'; g.fillRect(0, 0, 200, 128); g.textAlign = 'center'; g.fillStyle = '#a82018'; g.font = '900 44px Arial'; g.fillText('OUT OF', 100, 50, 190); g.font = '900 48px Arial'; g.fillText('ORDER', 100, 100, 190); }), 2.9, 1.85, true, G, 0.5, 3.7, 2.9).rotation.z = 0.12; }
  W.solids.push(turnSolid({ rot: true, hw: 5.8, l0: -2.7, l1: 2.7, y0: 0, y1: 6.35 }, x, z, yaw)); const s = Math.sin(yaw), c = Math.cos(yaw); W.gates.push({ level: 9, enter: 'vend', x: x + c * VEND.slot + s * 2.8, y: 0.16, z: z - s * VEND.slot + c * 2.8, n: [s, c], need: 0, open });
}
function slotFlip(d) { // true once he is inside
  const P = Player, W = World, dist = Math.hypot(P.pos.x - d.x, P.pos.z - d.z), hit = P.whipT > 0.3 && P.whipT <= 0.42 && ['ground', 'air'].includes(P.state);
  if (d.go) return P.state !== 'eject' || P.stateT > 0.56;
  if (d.rock > 0) { d.rock -= 0.05; if (W.vendChain) W.vendChain.position.x = Math.sin(d.rock * 30) * 0.06 * Math.max(0, d.rock); }
  const body = Math.hypot(P.pos.x - VEND.x, P.pos.z - VEND.z) < 8.2; if (!d.open) { if (body && hit && !(d.rock > 0)) { d.rock = 1.6; Sound.plink(); Sound.noise(0.25, 3000, 0.35); HUD.toast('Out of order, and chained shut. Something under the old rental has the key.', 3.4); } return false; }
  const dive = ['dive', 'air', 'rollout', 'slide'].includes(P.state) && dist < 1.25 && P.pos.y < 4.5; if (!(hit && dist < 4.2 && P.pos.y < 3) && !dive) { if (hit && body && !(d.rock > 0)) { d.rock = 1.6; Sound.pound(); HUD.toast('Hit it by the glowing slot!', 2); } return false; }
  if (P.sk) unmount(); W.board = null; const T = 0.56; d.go = true; Sound.pound(); Sound.triple(); Cam.shake = 0.3; puff(d.x, 3, d.z, 0x9cff20, 18, 7); P.set('eject'); P.whipT = 0; P.jumpType = ''; P.yaw = Math.atan2(-d.n[0], -d.n[1]); P.vel.set((d.x - d.n[0] * 1.2 - P.pos.x) / T, (1.9 - P.pos.y) / T + 16 * T, (d.z - d.n[1] * 1.2 - P.pos.z) / T); return false;
}
