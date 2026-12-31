/* =====================================================================
   LIGHTHOUSE BAY, what is in it: the rocks, the lighthouse and its lamp, the lost ship,
   the dolphin, the shark, and eight black pearls.
   ===================================================================== */
// A rock with a flat top: a box to stand on, with rough sides.
function rockGeo(w, h, d, rough = 0.7) {
  const g = new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w / 3)), Math.max(2, Math.round(h / 3.5)), Math.max(1, Math.round(d / 3))), p = g.attributes.position, off = new Map();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), id = x.toFixed(1) + y.toFixed(1) + z.toFixed(1), k = smooth((h / 2 - y) / 2.4) * rough; if (!off.has(id)) off.set(id, [srand(), srand()]); const o = off.get(id), l = Math.hypot(x / w, z / d) || 1; p.setXYZ(i, x + x / w / l * k * (0.3 + o[0]) * 1.5, y, z + z / d / l * k * (0.3 + o[1]) * 1.5); }
  const n = g.toNonIndexed(); n.computeVertexNormals(); const q = n.attributes.position, N = n.attributes.normal, uv = n.attributes.uv, c = [];
  for (let i = 0; i < q.count; i++) { const nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), up = ny > 0.8, warm = clamp(-nz * 0.8 - nx * 0.2, 0, 1) * 0.5, b = up ? 1.08 : 0.86 + 0.1 * Math.sin(q.getY(i) * 0.8); up ? uv.setXY(i, q.getX(i) / 7, q.getZ(i) / 7) : uv.setXY(i, (Math.abs(nx) > Math.abs(nz) ? q.getZ(i) : q.getX(i)) / 7, q.getY(i) / 7); c.push(b * (0.86 + warm), b * (0.76 + warm * 0.4), b * 0.88); }
  n.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return n;
}
function rock(x, top, z, w, d, base) { // base: how far down it goes
  if (base === undefined) base = Math.min(bayHeight(x, z), bayHeight(x - w / 2, z - d / 2), bayHeight(x + w / 2, z - d / 2), bayHeight(x - w / 2, z + d / 2), bayHeight(x + w / 2, z + d / 2)) - 1;
  const s = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: base, y1: top }; World.solids.push(s); deco(rockGeo(w, top - base, d), TX.seaRock, x, (top + base) / 2, z); return s;
}
function boulder(x, z, r) { const y = bayHeight(x, z), g = new THREE.DodecahedronGeometry(r, 0); g.scale(1, 0.8, 1); paintRock(g); deco(g, TX.seaRock, x, y + r * 0.35, z, srand() * 6); const k = r * 0.68; World.solids.push({ x0: x - k, x1: x + k, z0: z - k, z1: z + k, y0: y - 1, y1: y + r * 1.02 }); }
function paintRock(g) { const n = g.attributes.normal, c = []; for (let i = 0; i < n.count; i++) { const b = 0.78 + 0.25 * n.getY(i), w = clamp(-n.getZ(i), 0, 1) * 0.35; c.push(b * (0.9 + w), b * (0.8 + w * 0.4), b * 0.92); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
const seaGlow = (x, y, z, s, color, o, parent) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o })); q.position.set(x, y, z); q.scale.setScalar(s); parent.add(q); return q; };
function pearl(x, y, z) {
  const g = new THREE.Group(), shell = new THREE.MeshLambertMaterial({ color: 0xe8a8c0, emissive: 0x3a1828, side: THREE.DoubleSide });
  const ball = new THREE.Mesh(SPH(0.46, 12, 9), new THREE.MeshPhongMaterial({ color: 0x1c1430, specular: 0xd0b8ff, shininess: 60, emissive: 0x180c2c })); ball.position.y = 0.1; g.add(ball);
  for (const k of [0, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.85, 9, 3, 0, 6.283, Math.PI * 0.62, Math.PI * 0.38), shell); m.scale.set(1, 0.7, 1); if (k) { m.rotation.x = Math.PI + 0.95; m.position.set(0, 0.25, -0.6); } else m.position.y = 0.05; g.add(m); }
  seaGlow(0, 0.2, 0, 3.6, 0xa070ff, 0.55, g); g.position.set(x, y, z); World.group.add(g); World.slices.push({ m: g, live: true });
}
function seaVent(x, z) { const W = World, y = bayHeight(x, z); W.vents.push({ x, y, z }); paint(new THREE.CylinderGeometry(0.6, 1.1, 0.8, 8), 0x3c3a4e, x, y + 0.3, z); halo(x, y + 1, z, 5, 0xbdf6ff, 0.5);
  W.movers.push({ update: () => { const p = Player.pos; if (p.y < 0 && Math.abs(p.x - x) + Math.abs(p.z - z) < 70 && Math.random() < 0.3) { const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.position.set(x + rand(-0.6, 0.6), y + 0.8, z + rand(-0.6, 0.6)); W.group.add(m); W.effects.push({ m, v: new V3(rand(-0.4, 0.4), 4, rand(-0.4, 0.4)), life: 1.6, gravity: 0 }); } } }); }

/* ---------- the shore, the ridge and the bridge ---------- */
const LOST_BOARDS = [4, 8, 9, 10, 14];   // boards that went into the sea years ago
function stepWind(dt, playing) { // now and then a light gust comes across the bridge. He leans into it or he drifts
  const B = World.bridge, P = Player; if (!playing) return; const on = P.pos.z < B.z0 - 0.5 && P.pos.z > B.z1 + 0.5 && Math.abs(P.pos.x - B.x) < 3 && P.pos.y > B.y0 - 2.5 && P.pos.y < B.y1 + 6; if (!on) { B.t = 0; B.next = Math.max(B.next, 1.5); return; }
  if (B.t <= 0) { B.next -= dt; if (B.next > 0) return; B.t = 2; B.dir = Math.random() < 0.5 ? -1 : 1; B.next = 3 + Math.random() * 4; Sound.noise(1.9, 520, 0.4); Sound.noise(1.2, 1300, 0.12, 0.4); }
  B.t -= dt; const k = 2 - B.t, push = k < 0.55 ? 0 : 1.7 * Math.sin(Math.min(1, (k - 0.55) / 1.45) * Math.PI);   // half a second to hear it coming
  P.pos.x += B.dir * push * dt; if (Math.random() < dt * 34) { const m = new THREE.Mesh(gustGeo, gustMat); m.position.set(P.pos.x - B.dir * rand(4, 7), P.pos.y + rand(0, 3), P.pos.z + rand(-5, 5)); World.group.add(m); World.effects.push({ m, v: new V3(B.dir * rand(12, 17), 0, 0), life: 0.7, gravity: 0 }); }
}
const gustGeo = new THREE.BoxGeometry(1.7, 0.035, 0.035), gustMat = new THREE.MeshBasicMaterial({ color: 0xfff0e8, transparent: true, opacity: 0.6, fog: false }); gustGeo.userData.keep = true;
function bayRocks() {
  const W = World, H = bayHeight;
  // up the step in the ridge: two rocks to climb
  rock(101.5, 17, 27, 5, 5); rock(100, 19.4, 21.5, 5, 5.4);
  // where the ridge has fallen in: hop the stacks, or swim
  rock(88, 25.2, -5, 4.6, 4, -9); rock(86.4, 26, -12, 4.4, 4, -9); rock(88, 26.8, -19, 4.6, 4, -9); rock(79.5, 24.6, -12.2, 3.6, 3.6, -9);
  // the rope bridge
  { const z0 = -56.7, z1 = -84.3, n = 18, x = 90.5, y0 = H(x, z0) + 0.03, y1 = H(x, z1) + 0.03, at = t => lerp(y0, y1, t) - Math.sin(t * Math.PI) * 1.5; W.bridge = { x, z0, z1, y0, y1, next: 3, t: 0, dir: 0 };   // it lies level with the ground at both ends
    for (let i = 0; i < n; i++) { if (LOST_BOARDS.includes(i)) continue; const t = (i + 0.5) / n, y = at(t), z = lerp(z0, z1, t), l = Math.abs(z1 - z0) / n; block(x, y - 0.3, z, 3.4, 0.3, l + 0.02, null, {}).noCam = true; deco(boxGeo(3.4, 0.22, l * 0.8, 2), TX.wood, x, y - 0.11, z); }
    for (const s of [-1, 1]) { for (let i = 0; i < n; i++) for (const h of [0, 1.15]) { const a = i / n, b = (i + 1) / n, A = new V3(x + s * 1.75, at(a) + h, lerp(z0, z1, a)), B = new V3(x + s * 1.75, at(b) + h, lerp(z0, z1, b)), g = new THREE.CylinderGeometry(0.07, 0.07, A.distanceTo(B), 5).rotateX(Math.PI / 2); g.rotateX(Math.atan2(B.y - A.y, Math.abs(B.z - A.z))); paint(g, 0xc8a870, A.x, (A.y + B.y) / 2, (A.z + B.z) / 2); if (!h && i % 2) paint(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 4), 0xc8a870, A.x, A.y + 0.55, A.z); }
      for (const [z, y] of [[z0 + 0.3, y0], [z1 - 0.3, y1]]) deco(new THREE.CylinderGeometry(0.24, 0.28, 3.4, 7), TX.bark, x + s * 1.75, y + 0.3, z); } }
  // the grotto under the bridge, and the cave in the west: a roof of rock over the water
  for (const [x, z, w, d] of [[106, -70.5, 22, 27], [-98, 42, 26, 21]]) { const y = 6.5; rock(x, y + 7, z, w, d, y); const e = Math.sign(x) * (Math.abs(x) + w / 2 - 6), f = -5; rock(e + Math.sign(x) * 1.5, 0.9, z, 6, 8, f - 5); seaGlow(e, 3, z, 13, 0x7a60ff, 0.5, W.group); }
  // stepping stones out of the west shelf, up to the arch
  rock(-75.6, 1.8, -29, 5, 5); rock(-68, 2.6, -31, 6, 6); rock(-63.5, 4.8, -37.5, 5, 5); rock(-60, 7, -44.5, 4.6, 4.6, -27); rock(-58.5, 9.2, -51.8, 4.6, 4.6, -27); rock(-59.5, 11.4, -59.2, 4.6, 4.6, -27);
  { const x = -61, y = 13.2; rock(x, y, -78.5, 6, 27, y - 5.5); rock(x, y - 5.4, -68, 5.4, 6, -30); rock(x, y - 5.4, -90, 5.4, 6, -20); }
  // a low island by the mouth, and two spires to swim round
  rock(-8, 1.3, -119, 11, 10, -36); rock(36, 9, -112, 6, 6, -36); rock(-30, 6, -108, 5, 5, -36); rock(44, 3.4, 40, 6, 6); rock(-42, 2, 52, 5, 5);
  for (const [x, z, r] of [[52, 72, 2.4], [-36, 76, 2.6], [-60, 58, 2.2], [-76, 34, 1.9], [-78, 10, 1.6], [-77, -6, 2], [-92, -30, 3], [-96, 14, 3.2], [-100, -8, 2.6], [-88, -44, 3], [-90, -76, 3.4], [-78, -112, 3], [100, 48, 3], [115, 30, 3.4], [113, -30, 3.6], [110, -48, 3], [104, -94, 3.4], [66, 74, 2.4], [-30, 96, 3], [36, 100, 3.4], [-70, 86, 3]]) boulder(x, z, r);
  for (const [x, z, h] of [[-104, -60, 11], [-100, -88, 13], [-96, 66, 12], [-72, 98, 10], [20, 106, 11], [60, 96, 13], [88, 74, 11], [116, 8, 9], [98, -112, 8]]) tree(x, z, h);
  itemCan(-70, -106, H(-70, -106));      // a lid board, way out on the headland across the mouth from the lighthouse
  for (const [x, z] of [[-24, 88], [30, 84], [-104, 26], [96, 52], [-94, -56], [96, -36]]) addCan(x, z, H(x, z));
  // kelp, coral and starfish on the bottom
  for (let i = 0, n = 0; i < 900 && n < 190; i++) { const a = srand() * 6.283, r = 14 + srand() * 58, x = Math.sin(a) * r, z = Math.cos(a) * r - (Math.cos(a) < 0 ? BAY.len : srand() * 30), y = H(x, z); if (y > -5 || y < -33 || Math.hypot(x - BAY.ship[0], (z - BAY.ship[1]) / 2) < 15) continue; n++;
    if (n % 3) { const h = Math.min(-y - 3, 4 + srand() * 10); for (let k = 0; k < 3; k++) paint(new THREE.ConeGeometry(0.28, h * (0.6 + srand() * 0.4), 3), [0x2c7a4a, 0x3c8c3c, 0x1c6a54][k], x + srand() * 1.8 - 0.9, y + h * 0.4, z + srand() * 1.8 - 0.9, srand() * 6, srand() * 0.24 - 0.12); }
    else { const c = [0xff6a80, 0xffa04a, 0xc070ff, 0xff70c0][n % 4]; for (let k = 0; k < 4; k++) paint(new THREE.CylinderGeometry(0.1, 0.24, 1.2 + srand() * 1.4, 5), c, x + srand() * 1.2 - 0.6, y + 0.7, z + srand() * 1.2 - 0.6, srand() * 6, srand() * 1.2 - 0.6); } }
  // bottlecaps show the way
  for (let i = 1; i < RIDGE.length - 1; i++) { const A = RIDGE[i - 1], B = RIDGE[i]; if (i === 4 || i === 6 || i === 7 || i === 11) continue; for (const t of [0.25, 0.6, 0.95]) addCap(lerp(A[0], B[0], t), lerp(A[1], B[1], t)); }
  capLine(90.5, -61, 90.5, -79, 5, 36.8, 37.4); for (const [x, y, z] of [[101.5, 17.7, 27], [100, 20.6, 21.5], [88, 26, -5], [86.4, 26.8, -12], [88, 27.6, -19], [-75.6, 2.6, -29], [-68, 3.4, -31], [-63.5, 5.6, -37.5], [-60, 7.8, -44.5], [-58.5, 10, -51.8], [-59.5, 12.2, -59.2], [-8, 2.1, -116], [-8, 2.1, -122], [44, 4.2, 40], [-42, 2.8, 52]]) addCap(x, z, y);
  capRing(-61, -78.5, 1.8, 6, 14); capLine(-70, 42, -92, 42, 6, 0.4, 0.4); capLine(72, -70, 100, -70, 6, 0.4, 0.4); capRing(BAY.hole[0], BAY.hole[1], 9, 8, -34); capRing(BAY.hole[0], BAY.hole[1], 5, 8, -46); capLine(-22, -49, -27, -49, 3, -24, -24); capLine(-24, 82, 24, 82, 8);
  // the pearls
  pearl(-86, H(-86, 4) + 0.7, 4); pearl(-61, 14.1, -88.5); pearl(-106, 1.8, 42); pearl(112.5, 1.8, -70); pearl(79.5, 25.5, -12.2); pearl(BAY.hole[0], H(BAY.hole[0], BAY.hole[1]) + 1, BAY.hole[1]); pearl(-8, H(-8, -108) + 1, -108); pearl(BAY.ship[0], -4.6, BAY.ship[1] + 8);
  for (const [x, z] of [[38, -8], [-14, 6], [22, -60]]) seaVent(x, z);
  for (const [x, y, z, r] of [[86, 47, -34, 12], [-62, 27, -70, 13], [-90, 18, 0, 14]]) W.enemies.push(new Gull(x, y, z, r));
  for (const [x, z] of [[-79, 16], [-80, -8], [-84, -30], [10, 82], [-16, 85]]) W.enemies.push(new Crab(x, H(x, z), z));
}
class Crab extends Enemy { // walks sideways, minds the tide pools, pinches
  constructor(x, y, z) {
    super(x, y, z); this.r = 0.8; this.h = 1; this.dir = 1; const R = this.model = new THREE.Group(), b = this.body = pivot(0, 0.55, 0, R), m = new THREE.MeshLambertMaterial({ color: 0xe0482c }), w = new THREE.MeshLambertMaterial({ color: 0xffffff }), k = new THREE.MeshLambertMaterial({ color: 0x181018 }), add = (g, q, X, Y, Z, p) => { const o = new THREE.Mesh(g, q); o.position.set(X, Y, Z); p.add(o); return o; };
    add(SPH(0.75, 9, 6), m, 0, 0, 0, b).scale.set(1.25, 0.6, 0.9); for (const s of [-1, 1]) { add(BOX(0.08, 0.5, 0.08), m, s * 0.28, 0.5, 0.4, b); add(SPH(0.17, 7, 5), w, s * 0.28, 0.8, 0.42, b); add(SPH(0.09, 6, 4), k, s * 0.28, 0.82, 0.55, b); }
    this.claws = [-1, 1].map(s => { const c = pivot(s * 0.95, 0.1, 0.5, b); add(SPH(0.34, 8, 5), m, 0, 0, 0.3, c).scale.set(0.8, 0.7, 1.3); add(CONE(0.14, 0.5, 4), m, s * 0.12, 0.1, 0.8, c).rotation.x = Math.PI / 2; return c; }); this.legs = [-1, 1].flatMap(s => [-0.4, 0, 0.4].map(z => { const l = pivot(s * 0.7, -0.05, z, b); add(BOX(0.6, 0.1, 0.1), m, s * 0.3, -0.18, 0, l).rotation.z = s * -0.7; return l; })); World.group.add(R);
  }
  think(dt) {
    const P = Player, d = this.distToPlayer(), near = d < 9 && Math.abs(P.pos.y - this.pos.y) < 3; let v = 0;
    if (this.state === 'patrol') { this.face(this.home.x, this.home.z + 9, dt, 4); v = 2.2; if (this.t > 2.4) { this.dir *= -1; this.t = 0; } if (near) this.set('chase'); }
    else { this.yaw = turnToward(this.yaw, Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z) - this.dir * 1.2, 6 * dt); v = 5.4; if (!near || Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 13) { this.set('back'); this.set(near ? 'chase' : 'patrol'); if (near) v = 0; } if (this.t > 1.6) { this.dir *= -1; this.t = 0; } }
    const a = this.yaw + this.dir * 1.2, nx = this.pos.x + Math.sin(a) * v * dt, nz = this.pos.z + Math.cos(a) * v * dt, g = bayHeight(nx, nz); if (v && g > BAY.water - 0.3 && Math.abs(g - this.pos.y) < 0.5) { this.pos.x = nx; this.pos.z = nz; this.pos.y = g; pushOut(this.pos, this.r, this.h); this.pos.y = Math.max(BAY.water - 0.3, bayHeight(this.pos.x, this.pos.z)); } else if (v) { this.dir *= -1; this.t = 0; }
    const t = Game.time; this.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 22 + i * 2) * 0.3 * (v ? 1 : 0); }); this.claws.forEach((c, i) => { c.rotation.y = Math.sin(t * (near ? 14 : 3) + i) * 0.3; }); this.body.position.y = 0.55 + Math.abs(Math.sin(t * 11)) * 0.06;
  }
  bump() { hurtPlayer(1, this.pos.x, this.pos.z); }
}

/* ---------- 1. the lighthouse ---------- */
function lighthouse() {
  const W = World, [X, Z] = BAY.light, Y = BAY.top, turned = (x, z, yaw, hw, l, y0, y1, noCam) => { const s = { rot: true, hw, l0: -l, l1: l, y0, y1 }; turnSolid(s, x, z, yaw); if (noCam) s.noCam = true; W.solids.push(s); return s; };
  const L = W.lamp = { x: X, y: Y + 38.2, z: Z, lit: stars[25], aim: new V3(), goal: new V3(), sweep: 0 };
  deco(new THREE.CylinderGeometry(6.4, 7, 1.2, 16), TX.stone || TX.seaRock, X, Y + 0.3, Z); for (const k of [0, 1]) turned(X, Z, k * Math.PI / 4, 6.1, 6.1, Y - 2, Y + 0.9, true);
  for (let i = 0; i < 6; i++) { const a = 4.75 - i * 0.05; paint(new THREE.CylinderGeometry(a, a + 0.05, 5.6, 16), i % 2 ? 0xf4ece0 : 0xd0342c, X, Y + 0.8 + i * 5.55 + 2.8, Z); }
  for (const k of [0, 1]) turned(X, Z, k * Math.PI / 4, 4.35, 4.35, Y, Y + 34);
  paint(boxGeo(2, 3.6, 0.5, 0), 0x5a3420, X, Y + 2.7, Z + 4.75); for (const [a, h] of [[0.6, 10], [2.6, 16], [4.4, 22], [0.9, 27]]) { deco(boxGeo(1.2, 1.7, 0.4, 0), TX.litWin, X + Math.sin(a) * 4.6, Y + h, Z + Math.cos(a) * 4.6, a); }
  // stairs up the outside, the way only a madman would build them
  L.steps = []; for (let i = 0; i < 15; i++) { const a = 0.5 + i * 0.66, last = i === 14, r = last ? 9 : 7.4, y = Y + 2.7 + i * 2.1, x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r, w = i % 4 === 3 ? 1.5 : 2; turned(x, z, a, w, 2.5, y - 0.55, y, true); deco(boxGeo(w * 2, 0.55, 5, 2), TX.wood, x, y - 0.275, z, a); paint(boxGeo(0.3, 0.3, 4.2, 0), 0x3a2a24, X + Math.sin(a) * (r - 0.4), y - 0.95, Z + Math.cos(a) * (r - 0.4), a); if (i % 2) addCap(x, z, y + 0.8); L.steps.push([x, y, z, a]); }
  // the gallery round the lamp
  const G = Y + 34.6; for (const k of [0, 1]) turned(X, Z, k * Math.PI / 4, 6.6, 6.6, G - 0.8, G, true); paint(new THREE.CylinderGeometry(7.1, 6.4, 0.8, 16), 0x3a3a46, X, G - 0.4, Z);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; if (Math.abs(angDiff(a, L.steps[14][3])) < 0.35) continue; paint(boxGeo(0.12, 1.1, 0.12, 0), 0x2a2a34, X + Math.sin(a) * 6.8, G + 0.55, Z + Math.cos(a) * 6.8); }
  paint(new THREE.CylinderGeometry(3, 3.2, 1.2, 12), 0xd0342c, X, G + 0.6, Z); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; paint(boxGeo(0.2, 4, 0.2, 0), 0x2a2a34, X + Math.sin(a) * 2.8, G + 3, Z + Math.cos(a) * 2.8, a); } paint(new THREE.ConeGeometry(4, 2.8, 12), 0xb02820, X, G + 6.4, Z); paint(SPH(0.5), 0xf0c040, X, G + 8, Z); turned(X, Z, 0, 2.6, 2.6, G, G + 5, true);
  L.mat = new THREE.MeshBasicMaterial({ color: 0x4a4658 }); const core = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.6, 12), L.mat); core.position.set(X, L.y, Z); W.group.add(core); L.glow = seaGlow(X, L.y, Z, 26, 0xffe8a0, 0.9, W.group); L.glow.material.fog = false;
  // the big switch, on the side that faces the sea
  { const a = Math.PI, x = X + Math.sin(a) * 4.9, z = Z + Math.cos(a) * 4.9; L.sw = { x, y: G, z }; paint(boxGeo(1.6, 1.3, 1, 0), 0x3c3c48, x, G + 0.65, z); W.solids.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.45, z1: z + 0.45, y0: G, y1: G + 1.25 }); const p = L.arm = pivot(x, G + 1.2, z, W.group); part(BOX(0.22, 1.7, 0.22), TX.tin, 0, 0.85, 0, p); part(SPH(0.4), TX.white, 0, 1.8, 0, p).material = new THREE.MeshLambertMaterial({ color: 0xff3020, emissive: 0x601008 }); }
  // the beam: a long soft cone that can point anywhere
  { const g = THREE.mergeGeometries([1, 0.8, 0.6, 0.4, 0.2].map(k => new THREE.CylinderGeometry(6 * k, 1.1 * k, 1, 14, 8, true).translate(0, 0.5, 0).rotateX(Math.PI / 2))), q = g.attributes.position, c = []; for (let i = 0; i < q.count; i++) { const k = 1 - 0.62 * q.getZ(i); c.push(k, k * 0.92, k * 0.66); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); L.beam = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); L.beam.position.set(X, L.y, Z); L.beam.renderOrder = 4; L.beam.frustumCulled = false; W.group.add(L.beam); }
  L.goal.set(BAY.ship[0] + 7, -24.3, BAY.ship[1] + 9); L.aim.copy(L.goal); L.arm.rotation.x = L.lit ? 0.7 : -0.7; if (stars[25]) addStar(25, X, G + 1.6, Z + 5);
}
function stepLamp(dt, playing) {
  const W = World, L = W.lamp, P = Player, s = L.sw, d = Math.hypot(P.pos.x - s.x, P.pos.z - s.z), dy = P.pos.y - s.y;
  if (!L.lit && playing && Math.abs(dy) < 3 && d < 5) {
    if (d < 2.6 && (P.whipT > 0.08 || P.state === 'pound' || P.state === 'dive' || P.state === 'slide' || dy > 1)) { L.lit = true; L.sweep = 5; Sound.pound(); Sound.valve(); Sound.dip(3); Cam.shake = 0.4; puff(L.x, L.y, L.z, 0xffe8a0, 26, 9); World.enemyStar(25, L.x, s.y + 1.8, L.z + 5, 'The lamp is awake!'); }
    else if (P.state === 'ground') HUD.toast('Give the big switch a whack', 0.2);
  }
  L.mat.color.set(L.lit ? 0xfff8d8 : 0x4a4658); L.glow.visible = L.beam.visible = !!L.lit; W.weedThick.visible = W.weedPlug.on = !L.lit; W.weedThin.visible = !!L.lit; if (L.lit && W.weedPlug.in) { W.weedPlug.in = false; W.solids.splice(W.solids.indexOf(W.weedPlug.s), 1); }
  L.arm.rotation.x += ((L.lit ? 0.7 : -0.7) - L.arm.rotation.x) * Math.min(1, 9 * dt); if (!L.lit) return;
  if (L.sweep > 0) { L.sweep -= dt; const a = (5 - L.sweep) * 1.9; L.aim.set(L.x + Math.sin(a) * 150, 24, L.z + Math.cos(a) * 150); } else L.aim.lerp(L.goal, Math.min(1, 1.6 * dt));
  const v = new V3(L.aim.x - L.x, L.aim.y - L.y, L.aim.z - L.z), l = v.length(); L.beam.scale.set(1, 1, l); L.beam.quaternion.setFromUnitVectors(new V3(0, 0, 1), v.divideScalar(l)); L.beam.material.opacity = (Mood.under ? 0.13 : 0.1) * (0.92 + 0.08 * Math.sin(Game.time * 5));
}

/* ---------- 2. the lost ship ---------- */
// Before the lamp is lit one wall is buried in weed. Afterwards the light has thinned it out, and there is a window.
function wreck() {
  const W = World, [X, Z] = BAY.ship, F = -30, D = -19, z0 = Z - 20, z1 = Z + 20, box = (x0, x1, y0, y1, a, b, tex = TX.wood) => block((x0 + x1) / 2, y0, (a + b) / 2, x1 - x0, y1 - y0, b - a, tex, { tile: 4 });
  box(X - 7, X - 6, F, D, z0, z1); box(X + 6, X + 7, F, D, z0, Z + 6); box(X + 6, X + 7, F, D, Z + 12, z1); box(X + 6, X + 7, F, -27, Z + 6, Z + 12); box(X + 6, X + 7, -21.6, D, Z + 6, Z + 12);
  box(X - 6, X + 6, F, D, z0, z0 + 1); box(X - 6, X + 6, F, D, z1 - 1, z1); box(X - 7.6, X + 7.6, D, D + 0.8, z0 - 0.6, z1 + 0.6); box(X - 6, X + 6, F, F + 0.5, z0, z1);
  box(X - 1.6, X + 6, F, D, Z - 2, Z - 1); box(X - 6, X - 1.6, -23.4, D, Z - 2, Z - 1);                       // a doorway low on the far side
  box(X - 6, X + 1.4, F, D, Z - 11, Z - 10); box(X + 1.4, X + 6, F, -25, Z - 11, Z - 10);                      // and then one up high
  const beam = (x0, y0, zA, x1, y1, zB, r, hex) => { const a = new V3(x0, y0, zA), b = new V3(x1, y1, zB), g = new THREE.CylinderGeometry(r * 0.8, r, a.distanceTo(b), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize())); paint(g, hex, (x0 + x1) / 2, (y0 + y1) / 2, (zA + zB) / 2); };
  for (const s of [-1, 1]) { const yaw = s * -0.68, cx = X + s * 3.6, cz = z1 + 4.2; const q = { rot: true, hw: 0.5, l0: -5.6, l1: 5.6, y0: F, y1: D + 1.6 }; turnSolid(q, cx, cz, yaw); W.solids.push(q); deco(boxGeo(1, D + 1.6 - F, 11.2, 4), TX.wood, cx, (F + D + 1.6) / 2, cz, yaw); }                 // the bow
  beam(X, D + 1, z1 + 7, X, D + 5, z1 + 16, 0.5, 0x5a3c28);
  box(X - 7, X + 7, D + 0.8, D + 5, z0, z0 + 10); box(X - 7.6, X + 7.6, D + 5, D + 5.6, z0 - 0.6, z0 + 10.6); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) if (i !== 3 || s < 0) paint(boxGeo(0.25, 1.2, 0.25, 0), 0x4a3020, X + s * 7.2, D + 1.4, z0 + 13 + i * 5); paint(boxGeo(0.3, 0.25, 26, 0), 0x4a3020, X + s * 7.2, D + 2, z0 + 26); for (let i = 0; i < 4; i++) paint(new THREE.CylinderGeometry(0.42, 0.5, 2, 8).rotateZ(Math.PI / 2), 0x20202a, X + s * 7.6, F + 5.5, z0 + 5 + i * 4.6); }
  for (let i = 0; i < 3; i++) deco(boxGeo(1.6, 1.8, 0.3, 0), TX.litWin, X - 4 + i * 4, D + 2.8, z0 - 0.1);
  beam(X, D, Z + 8, X, -6.6, Z + 8, 0.6, 0x6a4a30); beam(X, D, Z - 6, X + 4, -11.5, Z - 8, 0.6, 0x6a4a30); beam(X - 6, -10, Z + 8, X + 6, -9, Z + 8.4, 0.3, 0x6a4a30); paint(new THREE.CylinderGeometry(1.7, 1.3, 1.4, 9), 0x5a3c28, X, -6.6, Z + 8); W.solids.push({ x0: X - 0.6, x1: X + 0.6, z0: Z + 7.4, z1: Z + 8.6, y0: D, y1: -5.9 });
  { const g = new THREE.PlaneGeometry(9, 7, 6, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) - Math.abs(Math.sin(i * 2.7)) * (p.getY(i) < -2 ? 2.4 : 0), Math.sin(p.getX(i) * 0.6) * 0.8); const tex = canvasTex(64, 64, c => { c.fillStyle = '#26222e'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#d8d4c8'; c.beginPath(); c.arc(32, 26, 13, 0, 7); c.fill(); c.fillRect(25, 34, 14, 10); c.fillStyle = '#26222e'; c.beginPath(); c.arc(27, 26, 4, 0, 7); c.arc(37, 26, 4, 0, 7); c.fill(); c.strokeStyle = '#d8d4c8'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, 44); c.lineTo(54, 60); c.moveTo(54, 44); c.lineTo(10, 60); c.stroke(); }, false); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(X, -13.4, Z + 8.6); W.group.add(m); }
  for (const [x, z, s] of [[X - 4, Z + 16, 2], [X - 1.6, Z + 17, 1.6], [X + 4, Z - 17, 1.8], [X + 3.6, Z - 6, 1.6]]) block(x, F + 0.5, z, s, s, s, TX.crate, { tile: s }); for (const [x, z] of [[X + 3, Z + 16], [X - 4.4, Z - 7.6], [X - 4.6, Z - 17]]) barrel(x, z, F + 0.5);
  { const x = X - 3, z = Z - 17; block(x, F + 0.5, z, 2.6, 1.1, 1.7, TX.crate, { tile: 3 }); paint(new THREE.CylinderGeometry(0.85, 0.85, 2.6, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-0.9), 0x7a4a20, x, F + 2, z - 0.7); for (let i = 0; i < 14; i++) paint(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 7), 0xffd040, x + srand() * 2 - 1, F + 1.7 + srand() * 0.2, z + srand() - 0.5, 0, srand() * 0.8); }
  addStar(26, X - 1, F + 4.4, Z - 15); seaGlow(X - 1, F + 4.4, Z - 15, 11, 0xffe060, 0.5, W.group); seaGlow(X, F + 5, Z + 8, 14, 0xffd890, 0.22, W.group);
  { const x = X - 3.6, z = Z + 4, y = F + 0.5; W.vents.push({ x, y, z }); paint(new THREE.CylinderGeometry(0.5, 0.9, 0.5, 8), 0x3c3a4e, x, y + 0.2, z); seaGlow(x, y + 1, z, 4, 0xbdf6ff, 0.5, W.group); W.movers.push({ update: () => { if (Player.pos.y < -15 && Math.random() < 0.3) { const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.position.set(x + rand(-0.5, 0.5), y + 0.6, z + rand(-0.5, 0.5)); W.group.add(m); W.effects.push({ m, v: new V3(0, 4, 0), life: 1.5, gravity: 0 }); } } }); }
  // the weed
  const wall = (n, thick) => { const parts = []; for (let i = 0; i < n; i++) { let z = z0 + 1 + srand() * 38; const h = thick ? 7 + srand() * 5 : 2 + srand() * 5; if (!thick && Math.abs(z - Z - 9) < 4.4) z += z > Z + 9 ? 5 : -5; const g = new THREE.BoxGeometry(0.16, h, 0.5 + srand() * 0.8, 1, 4, 1), p = g.attributes.position, c = new THREE.Color([0x1e5a34, 0x2a7040, 0x3a7a30, 0x18483a][i % 4]), a = []; const ph = srand() * 6; for (let k = 0; k < p.count; k++) { const t = (p.getY(k) + h / 2) / h; p.setXYZ(k, p.getX(k) + Math.sin(t * 5 + ph) * 0.3, p.getY(k), p.getZ(k) * (1.2 - t * 0.8) + Math.sin(t * 4 + ph * 2) * 0.5); const b = 0.55 + t * 0.7; a.push(c.r * b, c.g * b, c.b * b); } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); g.translate(X + 7.4 + srand() * (thick ? 1.1 : 0.4), F + h / 2 + (thick && i % 2 ? 3.5 : 0) - 0.2, z); parts.push(g); } const m = new THREE.Mesh(THREE.mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true })); parts.forEach(g => g.dispose()); W.group.add(m); return m; };
  W.weedThick = wall(170, true); W.weedThin = wall(16, false); W.weedPlug = { in: true, s: { x0: X + 6, x1: X + 8.4, z0: Z + 6, z1: Z + 12, y0: -27, y1: -21.6 } }; W.solids.push(W.weedPlug.s);
}

/* ---------- 3. the dolphin ---------- */
const RINGS = [[24, -7, 12], [30, 3.2, -20], [22, -9, -62], [2, 3.2, -92], [-14, -9, -66], [-20, 3.2, -6]];
function finMesh(back, belly, L, shark) { // nose at +z; dolphin or shark, by the same recipe
  const g = new THREE.Group(), M = c => new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(0.16) }), b = M(back), w = M(belly), k = M(0x101018), add = (geo, m, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; }, u = L / 4;
  add(SPH(u, 12, 9), b, 0, 0, 0).scale.set(0.62, 0.66, 1.7); add(SPH(u, 10, 7), w, 0, -u * 0.17, u * 0.12).scale.set(0.55, 0.56, 1.55);
  const fin = add(CONE(u * 0.42, u * 0.95, 4), b, 0, u * 0.85, -u * 0.25); fin.scale.x = 0.25; fin.rotation.x = -0.5;
  g.side = [-1, 1].map(s => { const f = add(CONE(u * 0.3, u * 1.1, 4), b, s * u * 0.75, -u * 0.28, u * 0.4); f.scale.z = 0.35; f.rotation.set(0.5, 0, s * -2); return f; });
  const t1 = g.t1 = pivot(0, 0, -u * 1.2, g); const c = add(CONE(u * 0.44, u * 1.7, 8), b, 0, 0, -u * 0.62, t1); c.rotation.x = -Math.PI / 2; const t2 = g.t2 = pivot(0, 0, -u * 1.35, t1);
  for (const s of [-1, 1]) { const f = add(CONE(u * 0.3, u * (shark ? 1.15 : 0.95), 4), b, shark ? 0 : s * u * 0.4, shark ? s * u * 0.45 : 0, -u * 0.2, t2); if (shark) { f.scale.x = 0.25; f.rotation.x = s > 0 ? -0.55 : Math.PI + 0.55; } else { f.scale.z = 0.3; f.rotation.set(0.35, 0, s * -1.75); } }
  if (shark) { const j = g.jaw = pivot(0, -u * 0.22, u * 0.95, g); add(SPH(u * 0.5, 8, 5), w, 0, -u * 0.06, u * 0.32, j).scale.set(0.85, 0.3, 1.1); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; add(CONE(u * 0.07, u * 0.2, 4), M(0xffffff), Math.sin(a) * u * 0.4, u * 0.12, u * 0.36 + Math.cos(a) * u * 0.44, j); add(CONE(u * 0.07, u * 0.2, 4), M(0xffffff), Math.sin(a) * u * 0.38, -u * 0.16, u * 1.12 + Math.cos(a) * u * 0.42).rotation.x = Math.PI; } add(SPH(u * 0.4, 8, 5), M(0x7a1424), 0, -u * 0.1, u * 1.1).scale.set(0.8, 0.45, 1); }
  else { const n = add(SPH(u * 0.3, 8, 6), b, 0, -u * 0.08, u * 1.75); n.scale.set(0.55, 0.45, 1.5); add(SPH(u * 0.26, 8, 5), w, 0, -u * 0.17, u * 1.7).scale.set(0.5, 0.35, 1.4); }
  for (const s of [-1, 1]) { add(SPH(u * 0.1, 7, 5), M(0xffffff), s * u * 0.47, u * 0.16, u * 1.05); add(SPH(u * 0.065, 6, 4), k, s * u * 0.52, u * 0.17, u * 1.1); if (shark) add(BOX(u * 0.34, u * 0.07, u * 0.1), b, s * u * 0.47, u * 0.3, u * 1.06).rotation.z = s * -0.5; }
  return g;
}
function bayLife() {
  const W = World;
  { const D = W.dolphin = { pos: new V3(30, -2.6, -20), yaw: 0, pitch: 0, a: 0, v: 6, vy: 0, hold: 0, cool: 0, hop: 6, rider: false, air: false, m: finMesh(0x5c9cc8, 0xe8f0f4, 5) }; W.group.add(D.m); }
  W.ringN = 0; W.rings = RINGS.map(([x, y, z], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.34, 7, 26), new THREE.MeshBasicMaterial({ color: 0xffd840, transparent: true, fog: false })), n = RINGS[(i + 1) % 6], p = RINGS[(i + 5) % 6]; m.position.set(x, y, z); m.rotation.y = Math.atan2(n[0] - p[0], n[2] - p[2]); m.visible = false; W.group.add(m); return { m, x, y, z, got: false }; });
  { const S = W.shark = { pos: new V3(BAY.hole[0] + 24, -24, BAY.hole[1]), yaw: 0, pitch: 0, a: 0, t: 0, state: 'circle', hp: 3, m: finMesh(0x4a5a72, 0xd4d8dc, 9.6, true), v: new V3() }; W.group.add(S.m); }
  W.binned = null; W.bins = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.3, x = BAY.hole[0] + Math.sin(a) * 32, z = BAY.hole[1] + Math.cos(a) * 27, y = bayHeight(x, z), g = new THREE.Group(), b = new THREE.Mesh(canBodyGeo, canMat); g.add(b); b.rotation.z = 0.25; seaGlow(0, 0.8, 0, 3.4, 0xffe080, 0.5, g); g.position.set(x, y, z); W.group.add(g); W.bins.push({ x, y, z, g, live: true, wait: 0 }); }
  // little fish, all in one go
  { const g = THREE.mergeGeometries([new THREE.ConeGeometry(0.22, 0.8, 4).rotateX(Math.PI / 2), new THREE.ConeGeometry(0.22, 0.35, 4).rotateX(Math.PI / 2).translate(0, 0, -0.5)]); g.scale(0.5, 1, 1); const f = W.fish = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x303030 }), 60); f.frustumCulled = false; const c = new THREE.Color(); for (let i = 0; i < 60; i++) f.setColorAt(i, c.set([0xffb030, 0xff7050, 0x60e0ff][i / 20 | 0])); W.group.add(f); }
}
const FISH = [[20, -9, 34, 7], [-26, -12, 10, 9], [34, -13, -76, 8]];
function stepFish(t) { const f = World.fish; f.visible = !!Mood.under; if (!f.visible) return; const o = f.dummy || (f.dummy = new THREE.Object3D()); for (let i = 0; i < 60; i++) { const [x, y, z, r] = FISH[i / 20 | 0], a = t * 0.5 + i * 0.13 + Math.sin(i * 7) * 0.12, R = r + Math.sin(i * 3.3) * 1.4; o.position.set(x + Math.sin(a) * R, y + Math.sin(i * 5.1 + t) * 0.8, z + Math.cos(a) * R); o.rotation.y = a + Math.PI / 2; o.updateMatrix(); f.setMatrixAt(i, o.matrix); } f.instanceMatrix.needsUpdate = true; }
const shallow = (x, z) => bayHeight(x, z) > BAY.water - 3.2;
function wag(m, t, k) { m.t1.rotation.x = Math.sin(t) * 0.3 * k; m.t2.rotation.x = Math.sin(t - 0.9) * 0.45 * k; }
function stepDolphin(dt, playing) { // when nobody is on him
  const W = World, D = W.dolphin, P = Player, on = !!W.lamp.lit; D.m.visible = on; if (!on) return;
  if (D.rider && P.state !== 'fin') { D.rider = false; D.cool = 1.5; }
  D.t = (D.t || 0) + dt; D.cool -= dt;
  if (playing && dolphinShow(D, dt)) { }
  else if (!D.rider) {
    const dx = P.pos.x - D.pos.x, dz = P.pos.z - D.pos.z, d = Math.hypot(dx, dz), up = P.pos.y - D.pos.y, close = P.state === 'swim' && d < 12 && Math.abs(up) < 8;
    D.v += ((close ? 1.4 : 7) - D.v) * Math.min(1, 2 * dt);
    if (D.air) { D.vy -= 26 * dt; D.pos.y += D.vy * dt; D.pitch = Math.atan2(D.vy, 9); if (D.pos.y < -1.6 && D.vy < 0) { D.air = false; splash(D.pos.x, BAY.water, D.pos.z, 10); } }
    else { D.pos.y += clamp(-2.7 + Math.sin(D.t * 1.3) * 0.3 - D.pos.y, -5 * dt, 5 * dt); D.pitch += -D.pitch * Math.min(1, 3 * dt); D.hop -= dt; if (D.hop < 0 && !close) { D.hop = 7; D.air = true; D.vy = 13; splash(D.pos.x, BAY.water, D.pos.z, 8); if (d < 60) Sound.chirp(); } }
    // round and round the bay
    D.a = Math.atan2(D.pos.x, (D.pos.z + 20) / 1.5); const n = D.a + 0.35, tx = Math.sin(n) * 30, tz = -20 + Math.cos(n) * 45; D.yaw = turnToward(D.yaw, Math.atan2(tx - D.pos.x, tz - D.pos.z), 2.2 * dt); D.pos.x += Math.sin(D.yaw) * D.v * dt; D.pos.z += Math.cos(D.yaw) * D.v * dt;
    if (playing && P.state === 'swim' && D.cool < 0 && !W.binned && d < 3 && up > -1 && up < 3.6 && !D.air) { D.hold += dt; HUD.toast('Hang on...', 0.2); if (D.hold > 0.7) { D.hold = 0; D.rider = true; D.v = 12; D.pitch = 0; P.set('fin'); P.whipT = 0; Sound.chirp(); Sound.double(); if (W.ringN < 6) HUD.toast('Swim him through 6 rings! Jump goes faster, crouch lets go', 5); } } else D.hold = Math.max(0, D.hold - dt);
  }
  for (const r of W.rings) { r.m.visible = D.rider && W.ringN < 6 && !r.got; if (r.m.visible) { const k = 1 + Math.sin(Game.time * 4 + r.x) * 0.04; r.m.scale.set(k, k, 1); } }
  wag(D.m, D.t * (D.rider ? 13 : 7), D.air ? 0.4 : 1); D.m.position.copy(D.pos); D.m.rotation.set(-D.pitch, D.yaw, D.roll || 0, 'YXZ');
}
// Somebody is skating on his bay! He races over, circles, and leaps across the front of the lid, and now and then right over his head.
function dolphinShow(D, dt) {
  const P = Player, S = P.sk, deep = (x, z) => bayHeight(x, z) < -3.4, on = S && !D.rider && P.pos.y < 6 && (S.wet || S.mode === 'air') && deep(P.pos.x, P.pos.z);
  D.fun = clamp((D.fun || 0) + (on ? dt : -dt), 0, 1.2); if (!on && !D.air || D.fun <= 0 || !S) { if (!D.air || !D.show) { D.show = false; D.roll = 0; return false; } }
  if (!D.show) { if (D.fun < 0.6) return false; D.show = true; D.phi = Math.PI * 1.5; D.leaps = 0; D.near = false; D.hold = 0; Sound.chirp(); }
  const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), over = D.leaps % 3 === 2, ahead = (over ? 1.5 : 7) + (over ? 5 : 6) * (Math.sin(D.phi) - 1) * 0.6, side = Math.cos(D.phi) * 9;
  let tx = P.pos.x + fx * ahead - fz * side, tz = P.pos.z + fz * ahead + fx * side; if (!deep(tx, tz) && !D.air) { tx = P.pos.x - fx * 7; tz = P.pos.z - fz * 7; if (!deep(tx, tz)) { tx = D.pos.x; tz = D.pos.z; } }
  const dx = tx - D.pos.x, dz = tz - D.pos.z, d = Math.hypot(dx, dz); D.near = d < (D.near ? 9 : 3); if (D.near) D.phi += 2.2 * dt;
  const go = Math.min(d * 7, D.near ? 40 : 27) * dt, k = d > 0.01 ? go / d : 0, mx = dx * Math.min(1, k), mz = dz * Math.min(1, k); if (deep(D.pos.x + mx, D.pos.z + mz)) { D.pos.x += mx; D.pos.z += mz; } const sp = Math.hypot(mx, mz) / dt; if (sp > 1.5) D.yaw = turnToward(D.yaw, Math.atan2(mx, mz), 7 * dt); D.v = clamp(sp, 5, 14);
  if (D.air) { D.vy -= 26 * dt; D.pos.y += D.vy * dt; D.pitch = Math.atan2(D.vy, Math.max(9, sp)); D.roll = D.leaps % 3 === 1 ? smooth(clamp((D.vy0 - D.vy) / (2 * D.vy0), 0, 1)) * Math.PI * 2 : 0; if (D.pos.y < -1.6 && D.vy < 0) { D.air = false; D.roll = 0; D.leaps++; splash(D.pos.x, BAY.water, D.pos.z, 14); Sound.splash(); } }
  else { D.pos.y += clamp(-1.5 - D.pos.y, -6 * dt, 6 * dt); D.pitch += -D.pitch * Math.min(1, 5 * dt); const q = ((D.phi % 6.2832) + 6.2832) % 6.2832; const land = over ? 1.5 : 7; if (D.near && q > 0.4 && q < 1.1 && deep(tx, tz) && deep(P.pos.x + P.vel.x * 1.2 + fx * land + fz * 9, P.pos.z + P.vel.z * 1.2 + fz * land - fx * 9)) { D.air = true; D.vy = D.vy0 = over ? 19 : 15.5; splash(D.pos.x, BAY.water, D.pos.z, 12); Sound.chirp(); } }
  return true;
}
function rideFin(dt) { // he steers now
  const W = World, D = W.dolphin, P = Player, I = Input, w = BAY.water, fast = I.jumpHeld; P.buffer = 0;
  if (I.pressed.crouch || !D.rider) { D.rider = false; D.cool = 1.6; P.set(waterAt(P.pos.x, P.pos.z) && P.pos.y < w ? 'swim' : 'air'); P.swimV = 5; P.sink = 0; P.pitch = 0; P.strokeT = 9; P.jumpType = ''; P.vel.y = Math.min(P.vel.y, 4); return; }
  const ox = D.pos.x, oz = D.pos.z; D.v += ((fast ? 19 : 13) - D.v) * Math.min(1, 2.5 * dt); let vy;
  if (D.air) { D.yaw -= I.moveX * 1.2 * dt; D.vy -= 26 * dt; vy = D.vy; D.pitch = Math.atan2(vy, D.v); D.pos.x += Math.sin(D.yaw) * D.v * dt; D.pos.z += Math.cos(D.yaw) * D.v * dt; if (D.pos.y < w - 0.9 && vy < 0) { D.air = false; D.pitch = Math.max(-0.75, D.pitch); splash(D.pos.x, w, D.pos.z, 16); } }
  else {
    D.yaw -= I.moveX * 1.9 * dt; W.tide(D, dt); D.pitch += clamp(-I.moveY * 1.05 - D.pitch, -2.8 * dt, 2.8 * dt); const cp = Math.cos(D.pitch) * D.v; vy = Math.sin(D.pitch) * D.v; const f = W.waters[0].flow(D.pos.x, D.pos.z); D.pos.x += (Math.sin(D.yaw) * cp + f.x) * dt; D.pos.z += (Math.cos(D.yaw) * cp + f.z) * dt;
    if (D.pos.y > w - 1) { if (D.pitch > 0.3) { D.air = true; D.vy = vy = Math.max(14.5, vy * 1.15); splash(D.pos.x, w, D.pos.z, 12); Sound.chirp(); } else { D.pos.y = w - 1; vy = Math.min(0, vy); } }
  }
  D.pos.y += vy * dt; pushOut(D.pos, 1.1, 1.2); if (shallow(D.pos.x, D.pos.z)) { D.pos.x = ox; D.pos.z = oz; D.yaw = turnToward(D.yaw, Math.atan2(-ox, bayZ(oz) === 0 ? 0 : -bayZ(oz)), 4.5 * dt); }   // too shallow: he turns for deep water on his own
  const bed = groundAt(D.pos.x, D.pos.y, D.pos.z).h + 0.9; if (D.pos.y < bed) { D.pos.y = bed; if (D.air) { D.air = false; } }
  const s = Math.sin(D.yaw), c = Math.cos(D.yaw), lift = 0.75; P.pos.set(D.pos.x - s * (0.9 + Math.sin(D.pitch) * lift), D.pos.y + lift * Math.cos(D.pitch) - 0.55 - Math.sin(D.pitch) * 0.9, D.pos.z - c * (0.9 + Math.sin(D.pitch) * lift)); P.yaw = D.yaw; P.pitch = D.pitch; P.vel.set(s * D.v, vy, c * D.v); P.under = D.pos.y < w - 1.6; P.air = Math.min(P.air, 0); if (!P.under) refillAir(dt); if (P.under && Math.random() < dt * 9) bubbles(1);
  if (W.ringN < 6) for (const r of W.rings) if (!r.got && (r.x - D.pos.x) ** 2 + (r.y - D.pos.y) ** 2 + (r.z - D.pos.z) ** 2 < 21) {
    r.got = true; W.ringN++; Sound.ring(W.ringN); puff(r.x, r.y, r.z, 0xffe060, 16, 8); HUD.toast('RING ' + W.ringN + '/6', 1.6);
    if (W.ringN === 6) { W.lamp.sweep = 0; W.lamp.goal.set(-8, 2, -119); World.enemyStar(27, -8, 3.4, -119, 'Look! The light is moving!'); Sound.valve(); }
  }
}

/* ---------- 4. the shark ----------
   He circles the trench. Without a trash can in your hands he bites you; with one he bites the can, and gets stuck. */
function stepShark(dt, playing) {
  const W = World, S = W.shark, P = Player, [cx, cz] = BAY.hole, sin = Math.sin(S.yaw), cos = Math.cos(S.yaw), t = Game.time; S.t += dt; let jaw = 0.12, tail = 7, go = 0; const set = s => { S.state = s; S.t = 0; };
  // cans: swim into one to pick it up; crushed ones are replaced
  for (const b of W.bins) { if (b.wait > 0 && (b.wait -= dt) <= 0) { b.live = true; b.g.visible = true; b.g.position.set(b.x, b.y, b.z); b.g.rotation.set(0, 0, 0); b.g.scale.setScalar(1); }
    if (b.live && !W.binned && playing && P.state === 'swim' && Math.hypot(P.pos.x - b.x, P.pos.z - b.z) < 2.2 && Math.abs(P.pos.y - b.y) < 2.4) { W.binned = b; b.live = false; Sound.crash(); if (S.state !== 'gone') HUD.toast('Hold on to that can!', 2); } }
  if (W.binned && S.state !== 'stuck') { const b = W.binned; if (P.state !== 'swim') { b.wait = 0.01; W.binned = null; } else { b.g.position.set(P.pos.x + Math.sin(P.yaw) * 1.25, P.pos.y + 0.5 + Math.sin(P.pitch) * 0.8, P.pos.z + Math.cos(P.yaw) * 1.25); b.g.rotation.set(1.2, P.yaw, 0, 'YXZ'); b.g.scale.setScalar(0.85); } }
  const head = new V3(S.pos.x + sin * 4, S.pos.y, S.pos.z + cos * 4), hunted = playing && P.state === 'swim' && P.pos.y < -13 && Math.hypot(P.pos.x - cx, P.pos.z - cz) < 37, target = new V3(P.pos.x, P.pos.y + 0.6, P.pos.z);
  const steer = (x, y, z, v, rate) => { S.yaw = turnToward(S.yaw, Math.atan2(x - S.pos.x, z - S.pos.z), rate * dt); const h = Math.hypot(x - S.pos.x, z - S.pos.z); S.pitch += (clamp(Math.atan2(y - S.pos.y, h || 1), -0.9, 0.9) - S.pitch) * Math.min(1, 4 * dt); go = v; };
  if (S.state === 'circle') { S.a = Math.atan2(S.pos.x - cx, S.pos.z - cz) + 0.5; steer(cx + Math.sin(S.a) * 23, -23, cz + Math.cos(S.a) * 23, 8, 2.4); if (hunted && S.t > 1.2) { set('stalk'); Sound.sting(); } }
  else if (S.state === 'stalk') { // gets in front of him, where he can be seen
    const f = Math.sin(P.yaw), g = Math.cos(P.yaw); steer(P.pos.x + f * 17, Math.min(-9, P.pos.y + 1), P.pos.z + g * 17, 15, 4); if (!hunted) set('circle'); else if (S.t > 1.3 && (Math.hypot(P.pos.x + f * 17 - S.pos.x, P.pos.z + g * 17 - S.pos.z) < 6 || S.t > 3.2)) { set('glare'); Sound.roar(); } }
  else if (S.state === 'glare') { steer(target.x, target.y, target.z, 0.5, 7); jaw = 0.75; tail = 16; if (!hunted) set('circle'); else if (S.t > 0.8) { set('charge'); Sound.sting(); } }
  else if (S.state === 'charge') {
    steer(target.x, target.y, target.z, 19, 1.3); jaw = 0.85; tail = 22;
    if (P.state === 'swim' && head.distanceTo(target) < 2.7 && playing) {
      if (W.binned) { set('stuck'); Sound.crash(); Cam.shake = 0.4; P.swimV = 0; P.vel.set(0, 0, 0); P.sink = 0; HUD.toast('His teeth are stuck! BOP HIM!', 2.5); }
      else if (hurtPlayer(2, S.pos.x, S.pos.z)) { P.vel.y = 3; set('flee'); }
    } else if (S.t > 1.9) set('circle');
  } else if (S.state === 'stuck') {
    jaw = 0.5; tail = 26; S.yaw += Math.sin(t * 30) * 0.05; const b = W.binned; if (b) { b.g.position.copy(head).y -= 0.4; b.g.rotation.set(Math.sin(t * 25) * 0.3, S.yaw, 1.57, 'YXZ'); b.g.scale.setScalar(1); }
    const crush = () => { if (b) { b.g.visible = false; b.wait = 7; W.binned = null; puff(head.x, head.y, head.z, 0xd0d6dc, 14, 6); Sound.crash(); } };
    if (S.bop || (playing && (P.whipT > 0.08 || P.rabid > 0) && Math.min(head.distanceTo(target), S.pos.distanceTo(target)) < 5)) {
      S.bop = false;
      S.hp--; crush(); Sound.stomp(); Sound.roar(); Cam.shake = 0.5; puff(head.x, head.y + 1, head.z, 0xffffff, 18, 9);
      if (S.hp <= 0) { set('gone'); World.enemyStar(28, cx, Math.max(-22, P.pos.y + 1.5), cz + 4, 'He coughed it up!'); } else { set('flee'); HUD.toast(S.hp === 2 ? 'BOP! 2 more. Grab another can!' : 'BOP! 1 more. Grab another can!', 2.5); }
    } else if (S.t > 3.6) { crush(); set('flee'); }
  } else if (S.state === 'flee') { steer(cx + Math.sin(S.a) * 30, -20, cz + Math.cos(S.a) * 27, 17, 3); jaw = 0.3; tail = 24; if (S.t > 2.6) set('circle'); }
  else if (S.state === 'gone') { steer(0, -18, -260, 18, 2.5); tail = 24; S.m.visible = S.t < 6; if (S.t > 6) return; }
  S.pos.x += sin * Math.cos(S.pitch) * go * dt; S.pos.z += cos * Math.cos(S.pitch) * go * dt; S.pos.y += Math.sin(S.pitch) * go * dt;
  if (S.state !== 'gone') { const dx = S.pos.x - cx, dz = S.pos.z - cz, d = Math.hypot(dx, dz); if (d > 38) { S.pos.x = cx + dx / d * 38; S.pos.z = cz + dz / d * 38; } S.pos.x = Math.max(S.pos.x, BAY.ship[0] + 13); S.pos.y = clamp(S.pos.y, bayHeight(S.pos.x, S.pos.z) + 2, -5); }
  S.m.position.copy(S.pos); S.m.rotation.set(-S.pitch, S.yaw, S.state === 'stuck' ? Math.sin(t * 22) * 0.25 : 0, 'YXZ'); S.m.t1.rotation.y = Math.sin(t * tail) * 0.3; S.m.t2.rotation.y = Math.sin(t * tail - 0.9) * 0.45; S.m.jaw.rotation.x = jaw;
}
function stepDeep(dt, playing) { stepLamp(dt, playing); stepDolphin(dt, playing); stepShark(dt, playing); stepFish(Game.time); }
