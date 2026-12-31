/* =====================================================================
   THE LID: a magic trash can lid he rides like a skateboard.
   Items live in cans: itemCan(x, z) puts one anywhere. Ramps: quarterPipe(). Anything in World.wires or on a ramp's lip can be ground.
   ===================================================================== */
const SK = { g: 24, pipeG: 15, cruise: 11, push: 15.5, tuck: 19, max: 21, refill: 20, capLimit: 50 };
const MOVES = {   // by stick: none, left, right, up, down. [name, seconds, rolls, turns, tumbles]
  flip: [['LID FLIP', 0.42, 1, 0, 0], ['BIN SPIN', 0.42, 0, 1, 0], ['DUMPSTER FLIP', 0.6, 2, 0, 0], ['TRASH TUMBLE', 0.52, 0, 0, 1], ['RACCOON ROLL', 0.58, 1, 1, 0]],
  grab: ['RIM GRAB', 'STINK GRAB', 'TAIL TUG', 'SUPER LID', 'BELLY SCRATCH'], grind: ['RAIL SCRAPE', 'GARBAGE GRIND', 'LID SLIDE', 'NOSE PICK', 'TAIL DRAG'],
  lip: ['LID STALL', 'LID STALL', 'LID STALL', 'DUMPSTER STAND', 'TAIL HANG']
};
const stickWay = () => { const x = Input.moveX, y = Input.moveY; return Math.hypot(x, y) < 0.5 ? 0 : Math.abs(x) > Math.abs(y) ? (x < 0 ? 1 : 2) : y > 0 ? 3 : 4; };
const PAYOUT = [0, 1, 4, 8, 13, 20];

/* ---------- the board ---------- */
const lidBoard = new THREE.Group(); lidBoard.visible = false; scene.add(lidBoard);
function lidModel() {
  const g = new THREE.Group(), m = new THREE.Mesh(lidGeo, new THREE.MeshPhongMaterial({ map: TX.lid, emissiveMap: TX.lid, emissive: 0xa89060, specular: 0xfff0b0, shininess: 45 })); m.rotation.x = -Math.PI / 2; m.scale.set(0.78, 0.78, 0.42); m.castShadow = true; g.add(m);
  const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffb020, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(3.6); g.add(q); g.userData.glow = q; return g;
}
let boardGlow = null;

/* ---------- items in cans ---------- */
function itemCan(x, z, y) {
  addCan(x, z, y); const W = World, can = W.cans[W.cans.length - 1], it = { can, drop: null, t: 0 };
  const lid = lidModel(); lid.position.set(0, 2.5, 0); lid.scale.setScalar(0.8); can.g.add(lid); it.sign = lid; (W.items = W.items || []).push(it); W.trickCaps = 0; W.trickLife = false; return it;
}
function dropBoard(it, x, y, z) { it.drop = lidModel(); it.drop.position.set(x, y + 0.9, z); it.drop.userData.y = y + 0.9; it.drop.userData.wait = 0.5; World.group.add(it.drop); }
function stepItems(dt, playing) {
  const W = World, P = Player; if (!W.items) return;
  for (const it of W.items) {
    it.sign.rotation.y += dt * 2; it.sign.rotation.z = 0.5; it.sign.position.y = 2.5 + Math.sin(Game.time * 2.5) * 0.15;
    if (!it.can.live && !it.used) { it.used = true; it.t = 0; Sound.appear(); dropBoard(it, it.can.x, it.can.y, it.can.z); }
    if (it.drop) { const d = it.drop, u = d.userData; u.wait -= dt; d.rotation.y += dt * 3; d.rotation.z = 0.45; d.position.y = u.y + Math.sin(Game.time * 3) * 0.12;
      if (playing && u.wait < 0 && !P.sk && ['ground', 'air', 'slide', 'dive', 'rollout'].includes(P.state) && Math.hypot(P.pos.x - d.position.x, P.pos.z - d.position.z) < 1.5 && Math.abs(P.pos.y + 0.8 - d.position.y) < 1.8) { W.group.remove(d); it.drop = null; W.board = it; mount(); } }
    else if (it.used && W.board !== it) { it.t += dt; if (it.t > (it.instant ? 0 : SK.refill) && Math.hypot(P.pos.x - it.can.x, P.pos.z - it.can.z) > 2.5) { it.used = false; it.can.live = true; W.group.add(it.can.g); W.solids.push(it.can.solid); puff(it.can.x, it.can.y + 1, it.can.z, 0xffe080, 12, 5); } }
  }
}

/* ---------- on and off ---------- */
function mount() {
  const P = Player, v = Math.max(5, Math.hypot(P.vel.x, P.vel.z)); P.set('skate'); P.jumpType = ''; P.whipT = 0; P.crouching = false; P.ground = null; P.skid = 0;
  P.sk = { mode: 'air', v, spin: 0, stance: 0, trick: null, combo: [], grace: 0, atk: 0, bal: 0, charge: 0, grab: 9, flip: 9, grind: 9, up: 9, down: 9, man: 9, lean: 0, n: new V3(0, 1, 0), f: new V3(Math.sin(P.yaw), 0, Math.cos(P.yaw)), dead: 0, roll: 0 }; P.vel.set(Math.sin(P.yaw) * v, 4, Math.cos(P.yaw) * v);
  if (!lidBoard.children.length) { const m = lidModel(); boardGlow = m.userData.glow; lidBoard.add(m); }
  P.sk.dead = deadCount(); Sound.appear(); Sound.double();
  HUD.toast(Input.pad ? 'A ollie, X flip, B grab, Y grind, LB / RB spin, LT hop off' : 'SPACE ollie, J flip, K grab, L grind, Q / R spin, SHIFT hop off', 7);
}
function unmount() { const P = Player; P.sk = null; reggie.legs[0].rotation.z = reggie.legs[1].rotation.z = 0; reggie.root.scale.setScalar(1.02); lidBoard.visible = false; $('bal').style.display = 'none'; HUD.last = ''; }
function hopOff() { const P = Player, S = P.sk, it = World.board; if (S.combo.length) payOut(); World.board = null; unmount(); if (it) { const g = groundAt(P.pos.x, P.pos.y, P.pos.z).h; if (g > P.pos.y - 6 && !waterAt(P.pos.x, P.pos.z)) { dropBoard(it, P.pos.x, g, P.pos.z); it.drop.userData.wait = 1.2; } } P.set('air'); P.jumpType = 'single'; P.airT = 0; P.vel.y = 8; P.vel.x *= 0.5; P.vel.z *= 0.5; Sound.jump(); }
function bail(why, dmg = 1) {
  const P = Player; if (!P.sk) return; const it = World.board; World.board = null; const c = P.sk.combo.length; unmount(); Sound.crash(); Sound.hurt(); HUD.hurt(); Cam.shake = 0.35; puff(P.pos.x, P.pos.y + 0.4, P.pos.z, 0xffd040, 22, 9); puff(P.pos.x, P.pos.y + 0.6, P.pos.z, 0xc87818, 10, 6);
  P.health = Math.max(0, P.health - dmg); P.vel.set(P.vel.x * 0.55, 7, P.vel.z * 0.55); P.set('hurt'); P.jumpType = ''; P.whipT = 0; P.invuln = 1.6; HUD.toast(why + (c ? ' Combo lost!' : ''), 2); if (P.health <= 0) { Game.die(); return; }
  if (it && it.instant) { const g = groundAt(P.pos.x, P.pos.y, P.pos.z).h; if (g > P.pos.y - 40 && !waterAt(P.pos.x, P.pos.z)) { dropBoard(it, P.pos.x, g, P.pos.z); it.drop.userData.wait = 1; } }   // testing: a fresh lid right where he fell
}

/* ---------- combos ---------- */
const deadCount = () => World.enemies.reduce((n, e) => n + (e.dead ? 1 : 0), 0);
function addTrick(name) {
  const S = Player.sk; S.combo.push(name); S.grace = 0.45; S.atk = 0.3; const L = S.combo.slice(-3); Sound.tone(420 + S.combo.length * 90, 620 + S.combo.length * 110, 0.12, 'triangle', 0.2);
  HUD.toast((S.combo.length > 3 ? '... ' : '') + L.join(' + ') + (S.combo.length > 1 ? '   x' + S.combo.length : ''), 2);
}
function payOut() { // landed it: bottlecaps, and once a visit a life for six different tricks in one go
  const P = Player, S = P.sk, W = World, uniq = new Set(S.combo).size, worth = Math.min(5, Math.floor(uniq + (S.combo.length - uniq) * 0.34)), n = PAYOUT[worth]; S.combo = [];
  const turn = rand(0, 6.28); for (let i = 0; i < n; i++) { const c = addCap(P.pos.x, P.pos.z, P.pos.y + 1), a = turn + i / n * 6.283; c.m.position.set(P.pos.x, P.pos.y + 1.2, P.pos.z); c.v = new V3(Math.cos(a) * 4 + P.vel.x, 9 + (i % 3) * 1.6, Math.sin(a) * 4 + P.vel.z); c.wait = 0.4 + i * 0.03; c.lure = true; c.free = W.trickCaps++ >= SK.capLimit; }
  S.v = Math.min(SK.max, S.v + uniq * 0.8);
  if (uniq >= 6 && !W.trickLife) { W.trickLife = true; Game.lives++; Sound.fanfare(); lifePop(P.pos); HUD.toast('SICK! ' + uniq + ' different tricks. EXTRA LIFE!', 3.5); }
  else { Sound.cap(); if (worth >= 3) { Sound.double(); HUD.toast(worth >= 5 ? 'JACKPOT!  x' + uniq : 'CLEAN!  x' + uniq, 1.8); } }
}
function lifePop(p) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 5, 0, 6.283, 0, Math.PI / 2), flat(0x1c1a22)), b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.6), flat(0x1c1a22)), c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.06), flat(0xd4302a)); b.position.set(0, 0.04, 0.75); c.position.set(0, 0.28, 0.56); c.rotation.x = -0.4; g.add(a, b, c); g.position.set(p.x, p.y + 2, p.z); World.group.add(g); const t0 = Game.time; World.movers.push({ update: t => { const k = t - t0; if (k > 1.8) { g.visible = false; return; } g.position.set(Player.pos.x, Player.pos.y + 2.2 + Math.sin(Math.min(1, k) * 1.57) * 1.6, Player.pos.z); g.rotation.y = k * 7; } }); }
function lureCaps(dt) { let old = false; for (const c of World.caps) if (c.lure) { if (!c.live) { old = true; continue; } if (c.wait <= 0) { c.v = null; const p = c.m.position, q = Player.pos, k = Math.min(1, (6 - c.wait * 6) * dt); c.wait -= dt; p.x += (q.x - p.x) * k; p.y += (q.y + 0.8 - p.y) * k; p.z += (q.z - p.z) * k; } } if (old) World.caps = World.caps.filter(c => c.live || !c.lure); }

/* ---------- quarter pipes ----------
   (x, z) is the middle of the lip, n points out of the ramp. Riding one is done on the exact curve, not on the collision boxes. */
function quarterPipe(x, z, nx, nz, hw, R) {
  const W = World, y0 = terrainAt(x + nx * R, z + nz * R), p = { x, z, nx, nz, hw, R, y0, yaw: Math.atan2(-nx, -nz) }; p.rx = -Math.cos(p.yaw); p.rz = Math.sin(p.yaw);
  p.d = (X, Z) => (X - x) * nx + (Z - z) * nz; p.u = (X, Z) => (X - x) * p.rx + (Z - z) * p.rz; p.h = d => R - Math.sqrt(Math.max(0, R * R - (R - d) ** 2)); p.has = (X, Z) => { const d = p.d(X, Z); return d >= 0 && d < R && Math.abs(p.u(X, Z)) <= hw; };
  if (!W.pipes) { W.pipes = []; const land = W.terrain; W.terrain = (X, Z) => { let h = land(X, Z); for (const q of W.pipes) if (q.has(X, Z)) h = Math.max(h, q.y0 + q.h(q.d(X, Z))); return h; }; } W.pipes.push(p);
  W.wires.push({ x0: x + p.rx * hw, z0: z + p.rz * hw, x1: x - p.rx * hw, z1: z - p.rz * hw, y: y0 + R, lip: p });
  const box = (d0, d1, h) => { const X = [x + nx * d0, x + nx * d1], Z = [z + nz * d0, z + nz * d1], e = Math.abs(nx) > 0.5 ? [0, hw] : [hw, 0]; W.solids.push({ x0: Math.min(...X) - e[0], x1: Math.max(...X) + e[0], z0: Math.min(...Z) - e[1], z1: Math.max(...Z) + e[1], y0: y0 - 1, y1: y0 + h, noCam: true }); };
  box(-3.4, 0, R); for (let i = 0; i < 9; i++) { const d = (i + 1) * R / 10; box(i * R / 10, d, p.h(d) - 0.03); }
  const at = (u, d, h) => [x + p.rx * u + nx * d, y0 + h, z + p.rz * u + nz * d], pos = [], uv = [], N = 14, quad = (a, b, c, e, U) => { [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [e, 3]].forEach(([q, k]) => { pos.push(...q); uv.push(...U[k]); }); };
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI / 2, b = (i + 1) / N * Math.PI / 2, A = [R - R * Math.sin(a), R - R * Math.cos(a)], B = [R - R * Math.sin(b), R - R * Math.cos(b)]; quad(at(-hw, ...A), at(hw, ...A), at(hw, ...B), at(-hw, ...B), [[0, a * R / 3], [hw * 2 / 3, a * R / 3], [hw * 2 / 3, b * R / 3], [0, b * R / 3]]); for (const s of [-hw, hw]) quad(at(s, ...A), at(s, ...B), at(s, B[0], 0), at(s, A[0], 0), [[A[0] / 3, A[1] / 3], [B[0] / 3, B[1] / 3], [B[0] / 3, 0], [A[0] / 3, 0]]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.wood, side: THREE.DoubleSide, color: 0xffe2b8 })); m.receiveShadow = m.castShadow = true; W.group.add(m);
  const c = at(0, -1.7, R / 2), long = Math.abs(nx) > 0.5; deco(boxGeo(long ? 3.4 : hw * 2, R, long ? hw * 2 : 3.4, 3), TX.wood, ...c); const lip = new THREE.CylinderGeometry(0.13, 0.13, hw * 2, 8).rotateX(Math.PI / 2); if (!long) lip.rotateY(Math.PI / 2); paint(lip, 0xe8ecf4, ...at(0, 0.02, R)); return p;
}
function skateRail(x0, z0, x1, z1, h) { const y = Math.max(terrainAt(x0, z0), terrainAt(x1, z1)) + h, len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); World.wires.push({ x0, z0, x1, z1, y }); paint(boxGeo(0.2, 0.14, len, 0).rotateY(a), 0xffc828, (x0 + x1) / 2, y - 0.07, (z0 + z1) / 2); for (const t of [0.06, 0.5, 0.94]) paint(boxGeo(0.14, h, 0.14, 0), 0x50545e, lerp(x0, x1, t), y - h / 2 - 0.1, lerp(z0, z1, t)); }

/* ---------- riding ---------- */
function rideSkate(dt) {
  const P = Player, S = P.sk, I = Input, W = World; if (I.pressed.drop || (!I.pad && I.pressed.crouch)) { hopOff(); return; }
  const water = W.waters.length && waterAt(P.pos.x, P.pos.z); if (water && water.y - P.pos.y > 0.7) { W.board = null; unmount(); P.set('air'); P.jumpType = 'fall'; P.airT = 1; return; }
  for (const k of ['flip', 'grab', 'grind', 'up', 'down', 'man']) S[k] += dt; if (I.pressed.attack && !I.pressed.grind) S.flip = 0; if (I.pressed.grab) S.grab = 0; if (I.pressed.grind) S.grind = 0;
  if (I.moveY > 0.6) S.up = 0; if (I.moveY < -0.6) S.down = 0; if (S.up < 0.25 && S.down < 0.25 && S.up !== S.down) { S.man = 0; S.nose = S.up < S.down; }   // flick up and down: balance on the edge
  S.atk -= dt; if (I.pressed.jump) S.charge = 0.001; let pop = 0; if (S.charge > 0) { if (I.jumpHeld) { S.charge += dt; if (S.charge >= 0.45 && S.charge - dt < 0.45) { S.full = 0.25; Sound.tone(1100, 1500, 0.07, 'triangle', 0.14); } } else { S.snap = 0.2; pop = 9.2 + 4.6 * clamp(S.charge / 0.45, 0, 1); S.charge = 0; } }
  const d = deadCount(); if (d > S.dead) { for (let i = S.dead; i < d; i++) addTrick('BONK'); if (S.mode === 'air' || S.mode === 'vert') P.vel.y = Math.max(P.vel.y, 7); } S.dead = d;
  S.lean += (I.moveX - S.lean) * Math.min(1, 9 * dt);
  if (S.mode === 'ground') skateGround(dt, pop); else if (S.mode === 'pipe') skatePipe(dt, pop); else if (S.mode === 'grind') skateGrind(dt, pop); else if (S.mode === 'lip') skateLip(dt, pop); else skateAir(dt);
  if (P.state !== 'skate' || !P.sk) return;
  const wobbly = S.mode === 'grind' || S.mode === 'lip' || S.manual; if (S.trick || wobbly || S.atk > 0 || (S.spin && I.spin)) P.whipT = 0.12; else P.whipT = 0;   // any trick hits like a tail whip
  $('bal').style.display = wobbly ? 'block' : 'none'; $('bal').className = S.manual ? 'tall' : ''; if (wobbly) $('needle').style.left = 50 + S.bal * 46 + '%';
  if (W.kill ? W.kill(P.pos) : P.pos.y < -5 && Game.where === 'level') { unmount(); W.board = null; Game.die(true); }
}
function skateGround(dt, pop) {
  const P = Player, S = P.sk, I = Input, W = World, was = P.pos.y;
  if (S.manual) { S.manT += dt; S.bal += (S.bal * (0.55 + S.manT * 0.12) + S.tip) * dt + I.moveY * 1.9 * clamp((S.manT - 0.15) * 4, 0, 1) * dt;   // the flick that started it does not tip him
    S.v = Math.max(5, S.v - dt); S.grace = 0.45; if (Math.abs(S.bal) > 1) { bail('Tipped over!'); return; } if (S.manT > 6 || S.v <= 5) S.manual = false; }
  else {
    const tuck = S.charge > 0.08, top = tuck ? SK.tuck : I.moveY > 0.2 ? SK.push : SK.cruise; if (I.moveY < -0.3) S.v = Math.max(0, S.v - 24 * dt); else if (S.v < top && (S.v > 1 || tuck || I.moveY > 0.2)) S.v = Math.min(top, S.v + (tuck ? 17 : 13) * dt); else if (S.v > top) S.v -= 2.6 * dt;
    if (S.combo.length) { if (S.man < 0.35 || S.keep) { S.keep = false; S.man = 9; S.manual = true; S.manT = 0; S.bal = 0; S.tip = Math.random() < 0.5 ? -0.16 : 0.16; addTrick(S.nose ? 'TIPPY TOES' : 'TIPPY LID'); } else if ((S.grace -= dt) <= 0) payOut(); }
  }
  P.yaw -= I.moveX * (S.manual ? 1.2 : 2.9 - S.v * 0.05) * dt; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), sl = slopeAt(P.pos.x, P.pos.z), onLand = !P.ground; if (onLand && !S.onPipe) S.v = clamp(S.v - (sl.x * fx + sl.z * fz) * 11 * dt, 0, SK.max);
  if (pop) { P.vel.set(fx * S.v, pop + clamp(S.climb || 0, 0, 5), fz * S.v); takeOff(); Sound.jump(); return; }
  const n = Math.max(1, Math.ceil(S.v * dt / 0.18)), h = dt / n;
  for (let i = 0; i < n; i++) {
    P.pos.x += fx * S.v * h; P.pos.z += fz * S.v * h; const q = pipeAt(P.pos); if (q && P.pos.y < q.y0 + q.h(q.d(P.pos.x, P.pos.z)) + 0.6) { enterPipe(q, -(fx * q.nx + fz * q.nz) * S.v, (fx * q.rx + fz * q.rz) * S.v); return; }
    const w = pushOut(P.pos, CFG.radius, CFG.height); if (w && !hitWall(w)) return;
    for (const c of W.poles) if (P.pos.y >= c.y0 - 0.5 && P.pos.y < c.y1 - 0.5 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < c.r + 0.35) { const k = Math.hypot(P.pos.x - c.x, P.pos.z - c.z) || 1; if (!hitWall({ x: (P.pos.x - c.x) / k, z: (P.pos.z - c.z) / k })) return; pushAway(P.pos, c, c.r + 0.36); }
    const g = groundAt(P.pos.x, P.pos.y, P.pos.z); if (g.h >= P.pos.y - 0.5) { P.pos.y = g.h; P.ground = g.s; } else { P.vel.set(Math.sin(P.yaw) * S.v, clamp(S.climb || 0, 0, 8), Math.cos(P.yaw) * S.v); takeOff(); return; }
  }
  S.climb = lerp(S.climb || 0, (P.pos.y - was) / dt, 0.3); P.vel.set(Math.sin(P.yaw) * S.v, 0, Math.cos(P.yaw) * S.v);
  const s2 = onLand && !P.ground ? slopeAt(P.pos.x, P.pos.z) : { x: 0, z: 0 }, l = Math.hypot(s2.x, 1, s2.z); S.n.set(-s2.x / l, 1 / l, -s2.z / l); S.f.set(Math.sin(P.yaw), 0, Math.cos(P.yaw));
  if (S.v > 3) { S.roll -= dt * S.v; if (S.roll < 0) { S.roll = 2.2; Sound.noise(0.16, 260 + S.v * 16, 0.07); } }
}
const pipeAt = p => World.pipes && World.pipes.find(q => q.has(p.x, p.z));
function takeOff() { const P = Player, S = P.sk; S.mode = 'air'; S.manual = false; S.climb = 0; S.spin = 0; S.pipe = null; S.high = P.pos.y; P.ground = null; }
function hitWall(w) { // head on is a crash; anything else turns him along the wall
  const P = Player, S = P.sk, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), into = -(fx * w.x + fz * w.z); if (into <= 0) return true;
  if (into > 0.8 && S.v > 9) { bail('CRUNCH!'); return false; } if (into > 0.8) { S.v = 0; return true; }
  const tx = fx + w.x * into, tz = fz + w.z * into, l = Math.hypot(tx, tz) || 1; P.yaw = Math.atan2(tx / l + w.x * 0.05, tz / l + w.z * 0.05); S.v *= 1 - into * 0.25; return true;
}
function enterPipe(q, up, side) { const P = Player, S = P.sk, d = clamp(q.d(P.pos.x, P.pos.z), 0, q.R); S.mode = 'pipe'; S.manual = false; S.pipe = q; S.a = Math.asin(clamp(1 - d / q.R, 0, 1)); S.vs = up; S.vu = side; S.phi = Math.atan2(side, up); S.uPos = q.u(P.pos.x, P.pos.z); P.ground = null; }
function skatePipe(dt, pop) {
  const P = Player, S = P.sk, q = S.pipe, I = Input; let v = Math.hypot(S.vs, S.vu); const t = Math.atan2(S.vu, S.vs) + I.moveX * 1.9 * dt; S.vs = v * Math.cos(t); S.vu = v * Math.sin(t);
  S.vs -= SK.pipeG * Math.sin(S.a) * dt; const tuck = S.charge > 0.08; if ((tuck || I.moveY > 0.2) && S.a < 0.9 && Math.abs(S.vs) < (tuck ? SK.tuck : SK.push)) S.vs += Math.sign(S.vs) * (tuck ? 15 : 9) * dt;
  if (pop) { if (S.a > 0.6 && S.vs > 0) { S.vs += pop * 0.42; Sound.jump(); } else { place(); const c = Math.cos(S.a), s = Math.sin(S.a); P.vel.set(-q.nx * S.vs * c + q.nx * s * pop * 0.5 + q.rx * S.vu, S.vs * s + pop * c, -q.nz * S.vs * c + q.nz * s * pop * 0.5 + q.rz * S.vu); P.yaw = Math.atan2(P.vel.x, P.vel.z); S.v = Math.hypot(P.vel.x, P.vel.z); takeOff(); Sound.jump(); return; } }
  S.a += S.vs / q.R * dt; S.uPos += S.vu * dt; S.grace = 0.6; if (S.vs < 0 && S.man < 0.35) S.keep = true;   // a combo stays alive on the ramp: flick on the way down and he rolls out balancing
  S.v = Math.hypot(S.vs, S.vu);
  if (S.a <= 0) { S.a = 0; place(); const vx = -q.nx * S.vs + q.rx * S.vu, vz = -q.nz * S.vs + q.rz * S.vu; P.pos.x += q.nx * 0.05; P.pos.z += q.nz * 0.05; P.pos.y = terrainAt(P.pos.x, P.pos.z); P.yaw = Math.atan2(vx, vz); S.mode = 'ground'; S.pipe = null; S.climb = 0; S.v = Math.min(SK.max, Math.hypot(vx, vz)); return; }
  if (S.a >= Math.PI / 2) { S.a = Math.PI / 2; S.mode = 'vert'; S.spin = 0; S.high = 0; S.turned = false; P.pos.set(q.x + q.nx * 0.16 + q.rx * S.uPos, q.y0 + q.R, q.z + q.nz * 0.16 + q.rz * S.uPos); P.vel.set(q.rx * S.vu, S.vs, q.rz * S.vu); S.trick = null; if (S.grind < 0.4 || I.grindHeld) lipOrGrind(); else Sound.whip(); return; }
  if (Math.abs(S.uPos) > q.hw) { place(); const c = Math.cos(S.a); P.vel.set(-q.nx * S.vs * c + q.rx * S.vu, S.vs * Math.sin(S.a), -q.nz * S.vs * c + q.rz * S.vu); P.yaw = Math.atan2(P.vel.x, P.vel.z); P.pos.x += q.rx * Math.sign(S.uPos) * 0.5; P.pos.z += q.rz * Math.sign(S.uPos) * 0.5; S.v = Math.hypot(P.vel.x, P.vel.z); takeOff(); return; }
  place();
  function place() { const s = Math.sin(S.a), c = Math.cos(S.a), d2 = q.R * (1 - s); P.pos.set(q.x + q.nx * d2 + q.rx * S.uPos, q.y0 + q.R * (1 - c), q.z + q.nz * d2 + q.rz * S.uPos); P.vel.set(-q.nx * S.vs * c + q.rx * S.vu, S.vs * s, -q.nz * S.vs * c + q.rz * S.vu); S.n.set(q.nx * s, c, q.nz * s); S.phi = turnToward(S.phi, Math.atan2(S.vu, S.vs), 11 * dt); pipeFace(); }
}
function pipeFace() { const S = Player.sk, q = S.pipe, a = Math.sin(S.phi), b = Math.cos(S.phi), c = Math.cos(S.a), s = Math.sin(S.a); S.f.set(q.rx * a - q.nx * c * b, s * b, q.rz * a - q.nz * c * b); }
function airTricks(dt) {
  const S = Player.sk, I = Input; const turn = I.spin; if (Math.abs(turn) > 0.3) S.spin -= Math.sign(turn) * 6.6 * dt; else if (S.spin) { const near = Math.round(S.spin / Math.PI) * Math.PI; S.spin += clamp(near - S.spin, -3.4 * dt, 3.4 * dt); }
  if (!S.trick) { if (S.flip < 0.14) { const m = MOVES.flip[stickWay()]; S.flip = 9; S.trick = { kind: 'flip', m, t: 0 }; addTrick(m[0]); Sound.whip(); } else if (S.grab < 0.14) { S.grab = 9; const w = stickWay(); S.trick = { kind: 'grab', w, t: 0 }; addTrick(MOVES.grab[w]); Sound.dive(); } }
  else { S.trick.t += dt; if (S.trick.kind === 'flip' ? S.trick.t >= S.trick.m[1] : S.trick.t > 0.22 && !I.grabHeld) S.trick = null; }
}
function landed() { // true if he rides away
  const P = Player, S = P.sk, t = S.trick; if (t && (t.kind === 'grab' ? t.t > 0.22 || t.t < 0.12 : t.t < t.m[1] * 0.74)) { bail(t.kind === 'grab' ? 'Let go of the lid!' : 'Mid-flip!'); return false; }
  const near = Math.round(S.spin / Math.PI), off = Math.abs(S.spin - near * Math.PI); if (off > 1.05) { bail('Sideways!'); return false; }
  if (near) addTrick(Math.abs(near) * 180 + ' SPIN'); S.stance += near * Math.PI; S.spin = 0; S.trick = null; S.grace = 0.45; Sound.land(); Sound.noise(0.1, 700, 0.18); if (S.combo.length > 1) puff(P.pos.x, P.pos.y + 0.1, P.pos.z, 0xffe080, 8, 5); return true;
}
function skateAir(dt) {
  const P = Player, S = P.sk, I = Input, W = World; airTricks(dt); if (S.grind < 0.3 && tryGrind()) return;
  P.vel.y = Math.max(-CFG.maxFall, P.vel.y - (S.mode === 'vert' ? SK.g * 0.8 : SK.g) * W.grav * dt);
  if (S.mode === 'vert') { // straight up over the lip, and back down the same wall
    const q = S.pipe; S.uPos = clamp(S.uPos + S.vu * dt, -q.hw + 0.4, q.hw - 0.4); P.pos.set(q.x + q.nx * 0.16 + q.rx * S.uPos, P.pos.y + P.vel.y * dt, q.z + q.nz * 0.16 + q.rz * S.uPos); const base = P.vel.y > 0 ? 0 : Math.PI; S.phi = turnToward(S.phi, base, 5.5 * dt); S.n.set(q.nx, 0, q.nz); pipeFace(); P.yaw = q.yaw;
    if (P.vel.y < 0 && P.pos.y <= q.y0 + q.R) { S.mode = 'pipe'; S.a = Math.PI / 2 - 0.001; S.vs = Math.max(-SK.max, P.vel.y); if (!landed()) { if (P.state === 'hurt') P.vel.set(q.nx * 5, 5, q.nz * 5); return; } P.pos.y = q.y0 + q.R - 0.02; } return;
  }
  P.yaw -= I.moveX * 0.9 * dt; S.v = Math.hypot(P.vel.x, P.vel.z); P.vel.x = Math.sin(P.yaw) * S.v; P.vel.z = Math.cos(P.yaw) * S.v; S.n.lerp(new V3(0, 1, 0), Math.min(1, 6 * dt)).normalize(); S.f.set(Math.sin(P.yaw), 0, Math.cos(P.yaw)); S.high = Math.max(S.high || -99, P.pos.y);
  const n = Math.max(1, Math.ceil(Math.hypot(S.v, P.vel.y) * dt / 0.18)), h = dt / n;
  for (let i = 0; i < n; i++) {
    P.pos.x += Math.sin(P.yaw) * S.v * h; P.pos.z += Math.cos(P.yaw) * S.v * h;
    const q = P.vel.y <= 0 && pipeAt(P.pos); if (q) { const d = q.d(P.pos.x, P.pos.z), y = q.y0 + q.h(d); if (P.pos.y + P.vel.y * h <= y && P.pos.y > y - 1.2) { const vd = -(P.vel.x * q.nx + P.vel.z * q.nz), side = P.vel.x * q.rx + P.vel.z * q.rz, vy = P.vel.y; if (!landed()) return; enterPipe(q, vd * Math.cos(S.a = Math.asin(clamp(1 - d / q.R, 0, 1))) + vy * Math.sin(S.a), side); return; } }
    const w = pushOut(P.pos, CFG.radius, CFG.height); if (w && !hitWall(w)) return;
    const was = P.pos.y, g = groundAt(P.pos.x, was, P.pos.z); let y = was + P.vel.y * h; if (P.vel.y > 0) for (const s of W.solids) { const c = nearOn(s, P.pos.x, P.pos.z); if ((P.pos.x - c.x) ** 2 + (P.pos.z - c.z) ** 2 < 0.09 && was + CFG.height <= s.y0 + 0.05 && y + CFG.height > s.y0) { y = s.y0 - CFG.height; P.vel.y = 0; } } P.pos.y = y;
    if (P.vel.y <= 0 && y <= g.h) { P.pos.y = g.h; P.ground = g.s; if ((S.high - g.h) * W.grav > 38) { bail('SPLAT!', 3); return; } P.vel.y = 0; if (!landed()) return; S.mode = 'ground'; S.climb = 0; return; }
  }
}
function tryGrind() {
  const P = Player, S = P.sk; if (P.vel.y > 5 || S.trick) return false; if (S.mode === 'vert') { const y = P.pos.y - S.pipe.y0 - S.pipe.R; if (y > 1.5) return false; lipOrGrind(); return true; } let best = null, bd = 1.7;
  for (const w of World.wires) { const dx = w.x1 - w.x0, dz = w.z1 - w.z0, L = Math.hypot(dx, dz), t = clamp(((P.pos.x - w.x0) * dx + (P.pos.z - w.z0) * dz) / (L * L), 0, 1), d = Math.hypot(P.pos.x - w.x0 - dx * t, P.pos.z - w.z0 - dz * t), y = P.pos.y - w.y; if (d < bd && y > -0.7 && y < 1.5) { bd = d; best = { w, L, t: t * L, x: dx / L, z: dz / L }; } }
  if (!best) return false; const side = P.vel.x * best.x + P.vel.z * best.z, back = side < 0 || (Math.abs(side) < 0.5 && I0() < 0); S.rail = best; S.dir = back ? -1 : 1; S.v = clamp(Math.max(Math.abs(side), S.v * 0.8), 8, SK.max); S.grind = 9; const near = Math.round(S.spin / Math.PI); if (near) addTrick(Math.abs(near) * 180 + ' SPIN'); S.stance += near * Math.PI; S.spin = 0; S.way = stickWay(); addTrick(MOVES.grind[S.way]); S.mode = 'grind'; S.pipe = null; S.bal = 0; S.tip = Math.random() < 0.5 ? -0.26 : 0.26; S.clang = 0; Sound.tone(900, 500, 0.12, 'square', 0.12); return true;
}
const I0 = () => Input.moveX;
// at the top of a ramp: going sideways he grinds the edge, going straight up he balances on it for as long as the button is held
function lipOrGrind() {
  const P = Player, S = P.sk, w = stickWay(), q = S.pipe, near = Math.round(S.spin / Math.PI);
  if (Math.abs(S.vu) > 3.5 || w === 1 || w === 2) { const u = S.uPos; P.vel.set(q.rx * S.vu, 0, q.rz * S.vu); if (Math.abs(S.vu) < 1) S.vu = w === 1 ? -1 : 1; P.vel.x = q.rx * S.vu; P.vel.z = q.rz * S.vu; P.pos.y = q.y0 + q.R; S.uPos = u; S.mode = 'air'; if (tryGrind()) return; }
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
  const P = Player, S = P.sk, r = S.rail, w = r.w; r.t += S.dir * S.v * dt; S.v = Math.max(7, S.v - 0.8 * dt); S.grace = 0.45; P.yaw = Math.atan2(r.x * S.dir, r.z * S.dir); S.n.set(0, 1, 0); S.f.set(r.x * S.dir, 0, r.z * S.dir);
  S.bal += (S.bal * 1.2 + S.tip) * dt + Input.moveX * 2.4 * dt; P.pos.set(w.x0 + r.x * r.t, w.y + 0.04, w.z0 + r.z * r.t); P.vel.set(r.x * S.dir * S.v, 0, r.z * S.dir * S.v); if (Math.random() < dt * 40) puff(P.pos.x, P.pos.y, P.pos.z, 0xffd860, 1, 4); S.clang -= dt; if (S.clang < 0) { S.clang = 0.09; Sound.noise(0.1, 2600, 0.1); }
  if (Math.abs(S.bal) > 1) { bail('Slipped off!'); return; }
  if (pop || r.t < 0 || r.t > r.L) { if (w.lip) { const q = w.lip; P.pos.x += q.nx * 0.6; P.pos.z += q.nz * 0.6; P.yaw = Math.atan2(P.vel.x + q.nx * 4, P.vel.z + q.nz * 4); } P.vel.y = pop || 3; P.vel.x = Math.sin(P.yaw) * S.v; P.vel.z = Math.cos(P.yaw) * S.v; takeOff(); P.vel.y = pop || 3; if (pop) Sound.jump(); }
}

/* ---------- how it looks ---------- */
const SKM = new THREE.Matrix4(), SKQ = new THREE.Quaternion(), SKE = new THREE.Euler();
function poseSkate(dt) {
  const P = Player, S = P.sk, R = reggie; if (!S || P.state !== 'skate') { lidBoard.visible = false; return; }
  const up = S.n, f = S.f.clone().addScaledVector(up, -S.f.dot(up)).normalize(), side = new V3().crossVectors(up, f), T = S.trick, air = S.mode === 'air' || S.mode === 'vert'; S.stance += clamp(angDiff(0, S.stance), -2.5 * dt, 2.5 * dt);
  const q = R.root.quaternion.setFromRotationMatrix(SKM.makeBasis(side, up, f)); q.multiply(SKQ.setFromAxisAngle(new V3(0, 1, 0), S.spin + S.stance)); if (!air) q.multiply(SKQ.setFromAxisAngle(new V3(0, 0, 1), S.mode === 'grind' ? S.bal * -0.6 : S.lean * 0.22)); if (S.manual) q.multiply(SKQ.setFromAxisAngle(new V3(1, 0, 0), (S.nose ? 0.32 : -0.32) + S.bal * 0.3));
  let hip = 0.62, bx = 0.25, knee = -0.55, aA = -0.4, aB = -0.4, out = 1.05, lift = 0.17, by = 1.25, bz = 0, wide = 0.12, base = P.pos;
  if (air) { hip = 0.6; knee = -0.8; out = 1.45; }
  lidBoard.visible = true; lidBoard.position.copy(P.pos).addScaledVector(up, 0.14); lidBoard.quaternion.copy(q);
  if (T && T.kind === 'flip') { const k = Math.min(1, T.t / T.m[1]), e = smooth(k); lift += Math.sin(k * Math.PI) * 0.75; knee = -1.5; out = 1.7; lidBoard.quaternion.multiply(SKQ.setFromEuler(SKE.set(e * T.m[4] * 6.283, e * T.m[3] * 6.283, e * T.m[2] * 6.283))); }
  else if (T) { hip = 0.42; knee = -1.45; bx = 0.95; out = 0.3; const w = T.w; aA = w === 1 ? -2.7 : -0.9; aB = w === 2 ? -2.7 : w === 4 ? -2.9 : -0.9; if (w === 3) { bx = 1.4; hip = 0.75; knee = 0.1; aA = aB = -2.4; } if (w === 4) { bx = -0.5; } if (w === 1) bz = 0.4; if (w === 2) bz = -0.4; }
  else if (S.mode === 'lip') {
    bz = S.bal * 0.5; if (S.way === 3) { base = P.pos.clone(); base.y += 2.5; up.set(0, -1, 0); side.crossVectors(up, f); q.setFromRotationMatrix(SKM.makeBasis(side, up, f)).multiply(SKQ.setFromAxisAngle(new V3(0, 0, 1), S.bal * 0.6)); lidBoard.position.copy(base).addScaledVector(up, 0.14); lidBoard.quaternion.copy(q); hip = 0.72; knee = 0; bx = 0; by = 0; out = 0.15; aA = aB = -3.05; wide = 0.2 + Math.sin(Game.time * 5) * 0.12; }
    else if (S.way === 4) { q.multiply(SKQ.setFromAxisAngle(new V3(1, 0, 0), -0.75)); lidBoard.quaternion.copy(q); hip = 0.45; bx = 0.7; knee = -0.9; aA = -2.9; out = 0.5; wide = 0.5; }
    else { hip = 0.42; bx = 0.5; out = 1.6; wide = 0.75; }
  }
  else if (S.mode === 'grind') { out = 1.5; hip = 0.52; knee = -0.9; if (S.way === 2) lidBoard.quaternion.multiply(SKQ.setFromAxisAngle(new V3(0, 0, 1), 0.3)); if (S.way > 2) lidBoard.quaternion.multiply(SKQ.setFromAxisAngle(new V3(1, 0, 0), S.way === 3 ? 0.35 : -0.35)); bz = S.bal * 0.5; }
  // winding up: he sinks lower and lower, arms swing back, the lid brightens, and he trembles once it is as high as it goes
  S.snap = Math.max(0, (S.snap || 0) - dt); S.full = Math.max(0, (S.full || 0) - dt); const wind = S.charge > 0 && !T ? smooth(clamp(S.charge / 0.45, 0, 1)) : 0;
  if (wind) { const w = 0.6 + wind * 0.4; hip = lerp(hip, 0.24, w); bx = lerp(bx, 1.15, w); knee = lerp(knee, -0.5, w); wide = lerp(wide, 1.15, w); out = lerp(out, 0.9, w); aA = lerp(-0.4, 1.7, w); aB = lerp(-0.4, -1.1, w); if (wind >= 1) bz += Math.sin(Game.time * 60) * 0.035; }
  else if (S.snap > 0 && !T && air) { hip = 0.8; knee = 0; bx = -0.1; out = 2.5; aA = aB = 0; }
  { const sq = wind ? 0.86 - wind * 0.14 : S.snap > 0 && air ? 1.18 : 1, y = lerp(R.root.scale.y, sq, 1 - Math.exp(-18 * dt)); R.root.scale.set(1 + (1 - y) * 0.45, y, 1 + (1 - y) * 0.45); }   // squash and stretch
  if (wind && S.v > 12 && S.mode === 'ground' && Math.random() < dt * 30) puff(P.pos.x, P.pos.y + 0.1, P.pos.z, 0xffd040, 1, 3);
  lidBoard.scale.setScalar(1 + S.full * 0.7);
  R.root.position.copy(base).addScaledVector(up, lift); const k = 1 - Math.exp(-(S.snap > 0 ? 34 : 16) * dt), b = R.body; b.position.y = lerp(b.position.y, hip, k); b.rotation.set(lerp(b.rotation.x % 6.283, bx, k), lerp(b.rotation.y % 6.283, by, k), lerp(b.rotation.z, bz, k)); R.head.rotation.y = -by * 0.8;
  R.legs[0].rotation.x = lerp(R.legs[0].rotation.x, knee, k); R.legs[1].rotation.x = lerp(R.legs[1].rotation.x, knee * 0.8, k); R.arms[0].rotation.x = lerp(R.arms[0].rotation.x, aA, k); R.arms[1].rotation.x = lerp(R.arms[1].rotation.x, aB, k); R.arms[0].rotation.z = lerp(R.arms[0].rotation.z, -out, k); R.arms[1].rotation.z = lerp(R.arms[1].rotation.z, out, k); R.legs[0].rotation.z = lerp(R.legs[0].rotation.z, -wide, k); R.legs[1].rotation.z = lerp(R.legs[1].rotation.z, wide, k); R.root.visible = true;
  if (boardGlow) { const c = Math.min(6, S.combo.length); boardGlow.material.opacity = Math.min(1, 0.35 + c * 0.1 + wind * 0.35); boardGlow.scale.setScalar(3 + c * 0.7 + wind * 1.3 + S.full * 8); if (c > 1 && Math.random() < dt * c * 7) puff(P.pos.x, P.pos.y + 0.2, P.pos.z, 0xffd040, 1, 3); }
}
function skateCamera(dt) {
  const P = Player, S = P.sk; if (Cam.idle < 0.6) return; const ramp = S.mode === 'vert' || S.mode === 'lip' || (S.mode === 'pipe' && !(S.vs < 0 && S.a < 0.8)), way = ramp ? S.pipe.yaw : P.yaw; Cam.yaw += angDiff(way, Cam.yaw) * Math.min(1, (ramp ? 3 : 4.2) * dt); Cam.pitch += ((S.mode === 'vert' ? 0.12 : 0.27) - Cam.pitch) * Math.min(1, 3 * dt);
}

/* ---------- something to hit: blow-up dummies that get back up ---------- */
class Dummy extends Enemy {
  constructor(x, z) {
    super(x, terrainAt(x, z), z); this.r = 0.6; this.h = 2; const g = this.model = new THREE.Group(), b = this.tip = new THREE.Group(), red = flat(0xe0402c), white = flat(0xf6f0e4), dark = flat(0x181420), add = (q, m, X, Y, Z) => { const o = new THREE.Mesh(q, m); o.position.set(X, Y, Z); o.castShadow = true; b.add(o); return o; };
    add(new THREE.SphereGeometry(0.62, 10, 6), red, 0, 0.5, 0); add(new THREE.CylinderGeometry(0.42, 0.6, 0.8, 10), white, 0, 1.05, 0); add(new THREE.SphereGeometry(0.46, 10, 7), red, 0, 1.65, 0); for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.13, 7, 5), white, s * 0.17, 1.75, 0.38); add(new THREE.SphereGeometry(0.06, 6, 4), dark, s * 0.17, 1.75, 0.5); add(new THREE.ConeGeometry(0.13, 0.3, 5), red, s * 0.3, 2.1, 0); } add(new THREE.BoxGeometry(0.3, 0.06, 0.06), dark, 0, 1.5, 0.45); g.add(b); World.group.add(g);
  }
  think(dt) { this.face(Player.pos.x, Player.pos.z, dt, 3); this.tip.rotation.x = Math.sin(this.t * 2.2) * 0.12; this.tip.rotation.z = Math.sin(this.t * 1.7 + this.home.x) * 0.12; }
  kill() { if (this.dead) return; this.dead = true; this.dieT = 0.35; this.back = Game.time + 9; Sound.stomp(); Sound.tone(900, 120, 0.3, 'sawtooth', 0.15); puff(this.pos.x, this.pos.y + 1, this.pos.z, 0xff6040, 16, 7); }
  update(dt) { if (this.dead && Game.time > this.back && this.distToPlayer() > 5) { this.dead = false; this.model.scale.setScalar(1); this.t = 0; if (Player.sk) Player.sk.dead = deadCount(); } super.update(dt); }
  bump() { const P = Player; if (P.sk) { if (P.whipT <= 0) bail('BOING!'); } else pushAway(P.pos, this.pos, this.r + CFG.radius); }
}
function stepSkate(dt, playing) {
  const P = Player; if (P.sk && P.state !== 'skate') { if (P.state === 'air' && P.jumpType === 'bounce') { P.state = 'skate'; P.jumpType = ''; const y = P.vel.y; takeOff(); P.vel.y = Math.min(y, 11); } else { World.board = null; unmount(); } }
  stepItems(dt, playing); if (World.items) lureCaps(dt);
}
function skateSpot() { // the test spot on the street: two ramps facing each other, a rail, a can and some dummies
  quarterPipe(-30, 24, 1, 0, 8, 4.4); quarterPipe(30, 24, -1, 0, 8, 4.4); skateRail(-13, 11, 13, 11, 0.95); itemCan(8, 66).instant = true; for (const [x, z] of [[0, 25], [-19, 9], [19, 4], [-7, 52], [-22, 34]]) World.enemies.push(new Dummy(x, z));
}
