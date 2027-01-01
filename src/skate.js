/* =====================================================================
   THE LID: a magic trash can lid he rides like a skateboard.
   Items live in cans: itemCan(x, z) puts one anywhere: it looks and pays like any other can, and the lid pops out with the caps.
// Crash and that lid is gone. Only a can with .refill set gets another (a mission that needs it). Ramps: quarterPipe(). Anything in World.wires or on a ramp's lip can be ground.
   ===================================================================== */
const SK = { g: 24, pipeG: 8, cruise: 12, push: 17, tuck: 21, max: 24, pump: 17.5, launch: 21, capLimit: 50 };
const MOVES = {   // by stick: none, left, right, up, down. [name, seconds, rolls, turns, tumbles]
  flip: [['LID FLIP', 0.42, 1, 0, 0], ['BIN SPIN', 0.42, 0, 1, 0], ['DUMPSTER FLIP', 0.6, 2, 0, 0], ['TRASH TUMBLE', 0.52, 0, 0, 1], ['RACCOON ROLL', 0.58, 1, 1, 0]],
  grab: ['RIM GRAB', 'STINK GRAB', 'TAIL TUG', 'SUPER LID', 'BELLY SCRATCH'], grind: ['RAIL SCRAPE', 'GARBAGE GRIND', 'LID SLIDE', 'NOSE PICK', 'TAIL DRAG'],
  lip: ['LID STALL', 'LID STALL', 'LID STALL', 'DUMPSTER STAND', 'TAIL HANG']
};
const stickWay = () => { const x = Input.moveX, y = Input.moveY; return Math.hypot(x, y) < 0.5 ? 0 : Math.abs(x) > Math.abs(y) ? (x < 0 ? 1 : 2) : y > 0 ? 3 : 4; };
const PAYOUT = [0, 1, 4, 8, 13, 20];

/* ---------- the board ---------- */
const lidBoard = new THREE.Group(); lidBoard.visible = false; scene.add(lidBoard);
TX.lidRide = canvasTex(256, 256, g => { // the golden lid with a thin pair of racing stripes from nose to tail, broken by the face
  paintLid(g, 256); for (const x of [116, 134]) for (const [a, b] of [[14, 62], [208, 243]]) { g.fillStyle = '#fff6d8'; g.fillRect(x - 1.5, a, 11, b - a); g.fillStyle = '#c4241c'; g.fillRect(x, a, 8, b - a); }
}, false);
const lidTailGeo = [0, 1, 2, 3].map(i => { const a = [0.1, 0.115, 0.105, 0.075][i], g = new THREE.CylinderGeometry(a, a * 0.95, 0.17, 7).rotateX(Math.PI / 2).translate(0, 0, -0.08); g.userData.keep = true; return g; }), lidTailMat = [flat(0x8a8d96), flat(0x24222a)];
function lidModel() {
  const g = new THREE.Group(), m = new THREE.Mesh(lidGeo, new THREE.MeshPhongMaterial({ map: TX.lidRide, emissiveMap: TX.lidRide, emissive: 0xa89060, specular: 0xfff0b0, shininess: 45 })); m.rotation.set(-Math.PI / 2, 0, Math.PI); m.scale.set(0.76, 0.82, 0.42); m.castShadow = true; g.add(m);
  const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffb020, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(3.6); g.add(q); g.userData.glow = q;
  let p = g; const tail = g.userData.tail = lidTailGeo.map((o, i) => { const j = new THREE.Group(); j.position.set(0, 0, i ? -0.155 : -0.9); j.add(new THREE.Mesh(o, lidTailMat[i % 2])); p.add(j); p = j; return j; }); tail[0].rotation.x = 0.5; return g;
}
let boardGlow = null, boardTail = null;

/* ---------- items in cans ---------- */
function itemCan(x, z, y, kind = 'lid') {
  addCan(x, z, y); const W = World, can = W.cans[W.cans.length - 1], it = { can, kind, drop: null, refill: false, refills: 0 }; paintCan(can, kind); (W.items = W.items || []).push(it); W.trickCaps = 0; W.trickLife = false; return it;
}
function dropBoard(it, x, y, z) { it.drop = lootModel(it.kind); it.drop.position.set(x, y + 0.9, z); it.drop.userData.y = y + 0.9; it.drop.userData.wait = 0.5; World.group.add(it.drop); }
function stepItems(dt, playing) {
  const W = World, P = Player; if (!W.items) return;
  for (const it of W.items) {
    if (it.bare) { if (!it.drop && !(P.sip === it && buzzing())) { dropBoard(it, it.can.x, it.can.y, it.can.z); it.drop.userData.wait = 0; } }
    else if (!it.can.live && !it.used) { it.used = true; if (it.refills++) for (const c of W.caps.slice(-5)) c.free = true; Sound.appear();   // caps from a refill heal, but the hundred has to be earned
      dropBoard(it, it.can.x, it.can.y, it.can.z); }
    if (it.drop) { const d = it.drop, u = d.userData; u.wait -= dt; d.rotation.y += dt * 3; d.rotation.z = 0.45; d.position.y = u.y + Math.sin(Game.time * 3) * 0.12;
      if (playing && u.wait < 0 && !P.sk && ['ground', 'air', 'slide', 'dive', 'rollout', 'swim'].includes(P.state) && Math.hypot(P.pos.x - d.position.x, P.pos.z - d.position.z) < 1.5 && Math.abs(P.pos.y + 0.8 - d.position.y) < (P.state === 'swim' ? 2.6 : 1.8)) { W.group.remove(d); it.drop = null; if (it.kind === 'lid') { P.item = null; W.board = it; mount(); } else if (it.kind === 'rabid') chug(it); else takeItem(it); } }
    else if (it.refill && it.used && W.board !== it && P.item !== it && !(P.sip === it && buzzing())) { if (Math.hypot(P.pos.x - it.can.x, P.pos.z - it.can.z) > 2.5) { it.used = false; it.can.live = true; W.group.add(it.can.g); W.solids.push(it.can.solid); puff(it.can.x, it.can.y + 1, it.can.z, 0xffe080, 12, 5); } }
  }
}

/* ---------- on and off ---------- */
function mount() {
  const P = Player, v = Math.max(6, Math.hypot(P.vel.x, P.vel.z)), w = P.state === 'swim' && waterAt(P.pos.x, P.pos.z); if (w) { P.pos.y = w.y + 0.1; P.under = false; P.pitch = 0; splash(P.pos.x, w.y, P.pos.z, 8); } P.set('skate'); P.jumpType = ''; P.whipT = 0; P.crouching = false; P.ground = null; P.skid = 0;
  P.sk = { mode: 'air', v, spin: 0, stance: 0, trick: null, combo: [], grace: 0, atk: 0, bal: 0, charge: 0, grab: 9, flip: 9, grind: 9, up: 9, down: 9, man: 9, slide: 9, slideT: 0, kick: 0, lean: 0, n: new V3(0, 1, 0), f: new V3(Math.sin(P.yaw), 0, Math.cos(P.yaw)), dead: 0, roll: 0 }; P.vel.set(Math.sin(P.yaw) * v, 4, Math.cos(P.yaw) * v);
  if (!lidBoard.children.length) { const m = lidModel(); m.remove(m.userData.glow); boardGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: haloTex, color: 0xffb020, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); boardGlow.position.y = -0.07; boardGlow.scale.setScalar(3); m.add(boardGlow); boardTail = m.userData.tail; lidBoard.add(m); }
  P.sk.dead = deadCount(); Sound.appear(); Sound.double();
  HUD.toast(Input.pad ? 'A ollie, X flip, B grab, Y grind, LB / RB spin, LT / RT slide or cross ramps, BACK hop off' : 'SPACE ollie, J flip, K grab, L grind, Q / R spin, SHIFT slide or cross ramps, X hop off', 7);
}
function unmount() { const P = Player; P.sk = null; reggie.body.rotation.order = 'XYZ'; reggie.body.position.x = 0; reggie.head.rotation.x = 0; for (const l of reggie.legs) l.visible = true; skLegs.visible = false; spray.visible = false; lidBoard.visible = false; $('bal').style.display = 'none'; HUD.last = ''; }
function hopOff() { const P = Player, S = P.sk, it = World.board; if (S.combo.length) payOut(); World.board = null; unmount(); if (it) { const g = skFloor(P.pos.x, P.pos.y, P.pos.z).h; if (g > P.pos.y - 6) { dropBoard(it, P.pos.x, g, P.pos.z); it.drop.userData.wait = 1.2; } } P.set('air'); P.jumpType = 'single'; P.airT = 0; P.vel.y = 8; P.vel.x *= 0.5; P.vel.z *= 0.5; Sound.jump(); }
function bail(why, dmg = 1) {
  const P = Player; if (!P.sk) return; const it = World.board; World.board = null; const c = P.sk.combo.length; unmount(); Sound.crash(); Sound.hurt(); HUD.hurt(); Cam.shake = 0.35; puff(P.pos.x, P.pos.y + 0.4, P.pos.z, 0xffd040, 22, 9); puff(P.pos.x, P.pos.y + 0.6, P.pos.z, 0xc87818, 10, 6);
  if (!buzzing()) P.health = Math.max(0, P.health - dmg); P.vel.set(P.vel.x * 0.55, 7, P.vel.z * 0.55); P.set('hurt'); P.jumpType = ''; P.whipT = 0; P.invuln = 1.6; HUD.trickText(why + (c ? ' Combo lost!' : ''), 2); if (P.health <= 0) { Game.die(); return; }
}

/* ---------- combos ---------- */
const deadCount = () => World.enemies.reduce((n, e) => n + (e.dead ? 1 : 0), 0);
function addTrick(name) {
  const S = Player.sk; S.combo.push(name); S.grace = 0.45; S.atk = 0.3; const L = S.combo.slice(-3); Sound.tone(420 + S.combo.length * 90, 620 + S.combo.length * 110, 0.12, 'triangle', 0.2);
  HUD.trickText((S.combo.length > 3 ? '... ' : '') + L.join(' + ') + (S.combo.length > 1 ? '   x' + S.combo.length : ''), 2);
}
function payOut() { // landed it: bottlecaps, and once a visit a life for six different tricks in one go
  const P = Player, S = P.sk, W = World, uniq = new Set(S.combo).size, worth = Math.min(5, Math.floor(uniq + (S.combo.length - uniq) * 0.34)), n = PAYOUT[worth]; S.combo = [];
  const turn = rand(0, 6.28); for (let i = 0; i < n; i++) { const c = addCap(P.pos.x, P.pos.z, P.pos.y + 1), a = turn + i / n * 6.283; c.m.position.set(P.pos.x, P.pos.y + 1.2, P.pos.z); c.v = new V3(Math.cos(a) * 4 + P.vel.x, 9 + (i % 3) * 1.6, Math.sin(a) * 4 + P.vel.z); c.wait = 0.4 + i * 0.03; c.lure = true; c.free = W.trickCaps++ >= SK.capLimit; }
  S.v = Math.min(SK.max, S.v + uniq * 0.8);
  if (uniq >= 6 && !W.trickLife) { W.trickLife = true; Game.lives++; Sound.fanfare(); lifePop(P.pos); HUD.trickText('SICK! ' + uniq + ' different tricks. EXTRA LIFE!', 3.5); }
  else { Sound.cap(); if (worth >= 3) { Sound.double(); HUD.trickText(worth >= 5 ? 'JACKPOT!  x' + uniq : 'CLEAN!  x' + uniq, 1.8); } }
}
function lifePop(p) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 5, 0, 6.283, 0, Math.PI / 2), flat(0x1c1a22)), b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.6), flat(0x1c1a22)), c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.06), flat(0xd4302a)); b.position.set(0, 0.04, 0.75); c.position.set(0, 0.28, 0.56); c.rotation.x = -0.4; g.add(a, b, c); g.position.set(p.x, p.y + 2, p.z); World.group.add(g); const t0 = Game.time; World.movers.push({ update: t => { const k = t - t0; if (k > 1.8) { g.visible = false; return; } g.position.set(Player.pos.x, Player.pos.y + 2.2 + Math.sin(Math.min(1, k) * 1.57) * 1.6, Player.pos.z); g.rotation.y = k * 7; } }); }
function lureCaps(dt) { let old = false; for (const c of World.caps) if (c.lure) { if (!c.live) { old = true; continue; } if (c.wait <= 0) { c.v = null; const p = c.m.position, q = Player.pos, k = Math.min(1, (6 - c.wait * 6) * dt); c.wait -= dt; p.x += (q.x - p.x) * k; p.y += (q.y + 0.8 - p.y) * k; p.z += (q.z - p.z) * k; } } if (old) World.caps = World.caps.filter(c => c.live || !c.lure); }

/* ---------- quarter pipes ----------
   (x, z) is the middle of the lip, n points out of the ramp. Riding one is done on the exact curve, not on the collision boxes. */
function quarterPipe(x, z, nx, nz, hw, R, o = {}) {
  const W = World, deep = o.deck || 3.4, tex = o.tex || TX.wood, y0 = o.y === undefined ? terrainAt(x + nx * R, z + nz * R) : o.y, p = { x, z, nx, nz, hw, R, y0, deck: deep, yaw: Math.atan2(-nx, -nz) }; p.rx = -Math.cos(p.yaw); p.rz = Math.sin(p.yaw);
  const cut = p.notch = o.notch;       // { w, d }: a channel sawn through the middle of the lip, w to either side, down to where the curve is d from the edge
  p.d = (X, Z) => (X - x) * nx + (Z - z) * nz; p.u = (X, Z) => (X - x) * p.rx + (Z - z) * p.rz; p.h = d => R - Math.sqrt(Math.max(0, R * R - (R - d) ** 2)); p.has = (X, Z) => { const d = p.d(X, Z), u = Math.abs(p.u(X, Z)); return d >= 0 && d < R && u <= hw && !(cut && u < cut.w && d < cut.d); };
  const wide = cut ? [[-hw, -cut.w], [cut.w, hw]] : [[-hw, hw]];
  if (!W.ramps) { W.ramps = []; const land = W.terrain; W.terrain = (X, Z) => { let h = land(X, Z); for (const q of W.ramps) if (q.has(X, Z)) h = Math.max(h, q.y0 + q.h(q.d(X, Z))); return h; }; } W.ramps.push(p);
  for (const [a, b] of wide) W.wires.push({ x0: x + p.rx * b, z0: z + p.rz * b, x1: x + p.rx * a, z1: z + p.rz * a, y: y0 + R, lip: p });
  const box = (d0, d1, h) => { for (const [a, b] of cut && d0 < cut.d - 0.01 ? wide : [[-hw, hw]]) { const X = [x + nx * d0 + p.rx * a, x + nx * d1 + p.rx * b], Z = [z + nz * d0 + p.rz * a, z + nz * d1 + p.rz * b]; W.solids.push({ x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), y0: y0 - 1, y1: y0 + h, noCam: true }); } };
  box(-deep, 0, R); for (let i = 0; i < 9; i++) { const d = (i + 1) * R / 10; box(i * R / 10, d, p.h(d) - 0.03); }
  const at = (u, d, h) => [x + p.rx * u + nx * d, y0 + h, z + p.rz * u + nz * d], pos = [], uv = [], N = 14, quad = (a, b, c, e, U) => { [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [e, 3]].forEach(([q, k]) => { pos.push(...q); uv.push(...U[k]); }); };
  const am = cut ? Math.asin(1 - cut.d / R) : 0, ang = i => cut ? i <= 5 ? am * i / 5 : am + (Math.PI / 2 - am) * (i - 5) / (N - 5) : i / N * Math.PI / 2;
  for (let i = 0; i < N; i++) { const a = ang(i), b = ang(i + 1), A = [R - R * Math.sin(a), R - R * Math.cos(a)], B = [R - R * Math.sin(b), R - R * Math.cos(b)]; for (const [l, r] of cut && i >= 5 ? wide : [[-hw, hw]]) quad(at(l, ...A), at(r, ...A), at(r, ...B), at(l, ...B), [[l / 3, a * R / 3], [r / 3, a * R / 3], [r / 3, b * R / 3], [l / 3, b * R / 3]]); for (const s of [-hw, hw]) quad(at(s, ...A), at(s, ...B), at(s, B[0], 0), at(s, A[0], 0), [[A[0] / 3, A[1] / 3], [B[0] / 3, B[1] / 3], [B[0] / 3, 0], [A[0] / 3, 0]]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, color: o.color || 0xffe2b8 })); m.receiveShadow = m.castShadow = true; W.group.add(m);
  const long = Math.abs(nx) > 0.5; for (const [l, r] of wide) { const w = r - l, c = at((l + r) / 2, -deep / 2, R / 2); deco(boxGeo(long ? deep : w, R, long ? w : deep, 3), tex, ...c); const lip = new THREE.CylinderGeometry(0.13, 0.13, w, 8).rotateX(Math.PI / 2); if (!long) lip.rotateY(Math.PI / 2); paint(lip, 0xe8ecf4, ...at((l + r) / 2, 0.02, R)); } return p;
}
/* ---------- bowls ----------
   A pool sunk into flat ground: two round ends joined by straight sides, a full quarter circle deep all the way round, and a sloping channel out of the +x end to roll in and out of.
   One ramp that turns: aim() faces it at wherever he is, and then everything the straight ramps do works here too. Put its height into the level's terrain with bowl.floor(x, z). */
function bowl(x0, x1, z, rc, R, w, run) {
  const q = { x: 0, z: 0, nx: 1, nz: 0, rx: 0, rz: 1, hw: 99, R, y0: -R, yaw: 0, deck: 3, xe: x1 + rc - R + run }, xs = x1 + rc - R, near = X => clamp(X, x0, x1);
  q.d = (X, Z) => rc - Math.hypot(X - near(X), Z - z); q.h = d => R - Math.sqrt(Math.max(0, R * R - (R - d) ** 2)); q.u = (X, Z) => (X - q.x) * q.rx + (Z - q.z) * q.rz;
  q.gap = (X, Z) => X > x1 && Math.abs(Z - z) < w; q.has = (X, Z) => { const d = q.d(X, Z); return d >= 0 && d < R && !q.gap(X, Z); };
  q.bend = (X, Z) => X > x0 && X < x1 ? 0 : 1 / Math.max(1.5, Math.hypot(X - near(X), Z - z));
  q.aim = (X, Z) => { const c = near(X), dx = X - c, dz = Z - z, r = Math.hypot(dx, dz) || 1; q.nx = -dx / r; q.nz = -dz / r; q.x = c + dx / r * rc; q.z = z + dz / r * rc; q.yaw = Math.atan2(-q.nx, -q.nz); q.rx = -Math.cos(q.yaw); q.rz = Math.sin(q.yaw); };
  const slope = X => -R * clamp((q.xe - X) / run, 0, 1);
  q.floor = (X, Z) => { if (X < x0 - rc || X > q.xe || Math.abs(Z - z) > rc) return 0; if (q.gap(X, Z)) return slope(X); const d = q.d(X, Z); return d < 0 ? 0 : d >= R ? -R : q.h(d) - R; };
  // the outline at depth d, starting and ending at the channel
  const ring = d => { const r = rc - d, a0 = Math.asin(Math.min(1, w / r)), P = [], arc = (cx, a, b, n) => { for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n); P.push([cx + Math.cos(t) * r, z + Math.sin(t) * r]); } }; arc(x1, a0, Math.PI / 2, 8); arc(x0, Math.PI / 2, Math.PI * 1.5, 20); arc(x1, Math.PI * 1.5, Math.PI * 2 - a0, 8); return P; };
  const N = 9, rows = Array.from({ length: N + 1 }, (_, i) => { const a = i / N * Math.PI / 2; return { y: -R * Math.cos(a), P: ring(R - R * Math.sin(a) + 0.0001), a }; }), pos = [], uv = [], nor = [], n0 = rows[N].P.length, run0 = [0]; for (let i = 1; i < n0; i++) run0.push(run0[i - 1] + Math.hypot(rows[N].P[i][0] - rows[N].P[i - 1][0], rows[N].P[i][1] - rows[N].P[i - 1][1]));
  for (let j = 0; j < N; j++) for (let i = 0; i < n0 - 1; i++) for (const [J, I] of [[j, i], [j + 1, i], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j, i + 1]]) { const k = rows[J], p = k.P[I], c = near(p[0]), dx = p[0] - c, dz = p[1] - z, r = Math.hypot(dx, dz) || 1; pos.push(p[0], k.y, p[1]); nor.push(-dx / r * Math.sin(k.a), Math.cos(k.a), -dz / r * Math.sin(k.a)); uv.push(run0[I] / 34, k.a / 1.5708); }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.bowl, side: THREE.DoubleSide })); m.receiveShadow = true; World.group.add(m);
  // bottom, channel, its two side walls
  const low = ring(R - 0.0001), f = new THREE.ShapeGeometry(new THREE.Shape([...low, [xs, z - w], [xs, z + w]].map(p => new THREE.Vector2(p[0], -p[1])))).rotateX(-Math.PI / 2), fu = f.attributes.uv, fp = f.attributes.position; for (let i = 0; i < fu.count; i++) fu.setXY(i, fp.getX(i) / 6, fp.getZ(i) / 6); paintTex(f, TX.smooth, 0, -R, 0, 0.82);
  paintTex(quadGeo([[xs, 0, z - w], [q.xe, R, z - w], [q.xe, R, z + w], [xs, 0, z + w]], [0, 1, 0], [[0, 0], [2, 0], [2, 1], [0, 1]]), TX.smooth, 0, -R, 0, 0.9);
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const a = lerp(xs - 1, q.xe, i / 14), b = lerp(xs - 1, q.xe, (i + 1) / 14), top = X => { const d = rc - Math.hypot(Math.max(0, X - x1), w); return d < 0 ? 0 : d >= R ? -R : q.h(d) - R; }, A = [Math.max(slope(a), -R), top(a)], B = [Math.max(slope(b), -R), top(b)]; if (A[1] - A[0] > 0.02 || B[1] - B[0] > 0.02) addStatic(quadGeo([[a, A[0], z + s * w], [b, B[0], z + s * w], [b, B[1], z + s * w], [a, A[1], z + s * w]], [0, 0, -s], [[a / 6, 0], [b / 6, 0], [b / 6, 0.7], [a / 6, 0.7]], 0.8), vmat(TX.smooth)); }
  // the metal edge: short straight bits he can grind right round
  const L = rows[N].P; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.1) continue; ledgeLine(a[0], a[1], b[0], b[1], 0.1); World.lines[World.lines.length - 1].bowl = q; paint(new THREE.CylinderGeometry(0.16, 0.16, l + 0.1, 6).rotateX(Math.PI / 2), 0xe4e9f2, (a[0] + b[0]) / 2, 0.02, (a[1] + b[1]) / 2, Math.atan2(dx, dz)); }
  q.hole = [...L, [q.xe, z - w], [q.xe, z + w]]; return q;
}
function paintTex(g, tex, x, y, z, shade) { const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(shade), 3)); g.translate(x, y, z); addStatic(g, vmat(tex)); }
// a handrail down some steps
function slopeRail(x0, z0, y0, x1, z1, y1, h = 0.9) { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), l = Math.hypot(L, y1 - y0); (World.lines = World.lines || []).push({ x0, z0, x1, z1, y: y0 + h, rise: y1 - y0, drawn: true }); paint(boxGeo(0.2, 0.16, l, 0).rotateX(-Math.atan2(y1 - y0, L)).rotateY(a), 0xffc828, (x0 + x1) / 2, (y0 + y1) / 2 + h - 0.08, (z0 + z1) / 2); for (const t of [0.05, 0.5, 0.95]) paint(boxGeo(0.14, h, 0.14, 0), 0x50545e, lerp(x0, x1, t), lerp(y0, y1, t) + h / 2 - 0.1, lerp(z0, z1, t)); }
function skateRail(x0, z0, x1, z1, h) { const y = Math.max(terrainAt(x0, z0), terrainAt(x1, z1)) + h, len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); World.wires.push({ x0, z0, x1, z1, y }); paint(boxGeo(0.2, 0.14, len, 0).rotateY(a), 0xffc828, (x0 + x1) / 2, y - 0.07, (z0 + z1) / 2); for (const t of [0.06, 0.5, 0.94]) paint(boxGeo(0.14, h, 0.14, 0), 0x50545e, lerp(x0, x1, t), y - h / 2 - 0.1, lerp(z0, z1, t)); }

/* ---------- riding ---------- */
function rideSkate(dt) {
  const P = Player, S = P.sk, I = Input, W = World; if (I.pressed.drop) { hopOff(); return; }
  const water = W.waters.length && waterAt(P.pos.x, P.pos.z); if (water && water.y - P.pos.y > 0.7) { sinkLid(water); return; }
  for (const k of ['flip', 'grab', 'grind', 'up', 'down', 'man', 'slide']) S[k] += dt; S.kick -= dt; S.slideT = Math.max(0, S.slideT - dt); if (I.pressed.slide || (!I.pad && I.pressed.crouch)) S.slide = 0; if (I.pressed.attack && !I.pressed.grind) S.flip = 0; if (I.pressed.grab) S.grab = 0; if (I.pressed.grind) S.grind = 0;
  S.haul = I.moveY < -0.6 ? (S.down > 0.1 ? 0 : S.haul || 0) + dt : S.haul || 0; if (I.moveY > 0.6) S.up = 0; if (I.moveY < -0.6) S.down = 0; if (S.up < 0.25 && S.down < 0.25 && S.up !== S.down && !(S.up < S.down && S.haul > 0.3)) { S.man = 0; S.nose = S.up < S.down; }   // flick up and down: balance on the edge
  S.atk -= dt; if (I.pressed.jump) S.charge = 0.001; let pop = 0; if (S.charge > 0) { if (I.jumpHeld) { S.charge += dt; if (S.charge >= 0.45 && S.charge - dt < 0.45) { S.full = 0.25; Sound.tone(1100, 1500, 0.07, 'triangle', 0.14); } } else { S.snap = 0.2; pop = 9.2 + 4.6 * clamp(S.charge / 0.45, 0, 1); S.charge = 0; } }
  const d = deadCount(); if (d > S.dead) { for (let i = S.dead; i < d; i++) addTrick('BONK'); if (S.mode === 'air' || S.mode === 'vert') P.vel.y = Math.max(P.vel.y, 7); } S.dead = d;
  S.lean += (I.moveX - S.lean) * Math.min(1, 9 * dt);
  if (S.mode === 'ground') skateGround(dt, pop); else if (S.mode === 'pipe') skatePipe(dt, pop); else if (S.mode === 'grind') skateGrind(dt, pop); else if (S.mode === 'lip') skateLip(dt, pop); else skateAir(dt);
  if (P.state !== 'skate' || !P.sk) return;
  const wobbly = S.mode === 'grind' || S.mode === 'lip' || S.manual; if (S.trick || wobbly || S.atk > 0 || (S.spin && I.spin)) P.whipT = 0.12; else P.whipT = 0;   // any trick hits like a tail whip
  $('bal').style.display = wobbly ? 'block' : 'none'; $('bal').className = S.manual ? 'tall' : ''; if (wobbly) $('needle').style.left = 50 + S.bal * 46 + '%';
  if (W.kill ? W.kill(P.pos) : P.pos.y < -5 && Game.where === 'level') { unmount(); W.board = null; Game.die(true); }
}
// tap a trigger as he lands: the lid whips round, and the combo stays alive long enough to flick into a manual
function whipLid() {
  const P = Player, S = P.sk; if (S.slide > 0.3 || S.slideT > 0.1 || S.manual) return; S.slide = 9; S.slideT = 0.45; S.stance += Math.PI; Sound.noise(0.28, 1500, 0.2); Sound.tone(620, 340, 0.2, 'sawtooth', 0.05); puff(P.pos.x, P.pos.y + 0.1, P.pos.z, S.wet ? 0xe8fbff : 0xd8d0c0, 7, 4);
  if (S.combo.length && !S.whipped) { S.whipped = true; S.grace = 1.1; addTrick('LID WHIP'); } else S.v *= 0.94;
}
function skFloor(x, y, z) { const g = groundAt(x, y, z), w = World.waters.length && waterAt(x, z); return w && w.y > g.h && y > w.y - 0.7 ? { h: w.y, s: null, wet: true } : g; }   // the lid skims water like a road
function sinkLid(w) { const P = Player, it = World.board; World.board = null; unmount(); if (it) { dropBoard(it, P.pos.x, w.y, P.pos.z); it.drop.userData.wait = 2; } P.set('air'); P.jumpType = 'fall'; P.airT = 1; P.vel.y = -2; splash(P.pos.x, w.y, P.pos.z, 10); }
function skateGround(dt, pop) {
  whipLid();
  const P = Player, S = P.sk, I = Input, W = World, was = P.pos.y;
  if (S.manual) { S.manT += dt; S.bal += (S.bal * (0.55 + S.manT * 0.12) + S.tip) * dt + I.moveY * 1.9 * clamp((S.manT - 0.15) * 4, 0, 1) * dt;   // the flick that started it does not tip him
    S.v = Math.max(5, S.v - dt); S.grace = 0.45; if (Math.abs(S.bal) > 1) { bail('Tipped over!'); return; } if (S.manT > 6 || S.v <= 5) S.manual = false; }
  else {
    const tuck = S.charge > 0.08, top = tuck ? SK.tuck : I.moveY > 0.2 ? SK.push : SK.cruise; if (I.moveY < -0.3) S.v = Math.max(0, S.v - 24 * dt); else if (S.v < top && (S.v > 1 || tuck || I.moveY > 0.2)) S.v = Math.min(top, S.v + (tuck ? 17 : 13) * dt); else if (S.v > top) S.v -= 2.6 * dt;
    if (S.v > 4 && S.v < SK.pump && I.moveY > -0.3 && rampAhead()) S.v = Math.min(SK.pump, S.v + 30 * dt);   // he sees it coming and digs in
    S.fresh = (S.fresh || 0) - dt; if (S.combo.length || S.fresh > 0) { if (S.man < 0.35 || S.keep) { S.keep = false; S.man = 9; S.manual = true; S.manT = 0; S.bal = 0; S.tip = Math.random() < 0.5 ? -0.16 : 0.16; addTrick(S.nose ? 'TIPPY TOES' : 'TIPPY LID'); } else if ((S.grace -= dt) <= 0 && S.combo.length) payOut(); }
  }
  P.yaw -= I.moveX * (S.manual ? 1.2 : 2.9 - S.v * 0.05) * dt; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), sl = slopeAt(P.pos.x, P.pos.z), onLand = !P.ground && !S.wet; if (onLand && !S.onPipe) S.v = clamp(S.v - (sl.x * fx + sl.z * fz) * 11 * dt, 0, SK.max);
  if (S.wet) { if (S.v < 3.5) { sinkLid({ y: P.pos.y }); return; } const k = S.kick <= 0 && wakeHit(P.pos.x, P.pos.z, fx, fz); if (k) { S.kick = 0.8; P.vel.set(fx * S.v, (6 + S.v * 0.3) * k * (S.charge > 0.08 ? 1.25 : 1), fz * S.v); S.charge = 0; S.snap = 0.2; splash(P.pos.x, P.pos.y, P.pos.z, 8); Sound.whip(); takeOff(); addTrick('WAKE POP'); return; } }
  if (pop) { if (S.wet) splash(P.pos.x, P.pos.y, P.pos.z, 5); P.vel.set(fx * S.v, pop + clamp(S.climb || 0, 0, 5), fz * S.v); takeOff(); Sound.jump(); return; }
  const n = Math.max(1, Math.ceil(S.v * dt / 0.18)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const ox = P.pos.x, oz = P.pos.z; P.pos.x += fx * S.v * h; P.pos.z += fz * S.v * h; if (bowlWall()) return; const bank = bankWall(ox, oz); if (bank) { if (!hitWall(bank)) return; break; } const q = pipeAt(P.pos); if (q && P.pos.y > q.y0 + q.R - 0.6 && q.d(P.pos.x, P.pos.z) < 1.4) { dropIn(q, fx, fz); return; } if (q && P.pos.y < q.y0 + q.h(q.d(P.pos.x, P.pos.z)) + 0.6) { enterPipe(q, -(fx * q.nx + fz * q.nz) * S.v, (fx * q.rx + fz * q.rz) * S.v); return; }
    const w = pushOut(P.pos, CFG.radius, CFG.height), curb = W.touch && !W.touch.rot && !W.touch.ramp ? W.touch.y1 - P.pos.y : 9;
    if (w && S.wet && curb < 1.3) { P.pos.y += curb + 0.03; P.pos.x += fx * 0.3; P.pos.z += fz * 0.3; P.vel.set(fx * S.v, 5, fz * S.v); splash(P.pos.x, P.pos.y - curb, P.pos.z, 6); takeOff(); return; }   // hops out over a low edge
    if (w && !hitWall(w)) return;
    for (const c of W.poles) if (P.pos.y >= c.y0 - 0.5 && P.pos.y < c.y1 - 0.5 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < c.r + 0.35) { const k = Math.hypot(P.pos.x - c.x, P.pos.z - c.z) || 1; if (!hitWall({ x: (P.pos.x - c.x) / k, z: (P.pos.z - c.z) / k })) return; pushAway(P.pos, c, c.r + 0.36); }
    const g = skFloor(P.pos.x, P.pos.y, P.pos.z); if (g.h >= P.pos.y - 0.5) { P.pos.y = g.h; P.ground = g.s; S.wet = !!g.wet; } else { P.vel.set(Math.sin(P.yaw) * S.v, clamp(S.climb || 0, 0, 8), Math.cos(P.yaw) * S.v); takeOff(); return; }
  }
  S.climb = lerp(S.climb || 0, (P.pos.y - was) / dt, 0.3); P.vel.set(Math.sin(P.yaw) * S.v, 0, Math.cos(P.yaw) * S.v);
  const s2 = onLand && !P.ground && !S.wet ? slopeAt(P.pos.x, P.pos.z) : { x: 0, z: 0 }, l = Math.hypot(s2.x, 1, s2.z); S.n.set(-s2.x / l, 1 / l, -s2.z / l); S.f.set(Math.sin(P.yaw), 0, Math.cos(P.yaw));
  if (S.v > 3) { S.roll -= dt * S.v; if (S.roll < 0) { S.roll = 2.2; S.wet ? Sound.noise(0.22, 2600, 0.06) : Sound.noise(0.16, 260 + S.v * 16, 0.07); } }
  if (S.wet) wakeMark(P.pos.x, P.pos.y, P.pos.z, fx, fz);
}
// a bank too steep to ride up is a wall: back to where he was, and turned along it
function bankWall(x, z) { const P = Player; if (terrainAt(P.pos.x, P.pos.z) < P.pos.y + CFG.step - 0.02) return null; const b = pipeAt(P.pos); if (b && !((b.aim || b.notch) && P.pos.y < b.y0 + b.h(b.d(P.pos.x, P.pos.z)) - (b.notch ? 0.45 : 0.9))) return null; const g = slopeAt(P.pos.x, P.pos.z), m = Math.hypot(g.x, g.z) || 1, soft = !!World.bowls && (P.pos.y < -0.3 || !!(b && b.notch)); P.pos.x = x; P.pos.z = z; return { x: -g.x / m, z: -g.z / m, soft }; }
// flying (or rolling in from the channel) into the side of a bowl puts him on the wall, at the height he is at
function bowlWall() {
  const P = Player, S = P.sk; if (!World.bowls || P.pos.y > -0.15) return false; const q = pipeAt(P.pos); if (!q || !q.aim || P.pos.y > q.y0 + q.h(q.d(P.pos.x, P.pos.z)) - 0.25) return false;
  const vx = Math.sin(P.yaw) * S.v, vz = Math.cos(P.yaw) * S.v, air = S.mode === 'air', a = Math.acos(clamp(1 - Math.max(0, P.pos.y - q.y0) / q.R, 0, 1)), vy = air ? P.vel.y : 0; if (air && !landed()) return true;
  S.mode = 'pipe'; S.manual = false; S.pipe = q; S.a = a; S.uPos = 0; S.vs = -(vx * q.nx + vz * q.nz) * Math.max(0.35, Math.cos(a)) + vy * Math.sin(a); S.vu = vx * q.rx + vz * q.rz; S.phi = Math.atan2(S.vu, S.vs); P.ground = null; return true;
}
const rampAhead = () => { const p = Player.pos, a = Player.yaw; return World.ramps && World.ramps.find(q => { if (q.aim) q.aim(p.x, p.z); const d = q.d(p.x, p.z); return d > 0 && d < q.R + 11 && Math.abs(q.u(p.x, p.z)) < q.hw && Math.abs(p.y - q.y0) < 1.5 && -(Math.sin(a) * q.nx + Math.cos(a) * q.nz) > 0.6; }); };
const pipeAt = p => { const q = World.ramps && World.ramps.find(q => q.has(p.x, p.z)); if (q && q.aim) q.aim(p.x, p.z); return q; };
// over the edge from the deck: nose down and ride it, no fall
function dropIn(q, fx, fz) { const P = Player, S = P.sk, v = Math.max(5, S.v); S.mode = 'pipe'; S.manual = false; S.pipe = q; S.a = Math.PI / 2 - 0.02; S.vs = -Math.max(4, (fx * q.nx + fz * q.nz) * v); S.vu = (fx * q.rx + fz * q.rz) * v; S.phi = Math.atan2(S.vu, S.vs); S.uPos = clamp(q.u(P.pos.x, P.pos.z), -q.hw, q.hw); S.climb = 0; P.ground = null; Sound.noise(0.2, 900, 0.16); }
function takeOff() { const P = Player, S = P.sk; S.mode = 'air'; S.cross = null; S.popped = null; S.want = false; S.airT = 0; S.manual = false; S.wet = false; S.whipped = false; wakeCut(); S.climb = 0; S.spin = 0; S.pipe = null; S.high = P.pos.y; P.ground = null; }
const inChannel = p => World.ramps && World.ramps.some(q => { if (!q.notch) return false; const d = q.d(p.x, p.z); return d > -q.deck - 1 && d < q.notch.d + 1 && Math.abs(q.u(p.x, p.z)) < q.notch.w + 0.5; });      // its sides turn him, they never stop him dead
function hitWall(w) { // head on is a crash; anything else turns him along the wall
  const P = Player, S = P.sk, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), into = -(fx * w.x + fz * w.z); if (into <= 0) return true;
  const soft = w.soft || inChannel(P.pos); if (into > 0.8 && S.v > 9 && !soft) { bail('CRUNCH!'); return false; } if (into > 0.8 && !soft) { S.v = 0; return true; }
  const tx = fx + w.x * into, tz = fz + w.z * into, l = Math.hypot(tx, tz) || 1; P.yaw = Math.atan2(tx / l + w.x * 0.05, tz / l + w.z * 0.05); S.v *= 1 - into * 0.25; return true;
}
function enterPipe(q, up, side) { const P = Player, S = P.sk, d = clamp(q.d(P.pos.x, P.pos.z), 0, q.R); S.mode = 'pipe'; S.manual = false; S.pipe = q; S.a = Math.asin(clamp(1 - d / q.R, 0, 1)); S.vs = up; S.vu = side; S.phi = Math.atan2(side, up); S.uPos = q.u(P.pos.x, P.pos.z); P.ground = null; }
function skatePipe(dt, pop) {
  if (Player.sk.vs < 0) whipLid();
  const P = Player, S = P.sk, q = S.pipe, I = Input; let v = Math.hypot(S.vs, S.vu); const t = Math.atan2(S.vu, S.vs) + I.moveX * 1.9 * dt; S.vs = v * Math.cos(t); S.vu = v * Math.sin(t);
  S.vs -= SK.pipeG * Math.sin(S.a) * dt; if (q.aim) S.vs += S.vu * S.vu * q.bend(P.pos.x, P.pos.z) * Math.cos(S.a) * 0.6 * dt;       // round the end of a bowl his speed carries him up the wall
  const tuck = S.charge > 0.08; if ((tuck || I.moveY > 0.2) && S.a < 0.9 && Math.abs(S.vs) < (tuck ? SK.tuck : SK.push)) S.vs += Math.sign(S.vs) * (tuck ? 15 : 9) * dt;
  if (pop) { if (S.a > 0.6 && S.vs > 0) { S.vs += pop * 0.42; Sound.jump(); } else { place(); const c = Math.cos(S.a), s = Math.sin(S.a); P.vel.set(-q.nx * S.vs * c + q.nx * s * pop * 0.5 + q.rx * S.vu, S.vs * s + pop * c, -q.nz * S.vs * c + q.nz * s * pop * 0.5 + q.rz * S.vu); P.yaw = Math.atan2(P.vel.x, P.vel.z); S.v = Math.hypot(P.vel.x, P.vel.z); takeOff(); Sound.jump(); return; } }
  S.a += S.vs / q.R * dt; S.uPos += S.vu * dt; S.grace = S.whipped ? 1.1 : 0.6; if (S.vs < 0 && S.man < 0.35) S.keep = true;   // a combo stays alive on the ramp: flick on the way down and he rolls out balancing
  S.v = Math.hypot(S.vs, S.vu);
  if (S.a <= 0) { S.a = 0; place(); const vx = -q.nx * S.vs + q.rx * S.vu, vz = -q.nz * S.vs + q.rz * S.vu; P.pos.x += q.nx * 0.05; P.pos.z += q.nz * 0.05; P.pos.y = Math.max(q.y0, terrainAt(P.pos.x, P.pos.z)); P.yaw = Math.atan2(vx, vz); S.mode = 'ground'; S.pipe = null; S.climb = 0; S.v = Math.min(SK.max, Math.hypot(vx, vz)); return; }
  if (S.a >= Math.PI / 2) { S.a = Math.PI / 2; S.mode = 'vert'; S.want = false; S.whipped = false; S.spin = 0; S.high = 0; S.turned = false; P.pos.set(q.x + q.nx * 0.16 + q.rx * S.uPos, q.y0 + q.R, q.z + q.nz * 0.16 + q.rz * S.uPos); S.vs = Math.min(SK.launch, S.vs); S.from = S.uPos; P.vel.set(q.rx * S.vu, S.vs, q.rz * S.vu); S.trick = null; if ((S.grind < 0.4 || I.grindHeld) && !I.slideHeld) lipOrGrind(); else Sound.whip(); return; }
  if (Math.abs(S.uPos) > q.hw) { place(); const c = Math.cos(S.a); P.vel.set(-q.nx * S.vs * c + q.rx * S.vu, S.vs * Math.sin(S.a), -q.nz * S.vs * c + q.rz * S.vu); P.yaw = Math.atan2(P.vel.x, P.vel.z); P.pos.x += q.rx * Math.sign(S.uPos) * 0.5; P.pos.z += q.rz * Math.sign(S.uPos) * 0.5; S.v = Math.hypot(P.vel.x, P.vel.z); takeOff(); return; }
  place(); if (q.notch && !q.has(P.pos.x, P.pos.z)) { const y = terrainAt(P.pos.x, P.pos.z); P.yaw = Math.atan2(P.vel.x, P.vel.z); S.v = Math.hypot(S.vs, S.vu); if (y > P.pos.y - 0.6) { P.pos.y = y; S.mode = 'ground'; S.pipe = null; S.climb = 0; } else takeOff(); return; }      // up the channel, or over its side
  if (q.aim) { if (!q.has(P.pos.x, P.pos.z)) { P.yaw = Math.atan2(P.vel.x, P.vel.z); S.v = Math.hypot(P.vel.x, P.vel.z); takeOff(); return; } q.aim(P.pos.x, P.pos.z); S.uPos = 0; }
  function place() { const s = Math.sin(S.a), c = Math.cos(S.a), d2 = q.R * (1 - s); P.pos.set(q.x + q.nx * d2 + q.rx * S.uPos, q.y0 + q.R * (1 - c), q.z + q.nz * d2 + q.rz * S.uPos); P.vel.set(-q.nx * S.vs * c + q.rx * S.vu, S.vs * s, -q.nz * S.vs * c + q.rz * S.vu); S.n.set(q.nx * s, c, q.nz * s); S.phi = turnToward(S.phi, Math.atan2(S.vu, S.vs), 11 * dt); pipeFace(); }
}
function pipeFace() { const S = Player.sk, q = S.pipe, a = Math.sin(S.phi), b = Math.cos(S.phi), c = Math.cos(S.a), s = Math.sin(S.a); S.f.set(q.rx * a - q.nx * c * b, s * b, q.rz * a - q.nz * c * b); }
function airTricks(dt) {
  const S = Player.sk, I = Input; const turn = I.spin; if (Math.abs(turn) > 0.3) S.spin -= Math.sign(turn) * 6.6 * dt; else if (S.spin) { const near = Math.round(S.spin / Math.PI) * Math.PI; S.spin += clamp(near - S.spin, -3.4 * dt, 3.4 * dt); }
  if (!S.trick) { if (S.flip < 0.14) { const m = MOVES.flip[stickWay()]; S.flip = 9; S.trick = { kind: 'flip', m, t: 0 }; addTrick(m[0]); Sound.whip(); } else if (S.grab < 0.14) { S.grab = 9; const w = stickWay(); S.trick = { kind: 'grab', w, t: 0 }; addTrick(MOVES.grab[w]); Sound.dive(); } }
  else { S.trick.t += dt; if (S.trick.kind === 'flip' ? S.trick.t >= S.trick.m[1] : S.trick.t > 0.22 && !I.grabHeld) S.trick = null; }
}
// Slide held over a ramp: is there another one he can come down in? Straight behind this one (a spine, or a gap with decks) or further along the same way.
// Every flight is worked out first: he only goes if the air he has is enough to get there.
const airLeft = y => { const P = Player, g = SK.g * 0.8 * World.grav, k = P.vel.y * P.vel.y + 2 * g * (P.pos.y - y); return k < 0 ? 0 : (P.vel.y + Math.sqrt(k)) / g; };
const SK_REACH = { far: 17, speed: 17 };
function crossOver(q) {
  const P = Player, S = P.sk; let best = null, bd = 1e9;
  for (const t of World.ramps) { if (t === q || t.aim || q.aim) continue; const same = t.nx * q.nx + t.nz * q.nz, y = t.y0 + t.R, T = airLeft(y); if (T < 0.2) continue;
    if (same < -0.9) { // behind: he keeps his place along the edge
      const back = -((t.x - q.x) * q.nx + (t.z - q.z) * q.nz); if (back < 0.1 || back > SK_REACH.far) continue; const x = P.pos.x - q.nx * (back + 0.3) + q.rx * S.vu * T * 0.5, z = P.pos.z - q.nz * (back + 0.3) + q.rz * S.vu * T * 0.5, u = t.u(x, z), c = clamp(u, 0.6 - t.hw, t.hw - 0.6); if (Math.abs(c - u) > 3 || (t.notch && Math.abs(c) < t.notch.w + 0.4)) continue;
      const X = t.x + t.nx * 0.16 + t.rx * c, Z = t.z + t.nz * 0.16 + t.rz * c, d = Math.hypot(X - P.pos.x, Z - P.pos.z); if (d / T < SK_REACH.speed && d < bd) { bd = d; best = { t, x: X, z: Z, T, y, over: true, name: back < 1.5 ? 'OVER THE SPINE' : 'ROOF RAT' }; }
    } else if (same > 0.9 && Math.abs(t.d(q.x, q.z)) < 1.5) { // beside: only the way he is already drifting
      const u = t.u(P.pos.x, P.pos.z), dir = -Math.sign(u), way = S.vu * (t.rx * q.rx + t.rz * q.rz) || Input.moveX; if (Math.abs(u) < t.hw || way * dir <= 0) continue; const gap = Math.abs(u) - t.hw + 1; if (gap > SK_REACH.far || gap / T > SK_REACH.speed) continue; const c = -dir * (t.hw - 1), X = t.x + t.nx * 0.16 + t.rx * c, Z = t.z + t.nz * 0.16 + t.rz * c; if (gap < bd) { bd = gap; best = { t, x: X, z: Z, T, y, name: 'MIND THE GAP' }; }
    } }
  if (!best) return false; go(best); return true;
}
// Pops out of the ramp and on to something to grind: the nearest rail or edge behind the lip that his jump can reach
function aimRail(nx, nz) {
  const P = Player, S = P.sk; let best = null, bd = 1e9;
  for (const w of grindLines(P.pos.x - nx * 5, P.pos.y - 1, P.pos.z - nz * 5, 9)) { if (w.lip) continue; const dx = w.x1 - w.x0, dz = w.z1 - w.z0, L = Math.hypot(dx, dz), t = clamp(((P.pos.x - nx - w.x0) * dx + (P.pos.z - nz - w.z0) * dz) / (L * L), Math.min(0.5, 1 / L), 1 - Math.min(0.5, 1 / L)), x = w.x0 + dx * t, z = w.z0 + dz * t, back = -(x - P.pos.x) * nx - (z - P.pos.z) * nz, d = Math.hypot(x - P.pos.x, z - P.pos.z), y = lineY(w, t), T = airLeft(y); if (back < 0.3 || d > 12 || back < d * 0.6 || T < 0.12 || d / T > SK_REACH.speed || d > bd || !bareEdge(w, x, z)) continue; bd = d; best = { rail: { w, L, t: t * L, x: dx / L, z: dz / L }, x, z, T, y }; }
  if (!best) return false; go(best); return true;
}
function go(c) { const P = Player, S = P.sk; S.cross = Object.assign(c, { k: 0, x0: P.pos.x, z0: P.pos.z, yaw: Math.atan2(c.x - P.pos.x, c.z - P.pos.z), side: S.pipe ? S.vu * S.pipe.rx : P.vel.x, sidez: S.pipe ? S.vu * S.pipe.rz : P.vel.z }); S.slide = 9; S.popped = null; S.mode = 'vert'; S.want = false; if (S.trick && S.trick.kind === 'grab' && c.rail) S.trick = null; if (c.t) { S.pipe = c.t; addTrick(c.name); } S.over = 0; Sound.whip(); }
function fly(dt) {
  const P = Player, S = P.sk, c = S.cross; c.k = Math.min(1, c.k + dt / c.T); P.pos.y = Math.max(c.y + (c.k < 1 ? 0.02 : 0), P.pos.y + P.vel.y * dt); P.pos.x = lerp(c.x0, c.x, c.k); P.pos.z = lerp(c.z0, c.z, c.k); S.v = Math.hypot(c.x - c.x0, c.z - c.z0) / c.T; P.yaw = c.flat ? turnToward(P.yaw, c.yaw, 9 * dt) : c.yaw; if (S.grind < 0.3) S.want = true;
  if (c.flat) { S.n.lerp(new V3(0, 1, 0), Math.min(1, 9 * dt)).normalize(); S.f.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); }
  else if (c.over || c.rail) { const a = c.k * (c.rail ? Math.PI / 2 : Math.PI), X = Math.sin(c.yaw), Z = Math.cos(c.yaw), s = Math.sin(a), k = Math.cos(a); S.f.set(X * s, k, Z * s); S.n.set(-X * k, s, -Z * k); }      // nose up, over the top, nose down
  else { S.phi = turnToward(S.phi, c.k > 0.4 ? Math.PI : 0, 7 * dt); S.n.set(c.t.nx, 0, c.t.nz); pipeFace(); P.yaw = c.t.yaw; }
  if (c.k < 1) return; S.cross = null; P.pos.y = c.y;
  if (c.rail) { const r = c.rail; if (!caught()) return; const along = c.side * r.x + c.sidez * r.z; startGrind(r, Math.abs(along) > 0.8 ? along < 0 : Math.abs(Input.moveX) > 0.3 ? Input.moveX * (Math.sin(c.yaw - Math.PI / 2) * r.x + Math.cos(c.yaw - Math.PI / 2) * r.z) < 0 : r.t > r.L / 2, c.flat ? Math.max(c.speed * 0.9, S.v) : 10); return; }
  S.mode = 'pipe'; S.pipe = c.t; S.uPos = c.t.u(P.pos.x, P.pos.z); S.a = Math.PI / 2 - 0.001; S.vs = Math.max(-SK.max, Math.min(-4, P.vel.y)); S.vu = 0; S.phi = Math.PI; if (S.want || Input.grindHeld) { coping(); return; } if (!landed()) { if (P.state === 'hurt') P.vel.set(c.t.nx * 5, 5, c.t.nz * 5); return; } P.pos.y = c.y - 0.02;
}
// a tap of slide in the air over a ramp with nothing behind it: he leans over the edge and on to the deck
function overDeck(q, up) {
  const P = Player, S = P.sk, far = Math.min(q.deck * 0.5, 2.4) + 0.4, t = (P.vel.y + Math.sqrt(P.vel.y * P.vel.y + 2 * SK.g * Math.max(0.1, up))) / SK.g, vy = P.vel.y, v = clamp(far / Math.max(0.25, t), 1.5, 12);
  S.slide = 9; P.yaw = q.yaw; P.pos.x -= q.nx * 0.5; P.pos.z -= q.nz * 0.5; S.v = v; P.vel.set(-q.nx * v, vy, -q.nz * v); const spin = S.spin; takeOff(); S.spin = spin; S.phi = 0; S.popped = q; addTrick('DECK HOP'); Sound.whip();
}
function landed() { // true if he rides away
  const P = Player, S = P.sk, t = S.trick; if (t && (t.kind === 'grab' ? t.t > 0.22 || t.t < 0.12 : t.t < t.m[1] * 0.74)) { bail(t.kind === 'grab' ? 'Let go of the lid!' : 'Mid-flip!'); return false; }
  const near = Math.round(S.spin / Math.PI), off = Math.abs(S.spin - near * Math.PI); if (off > 1.05) { bail('Sideways!'); return false; }
  if (near) addTrick(Math.abs(near) * 180 + ' SPIN'); S.stance += near * Math.PI; S.spin = 0; S.trick = null; S.popped = null; if (Input.slideHeld) S.slide = 0; S.grace = 0.45; Sound.land(); Sound.noise(0.1, 700, 0.18); if (S.combo.length > 1) puff(P.pos.x, P.pos.y + 0.1, P.pos.z, 0xffe080, 8, 5); return true;
}
function skateAir(dt) {
  const P = Player, S = P.sk, I = Input, W = World; airTricks(dt); S.airT = (S.airT || 0) + dt; const ask = S.grind < 0.3 || (I.grindHeld && S.airT > 0.3); if (ask && S.mode === 'air' && !S.cross && tryGrind()) return;
  P.vel.y = Math.max(-CFG.maxFall, P.vel.y - (S.mode === 'vert' ? SK.g * 0.8 : SK.g) * W.grav * dt);
  if (S.cross) { fly(dt); return; }
  if (ask && S.mode === 'air' && ((S.popped && !S.trick && aimRail(S.popped.nx, S.popped.nz)) || aimAir())) return;
  if (S.mode === 'vert') { // straight up over the lip, and back down the same wall
    const q = S.pipe; if (S.grind < 0.3) { S.want = true; if (S.trick && S.trick.kind === 'grab') S.trick = null; } if (S.want && q.notch && Math.abs(S.uPos) < q.notch.w + 0.5) S.uPos += (Math.sign(S.vu) || Math.sign(S.uPos) || 1) * 7 * dt;      // pressed at any point up there, it is the edge he comes down on
    if (q.notch && !S.want && P.vel.y < 0 && P.pos.y <= q.y0 + q.R && Math.abs(S.uPos) < q.notch.w) { P.yaw = q.yaw + Math.PI; S.v = 5; P.vel.x = q.nx * 5; P.vel.z = q.nz * 5; const y = P.vel.y, spin = S.spin; takeOff(); P.vel.y = y; S.spin = spin; return; }      // came down in the channel
    S.uPos = clamp(S.uPos + S.vu * dt, -q.hw + 0.4, q.hw - 0.4); P.pos.set(q.x + q.nx * 0.16 + q.rx * S.uPos, P.pos.y + P.vel.y * dt, q.z + q.nz * 0.16 + q.rz * S.uPos); if (q.aim) { q.aim(P.pos.x, P.pos.z); S.uPos = 0; }
    const up = P.pos.y - q.y0 - q.R; if (!S.trick && (P.vel.y > 2 || up > 2) && !S.cross) { const tap = S.slide < 0.2, rail = (S.grind < 0.3 || I.grindHeld) && (tap || I.slideHeld); if (rail && aimRail(q.nx, q.nz)) return; if ((tap || I.slideHeld) && crossOver(q)) return; if (tap) { overDeck(q, up); return; } }
    S.phi = turnToward(S.phi, S.over ? Math.PI : 0, 7 * dt); S.n.set(q.nx, 0, q.nz); pipeFace(); P.yaw = q.yaw;       // he comes about as the camera does
    if (P.vel.y < 0 && P.pos.y <= q.y0 + q.R) { if (q.notch && S.from * S.uPos < 0) addTrick('CLEARED THE CHANNEL'); if (S.want || I.grindHeld) { coping(); return; } S.mode = 'pipe'; S.a = Math.PI / 2 - 0.001; S.vs = Math.max(-SK.max, P.vel.y); if (!landed()) { if (P.state === 'hurt') P.vel.set(q.nx * 5, 5, q.nz * 5); return; } P.pos.y = q.y0 + q.R - 0.02; } return;
  }
  S.v = Math.hypot(P.vel.x, P.vel.z); P.yaw -= I.moveX * (1 + 1.1 * clamp(1 - S.v / 17, 0, 1)) * dt;      // stick forward carries him, stick back hauls him in: that is how he picks his landing
  if (I.moveY < -0.25) S.v = Math.min(S.v, Math.max(3, S.v + I.moveY * 19 * dt)); else if (I.moveY > 0.25 && S.v < SK.push) S.v = Math.min(SK.push, S.v + I.moveY * 9 * dt); P.vel.x = Math.sin(P.yaw) * S.v; P.vel.z = Math.cos(P.yaw) * S.v; S.n.lerp(new V3(0, 1, 0), Math.min(1, 6 * dt)).normalize(); S.f.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); S.high = Math.max(S.high || -99, P.pos.y);
  const n = Math.max(1, Math.ceil(Math.hypot(S.v, P.vel.y) * dt / 0.18)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const ox = P.pos.x, oz = P.pos.z; P.pos.x += Math.sin(P.yaw) * S.v * h; P.pos.z += Math.cos(P.yaw) * S.v * h; if (bowlWall()) return; const bank = bankWall(ox, oz); if (bank && !hitWall(bank)) return;
    const q = P.vel.y <= 0 && pipeAt(P.pos); if (q) { const d = q.d(P.pos.x, P.pos.z), y = q.y0 + q.h(d); if (P.pos.y + P.vel.y * h <= y && P.pos.y > y - 1.2) { const vd = -(P.vel.x * q.nx + P.vel.z * q.nz), side = P.vel.x * q.rx + P.vel.z * q.rz, vy = P.vel.y; if (!landed()) return; enterPipe(q, vd * Math.cos(S.a = Math.asin(clamp(1 - d / q.R, 0, 1))) + vy * Math.sin(S.a), side); return; } }
    const w = pushOut(P.pos, CFG.radius, CFG.height); if (w && !hitWall(w)) return;
    const was = P.pos.y, g = skFloor(P.pos.x, was, P.pos.z); let y = was + P.vel.y * h; if (P.vel.y > 0) for (const s of W.solids) { const c = nearOn(s, P.pos.x, P.pos.z); if ((P.pos.x - c.x) ** 2 + (P.pos.z - c.z) ** 2 < 0.09 && was + CFG.height <= s.y0 + 0.05 && y + CFG.height > s.y0) { y = s.y0 - CFG.height; P.vel.y = 0; } } P.pos.y = y;
    if (P.vel.y <= 0 && y <= g.h) { P.pos.y = g.h; P.ground = g.s; S.wet = !!g.wet; if (g.wet) splash(P.pos.x, g.h, P.pos.z, 8); else if ((S.high - g.h) * W.grav > 38) { bail('SPLAT!', 3); return; } P.vel.y = 0; if (!landed()) return; S.mode = 'ground'; S.climb = 0; S.fresh = S.airT > 0.2 ? 0.35 : 0; S.keep = S.man < 0.6; return; }      // flicked on the way down, he lands balancing, and a plain ollie is enough to start from
  }
}
// Any square, level edge of a box marked .grind: the two long sides, or the middle line of something thin like a fence.
// It only counts where the edge is bare: nothing standing on it, and a drop on the outside (a seam between two boxes of the same height is no edge).
const NO_LEDGE = new Set(['sewer', 'bay', 'cave']);
function ledges(s) {
  const r = s.rot, c = r ? s.c : 1, n = r ? s.s : 0, cx = r ? s.cx : (s.x0 + s.x1) / 2, cz = r ? s.cz : (s.z0 + s.z1) / 2, a = r ? s.hw : (s.x1 - s.x0) / 2, b0 = r ? s.l0 : -(s.z1 - s.z0) / 2, b1 = r ? s.l1 : -b0, out = [];
  const line = (u0, v0, u1, v1, ou, ov) => { if (Math.hypot(u1 - u0, v1 - v0) >= 1.9) out.push({ x0: cx + u0 * c + v0 * n, z0: cz - u0 * n + v0 * c, x1: cx + u1 * c + v1 * n, z1: cz - u1 * n + v1 * c, y: s.y1, ox: ou * c + ov * n, oz: -ou * n + ov * c, s }); };
  const m = (b0 + b1) / 2; const mid = s.mid, long = b1 - b0 > a * 2; if (a < 0.36 || (mid && long)) line(0, b0, 0, b1, 1, 0); else if (!mid) { line(a, b0, a, b1, 1, 0); line(-a, b0, -a, b1, -1, 0); } if ((b1 - b0) / 2 < 0.36 || (mid && !long)) line(-a, m, a, m, 0, 1); else if (!mid) { line(-a, b1, a, b1, 0, 1); line(-a, b0, a, b0, 0, -1); } return out;
}
function ledgeLine(x0, z0, x1, z1, y) { (World.lines = World.lines || []).push({ x0, z0, x1, z1, y, drawn: true }); }       // something straight and square that is only drawn: a kerb, a handrail
function bareEdge(w, x, z) { if (!w.s) return true; const u = x - w.ox * 0.06, v = z - w.oz * 0.06; for (const q of World.solids) if (q !== w.s && q.y0 < w.y + 1.6 && q.y1 > w.y + 0.12 && u > q.x0 && u < q.x1 && v > q.z0 && v < q.z1) { const c = nearOn(q, u, v); if ((c.x - u) ** 2 + (c.z - v) ** 2 < 0.001) return false; }      // needs headroom: not under a roof, not through a post
  const t = w.s.rot ? Math.min(w.s.hw * 2, w.s.l1 - w.s.l0) : Math.min(w.s.x1 - w.s.x0, w.s.z1 - w.s.z0), k = w.s.mid || t < 0.72 ? t / 2 + 0.4 : 0.45; return groundAt(x - w.ox * 0.06, w.y + 1.5, z - w.oz * 0.06).h < w.y + 0.12 && groundAt(x + w.ox * k, w.y + 0.3, z + w.oz * k).h < w.y - 0.3; }
function grindLines(x, y, z, far, tall = 1.8) { // everything close enough to jump on to
  const W = World, out = W.wires.concat(W.lines || []); if (!NO_LEDGE.has(Game.where)) for (const s of W.solids) if (s.grind && Math.abs(s.y1 - y) < tall && x > s.x0 - far && x < s.x1 + far && z > s.z0 - far && z < s.z1 + far) out.push(...ledges(s)); return out;
}
const lineY = (w, t) => w.y + (w.rise || 0) * t;      // a handrail runs downhill
function nextLine(r, dir) { // where this one ends, does another carry on the same way? Fence panels, kerbs and counters are all made of pieces
  const w = r.w, e = dir > 0 ? [w.x1, w.z1] : [w.x0, w.z0], fx = r.x * dir, fz = r.z * dir, ey = lineY(w, dir > 0 ? 1 : 0); let best = null, bd = 9;
  for (const q of grindLines(e[0], ey, e[1], 2)) { if (q === w || (q.s && q.s === w.s) || (q.lip && !w.lip) || Math.min(Math.abs(q.y - ey), Math.abs(lineY(q, 1) - ey)) > 0.3) continue; const dx = q.x1 - q.x0, dz = q.z1 - q.z0, L = Math.hypot(dx, dz), d = (dx * fx + dz * fz) / L; if (Math.abs(d) < 0.96) continue;
    const t = ((e[0] + fx * 0.3 - q.x0) * dx + (e[1] + fz * 0.3 - q.z0) * dz) / (L * L), k = clamp(t, 0, 1), px = q.x0 + dx * k, pz = q.z0 + dz * k, side = Math.abs((px - e[0]) * fz - (pz - e[1]) * fx), on = (px - e[0]) * fx + (pz - e[1]) * fz; if (side > 0.55 || on < -0.3 || on > 1.3 || (d > 0 ? (1 - k) : k) * L < 1 || !bareEdge(q, px + fx * 0.3, pz + fz * 0.3)) continue; if (side + on * 0.3 < bd) { bd = side + on * 0.3; best = { w: q, L, t: k * L, x: dx / L, z: dz / L, dir: d > 0 ? 1 : -1 }; } }
  return best;
}
function tryGrind() {
  const P = Player, S = P.sk; if (P.vel.y > 5 || S.trick) return false; let best = null, bd = 1.7;
  for (const w of grindLines(P.pos.x, P.pos.y, P.pos.z, 1.7)) { const dx = w.x1 - w.x0, dz = w.z1 - w.z0, L = Math.hypot(dx, dz), t = clamp(((P.pos.x - w.x0) * dx + (P.pos.z - w.z0) * dz) / (L * L), 0, 1), y = P.pos.y - lineY(w, t); let d = Math.hypot(P.pos.x - w.x0 - dx * t, P.pos.z - w.z0 - dz * t); if (w.drawn) d -= 0.5; if (d < bd && y > -0.7 && y < 1.5 && bareEdge(w, w.x0 + dx * t, w.z0 + dz * t)) { bd = d; best = { w, L, t: t * L, x: dx / L, z: dz / L }; } }
  if (!best) return false; const side = P.vel.x * best.x + P.vel.z * best.z, back = side < 0 || (Math.abs(side) < 0.5 && I0() < 0); if (best.w.s && Math.abs(side) < 0.4 * Math.hypot(P.vel.x, P.vel.z) && Math.hypot(P.vel.x, P.vel.z) > 3) { const f = Math.sin(P.yaw) * best.x + Math.cos(P.yaw) * best.z; if (Math.abs(f) < 0.25) return false; }
  startGrind(best, back, Math.max(Math.abs(side), S.v * 0.8)); return true;
}
function startGrind(best, back, v) {
  const P = Player, S = P.sk; S.rail = best; S.dir = back ? -1 : 1; S.v = clamp(v + 3, RAIL.start, SK.max); S.want = false; S.popped = null; S.grind = 9; const near = Math.round(S.spin / Math.PI); if (near) addTrick(Math.abs(near) * 180 + ' SPIN'); S.stance += near * Math.PI; S.spin = 0; S.way = stickWay(); addTrick(MOVES.grind[S.way]); S.mode = 'grind'; S.pipe = null; S.bal = 0; S.tip = Math.random() < 0.5 ? -0.26 : 0.26; S.clang = 0; Sound.tone(900, 500, 0.12, 'square', 0.12);
}
const I0 = () => Input.moveX, RAIL = { start: 15, min: 13, push: 20 };
// ends a trick on metal: a flip has to be most of the way round, a grab just lets go, and sideways is as good a way to slide as any
function caught() { const S = Player.sk, t = S.trick; if (t && t.kind === 'flip' && t.t < t.m[1] * 0.6) { bail('Mid-flip!'); return false; } S.trick = null; return true; }
const camSide = (x, z) => Input.moveX * (-Math.cos(Cam.yaw) * x + Math.sin(Cam.yaw) * z);      // is the stick pushed that way, as the screen shows it?
// Down on to the edge of the ramp he is over, and along it: the way the stick says, or the way he was drifting, or wherever there is more of it
function coping() {
  const P = Player, S = P.sk, q = S.pipe, W = World, y = q.y0 + q.R; if (q.aim) q.aim(P.pos.x, P.pos.z); if (!caught()) { if (P.state === 'hurt') P.vel.set(q.nx * 5, 5, q.nz * 5); return true; } let best = null, bd = 9;
  for (const w of q.aim ? W.lines : W.wires) { if (w.lip !== q && w.bowl !== q) continue; const dx = w.x1 - w.x0, dz = w.z1 - w.z0, L = Math.hypot(dx, dz), t = clamp(((P.pos.x - w.x0) * dx + (P.pos.z - w.z0) * dz) / L, Math.min(0.3, L / 2), L - Math.min(0.3, L / 2)), d = Math.hypot(P.pos.x - w.x0 - dx / L * t, P.pos.z - w.z0 - dz / L * t); if (d < bd) { bd = d; best = { w, L, t, x: dx / L, z: dz / L }; } }
  if (!best) return false; const stick = camSide(q.rx, q.rz), dir = Math.abs(stick) > 0.3 ? stick : Math.abs(S.vu) > 0.6 ? S.vu : q.aim ? 1 : -S.uPos || 1, v = Math.max(Math.abs(S.vu), S.v * 0.8);
  P.pos.y = y; startGrind(best, (q.rx * best.x + q.rz * best.z) * dir < 0, v); S.spin = 0; Sound.land(); puff(P.pos.x, y, P.pos.z, 0xffd860, 6, 4); return true;
}
// Grind pressed in the air: of every edge near where he is going to come down, the one that needs the least help. He is carried the last bit, so it never just misses.
function aimAir() {
  const P = Player, S = P.sk, v = Math.hypot(P.vel.x, P.vel.z), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); let best = null, bd = 1;
  for (const w of grindLines(P.pos.x, P.pos.y - 2, P.pos.z, 16, 5)) {
    const dx = w.x1 - w.x0, dz = w.z1 - w.z0, L = Math.hypot(dx, dz); if (L < 1.2 && !w.bowl) continue; const ux = dx / L, uz = dz / L, f = ux * fx + uz * fz; if (Math.abs(f) < 0.22 && !w.lip && !w.bowl) continue;
    let t = L / 2, T = 0, y = 0; for (let i = 0; i < 2; i++) { y = lineY(w, t / L); T = airLeft(y); t = (P.pos.x + P.vel.x * T - w.x0) * ux + (P.pos.z + P.vel.z * T - w.z0) * uz; const e = Math.min(0.5, L * 0.3), keep = Math.min(2.5, L * 0.4); t = f > 0 ? clamp(t, e, L - keep) : clamp(t, keep, L - e); }
    if (T < 0.1 || T > 1.3) continue; const x = w.x0 + ux * t, z = w.z0 + uz * t, mx = x - P.pos.x - P.vel.x * T, mz = z - P.pos.z - P.vel.z * T, on = mx * fx + mz * fz, off = Math.abs(mx * fz - mz * fx), d = Math.hypot(x - P.pos.x, z - P.pos.z), need = d / T; if (need > Math.max(v, 9) * 1.35 || (d > 1.6 && ((x - P.pos.x) * fx + (z - P.pos.z) * fz) / d < 0.3)) continue;
    const s = Math.hypot(off / 2.6, on / (on < 0 ? 3.4 : 2.6)); if (s > bd || (S.trick && S.trick.kind === 'flip' && S.trick.m[1] * 0.6 - S.trick.t > T) || !bareEdge(w, x, z)) continue;
    const a = new V3(P.pos.x, P.pos.y + 0.7, P.pos.z), k = 1 - Math.min(0.5, 0.7 / (d || 1)), b = new V3(lerp(a.x, x, k), Math.max(y, P.pos.y) + 0.9, lerp(a.z, z, k)); if (rayBlocked(a, b) < 1) continue; bd = s; best = { rail: { w, L, t, x: ux, z: uz }, x, z, T, y, flat: true, speed: v };
  }
  if (!best) return false; go(best); return true;
}
// at the top of a ramp: going sideways he grinds the edge, going straight up he balances on it for as long as the button is held
function lipOrGrind() {
  const P = Player, S = P.sk, w = stickWay(), q = S.pipe, near = Math.round(S.spin / Math.PI);
  if (Math.abs(S.vu) > 3.5 || w === 1 || w === 2) { const u = S.uPos; P.vel.set(q.rx * S.vu, 0, q.rz * S.vu); if (Math.abs(S.vu) < 1) S.vu = w === 1 ? -1 : 1; S.uPos = u; if (coping()) return; }
  if (near) addTrick(Math.abs(near) * 180 + ' SPIN'); S.stance += near * Math.PI; S.spin = 0; S.mode = 'lip'; S.way = w; S.lipT = 0; S.bal = 0; S.tip = Math.random() < 0.5 ? -0.22 : 0.22; S.grind = 9; S.vu = 0; P.vel.set(0, 0, 0); addTrick(MOVES.lip[w]); Sound.tone(700, 420, 0.1, 'square', 0.12); Sound.land(); puff(P.pos.x, q.y0 + q.R, P.pos.z, 0xffd860, 6, 4);
}
function skateLip(dt, pop) {
  const P = Player, S = P.sk, q = S.pipe; S.lipT += dt; S.grace = 0.6; S.bal += (S.bal * (1 + S.lipT * 0.35) + S.tip) * dt + Input.moveX * 2.4 * dt;
  P.pos.set(q.x + q.nx * 0.05 + q.rx * S.uPos, q.y0 + q.R + 0.05, q.z + q.nz * 0.05 + q.rz * S.uPos); P.vel.set(0, 0, 0); P.yaw = q.yaw; S.n.set(0, 1, 0); S.f.set(-q.nx, 0, -q.nz);
  if (S.lipT > 1.5 && S.lipT - dt <= 1.5) addTrick('HANG TIME');
  if (Math.abs(S.bal) > 1) { bail('Lost your balance!'); if (P.state === 'hurt') P.vel.set(q.nx * 5, 5, q.nz * 5); return; }
  if (pop) { S.mode = 'vert'; P.vel.set(0, pop * 0.85, 0); S.phi = 0; Sound.jump(); }                    // spring back up for another trick
  else if (!Input.grindHeld && S.lipT > 0.35) { S.mode = 'pipe'; S.a = Math.PI / 2 - 0.001; S.vs = -4; S.phi = Math.PI; Sound.land(); }   // drop back in
}
function skateGrind(dt, pop) {
  const P = Player, S = P.sk, r = S.rail, w = r.w; r.t += S.dir * S.v * dt; if (S.charge > 0.08 || Input.moveY > 0.3) S.v = Math.max(S.v, Math.min(RAIL.push, S.v + 7 * dt)); else S.v = Math.max(RAIL.min, S.v - 0.4 * dt); S.grace = 0.45; P.yaw = Math.atan2(r.x * S.dir, r.z * S.dir); S.n.set(0, 1, 0); S.f.set(r.x * S.dir, 0, r.z * S.dir);
  S.bal += (S.bal * 1.2 + S.tip) * dt + Input.moveX * 2.4 * dt; P.pos.set(w.x0 + r.x * r.t, lineY(w, clamp(r.t / r.L, 0, 1)) + 0.04, w.z0 + r.z * r.t); if (w.rise) S.v = clamp(S.v - w.rise / r.L * S.dir * 9 * dt, RAIL.min, SK.max); P.vel.set(r.x * S.dir * S.v, 0, r.z * S.dir * S.v); if (Math.random() < dt * 40) puff(P.pos.x, P.pos.y, P.pos.z, 0xffd860, 1, 4); S.clang -= dt; if (S.clang < 0) { S.clang = 0.09; Sound.noise(0.1, 2600, 0.1); }
  if (Math.abs(S.bal) > 1) { bail('Slipped off!'); return; }
  if (!pop && (r.t < 0 || r.t > r.L)) { const q = nextLine(r, S.dir); if (q) { S.rail = q; S.dir = q.dir; return; } }
  const stop = w.s && (w.s.y1 !== w.y || !World.solids.includes(w.s) || !bareEdge(w, P.pos.x + r.x * S.dir * 0.5, P.pos.z + r.z * S.dir * 0.5)) && r.t > 0.5 && r.t < r.L - 0.5; if (stop) { P.pos.x += w.ox * 0.7; P.pos.z += w.oz * 0.7; P.yaw = Math.atan2(r.x * S.dir + w.ox * 0.9, r.z * S.dir + w.oz * 0.9); }       // something stands on it: he hops off the open side
  if (pop || stop || r.t < 0 || r.t > r.L) { const q = w.lip || w.bowl; if (q) { if (q.aim) q.aim(P.pos.x, P.pos.z); const k = camSide(q.nx, q.nz) < -0.4 ? -1 : 1; if (pop && k > 0) { const way = (r.x * q.rx + r.z * q.rz) * S.dir; S.mode = 'vert'; S.pipe = q; S.uPos = q.aim ? 0 : q.u(P.pos.x, P.pos.z); S.from = S.uPos; S.vu = way * Math.min(8, S.v * 0.5); S.vs = pop; S.phi = Math.atan2(S.vu, pop); S.spin = 0; S.want = false; S.trick = null; S.turned = false; P.vel.set(0, pop, 0); P.ground = null; Sound.jump(); return; }      // straight up over the same ramp, for another go
      if (!pop && k > 0) { const way = (r.x * q.rx + r.z * q.rz) * S.dir; let u = q.aim ? 0 : clamp(q.u(P.pos.x, P.pos.z), 0.6 - q.hw, q.hw - 0.6); if (q.notch && Math.abs(u) < q.notch.w + 0.6) u = (Math.sign(u) || 1) * (q.notch.w + 0.6); S.mode = 'pipe'; S.pipe = q; S.uPos = u; S.a = Math.PI / 2 - 0.02; S.vs = -7; S.vu = way * 2; S.phi = Math.atan2(S.vu, S.vs); S.climb = 0; P.ground = null; S.spin = 0; S.man = 9; Sound.noise(0.2, 900, 0.16); return; }      // out of edge: he drops in
      P.pos.x += q.nx * 0.6 * k; P.pos.z += q.nz * 0.6 * k; P.yaw = Math.atan2(P.vel.x + q.nx * 4 * k, P.vel.z + q.nz * 4 * k); }      // back into the ramp, or off on to the deck if the stick says so
    P.vel.y = pop || 3; P.vel.x = Math.sin(P.yaw) * S.v; P.vel.z = Math.cos(P.yaw) * S.v; takeOff(); P.vel.y = pop || 3; if (pop) Sound.jump(); }
}

/* ---------- how it looks ---------- */
const SKM = new THREE.Matrix4(), SKQ = new THREE.Quaternion(), SKE = new THREE.Euler();
function poseSkate(dt) {
  drawWake(); const P = Player, S = P.sk, R = reggie; if (!S || P.state !== 'skate') { lidBoard.visible = false; return; }
  const up = S.n, f = S.f.clone().addScaledVector(up, -S.f.dot(up)).normalize(), side = new V3().crossVectors(up, f), T = S.trick, air = S.mode === 'air' || S.mode === 'vert'; S.stance += clamp(angDiff(0, S.stance), -(S.slideT ? 7.2 : 2.5) * dt, (S.slideT ? 7.2 : 2.5) * dt);
  const q = R.root.quaternion.setFromRotationMatrix(SKM.makeBasis(side, up, f)); q.multiply(SKQ.setFromAxisAngle(new V3(0, 1, 0), S.spin + S.stance)); if (!air) q.multiply(SKQ.setFromAxisAngle(new V3(0, 0, 1), S.mode === 'grind' ? S.bal * -0.6 : S.lean * 0.22)); if (S.manual) q.multiply(SKQ.setFromAxisAngle(new V3(1, 0, 0), (S.nose ? 0.32 : -0.32) + S.bal * 0.3));
  let hip = 0.62, bx = 0.25, aA = -0.4, aB = -0.4, out = 1.05, lift = 0.17, by = 1.25, bz = 0, wide = 1, base = P.pos, tuckT = 0, hx = 0; if (S.slideT) { hip = 0.46; bx = 0.35; out = 1.5; }
  if (air) { hip = 0.6; out = 1.45; }
  lidBoard.visible = true; lidBoard.position.copy(P.pos).addScaledVector(up, 0.14); lidBoard.quaternion.copy(q);
  if (T && T.kind === 'flip') { const k = Math.min(1, T.t / T.m[1]), e = smooth(k); lift += Math.sin(k * Math.PI) * 0.75; tuckT = Math.sin(k * Math.PI) * 0.22; out = 1.7; lidBoard.quaternion.multiply(SKQ.setFromEuler(SKE.set(e * T.m[4] * 6.283, e * T.m[3] * 6.283, e * T.m[2] * 6.283))); }
  else if (T) { hip = 0.42; bx = 0.95; out = 0.3; const w = T.w; aA = w === 1 ? -2.7 : -0.9; aB = w === 2 ? -2.7 : w === 4 ? -2.9 : -0.9; if (w === 3) { bx = 1.35; by = 0.2; hip = 0.62; aA = aB = -2.4; } if (w === 4) { bx = -0.5; } if (w === 1) bz = 0.4; if (w === 2) bz = -0.4; }
  else if (S.mode === 'lip') {
    bz = S.bal * 0.5; if (S.way === 3) { base = P.pos.clone(); base.y += 2.5; up.set(0, -1, 0); side.crossVectors(up, f); q.setFromRotationMatrix(SKM.makeBasis(side, up, f)).multiply(SKQ.setFromAxisAngle(new V3(0, 0, 1), S.bal * 0.6)); lidBoard.position.copy(base).addScaledVector(up, 0.14); lidBoard.quaternion.copy(q); hip = 0.72; bx = 0; by = 0; out = 0.15; aA = aB = -3.05; wide = 0.6; }
    else if (S.way === 4) { q.multiply(SKQ.setFromAxisAngle(new V3(1, 0, 0), -0.75)); lidBoard.quaternion.copy(q); hip = 0.45; bx = 0.7; aA = -2.9; out = 0.5; wide = 1; }
    else { hip = 0.42; bx = 0.5; out = 1.6; }
  }
  else if (S.mode === 'grind') { out = 1.5; hip = 0.52; if (S.way === 2) lidBoard.quaternion.multiply(SKQ.setFromAxisAngle(new V3(0, 0, 1), 0.3)); if (S.way > 2) lidBoard.quaternion.multiply(SKQ.setFromAxisAngle(new V3(1, 0, 0), S.way === 3 ? 0.35 : -0.35)); bz = S.bal * 0.5; }
  // winding up: he sinks lower and lower, arms swing back, the lid brightens, and he trembles once it is as high as it goes
  S.snap = Math.max(0, (S.snap || 0) - dt); S.full = Math.max(0, (S.full || 0) - dt); const wind = S.charge > 0 && !T ? smooth(clamp(S.charge / 0.45, 0, 1)) : 0;
  if (wind) { const w = 0.7 + wind * 0.3; hip = lerp(hip, 0.32, w); bx = lerp(bx, 0.68, w); by = lerp(by, 1.05, w); wide = lerp(1, 1.35, w); hx = -0.24 * w; out = lerp(out, 0.55, w); aA = lerp(-0.4, 1.15, w); aB = lerp(-0.4, -0.95, w); if (wind >= 1) bz += Math.sin(Game.time * 60) * 0.03; }   // knees out, backside down, one hand by the edge
  else if (S.snap > 0 && !T && air) { hip = 0.84; bx = -0.1; out = 2.5; aA = aB = 0; }
  if (wind && S.v > 12 && S.mode === 'ground' && Math.random() < dt * 30) puff(P.pos.x, P.pos.y + 0.1, P.pos.z, 0xffd040, 1, 3);
  lidBoard.scale.setScalar(1 + S.full * 0.7);
  R.root.position.copy(base).addScaledVector(up, lift); const k = 1 - Math.exp(-(S.snap > 0 ? 34 : 16) * dt), b = R.body; b.rotation.order = 'YXZ'; b.position.y = lerp(b.position.y, hip, k); b.position.x = lerp(b.position.x, hx, k); b.rotation.set(lerp(b.rotation.x % 6.283, bx, k), lerp(b.rotation.y % 6.283, by, k), lerp(b.rotation.z, bz, k)); R.head.rotation.y = -by * 0.8; R.head.rotation.x = -clamp(bx, 0, 1) * 0.8;
  bendLegs(wide, tuckT); R.arms[0].rotation.x = lerp(R.arms[0].rotation.x, aA, k); R.arms[1].rotation.x = lerp(R.arms[1].rotation.x, aB, k); R.arms[0].rotation.z = lerp(R.arms[0].rotation.z, -out, k); R.arms[1].rotation.z = lerp(R.arms[1].rotation.z, out, k); R.root.visible = true;
  boardTail.forEach((j, i) => { j.rotation.y = lerp(j.rotation.y, S.lean * -0.3 + Math.sin(Game.time * 9 - i * 0.9) * 0.1, k); if (i) j.rotation.x = 0.12; });
  if (boardGlow) { const c = Math.min(6, S.combo.length); boardGlow.material.opacity = Math.min(1, 0.35 + c * 0.1 + wind * 0.35); boardGlow.scale.setScalar(3 + c * 0.7 + wind * 1.3 + S.full * 8); if (c > 1 && Math.random() < dt * c * 7) puff(P.pos.x, P.pos.y + 0.2, P.pos.z, 0xffd040, 1, 3); }
}
// his everyday legs are one stiff piece each, so on the lid he gets a pair with knees: feet planted, hips free, knees worked out from the two
const skLegs = new THREE.Group(); skLegs.visible = false; reggie.root.add(skLegs);
const skLeg = [-1, 1].map(s => { const L = { s, thigh: new THREE.Group(), shin: new THREE.Group(), foot: new THREE.Group() }; part(loft([[-0.18, 0.15, 0.15], [0, 0.17, 0.17], [0.17, 0.14, 0.14], [0.21, 0.09, 0.09]], 8), TX.shorts, 0, 0, 0, L.thigh); part(loft([[-0.17, 0.09, 0.09], [0, 0.085, 0.085], [0.17, 0.085, 0.085]], 7), TX.fur, 0, 0, 0, L.shin); shoe(L.foot, 0, 0, 0); bake(L.foot); skLegs.add(L.thigh, L.shin, L.foot); return L; });
const LV = { hip: new V3(), foot: new V3(), knee: new V3(), dir: new V3(), pole: new V3(), at: new V3() };
function bendLegs(wide, tuck) {
  const b = reggie.body, yaw = b.rotation.y, c = Math.cos(yaw), sn = Math.sin(yaw), A = 0.33, B = 0.32, V = LV; for (const l of reggie.legs) l.visible = false; skLegs.visible = true;
  for (const L of skLeg) {
    V.hip.set(L.s * 0.17, -0.05, 0).applyEuler(b.rotation).add(b.position); const o = L.s * 0.34 * wide; V.foot.set(c * o + sn * 0.04, tuck, -sn * o + c * 0.04); L.foot.position.copy(V.foot); L.foot.rotation.y = yaw + L.s * 0.3; V.foot.y += 0.2;
    V.dir.copy(V.foot).sub(V.hip); const d = clamp(V.dir.length(), 0.12, A + B - 0.01); V.dir.normalize(); const a = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - a * a));
    V.pole.set(sn * 0.8 + c * L.s * 0.75, 0.25, c * 0.8 - sn * L.s * 0.75); V.pole.addScaledVector(V.dir, -V.pole.dot(V.dir)).normalize(); V.knee.copy(V.hip).addScaledVector(V.dir, a).addScaledVector(V.pole, h);
    for (const [g, p, q] of [[L.thigh, V.hip, V.knee], [L.shin, V.knee, V.foot]]) { g.position.copy(p).add(q).multiplyScalar(0.5); V.at.copy(q).sub(p).normalize(); g.quaternion.setFromUnitVectors(LZ, V.at); }
  }
}
const LZ = new V3(0, 0, 1);

/* ---------- riding on water ----------
   The wake is one ribbon of up to 90 rows that remembers where he has been. It rises, spreads, fades, and is a ramp while it lasts. */
const WAKE = { n: 90, life: 6.5 };
const wakeGeo = new THREE.BufferGeometry(); wakeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WAKE.n * 15), 3).setUsage(THREE.DynamicDrawUsage)); wakeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(WAKE.n * 20), 4).setUsage(THREE.DynamicDrawUsage));
{ const q = []; for (let i = 0; i < WAKE.n - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k; q.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } wakeGeo.setIndex(q); }
const wakeMesh = new THREE.Mesh(wakeGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false })); wakeMesh.frustumCulled = false; wakeMesh.renderOrder = 3; wakeMesh.visible = false; scene.add(wakeMesh);
const spray = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.75, 0, -0.3, -0.35, 0, -0.9, -1.15, 0.75, -1.9, 0.75, 0, -0.3, 0.35, 0, -0.9, 1.15, 0.75, -1.9, -0.4, 0, -0.8, 0.4, 0, -0.8, 0, 1.0, -2.3], 3)), new THREE.MeshBasicMaterial({ color: 0xf2fdff, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); spray.visible = false; spray.renderOrder = 3; scene.add(spray);
let wakePts = [], wakeOf = null;
const wakeAge = p => { const a = Game.time - p.t, f = clamp((WAKE.life - a) / 2.2, 0, 1); return { a, h: 0.8 * Math.min(1, a * 2.5 + 0.15) * f, w: 0.55 + Math.min(1.5, a * 1.3), f }; };
function wakeMark(x, y, z, fx, fz) { const l = wakePts[wakePts.length - 1]; if (l && !l.cut && (l.x - x) ** 2 + (l.z - z) ** 2 < 1.7) return; if (!l || l.cut) wakePts.push({ x, y, z, fx, fz, t: Game.time, cut: true, start: true }); wakePts.push({ x, y, z, fx, fz, t: Game.time }); while (wakePts.length > WAKE.n) wakePts.shift(); }
function wakeCut() { const l = wakePts[wakePts.length - 1]; if (l && !l.cut) wakePts.push({ ...l, cut: true }); }
function wakeHit(x, z, fx, fz) { // crossing an older bit of wake throws him up: straight across the most, along it not at all
  let best = 0; for (const p of wakePts) { if (p.cut || (p.x - x) ** 2 + (p.z - z) ** 2 > 2.6) continue; const g = wakeAge(p), across = Math.abs(fx * p.fz - fz * p.fx); if (g.a > 1 && g.f > 0.25 && across > 0.35) best = Math.max(best, clamp(across + 0.25, 0, 1) * (0.6 + 0.4 * g.f)); } return best;
}
function drawWake() {
  if (wakeOf !== World) { wakeOf = World; wakePts = []; } while (wakePts.length && Game.time - wakePts[0].t > WAKE.life) wakePts.shift(); const n = wakePts.length; wakeMesh.visible = n > 1;
  const S = Player.sk; spray.visible = !!(S && S.wet && S.mode === 'ground'); if (spray.visible) { spray.position.copy(Player.pos); spray.position.y += 0.05; spray.rotation.y = Player.yaw; const k = S.v / 15; spray.scale.set(0.8 + rand(0, 0.25) + Math.abs(S.lean) * 0.4, k * rand(0.7, 1.15), k * rand(0.85, 1.1)); } if (n < 2) return;
  const p = wakeGeo.attributes.position.array, c = wakeGeo.attributes.color.array, across = [-1, -0.62, 0, 0.62, 1], up = [0, 1, 0.2, 1, 0], pale = [0.1, 0.95, 0.4, 0.95, 0.1];
  for (let i = 0; i < n; i++) { const q = wakePts[i], g = wakeAge(q); for (let k = 0; k < 5; k++) { const a = i * 15 + k * 3, b = i * 20 + k * 4, w = q.cut ? 0 : across[k] * g.w; p[a] = q.x + q.fz * w; p[a + 1] = q.y + 0.07 + (q.cut ? 0 : up[k] * g.h); p[a + 2] = q.z - q.fx * w; c[b] = 0.86; c[b + 1] = 0.97; c[b + 2] = 1; c[b + 3] = q.cut ? 0 : pale[k] * g.f * 0.9; } }
  wakeGeo.setDrawRange(0, (n - 1) * 24); wakeGeo.attributes.position.needsUpdate = wakeGeo.attributes.color.needsUpdate = true;
}
// Going up a ramp it squares up behind him. Halfway up the air it starts to swing, and by the top it has gone right round and over his head, so the ramp sits at the bottom of the screen,
// the ground he is about to ride fills the rest, and "up" is already the way he will roll out. Then it sinks in behind him as the curve flattens.
function skateCamera(dt) {
  const P = Player, S = P.sk, C = Cam, vert = S.mode === 'vert' && !(S.cross && S.cross.rail), lip = S.mode === 'lip', pipe = S.mode === 'pipe', q = S.pipe, climb = pipe && S.vs > 0 && S.a > 0.2, g = SK.g * 0.8 * World.grav, up = vert ? P.pos.y - q.y0 - q.R : 0, rise = vert ? Math.max(0, P.vel.y) : 0, fall = (vert && up >= rise * rise / (2 * g)) || (pipe && S.vs <= 0), k = clamp(S.over || 0, 0, 1);
  if (fall) {
    if (!k) { S.camT = Math.max(0.42, rise / g); S.camYaw = C.yaw; S.camPitch = C.pitch; const out = q.yaw + Math.PI; S.camTurn = angDiff(out, C.yaw); if (Math.abs(S.camTurn) > 2.6) S.camTurn = (S.vu < 0 ? -1 : 1) * (S.camTurn * (S.vu < 0 ? -1 : 1) + Math.PI * 2) % (Math.PI * 2); }
    S.over = Math.min(1, k + dt / S.camT);
    const e = smooth(S.over), down = pipe ? lerp(0.95, 1.47, Math.sin(S.a)) : 1.47; S.left = q; C.yaw = S.camYaw + S.camTurn * e; C.pitch = lerp(S.camPitch, down, smooth(Math.min(1, S.over * 1.25))); C.idle = 9;
    const a = pipe ? Math.sin(S.a) : 1; C.back = lerp(C.back || 0, 3.5 * a + (vert ? clamp(up * 0.2, 0, 2) : 0), 1 - Math.exp(-5 * dt)); C.lead = [q.nx * 4.2 * e * a, q.nz * 4.2 * e * a]; return;
  }
  const far = S.left ? S.left.d(P.pos.x, P.pos.z) / (S.left.R + 15) : 1, high = S.mode === 'ground' && far > 0 && far < 1 && angDiff(P.yaw, S.left.yaw + Math.PI) ** 2 < 1 ? lerp(0.95, 0.27, far) : 0.27; if (far >= 1 || climb) S.left = null;      // stays up till the ramp behind him is out of the shot
  S.over = 0; C.back = lerp(C.back || 0, vert ? 2.5 : 0, 1 - Math.exp(-4 * dt)); const locked = vert || lip || climb; if (C.idle < (locked ? 0.15 : 0.6)) return;
  C.yaw += angDiff(locked ? q.yaw : P.yaw, C.yaw) * Math.min(1, (locked ? 7 : 4.2) * dt); C.pitch += ((lip ? 0.35 : high) - C.pitch) * Math.min(1, (vert ? 5.5 : 3.5) * dt);
}

function stepSkate(dt, playing) {
  const P = Player; if (P.sk && P.state !== 'skate') { if (P.state === 'air' && P.jumpType === 'bounce') { P.state = 'skate'; P.jumpType = ''; const y = P.vel.y; takeOff(); P.vel.y = Math.min(y, 11); } else { World.board = null; unmount(); } }
  if (playing) { edgeTurn(dt); keepAbove(); } stepItems(dt, playing); stepBolts(dt); stepRabid(dt, playing); showItem(); if (World.items) lureCaps(dt);
}
