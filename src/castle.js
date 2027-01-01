/* =====================================================================
   LEVEL 11: SKY CASTLE. So high up that the floor is cloud and the edge of it bends.
   One great tower with a road wound round it, four smaller ones on bridges, a dozen islands, and on the roof a hot-air balloon with a crown and a temper.
   Three times a visit the wind throws him back to where he last stood, and keeps one piece of his health for it. After that it is a long way down.
   ===================================================================== */
const CS = { lid: 46, R: 1700, winds: 3, cloud: -34, drown: -21, r: 17, top: 108, court: 44, w: 3.5, n: 184, turn: 1.5 * Math.PI / 25, far: 82, rise: 0.589, orbit: 35, safe: [0, 0, 36] };
CS.angle = y => Math.PI / 4 + (y - 23) * CS.turn;                               // where on the tower the road is at this height
CS.road = y => 20.5 + 7.5 * smooth((y - 90) / 9);                               // and how far out: it swings wide at the end to get round the overhanging roof
CS.towers = [23, 48, 73, 98].map(h => { const a = CS.angle(h); return { a, h, x: Math.sin(a) * CS.far, z: Math.cos(a) * CS.far }; });
CS.isles = [[-62, 34, 96, 11, 'oak'], [60, 8, 120, 10, 'can'], [-128, 20, 30, 15, 'fall'], [132, 42, 14, 14, 'mill'], [-110, 66, -58, 12, 'ruin'], [22, 62, -128, 15, 'fall'], [118, 88, -70, 10, 'oak'], [-62, 96, 74, 9, 'can'], [70, 112, 66, 9, 'ruin'], [-160, 104, 10, 11, 'oak'], [10, -12, 168, 12, 'oak'], [150, 2, 110, 12, 'ruin']];
// the road, block by block: '#' solid, 'x' cracked (it drops), '.' nothing. The bridges leave at 38, 80, 123 and 165
CS.plan = ('#############xxxxxxxx#########.##.########' + '############xxxxxxxxx#######..##..########' + '##########xx.xx.xx.xx#######..##..########' + '########xxxx.xxxx..xxxx######..xx..#######' + '##############').padEnd(CS.n, '#');

/* ---------- pictures ---------- */
function castlePictures() {
  const brick = (a, b, l) => canvasTex(128, 128, g => { g.fillStyle = l; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { g.fillStyle = srand() < 0.6 ? a : b; g.fillRect(i * 32 + (j % 2) * 16 + 1.5, j * 16 + 1.5, 29, 13); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(i * 32 + (j % 2) * 16 + 1.5, j * 16 + 1.5, 29, 2); } });
  TX.ctStone = brick('#cfc4cc', '#bdb0be', '#8e8096'); TX.ctDark = brick('#8f84a0', '#7d7292', '#574d6c');
  TX.ctTile = canvasTex(64, 64, g => { g.fillStyle = '#20486a'; g.fillRect(0, 0, 64, 64); for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { g.fillStyle = srand() < 0.5 ? '#2f6f96' : '#37809f'; g.beginPath(); g.arc(i * 8 + (j % 2) * 4 + 4, j * 8 + 2, 3.8, 0, 7); g.fill(); } });
  TX.ctFlag = canvasTex(64, 64, g => { speckle(g, 64, 64, '#c8b8bc', ['#bcaab2', '#d4c6c8'], 200, 3); g.strokeStyle = '#8b7c90'; g.lineWidth = 2; for (let i = 0; i < 4; i++) g.strokeRect((i % 2) * 32, (i >> 1) * 32, 32, 32); });
  TX.ctCrack = canvasTex(64, 64, g => { speckle(g, 64, 64, '#e8a050', ['#d88c3c', '#f4b468'], 160, 3); g.strokeStyle = '#7a4420'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 0); g.lineTo(26, 24); g.lineTo(16, 42); g.lineTo(34, 64); g.moveTo(26, 24); g.lineTo(64, 16); g.stroke(); });
  TX.ctFall = canvasTex(32, 128, g => { g.fillStyle = '#9fd2f4'; g.fillRect(0, 0, 32, 128); for (let i = 0; i < 46; i++) { g.fillStyle = srand() < 0.6 ? 'rgba(255,255,255,.7)' : 'rgba(110,170,225,.5)'; const x = srand() * 32, y = srand() * 128, l = 18 + srand() * 40; g.fillRect(x, y, 2, l); g.fillRect(x, y - 128, 2, l); } });
  TX.ctPuff = canvasTex(64, 64, g => { for (let i = 0; i < 16; i++) { const x = 14 + srand() * 36, y = 26 + srand() * 20, r = 8 + srand() * 7, q = g.createRadialGradient(x, y - 3, 1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } }, false);
  TX.ctBag = canvasTex(1024, 512, g => { // his whole face, stripes and all
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e9dcc4' : '#b8324a'; g.fillRect(i * 64, 0, 64, 512); } for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(40,10,30,.07)'; g.fillRect(srand() * 1024, srand() * 512, 5, 5); }
    const c = 512; g.fillStyle = '#f4ead6'; g.beginPath(); g.ellipse(c, 270, 190, 118, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#5a1828'; g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.strokeStyle = '#22101a'; g.lineWidth = 7; g.beginPath(); g.ellipse(c + s * 78, 238, 44, 50, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f0a020'; g.beginPath(); g.arc(c + s * 66, 250, 22, 0, 7); g.fill(); g.fillStyle = '#160a10'; g.beginPath(); g.arc(c + s * 66, 252, 11, 0, 7); g.fill(); g.fillStyle = '#3a1420'; g.beginPath(); g.moveTo(c + s * 140, 160); g.lineTo(c + s * 16, 218); g.lineTo(c + s * 20, 244); g.lineTo(c + s * 146, 196); g.fill(); }
    g.fillStyle = '#3a0c18'; g.beginPath(); g.ellipse(c, 340, 92, 34, 0, Math.PI, 0); g.quadraticCurveTo(c, 326, c - 92, 340); g.fill(); g.fillStyle = '#fff4dc'; for (const [x, w] of [[-62, 24], [-26, 20], [14, 26], [50, 20]]) g.fillRect(c + x, 318 + Math.abs(x) * 0.12, w, 22);
  }, false);
  TX.ctPatch = canvasTex(64, 64, g => { speckle(g, 64, 64, '#ffffff', ['#e8e4e0', '#f4f0ec'], 120, 4); g.strokeStyle = '#2a1820'; g.lineWidth = 4; g.setLineDash([9, 6]); g.strokeRect(6, 6, 52, 52); }, false);
}
function cloudTop(x, z) { // heaped cloud on a round earth, piled a little higher where a tower goes through
  const n = (a, b) => Math.sin(a * 0.021 + Math.sin(b * 0.013) * 2) * Math.cos(b * 0.024 + Math.sin(a * 0.017) * 2) * 0.6 + Math.sin(a * 0.057 + b * 0.031) * Math.cos(b * 0.063 - a * 0.02) * 0.4, r2 = x * x + z * z;
  let y = CS.cloud + Math.sqrt(Math.max(0, CS.R * CS.R - r2)) - CS.R + Math.abs(n(x, z)) * 13 + n(z * 2.7, x * 2.7) * 3; if (r2 < 16000) for (const c of [{ x: 0, z: 0, r: 26 }, ...CS.towers]) y += 9 * smooth(1 - (Math.hypot(x - c.x, z - c.z) - (c.r || 10)) / 22) * (0.8 + 0.3 * Math.sin(Math.atan2(x - c.x, z - c.z) * 7)); return y;
}
function castleClouds() {
  const p = [], c = [], ix = [], A = 108, K = 66, W = World;
  for (let j = 0; j <= K; j++) for (let i = 0; i <= A; i++) { const r = 2 + 1200 * (j / K) ** 1.7, a = i / A * 6.2832, x = Math.sin(a) * r, z = Math.cos(a) * r, y = cloudTop(x, z), e = 7 + r * 0.02, sl = (cloudTop(x, z - e) - cloudTop(x, z + e)) / e, hi = clamp((y - (CS.cloud + Math.sqrt(CS.R * CS.R - r * r) - CS.R)) / 17, 0, 1), k = clamp(0.42 - sl * 0.55 + hi * 0.3, 0, 1);
    const q = mix3(mix3([92, 62, 128], [255, 196, 178], k), mix3([150, 84, 140], [255, 158, 104], clamp(-z / 900 + 0.45, 0, 1)), smooth((r - 250) / 750) * 0.75); p.push(x, y, z); c.push(...q.map(v => (v / 255) ** 1.9)); if (j < K && i < A) { const n = j * (A + 1) + i; ix.push(n, n + A + 1, n + 1, n + 1, n + A + 1, n + A + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; W.group.add(m);
  // loose puffs: one draw for the lot, each turned to face the lens
  const L = W.fluff = []; for (const t of [{ x: 0, z: 0, r: 30 }, ...CS.towers]) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + srand(), r = (t.r || 13) + srand() * 4, x = t.x + Math.sin(a) * r, z = t.z + Math.cos(a) * r; L.push({ x, y: cloudTop(x, z) + 1, z, s: 20 + srand() * 12 }); } for (let i = 0; i < 64; i++) { const a = srand() * 6.283, r = 110 + srand() * 440, x = Math.sin(a) * r, z = Math.cos(a) * r; L.push({ x, y: cloudTop(x, z) + 6, z, s: 46 + srand() * 60 }); }
  const q = W.fluffs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.55), new THREE.MeshBasicMaterial({ map: TX.ctPuff, color: 0xf0b0b4, transparent: true, opacity: 0.6, depthWrite: false, fog: false }), L.length); q.frustumCulled = false; q.renderOrder = 1; W.group.add(q);
}

/* ---------- stone ---------- */
const ctUv = (g, a, b) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g; };
const ctDrum = (r0, r1, h, x, y, z, tex = TX.ctStone, n = 20) => deco(ctUv(new THREE.CylinderGeometry(r1, r0, h, n, 1, true), Math.max(1, Math.round(r0 * 6.28 / 8)), h / 8), tex, x, y + h / 2, z);
const ctDisc = (r, x, y, z, tex = TX.ctFlag) => deco(ctUv(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), r / 3, r / 3), tex, x, y, z);
// a block that stands at an angle; pitch tips its nose up, and its top slopes to match
function ctBlock(x, y, z, w, h, l, yaw, tex, o = {}) { // y is the middle of its top
  const m = Math.tan(o.pitch || 0), s = turnSolid({ rot: true, hw: w / 2, l0: -l / 2, l1: l / 2, x0: 0, x1: 0, z0: 0, z1: 0, y0: y - h, y1: y, noCam: o.noCam, firm: o.firm }, x, z, yaw); if (o.pitch) s.tilt = { x: Math.sin(yaw) * m, z: Math.cos(yaw) * m };
  if (tex) { const g = boxGeo(w, h, l, 2.6); g.translate(0, -h / 2, 0); if (o.pitch) g.rotateX(-o.pitch); deco(g, tex, x, y, z, yaw); } if (!o.ghost) World.solids.push(s); return s;
}
function ctCrown(r, x, y, z, n, k, skip) { const w = r * 3.4 / n; for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (skip !== undefined && Math.abs(angDiff(a, skip)) < 0.22) continue; ctBlock(x + Math.sin(a) * r, y + 2 * k, z + Math.cos(a) * r, w, 2 * k, k, a, TX.ctStone); } }
function ctWindows(r, x, z, y0, y1, n, step) {
  const s = new THREE.Shape(); s.moveTo(-0.7, 0); s.lineTo(0.7, 0); s.lineTo(0.7, 1.8); s.absarc(0, 1.8, 0.7, 0, Math.PI); const g = new THREE.ShapeGeometry(s, 5), f = g.clone().scale(1.45, 1.25, 1), col = new THREE.Color(0xffd27a);
  for (let y = y0; y < y1; y += step) for (let i = 0; i < n; i++) { const a = (i + (y / step | 0) % 2 * 0.5) / n * 6.283 + 0.3, sx = Math.sin(a), sz = Math.cos(a); deco(f.clone(), TX.ctDark, x + sx * (r + 0.05), y - 0.25, z + sz * (r + 0.05), a); const q = g.clone(); q.setAttribute('color', new THREE.Float32BufferAttribute(new Array(q.attributes.position.count).fill(col.toArray()).flat(), 3)); q.rotateY(a); q.translate(x + sx * (r + 0.13), y, z + sz * (r + 0.13)); addStatic(q, GLOW); }
}
const ctCan = (x, y, z) => { itemCan(x, z, y, 'jet').refill = true; };

function castleKeep() {
  const W = World, r = CS.r, T = CS.top, door = CS.angle(T);
  ctDrum(r, r, T + 90, 0, -90, 0); ctDrum(r, r + 7, 7, 0, T - 7, 0); ctDrum(r + 7.5, r + 7.5, 2, 0, T - 1.9, 0); ctDisc(r + 7.5, 0, T + 0.1, 0); ctWindows(r, 0, 0, 9, T - 10, 7, 13); ctCrown(r + 6.5, 0, T + 0.1, 0, 24, 1.1, door);
  roundSolid(0, 0, r, -90, T - 2); roundSolid(0, 0, r + 3, T - 5.5, T - 2); roundSolid(0, 0, r + 7.5, T - 2, T + 0.1, { firm: true });
  // the court round its feet, on arches
  const C = CS.court; ctDisc(C, 0, 0, 0); ctDrum(C, C, 3, 0, -3, 0, TX.ctDark, 32); { const g = ctUv(new THREE.CylinderGeometry(C, 20, 20, 32, 1, true), 30, 3); deco(g, TX.ctDark, 0, -13, 0); } roundSolid(0, 0, C, -6, 0, { firm: true }); roundSolid(0, 0, C - 9, -14, -6);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; if (Math.cos(a) > 0.97) continue; ctBlock(Math.sin(a) * 43.3, 1.8, Math.cos(a) * 43.3, 5, 1.8, 1.1, a, TX.ctStone); }
  deco(ctUv(new THREE.RingGeometry(24.5, 40, 36, 1).rotateX(-Math.PI / 2), 18, 18), TX.grass, 0, 0.05, 0); deco(ctUv(new THREE.PlaneGeometry(9, 22).rotateX(-Math.PI / 2), 3, 7), TX.ctFlag, 0, 0.09, 32);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.26, x = Math.sin(a) * 38, z = Math.cos(a) * 38; deco(new THREE.ConeGeometry(1.5, 5.5, 8), TX.leaves, x, 2.9, z); roundSolid(x, z, 0.9, 0, 4.4, { noCam: true }); }
  { const s = new THREE.Shape(); s.moveTo(-3.4, 0); s.lineTo(3.4, 0); s.lineTo(3.4, 5); s.absarc(0, 5, 3.4, 0, Math.PI); const g = new THREE.ShapeGeometry(s, 10); deco(g.clone().scale(1.2, 1.1, 1), TX.ctDark, 0, 0.1, r + 0.06); { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const a = u.getX(i), b = u.getY(i); u.setXY(i, b * 0.3, a * 0.3); } } deco(g, TX.wood, 0, 0.1, r + 0.16); const q = new THREE.Mesh(new THREE.CircleGeometry(3.6, 28), new THREE.MeshLambertMaterial({ map: TX.lid, transparent: true })); q.position.set(0, 13, r + 0.2); W.group.add(q); }
  // the road up
  const P = CS.plan, da = CS.rise * CS.turn; W.cracks = [];
  for (let i = 0; i < CS.n; i++) { const y = 0.4 + i * CS.rise, a = CS.angle(y), q = CS.road(y), l = (q + CS.w) * da * 1.06, x = Math.sin(a) * q, z = Math.cos(a) * q, yaw = a + Math.PI / 2, pitch = Math.atan(CS.rise / (q * da));
    if (P[i] === 'x') { const s = ctBlock(x, y, z, CS.w * 2, 1.1, l * 0.93, yaw, null, { pitch, noCam: true }); W.cracks.push({ s, x, y, z, yaw, pitch, t: 0, st: 0, hold: [0.62, 0.55, 0.5, 0.45, 0.45][i / 42 | 0], v: 0, tip: 0 }); continue; } if (P[i] !== '#') continue;
    ctBlock(x, Math.min(y, T + 0.1), z, CS.w * 2, 1.7, l, yaw, TX.ctFlag, { pitch: y < T ? pitch : 0, firm: true, noCam: true }); if (i % 3 === 0 && y > 5 && y < 96) deco(new THREE.ConeGeometry(1.5, 4.5, 4).rotateX(Math.PI), TX.ctDark, Math.sin(a) * (r + 1.5), y - 3.9, Math.cos(a) * (r + 1.5), a); }
  { const g = boxGeo(CS.w * 2, 1.1, 21 * da * 1.55, 2.6).translate(0, -0.55, 0), m = W.crackMesh = new THREE.InstancedMesh(g, vmat(TX.ctCrack), W.cracks.length); m.frustumCulled = false; W.group.add(m); W.crackNew = true; }
}
function castleTowers() {
  const W = World; W.flags = [];
  CS.towers.forEach((c, k) => {
    const { x, z, h, a } = c, ux = Math.sin(a), uz = Math.cos(a);
    ctDrum(9.5, 9, h + 90, x, -90, z, TX.ctStone, 16); ctDrum(9, 12, 4, x, h - 4, z, TX.ctStone, 16); ctDisc(12, x, h, z); ctCrown(11.4, x, h, z, 14, 0.8, a + Math.PI); ctWindows(9.2, x, z, 6, h - 6, 5, 11); roundSolid(x, z, 9.3, -90, h - 2); roundSolid(x, z, 12, h - 2, h, { firm: true });
    for (let i = 0; i < 6; i++) { const b = i / 6 * 6.283 + a + 0.52, px = x + Math.sin(b) * 8, pz = z + Math.cos(b) * 8; deco(new THREE.CylinderGeometry(0.55, 0.55, 7, 6), TX.ctStone, px, h + 3.5, pz); roundSolid(px, pz, 0.6, h, h + 7, { noCam: true }); }
    deco(ctUv(new THREE.ConeGeometry(11, 15, 16), 8, 4), TX.ctTile, x, h + 14.5, z); for (const [r, y0, y1] of [[10.6, 7, 8.6], [8, 8.6, 11.6], [5.4, 11.6, 15], [3, 15, 18.5], [1.2, 18.5, 22.4]]) roundSolid(x, z, r, h + y0, h + y1, { noCam: true });
    paint(new THREE.SphereGeometry(1, 8, 6), 0xffd050, x, h + 22.6, z); paint(new THREE.CylinderGeometry(0.15, 0.15, 7, 5), 0xffd050, x, h + 25.4, z);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.6, 6, 1).translate(3.1, 0, 0), new THREE.MeshLambertMaterial({ color: 0xe03028, side: THREE.DoubleSide })); f.position.set(x, h + 27.2, z); W.group.add(f); W.flags.push(f);
    // the bridge, from the edge of the road to the tower. Even ones are stone, odd ones are old planks
    const r0 = CS.road(h) + CS.w - 0.8, r1 = CS.far - 11.4, n = 15, L = (r1 - r0) / n, plank = k % 2; for (let i = 0; i < n; i++) { const q = lerp(r0, r1, (i + 0.5) / n), sag = plank ? -3.2 * Math.sin((i + 0.5) / n * Math.PI) : 0; if (k === 2 && (i === 5 || i === 6 || i === 9 || i === 10)) continue;
      ctBlock(ux * q, h + sag, uz * q, 5, plank ? 0.4 : 1.5, L * (plank ? 0.84 : 1.02), a, plank ? TX.wood : TX.ctFlag, { firm: true }); for (const s of [-1, 1]) plank ? deco(new THREE.CylinderGeometry(0.12, 0.12, 2, 5), TX.wood, ux * q + uz * s * 2.4, h + 1 + sag, uz * q - ux * s * 2.4) : ctBlock(ux * q + uz * s * 2.3, h + 1.1, uz * q - ux * s * 2.3, 0.6, 1.1, 2, a, TX.ctStone); }
    if (plank) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const A = [i / n, (i + 1) / n].map(t => { const q = lerp(r0, r1, t); return new V3(ux * q + uz * s * 2.4, h + 1.9 - 3.2 * Math.sin(t * Math.PI), uz * q - ux * s * 2.4); }), d = A[1].clone().sub(A[0]), g = new THREE.CylinderGeometry(0.08, 0.08, d.length(), 4).rotateX(Math.PI / 2); g.rotateX(-Math.atan2(d.y, Math.hypot(d.x, d.z))); deco(g, TX.wood, ...A[0].add(A[1]).multiplyScalar(0.5).toArray(), a); }
    ctCan(x + ux * 4, h, z + uz * 4); for (let i = 0; i < 5; i++) { const b = i / 5 * 6.283; addCap(x + Math.sin(b) * 5.6, z + Math.cos(b) * 5.6, h + 0.7); }
  });
}
function castleIsles() {
  const W = World; W.falls = []; 
  const tree = (x, y, z, k) => { const p = addPole(x, z, y, y + 6.4 * k, TX.bark, 0.6 * k); for (const [a, b, c, r] of [[0, 7, 0, 3.4], [2, 6, 1, 2.3], [-2, 6, -1, 2.4], [0.4, 9, -0.6, 2.3]]) leafBall(r * k, x + a * k, y + b * k, z + c * k); p.y1 = y + 10.4 * k; };
  for (const [x, y, z, r, kind] of CS.isles) {
    const g = new THREE.CylinderGeometry(r, r * 0.12, r * 1.5, 12, 4, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / (r * 1.5) + 0.5; if (h < 0.99) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 0.86 + 0.24 * Math.sin(a * 3 + x) * Math.cos(h * 7 + a * 2); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(p.count * 3).fill(0).map((_, i) => [0.72, 0.56, 0.62][i % 3]), 3)); deco(ctUv(g, 5, 2), TX.seaRock, x, y - r * 0.75, z);
    deco(ctUv(new THREE.CylinderGeometry(r * 1.03, r * 0.97, 1.2, 16, 1, true), 9, 0.5), TX.grass, x, y, z); deco(ctUv(new THREE.CircleGeometry(r * 1.03, 16).rotateX(-Math.PI / 2), r / 2, r / 2), TX.grass, x, y + 0.6, z); const tp = y + 0.6; roundSolid(x, z, r, y - r * 0.5, tp, { firm: true }); roundSolid(x, z, r * 0.6, y - r, y - r * 0.5);
    if (kind === 'oak') { tree(x - r * 0.3, tp, z - r * 0.2, r / 11); ctCan(x + r * 0.45, tp, z + r * 0.3); }
    if (kind === 'can') { ctCan(x, tp, z); ctCan(x + 4, tp, z - 3); for (let i = 0; i < 4; i++) leafBall(1.4, x + Math.sin(i * 1.7) * r * 0.75, tp + 0.7, z + Math.cos(i * 1.7) * r * 0.75); }
    if (kind === 'ruin') { for (const d of [-4, 4]) { ctDrum(1.3, 1.3, 9, x + d, tp, z, TX.ctStone, 8); roundSolid(x + d, z, 1.3, tp, tp + 9); } block(x, tp + 9, z, 11.5, 1.8, 3, TX.ctStone, { tile: 4 }); ctDrum(1.3, 1.3, 3.4, x - 2, tp, z - 6, TX.ctStone, 8); ctDisc(1.3, x - 2, tp + 3.4, z - 6); roundSolid(x - 2, z - 6, 1.3, tp, tp + 3.4); ctCan(x, tp, z + 1); for (let i = -1; i < 2; i++) addCap(x + i * 2.4, z, tp + 11.5); }
    if (kind === 'fall') { paint(new THREE.CircleGeometry(r * 0.45, 14).rotateX(-Math.PI / 2), 0x6fc0e8, x, tp + 0.06, z + r * 0.5); const w = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 46, 1, 1), new THREE.MeshBasicMaterial({ map: TX.ctFall, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); w.position.set(x, tp - 23, z + r * 1.06); W.group.add(w); tree(x - r * 0.4, tp, z - r * 0.4, r / 13); ctCan(x + r * 0.6, tp, z - r * 0.2); }
    if (kind === 'mill') { ctDrum(4, 2.8, 12, x, tp, z, TX.ctStone, 10); roundSolid(x, z, 3.5, tp, tp + 12); deco(ctUv(new THREE.ConeGeometry(4, 5, 10), 4, 2), TX.ctTile, x, tp + 14.5, z); const b = W.mill = pivot(x, tp + 11, z + 3.9, W.group); for (let i = 0; i < 4; i++) { const h = pivot(0, 0, 0, b); h.rotation.z = i * 1.571; bit(BOX(1.8, 8.5, 0.2), 0xf4e4c8, 0, 4.6, 0, h); bit(BOX(0.3, 9, 0.3), 0x6a4526, 0, 4.4, 0.1, h); } melt(b); ctCan(x + r * 0.55, tp, z + r * 0.4); }
    capRing(x, z, r * 0.82, 4, tp + 0.7);
  }
  // hoops of caps in the open air, for anyone who can fly
  for (const [x, y, z, ry] of [[22, 18, 96, 0.3], [-100, 34, 74, 0.8], [104, 56, -34, 1.2], [40, 84, 92, 0.5]]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; addCap(x + Math.cos(a) * 4 * Math.cos(ry), z - Math.cos(a) * 4 * Math.sin(ry), y + Math.sin(a) * 4); }
}
function buildCastle() {
  if (!TX.ctStone) { seed = 77; castlePictures(); } seed = 1111; World = newWorld(); const W = World; Object.assign(W, { level: 11, mood: 'castle', cell: 170, spawnYaw: Math.PI, kill: () => false, capFloor: -40, edge: { x0: -250, x1: 250, z0: -240, z1: 260, w: 50, cz: 0 }, solids: filedSolids(), ride: windRide });
  W.spawn.set(0, 0.05, 37); castleClouds(); bayHeavens(); castleKeep(); castleTowers(); castleIsles();
  for (const [x, y, z] of [[7, 0, 30], [-34, 0, 8], [30, 0, -18], [-15, CS.top + 0.1, 8], [14, CS.top + 0.1, -10]]) ctCan(x, y, z);
  for (let i = 4; i < CS.n - 4; i += 7) { if (CS.plan[i] === '.') continue; const y = 0.4 + i * CS.rise, a = CS.angle(y), q = CS.road(y); addCap(Math.sin(a) * q, Math.cos(a) * q, y + 0.9); }
  for (let i = 0; i < 5; i++) { const a = lerp(-0.75, -2.6, i / 4); addCap(Math.sin(a) * 27, Math.cos(a) * 27, 0.8); }      // round the side to where the road starts
  sign(-6.5, 2.7, 30, ['SKY CASTLE', starsIn(11) + ' / 1 LID'], 6); paint(boxGeo(0.35, 2.4, 0.35, 0), 0x6a4526, -6.5, 1.2, 29.8); sign(-15, 2.3, 25.5, ['THE LONG WAY UP', '<  round the side'], 5.4, -0.35); paint(boxGeo(0.35, 2, 0.35, 0), 0x6a4526, -14.95, 1, 25.3);
  flushStatics();
  const dots = W.dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: haloTex, color: 0xffa040, size: 9, sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); dots.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(W.cans.length * 3), 3)); dots.frustumCulled = false; W.group.add(dots);      // from across the sky a can is one warm dot
  for (const [x, y, z, r] of [[-96, 40, 78, 16], [112, 62, -20, 17], [-96, 84, -40, 16], [56, 116, 40, 15], [36, 74, -104, 16]]) W.enemies.push(new Crow(x, y, z, r));
  W.boss = new Gasbag(); W.enemies.push(W.boss);
  W.arrive = () => { const P = Player; P.pos.y = 15; P.set('air'); P.jumpType = 'fall'; P.vel.set(0, -2, 0); P.softLand = true; Cam.yaw = Math.PI; Cam.pitch = 0.02; Cam.idle = 0; HUD.toast('The Sky Castle. Orange cans everywhere. Go have a look around.', 4.5); };
}

/* ---------- the wind ---------- */
function windCatch() { // down into the cloud, or blown off the roof
  const W = World, P = Player; if (W.gusting || Game.state !== 'play') return; if ((W.winds || 0) >= CS.winds) { Game.die('void'); return; } W.winds = (W.winds || 0) + 1; if (P.sk) { W.board = null; unmount(); }
  P.health = Math.max(0, P.health - 1); HUD.hurt(); Sound.hurt(); Sound.noise(1.3, 700, 0.5); Sound.tone(180, 620, 0.9, 'sine', 0.16); for (let i = 0; i < 3; i++) puff(P.pos.x, P.pos.y + 1, P.pos.z, i ? 0xffffff : 0xffd0d0, 10, 9); if (P.health <= 0) { Game.die('void'); return; }
  const to = new V3(...(W.safe || CS.safe)), from = P.pos.clone(), d = from.distanceTo(to); W.gusting = { t: 0, T: clamp(d / 42, 1.1, 2.3), from, to }; P.pole = P.ledge = null; P.set('hurt'); P.jumpType = ''; P.whipT = 0; P.vel.set(0, 0, 0); P.ground = null; HUD.toast(['The wind throws him back. It will do that twice more.', 'The wind throws him back. Once more, and that is it.', 'The wind is worn out. Next time he falls all the way.'][W.winds - 1], 2.6);
}
function windRide(P) { // he is the wind's until it puts him down
  const W = World, G = W.gusting; if (!G) return false; G.t += STEP; const k = Math.min(1, G.t / G.T), e = smooth(k), was = P.pos.clone(); P.invuln = 2; P.stateT = 0.2;
  P.pos.lerpVectors(G.from, G.to, e); P.pos.y = lerp(G.from.y, G.to.y, Math.min(1, e * 1.25)) + Math.sin(Math.min(1, k) * Math.PI) * 7; { const r = Math.hypot(P.pos.x, P.pos.z), out = CS.r + 9; if (k < 0.8 && P.pos.y < CS.top - 9 && r < out && Math.hypot(G.to.x, G.to.z) > CS.r) { const a = r > 0.1 ? Math.atan2(P.pos.x, P.pos.z) : 0; P.pos.x = Math.sin(a) * out; P.pos.z = Math.cos(a) * out; } }
  P.yaw += 13 * STEP; P.peak = P.pos.y; if (Math.random() < 0.5) puff(P.pos.x, P.pos.y + 0.6, P.pos.z, 0xffffff, 1, 2);
  if (k >= 1) { W.gusting = null; P.pos.copy(G.to); P.vel.set(0, 0, 0); P.set('getup'); P.stateT = 0.75; P.invuln = 2; P.peak = P.pos.y; P.softLand = false; Sound.land(); dust(P.pos.x, P.pos.y + 0.2, P.pos.z, 8, 4); } return true;
}
function firmSpot(P) { // somewhere a little way in from the edge of what he stands on
  const s = P.ground; if (!s || !s.firm) return null; let x = P.pos.x, z = P.pos.z;
  if (s.round) { const dx = x - s.cx, dz = z - s.cz, d = Math.hypot(dx, dz), k = Math.min(1, (s.round - 2.6) / (d || 1)); x = s.cx + dx * k; z = s.cz + dz * k; } else { const a = clamp((x - s.cx) * s.c - (z - s.cz) * s.s, 1.3 - s.hw, s.hw - 1.3), b = clamp((x - s.cx) * s.s + (z - s.cz) * s.c, s.l0 * 0.4, s.l1 * 0.4); x = s.cx + a * s.c + b * s.s; z = s.cz - a * s.s + b * s.c; }
  return [x, topAt(s, x, z) + 0.03, z];
}
const ctM = new THREE.Matrix4(), ctQ = new THREE.Quaternion(), ctE = new THREE.Euler(0, 0, 0, 'YXZ'), ctP = new V3(), ctS = new V3();
function stepCracks(dt, playing) { // they creak, they drop, they come back
  const W = World, P = Player; let dirty = W.crackNew; W.crackNew = false;
  W.cracks.forEach((c, i) => {
    if (c.st === 0) { if (playing && P.ground === c.s && ['ground', 'slide'].includes(P.state)) { c.st = 1; c.t = 0; Sound.noise(0.25, 900, 0.35); Sound.tone(150, 90, 0.2, 'sawtooth', 0.1); puff(c.x, c.y - 1, c.z, 0xe8a050, 4, 3); } else if (!dirty) return; }
    if (c.st) { dirty = true; c.t += dt; }
    if (c.st === 1 && c.t > c.hold) { c.st = 2; c.t = 0; c.v = 0; c.tip = rand(-1, 1); c.fall = 0; c.s.y0 = -999; c.s.y1 = -998; Sound.stomp(); puff(c.x, c.y - 0.5, c.z, 0xb0703c, 7, 4); }
    else if (c.st === 2) { c.v += 32 * dt; c.fall += c.v * dt; if (c.t > 3.1) { c.st = 3; c.t = 0; } }
    else if (c.st === 3 && c.t > 0.35) { c.st = 0; c.s.y1 = c.y; c.s.y0 = c.y - 1.1; puff(c.x, c.y + 0.2, c.z, 0xffd8a0, 5, 3); }
    const k = c.st === 1 ? 0.11 : 0, grow = c.st === 3 ? Math.max(0.01, smooth(c.t / 0.35)) : c.st === 2 && c.fall > 70 ? 0.001 : 1, down = c.st === 2 ? c.fall : 0; ctE.set(-c.pitch + (c.st === 2 ? c.t * c.tip : 0), c.yaw, c.st === 2 ? c.t * c.tip * 0.7 : 0);
    ctM.compose(ctP.set(c.x + rand(-k, k), c.y - down + rand(-k, k), c.z + rand(-k, k)), ctQ.setFromEuler(ctE), ctS.set(grow, grow, grow)); W.crackMesh.setMatrixAt(i, ctM);
  });
  if (dirty) W.crackMesh.instanceMatrix.needsUpdate = true;
}
function stepCastle(dt, playing) {
  const W = World, P = Player, t = Game.time, c = camera.position; W.crowT = Math.max(0, (W.crowT || 0) - dt); stepCracks(dt, playing);
  // the sky goes where the lens goes, and sinks a little as he climbs, because the world is round
  const dip = Math.tan(Math.acos(CS.R / (CS.R + Math.max(5, c.y - CS.cloud)))); W.dome.position.set(c.x, c.y - dip * 384 + 14, c.z); for (const l of W.lights) { l.m.material.map.offset.x = t * l.sp % 1; l.m.material.opacity = l.o * (0.75 + 0.25 * Math.sin(t * 0.5 + l.o * 40)); }
  W.fluff.forEach((f, i) => { ctM.compose(ctP.set(f.x + Math.sin(t * 0.07 + i) * 5, f.y + Math.sin(t * 0.13 + i * 2), f.z), camera.quaternion, ctS.set(f.s, f.s, 1)); W.fluffs.setMatrixAt(i, ctM); }); W.fluffs.instanceMatrix.needsUpdate = true;
  W.flags.forEach((f, i) => { f.rotation.y = 0.5 + Math.sin(t * 1.3 + i) * 0.35; const p = f.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 1.1 - t * 7) * p.getX(j) * 0.09); p.needsUpdate = true; }); W.mill.rotation.z = t * 0.5; TX.ctFall.offset.y = t * 0.7 % 1;
  { const a = W.dots.geometry.attributes.position; W.cans.forEach((q, i) => { const on = q.live && Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z) > 60; a.setXYZ(i, q.x, on ? q.y + 1.2 : -9999, q.z); }); a.needsUpdate = true; W.dots.material.opacity = 0.7 + Math.sin(t * 3.4) * 0.25; }
  if (playing && W.boss.awake && Cam.idle > 0.8 && !Opt.easy) Cam.pitch += (0.04 - Cam.pitch) * Math.min(1, 1.6 * dt);      // he is up there: look up
  if (!playing || W.gusting) return; if (P.state === 'ground' && P.ground) { const s = firmSpot(P); if (s) W.safe = s; }
  const jet = itemKind() === 'jet' && P.fuel > 0 && Input.jumpHeld; if (P.pos.y < CS.drown) return windCatch();
  if (W.boss.awake && !jet && (W.winds || 0) < CS.winds && P.pos.y < CS.top - 9 && P.vel.y < -12 && P.state !== 'ground' && W.safe && W.safe[1] > CS.top - 1) windCatch();      // in the middle of the fight it is a short trip back
}

/* ---------- crows ----------
   The gulls' bad cousins. They do not care about anyone on his feet, but the sky is theirs. One at a time comes at him, screams first, and misses if he turns. */
class Crow extends Gull {
  constructor(x, y, z, r) {
    super(x, y, z, r); this.seen = 170; this.r = 0.95; this.h = 1.3; this.v = new V3(); const C = 0x23202e, D = 0x14121c; World.group.remove(this.model); this.model.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0.5, 0, root); World.group.add(root); root.scale.setScalar(1.35);
    bit(egg(0.42, 0.4, 0.78, 9, 7), C, 0, 0, 0, b); bit(SPH(0.35, 9, 7), C, 0, 0.3, 0.72, b); bit(CONE(0.15, 0.7, 5), 0x6a6470, 0, 0.24, 1.25, b, 1.72); for (let i = -1; i < 2; i++) { bit(BOX(0.2, 0.05, 0.8), i ? D : C, i * 0.19, 0.03, -1, b, 0, i * 0.22); bit(CONE(0.07, 0.42, 4), D, i * 0.12, 0.66, 0.6 - Math.abs(i) * 0.08, b, -0.5, 0, -i * 0.5); }
    for (const s of [-1, 1]) { bit(SPH(0.11, 7, 5), 0xffd020, s * 0.2, 0.4, 0.98, b); bit(SPH(0.05, 5, 4), 0x100008, s * 0.19, 0.4, 1.08, b); bit(BOX(0.28, 0.08, 0.12), D, s * 0.2, 0.52, 1, b, 0, 0, s * 0.55); bit(CYL(0.03, 0.03, 0.3, 4), 0x7a6a50, s * 0.15, -0.42, -0.1, b); } melt(b);
    this.wings = [-1, 1].map(s => { const w = pivot(s * 0.3, 0.12, 0, b); bit(BOX(1.1, 0.08, 0.72), C, s * 0.55, 0, 0, w); for (let i = 0; i < 4; i++) bit(BOX(0.85 - i * 0.1, 0.05, 0.19), i % 2 ? C : D, s * (1.35 - i * 0.05), 0, 0.27 - i * 0.19, w, 0, -s * i * 0.14, 0); return melt(w); });
  }
  think(dt) {
    const P = Player, H = this.home, W = World, flying = ['air', 'dive', 'hurt'].includes(P.state) && !W.gusting, dx = P.pos.x - this.pos.x, dy = P.pos.y + 0.8 - this.pos.y, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dy, dz); let flap = 7, amp = 0.55, tilt = 0; this.rest -= dt;
    if (this.state === 'fly') {
      this.a += dt * 0.6; const tx = H.x + Math.cos(this.a) * this.reach, tz = H.z + Math.sin(this.a) * this.reach, k = Math.min(1, 1.6 * dt); this.face(tx, tz, dt, 4); this.pos.x += (tx - this.pos.x) * k; this.pos.z += (tz - this.pos.z) * k; this.pos.y += (H.y + Math.sin(this.a * 3) * 2 - this.pos.y) * k;
      if (this.rest <= 0 && !W.crowT && d < 34 && flying && P.airT > 0.9 && !W.boss.awake) { W.crowT = 5; this.set('telegraph'); this.caw(); }
    } else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 12); flap = 24; amp = 0.9; this.pos.y += dt * 2; if (this.t > 0.9) { this.v.set(dx + P.vel.x * 0.45, dy + P.vel.y * 0.3, dz + P.vel.z * 0.45).setLength(21); this.caw(); this.set('attack'); } }
    else if (this.state === 'attack') { tilt = clamp(-this.v.y / 24, -0.9, 0.9); flap = 3; amp = 0.15; ctP.set(dx, dy, dz).setLength(21); if (this.t < 1 && d > 4) this.v.lerp(ctP, Math.min(1, 0.6 * dt)); this.pos.addScaledVector(this.v, dt); this.yaw = Math.atan2(this.v.x, this.v.z); if (this.t > 1.9 || !flying && this.t > 0.5) { this.rest = 4; this.set('fly'); } }
    else { tilt = -0.5; flap = 18; this.pos.y += dt * 4; if (this.t > 1) this.set('fly'); }      // pleased with himself
    this.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (Math.sin(Game.time * flap + this.a) * amp + 0.1); w.rotation.y = (i ? 1 : -1) * (this.state === 'attack' ? 0.5 : 0); }); this.body.rotation.x += (tilt - this.body.rotation.x) * Math.min(1, 10 * dt);
  }
  caw() { if (this.distToPlayer() > 45) return; Sound.tone(620, 380, 0.16, 'sawtooth', 0.15); Sound.tone(590, 330, 0.22, 'sawtooth', 0.15, 0.2); Sound.noise(0.16, 1500, 0.14); }
  bump() { if (this.state !== 'attack') return; if (hurtPlayer(1, this.pos.x, this.pos.z)) { this.caw(); this.rest = 5; this.set('gloat'); for (let i = 0; i < 2; i++) puff(this.pos.x, this.pos.y, this.pos.z, 0x23202e, 6, 5); } }
  kill() { if (this.dead) return; super.kill(); puff(this.pos.x, this.pos.y + 0.6, this.pos.z, 0x23202e, 16, 7); }
  shadow() { super.shadow(); if (this.blob.visible && this.pos.y - this.blob.position.y > 30) this.blob.visible = false; }
}

/* ---------- LORD GASBAG ----------
   He swings, he spits junk, he takes the deepest breath of his life and blows, and then he has nothing left and flops down on the roof.
   Flat as he is then, anyone can walk up him. Butt stomp a patch: three of those and he is done. */
const GB = { S: 0.8, hover: 9, flat: 1.2, lump: [[13.4, 1.9], [12, 2.3], [10.5, 2.7], [8.5, 3], [5.5, 3.3]], plans: { 3: ['fist', 'junk', 'gust'], 2: ['fist', 'fist', 'junk', 'gust'], 1: ['fist', 'junk', 'fist', 'fist', 'gust'] }, out: [0, 4.6, 5.2, 6] };
const gbSquash = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 - 0.28 * (y / 14) ** 2; p.setXYZ(i, p.getX(i) * k, y * 1.16, p.getZ(i) * k); } } return g; };
class Gasbag extends Enemy {
  constructor() {
    super(0, CS.top + 28, 0); this.seen = 420; this.r = 7; this.h = 4; this.hp = 3; this.invuln = 0; this.awake = false; this.set('sleep'); this.q = 0; this.big = 1; this.swell = 0; this.oa = 0; this.away = 0; this.junk = []; this.plan = []; this.lump = []; this.told = false;
    const top = this.model = new THREE.Group(), bag = this.bag = pivot(0, 2, 0, top); World.group.add(top);
    const g = gbSquash(new THREE.SphereGeometry(14, 28, 20)); g.rotateY(-Math.PI / 2); g.computeVertexNormals(); this.skin = new THREE.MeshLambertMaterial({ map: TX.ctBag, emissive: 0x2a1018 }); bag.add(new THREE.Mesh(g, this.skin));
    this.patches = [0x4f9ad0, 0x6ab04c, 0xe0a838].map((c, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(14.25, 8, 6, 1.571 - 0.475, 0.95, 0.4, 0.5).rotateY((i - 1) * 1.35), new THREE.MeshLambertMaterial({ map: TX.ctPatch, color: c, emissive: c, emissiveIntensity: 0.15 })); bag.add(m); return m; });
    const cr = this.crown = pivot(0, 12.4, 0, bag), rim = bit(new THREE.CylinderGeometry(5.2, 4.9, 2, 20, 1, true), 0xe8b848, 0, 0.6, 0, cr); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, x = Math.sin(a) * 5, z = Math.cos(a) * 5; i % 2 ? bit(CONE(1.2, 3.8, 4), 0xe8b848, x, 3, z, cr, 0, a) : (bit(CYL(0.8, 0.8, 2.8, 9), [0xe04838, 0x58b060, 0x50a0d8, 0xe0a030][i / 2], x, 2.7, z, cr), bit(CYL(0.82, 0.82, 0.2, 9), 0xd0d4dc, x, 4.1, z, cr)); } bit(new THREE.CylinderGeometry(4.85, 4.6, 2, 20, 1, true).scale(-1, 1, 1), 0x8a6420, 0, 0.6, 0, cr); rim.userData.rim = true; melt(cr);
    const bk = this.basket = pivot(0, 0, 0, top); bit(BOX(6, 4, 6), 0x8a5a34, 0, -21, 0, bk); bit(BOX(6.5, 0.7, 6.5), 0x5c3a1e, 0, -19, 0, bk); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bit(CYL(0.14, 0.14, 6, 5), 0x5c3a1e, x * 3, -16.2, z * 3, bk); melt(bk);
    this.fists = [-1, 1].map(s => { const m = pivot(0, 0, 0, World.group); bit(SPH(2.4, 12, 9), 0xb8324a, 0, 0, 0, m); for (let i = 0; i < 4; i++) bit(SPH(0.95, 8, 6), 0xe9dcc4, (i - 1.5) * 1.25, -0.7, 1.75, m); bit(SPH(1, 8, 6), 0xe9dcc4, -s * 2.1, -0.2, 0.5, m); bit(CYL(1.7, 2, 1.1, 12), 0xe8b848, 0, 1.9, -0.4, m); melt(m); const arm = new THREE.Mesh(CYL(0.55, 0.55, 1, 7).rotateX(Math.PI / 2), flat(0xe9dcc4)); World.group.add(arm); return { s, m, arm, at: new V3(), home: new V3() }; });
    this.mark = new THREE.Mesh(new THREE.RingGeometry(2.7, 3.6, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.8, depthWrite: false })); this.mark.visible = false; World.group.add(this.mark); this.junkGeo = [CYL(0.7, 0.7, 1.7, 9), new THREE.TorusGeometry(0.8, 0.36, 6, 12), BOX(1.4, 1.4, 1.4)]; this.place(0.016);
  }
  center() { return new V3(this.pos.x, this.pos.y + 2, this.pos.z); }
  onRoof() { const P = Player.pos; return Math.hypot(P.x, P.z) < 26 && P.y > CS.top - 2 && P.y < CS.top + 26; }
  open() { return this.state === 'stunned'; }
  pads(on) { for (const s of this.lump) wallOff(s); this.lump = on ? GB.lump.map(([r, y], i) => roundSolid(this.pos.x, this.pos.z, r, CS.top - 1, CS.top + y, { noCam: true, lump: true })) : []; }
  next() { if (this.state === 'sleep') return; if (!this.plan.length) { this.set('sag'); Sound.tone(300, 90, 1.5, 'sawtooth', 0.12); Sound.noise(1.5, 500, 0.25); if (!this.told) { this.told = true; HUD.toast('He is out of puff! Get on top and butt stomp a patch.', 4); } return; } this.set(this.plan.shift()); this.shots = 0; this.fist = this.fist === 0 ? 1 : 0; this.hitDone = false; }
  aim() { const P = Player, r = Math.hypot(P.pos.x, P.pos.z), k = Math.min(1, 21 / (r || 1)); return new V3(P.pos.x * k, CS.top + 0.1, P.pos.z * k); }
  move(x, y, z, dt, rate) { const k = 1 - Math.exp(-rate * dt); this.pos.x += (x - this.pos.x) * k; this.pos.y += (y - this.pos.y) * k; this.pos.z += (z - this.pos.z) * k; }
  think(dt) {
    const P = Player, s = this.state, T = CS.top, ph = 3 - this.hp, t = this.t, bob = Math.sin(Game.time * 1.4); this.invuln -= dt; let q = 0, swell = 0, shake = 0; const orbit = k => [Math.sin(this.oa) * k, Math.cos(this.oa) * k];
    if (s === 'sleep') { this.move(0, T + 28 + bob, 0, dt, 1.2); this.yaw += Math.sin(Game.time * 0.3) * 0.15 * dt; this.big = lerp(this.big, 1, dt); if (this.onRoof() && !World.gusting && t > 1) { this.awake = true; this.hp = this.hp || 3; this.oa = Math.atan2(P.pos.x, P.pos.z) + Math.PI; this.plan = [...GB.plans[this.hp]]; this.set('hover'); this.t = -1.2; Sound.rumble(); Sound.tone(70, 190, 1.1, 'sawtooth', 0.2); Cam.shake = 0.3; HUD.toast('LORD GASBAG! He owns the sky, and you are in it.', 3.6); } }
    else if (s === 'pffft') return this.fizzle(dt);
    else {
      this.big = lerp(this.big, GB.S, Math.min(1, 3 * dt)); this.away = this.onRoof() || World.gusting || P.state !== 'ground' && P.pos.y > T - 30 ? 0 : this.away + dt; if (this.away > 5 && s !== 'stunned') { this.pads(false); this.awake = false; this.mark.visible = false; this.set('sleep'); this.away = 0; return; }
      if (!['sag', 'stunned', 'gust'].includes(s)) { const want = Math.atan2(P.pos.x, P.pos.z) + Math.PI, far = Math.hypot(P.pos.x, P.pos.z) > 4; if (far) this.oa += clamp(angDiff(want, this.oa), -1, 1) * 0.42 * dt; }
      const [x, z] = orbit(CS.orbit); if (!['sag', 'stunned', 'rise'].includes(s)) { this.move(x, T + GB.hover - 2 + bob * 0.8, z, dt, s === 'reel' ? 1.5 : 2.2); this.face(P.pos.x, P.pos.z, dt, 2.5); }
      if (s === 'hover') { if (t > 0.9 - ph * 0.2) this.next(); }
      else if (s === 'fist') { const up = 0.95 - ph * 0.12, F = this.fists[this.fist]; if (t < up - 0.5) F.to = this.aim(); this.mark.visible = t < up + 0.1; if (F.to) this.mark.position.set(F.to.x, F.to.y + 0.1, F.to.z); this.mark.scale.setScalar(1.25 - 0.25 * smooth(t / up));
        if (!this.hitDone && t > up + 0.1) { this.hitDone = true; Sound.pound(); Cam.shake = 0.35; shockRing(F.to); dust(F.to.x, F.to.y + 0.3, F.to.z, 10, 6); if (Math.hypot(P.pos.x - F.to.x, P.pos.z - F.to.z) < 3.5 && P.pos.y < T + 2 && P.pos.y > T - 2) hurtPlayer(1, F.to.x, F.to.z); } if (t > up + 0.75) this.set('hover'); }
      else if (s === 'junk') { const n = 3 + ph * 2, gap = 0.42 - ph * 0.06; swell = 0.05; if (this.shots < n && t > 0.6 + this.shots * gap) { this.shots++; this.spit(); } if (t > 1.5 + n * gap) this.set('hover'); }
      else if (s === 'gust') { const inn = 1.3, blow = 2.7; if (t < inn) { swell = 0.16 * smooth(t / inn); if (t - dt <= 0) { Sound.noise(1.3, 1600, 0.3); Sound.tone(120, 420, 1.3, 'triangle', 0.12); } } else if (t < inn + blow) { swell = 0.16 * (1 - (t - inn) / blow); shake = 0.15; this.blow(dt, t - inn); } else { this.plan = []; this.next(); } }
      else if (s === 'sag') { const k = smooth(t / 1.5), [a, b] = orbit(10.5); q = k; this.move(a, lerp(T + GB.hover, T + GB.flat, k) - 2, b, dt, 3.4); const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dz); if (t > 0.5 && d < 14.4 && P.pos.y < T + 7 && P.pos.y > T - 1) { const [cx, cz] = orbit(-15), e = Math.hypot(cx - P.pos.x, cz - P.pos.z) || 1; P.pos.x += (cx - P.pos.x) / e * 15 * dt; P.pos.z += (cz - P.pos.z) / e * 15 * dt; }
        if (t > 1.7) { this.pos.set(a, T + GB.flat - 2, b); this.set('stunned'); this.pads(true); Sound.squish(); Sound.pound(); Cam.shake = 0.25; dust(a, T + 0.5, b, 12, 8); } }
      else if (s === 'stunned') { q = 1 + Math.sin(t * 5) * 0.02; if (Math.random() < dt * 4) puff(this.pos.x + rand(-9, 9), T + 3, this.pos.z + rand(-9, 9), 0xfff0e0, 1, 2); if (t > GB.out[this.hp]) { this.toss(P, 15); this.pads(false); this.set('rise'); Sound.tone(90, 330, 0.7, 'sawtooth', 0.15); } }
      else if (s === 'rise') { q = 1 - smooth(t / 0.9); this.move(x, T + GB.hover - 2, z, dt, 2); if (t > 1.3) this.again(); }
      else if (s === 'reel') { shake = 0.5 * Math.max(0, 1 - t / 1.8); this.yaw += 9 * Math.max(0, 1.4 - t) * dt; q = Math.max(0, 1 - t * 3); if (Math.random() < dt * 30) puff(this.pos.x + rand(-4, 4), this.pos.y + 9, this.pos.z + rand(-4, 4), 0xfff0e0, 1, 9); if (t > 2) this.again(); }
    }
    this.q += (q - this.q) * Math.min(1, 14 * dt); this.swell += (swell - this.swell) * Math.min(1, 10 * dt); this.shake = shake; this.place(dt); this.stepJunk(dt);
  }
  again() { this.plan = [...GB.plans[this.hp]]; this.set('hover'); }
  place(dt) { // the shape of him, and where his fists are
    const q = this.q, B = this.big, t = Game.time, k = B * (1 + this.swell), sh = this.shake || 0; this.bag.scale.set(k * (1 + 0.28 * q), k * lerp(1, 0.2, q), k * (1 + 0.28 * q)); this.bag.position.set(rand(-sh, sh), 2 + rand(-sh, sh), rand(-sh, sh)); this.bag.rotation.z = Math.sin(t * 1.1) * 0.04 * (1 - q); this.crown.visible = !this.bald; this.crown.scale.y = lerp(1, 3.2, q); this.crown.position.set(0, lerp(12.4, 9.5, q), lerp(0, -9, q)); this.crown.rotation.x = -0.9 * q;
    this.basket.scale.setScalar(B * Math.max(0.01, 1 - q * 1.4)); this.basket.position.y = 2; this.basket.visible = q < 0.65;
    const hot = this.open() && this.invuln <= 0; this.patches.forEach((m, i) => { m.visible = i < this.hp; m.material.emissiveIntensity = hot ? 0.55 + Math.sin(t * 11) * 0.45 : 0.15; });
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.fists.forEach((F, i) => {
      const wide = lerp(15.2 * B, 17, q), h = F.home.set(this.pos.x + c * F.s * wide + s * 3, lerp(this.pos.y + Math.sin(t * 2 + i * 2) * 0.7, CS.top + 2.4, q), this.pos.z - s * F.s * wide + c * 3), on = this.state === 'fist' && this.fist === i && F.to, up = 0.95 - (3 - this.hp) * 0.12; let to = h, rate = 7;
      if (on) { if (this.t < up) { to = ctP.copy(F.to); to.y += 11; rate = 6; } else if (this.t < up + 0.42) { to = ctP.copy(F.to); to.y += 2.1; rate = 40; } } else F.to = null; F.at.lerp(to, dt > 0.015 ? 1 - Math.exp(-rate * dt) : 1); F.m.position.copy(F.at); F.m.rotation.set(on && this.t < up + 0.5 ? 1.2 : 0, this.yaw, 0); F.m.scale.setScalar(B / GB.S * 0.9); F.m.visible = !this.gone;
      const ax = this.pos.x + c * F.s * 9.5 * B, ay = lerp(this.pos.y, CS.top + 1.6, q), az = this.pos.z - s * F.s * 9.5 * B; ctS.set(F.at.x - ax, F.at.y - ay, F.at.z - az); const L = ctS.length(); F.arm.position.set((ax + F.at.x) / 2, (ay + F.at.y) / 2, (az + F.at.z) / 2); F.arm.lookAt(F.at); F.arm.scale.set(B, B, Math.max(0.1, L)); F.arm.visible = !this.gone; });
  }
  mouth(out = 12) { return new V3(this.pos.x + Math.sin(this.yaw) * out * this.big, this.pos.y - 1.4 * this.big, this.pos.z + Math.cos(this.yaw) * out * this.big); }
  spit() { // lobbed to come down where he is going to be
    const P = Player, p = this.mouth(13), T = 1.15, g = 24, i = Math.random() * 3 | 0, to = P.pos.clone().addScaledVector(P.vel, this.shots === 1 ? 0 : 0.55); if (this.shots > 1) { to.x += rand(-2.5, 2.5); to.z += rand(-2.5, 2.5); } to.y = clamp(P.pos.y, CS.top, CS.top + 20) + 0.4;
    const m = new THREE.Mesh(this.junkGeo[i], flat([0xb0b8c4, 0x2c2a30, 0xb07a44][i])); m.position.copy(p); World.group.add(m); const b = new THREE.Mesh(blob.geometry, blob.material); b.rotation.x = -Math.PI / 2; b.scale.setScalar(2); b.position.set(to.x, CS.top + 0.22, to.z); b.visible = Math.hypot(to.x, to.z) < 24 && to.y < CS.top + 2; World.group.add(b); this.junk.push({ m, b, v: new V3((to.x - p.x) / T, (to.y - p.y) / T + g * T / 2, (to.z - p.z) / T), g, t: 0 }); Sound.noise(0.16, 420, 0.5); Sound.tone(260, 110, 0.14, 'square', 0.12); puff(p.x, p.y, p.z, 0xfff0e0, 4, 4);
  }
  stepJunk(dt) {
    const P = Player; for (let i = this.junk.length - 1; i >= 0; i--) { const j = this.junk[i], p = j.m.position; j.t += dt; j.v.y -= j.g * dt; p.addScaledVector(j.v, dt); j.m.rotation.x += dt * 7; j.m.rotation.z += dt * 5; let gone = j.t > 4; const on = Math.hypot(p.x, p.z) < 24.5;
      if (ctP.set(P.pos.x - p.x, P.pos.y + 0.75 - p.y, P.pos.z - p.z).length() < 1.45) { hurtPlayer(1, p.x - j.v.x, p.z - j.v.z); gone = true; } if (on && p.y < CS.top + 0.7 && p.y > CS.top - 3) gone = true;
      if (gone) { puff(p.x, p.y, p.z, 0xb0b8c4, 8, 6); if (j.t < 4) Sound.crash(); World.group.remove(j.m, j.b); this.junk.splice(i, 1); } }
  }
  blow(dt, t) { // the battlements are the only thing up here that will stop it
    const P = Player, W = World, p = this.mouth(11), dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz) || 1; this.huff = (this.huff || 0) - dt; if (this.huff <= 0) { this.huff = 0.16; Sound.noise(0.3, 620 + Math.random() * 240, 0.3); }
    for (let i = 0; i < 2; i++) { const a = rand(-0.5, 0.5), m = new THREE.Mesh(puffGeo, puffMat(0xffffff)), ux = dx / d, uz = dz / d; m.position.set(p.x + uz * a * 16, CS.top + rand(0.6, 5), p.z - ux * a * 16); W.group.add(m); W.effects.push({ m, v: new V3((ux + uz * a * 0.4) * 42, -2, (uz - ux * a * 0.4) * 42), life: 0.85, gravity: 0 }); }
    if (!this.onRoof() || W.gusting || P.state === 'pound' || P.state === 'getup' || P.state === 'hang' || P.state === 'climb') return; const e = new V3(P.pos.x, P.pos.y + 0.7, P.pos.z), back = new V3(P.pos.x - dx / d * 4.5, P.pos.y + 0.7, P.pos.z - dz / d * 4.5); if (rayBlocked(e, back) < 1) return;
    const v = [0, 11.2, 10, 8.6][this.hp] * smooth(t * 2.5); P.pos.x += dx / d * v * dt; P.pos.z += dz / d * v * dt; if (P.state === 'ground' && Math.random() < 0.3) dust(P.pos.x, P.pos.y + 0.1, P.pos.z, 1, 2);
  }
  toss(P, up) { if (!(P.ground && P.ground.lump) && !(Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z) < 13.6 && P.pos.y > CS.top + 1.2 && P.pos.y < CS.top + 7)) return; const d = Math.hypot(this.pos.x, this.pos.z) || 1; P.vel.set(-this.pos.x / d * 11, up, -this.pos.z / d * 11); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.softLand = true; Sound.triple(); }
  contact() {
    const P = Player; if (this.state === 'pffft' || this.state === 'sleep' && !this.big) return; const d = Math.hypot(P.pos.x - this.pos.x, P.pos.z - this.pos.z), y = P.pos.y - CS.top;
    if (this.state === 'stunned') { if (d < 13.4 && y > 1.5 && y < 5 && (P.state === 'pound' && P.stateT > 0.3 || P.state === 'ground' && P.landT > 0.27 && P.ground && P.ground.lump)) this.hit('pound'); return; }
    if (this.q > 0.3 || this.invuln > 0) return; const k = 14 * this.big, ex = P.pos.x - this.pos.x, ey = P.pos.y + 0.7 - (this.pos.y + 2), ez = P.pos.z - this.pos.z, e = Math.hypot(ex, ey, ez); if (e > k + 0.3) return;
    if (['pound', 'dive'].includes(P.state) || P.vel.y < -1 && ey > k * 0.5) { P.vel.set(ex / e * 12, 15, ez / e * 12); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; Sound.tone(110, 300, 0.25, 'sine', 0.3); this.swell = 0.12; return; }      // too full of air to feel it
    if (!hurtPlayer(1, this.pos.x, this.pos.z)) { P.pos.x += ex / e * (k + 0.4 - e); P.pos.z += ez / e * (k + 0.4 - e); }
  }
  hit(how) {
    if (!this.open() || this.invuln > 0 || this.dead || !['pound', 'stomp'].includes(how)) return; const P = Player; this.hp--; this.invuln = 2; Cam.shake = 0.5; Sound.stomp(); Sound.crash(); Sound.noise(1.1, 1900, 0.5); this.toss(P, 17); this.pads(false); for (const c of [0xfff0e0, 0xb8324a, 0xe9dcc4]) puff(this.pos.x, CS.top + 4, this.pos.z, c, 12, 11);
    if (this.hp > 0) { this.set('reel'); HUD.toast('POP! ' + this.hp + (this.hp > 1 ? ' PATCHES' : ' PATCH') + ' LEFT', 2.2); return; }
    this.awake = false; this.set('pffft'); this.bald = true; this.mark.visible = false; for (const j of this.junk) World.group.remove(j.m, j.b); this.junk = []; const m = this.tin = this.crown.clone(); m.visible = true; m.position.set(this.pos.x, CS.top + 6, this.pos.z); m.scale.setScalar(GB.S); m.rotation.set(0, 0, 0); m.userData.v = 7; World.group.add(m); HUD.toast('Pffffffft!', 3); P.invuln = 9;
  }
  fizzle(dt) { // all over the sky, and then there is nothing left of him but what he was sitting on
    const t = this.t, T = CS.top, k = clamp(t / 5.2, 0, 1), r = 30 * (1 - k * 0.8), a = t * 3.1 + this.oa, x = Math.sin(a) * r, z = Math.cos(a * 0.77) * r, y = T + 12 + Math.sin(t * 4.3) * 7 + 10 * Math.sin(k * 3.14), was = this.pos.clone(); this.move(x, y, z, dt, 5); this.q = Math.max(0, this.q - 3 * dt); this.big = lerp(GB.S, 0.07, smooth(k)); this.swell = Math.sin(t * 38) * 0.08; const d = this.pos.clone().sub(was); if (d.length() > 0.01) this.yaw = Math.atan2(-d.x, -d.z) + Math.sin(t * 21) * 0.5; this.place(dt);
    this.rasp = (this.rasp || 0) - dt; if (this.rasp <= 0) { this.rasp = 0.07; const f = 190 - 90 * k + Math.sin(t * 9) * 45; Sound.tone(f, f * 0.8, 0.09, 'sawtooth', 0.15 * (1 - k * 0.5)); Sound.noise(0.09, 800, 0.16); } if (Math.random() < dt * 45) puff(this.pos.x, this.pos.y + 1, this.pos.z, 0xfff0e0, 1, 5);
    const m = this.tin; if (m.userData.v !== null) { m.userData.v -= 30 * dt; m.position.y += m.userData.v * dt; m.rotation.z += dt * 2; if (m.position.y < T + 0.5 && m.userData.v < 0) { m.position.y = T + 0.5; m.userData.v = m.userData.v < -6 ? -m.userData.v * 0.35 : null; if (m.userData.v === null) m.rotation.z = 0.12; Sound.crash(); Sound.plink(); } }
    if (t > 5.2) { this.dead = true; this.dieT = 0; this.gone = true; this.place(dt); this.model.visible = false; puff(this.pos.x, this.pos.y, this.pos.z, 0xb8324a, 16, 7); Player.invuln = Math.min(Player.invuln, 1); const P = Player, p = Math.hypot(P.pos.x, P.pos.z) < 5 ? 7 : 0; World.enemyStar(CS.lid, p, T + 1.8, 0, 'All out of hot air!'); }
  }
  shadow() { super.shadow(); if (this.blob.visible) { this.blob.visible = this.awake && this.pos.y < CS.top + 20 && this.q < 0.6; this.blob.scale.setScalar(14 * this.big); } }
}
function shockRing(p) { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.15, 24).rotateX(0), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + 0.15, p.z); World.group.add(m); World.effects.push({ m, ring: true, life: 0.4 }); }

/* ---------- and home again, the quick way ----------
   With the lid: way up over the cul-de-sac with a full jetpack on his back. Without it: from just as high, out cold, straight down. */
const SKY = { x: 9, z: 24, y: 175, flat: 1.15 };
function skyHome(kind) {
  const P = Player, W = World; Cam.yaw = Math.PI; Cam.idle = 0;
  if (kind === 'walk') { P.reset(new V3(SKY.x, 0.1, SKY.z), Math.PI); Cam.pitch = 0.3; updateCamera(0.016, true); return; }
  P.reset(new V3(SKY.x, SKY.y, SKY.z), Math.PI); Cam.pitch = 0.95; P.ground = null;
  if (kind === 'star') { P.set('air'); P.jumpType = 'fall'; P.vel.set(0, 3, 0); const it = { kind: 'jet', can: { x: P.pos.x, y: P.pos.y, z: P.pos.z, live: false }, drop: null, refill: false, refills: 1, used: true }; if (W.trickCaps === undefined) { W.trickCaps = 0; W.trickLife = false; } (W.items = W.items || []).push(it); takeItem(it); P.softLand = true; Cam.pitch = 0.6; }
  else { P.set('ragdoll'); P.comet = true; P.tossed = true; P.vel.set(0, -6, 0); Sound.hurt(); }
  updateCamera(0.016, true);
}
function stepComet(dt) {
  const P = Player; P.invuln = 0;
  if (P.state === 'ragdoll') {
    P.vel.y = Math.max(-58, P.vel.y - 30 * dt); P.pos.y += P.vel.y * dt; P.peak = P.pos.y; P.whistle = (P.whistle || 0) - dt; if (P.whistle <= 0) { P.whistle = 0.12; const f = 500 + P.pos.y * 7; Sound.tone(f, f * 0.94, 0.14, 'sine', 0.07); } Cam.pitch = lerp(Cam.pitch, P.pos.y > 30 ? 0.95 : 0.5, Math.min(1, 2.5 * dt));
    const g = groundAt(P.pos.x, P.pos.y + 1, P.pos.z).h; if (P.pos.y > g) return; P.pos.y = g; P.vel.set(0, 0, 0); P.yaw = Cam.yaw + Math.PI; P.set('getup'); P.stateT = -1.6; P.flat = SKY.flat; Sound.pound(); Sound.crash(); Sound.rumble(); Cam.shake = 0.8; for (let i = 0; i < 4; i++) puff(P.pos.x, g + 0.3, P.pos.z, i % 2 ? 0x8a8a90 : 0xd8c8a8, 14, 7 + i * 2); dust(P.pos.x, g + 0.3, P.pos.z, 20, 10); dentIn(P.pos.x, g, P.pos.z, P.yaw);
  } else { // he lies there, peels himself off the road, and pops back into shape
    const t = P.stateT; P.flat = t < 0 ? SKY.flat : t < 0.5 ? SKY.flat * (1 - smooth(t / 0.5)) + Math.sin(t * 30) * 0.1 : Math.max(0, 0.25 * Math.sin((t - 0.5) * 26) * Math.exp(-(t - 0.5) * 7)); if (t - dt < 0 && t >= 0) { Sound.squish(); Sound.tone(140, 520, 0.3, 'triangle', 0.2); } P.pos.y += 0; if (t > 1.5) { P.flat = 0; P.comet = false; P.set('ground'); }
  }
}
function dentIn(x, y, z, yaw) { // him, exactly, in the road
  if (!TX.ctDent) TX.ctDent = canvasTex(128, 128, g => {
    g.strokeStyle = 'rgba(30,28,34,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 9; i++) { let a = i * 0.698 + 0.35, r = 34; g.beginPath(); g.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); for (let k = 0; k < 4; k++) { a += Math.random() * 0.3 - 0.15; r += 8; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke(); }
    const him = (c, o) => { g.fillStyle = g.strokeStyle = c; g.save(); g.translate(0, o); g.beginPath(); g.ellipse(64, 40, 22, 16, 0, 0, 7); g.ellipse(64, 72, 17, 22, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 6, 30); g.lineTo(64 + s * 17, 12); g.lineTo(64 + s * 23, 38); g.fill(); g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(64 + s * 10, 64); g.lineTo(64 + s * 33, 60); g.moveTo(64 + s * 9, 88); g.lineTo(64 + s * 15, 110); g.stroke(); } g.lineWidth = 12; g.beginPath(); g.moveTo(70, 84); g.quadraticCurveTo(88, 96, 104, 88); g.stroke(); g.restore(); };
    him('#8a8890', 1.5); him('#1c1a20', -1);
  }, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TX.ctDent, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(x - Math.sin(yaw) * 0.45, y + 0.05, z - Math.cos(yaw) * 0.45); m.rotation.y = yaw; m.renderOrder = 1; World.group.add(m);
}
