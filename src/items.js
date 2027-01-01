/* ================== THE JETPACK AND THE WAND ========================= */
// itemCan(x, z, y, kind): 'lid', 'jet' or 'wand'. One at a time: a new one takes the old one's place, and a hit from an enemy costs it.
const JET = { tank: 50, climb: 6.5, run: 13, roof: { hub: 62, level: 42, sewer: 60, snow: 126, dump: 82, diner: 48, bay: 96, cave: 46, cellar: 11, factory: 30, skate: 40, castle: 170 } }, WAND = { range: 20, speed: 27, wait: 0.36 };
const itemKind = () => Player.item ? Player.item.kind : '';
function jetModel() { // two shaken-up soda cans and a lot of tape
  const g = new THREE.Group(), put = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, flat(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  for (const s of [-1, 1]) { put(CYL(0.17, 0.17, 0.5, 12), s < 0 ? 0x2a9ad8 : 0xe8642c, s * 0.19, 0, 0); put(CYL(0.175, 0.175, 0.09, 12), 0xf6f0e0, s * 0.19, 0.05, 0); put(CYL(0.12, 0.17, 0.07, 12), 0xc8ccd4, s * 0.19, 0.28, 0); put(CYL(0.08, 0.14, 0.13, 10), 0x7a7e88, s * 0.19, -0.31, 0); }
  put(BOX(0.74, 0.12, 0.37), 0x9a9ea8, 0, -0.12, 0); put(BOX(0.2, 0.3, 0.1), 0x4a4650, 0, 0.02, 0.12); return g;
}
function wandModel() { // a chewed stick with a cold blue spark that will not go out
  const g = new THREE.Group(), stick = new THREE.Mesh(CYL(0.035, 0.05, 0.62, 6), flat(0x6a4526)); stick.castShadow = true; g.add(stick);
  const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: 0xc8f4ff })); tip.position.y = 0.4; tip.userData.live = true; g.add(tip);
  const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0x38a8ff, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); q.position.y = 0.4; q.scale.setScalar(0.9); g.add(q); return g;
}
function lootModel(kind) {
  if (kind === 'lid') return lidModel(); const g = new THREE.Group(), m = kind === 'jet' ? jetModel() : kind === 'rabid' ? popModel() : wandModel(); m.scale.setScalar(kind === 'jet' ? 1.6 : kind === 'rabid' ? 2.7 : 1.9); g.add(m);
  const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: kind === 'jet' ? 0xff9a40 : kind === 'rabid' ? 0x7aff20 : 0x38a8ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(3); g.add(q); return g;
}
const worn = { jet: jetModel(), wand: wandModel() }; worn.jet.position.set(0, 0.3, -0.42); worn.wand.position.set(0, -0.56, 0.24); worn.wand.rotation.x = 1.25; reggie.torso.add(worn.jet); reggie.arms[1].add(worn.wand); worn.jet.visible = worn.wand.visible = false;
function takeItem(it) {
  const P = Player; P.item = it; P.fuel = P.tank = it.fuel || JET.tank; P.lowT = 0; Sound.appear(); Sound.double(); puff(P.pos.x, P.pos.y + 1, P.pos.z, it.kind === 'jet' ? 0xffc080 : 0x90dcff, 14, 6);
  const a = Input.pad; HUD.toast(it.kind === 'jet' ? 'JETPACK! Hold ' + (a ? 'A' : 'SPACE') + ' in the air to fly. Do not get hit!' : 'MAGIC WAND! ' + (a ? 'X' : 'E') + ' zaps the closest enemy. Do not get hit!', 5);
}
function loseItem(why) {
  const P = Player, k = itemKind(); if (!k) return; P.item = null; P.jetT = 0; Sound.noise(0.5, k === 'jet' ? 380 : 2400, 0.35); Sound.tone(520, 90, 0.5, 'sawtooth', 0.12); puff(P.pos.x, P.pos.y + 1.1, P.pos.z, k === 'jet' ? 0xf4ecd8 : 0x70c8ff, 22, 8); HUD.toast(why || (k === 'jet' ? 'Jetpack busted!' : 'Wand snapped!'), 2);
}
// thrust: takes over once the jump itself runs out of push
function jetPush(dt, g) {
  const P = Player, climb = JET.climb * clamp((JET.roof[Game.where] - P.pos.y) / 6, 0, 1);      // every level has its own ceiling, a little over its highest spot: the lift fades out in the last six metres
  P.jetT = Math.max(0, (P.jetT || 0) - dt); if (itemKind() !== 'jet' || !Input.jumpHeld || P.airT < 0.1 || P.vel.y > climb + 0.4 || P.jumpType === 'flush' || P.jumpType === 'burn') return;
  P.jumpType = 'jet'; P.vel.y = Math.min(climb, P.vel.y + (g * World.grav + 30) * dt); P.jetT = 0.1; P.fuel -= dt;
  P.jetN = (P.jetN || 0) - dt; if (P.jetN <= 0) { P.jetN = 0.025; const s = Math.sin(P.yaw), c = Math.cos(P.yaw), k = P.jetSide = P.jetSide > 0 ? -0.2 : 0.2, m = new THREE.Mesh(puffGeo, puffMat(Math.random() < 0.6 ? 0xfff6e4 : 0xffb050)); m.position.set(P.pos.x - s * 0.45 + c * k, P.pos.y + 0.75, P.pos.z - c * 0.45 - s * k); World.group.add(m); World.effects.push({ m, v: new V3(rand(-0.8, 0.8), -9, rand(-0.8, 0.8)), life: 0.38, gravity: 0 }); if (k > 0) Sound.noise(0.09, 700 + Math.random() * 300, 0.09); }
  if (P.fuel < 5 && P.fuel > 0) { P.lowT -= dt; if (P.lowT <= 0) { P.lowT = 1; Sound.lowAir(); HUD.toast('Running out of fizz!', 0.7); } }
  if (P.fuel <= 0) loseItem('OUT OF FIZZ!');
}
function whip() { // the tail, or the wand when he has one. The wand still counts as a whip up close, so wheels and levers work
  const P = Player; P.whipT = 0.42; P.whipCd = 0.55; if (itemKind() !== 'wand') { Sound.whip(); return; }
  P.whipCd = WAND.wait; const s = Math.sin(P.yaw), c = Math.cos(P.yaw), m = new THREE.Mesh(boltGeo, boltMat), q = new THREE.Sprite(boltGlow); q.scale.setScalar(2); m.add(q); m.position.set(P.pos.x + s * 0.8, P.pos.y + 1, P.pos.z + c * 0.8); World.group.add(m);
  let best = null, bd = WAND.range; for (const e of World.enemies) { if (e.dead || !e.model.visible || (sturdy(e) && !bossOpen(e))) continue; const dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, e.pos.y - P.pos.y, dz), front = (dx * s + dz * c) / (Math.hypot(dx, dz) || 1); if (d < bd && (front > 0.1 || d < 3)) { bd = d; best = e; } }
  for (const e of [World.rig, World.shark]) if (e && bossOpen(e)) { const q = bossSpot(e), d = Math.hypot(q.x - P.pos.x, q.y - P.pos.y, q.z - P.pos.z); if (d < WAND.range + 6 && ((q.x - P.pos.x) * s + (q.z - P.pos.z) * c > 0 || d < 5)) best = e; }
  (World.bolts = World.bolts || []).push({ m, v: new V3(s, 0, c).multiplyScalar(WAND.speed), life: 0.95, e: best, n: 0 }); Sound.tone(1500, 500, 0.16, 'sine', 0.16); Sound.tone(900, 1800, 0.1, 'triangle', 0.1);
}
const boltGeo = new THREE.OctahedronGeometry(0.22), boltMat = new THREE.MeshBasicMaterial({ color: 0xd8f8ff }), boltGlow = new THREE.SpriteMaterial({ map: haloTex, color: 0x38a8ff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }); boltGeo.userData.keep = boltMat.userData.keep = boltGlow.userData.keep = true;
const sturdy = e => e === World.boss || e instanceof Bruiser || e instanceof Thief;   // only when they are wide open, and only one hit at a time: see bossOpen
function stepBolts(dt) {
  const B = World.bolts; if (!B) return;
  for (let i = B.length - 1; i >= 0; i--) {
    const b = B[i], p = b.m.position; b.life -= dt; b.n -= dt; let gone = b.life <= 0;
    if (b.e && !b.e.dead) { const e = b.e, to = (sturdy(e) || e === World.shark ? bossSpot(e) : new V3(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z)).sub(p), d = to.length() || 1; b.v.lerp(to.multiplyScalar(WAND.speed / d), Math.min(1, (d < 5 ? 22 : 9) * dt)); b.v.setLength(WAND.speed); }
    const next = p.clone().addScaledVector(b.v, dt); if (b.e && (sturdy(b.e) || b.e === World.shark) && bossSpot(b.e).distanceTo(next) < bossSpot.r + 0.6) { if (bossOpen(b.e)) strikeBoss(b.e); else Sound.plink(); puff(next.x, next.y, next.z, 0xb8ecff, 16, 8); gone = true; }
    if (next.y < terrainAt(next.x, next.z) || rayBlocked(p, next) < 1) gone = true;
    p.copy(next); b.m.rotation.y += dt * 14; if (b.n <= 0) { b.n = 0.045; puff(p.x, p.y, p.z, 0x58b8ff, 1, 0.8); }
    for (const c of World.cans) if (c.live && Math.hypot(c.x - p.x, c.z - p.z) < 0.95 && p.y > c.y - 0.2 && p.y < c.y + 1.7) { breakCan(c); gone = true; break; }
    for (const e of World.enemies) if (!e.dead && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < e.r + 0.55 && p.y > e.pos.y - 0.5 && p.y < e.pos.y + e.h + 0.6) { if (gone) break; if (sturdy(e)) { if (bossOpen(e)) strikeBoss(e); else Sound.plink(); } else e.hit('whip'); puff(p.x, p.y, p.z, 0xb8ecff, 10, 6); gone = true; break; }
    if (gone) { puff(p.x, p.y, p.z, 0x58b8ff, 5, 4); World.group.remove(b.m); B.splice(i, 1); }
  }
}
let itemShown = '';
function showItem() { // on his back or in his paw, and the little gauge under the lives
  const P = Player, k = itemKind(), full = k === 'jet' ? Math.max(0, Math.round(P.fuel / P.tank * 50) * 2) : 0, key = k + full; worn.jet.visible = k === 'jet'; worn.wand.visible = k === 'wand'; if (key === itemShown) return; itemShown = key;
  $('item').className = k; $('fuel').style.width = full + '%'; $('fuel').style.background = full > 50 ? '#58d8ff' : full > 22 ? '#ffd428' : '#ff4a30';
}
// The edge of the neighbourhood. Heading out past the trees he gets walked round in a slow bend until he faces home, camera and all.
function edgeTurn(dt) {
  const E = World.edge, P = Player; if (!E || !['ground', 'air', 'dive', 'slide', 'rollout', 'skate', 'swim'].includes(P.state) || (P.sk && P.sk.mode !== 'ground' && P.sk.mode !== 'air')) { if (E) World.turnSide = 0; return; }
  if (Game.where === 'hub') { const [a, b] = caveLocal(P.pos.x, P.pos.z); if (Math.abs(a) < 15 && b > -30 && b < 45) { World.turnSide = 0; return; } }     // the cave lies right on the edge
  const near = d => smooth((E.w - d) / (E.w - 6)), ox = near(E.x1 - P.pos.x) - near(P.pos.x - E.x0), oz = near(E.z1 - P.pos.z) - near(P.pos.z - E.z0), k = Math.min(1, Math.hypot(ox, oz)), v = Math.hypot(P.vel.x, P.vel.z);
  if (k < 0.02 || v < 1) { World.turnSide = 0; return; }
  const out = (P.vel.x * ox + P.vel.z * oz) / (v * Math.hypot(ox, oz)); if (out < -0.25) { World.turnSide = 0; return; }
  const d = angDiff(Math.atan2(-P.pos.x, (E.cz === undefined ? -40 : E.cz) - P.pos.z), Math.atan2(P.vel.x, P.vel.z)), side = World.turnSide = World.turnSide || Math.sign(d) || 1, a = side * k * 3 * dt;     // once he starts bending one way he keeps to it
  swing(P.vel, a); P.yaw += a; P.skidYaw += a; Cam.yaw += a;
}
// The ground is solid from above, however he got pushed into it
function keepAbove() {
  const P = Player; if (World.cliffs || !World.terrain || ['hang', 'climb', 'pole', 'handstand', 'swim', 'flush'].includes(P.state)) { P.over = false; return; }
  const h = terrainAt(P.pos.x, P.pos.z), deep = h - P.pos.y; if (P.over && deep > 0.3 && deep < 20) { P.pos.y = h; if (P.vel.y < 0) P.vel.y = -1; } P.over = P.pos.y >= h - 0.3;
}

/* ---------- a can with an item in it wears that item's colour, so he can spot it from down the street ---------- */
const CAN_TINT = Object.fromEntries(Object.entries({ lid: 0xffb400, jet: 0xff3c14, wand: 0x2a8cff, rabid: 0x58f010 }).map(([k, c]) => [k, { c: new THREE.Color(c), body: new THREE.MeshLambertMaterial({ map: TX.tin, color: c }), halo: new THREE.SpriteMaterial({ map: haloTex, color: c, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }) }]));
function paintCan(can, kind) { const t = CAN_TINT[kind], [body, lid, glow] = can.g.children; body.material = lid.children[0].material = t.body; glow.material = t.halo; can.halo = glow; }
// Two of each level's own cans hold a wand. They stay chained shut until Mama in the basement is beaten.
const WAND_CANS = { level: [[6, 56], [-14, -54]], sewer: [[13.7, 13.9], [-87, -24]], snow: [[32, 118], [-11.9, -139.1]], dump: [[-8.6, -35.7], [-92, -56]], diner: [[28, 146], [24, -170]], bay: [[-24, 88], [96, 52]], cave: [[-46.8, 9.2, 32], [0, -32, 16]] };
const wandDull = new THREE.MeshLambertMaterial({ map: TX.tin, color: 0x3c6a9c });
function wandCans(where) {
  const W = World; for (const [x, z, y] of WAND_CANS[where] || []) {
    const can = W.cans.find(c => Math.hypot(c.x - x, c.z - z) < 1 && (y === undefined || Math.abs(c.y - y) < 1)); if (!can) continue;
    paintCan(can, 'wand'); (W.items = W.items || []).push({ can, kind: 'wand', drop: null, refill: false, refills: 0 }); if (W.trickCaps === undefined) { W.trickCaps = 0; W.trickLife = false; } if (!stars[CE.lid] && !Dev.on) chainUp(can);
  }
}
function chainUp(can) { // two loops of chain and a padlock
  const g = new THREE.Group(), link = new THREE.TorusGeometry(0.13, 0.04, 4, 7); can.locked = true; can.halo.visible = false; can.g.children[0].material = can.g.children[1].children[0].material = wandDull; can.g.children[1].rotation.z = 0; can.g.children[1].position.set(0, 1.25, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, y = 0.66 + Math.sin(a) * s * 0.36, r = 0.63 + (y - 0.66) * 0.09; bit(link.clone(), 0xb4bcc6, Math.cos(a) * r, y, Math.sin(a) * r, g, i % 2 ? 1.57 : 0, -a + 1.57, s * 0.5); }
  for (const a of [0, Math.PI]) { const q = nest(Math.cos(a) * 0.74, 0.55, Math.sin(a) * 0.74, Math.PI / 2 - a, g); bit(BOX(0.36, 0.32, 0.14), 0xe8b020, 0, -0.1, 0, q); bit(new THREE.TorusGeometry(0.12, 0.035, 5, 10, Math.PI), 0xc4ccd6, 0, 0.06, 0, q); bit(BOX(0.07, 0.12, 0.03), 0x201810, 0, -0.1, 0.08, q); } link.dispose(); melt(g); can.g.add(g);
}
function rattle(c) { if (Game.time - (c.rattled || -9) < 0.6) return; c.rattled = Game.time; Sound.plink(); Sound.noise(0.22, 3200, 0.35); puff(c.x, c.y + 0.9, c.z, 0xffe9a0, 5, 4); HUD.toast('Chained shut. Something in a basement on your street has the key.', 3); }
function glowCans(t) {
  const s = Math.sin(t * 3.4); for (const k in CAN_TINT) { const q = CAN_TINT[k]; q.body.emissive.copy(q.c).multiplyScalar(0.34 + s * 0.12); q.halo.opacity = 0.62 + s * 0.2; }
  for (const it of World.items || []) if (it.can.live) it.can.halo.scale.setScalar(clamp(Math.hypot(it.can.x - Player.pos.x, it.can.z - Player.pos.z) * 0.13, 3.2, 7));      // grows with distance, so far away it is still a dot of colour
}

/* ---------- the code: up down up down (or up up down down) left right left right B A: one of each item can, round his feet ---------- */
const Cheat = {
  codes: ['UDUDLRLRba', 'UUDDLRLRba'], typed: '', at: 0, src: '', dir: '',
  key(k, src) {
    const now = performance.now(), gap = now - this.at; if (k === this.typed.slice(-1) && src !== this.src && gap < 150) return;      // some TV boxes send the pad as arrow keys as well
    if (Game.state !== 'play' || gap > 3000) this.typed = ''; this.at = now; this.src = src; if (Game.state !== 'play') return;
    this.typed = (this.typed + k).slice(-10); if (this.codes.includes(this.typed)) { this.typed = ''; cheatCans(); }
  },
  pad(b, edge, lx, ly) {
    const x = (b[15] ? 1 : 0) - (b[14] ? 1 : 0) || lx, y = (b[13] ? 1 : 0) - (b[12] ? 1 : 0) || ly, ax = Math.abs(x), ay = Math.abs(y), m = Math.max(ax, ay);
    if (m < 0.35) this.dir = ''; else if (m > 0.55 && m > 1.5 * Math.min(ax, ay)) { const d = ax > ay ? (x > 0 ? 'R' : 'L') : (y > 0 ? 'D' : 'U'); if (d !== this.dir) { this.dir = d; this.key(d, 'pad'); } }
    if (edge(1)) this.key('b', 'pad'); if (edge(0)) this.key('a', 'pad');
  }
};
addEventListener('keydown', e => { const k = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', KeyB: 'b', KeyA: 'a' }[e.code]; if (k && !e.repeat) Cheat.key(k, 'key'); });
// one spot on the way out from him: null if he can not walk there, and .fits says whether a can has room on it
function roomFor(x, y, z) {
  const W = World, g = groundAt(x, y + 0.7, z), s = g.s, h = g.h; if (!(h > y - 1.3) || h < W.lava + 0.5 || (s && (s.wire || s.spin || 'dx' in s || s.can || (W.neon && W.neon.some(n => n.s === s))))) return null;
  if (W.waters.some(w => w.inside(x, z) && w.y > h + 0.6 && !(w.lo > h + 0.5 || w.hi < h)) || (W.spaces && !inSpace(x, h + 0.5, z, 0.42))) return null;
  const p = new V3(x, h, z), clear = r => { pushOut(p.set(x, h, z), r, 1.4); return Math.hypot(p.x - x, p.z - z) < 0.01; }; if (!clear(0.4)) return null;
  p.fits = clear(0.75) && !(W.spaces && !inSpace(x, h + 0.5, z, 0.62)); for (const [a, b] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) if (Math.abs(groundAt(x + a, h + 0.5, z + b).h - h) > 0.5) p.fits = false;      // no cans half over an edge
  return p.set(x, h, z);
}
function cheatCans() {
  const W = World, P = Player, held = it => it === P.item || it === W.board || (it === P.sip && buzzing());
  for (const it of (W.items || []).filter(i => i.cheat)) {      // the last set goes, so there are never more than four
    if (it.can.live) { it.can.live = false; W.group.remove(it.can.g); W.solids.splice(W.solids.indexOf(it.can.solid), 1); } W.cans.splice(W.cans.indexOf(it.can), 1); if (it.drop) { W.group.remove(it.drop); it.drop = null; }
    if (held(it)) { it.refill = it.cheat = false; it.used = true; } else W.items.splice(W.items.indexOf(it), 1);
  }
  const g = groundAt(P.pos.x, P.pos.y, P.pos.z).h, seen = new Set(['0,0']), todo = [[0, 0, g]], spots = []; if (!(g > P.pos.y - 6)) return HUD.toast('Stand on solid ground first!', 2);
  for (let n = 0; n < todo.length && n < 900; n++) { const [i, j, y] = todo[n]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, k = u + ',' + v; if (seen.has(k) || Math.hypot(u, v) > 15) continue; const p = roomFor(P.pos.x + u, y, P.pos.z + v); if (!p) continue; seen.add(k); todo.push([u, v, p.y]); if (p.fits) spots.push(p); } }
  const caps = W.trickCaps, life = W.trickLife, put = []; let n = 0;
  for (const [kind, a] of [['lid', 0.785], ['jet', -0.785], ['wand', 2.356], ['rabid', -2.356]]) {
    const x = P.pos.x + Math.sin(Cam.yaw + a) * 4.4, z = P.pos.z + Math.cos(Cam.yaw + a) * 4.4; let best = null, bd = 1e9;
    for (const p of spots) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) > 1.9 && put.every(q => Math.hypot(p.x - q.x, p.z - q.z) > 2.2)) { bd = d; best = p; } }
    if (!best) continue; put.push(best); n++; Object.assign(itemCan(best.x, best.z, best.y, kind), { cheat: true, refill: true, refills: 1 }); puff(best.x, best.y + 0.8, best.z, CAN_TINT[kind].c.getHex(), 14, 6);      // refills: 1, so their caps heal but never count toward the hundred
  }
  if (caps !== undefined) { W.trickCaps = caps; W.trickLife = life; } if (n) { Sound.appear(); Sound.triple(); } HUD.toast(n === 4 ? 'ITEM CANS!' : n ? 'Only room for ' + n + ' here' : 'No room for cans here. Find some dry, flat ground!', 2);
}
