
/* ============================ TERRAIN ================================ */
// Level 1 is a 200 x 200 height field. The middle 100 x 100 stays flat; hills live around it.
const HILLS = [ // x, z, height, radius
  [-76, -72, 9, 17], [-56, -86, 5, 11], [-88, -44, 6, 13], [-60, -62, 3, 9],
  [-74, 2, 3, 10], [-88, 22, 2.6, 9], [-64, -18, 2.2, 8], [-84, -10, 2, 7],
  [-24, -84, 5, 12], [24, -86, 4.5, 12], [2, -90, 3, 9], [52, -86, 2.5, 9],
  [-92, -92, 10, 8] // the slag heap: too steep to stand on
];
const PITS = [ // x0, x1, z0, z1 (even numbers, so they line up with the ground grid)
  [14, 40, -36, -16],   // sinkhole
  [-44, 44, -68, -60]   // toxic creek
];
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function hillHeight(x, z) {
  const core = smooth((Math.max(Math.abs(x), Math.abs(z)) - 52) / 12);
  if (!core) return 0;
  const creek = smooth((Math.abs(z + 64) - 5) / 8);
  let h = 0;
  for (const [hx, hz, a, r] of HILLS) h += a * Math.exp(-((x - hx) ** 2 + (z - hz) ** 2) / (r * r));
  return h * core * (Math.abs(x) < 50 ? creek : 1);
}
const inRect = (x, z, r) => x > r[0] && x < r[1] && z > r[2] && z < r[3];
function terrainAt(x, z) {
  if (!World || !World.terrain) return -Infinity;
  if (PITS.some(p => inRect(x, z, p))) return -Infinity;
  return World.terrain(x, z);
}
function slopeAt(x, z) {
  const t = World.terrain; if (!t) return { x: 0, z: 0, m: 0 };
  const gx = (t(x + 0.4, z) - t(x - 0.4, z)) / 0.8, gz = (t(x, z + 0.4) - t(x, z - 0.4)) / 0.8;
  return { x: gx, z: gz, m: Math.hypot(gx, gz) };
}
// Ground mesh in 50 x 50 chunks, so anything off screen is skipped.
function buildTerrain() {
  const chunks = new Map(), S = 2;
  const push = (mat, x0, z0) => {
    const key = mat.uuid + Math.floor((x0 + 100) / 50) + ',' + Math.floor((z0 + 100) / 50);
    if (!chunks.has(key)) chunks.set(key, { mat, pos: [], uv: [], col: [], nor: [] });
    const c = chunks.get(key);
    for (const [x, z] of [[x0, z0], [x0, z0 + S], [x0 + S, z0 + S], [x0, z0], [x0 + S, z0 + S], [x0 + S, z0]]) {
      const h = hillHeight(x, z), g = slopeAt(x, z), l = Math.hypot(g.x, 1, g.z), v = clamp(0.88 + h * 0.025, 0.8, 1.1);
      c.pos.push(x, h, z); c.uv.push(x / 6, -z / 6); c.col.push(v, v, v); c.nor.push(-g.x / l, 1 / l, -g.z / l);
    }
  };
  const grass = vmat(TX.grass), dirt = vmat(TX.dirt), slag = vmat(TX.scrap);
  for (let x = -100; x < 100; x += S) for (let z = -100; z < 100; z += S) {
    const cx = x + 1, cz = z + 1;
    if (PITS.some(p => inRect(cx, cz, p))) continue;
    const h = hillHeight(cx, cz);
    const isSlag = Math.hypot(cx + 92, cz + 92) < 13;
    const isDirt = h > 3.2 || (cx < -52 && cz < 34 && cz > -34) || (cx > 40 && cx < 52 && Math.abs(cz) < 50) ||
      (cx > 14 && cx < 40 && cz < -36 && cz > -50) || (Math.abs(cx) < 4 && cz > 44) || (cz > 52 && cx > 52 && Math.abs(cz - 68) < 5);
    push(isSlag ? slag : isDirt ? dirt : grass, x, z);
  }
  for (const c of chunks.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(c.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(c.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c.col, 3));
    const m = new THREE.Mesh(g, c.mat); m.receiveShadow = true; World.group.add(m);
  }
}
// walls around a pit: they stop you walking under the ground, and give you an edge to grab
function pitWalls([x0, x1, z0, z1], liquid) {
  const wall = (a, b, c, d) => { const s = block((a + b) / 2, -12, (c + d) / 2, b - a, 12, d - c, null); s.noCam = true;
    const g = boxGeo(b - a, 11.96, d - c, 4); g.translate((a + b) / 2, -6.02, (c + d) / 2); addStatic(g, vmat(TX.dirt)); };
  wall(x0 - 2, x0, z0, z1); wall(x1, x1 + 2, z0, z1); wall(x0 - 2, x1 + 2, z0 - 2, z0); wall(x0 - 2, x1 + 2, z1, z1 + 2);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ map: liquid }));
  p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, -6, (z0 + z1) / 2); World.group.add(p);
}

/* ====================== NEIGHBOURHOOD PIECES ========================= */
const clapboard = (base, line) => canvasTex(32, 32, g => {
  speckle(g, 32, 32, base, [base, base, line], 50, 2);
  g.fillStyle = line; for (let y = 0; y < 32; y += 6) g.fillRect(0, y, 32, 1);
});
Object.assign(TX, {
  sidingA: clapboard('#c9b896', '#8f7f62'), sidingB: clapboard('#8fb6cc', '#5d8298'),
  sidingC: clapboard('#e8e6da', '#b4b0a0'), sidingD: clapboard('#6d5a7c', '#43354f'),
  shingle: canvasTex(32, 32, g => {
    speckle(g, 32, 32, '#6b3a30', ['#5a2f28', '#7d473a', '#4a2620'], 90, 3);
    g.fillStyle = '#33180f'; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 2); for (let x = (y % 16) / 2; x < 32; x += 8) g.fillRect(x, y, 1, 8); }
  }),
  shingleDark: canvasTex(32, 32, g => {
    speckle(g, 32, 32, '#3a3c48', ['#30323c', '#484a58'], 90, 3);
    g.fillStyle = '#1c1d24'; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 2); for (let x = (y % 16) / 2; x < 32; x += 8) g.fillRect(x, y, 1, 8); }
  }),
  asphalt: canvasTex(64, 64, g => speckle(g, 64, 64, '#48464e', ['#3c3a42', '#56545c', '#605c60'], 600, 2)),
  bark: canvasTex(16, 32, g => { speckle(g, 16, 32, '#6a4526', ['#523418', '#7c5430'], 60, 2); g.fillStyle = '#3a2410'; for (let x = 1; x < 16; x += 4) g.fillRect(x, 0, 1, 32); }),
  leaves: canvasTex(32, 32, g => speckle(g, 32, 32, '#2f7a2c', ['#1f5c20', '#45953a', '#5cac44'], 200, 4)),
  creek: canvasTex(64, 64, g => speckle(g, 64, 64, '#1f4a44', ['#2a6458', '#163632', '#5a9a50'], 260, 6))
});

// A pole can be climbed. open: handstand on top. Otherwise it leads onto a roof edge.
function addPole(x, z, y0, y1, tex, r = 0.18, open = true) {
  const p = { x, z, y0, y1, r, open };
  World.poles.push(p);
  deco(new THREE.CylinderGeometry(r, r * 1.15, y1 - y0, 7), tex, x, (y0 + y1) / 2, z);
  return p;
}
function tree(x, z, h = 8) {
  const y = terrainAt(x, z) === -Infinity ? 0 : terrainAt(x, z);
  addPole(x, z, y, y + h, TX.bark, 0.36);
  for (const [r, ht, at] of [[2.3, 1.8, 0.56], [1.7, 1.5, 0.7], [1.1, 1.2, 0.83]]) deco(new THREE.ConeGeometry(r, ht, 7, 1, true), TX.leaves, x, y + h * at, z);
}
function powerPole(x, z, h) {
  const y = Math.max(0, terrainAt(x, z));
  addPole(x, z, y, y + h, TX.bark, 0.26);
  deco(boxGeo(1.3, 0.18, 0.18), TX.wood, x, y + h - 0.45, z);
}
function addWire(x0, z0, x1, z1, y) {
  World.wires.push({ x0, z0, x1, z1, y });
  const len = Math.hypot(x1 - x0, z1 - z0), g = boxGeo(0.1, 0.1, len, 0);
  g.rotateY(Math.atan2(x1 - x0, z1 - z0)); g.translate((x0 + x1) / 2, y - 0.05, (z0 + z1) / 2);
  addStatic(g, vmat(TX.tire));
}

// House with eaves too high to jump to. face is the direction the front door looks.
function house(cx, cz, face, siding, roof, pipeSide = 1) {
  const n = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] }[face], alongZ = !!n[0];
  const W = 12, D = 9, w = alongZ ? D : W, d = alongZ ? W : D;
  block(cx, 0, cz, w, 8, d, siding, { tile: 4 });
  block(cx, 8, cz, w + 1.4, 0.5, d + 1.4, TX.sidingC, { tile: 3 });   // eaves and gutter
  if (alongZ) { ramp(cx - (w + 1.4) / 4, 8.5, cz, (w + 1.4) / 2, 2.6, d + 1.4, '+x', roof); ramp(cx + (w + 1.4) / 4, 8.5, cz, (w + 1.4) / 2, 2.6, d + 1.4, '-x', roof); }
  else { ramp(cx, 8.5, cz - (d + 1.4) / 4, w + 1.4, 2.6, (d + 1.4) / 2, '+z', roof); ramp(cx, 8.5, cz + (d + 1.4) / 4, w + 1.4, 2.6, (d + 1.4) / 2, '-z', roof); }
  block(cx - (alongZ ? 1.6 : 4), 9, cz - (alongZ ? 4 : 1.6), 1.2, 3, 1.2, TX.red, { tile: 1.2 });  // chimney
  const front = D / 2, tx = -n[1], tz = n[0];                       // tangent along the front wall
  const at = (along, out) => [cx + n[0] * (front + out) + tx * along, cz + n[1] * (front + out) + tz * along];
  const trim = (along, y, bw, bh, tex, out = 0.06) => { const [x, z] = at(along, out); deco(boxGeo(alongZ ? 0.12 : bw, bh, alongZ ? bw : 0.12, 0), tex, x, y, z); };
  for (const a of [-3.6, 3.6]) for (const y of [2.4, 5.8]) { trim(a, y, 2.3, 1.9, TX.sidingC, 0.04); trim(a, y, 1.9, 1.5, TX.glass, 0.1); }
  trim(0, 5.8, 2.3, 1.9, TX.sidingC, 0.04); trim(0, 5.8, 1.9, 1.5, TX.glass, 0.1);
  trim(0, 1.7, 2.6, 3.4, TX.sidingC, 0.02);
  // downspout up to the gutter, on the front corner
  const [px, pz] = at(pipeSide * 5.4, 0.95);
  const pipe = addPole(px, pz, 0, 8.5, TX.tin, 0.14, false);
  const [ex, ez] = at(pipeSide * 5.4, 0.7);
  pipe.n = { x: n[0], z: n[1] }; pipe.roof = { y1: 8.5 }; pipe.ex = ex; pipe.ez = ez;
  return { door: at(0, 0.12), n, at };
}
function fenceRun(x0, z0, x1, z1) { // low picket fence, easy to hop
  const len = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  block((x0 + x1) / 2, 0, (z0 + z1) / 2, along ? len : 0.3, 0.9, along ? 0.3 : len, TX.sidingC, { tile: 1 });
}
function mailbox(x, z) {
  deco(boxGeo(0.2, 1.1, 0.2), TX.wood, x, 0.55, z);
  block(x, 1.1, z, 0.9, 0.6, 0.6, TX.blue, { tile: 1 });
}
// tall invisible limit, so nobody leaves the map from a rooftop
function boundary(half, tex, h) {
  for (const [x, z, w, d] of [[0, -half - 0.5, half * 2 + 2, 1], [0, half + 0.5, half * 2 + 2, 1], [-half - 0.5, 0, 1, half * 2], [half + 0.5, 0, 1, half * 2]]) {
    const s = block(x, 0, z, w, 60, d, null); s.noCam = true;
    for (let i = -half; i < half; i += 25) {
      const g = boxGeo(w > d ? 25 : 1, h, w > d ? 1 : 25, 4);
      g.translate(w > d ? i + 12.5 : x, h / 2, w > d ? z : i + 12.5); addStatic(g, vmat(tex));
    }
  }
}

/* ---------- hub: the cul-de-sac ---------- */
const DOOR_STARS = [0, 3, 7, 12];
function buildHub() {
  World = newWorld();
  World.spawn.set(0, 0, 12);
  block(0, -2, 0, 72, 2, 72, TX.grass, { tile: 6 });
  deco(new THREE.CylinderGeometry(14, 14, 0.04, 28), TX.concrete, 0, 0.02, -2);
  deco(new THREE.CylinderGeometry(12.6, 12.6, 0.04, 28), TX.asphalt, 0, 0.04, -2);
  deco(boxGeo(9, 0.04, 26, 4), TX.asphalt, 0, 0.045, 22);
  for (let z = 12; z < 34; z += 4) deco(boxGeo(0.3, 0.02, 1.8, 0), TX.hazard, 0, 0.08, z);
  boundary(36, TX.fence, 5);
  const total = stars.filter(Boolean).length;
  const homes = [
    [-24, 2, '+x', TX.sidingA, TX.shingle, -1], [-13, -24, '+z', TX.sidingB, TX.shingleDark, -1],
    [13, -24, '+z', TX.sidingC, TX.shingle, 1], [24, 2, '-x', TX.sidingD, TX.shingleDark, 1]
  ];
  const names = ['TRAILER PARK', 'LEVEL 2', 'LEVEL 3', 'LEVEL 4'];
  World.doors = homes.map(([x, z, face, siding, roof, side], i) => {
    const h = house(x, z, face, siding, roof, side), [dx, dz] = h.door, open = total >= DOOR_STARS[i];
    const ry = Math.atan2(h.n[0], h.n[1]);
    const art = canvasTex(64, 96, g => {
      if (open) for (let r = 60; r > 0; r -= 6) { g.fillStyle = `hsl(${40 + r * 2},90%,${75 - r / 1.4}%)`; g.beginPath(); g.arc(32, 48, r, 0, 7); g.fill(); }
      else { g.fillStyle = '#4a2c18'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#2e1a0c'; g.fillRect(8, 8, 48, 34); g.fillRect(8, 52, 48, 36); }
      g.textAlign = 'center'; g.fillStyle = '#ffd428'; g.font = 'bold 34px Arial';
      g.fillText(open ? String(i + 1) : '★' + DOOR_STARS[i], 32, 60);
    }, false);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshBasicMaterial({ map: art }));
    door.position.set(dx + h.n[0] * 0.08, 1.62, dz + h.n[1] * 0.08); door.rotation.y = ry; World.group.add(door);
    const [sx, sz] = h.at(0, 0.3);
    sign(sx, 4.1, sz, [names[i], i === 0 ? stars.filter(Boolean).length + ' / 5 STARS' : open ? 'coming soon' : 'need ' + DOOR_STARS[i] + ' stars'], 3.2, ry);
    const [mx, mz] = h.at(-2.6, 6); mailbox(mx, mz);
    return { x: dx + h.n[0] * 0.5, z: dz + h.n[1] * 0.5, n: h.n, need: DOOR_STARS[i], level: i + 1 };
  });
  fenceRun(-32, 14, -20, 14); fenceRun(20, 14, 32, 14); fenceRun(-4, -30, 4, -30);
  powerPole(-16, -9, 9.6); powerPole(16, -9, 9.6); powerPole(16, 16, 9.6); powerPole(-16, 16, 9.6);
  addWire(-16, -9, 16, -9, 9.6); addWire(16, -9, 16, 16, 9.6); addWire(-16, -9, -16, 16, 9.6);
  tree(-27, 24, 8); tree(27, 25, 9); tree(0, -24, 10);
  addPole(8, 22, 0, 7, TX.tin, 0.12);
  car(-10, 24, TX.car[1], false, 0); car(21, -10, TX.car[3], false, 0);
  addCan(-7, 4); addCan(8, -6); addCan(-20, 18);
  sign(0, 3.4, -35.3, ['REGGIE\'S STREET', 'stars open doors'], 6);
  flushStatics();
}

/* ---------- level 1: Trailer Park & Scrapyard ---------- */
function buildLevel() {
  World = newWorld();
  World.terrain = hillHeight;
  World.spawn.set(0, 0, 90);
  buildTerrain();
  pitWalls(PITS[0], TX.sludge); pitWalls(PITS[1], TX.creek);
  TX.sludge.repeat.set(5, 4); TX.creek.repeat.set(16, 2);
  World.movers.push({ update: t => { TX.sludge.offset.set(t * 0.03, Math.sin(t * 0.4) * 0.1); TX.creek.offset.x = t * 0.08; } });
  for (let x = 15; x < 40; x += 4) { deco(boxGeo(2, 0.03, 0.6), TX.hazard, x + 0.5, 0.02, -15.6); deco(boxGeo(2, 0.03, 0.6), TX.hazard, x + 0.5, 0.02, -36.4); }

  boundary(100, TX.tin, 7);
  for (let i = 0; i < 80; i++) { // junk skyline beyond the fence
    const side = i % 4, t = -96 + srand() * 192, far = 105 + srand() * 8, h = 8 + srand() * 12;
    const x = side < 2 ? t : (side === 2 ? -far : far), z = side < 2 ? (side ? far : -far) : t;
    deco(boxGeo(6 + srand() * 8, h, 6 + srand() * 5, 6), [TX.scrap, TX.scrap, TX.rust, TX.red, TX.blue][i % 5], x, h / 2 - 1, z, srand());
  }

  /* --- central tower, with a wide rimmed roof for the Bruiser --- */
  block(0, 0, 0, 24, 14, 24, TX.scrap, { tile: 6 });
  deco(boxGeo(24.4, 0.5, 24.4, 2), TX.hazard, 0, 13.68, 0);
  block(0, 14, -11.7, 24, 0.7, 0.6, TX.rust); block(0, 14, 11.7, 24, 0.7, 0.6, TX.rust);
  block(-11.7, 14, 0, 0.6, 0.7, 22.8, TX.rust); block(11.7, 14, 0, 0.6, 0.7, 22.8, TX.rust);
  [[-9, 15, 1.7], [-3, 14.3, 3.5], [3.5, 14.3, 5.3], [9.8, 14.3, 7.1], [14.3, 10.2, 8.9], [14.3, 4, 10.7], [14.3, -2.2, 12.4]].forEach(([x, z, top], i) => {
    block(x, top - 0.6, z, 3.2, 0.6, 3.2, i % 2 ? TX.tin : TX.wood);
    if (top > 2) deco(boxGeo(0.35, top - 0.6, 0.35), TX.rust, x, (top - 0.6) / 2, z);
  });

  /* --- scrap mountain + crane (The Climb) --- */
  block(-30, 0, -28, 20, 3, 20, TX.scrap, { tile: 5 });
  ramp(-25.5, 0, -14, 5, 3, 8, '-z', TX.wood);
  block(-31, 3, -30, 14, 3, 14, TX.scrap, { tile: 5 });
  crate(-22.7, -28, 1.5, 3);
  block(-33, 6, -32, 8, 3, 8, TX.scrap, { tile: 5 });
  crate(-27.8, -31, 1.5, 6);
  block(-33, 10.2, -25.5, 3, 0.6, 3, TX.tin); deco(boxGeo(0.3, 4.2, 0.3), TX.rust, -33, 8.1, -24.5);
  block(-27.5, 12, -23.5, 3, 0.6, 3, TX.wood); deco(boxGeo(0.3, 9, 0.3), TX.rust, -27.5, 7.5, -23);
  const magnet = { x0: -24, x1: -20, z0: -25.5, z1: -21.5, y0: 13.2, y1: 13.8 };
  World.solids.push(magnet);
  const magM = new THREE.Group();
  const disc = new THREE.Mesh(boxGeo(4, 0.6, 4), vmat(TX.hazard)); disc.castShadow = disc.receiveShadow = true;
  const cable = new THREE.Mesh(boxGeo(0.14, 9, 0.14), vmat(TX.tire)); cable.position.y = 4.8; magM.add(disc, cable); World.group.add(magM);
  magnet.update = t => {
    const cx = -18.2 + Math.sin(t * 0.85) * 4.7, dx = cx - (magnet.x0 + 2);
    magnet.x0 += dx; magnet.x1 += dx; magnet.dx = dx; magM.position.set(cx, 13.5, -23.5);
  };
  World.movers.push(magnet);
  block(-7.5, 0, -24, 1.4, 14, 1.4, TX.yellow); block(-7.5, 14, -23.5, 6, 0.5, 6, TX.yellow);
  deco(boxGeo(30, 0.7, 0.7), TX.yellow, -19, 23, -23.5); deco(boxGeo(0.8, 8.6, 0.8), TX.yellow, -6, 18.8, -23.5);
  deco(boxGeo(2.4, 2, 2.4), TX.glass, -4, 22, -23.5); deco(boxGeo(3, 2.2, 2), TX.concrete, -2, 23, -23.5);
  addStar(0, -8.4, 16.2, -23.5);

  /* --- house trailer and porch --- */
  const trailer = (x, z) => {
    block(x, 0, z, 14, 4.5, 8, TX.trailer, { tile: 6 });
    deco(boxGeo(14.6, 0.3, 8.6), TX.tin, x, 4.55, z);
    block(x, 0, z + 7, 14, 1.2, 6, TX.wood);
    block(x, 0, z + 10.4, 6, 0.8, 0.8, TX.wood); block(x, 0, z + 11.2, 6, 0.4, 0.8, TX.wood);
    for (const dx of [-6.7, -3, 3, 6.7]) deco(boxGeo(0.25, 2.6, 0.25), TX.wood, x + dx, 2.5, z + 9.8);
    deco(boxGeo(14.2, 0.2, 0.3), TX.wood, x, 3.8, z + 9.8);
    block(x + 4, 1.2, z + 8, 1.4, 1.3, 1.4, TX.crate, { tile: 1.4 });
  };
  trailer(33, 12);
  crate(24.6, 12, 2.4); barrel(24.6, 9.5);
  ramp(20, 0, 3, 4, 3, 8, '-z', TX.wood);
  block(20, 2.4, -4, 6, 0.6, 6, TX.wood); deco(boxGeo(0.4, 2.4, 0.4), TX.rust, 18, 1.2, -6); deco(boxGeo(0.4, 2.4, 0.4), TX.rust, 22, 1.2, -6);
  block(28, 4.4, -5, 4, 0.5, 4, TX.tin); deco(boxGeo(0.4, 4.4, 0.4), TX.rust, 28, 2.2, -5);
  block(36, 6, -6, 4, 0.5, 4, TX.tin); deco(boxGeo(0.4, 6, 0.4), TX.rust, 36, 3, -6);

  /* --- south-east: the trailer park --- */
  trailer(66, 46); trailer(84, 66); trailer(58, 76);
  car(76, 50, TX.car[2], false); car(46, 66, TX.car[0]); fenceRun(52, 60, 74, 60); tree(92, 44, 9); tree(46, 90, 8);
  powerPole(50, 50, 9); powerPole(94, 54, 9); addWire(50, 50, 94, 54, 9);

  /* --- shipping container alley (wall kicks) --- */
  block(-30, 0, 10, 12, 3.2, 4, TX.red, { tile: 3.2 }); block(-30, 0, 18, 12, 3.2, 4, TX.blue, { tile: 3.2 });
  block(-33, 3.2, 10, 6, 3.2, 4, TX.green, { tile: 3.2 }); block(-33, 3.2, 18, 6, 3.2, 4, TX.yellow, { tile: 3.2 });
  block(-33, 6.4, 10, 6, 3.2, 4, TX.blue, { tile: 3.2 }); block(-33, 6.4, 18, 6, 3.2, 4, TX.red, { tile: 3.2 });
  car(-20.5, 10, TX.car[0], false); crate(-22.8, 18, 1.6);
  block(-44, 0, 26, 6, 6, 3, TX.concrete, { tile: 3 }); block(-44, 0, 31.5, 6, 9, 3, TX.concrete, { tile: 3 });

  /* --- north-east: the container yard, a staircase of stacks --- */
  const can40 = [TX.red, TX.blue, TX.green, TX.yellow];
  [[60, -40, 1], [66, -52, 2], [78, -52, 3], [88, -62, 4], [76, -72, 5], [62, -72, 2], [88, -40, 1], [60, -88, 3]].forEach(([x, z, n], i) => {
    for (let k = 0; k < n; k++) block(x, k * 3, z, 10, 3, 4, can40[(i + k) % 4], { tile: 3 });
    if (n > 1) crate(x - 6.2, z, 2.2, 0);
  });
  addPole(70, -62, 0, 14, TX.yellow, 0.22); addPole(84, -80, 0, 12, TX.rust, 0.22);

  /* --- north: creek crossings and dump ridge --- */
  block(-28, -0.5, -64, 3, 0.5, 9, TX.wood); block(30, -0.5, -64, 3, 0.5, 9, TX.wood);
  for (const [x, z] of [[-6, -62], [0, -66], [6, -62]]) { block(x, -0.2, z, 2.6, 0.6, 2.6, TX.concrete); deco(boxGeo(0.8, 6, 0.8), TX.rust, x, -3.2, z); }
  for (const [x, z] of [[-30, -82], [14, -92], [40, -80], [-8, -84]]) { const y = terrainAt(x, z) - 0.5; block(x, y, z, 3, 2.5, 3, TX.crate, { tile: 3 }); }
  addPole(-24, -84, 4.6, 14, TX.rust, 0.22); tree(46, -92, 9);

  /* --- north-west: junk hills --- */
  for (const [x, z, s] of [[-64, -74, 3], [-82, -60, 2.4], [-52, -70, 2], [-70, -90, 2.6], [-90, -30, 2], [-58, -52, 1.8]]) block(x, terrainAt(x, z) - 0.6, z, s * 1.6, s, s * 1.3, TX.scrap, { tile: 3 });
  addPole(-76, -72, 8.6, 18, TX.rust, 0.25); tree(-58, -76, 9); tree(-90, -56, 8); tree(-66, -40, 8);

  /* --- west: car graveyard --- */
  let k = 0;
  for (const [x, z, a] of [[-62, 8, 1], [-70, 16, 0], [-80, 6, 1], [-68, -6, 0], [-82, -22, 1], [-90, 6, 0], [-60, -30, 1], [-76, 28, 0], [-90, 36, 1], [-58, 24, 0]]) car(x, z, TX.car[k++ % 4], !!a, terrainAt(x, z) - 0.25);
  car(-70, 16, TX.car[1], true, terrainAt(-70, 16) + 1.8);

  /* --- south-west: the back lot --- */
  powerPole(-92, 56, 10); powerPole(-60, 56, 10); powerPole(-60, 90, 10);
  addWire(-92, 56, -60, 56, 10); addWire(-60, 56, -60, 90, 10);
  tree(-78, 74, 9); tree(-90, 88, 8); tree(-48, 72, 10);
  block(-76, 0, 44, 8, 3, 8, TX.tin, { tile: 4 }); block(-76, 3, 44, 5, 2.5, 5, TX.rust);
  dumpster(-50, 88); dumpster(-86, 66);

  /* --- south: entrance --- */
  sign(0, 5, 78, ['TRAILER PARK', '& SCRAPYARD'], 7); deco(boxGeo(0.5, 6.6, 0.5), TX.wood, -3.8, 3.3, 77.9); deco(boxGeo(0.5, 6.6, 0.5), TX.wood, 3.8, 3.3, 77.9);
  fenceRun(-30, 62, -6, 62); fenceRun(6, 62, 30, 62); crate(14, 70, 2); crate(16.4, 70, 2); crate(15.2, 70, 2, 2); tree(-20, 80, 8); tree(24, 84, 9);

  /* --- junk cars and clutter in the middle --- */
  car(-12, 24, TX.car[2]); car(-12, 24, TX.car[3], true, 2.05); car(-6, 30, TX.car[1], false);
  car(14, 34, TX.car[0]); car(20, 37, TX.car[2], false); car(-38, -2, TX.car[3]); car(44, 34, TX.car[1], false);
  dumpster(16, 26); dumpster(-14, -44); dumpster(-40, 40);
  tireStack(8, 20, 2); tireStack(10, 19, 4); tireStack(-18, 36, 3);
  barrel(-16, 14); barrel(45, 2); barrel(10, -42);
  crate(-24, 32, 2); crate(-26.4, 32, 2); crate(-25.2, 32, 2, 2); crate(-22, 34, 1.4);

  /* --- sinkhole stepping stones --- */
  for (const [x, c] of [[18, TX.tin], [27, TX.car[0]], [36, TX.tin]]) { block(x, -0.3, -26, 3.4, 0.8, 3.4, c); deco(boxGeo(1, 6, 1), TX.rust, x, -3.3, -26); }

  /* --- 40 loose bottlecaps, in short trails that lead somewhere --- */
  capLine(0, 74, 0, 52, 6);                                   // into the yard
  capLine(-10, 15, -10, 15, 1); capLine(-25.5, -11, -25.5, -17, 3); // up the mountain ramp
  capLine(-22, -23.5, -14, -23.5, 3, 15.4);                   // across the magnet
  capLine(14.5, -26, 39.5, -26, 5, 1.3, 1.3, 1.8);            // over the sinkhole
  capLine(-6, -62, 6, -62, 3, 1.3, 1.3, 0.8);                 // creek stones
  capLine(-64, -52, -74, -68, 5);                             // up the junk hill
  capLine(-52, 56, -68, 56, 4, 10.8);                         // on the power line
  capLine(60, -40, 78, -52, 3, 3.8, 9.8);                     // up the containers
  capLine(52, 68, 64, 68, 4);                                 // trailer park path
  capLine(-64, 10, -78, 20, 3);                               // car graveyard

  /* --- 18 trash cans, 5 caps each --- */
  for (const [x, z, y] of [[6, 56], [-12, 44], [12, 20], [-36, 4], [42, 22], [0, 0, 14], [-31, -21, 3], [46, -30], [-14, -54], [18, -76], [-70, -66], [-86, 0], [-66, 34], [-70, 70], [-40, 90], [70, 62], [90, 84], [74, -60]]) addCan(x, z, y);

  /* --- eight pizza slices --- */
  addSlice(-34, 10.6, 10);                      // top of the container chimney
  addSlice(-44, 10.2, 31.5);                    // wall-kick pillars
  addSlice(36, 7.6, -6);                        // high lookout
  addSlice(27, 1.6, -26);                       // sinkhole middle stone
  addSlice(-76, 19, -72);                       // handstand flip on the hill pole
  addSlice(76, 16.2, -72);                      // tallest container stack
  addSlice(-60, 11.2, 74);                      // out on the power line
  addSlice(-76, 6.8, 44);                       // on top of the back-lot tank

  /* --- enemies --- */
  const E = World.enemies, gy = (x, z) => Math.max(0, terrainAt(x, z));
  E.push(new Plinker(30, 1.2, 19.5, 28, 38), new Plinker(-27, 3.2, 18, -29, -25), new Plinker(63, 1.2, 53.5, 61, 71), new Plinker(55, 1.2, 83.5, 53, 63), new Plinker(78, 0, -30, 74, 82));
  for (const [t, x, z] of [['cat', 16, 30], ['rat', 12, 46], ['rat', -9, -46], ['rat', -18, -46], ['cat', -38, 36], ['rat', -41, 34], ['cat', -20, 4], ['rat', -66, 14], ['cat', -68, -58], ['rat', -74, 68], ['cat', 74, 74]])
    E.push(new Critter(t, x, z, gy(x, z)));
  E.push(new Bruiser(0, 14, -4));
  E.push(new Thief());
  flushStatics();
}
