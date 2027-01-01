/* ================== BOSS MUSIC, REPO MAN, RAT RACE =================== */
// Is he in the middle of a big fight right now? The boss song fades in for it, and out again when it ends or he runs off.
function bossFight(dt, playing) {
  if (!playing) return; const W = World, B = W.boss, P = Player, L = W.level; let on = false, over = false, hold = 3;
  if (L === 1) { const b = W.enemies.find(e => e instanceof Bruiser); over = !b || b.dead; on = !over && P.pos.y > 12.5 && Math.abs(P.pos.x) < 13 && Math.abs(P.pos.z) < 13; }
  else if (L === 5) { over = B.dead; on = B.busy() && (!!B.prey() || B.state !== 'cruise'); hold = 8; }
  else if (L === 6) { const s = W.shark; over = s.state === 'gone'; on = !over && P.state === 'swim' && P.pos.y < -13 && Math.hypot(P.pos.x - BAY.hole[0], P.pos.z - BAY.hole[1]) < 37; }
  else if (B) { over = B.dead; on = B.awake; }
  W.fight = over ? 0 : on ? hold : Math.max(0, (W.fight || 0) - dt);
}
// a hundred caps in one visit: the bonus lid, or an extra life once that lid is his
function hundredCaps() {
  const P = Player, i = BONUS_LID[World.level]; if (i === undefined || stars[i]) { Game.lives++; Sound.appear(); HUD.toast('100 caps! Extra life!', 3); return; }
  if (!World.level) { World.enemyStar(i, P.pos.x, P.pos.y + 3.2, P.pos.z, 'You cleaned up the whole street! A SECRET lid!'); return; }
  World.level === 5 ? starAtHand(i, '100 caps!') : World.enemyStar(i, P.pos.x, P.pos.y + 3.2, P.pos.z, '100 caps!');
}

/* ---------- a route: straight runs with rounded corners, measured in metres ---------- */
function route(pts, r, closed) {
  const P = [], n = pts.length, add = (x, z) => { const l = P[P.length - 1]; if (!l || Math.hypot(x - l[0], z - l[1]) > 0.05) P.push([x, z]); };
  for (let i = 0; i < n; i++) {
    const b = pts[i]; if (!closed && (i === 0 || i === n - 1)) { add(...b); continue; }
    const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la / 2, lc / 2), s = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], e = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k];
    for (let j = 0; j <= 10; j++) { const t = j / 10, u = 1 - t; add(u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]); }
  }
  if (closed) P.push(P[0]); const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = at[at.length - 1];
  return { len, spot(s) { s = closed ? (s % len + len) % len : clamp(s, 0, len); let i = 1; while (i < at.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / (at[i] - at[i - 1]); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; } };
}

/* ---------- Repo Man ----------
   A tow truck is making off with somebody's trailer, round and round the yard, with a golden lid on the roof.
   When he sees Reggie coming he floors it and throws tires off the porch, until the old engine starts to cough. */
const REPO = { way: [[49.7, -49.5], [-51.5, -49.5], [-51.5, 51], [49.7, 51]], r: 15, gap: 11.6 };
class Hauled { // one half of the rig: it carries whoever stands on it
  constructor(g, boxes) { this.g = g; this.x = this.z = this.y = this.yaw = this.da = 0; this.boxes = boxes.map(b => ({ rot: true, spin: this, noCam: true, x0: 0, x1: 0, z0: 0, z1: 0, cx: 0, cz: 0, c: 1, s: 0, ...b })); World.group.add(g); World.solids.push(...this.boxes); }
  put(a, b) {
    this.ox = this.x; this.oz = this.z; const yaw = Math.atan2(a[0] - b[0], a[1] - b[1]); this.da = angDiff(yaw, this.yaw); this.yaw = yaw; this.x = (a[0] + b[0]) / 2; this.z = (a[1] + b[1]) / 2;
    this.g.position.set(this.x, 0, this.z); this.g.rotation.y = yaw; for (const q of this.boxes) turnSolid(q, this.x, this.z, yaw);
  }
  carry(p) { const c = Math.cos(this.da), s = Math.sin(this.da), dx = p.x - this.ox, dz = p.z - this.oz; p.x = this.x + dx * c + dz * s; p.z = this.z - dx * s + dz * c; }
}
function towTruck() {
  const T = new THREE.Group(), c = 0xf0a818, dark = 0x2a2428, chrome = 0xc8ccd4;
  for (const s of [-1.45, 1.45]) for (const z of [-2.2, 2.6]) { bit(CYL(0.85, 0.85, 0.6, 12), dark, s, 0.85, z, T, 0, 0, 1.5708); bit(CYL(0.4, 0.4, 0.66, 8), chrome, s, 0.85, z, T, 0, 0, 1.5708); }
  bit(BOX(3, 0.5, 8), dark, 0, 1.1, 0, T); bit(BOX(3.2, 1.5, 2.6), c, 0, 2, 3, T); bit(BOX(3.2, 2.7, 2.4), c, 0, 2.6, 0.6, T); bit(BOX(3.3, 0.2, 2.6), chrome, 0, 4, 0.6, T); bit(BOX(2.8, 1, 0.1), 0x2a3c4c, 0, 3.2, 1.85, T); for (const s of [-1, 1]) bit(BOX(0.1, 1, 1.6), 0x2a3c4c, s * 1.62, 3.2, 0.6, T);
  bit(BOX(3.2, 0.7, 3.2), c, 0, 1.6, -2.3, T); for (const s of [-1, 1]) { bit(BOX(0.3, 0.3, 4.6), dark, s * 0.6, 3, -2.7, T, 0.55); lit(BOX(0.6, 0.45, 0.1), 0xfff0a0, s * 1.05, 2, 4.34, T); } bit(CYL(0.4, 0.4, 1.6, 8), chrome, 0, 2.4, -1.4, T, 0, 0, 1.5708); bit(BOX(3.4, 0.5, 0.4), chrome, 0, 1.2, 4.4, T); bit(BOX(2, 0.8, 0.1), dark, 0, 2, 4.32, T);
  for (const s of [-1, 1]) lit(BOX(0.7, 0.35, 0.4), s > 0 ? 0xff7020 : 0xffd030, s * 0.8, 4.28, 0.6, T); for (const s of [-1, 1]) neonBoard(['REPO MAN'], 2.3, 0.8, '#2a2428', '#ffd428', s * 1.63, 2.1, 0.6, T, s * 1.5708, false);
  return melt(T);
}
function hauledTrailer() {
  const T = new THREE.Group(), slab = (geo, tex, x, y, z) => { const m = new THREE.Mesh(geo, vmat(tex)); m.position.set(x, y, z); m.castShadow = true; T.add(m); }, D = new THREE.Group();
  slab(boxGeo(5, 3.7, 12, 6), TX.trailer, 0, 3.1, 0); slab(boxGeo(5.4, 0.25, 12.4, 3), TX.tin, 0, 4.98, 0); slab(boxGeo(4.4, 0.3, 2.8, 3), TX.wood, 0, 1.35, -7.4);
  for (const s of [-2.2, 2.2]) for (const z of [-2.6, -0.6]) { bit(CYL(0.7, 0.7, 0.5, 10), 0x2a2428, s, 0.7, z, D, 0, 0, 1.5708); bit(CYL(0.3, 0.3, 0.56, 8), 0xa0a0a8, s, 0.7, z, D, 0, 0, 1.5708); }
  bit(BOX(3.6, 0.4, 13), 0x3a3236, 0, 1.05, 0.4, D); bit(BOX(0.4, 0.3, 3.4), 0x3a3236, 0, 1.2, 7.2, D); for (const s of [-1, 1]) { bit(BOX(0.18, 0.5, 2.6), 0x6a4a2a, s * 2.1, 1.75, -7.4, D); }
  bit(BOX(1.3, 2.4, 0.1), 0x8a3a2a, 0, 2.7, -6.03, D); bit(BOX(0.12, 0.12, 0.12), 0xffd428, 0.45, 2.6, -6.1, D); T.add(melt(D)); return T;
}
function buildRepo() {
  const W = World, R = W.repo = { path: route(REPO.way, REPO.r, true), s: 0, v: 6.5, mood: 'cruise', t: 0, toss: 0, tires: [] }; W.spins = true;
  R.truck = new Hauled(towTruck(), [{ hw: 1.65, l0: -4, l1: -0.7, y0: 0, y1: 2 }, { hw: 1.65, l0: -0.7, l1: 1.9, y0: 0, y1: 4.1 }, { hw: 1.65, l0: 1.9, l1: 4.5, y0: 0, y1: 2.8 }]);
  R.home = new Hauled(hauledTrailer(), [{ hw: 2.6, l0: -6.1, l1: 6.1, y0: 0, y1: 5.1 }, { hw: 2.2, l0: -8.8, l1: -6.1, y0: 0, y1: 1.5 }]);
  addStar(30, 0, 6.7, 0); R.star = W.stars[W.stars.length - 1]; R.star.m.scale.setScalar(0.85); R.s = R.path.len * 0.5; placeRepo(); placeRepo();
}
function placeRepo() { // each half steers along the same road, one behind the other
  const R = World.repo, S = s => R.path.spot(s), h = R.home; R.truck.put(S(R.s + 2.4), S(R.s - 2.4)); h.put(S(R.s - REPO.gap + 3.6), S(R.s - REPO.gap - 3.6)); R.star.m.position.x = h.x + Math.sin(h.yaw) * 3.4; R.star.m.position.z = h.z + Math.cos(h.yaw) * 3.4;
}
const tireGeo = new THREE.TorusGeometry(0.5, 0.26, 6, 11).rotateY(Math.PI / 2); tireGeo.userData.keep = true;
function stepRepo(dt, playing) {
  const W = World, R = W.repo, P = Player, h = R.home; if (!playing) return; R.t += dt; R.toss -= dt;
  const [x, l, y] = inTruck(h, P.pos), aboard = P.ground && P.ground.spin, d = Math.hypot(P.pos.x - h.x, P.pos.z - h.z), chased = !aboard && d < 24 && l < 4, set = m => { R.mood = m; R.t = 0; };
  if (R.mood === 'cruise') { if (chased) { set('floor'); if (!R.seen) { R.seen = true; HUD.toast('REPO MAN! That lid is not his!', 2.5); } honk(0); R.toss = 0.9; } }
  else if (R.mood === 'floor') { if (R.t > 4.8) { set('cough'); Sound.noise(0.5, 300, 0.4); } }
  else if (R.t > 3.6) set('cruise');
  const want = R.mood === 'floor' ? 10.4 : R.mood === 'cough' ? 5.6 : 6.5; R.v += clamp(want - R.v, -7 * dt, 5 * dt); R.s = (R.s + R.v * dt) % R.path.len; placeRepo();
  R.truck.g.position.y = Math.abs(Math.sin(R.s * 1.3)) * 0.06; h.g.rotation.z = Math.sin(R.s * 0.5) * 0.012;
  if (d < 80 && Math.random() < dt * (R.mood === 'cough' ? 16 : 5)) puff(R.truck.x + rand(-1, 1), 4.4, R.truck.z + rand(-1, 1), R.mood === 'cough' ? 0x3a3638 : 0xa8a4a0, 1, 2);
  if (R.mood === 'floor' && R.toss <= 0 && chased && l < -9) { // here, catch
    R.toss = 1.5; const m = new THREE.Mesh(tireGeo, mat(TX.tire)), s = Math.sin(h.yaw), c = Math.cos(h.yaw), a = rand(-1.4, 1.4); m.position.set(h.x - s * 9.4 + c * a, 2.2, h.z - c * 9.4 - s * a); m.rotation.y = h.yaw; W.group.add(m); R.tires.push({ m, vx: -s * 5 + c * a, vz: -c * 5 - s * a, vy: 5, life: 5 }); Sound.jump && Sound.jump();
  }
  for (let i = R.tires.length - 1; i >= 0; i--) { const q = R.tires[i], p = q.m.position; q.life -= dt; q.vy -= 22 * dt; p.x += q.vx * dt; p.z += q.vz * dt; p.y += q.vy * dt; const g = Math.max(terrainAt(p.x, p.z), -3) + 0.75; if (p.y < g) { p.y = g; q.vy = 6; } q.m.rotation.x += dt * 9;
    const dy = p.y - P.pos.y; if (Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 1 && dy < 1.9 && dy > -0.6) { if (P.whipT > 0.08) { Sound.stomp(); puff(p.x, p.y, p.z, 0x3a3638, 8, 5); q.life = 0; } else if (hurtPlayer(1, p.x, p.z)) q.life = 0; }
    if (q.life <= 0) { W.group.remove(q.m); R.tires.splice(i, 1); } }
  // standing in the road
  const [tx, tl, ty] = inTruck(R.truck, P.pos); if (Math.abs(tx) < 2 && tl > 3.6 && tl < 5.6 && ty < 2.3 && !['hang', 'climb'].includes(P.state) && hurtPlayer(2, R.truck.x, R.truck.z)) { const s = Math.sign(tx) || 1; honk(0); P.vel.set(Math.cos(h.yaw) * s * 11 + Math.sin(h.yaw) * 7, 12, -Math.sin(h.yaw) * s * 11 + Math.cos(h.yaw) * 7); }
}

/* ---------- Rat Race ----------
   A rat in the Junction bets he is faster: west, through the Rat Nest, round the long pipe, past the Deep and back up. */
const RACE = { start: [-17.5, 4.6], pace: 6.3, way: [[-17.5, 2], [-24, -1.2], [-66, -1], [-73, 5], [-79, 11.5], [-88, 18], [-93.4, 30], [-96, 58], [-95, 92], [-88, 97], [-74, 95.6], [-36, 98], [-33, 91], [-27.5, 78.5], [-17, 69], [-1.4, 64], [-1.4, 23]],
  marks: [[-55, 0], [-94, 48], [-64, 98], [-24, 74]] };
const inSoup = (x, z) => { const w = waterAt(x, z), g = groundAt(x, 1.2, z, 0.3).h; return w && g < w.y - 0.5 ? w.y - 0.45 : Math.max(g, 0); };
function buildRace() {
  const W = World, [x, z] = RACE.start, m = quadruped(TX.rat, 2, false), Q = W.race = { path: route(RACE.way, 5, false), m, s: 0, t: 0, state: 'wait', mark: 0, anim: 0, n: 0 };
  block(x, 0, z, 3, 1.7, 3, TX.crate, { tile: 3 }); part(BOX(0.5, 0.12, 0.42), TX.red, 0, 0.32, 0.42, m.body); part(BOX(0.46, 0.26, 0.05), TX.white, 0, 0.02, 0.56, m.body); bake(m.body); W.group.add(m.root); m.root.position.set(x, 1.7, z); m.root.rotation.y = 2; W.solids.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.6, z1: z + 0.6, y0: 1.7, y1: 2.6, noCam: true });
  sign(x - 2.6, 4.6, z + 2.2, ['RAT RACE', 'got the guts?'], 3.6, 2); paint(boxGeo(0.25, 4, 0.25, 0), 0x7a5228, x - 2.75, 2, z + 2.3);
  // chequered line across the mouth of the south pipe, and arrows that light up for the race
  for (let i = -7; i <= 7; i++) for (const k of [0, 1]) paint(boxGeo(0.98, 0.9, 0.2, 0), (i + k) & 1 ? 0xf4f0e0 : 0x1c1a20, i, 12.6 + k * 0.9, 22.6);
  const tip = new THREE.Shape([[0, 1.1], [1, 0], [0.42, 0], [0.42, -0.9], [-0.42, -0.9], [-0.42, 0], [-1, 0]].map(p => new THREE.Vector2(...p)));
  const g = [], L = Q.path.len; for (let s = 9; s < L - 6; s += 15) { const a = Q.path.spot(s - 0.5), b = Q.path.spot(s + 0.5), q = new THREE.ShapeGeometry(tip).rotateX(0.8); q.rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])).translate(b[0], 4.2, b[1]); g.push(q); }
  Q.arrows = new THREE.Mesh(THREE.mergeGeometries(g), new THREE.MeshBasicMaterial({ color: 0x9aff40, side: THREE.DoubleSide })); Q.arrows.visible = false; Q.arrows.frustumCulled = false; W.group.add(Q.arrows);
}
function stepRace(dt, playing) {
  const W = World, Q = W.race, P = Player, r = Q.m.root, [sx, sz] = RACE.start; if (!playing || !Q) return; Q.t += dt; const set = s => { Q.state = s; Q.t = 0; }, near = Math.hypot(P.pos.x - sx, P.pos.z - sz);
  const home = () => { r.position.set(sx, 1.7, sz); Q.arrows.visible = false; Q.s = 0; set('wait'); }; let run = 0;
  if (Q.state === 'wait') {
    if (near < 14) r.rotation.y = turnToward(r.rotation.y, Math.atan2(P.pos.x - sx, P.pos.z - sz), 6 * dt); r.position.y = 1.7 + Math.abs(Math.sin(Game.time * 5)) * (near < 9 ? 0.18 : 0);
    if (near < 4.6 && P.pos.y < 4.5 && Q.t > 1) { if (P.whipT > 0.08) { set('count'); Q.n = 3; HUD.toast('YOU ARE ON! 3...', 1); Sound.tone(440, 440, 0.15, 'square', 0.2); } else HUD.toast('"Bet you can\'t beat me round the pipes." Tail whip to race!', 0.3); }
  } else if (Q.state === 'count') {
    r.rotation.y = turnToward(r.rotation.y, -1.9, 8 * dt); const n = 3 - Math.floor(Q.t / 0.8);
    if (near > 9) { HUD.toast('FALSE START! Come back here.', 2); home(); }
    else if (n !== Q.n) { Q.n = n; if (n > 0) { HUD.toast(n + '...', 0.8); Sound.tone(440, 440, 0.15, 'square', 0.2); } else { HUD.toast('GO! Follow the arrows!', 2); Sound.tone(880, 880, 0.4, 'square', 0.22); Q.mark = 0; Q.s = 0; Q.arrows.visible = true; set('run'); } }
  } else if (Q.state === 'run') {
    run = 1; Q.s += RACE.pace * Math.min(1, Q.t * 1.5) * dt; const a = Q.path.spot(Q.s), b = Q.path.spot(Q.s + 0.8); r.position.set(a[0], Q.s < 2 ? lerp(1.7, inSoup(...a), Q.s / 2) : inSoup(...a), a[1]); r.position.y += Math.abs(Math.sin(Q.anim * 0.5)) * 0.15; if (Q.s < Q.path.len - 1) r.rotation.y = turnToward(r.rotation.y, Math.atan2(b[0] - a[0], b[1] - a[1]), 9 * dt); if (Math.random() < dt * 9) puff(a[0], 1, a[1], 0xb3ab2c, 1, 2.5);
    const k = RACE.marks[Q.mark]; if (k && Math.hypot(P.pos.x - k[0], P.pos.z - k[1]) < 13) { Q.mark++; Sound.cap(); }
    if (Math.abs(P.pos.x) < 7 && P.pos.z < 25 && P.pos.z > 15 && P.pos.y < 13 && Q.t > 3) {
      if (Q.mark === RACE.marks.length) { W.enemyStar(31, 0, 3.4, 17, 'YOU BEAT HIM! A bet is a bet.'); Q.arrows.visible = false; set('won'); }
      else if (Q.t > 8 && !Q.told) { Q.told = true; HUD.toast('No shortcuts! Follow the arrows.', 2.5); }
    }
    if (Q.state === 'run' && Q.s >= Q.path.len) { HUD.toast('TOO SLOW! "Rematch any time, cap boy."', 3.5); Sound.hiss(); set('lost'); Q.arrows.visible = false; }
  } else if (Q.state === 'lost') { r.position.y = inSoup(r.position.x, r.position.z) + Math.abs(Math.sin(Game.time * 8)) * 0.4; if (Q.t > 3.5) { puff(r.position.x, 1.5, r.position.z, 0xb3ab2c, 10, 4); Q.told = false; home(); } }
  else if (Q.s < Q.path.len) { run = 0.6; Q.s += 5 * dt; const a = Q.path.spot(Q.s); r.position.set(a[0], inSoup(...a), a[1]); }
  Q.anim += dt * 17 * run; Q.m.legs.forEach((l, i) => l.rotation.x = Math.sin(Q.anim + (i % 3 ? Math.PI : 0)) * 0.8 * run); Q.m.tail.rotation.y = Math.sin(Game.time * 7) * 0.5; r.visible = Math.hypot(P.pos.x - r.position.x, P.pos.z - r.position.z) < 75;
}
