/* =====================================================================
   THE POSSESSED: what walks the street at night, and the halls of the pound. Whatever it was before, its eyes are gold now.
   ===================================================================== */

/* ---------- one skin for all of them: a colour past full strength shines by itself, so eyes need no mesh of their own ---------- */
const beastMat = (o = {}) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb * step(max(vColor.r, max(vColor.g, vColor.b)), 1.01);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += max(vColor.rgb - 1.0, 0.0);'); }; m.userData.keep = true; return m; };
const BEAST = beastMat(), GOLDEYE = [2.0, 1.74, 1.16], REDBUD = [1.95, 1.12, 1.06];
function bone(geo, col, x, y, z, p, rx = 0, ry = 0, rz = 0) { // a piece of an animal. col is a colour, or three numbers over 1 for what shines
  const m = bit(geo, Array.isArray(col) ? 0 : col, x, y, z, p, rx, ry, rz); m.material = BEAST;
  if (Array.isArray(col)) { const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(col, i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); } return m;
}
const swapModel = (e, root) => { if (e.model) { World.group.remove(e.model); e.model.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } World.group.add(root); e.model = root; };
// seen from a long way off each one is a single mesh, eyes and all (see farEnemies)
function farBeast(e) {
  const W = World, key = 'beast' + e.constructor.name, M = e.model; W.farGeo = W.farGeo || new Map();
  if (!W.farGeo.has(key)) { M.updateWorldMatrix(true, true); const inv = M.matrixWorld.clone().invert(), l = []; M.traverse(o => { if (o.isMesh) l.push(o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); }); W.farGeo.set(key, THREE.mergeGeometries(l)); l.forEach(g => g.dispose()); }
  const f = e.far = new THREE.Mesh(W.farGeo.get(key), BEAST); f.visible = false; M.add(f);
}
// nobody walks off the map, or into the reservoir
const beastBound = (x, z) => !World.level && (resE(x, z) < 1.15 || Math.abs(x) > 164 || z > 150 || z < -138);
const inFront = (e, p, half) => Math.abs(angDiff(Math.atan2(p.x - e.pos.x, p.z - e.pos.z), e.yaw)) < half;
// told to go: away from him as fast as it can, and gone
function calmStep(e, dt) {
  if (!e.calm) return false; e.calm += dt; const a = Math.atan2(e.pos.x - Player.pos.x, e.pos.z - Player.pos.z); e.yaw = turnToward(e.yaw, a, 9 * dt); e.pos.x += Math.sin(e.yaw) * 13 * dt; e.pos.z += Math.cos(e.yaw) * 13 * dt;
  if (e.flies) e.pos.y += 7 * dt; else { const g = groundAt(e.pos.x, e.pos.y + 1, e.pos.z, 0.2).h; if (g > -Infinity) e.pos.y = g; if (e.trot) e.trot(13, dt); } if (e.wings) e.flap(16, 0.8);
  e.model.position.copy(e.pos); e.model.rotation.y = e.yaw; e.model.scale.setScalar(e.size * clamp((2.3 - e.calm) / 0.5, 0.01, 1)); if (e.calm > 2.3) { e.dead = true; e.dieT = 0; e.model.visible = false; } return true;
}

/* ---------- rats, in little packs ---------- */
function goldRatParts() {
  const root = new THREE.Group(), body = pivot(0, 0.42, 0, root), F = 0x4c4450, D = 0x35303a, S = 0xa06a70;
  bone(loft([[-0.5, 0.09, 0.09, 0.02], [-0.36, 0.225, 0.22, 0.01], [-0.1, 0.255, 0.265, 0.05], [0.2, 0.2, 0.21, 0.07], [0.46, 0.11, 0.12, 0.15]], 8), F, 0, 0, 0, body); bone(loft([[-0.14, 0.11, 0.11, 0.01], [-0.02, 0.18, 0.16, 0.02], [0.14, 0.13, 0.115, -0.02], [0.37, 0.04, 0.035, -0.07]], 8), F, 0, 0.2, 0.48, body);
  bone(loft([[-0.78, 0.008, 0.008, 0.1], [-0.52, 0.025, 0.025, -0.03], [-0.24, 0.042, 0.042, -0.08], [0.02, 0.06, 0.06]], 5), S, 0, 0.08, -0.4, body); bone(egg(0.045, 0.038, 0.035, 5, 4), S, 0, 0.15, 0.87, body);
  for (let i = 0; i < 4; i++) bone(CONE(0.05, 0.2, 4), D, 0, 0.33 - i * 0.02, 0.15 - i * 0.16, body, -0.7); for (const s of [-1, 1]) { bone(new THREE.CircleGeometry(0.12, 8), S, s * 0.165, 0.39, 0.46, body, 0, s * 0.35); bone(egg(0.055, 0.05, 0.035, 6, 4), GOLDEYE, s * 0.1, 0.27, 0.6, body); bone(CONE(0.018, 0.08, 4), 0xf4ecd0, s * 0.025, 0.08, 0.82, body, Math.PI); }
  melt(body); const legs = [-0.28, 0.28].map(z => { const l = pivot(0, -0.1, z, body), k = z < 0 ? 1.35 : 1; for (const x of [-0.15, 0.15]) { bone(loft([[-0.3, 0.042, 0.045], [-0.17, 0.045, 0.05], [-0.04, 0.065 * k, 0.085 * k], [0.08, 0.035, 0.045]], 6, 'y'), F, x, 0, 0, l); bone(egg(0.055, 0.035, 0.085, 5, 4), S, x, -0.292, 0.035, l); } return melt(l); });
  return { root, body, head: new THREE.Group(), legs, tail: new THREE.Group() };
}
class GoldRat extends SewerRat {
  constructor(x, z, y = 0) { super(x, z, y); const q = goldRatParts(); this.parts = q; swapModel(this, q.root); this.size = 1.45; q.root.scale.setScalar(this.size); farBeast(this); this.seen = 50; }
  walk(v, dt) { if (beastBound(this.pos.x + Math.sin(this.yaw) * v * dt, this.pos.z + Math.cos(this.yaw) * v * dt)) return false; return super.walk(v, dt); }
  update(dt) { if (!calmStep(this, dt)) super.update(dt); }
}

/* ---------- bats: round the lamps, one of them at a time ---------- */
class GoldBat extends Enemy {
  constructor(x, y, z, reach, pack) {
    super(x, y, z); this.reach = reach; this.pack = pack; this.a = rand(0, 6.28); this.r = 0.6; this.h = 1; this.size = 1.2; this.flies = true; this.set('fly'); const root = new THREE.Group(), b = this.body = pivot(0, 0.5, 0, root), C = 0x3c3048;
    bone(egg(0.42, 0.46, 0.42, 9, 7), C, 0, 0, 0, b); for (const s of [-1, 1]) { bone(CONE(0.17, 0.55, 4), C, s * 0.25, 0.55, 0, b, 0, 0, -s * 0.3); bone(egg(0.12, 0.09, 0.07, 7, 5), GOLDEYE, s * 0.17, 0.1, 0.38, b, 0, 0, s * 0.35); bone(CONE(0.045, 0.17, 4), 0xf4ecd0, s * 0.1, -0.18, 0.37, b, Math.PI); bone(CONE(0.04, 0.2, 4), 0x1c1620, s * 0.12, -0.5, 0, b, Math.PI); } melt(b);
    this.wings = [-1, 1].map(s => { const w = pivot(s * 0.33, 0, 0, b), sh = new THREE.Shape(); [[0, 0.25], [0.9, 0.75], [1.9, 0.35], [1.55, -0.05], [1.25, -0.4], [0.95, -0.1], [0.55, -0.45], [0.3, -0.15], [0, -0.25]].forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0] * s, p[1])); bone(new THREE.ShapeGeometry(sh), 0x6c5288, 0, 0, 0, w); return melt(w); }); root.scale.setScalar(this.size); swapModel(this, root); farBeast(this);
  }
  flap(f, a) { this.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (Math.sin(Game.time * f + this.a) * a + 0.15); }); }
  think(dt) {
    const P = Player, H = this.home, K = this.pack; let f = 11, amp = 0.55, tilt = 0; if (K.at !== Game.time) { K.at = Game.time; K.t -= dt; }
    if (this.state === 'fly') {
      this.a += dt * 1.1; const tx = H.x + Math.cos(this.a) * this.reach, tz = H.z + Math.sin(this.a * 1.3) * this.reach, k = Math.min(1, 2.4 * dt); this.face(tx, tz, dt, 5); this.pos.x += (tx - this.pos.x) * k; this.pos.z += (tz - this.pos.z) * k; this.pos.y += (H.y + Math.sin(this.a * 3) * 0.6 - this.pos.y) * k;
      if (K.t <= 0 && !K.out && this.distToPlayer() < 16 && Math.abs(P.pos.y - H.y) < 13 && rayBlocked(this.pos, new V3(P.pos.x, P.pos.y + 1, P.pos.z)) >= 1) { K.out++; K.t = 2.8; this.set('telegraph'); Sound.tone(2600, 3400, 0.09, 'square', 0.07); Sound.tone(3000, 2200, 0.12, 'square', 0.07, 0.1); }
    } else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 14); f = 34; amp = 0.8; if (this.t > 0.55) { const dx = P.pos.x + P.vel.x * 0.3 - this.pos.x, dz = P.pos.z + P.vel.z * 0.3 - this.pos.z, d = Math.hypot(dx, dz) || 1; this.dir = [dx / d, dz / d]; this.span = d; this.low = P.pos.y + 0.35; this.from = this.pos.clone(); this.yaw = Math.atan2(dx, dz); this.set('attack'); Sound.whip(); } }
    else if (this.state === 'attack') { // drops in the first half, then flat and fast past him
      tilt = 0.45; f = 5; amp = 0.2; const v = 15, q = clamp(this.t * v / Math.max(3, this.span * 0.65), 0, 1), n = new V3(this.pos.x + this.dir[0] * v * dt, lerp(this.from.y, this.low, smooth(q)), this.pos.z + this.dir[1] * v * dt), a = this.pos.clone(), b = n.clone(); a.y += 0.4; b.y += 0.4;
      if (rayBlocked(a, b) < 1 || this.t * v > this.span + 7) { this.set('back'); this.away = this.pos.clone(); } else this.pos.copy(n);
    } else { const q = Math.min(1, this.t / 1.5); this.pos.lerpVectors(this.away, this.from, smooth(q)); this.pos.y = lerp(this.away.y, this.from.y, Math.min(1, q * 1.6)); this.face(this.from.x, this.from.z, dt, 6); if (q >= 1) { K.out--; this.set('fly'); } }
    this.flap(f, amp); this.body.rotation.x += (tilt - this.body.rotation.x) * Math.min(1, 12 * dt);
  }
  kill() { if (this.dead) return; if (this.state !== 'fly') this.pack.out--; super.kill(); Sound.tone(3200, 700, 0.18, 'square', 0.09); }
  bump() { if (this.state === 'attack') hurtPlayer(1, this.pos.x, this.pos.z); }
  update(dt) { if (!calmStep(this, dt)) super.update(dt); }
}

/* ---------- a crow on a wire, watching ---------- */
class NightCrow extends Enemy {
  constructor(x, y, z) {
    super(x, y, z); this.r = 0.9; this.h = 1.25; this.size = 1.4; this.flies = true; this.rest = 1; this.seen = 75; this.set('perch'); this.v = new V3(); const C = 0x1e1b28, D = 0x100e18, root = new THREE.Group(), b = this.body = pivot(0, 0.5, 0, root);
    bone(egg(0.42, 0.4, 0.78, 9, 7), C, 0, 0, 0, b); bone(SPH(0.35, 9, 7), C, 0, 0.3, 0.72, b); bone(CONE(0.15, 0.75, 5), 0x6a6470, 0, 0.22, 1.27, b, 1.75); for (let i = -1; i < 2; i++) { bone(BOX(0.2, 0.05, 0.8), i ? D : C, i * 0.19, 0.03, -1, b, 0, i * 0.22); bone(CONE(0.07, 0.42, 4), D, i * 0.12, 0.66, 0.6 - Math.abs(i) * 0.08, b, -0.5, 0, -i * 0.5); }
    for (const s of [-1, 1]) { bone(SPH(0.12, 7, 5), GOLDEYE, s * 0.2, 0.4, 0.97, b); bone(BOX(0.28, 0.08, 0.12), D, s * 0.2, 0.53, 1, b, 0, 0, s * 0.55); bone(CYL(0.03, 0.03, 0.34, 4), 0x7a6a50, s * 0.15, -0.44, -0.1, b); } melt(b);
    this.wings = [-1, 1].map(s => { const w = pivot(s * 0.3, 0.12, 0, b); bone(BOX(1.1, 0.08, 0.72), C, s * 0.55, 0, 0, w); for (let i = 0; i < 4; i++) bone(BOX(0.85 - i * 0.1, 0.05, 0.19), i % 2 ? C : D, s * (1.35 - i * 0.05), 0, 0.27 - i * 0.19, w, 0, -s * i * 0.14); return melt(w); }); root.scale.setScalar(this.size); swapModel(this, root); this.flap(0, 0, 1); farBeast(this);
  }
  caw(k = 1) { if (this.distToPlayer() > 50) return; Sound.tone(620 * k, 380 * k, 0.16, 'sawtooth', 0.15); Sound.tone(590 * k, 330 * k, 0.24, 'sawtooth', 0.15, 0.2); Sound.noise(0.16, 1500, 0.14); }
  flap(f, a, fold = 0) { this.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * (Math.sin(Game.time * f) * a + 0.1 - fold * 0.5); w.rotation.y = s * fold * 1.25; }); }
  think(dt) {
    const P = Player, H = this.home, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z; let f = 9, amp = 0.55, tilt = 0, fold = 0; this.rest -= dt;
    if (this.state === 'perch') { amp = 0; fold = 1; tilt = -0.15 + 0.06 * Math.sin(this.t * 1.7 + H.x); this.pos.copy(H); this.face(P.pos.x, P.pos.z, dt, 3); if (this.rest <= 0 && Math.hypot(dx, dz) < 17 && P.pos.y < H.y - 1) { this.set('telegraph'); this.caw(1.25); } }
    else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 12); f = 24; amp = 0.9; this.pos.y += dt * 2; if (this.t > 0.85) { const q = clamp(Math.hypot(dx, dz, P.pos.y - this.pos.y) / 25, 0.2, 1.3); this.v.set(dx + P.vel.x * q * 0.55, P.pos.y + 0.2 - this.pos.y, dz + P.vel.z * q * 0.55).setLength(25); this.yaw = Math.atan2(this.v.x, this.v.z); this.steep = Math.asin(clamp(-this.v.y / 25, -1, 1)); this.set('attack'); this.caw(); } }
    else if (this.state === 'attack') { tilt = this.steep; amp = 0.05; fold = 0.45; this.pos.addScaledVector(this.v, dt); const g = groundAt(this.pos.x, this.pos.y + 1, this.pos.z, 0.2).h; if (this.pos.y <= g + 0.1) { this.pos.y = g; dust(this.pos.x, g + 0.2, this.pos.z, 8, 4); Sound.land(); this.set('stuck'); } else if (this.t > 2) this.set('back'); }
    else if (this.state === 'stuck') { tilt = 1.3; f = 20; amp = 0.5; if (this.t > 1.6) this.set('back'); }
    else { const d = H.clone().sub(this.pos), l = d.length(); this.face(H.x, H.z, dt, 6); f = 15; amp = 0.8; if (l < 0.6) { this.rest = 2.5; this.set('perch'); } else { d.y += Math.min(6, l * 0.3); this.pos.addScaledVector(d.normalize(), Math.min(l, 13 * dt)); } }
    this.flap(f, amp, fold); this.body.rotation.x += (tilt - this.body.rotation.x) * Math.min(1, 14 * dt);
  }
  bump() { if (this.state === 'attack' && hurtPlayer(1, this.pos.x, this.pos.z)) { this.caw(1.1); this.set('back'); } }
  kill() { if (this.dead) return; super.kill(); puff(this.pos.x, this.pos.y + 0.6, this.pos.z, 0x23202e, 14, 7); }
  shadow() { if (this.state === 'perch') { if (this.blob) this.blob.visible = false; } else super.shadow(); }
  update(dt) { if (!calmStep(this, dt)) super.update(dt); }
}

/* ---------- a cat in a cone: nothing gets at it from the front, and it sees nothing but what is in front ---------- */
class ConeCat extends Enemy {
  constructor(x, z, y = 0) {
    super(x, y, z); this.r = 0.75; this.h = 1.5; this.size = 1.75; this.goal = this.home.clone(); this.ding = 0; const F = 0x8a5a34, D = 0x50321e, L = 0xc0a07c, root = new THREE.Group(), b = this.body = pivot(0, 0.5, 0, root);
    bone(loft([[-0.48, 0.07, 0.07, 0.04], [-0.38, 0.17, 0.17, 0.02], [-0.15, 0.2, 0.19, 0.03], [0.1, 0.18, 0.18, 0.03], [0.28, 0.18, 0.2, 0.03], [0.44, 0.11, 0.12, 0.13]], 9), F, 0, 0, 0, b); for (let i = 0; i < 5; i++) { bone(BOX(0.3 - i * 0.02, 0.05, 0.05), D, 0, 0.2, 0.18 - i * 0.13, b); bone(CONE(0.045, 0.16, 4), D, 0, 0.24, 0.2 - i * 0.13, b, -0.5); }
    bone(loft([[0.02, 0.05, 0.05], [-0.1, 0.06, 0.06, 0.1], [-0.2, 0.07, 0.07, 0.28], [-0.24, 0.085, 0.085, 0.46], [-0.3, 0.08, 0.08, 0.62], [-0.34, 0.02, 0.02, 0.72]].reverse(), 7), D, 0, 0.08, -0.42, b);
    const h = this.head = pivot(0, 0.22, 0.48, b); bone(egg(0.21, 0.185, 0.18, 9, 6), F, 0, 0, 0, h); bone(egg(0.11, 0.07, 0.09, 7, 5), L, 0, -0.07, 0.14, h); bone(egg(0.03, 0.022, 0.025, 6, 4), 0xc06070, 0, -0.03, 0.22, h);
    for (const s of [-1, 1]) { bone(CONE(0.085, 0.22, 4), F, s * 0.13, 0.2, -0.02, h, 0, 0.78, -s * 0.2); bone(egg(0.062, 0.05, 0.03, 7, 5), GOLDEYE, s * 0.085, 0.045, 0.165, h, 0, 0, s * 0.3); bone(CONE(0.014, 0.07, 4), 0xfff6e0, s * 0.04, -0.13, 0.2, h, Math.PI); }
    bone(new THREE.CylinderGeometry(0.2, 0.47, 0.5, 16, 1, true), 0xd4dcd6, 0, 0, 0.14, h, -Math.PI / 2); bone(new THREE.TorusGeometry(0.47, 0.022, 5, 18), 0x8ca4a8, 0, 0, 0.39, h); bone(new THREE.TorusGeometry(0.21, 0.035, 5, 14), 0xb02a24, 0, 0, -0.11, h); bone(BOX(0.05, 0.02, 0.44), 0x8ca4a8, 0, 0.35, 0.13, h, -0.56); melt(h); melt(b);
    this.legs = [-0.28, 0.26].map(z => { const l = pivot(0, -0.1, z, b); for (const q of [-0.13, 0.13]) { bone(loft([[-0.38, 0.042, 0.045], [-0.2, 0.045, 0.05], [-0.04, 0.07, 0.09], [0.08, 0.035, 0.045]], 6, 'y'), F, q, 0, 0, l); bone(egg(0.055, 0.035, 0.085, 5, 4), L, q, -0.37, 0.035, l); } return melt(l); }); root.scale.setScalar(this.size); swapModel(this, root); farBeast(this);
  }
  trot(v, dt) { this.anim += dt * (4 + v * 1.1); const k = Math.min(0.9, v * 0.09 + 0.15); this.legs[0].rotation.x = Math.sin(this.anim) * k; this.legs[1].rotation.x = -Math.sin(this.anim) * k; }
  walk(v, dt) { if (beastBound(this.pos.x + Math.sin(this.yaw) * v * dt, this.pos.z + Math.cos(this.yaw) * v * dt)) return false; const a = this.pos.clone(), ok = super.walk(v, dt); this.went = ((this.pos.x - a.x) * Math.sin(this.yaw) + (this.pos.z - a.z) * Math.cos(this.yaw)) / (v * dt); return ok; }
  think(dt) {
    const P = Player, d = this.distToPlayer(), level = Math.abs(P.pos.y - this.pos.y) < 2.5; let roll = 0, dip = 0; this.ding -= dt;
    if (this.state === 'patrol') {
      if (Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z) < 0.6 || this.t > 3.5) { this.goal.set(this.home.x + rand(-5, 5), 0, this.home.z + rand(-5, 5)); this.t = 0; } this.face(this.goal.x, this.goal.z, dt, 2.5); if (!this.walk(1.8, dt) || this.went < 0.3) this.goal.copy(this.home); this.trot(1.8, dt);
      if (level && (d < 4.5 || (d < 16 && inFront(this, P.pos, 0.85)))) { this.set('telegraph'); Sound.hiss(); Sound.tone(300, 520, 0.4, 'sawtooth', 0.08); }
    } else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 5); dip = 0.25 + Math.sin(this.t * 55) * 0.05; this.legs[0].rotation.x = Math.sin(this.t * 30) * 0.5; if (this.t > 0.7) { this.set('attack'); Sound.whip(); } }
    else if (this.state === 'attack') { // straight on. It hardly turns
      this.face(P.pos.x, P.pos.z, dt, 0.35); const ok = this.walk(Math.min(12.5, 5 + this.t * 20), dt); this.trot(11, dt);
      if (ok && this.went < 0.35 && this.t > 0.1) { this.set('dazed'); this.doink(); Cam.shake = Math.max(Cam.shake, d < 15 ? 0.15 : 0); dust(this.pos.x, this.pos.y + 0.6, this.pos.z, 8, 4); } else if (!ok || this.t > 1.9) this.set('cooldown');
    } else if (this.state === 'dazed') { roll = Math.sin(this.t * 7) * 0.28; dip = 0.15; if (Math.random() < dt * 9) puff(this.pos.x + rand(-0.8, 0.8), this.pos.y + 2, this.pos.z + rand(-0.8, 0.8), 0xffe070, 1, 1.5); if (this.t > 2) this.set('patrol'); }
    else { this.legs[0].rotation.x *= 0.9; this.legs[1].rotation.x *= 0.9; dip = 0.06; if (this.t > 0.9) this.set('patrol'); }
    const k = Math.min(1, 12 * dt); this.head.rotation.x += (dip - this.head.rotation.x) * k; this.head.rotation.z += (roll - this.head.rotation.z) * k; this.body.rotation.z = roll * 0.5;
  }
  doink() { Sound.tone(1250, 820, 0.22, 'triangle', 0.24); Sound.tone(2500, 1700, 0.12, 'sine', 0.12); }
  hit(how) {
    const P = Player; if (how === 'stomp' || how === 'pound' || this.state === 'dazed' || !inFront(this, P.pos, 1.25)) return this.kill(); if (this.ding > 0) return; this.ding = 0.5; this.doink(); const a = Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z);
    puff(this.pos.x + Math.sin(a) * 1.2, this.pos.y + 1.1, this.pos.z + Math.cos(a) * 1.2, 0xe8f4ff, 6, 5); if (how === 'whip') { P.vel.x += Math.sin(a) * 6; P.vel.z += Math.cos(a) * 6; } else { P.vel.set(Math.sin(a) * 9, 7, Math.cos(a) * 9); P.set('air'); P.jumpType = 'fall'; P.ground = null; P.airT = 0; P.pitch = 0; } if (this.state === 'patrol') this.set('telegraph');
  }
  kill() { if (this.dead) return; super.kill(); Sound.hiss(); }
  bump() { if (this.state === 'attack' && hurtPlayer(1, this.pos.x, this.pos.z)) this.set('cooldown'); else if (this.state !== 'attack') pushAway(Player.pos, this.pos, this.r + CFG.radius); }
  update(dt) { if (!calmStep(this, dt)) super.update(dt); }
}

/* ---------- the catch pole nobody is holding ---------- */
class SnatchPole extends Enemy {
  constructor(x, y, z, nx, nz, o = {}) {
    super(x, y, z); this.o = o; this.reach = o.reach || 7; this.r = 0; this.seen = o.seen || 70; this.base = Math.atan2(nx, nz); this.yaw = this.base; this.tip = 0; this.out = 0.35; this.rest = o.wait || rand(0.6, 1.6); this.set('wait'); const root = new THREE.Group(); this.rod = pivot(0, 0, 0, root); this.noose = pivot(0, 0, 0, root);
    bone(CYL(0.09, 0.09, 1, 7), 0xa8adb8, 0, 0, 0.5, this.rod, Math.PI / 2); melt(this.rod); const N = this.noose; bone(CYL(0.15, 0.13, 0.9, 8), 0x8a2018, 0, 0, -0.4, N, Math.PI / 2); bone(CYL(0.17, 0.17, 0.14, 8), 0xd0a03c, 0, 0, 0.05, N, Math.PI / 2); bone(new THREE.TorusGeometry(0.85, 0.07, 6, 18), 0x3a3440, 0, 0, 0.95, N, Math.PI / 2); bone(new THREE.TorusGeometry(0.85, 0.022, 5, 18), GOLDEYE, 0, 0.065, 0.95, N, Math.PI / 2); melt(N); swapModel(this, root);
  }
  contact() {} shadow() {} hit() {} kill() {}
  end() { const k = this.out + 0.95, c = Math.cos(this.tip); return new V3(this.pos.x + Math.sin(this.yaw) * c * k, this.pos.y - Math.sin(this.tip) * k, this.pos.z + Math.cos(this.yaw) * c * k); }
  update(dt) {
    const P = Player, d = Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z), ahead = Math.cos(angDiff(Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z), this.base)) * d; this.t += dt; let jx = 0, jy = 0;
    const aim = k => { const a = clamp(angDiff(Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z), this.base), -0.42, 0.42), q = clamp(Math.atan2(this.pos.y - P.pos.y - 0.8, Math.max(1, d)), -0.75, 0.9); this.yaw += (this.base + a - this.yaw) * Math.min(1, k * dt); this.tip += (q - this.tip) * Math.min(1, k * dt); };
    if (this.state === 'wait') { this.out = 0.3; if (this.t > this.rest && d < this.reach + 5 && ahead > 0.5 && Math.abs(P.pos.y - this.pos.y) < 7 && Game.state === 'play') { this.set('rattle'); this.n = 0; } }
    else if (this.state === 'rattle') { jx = rand(-0.1, 0.1); jy = rand(-0.1, 0.1); this.out = 0.35 + this.t * 0.45; if (this.t < 0.62) aim(8); this.n -= dt; if (this.n <= 0) { this.n = 0.13; Sound.plink(); Sound.noise(0.08, 2200, 0.22); } if (this.t > 0.8) { this.set('shoot'); Sound.whip(); } }
    else if (this.state === 'shoot') { this.out = lerp(0.7, this.reach - 0.95, Math.min(1, this.t / 0.17)); if (this.t > 0.17) { this.set('hold'); Sound.tone(900, 240, 0.09, 'square', 0.18); } }
    else if (this.state === 'hold') { if (this.t > 0.3) this.set('pull'); } else { this.out = lerp(this.reach - 0.95, 0.3, Math.min(1, this.t / 0.7)); if (this.t > 0.7) { this.rest = rand(1.1, 2); this.set('wait'); } }
    if ((this.state === 'shoot' || this.state === 'hold') && Game.state === 'play' && !(P.rabid > 0)) { const e = this.end(), from = this.pos; let hit = false; for (let k = 0; k <= 2; k++) { const q = this.state === 'hold' ? 1 : 1 - k * 0.14; if (Math.hypot(lerp(from.x, e.x, q) - P.pos.x, lerp(from.y, e.y, q) - P.pos.y - 0.75, lerp(from.z, e.z, q) - P.pos.z) < 1.15) hit = true; } if (hit && P.state !== 'dead') this.grab(); }
    this.noose.scale.setScalar(this.state === 'hold' ? 0.72 : 1); this.model.position.set(this.pos.x + jx, this.pos.y + jy, this.pos.z + jx); this.model.rotation.set(0, 0, 0); this.model.rotation.order = 'YXZ'; this.model.rotation.y = this.yaw; this.model.rotation.x = this.tip; this.rod.scale.z = this.out; this.noose.position.z = this.out;
  }
  grab() { // caught and thrown. With a place to be thrown to, that is where he comes down
    const P = Player, B = this.o.back; if (!hurtPlayer(1, this.pos.x, this.pos.z)) return; this.set('pull'); Sound.tone(260, 620, 0.25, 'sawtooth', 0.14); if (Game.state !== 'play' || P.sk) return;
    if (B) { const T = clamp(Math.hypot(B.x - P.pos.x, B.z - P.pos.z) / 13, 0.55, 1.3), g = CFG.gravity; P.vel.set((B.x - P.pos.x) / T, (B.y - P.pos.y) / T + g * T / 2, (B.z - P.pos.z) / T); } else P.vel.set(Math.sin(this.base) * 8, 9, Math.cos(this.base) * 8);
  }
}

/* ---------- a vine with something wrong with it ---------- */
class Snapper extends Enemy {
  constructor(x, y, z, nx, nz) {
    super(x, y, z); this.root0 = new V3(x, y, z); this.base = Math.atan2(nx, nz); this.yaw = this.base; this.tip = 0; this.len = 1.1; this.r = 0.5; this.h = 1; this.rest = 0.5; const root = new THREE.Group(), v = this.vine = pivot(0, 0, 0, root), b = this.bud = pivot(0, 0, 0, root), G = 0x35602e, D = 0x24421f, pts = []; for (let i = 0; i <= 9; i++) { const k = i / 9; pts.push(new V3(Math.sin(k * 11) * 0.2 * Math.sin(k * 3.14), Math.cos(k * 9) * 0.16 * Math.sin(k * 3.14), k)); }
    bone(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.12, 6), G, 0, 0, 0, v); for (let i = 1; i < 9; i++) { const p = pts[i], a = i * 2.1; bone(CONE(0.06, 0.24, 4), i % 2 ? 0x7a8a3a : D, p.x + Math.cos(a) * 0.14, p.y + Math.sin(a) * 0.14, p.z, v, 0, 0, a - 1.57); } bone(egg(0.5, 0.5, 0.12, 9, 5), D, 0, 0, 0.02, v); melt(v);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; bone(loft([[0, 0.16, 0.05], [0.28, 0.2, 0.06, 0.2], [0.62, 0.1, 0.04, 0.16], [0.82, 0.015, 0.015, 0.02]], 6), i % 2 ? 0x9a1c1c : 0xc03024, 0, 0, 0, b, 0, 0, a); const t = bone(CONE(0.045, 0.24, 4), 0xf0e6c4, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.68, b, 1.57); t.userData.col = 0xf0e6c4; } bone(egg(0.15, 0.15, 0.32, 8, 6), REDBUD, 0, 0, 0.36, b); for (const s of [-1, 1]) bone(SPH(0.065, 6, 4), GOLDEYE, s * 0.13, 0.235, 0.4, b); melt(b); swapModel(this, root); this.size = 1;
  }
  shadow() {}
  update(dt) {
    const P = Player, B = this.root0, d = Math.hypot(P.pos.x - B.x, P.pos.y + 0.7 - B.y, P.pos.z - B.z); let twitch = Math.sin(Game.time * 3 + B.x) * 0.12 + (Math.sin(Game.time * 1.3 + B.z) > 0.9 ? Math.sin(Game.time * 50) * 0.12 : 0), fat = 1;
    if (this.dead) { this.dieT -= dt; this.len = Math.max(0.15, this.len - dt * 2); this.tip += dt * 1.6; fat = Math.max(0.05, this.dieT / 0.9); if (this.dieT <= 0) this.model.visible = false; }
    else {
      this.t += dt; const a = clamp(angDiff(Math.atan2(P.pos.x - B.x, P.pos.z - B.z), this.base), -1.35, 1.35), q = clamp(Math.atan2(B.y - P.pos.y - 0.7, Math.max(0.4, Math.hypot(P.pos.x - B.x, P.pos.z - B.z))), -1.2, 1.2), aim = k => { this.yaw += angDiff(this.base + a, this.yaw) * Math.min(1, k * dt); this.tip += (q - this.tip) * Math.min(1, k * dt); };
      if (this.state === 'patrol') { this.len += (1.1 - this.len) * Math.min(1, 5 * dt); if (d < 8) aim(4); this.rest -= dt; if (this.rest <= 0 && d < 4.3) { this.set('telegraph'); Sound.hiss(); } }
      else if (this.state === 'telegraph') { if (this.t < 0.4) aim(12); this.len = lerp(1.1, 0.55, Math.min(1, this.t / 0.35)); fat = 1.15 + Math.sin(this.t * 45) * 0.14; twitch = Math.sin(this.t * 60) * 0.1; if (this.t > 0.52) { this.set('attack'); Sound.whip(); } }
      else if (this.state === 'attack') { twitch = 0; this.len = lerp(0.55, 2.55, Math.min(1, this.t / 0.14)); fat = this.t < 0.14 ? 1.25 : 0.95; if (this.t > 0.14 && !this.bit) { this.bit = true; Sound.tone(700, 180, 0.07, 'square', 0.18); } if (this.t > 0.55) { this.bit = false; this.rest = 1.2; this.set('patrol'); } }
      const k = this.len + 0.35, c = Math.cos(this.tip); this.pos.set(B.x + Math.sin(this.yaw) * c * k, B.y - Math.sin(this.tip) * k - 0.45, B.z + Math.cos(this.yaw) * c * k); if (Game.state === 'play' && !rabidTouch(this)) this.contact();
    }
    const m = this.model; m.position.copy(B); m.rotation.order = 'YXZ'; m.rotation.y = this.yaw + twitch; m.rotation.x = this.tip; this.vine.scale.set(1, 1, this.len); this.bud.position.z = this.len - 0.05; this.bud.scale.setScalar(fat * 1.05);
  }
  kill() { if (this.dead) return; super.kill(); this.dieT = 0.9; Sound.squish(); puff(this.pos.x, this.pos.y + 0.5, this.pos.z, 0xc02a20, 12, 5); puff(this.pos.x, this.pos.y + 0.5, this.pos.z, 0xffc850, 5, 3); }
  bump() { if (this.state === 'attack') hurtPlayer(1, this.root0.x, this.root0.z); }
}

/* ---------- COYOTES ----------
   Two of them, and they work together: one keeps in front of him while the other goes round the back. What misses, skids.
   Nobody kills them. Beaten, the gold goes out of their eyes and they wonder how they got here. */
const COY = { near: 25, lose: 48, ring: 7, tell: 0.62, lunge: 18, skid: 1.35, every: 1.9 };
function coyoteParts() {
  const root = new THREE.Group(), body = pivot(0, 1.72, 0, root), F = 0x74614e, D = 0x2e2628, L = 0xa8957a, R = 0x5c4a3c, K = 0x141014, W = 0xf2ead0;
  bone(loft([[-1.5, 0.1, 0.12, 0.14], [-1.3, 0.28, 0.32, 0.1], [-0.95, 0.35, 0.44, 0.08], [-0.45, 0.25, 0.3, 0.14], [0.05, 0.31, 0.4, 0.04], [0.6, 0.38, 0.56, -0.03], [1.02, 0.34, 0.5, 0.06], [1.32, 0.2, 0.28, 0.26]], 12), F, 0, 0, 0, body);
  bone(loft([[-0.55, 0.01, 0.01, 0.2], [-0.15, 0.14, 0.12, 0.08], [0.3, 0.23, 0.18, 0.02], [0.8, 0.26, 0.2], [1.12, 0.17, 0.16, 0.14], [1.38, 0.01, 0.01, 0.36]], 10), L, 0, -0.38, 0, body); bone(loft([[-1.52, 0.01, 0.01, -0.16], [-1.3, 0.13, 0.08, -0.01], [-0.9, 0.2, 0.1, 0.07], [-0.3, 0.17, 0.1], [0.3, 0.2, 0.1, 0.02], [0.9, 0.23, 0.12, 0.12], [1.3, 0.1, 0.1, 0.16]], 8), D, 0, 0.4, 0, body);      // pale below, dark along the spine
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bone(new THREE.TorusGeometry(0.36 + (i < 3 ? i * 0.03 : 0.07), 0.028, 4, 7, 1.5), R, s * (-0.03), 0.02, -0.08 + i * 0.2, body, 0, 0, s > 0 ? -0.85 : Math.PI - 0.65);      // you can count his ribs
  for (let i = 0; i < 13; i++) bone(CONE(0.085, 0.44 - Math.abs(i - 9) * 0.022, 4), i % 3 ? D : R, (i % 2 - 0.5) * 0.12, 0.56 + (i > 8 ? 0.08 : 0), -1 + i * 0.18, body, -0.75, 0, (i % 2 - 0.5) * 0.4); for (const s of [-1, 1]) { bone(egg(0.17, 0.46, 0.34, 9, 7), F, s * 0.27, -0.12, -0.95, body, 0.15); bone(egg(0.15, 0.42, 0.26, 9, 7), F, s * 0.3, -0.05, 0.78, body, -0.2); } melt(body);
  const head = pivot(0, 0.3, 1.18, body); bone(loft([[-0.25, 0.25, 0.36, -0.12], [0.1, 0.22, 0.28, 0.06], [0.42, 0.18, 0.2, 0.24]], 10), F, 0, 0, 0, head); for (let i = 0; i < 11; i++) { const a = -0.5 + i * 0.414; bone(CONE(0.1, 0.44, 4), i % 2 ? L : R, Math.cos(a) * 0.23, Math.sin(a) * 0.27 + 0.02, 0.12, head, -1.9 + Math.sin(a) * 0.5, 0, a - 1.57); }
  const h = pivot(0, 0.3, 0.55, head); bone(loft([[-0.24, 0.16, 0.17, 0.02], [-0.02, 0.27, 0.235, 0.03], [0.2, 0.2, 0.17, 0], [0.42, 0.105, 0.1, -0.05], [0.8, 0.07, 0.065, -0.085], [0.88, 0.04, 0.04, -0.07]], 11), F, 0, 0, 0, h); bone(loft([[-0.1, 0.1, 0.06], [0.3, 0.1, 0.05, 0.02], [0.72, 0.045, 0.03, 0.06]], 8), L, 0, -0.27, 0, h, 0.2); bone(loft([[-0.2, 0.1, 0.05], [0.3, 0.07, 0.05, -0.05], [0.72, 0.03, 0.03, -0.12]], 7), D, 0, 0.16, 0, h); bone(egg(0.065, 0.05, 0.05, 7, 5), K, 0, -0.04, 0.88, h); bone(BOX(0.13, 0.05, 0.5), 0x5a1014, 0, -0.185, 0.45, h, 0.1);
  for (const s of [-1, 1]) { const e = castNest(s * 0.17, 0.2, -0.06, h); e.rotation.set(-0.12, s * 0.25, -s * 0.28); bone(loft([[0, 0.13, 0.06], [0.2, 0.12, 0.045], [0.42, 0.065, 0.025], [0.58, 0.008, 0.008]], 7, 'y'), F, 0, 0, 0, e); bone(loft([[0.03, 0.08, 0.02], [0.22, 0.075, 0.02], [0.42, 0.03, 0.01]], 5, 'y'), 0x7a4a44, 0, 0, 0.05, e);
    bone(egg(0.085, 0.042, 0.05, 8, 5), GOLDEYE, s * 0.145, 0.075, 0.2, h, 0, s * 0.55, s * 0.42); bone(loft([[-0.12, 0.03, 0.03], [0, 0.045, 0.045], [0.13, 0.02, 0.02]], 6), D, s * 0.14, 0.135, 0.2, h, 0.15, s * -0.95, s * 0.3); bone(loft([[-0.2, 0.05, 0.16], [0, 0.07, 0.17, -0.05], [0.15, 0.03, 0.06, -0.08]], 6), L, s * 0.19, -0.1, 0.05, h); for (const [z, l] of [[0.76, 0.16], [0.62, 0.08], [0.5, 0.1], [0.38, 0.07]]) { bone(CONE(0.024, l, 4), W, s * 0.062, -0.14 - l / 2, z, h, Math.PI); if (z < 0.7) bone(CONE(0.02, l * 0.9, 4), W, s * 0.05, -0.2, z + 0.05, h); } } melt(head);
  const tail = pivot(0, 0.14, -1.42, body); bone(loft([[-1.35, 0.01, 0.01, -0.95], [-1.15, 0.1, 0.1, -0.86], [-0.8, 0.17, 0.18, -0.66], [-0.4, 0.14, 0.14, -0.34], [0.05, 0.07, 0.08]], 8), F, 0, 0, 0, tail); bone(loft([[-1.4, 0.01, 0.01, -0.97], [-1.18, 0.11, 0.11, -0.87], [-0.98, 0.145, 0.15, -0.77]], 8), D, 0, 0, 0, tail); melt(tail);
  const legs = [[-0.24, 0.8], [0.24, 0.8], [-0.24, -0.95], [0.24, -0.95]].map(([x, z]) => { const l = pivot(x, -0.15, z, body), back = z < 0; // down to the ground at -1.57
    bone(back ? loft([[-1.48, 0.065, 0.07, 0.02], [-1.15, 0.055, 0.06, -0.16], [-0.82, 0.075, 0.1, -0.3], [-0.45, 0.11, 0.17, -0.02], [-0.05, 0.13, 0.24, 0.04], [0.15, 0.06, 0.1]], 8, 'y') : loft([[-1.48, 0.065, 0.07, 0.03], [-1.1, 0.055, 0.06, 0], [-0.78, 0.075, 0.08, 0.02], [-0.35, 0.09, 0.12, -0.04], [0.05, 0.11, 0.17, -0.02], [0.2, 0.05, 0.08]], 8, 'y'), F, 0, 0, 0, l); bone(egg(0.11, 0.075, 0.18, 8, 5), L, 0, -1.5, 0.09, l); for (const q of [-0.06, 0, 0.06]) bone(CONE(0.022, 0.1, 4), K, q, -1.52, 0.27, l, 1.75); return melt(l); });
  return { root, body, head, tail, legs };
}
class Coyote extends Enemy {
  constructor(x, z, y = 0, pair = { list: [], t: COY.every, cry: 0 }) {
    super(x, y, z); this.pair = pair; pair.list.push(this); this.n = pair.list.length - 1; this.r = 0.85; this.h = 2.3; this.size = 1; this.hp = 2; this.safe = 0; this.seen = 90; this.yaw = rand(0, 6); this.goal = this.home.clone(); this.gait = 0; this.pose = { dip: 0, head: 0, tail: 0 }; this.parts = coyoteParts(); swapModel(this, this.parts.root); farBeast(this);
  }
  get mate() { return this.pair.list.find(c => c !== this && !c.dead); }
  walk(v, dt) { if (beastBound(this.pos.x + Math.sin(this.yaw) * v * dt, this.pos.z + Math.cos(this.yaw) * v * dt)) return false; const g = groundAt(this.pos.x + Math.sin(this.yaw) * 1.3, this.pos.y, this.pos.z + Math.cos(this.yaw) * 1.3, 0.2).h; if (g < this.pos.y - 1.2) return false; return super.walk(v, dt); }
  trot(v, dt) { const L = this.parts.legs, k = Math.min(0.85, 0.16 + v * 0.055); this.anim += dt * (2.4 + v * 0.95); this.gait = v; const run = v > 8; L.forEach((l, i) => { const ph = run ? (i < 2 ? i * 0.5 : 3.3 + (i - 2) * 0.5) : i === 0 || i === 3 ? 0 : Math.PI; l.rotation.x = v ? Math.sin(this.anim + ph) * k : l.rotation.x * 0.85; }); this.parts.body.position.y = 1.72 + (run ? Math.sin(this.anim * 1) * 0.13 : Math.abs(Math.sin(this.anim)) * 0.03) - this.pose.dip; if (run) this.parts.body.rotation.x = Math.sin(this.anim + 1.2) * 0.07; }
  go(x, z, v, dt, turn = 6) { this.face(x, z, dt, turn); const ok = this.walk(v, dt); this.trot(ok ? v : 0, dt); return ok; }
  howl(f = 1) { Sound.tone(300 * f, 640 * f, 0.4, 'triangle', 0.16); Sound.tone(640 * f, 600 * f, 0.9, 'triangle', 0.15, 0.36); Sound.tone(600 * f, 300 * f, 0.5, 'triangle', 0.11, 1.15); Sound.tone(1280 * f, 1190 * f, 0.9, 'sine', 0.035, 0.36); }
  growl() { Sound.tone(95, 70, 0.55, 'sawtooth', 0.17); Sound.noise(0.5, 260, 0.2); }
  think(dt) {
    const P = Player, K = this.pair, d = this.distToPlayer(), M = this.mate, tall = Math.abs(P.pos.y - this.pos.y), q = this.pose; let dip = 0, nod = 0, wag = 0; this.safe -= dt;
    if (this.state === 'patrol') {
      if (Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z) < 1 || this.t > 6) { this.goal.set(this.home.x + rand(-7, 7), 0, this.home.z + rand(-7, 7)); this.t = 0; } if (!this.go(this.goal.x, this.goal.z, 2.7, dt, 2.5)) this.goal.copy(this.home); nod = 0.28; dip = 0.1;
      if (d < COY.near && tall < 6) { this.set('howl'); this.howl(); if (M && M.state === 'patrol') { M.set('answer'); } }
    } else if (this.state === 'howl' || this.state === 'answer') {
      const late = this.state === 'answer' ? 1.1 : 0; this.face(P.pos.x, P.pos.z, dt, 5); this.trot(0, dt); if (late && this.t >= late && this.t - dt < late) this.howl(1.18); nod = this.t > late && this.t < late + 1.4 ? -1.05 : 0; if (this.t > (late ? 2.5 : 1.9)) { this.set('hunt'); K.t = 0.7; }
    } else if (this.state === 'hunt') {
      const far = Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z); if (d > COY.lose || far > 70) { this.goal.copy(this.home); this.set('patrol'); return; }
      if (K.at !== Game.time) { K.at = Game.time; if (!K.list.some(c => ['telegraph', 'attack'].includes(c.state))) K.t -= dt; } // behind him, or in front: whoever is further round the back goes for the back
      const off = c => Math.abs(angDiff(Math.atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z), P.yaw)), back = !M || off(this) > off(M) || (M.state !== 'hunt'), sway = Math.sin(Game.time * 0.9 + this.n * 2) * 0.7, want = P.yaw + (back ? Math.PI : 0) + sway, cur = Math.atan2(this.pos.x - P.pos.x, this.pos.z - P.pos.z), a = cur + clamp(angDiff(want, cur), -0.75, 0.75), R = COY.ring - (back ? 0.6 : 0);
      const gx = P.pos.x + Math.sin(a) * R, gz = P.pos.z + Math.cos(a) * R, l = Math.hypot(gx - this.pos.x, gz - this.pos.z); if (l > 0.7) this.go(gx, gz, clamp(l * 2.2, 3, 10.5), dt, 7); else { this.face(P.pos.x, P.pos.z, dt, 7); this.trot(0, dt); } dip = 0.14; nod = 0.2;
      if (K.t <= 0 && back && d < 10.5 && d > 2.5 && tall < 1.6 && rayBlocked(new V3(this.pos.x, this.pos.y + 1.2, this.pos.z), new V3(P.pos.x, P.pos.y + 1, P.pos.z)) >= 1) { K.t = M ? COY.every : COY.every * 0.75; this.set('telegraph'); this.growl(); }
    } else if (this.state === 'telegraph') { dip = 0.55; nod = 0.1; wag = 0.6; if (this.t < COY.tell * 0.75) this.face(P.pos.x, P.pos.z, dt, 9); this.parts.legs.forEach((g, i) => { g.rotation.x = i < 2 ? -0.5 : 0.35; }); this.parts.body.position.y = 1.72 - q.dip; this.model.position.x += Math.sin(this.t * 70) * 0.03; if (this.t > COY.tell) { this.set('attack'); this.hitHim = false; Sound.noise(0.25, 700, 0.4); Sound.tone(210, 120, 0.25, 'sawtooth', 0.2); } }
    else if (this.state === 'attack') { nod = -0.15; const ok = this.walk(COY.lunge, dt), T = 0.62; this.parts.legs.forEach((g, i) => { g.rotation.x = i < 2 ? -1.1 : 1; }); this.parts.body.position.y = 1.72 + Math.sin(Math.min(1, this.t / T) * Math.PI) * 0.75; if (!ok || this.t > T) { this.set(this.hitHim ? 'hunt' : 'skid'); this.v = ok ? 11 : 0; if (!this.hitHim) Sound.noise(0.5, 1500, 0.25); } }
    else if (this.state === 'skid') { this.v = Math.max(0, this.v - 17 * dt); if (this.v) { this.walk(this.v, dt); if (Math.random() < 0.5) dust(this.pos.x, this.pos.y + 0.1, this.pos.z, 1, 3); } dip = 0.4; nod = 0.5 + Math.sin(this.t * 11) * 0.12; this.parts.legs.forEach((g, i) => { g.rotation.x = i < 2 ? -0.75 : 0.6; }); this.parts.body.position.y = 1.72 - q.dip; if (this.t > COY.skid) { this.set('hunt'); K.t = Math.max(K.t, 0.9); } }
    else if (this.state === 'yelp') { dip = 0.15; nod = -0.4; const y = this.yaw; this.yaw = this.back; this.walk(11 * (1 - this.t / 0.55), dt); this.yaw = y; this.parts.body.position.y = 1.72 + Math.sin(Math.min(1, this.t / 0.5) * Math.PI) * 0.8; if (this.t > 0.6) { this.set('hunt'); K.t = 1.1; } }
    const k = Math.min(1, 9 * dt); q.dip += (dip - q.dip) * k; q.head += (nod - q.head) * k; q.tail += (wag - q.tail) * k; this.parts.head.rotation.x = q.head; this.parts.tail.rotation.x = q.tail; this.parts.tail.rotation.y = Math.sin(Game.time * 2.4 + this.n) * 0.18; if (this.gait < 8 || this.state !== 'hunt') this.parts.body.rotation.x *= 0.9;
  }
  hit(how) { // on his feet and ready he is not there any more. Caught out, he is
    if (this.safe > 0 || this.dead) return; const P = Player, open = ['skid', 'telegraph', 'howl', 'answer'].includes(this.state) || how === 'stomp' || how === 'pound'; if (this.state === 'attack' && !open) return this.bump(); this.back = Math.atan2(this.pos.x - P.pos.x, this.pos.z - P.pos.z);
    if (!open) { this.safe = 0.5; this.set('yelp'); Sound.noise(0.15, 900, 0.2); return; } this.safe = 0.9; this.hp--; Sound.stomp(); Sound.tone(900, 1500, 0.1, 'triangle', 0.2); Sound.tone(1400, 600, 0.2, 'triangle', 0.18, 0.1); puff(this.pos.x, this.pos.y + 1.6, this.pos.z, 0xffd060, 12, 6); if (this.hp <= 0) this.kill(); else { this.set('yelp'); if (this.mate && this.mate.state === 'patrol') this.mate.set('hunt'); }
  }
  kill() { if (this.dead) return; this.dead = true; this.hp = 0; this.dieT = 6.4; this.t = 0; this.own = beastMat({ transparent: true }); this.own.userData.keep = false; if (!this.isFar) { this.model.remove(this.far); this.far = null; } this.model.traverse(o => { if (o.isMesh && o !== this.far) { const c = o.geometry.attributes.color, a = c.array; for (let i = 0; i < a.length; i += 3) if (a[i] > 1.2) { a[i] = 0.36; a[i + 1] = 0.2; a[i + 2] = 0.08; } c.needsUpdate = true; o.material = this.own; } }); Sound.tone(1100, 500, 0.5, 'triangle', 0.16); spillCaps(this.pos.x, this.pos.y + 1.4, this.pos.z, 5); }
  bump() { if (this.state === 'attack' && !this.hitHim && hurtPlayer(2, this.pos.x, this.pos.z)) this.hitHim = true; else if (this.state !== 'attack') pushAway(Player.pos, this.pos, this.r + CFG.radius); }
  update(dt) {
    if (calmStep(this, dt)) return; if (!this.dead) return super.update(dt); this.dieT -= dt; if (this.dieT <= 0) { this.model.visible = false; if (this.own) { this.own.dispose(); this.own = null; } return; } // it comes out of his eyes like smoke
    const t = this.t += dt, H = this.parts, fx = this.pos.x + Math.sin(this.yaw) * 1.9, fz = this.pos.z + Math.cos(this.yaw) * 1.9; if (t < 1.4 && Math.random() < 0.7) puff(fx, this.pos.y + 2.5 + t, fz, Math.random() < 0.7 ? 0xffc840 : 0xfff0a0, 1, 2.5); H.body.position.y += (1.72 - H.body.position.y) * Math.min(1, 8 * dt); H.body.rotation.x = 0;
    if (t < 2.5) { this.trot(0, dt); H.head.rotation.x = t < 0.9 ? 0.45 : 0.05; H.head.rotation.y = t > 0.9 && t < 1.6 ? Math.sin(t * 32) * 0.4 : t > 1.7 ? Math.sin((t - 1.7) * 4) * 0.5 : 0; if (t > 1.9) H.head.rotation.z = 0.3; if (t >= 1.9 && t - dt < 1.9) Sound.tone(420, 760, 0.18, 'triangle', 0.12); }      // huh?
    else { H.head.rotation.set(-0.05, 0, 0); H.tail.rotation.x = 0.5; const away = Math.atan2(this.pos.x - Player.pos.x, this.pos.z - Player.pos.z); this.yaw = turnToward(this.yaw, away, 3.5 * dt); const ok = this.walk(6.5, dt); this.trot(ok ? 6.5 : 0, dt); this.own.opacity = clamp(this.dieT / 1.3, 0, 1); }
    this.model.position.copy(this.pos); this.model.rotation.y = this.yaw;
  }
}
function coyotePair(x1, z1, x2, z2, y) { const pair = { list: [], t: COY.every }, h = (x, z) => y === undefined ? terrainAt(x, z) : y; return [new Coyote(x1, z1, h(x1, z1), pair), new Coyote(x2, z2, h(x2, z2), pair)]; }

/* ---------- who is out on the street ---------- */
function nightStreet(van) {
  const W = World, D = [van.x - Math.sin(van.yaw) * 9.8, van.z - Math.cos(van.yaw) * 9.8], add = (...l) => { for (const e of l) { e.street = true; W.enemies.push(e); } };
  const free = (x, z, r = 14) => Math.hypot(x - D[0], z - D[1]) > r + 3 && W.gates.every(g => Math.hypot(x - g.x, z - g.z) > r) && Math.hypot(x - Player.pos.x, z - Player.pos.z) > r + 4 && Math.hypot(x - van.x, z - van.z) > 11;
  let packs = 0; for (const [x, z] of [[30, 99], [-36, -40], [58, 24], [-26, 40], [40, -66], [-44, 96]]) { if (packs > 2 || !free(x, z, 19)) continue; packs++; for (let i = 0; i < 3 - (packs > 1); i++) { const a = i * 2.1 + x, q = x + Math.sin(a) * 2, w = z + Math.cos(a) * 2; add(new GoldRat(q, w, terrainAt(q, w))); } }
  for (const [X, , Z] of Night.LAMPS) { const q = [[0.86, 0], [0.5, 0], [0.2, -6]].map(([k, d]) => [X * k, Z + d]).find(q => free(q[0], q[1])); if (q) add(new GoldBat(q[0], terrainAt(q[0], q[1]) + 8.5, q[1], 4.5, { t: 2, out: 0 })); }
  let crows = 0; for (const [x, y, z] of [[24, 9.55, 60.1], [-26, 30, 112], [-42, 30, 75], [0, 24.5, -76]]) if (crows < 3 && free(x, z, 15)) { crows++; add(new NightCrow(x, y, z)); }
  let at = van.z > 75 ? 74 : 72; while (at < 104 && !(free(6, at, 15) && free(-2, at + 7, 15))) at += 2; if (at >= 104) at = 52; add(...coyotePair(6, at, -2, at + 7)); return W.enemies.filter(e => e.street).length;
}
function calmStreet() { for (const e of World.enemies) if (e.street && !e.dead && !e.calm) { e.calm = 0.001; e.seen = 200; if (e.distToPlayer() > 48) { e.dead = true; e.dieT = 0; e.model.visible = false; } } }
