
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
  if (World.holes.some(p => p.r ? Math.hypot(x - p.x, z - p.z) < p.r : inRect(x, z, p))) return -Infinity;
  return World.terrain(x, z);
}
function slopeAt(x, z) {
  if (World.slope) return World.slope(x, z);
  const t = World.terrain; if (!t) return { x: 0, z: 0, m: 0 };
  const gx = (t(x + 0.4, z) - t(x - 0.4, z)) / 0.8, gz = (t(x, z + 0.4) - t(x, z - 0.4)) / 0.8;
  return { x: gx, z: gz, m: Math.hypot(gx, gz) };
}
// Ground mesh in 50 x 50 chunks, so anything off screen is skipped.
function buildTerrain(height = hillHeight, half = 100, holes = PITS, pick = null) {
  const chunks = new Map(), S = 2, grass = vmat(TX.grass), dirt = vmat(TX.dirt), slag = vmat(TX.scrap);
  const patch = (x, z) => Math.sin(x * 0.083 + Math.sin(z * 0.061) * 1.7) * Math.sin(z * 0.097 + Math.sin(x * 0.047) * 2.1);
  const isDirt = (x, z) => { // the edge of a dirt track wanders a little, and the grass beside it is trodden brown
    const cx = x + Math.sin(z * 0.55 + Math.sin(x * 0.3)) * 1.1, cz = z + Math.sin(x * 0.5 + Math.sin(z * 0.37) * 1.3) * 1.1;
    return height(x, z) > 3.2 || (cx < -52 && cz < 34 && cz > -34) || (cx > 40 && cx < 52 && Math.abs(cz) < 50) || (cx > 14 && cx < 40 && cz < -36 && cz > -50) || (Math.abs(cx) < 4 && cz > 44) || (cz > 52 && cx > 52 && Math.abs(cz - 68) < 5);
  };
  const edge = (x, z) => { if (pick) return 0; let n = 0; for (const a of [-2.5, 0, 2.5]) for (const b of [-2.5, 0, 2.5]) n += isDirt(x + a, z + b); return 1 - Math.abs(n / 4.5 - 1); };
  const push = (mat, x0, z0, half) => { // half: only the near or the far triangle of the square
    const key = mat.uuid + Math.floor((x0 + 100) / 50) + ',' + Math.floor((z0 + 100) / 50);
    if (!chunks.has(key)) chunks.set(key, { mat, pos: [], uv: [], col: [], nor: [] });
    const c = chunks.get(key);
    for (const [x, z] of [[x0, z0], [x0, z0 + S], [x0 + S, z0 + S], [x0, z0], [x0 + S, z0 + S], [x0 + S, z0]].slice(half === 2 ? 3 : 0, half === 1 ? 3 : 6)) {
      const h = height(x, z), g = slopeAt(x, z), l = Math.hypot(g.x, 1, g.z), v = clamp(0.88 + h * 0.025, 0.8, 1.1) * (1 + 0.13 * patch(x, z)), w = 0.06 * patch(z + 40, x - 90), e = edge(x, z), on = mat === grass;      // broad light and dark patches, some warm, some cool
      c.pos.push(x, h, z); c.uv.push(x / 6, -z / 6); c.col.push(v * (1 + w) * (on ? 1 + e * 0.75 : 1 - e * 0.1), v * (on ? 1 - e * 0.12 : 1 + e * 0.04), v * (1 - w) * (on ? 1 + e * 0.1 : 1 - e * 0.15)); c.nor.push(-g.x / l, 1 / l, -g.z / l);
    }
  };
  for (let x = -half; x < half; x += S) for (let z = -half; z < half; z += S) {
    const cx = x + 1, cz = z + 1;
    if (holes.some(p => inRect(cx, cz, p))) continue;
    const h = height(cx, cz);
    if (pick) { push(pick(cx, cz, h), x, z); continue; }
    const isSlag = Math.hypot(cx + 92, cz + 92) < 13;
    if (isSlag) { push(slag, x, z); continue; } const a = isDirt(x + 0.67, z + 1.33), b = isDirt(x + 1.33, z + 0.67); if (a === b) push(a ? dirt : grass, x, z); else { push(a ? dirt : grass, x, z, 1); push(b ? dirt : grass, x, z, 2); }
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
  pool: canvasTex(32, 32, g => { speckle(g, 32, 32, '#2a8cc8', ['#3aa0dc', '#2078b0'], 80, 4); g.strokeStyle = 'rgba(220,250,255,.5)'; for (let y = 4; y < 32; y += 9) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(8, y - 3, 16, y); g.quadraticCurveTo(24, y + 3, 32, y); g.stroke(); } }),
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
  addPole(x, z, y, y + h, TX.bark, 0.36).tree = true;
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

function fenceRun(x0, z0, x1, z1) { // low picket fence, easy to hop
  const len = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  block((x0 + x1) / 2, Math.max(0, terrainAt((x0 + x1) / 2, (z0 + z1) / 2)), (z0 + z1) / 2, along ? len : 0.3, 0.9, along ? 0.3 : len, TX.sidingC, { tile: 1 });
}
// tall invisible limit, so nobody leaves the map from a rooftop
function boundary(half, tex, h) {
  for (const [x, z, w, d] of [[0, -half - 0.5, half * 2 + 2, 1], [0, half + 0.5, half * 2 + 2, 1], [-half - 0.5, 0, 1, half * 2], [half + 0.5, 0, 1, half * 2]]) {
    const s = block(x, 0, z, w, 60, d, null); s.noCam = true;
    for (let i = -half; h > 0 && i < half; i += 25) {
      const g = boxGeo(w > d ? 25 : 1, h, w > d ? 1 : 25, 4);
      g.translate(w > d ? i + 12.5 : x, h / 2, w > d ? z : i + 12.5); addStatic(g, vmat(tex));
    }
  }
}

// a road ribbon that follows the ground
function road(points, width, tex) {
  const pos = [], uv = [], col = [];
  let run = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1], len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 1.5);
    const nx = -(bz - az) / len * width / 2, nz = (bx - ax) / len * width / 2;
    for (let k = 0; k < n; k++) {
      const p = [k / n, (k + 1) / n].map(t => [lerp(ax, bx, t), lerp(az, bz, t)]);
      for (let c = 0; c < 2; c++) {
        const quad = [[0, c], [1, c], [1, c + 1], [0, c], [1, c + 1], [0, c + 1]];
        for (const [e, s] of quad) {
          const x = p[e][0] + nx * (1 - s), z = p[e][1] + nz * (1 - s);
          pos.push(x, World.terrain(x, z) + 0.09, z); uv.push(s * width / 9, (run + (e ? len / n : 0)) / 9); col.push(1, 1, 1);
        }
      }
      run += len / n;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) for (let i = 0; i < pos.length / 3; i++) g.attributes.normal.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }));
  World.group.add(m);
}

/* ====================== HUB: THE CUL-DE-SAC ==========================
   Real-house scale: 1 foot is about 1.2 units, and Reggie is 1.5 units tall.
   Front doors are 8 tall, eaves 24, roof peaks 38 to 40.
   ===================================================================== */
Object.assign(TX, {
  plain: canvasTex(8, 8, g => speckle(g, 8, 8, '#ffffff', ['#f4f4f4', '#ececec'], 14, 1)),
  lawn: canvasTex(64, 64, g => { speckle(g, 64, 64, '#58b03a', ['#4ca232', '#66bf44', '#5cb83e', '#74ca50'], 420, 3); g.fillStyle = 'rgba(255,255,200,.07)'; g.fillRect(0, 0, 32, 64); }),
  patchy: canvasTex(64, 64, g => speckle(g, 64, 64, '#7a9c3c', ['#698a30', '#8cac48', '#a89a50', '#97803f', '#6f9238'], 460, 5)),
  forest: canvasTex(64, 64, g => speckle(g, 64, 64, '#3d7f30', ['#336e28', '#4a9038', '#5a7a34', '#2f6626'], 420, 4)),
  sand: canvasTex(32, 32, g => speckle(g, 32, 32, '#d8c48c', ['#c8b27a', '#e6d49e', '#cdbb88'], 160, 2)),
  road: canvasTex(64, 64, g => { speckle(g, 64, 64, '#6a6a70', ['#606066', '#747479', '#7d7d82'], 620, 2); g.strokeStyle = '#505056'; g.lineWidth = 1; g.beginPath(); g.moveTo(8, 0); g.lineTo(14, 20); g.lineTo(9, 34); g.lineTo(20, 48); g.stroke(); }),
  walk: canvasTex(32, 32, g => { speckle(g, 32, 32, '#d2cec2', ['#c4c0b4', '#dedace'], 130); g.fillStyle = '#a29e92'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); }),
  brick: canvasTex(32, 32, g => { speckle(g, 32, 32, '#a5523e', ['#94473a', '#b56049', '#8a4030'], 80, 3); g.fillStyle = '#d3c3b0'; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 1); for (let x = (y % 16) / 2; x < 32; x += 16) g.fillRect(x, y, 1, 8); } }),
  tile: canvasTex(32, 32, g => { speckle(g, 32, 32, '#8fe0f0', ['#7fd2e6', '#a4ebf6'], 50); g.fillStyle = '#e8fbff'; for (let i = 0; i < 32; i += 8) { g.fillRect(0, i, 32, 1); g.fillRect(i, 0, 1, 32); } }),
  water: canvasTex(64, 64, g => { speckle(g, 64, 64, '#2f86c4', ['#3a94d2', '#2878b4', '#4aa4dc'], 160, 6); g.strokeStyle = 'rgba(235,250,255,.55)'; g.lineWidth = 1.5; for (let i = 0; i < 16; i++) { const x = srand() * 64, y = srand() * 64; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 3, x + 11, y); g.stroke(); } }),
  window: canvasTex(64, 64, g => {
    const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#8fc6ea'); r.addColorStop(0.6, '#4d7fa6'); r.addColorStop(1, '#2f5272'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(14, 64); g.lineTo(40, 0); g.lineTo(52, 0); g.lineTo(26, 64); g.fill();
    g.fillStyle = 'rgba(250,240,215,.85)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(17, 0); g.quadraticCurveTo(12, 34, 0, 50); g.fill(); g.beginPath(); g.moveTo(64, 0); g.lineTo(47, 0); g.quadraticCurveTo(52, 34, 64, 50); g.fill();
    g.fillStyle = '#f4f1e6'; g.fillRect(30, 0, 4, 64); g.fillRect(0, 30, 64, 4); g.strokeStyle = '#f4f1e6'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64);
  }, false),
  manhole: canvasTex(64, 64, g => { speckle(g, 64, 64, '#5c5f66', ['#4e5158', '#6c6f76'], 200, 2); g.strokeStyle = '#34363c'; g.lineWidth = 3; for (const r of [28, 20, 11]) { g.beginPath(); g.arc(32, 32, r, 0, 7); g.stroke(); } for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(32 + Math.cos(i * .785) * 12, 32 + Math.sin(i * .785) * 12); g.lineTo(32 + Math.cos(i * .785) * 28, 32 + Math.sin(i * .785) * 28); g.stroke(); } }, false),
  sidingW: clapboard('#f6f3e8', '#c9c4b4'), sidingBlue: clapboard('#7fb4dc', '#5688ae'), sidingTan: clapboard('#cdb487', '#94794f')
});
const panelDoor = col => canvasTex(32, 64, g => {
  g.fillStyle = col; g.fillRect(0, 0, 32, 64); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
  for (const [x, y, w, h] of [[5, 24, 9, 15], [18, 24, 9, 15], [5, 44, 9, 15], [18, 44, 9, 15]]) g.strokeRect(x, y, w, h);
  g.fillStyle = '#9fcbe4'; g.fillRect(6, 6, 20, 12); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(15, 6, 2, 12); g.fillStyle = '#ffd860'; g.fillRect(26, 40, 3, 4);
}, false);
Object.assign(TX, { doorRed: panelDoor('#c03a2c'), doorGreen: panelDoor('#5c7048'), doorNavy: panelDoor('#2c4470') });

/* ---------- small building helpers ---------- */
// colour a piece by its vertices, so everything painted shares one material
function paint(geo, hex, x, y, z, ry = 0, rz = 0) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, old = geo.attributes.color, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const s = old ? old.getX(i) : 1; a.set([c.r * s, c.g * s, c.b * s], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); deco(geo, TX.plain, x, y, z, ry, rz);
}
function quadGeo(p, hint, uvs, shade = 1) { // four corners, wound to face the hint
  const [a, b, c, d] = p.map(v => new V3(...v)), e = b.clone().sub(a), n = e.clone().cross((c.distanceTo(b) > 0.01 ? c : d).clone().sub(a)).normalize();
  let o = [0, 1, 2, 0, 2, 3]; if (n.dot(new V3(...hint)) < 0) { o = [0, 2, 1, 0, 3, 2]; n.negate(); }
  const g = new THREE.BufferGeometry(), P = [a, b, c, d];
  g.setAttribute('position', new THREE.Float32BufferAttribute(o.flatMap(i => P[i].toArray()), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(o.flatMap(() => n.toArray()), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(o.flatMap(i => uvs[i]), 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(18).fill(shade), 3));
  return g;
}
function slab(x0, x1, z0, z1, tex, y = 0.06, tile = 6) {
  addStatic(quadGeo([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], [[x0 / tile, z0 / tile], [x1 / tile, z0 / tile], [x1 / tile, z1 / tile], [x0 / tile, z1 / tile]]), vmat(tex));
}
function ringSlab(r0, r1, y, tex, gap, tile = 6) {
  const g = new THREE.RingGeometry(r0, r1, 56, 1, -Math.PI / 2 + gap, Math.PI * 2 - gap * 2); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
  deco(g, tex, 0, y, 0);
}
// Pitched roof. axis is the way the ridge runs; L and S are half sizes along and across it.
function pitchedRoof(cx, cz, y, L, S, rise, axis, tex, wall, over = 1) {
  const W = (u, h, v) => axis === 'x' ? [cx + u, h, cz + v] : [cx + v, h, cz + u], T = 3, len = Math.hypot(S, rise);
  for (const s of [-1, 1]) {
    const hint = axis === 'x' ? [0, 1, s] : [s, 1, 0], uv = [[0, 0], [2 * L / T, 0], [2 * L / T, len / T], [0, len / T]];
    addStatic(quadGeo([W(-L, y, s * S), W(L, y, s * S), W(L, y + rise, 0), W(-L, y + rise, 0)], hint, uv, s > 0 ? 1 : 0.88), vmat(tex));
    addStatic(quadGeo([W(-L, y - 0.05, s * S), W(L, y - 0.05, s * S), W(L, y + rise - 0.05, 0), W(-L, y + rise - 0.05, 0)], hint.map(v => -v), uv, 0.55), vmat(TX.plain));
    for (const e of [-1, 1]) {                                       // white rake boards and the gable wall
      const out = axis === 'x' ? [e, 0, 0] : [0, 0, e], q = L - over;
      addStatic(quadGeo([W(e * L, y - 0.1, s * S), W(e * L, y + rise - 0.1, 0), W(e * L, y + rise + 0.6, 0), W(e * L, y + 0.5, s * S)], out, [[0, 0], [1, 0], [1, 1], [0, 1]], 0.97), vmat(TX.plain));
      addStatic(quadGeo([W(e * L, y - 0.1, s * S), W(e * L, y + rise - 0.1, 0), W(e * L, y + rise + 0.6, 0), W(e * L, y + 0.5, s * S)], out.map(v => -v), [[0, 0], [1, 0], [1, 1], [0, 1]], 0.7), vmat(TX.plain));
      addStatic(quadGeo([W(e * q, y, s * (S - over)), W(e * q, y, 0), W(e * q, y + rise * (S - over) / S, 0), W(e * q, y, s * (S - over))], out, [[(S - over) / 4, 0], [0, 0], [0, rise / 4], [(S - over) / 4, 0]], 0.94), vmat(wall));
    }
    const lo = s < 0 ? -S : 0, hi = s < 0 ? 0 : S, dir = (s < 0 ? '+' : '-') + (axis === 'x' ? 'z' : 'x');
    World.solids.push(axis === 'x' ? { x0: cx - L, x1: cx + L, z0: cz + lo, z1: cz + hi, y0: y, y1: y + rise, ramp: dir } : { x0: cx + lo, x1: cx + hi, z0: cz - L, z1: cz + L, y0: y, y1: y + rise, ramp: dir });
  }
  deco(boxGeo(axis === 'x' ? L * 2 : 0.7, 0.35, axis === 'x' ? 0.7 : L * 2, 3), tex, cx, y + rise + 0.1, cz);
}
// One side of a building. a runs along the wall, o sticks out from it.
function side(cx, cz, nx, nz, half) {
  const tx = -nz, tz = nx, at = (a, o) => [cx + nx * (half + o) + tx * a, cz + nz * (half + o) + tz * a];
  const dims = (w, d) => nx ? [d, w] : [w, d];
  return {
    n: [nx, nz], at,
    solid(a, y, o, w, h, d, tex, opts) { const [x, z] = at(a, o + d / 2), [bw, bd] = dims(w, d); return block(x, y, z, bw, h, bd, tex, opts); },
    trim(a, y, o, w, h, d, tex, tile = 0) { const [x, z] = at(a, o + d / 2), [bw, bd] = dims(w, d); deco(boxGeo(bw, h, bd, tile), tex, x, y + h / 2, z); },
    dab(a, y, o, w, h, d, hex) { const [x, z] = at(a, o + d / 2), [bw, bd] = dims(w, d); paint(boxGeo(bw, h, bd, 0, 0.8), hex, x, y + h / 2, z); },
    win(a, y, w, h, shutter) {
      this.dab(a, y - 0.45, 0, w + 0.9, h + 0.9, 0.22, 0xfaf7ee); this.trim(a, y, 0.05, w, h, 0.28, TX.window);
      this.dab(a, y - 0.75, 0, w + 1.6, 0.35, 0.8, 0xfaf7ee); this.dab(a, y + h + 0.45, 0, w + 1.3, 0.35, 0.45, 0xfaf7ee);
      if (shutter) for (const s of [-1, 1]) { this.dab(a + s * (w / 2 + 1.35), y - 0.3, 0, 1.5, h + 0.6, 0.25, shutter); for (let k = 0.5; k < h; k += 0.8) this.dab(a + s * (w / 2 + 1.35), y + k - 0.2, 0.25, 1.2, 0.15, 0.06, new THREE.Color(shutter).multiplyScalar(0.7).getHex()); }
    },
    door(a, y, tex) {
      this.dab(a, y, 0, 5.2, 8.7, 0.3, 0xfaf7ee); this.trim(a, y, 0.1, 3.9, 8, 0.32, tex); this.dab(a, y + 8.7, 0, 6, 0.4, 0.6, 0xfaf7ee);
      this.dab(a + 3.5, y + 5.6, 0, 0.6, 1, 0.6, 0x2a2a30); this.dab(a + 3.5, y + 5.8, 0.1, 0.42, 0.6, 0.6, 0xffe9a0);
    }
  };
}
function bigHouse(o) {
  const { cx, cz, n, W, D, siding, roof, rise, ridge, shutter, wall = 24 } = o, alongZ = !!n[0], w = alongZ ? D : W, d = alongZ ? W : D;
  block(cx, 0, cz, w, wall, d, siding, { tile: 5 });
  deco(boxGeo(w + 0.5, 1.5, d + 0.5, 3), TX.brick, cx, 0.75, cz);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) paint(boxGeo(0.9, wall, 0.9, 0, 0.85), 0xfaf7ee, cx + sx * (w / 2 - 0.25), wall / 2, cz + sz * (d / 2 - 0.25));
  paint(boxGeo(w + 0.3, 0.6, d + 0.3, 0, 0.9), 0xfaf7ee, cx, 12.4, cz);
  World.solids.push({ x0: cx - w / 2 - 1, x1: cx + w / 2 + 1, z0: cz - d / 2 - 1, z1: cz + d / 2 + 1, y0: wall, y1: wall + 0.5 });
  paint(boxGeo(w + 2, 0.5, d + 2, 0, 0.8), 0xfaf7ee, cx, wall + 0.25, cz);
  // ridge 'side': gables left and right. ridge 'front': the big gable faces the street.
  const axis = (ridge === 'front') === alongZ ? 'x' : 'z', L = (axis === 'x' ? w : d) / 2 + 1, S = (axis === 'x' ? d : w) / 2 + 1;
  pitchedRoof(cx, cz, wall + 0.5, L, S, rise, axis, roof, siding);
  const F = side(cx, cz, n[0], n[1], D / 2), B = side(cx, cz, -n[0], -n[1], D / 2), R = side(cx, cz, -n[1], n[0], W / 2), Lf = side(cx, cz, n[1], -n[0], W / 2);
  for (const f of [R, Lf]) for (const a of [-9, 9]) { f.win(a, 4, 5, 5.6, shutter); f.win(a, 15.6, 5, 5.6, shutter); }
  for (const a of [-20, -7, 7, 20]) B.win(a, 15.6, 5, 5.6, shutter);
  for (const a of [-20, 20]) B.win(a, 4, 5, 5.6, shutter);
  return { F, B, R, L: Lf, wall };
}
function downspout(F, a, y0, y1) {
  const [x, z] = F.at(a, 1.3), p = addPole(x, z, y0, y1, TX.tin, 0.22, false), [ex, ez] = F.at(a, 1);
  p.n = { x: F.n[0], z: F.n[1] }; p.roof = { y1 }; p.ex = ex; p.ez = ez;
  for (let y = y0 + 3; y < y1 - 1; y += 5) F.dab(a, y, 0, 0.8, 0.3, 1.3, 0x8a9296);
}
function chimney(x, z, y0, y1) {
  block(x, y0, z, 4, y1 - y0, 4, TX.brick, { tile: 3 }); block(x, y1, z, 4.8, 0.7, 4.8, TX.walk, { tile: 3 });
  for (const s of [-0.9, 0.9]) paint(new THREE.CylinderGeometry(0.5, 0.6, 1.2, 8), 0xb8674a, x + s, y1 + 1.3, z);
}

/* ---------- plants ---------- */
function leafBall(r, x, y, z, tex = TX.leaves, detail = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = 0.72 + 0.42 * (p.getY(i) / r * 0.5 + 0.5); c.set([v, v, v * 0.92], i * 3); g.attributes.uv.setXY(i, g.attributes.uv.getX(i) * r * 1.2, g.attributes.uv.getY(i) * r * 0.7); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.scale(1, 0.82, 1); deco(g, tex, x, y, z, srand() * 6);
}
function pine(x, z, h) {
  if (inGlade(x, z)) { for (let i = 0; i < 4; i++) srand(); return; }        // the cave needs elbow room, and the rest of the woods stay as they were
  const y = Math.max(0, terrainAt(x, z));
  addPole(x, z, y, y + h, TX.bark, 0.6).tree = true;
  for (const [r, ht, at] of [[0.24, 0.32, 0.36], [0.2, 0.28, 0.54], [0.15, 0.25, 0.71], [0.1, 0.2, 0.85]]) deco(new THREE.ConeGeometry(r * h, ht * h, 8, 1, true), TX.leaves, x, y + h * at, z, srand() * 6);
}
// Big yard tree: climb the trunk to the fork, then walk out along the limb.
function oak(x, z, nx, nz, limb = 11) {
  const y = Math.max(0, terrainAt(x, z)), top = y + 15, p = addPole(x, z, y, top, TX.bark, 1.15, false);
  p.n = { x: nx, z: nz }; p.roof = { y1: top }; p.ex = x + nx * 1.5; p.ez = z + nz * 1.5;
  block(x, top - 0.8, z, 3, 0.8, 3, TX.bark);
  const lx = -nx, lz = -nz;
  block(x + lx * (1.5 + limb / 2), top - 0.8, z + lz * (1.5 + limb / 2), lx ? limb : 1.5, 0.8, lz ? limb : 1.5, TX.bark);
  for (const [a, s, l] of [[0.5, 0.5, 14], [2.4, 0.4, 13], [4.3, 0.55, 12]]) { const g = new THREE.CylinderGeometry(0.3, 0.75, l, 6); g.translate(0, l / 2, 0); g.rotateZ(s); deco(g, TX.bark, x, top - 0.4, z, a); }
  for (const [dx, dy, dz, r] of [[0, 15, 0, 8.5], [6.5, 10, 2, 6], [-6, 11, 3, 6.4], [1, 10, -7, 6.2], [0, 11, 7, 5.8]]) leafBall(r, x + dx, top + dy, z + dz);
  for (let i = 1; i <= 3; i++) addCap(x + lx * (2 + i * 3), z + lz * (2 + i * 3), top + 0.7);
}
function hedge(x, z, w, d, h = 3.4) { const y = Math.max(0, terrainAt(x, z)); block(x, y, z, w, h, d, TX.leaves, { tile: 3 }); }
function flowers(x0, x1, z0, z1, n) {
  slab(x0, x1, z0, z1, TX.dirt, 0.12, 4);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0 + 0.4, x1 - 0.4, srand()), z = lerp(z0 + 0.4, z1 - 0.4, srand()), h = 1 + srand() * 0.7;
    paint(new THREE.CylinderGeometry(0.05, 0.05, h, 3), 0x3c8a34, x, h / 2, z);
    paint(new THREE.IcosahedronGeometry(0.36, 0), [0xff5a7a, 0xffd23c, 0xffffff, 0xb070f0, 0xff8a3c][(srand() * 5) | 0], x, h + 0.15, z); paint(new THREE.IcosahedronGeometry(0.17, 0), 0xffe060, x, h + 0.42, z);
  }
}
function picket(x0, z0, x1, z1) {
  const len = Math.hypot(x1 - x0, z1 - z0), alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  World.solids.push({ x0: Math.min(x0, x1) - 0.15, x1: Math.max(x0, x1) + 0.15, z0: Math.min(z0, z1) - 0.15, z1: Math.max(z0, z1) + 0.15, y0: 0, y1: 3.4, grind: true });
  for (const y of [1, 2.5]) paint(boxGeo(alongX ? len : 0.15, 0.3, alongX ? 0.15 : len, 0, 0.9), 0xfaf7ee, mx, y, mz);
  for (let i = 0; i <= Math.round(len / 1.1); i++) { const t = i / Math.round(len / 1.1); paint(boxGeo(alongX ? 0.6 : 0.2, 3.4, alongX ? 0.2 : 0.6, 0, 0.88), 0xffffff, lerp(x0, x1, t), 1.7, lerp(z0, z1, t)); }
}
function postbox(x, z, hex) {
  paint(boxGeo(0.45, 2.7, 0.45, 0), 0x8a5e34, x, 1.35, z); World.solids.push({ x0: x - 0.7, x1: x + 0.7, z0: z - 1.1, z1: z + 1.1, y0: 2.5, y1: 4 });
  paint(boxGeo(1.4, 1.2, 2.2, 0, 0.8), hex, x, 3.2, z); paint(new THREE.CylinderGeometry(0.7, 0.7, 2.2, 8, 1).rotateX(Math.PI / 2), hex, x, 3.7, z); paint(boxGeo(0.12, 0.9, 0.5, 0), 0xe03a2a, x + 0.8, 4, z + 0.4);
}
// a full size car: hood, then roof, are both grab-and-climb height
function bigCar(x, z, alongX, tex, k = 1) {      // k: size, 1 is the giant one in the street at home
  const s = (a, y, b, la, h, lb, t, ghost) => block(x + (alongX ? a : b) * k, y * k, z + (alongX ? b : a) * k, (alongX ? la : lb) * k, h * k, (alongX ? lb : la) * k, t, { tile: 5 * k, ghost });
  const solid = (a, b, y) => World.solids.push({ x0: x - (alongX ? a : b) * k, x1: x + (alongX ? a : b) * k, z0: z - (alongX ? b : a) * k, z1: z + (alongX ? b : a) * k, y0: 0, y1: y * k });
  groundShade(x, z, (alongX ? 20 : 9.5) * k, (alongX ? 9.5 : 20) * k);
  s(0, 1.1, 0, 18, 2.4, 7.4, tex, true); solid(9, 3.7, 3.5);
  s(1.2, 3.5, 0, 8.6, 1.9, 6.6, TX.glass, true); s(1.2, 5.4, 0, 9, 0.35, 6.9, tex, true);
  s(1.2, 3.5, 0, 9, 2.25, 6.9, null).grind = true;
  const at = (a, b) => alongX ? [x + a * k, z + b * k] : [x + b * k, z + a * k];
  for (const e of [-1, 1]) { s(e * 9.1, 1.1, 0, 0.5, 0.8, 7.6, TX.tin, true); for (const b of [-2.6, 2.6]) { const [px, pz] = at(e * 9.05, b); paint(boxGeo((alongX ? 0.2 : 1.3) * k, 0.8 * k, (alongX ? 1.3 : 0.2) * k, 0), e < 0 ? 0xfff6c8 : 0xd02a20, px, 2.7 * k, pz); } }
  for (const a of [-5.6, 5.6]) for (const b of [-3.4, 3.4]) { const [px, pz] = at(a, b); for (const [r, w, hex] of [[1.45, 1.1, 0x26242a], [0.75, 1.2, 0xc8ccd0]]) { const g = new THREE.CylinderGeometry(r * k, r * k, w * k, 12); g.rotateX(Math.PI / 2); paint(g, hex, px, 1.45 * k, pz, alongX ? 0 : Math.PI / 2); } }
}
function utilityPole(x, z, h, nx = 1, nz = 0) {
  const y = Math.max(0, terrainAt(x, z));
  addPole(x, z, y, h, TX.bark, 0.55); deco(boxGeo(nx ? 6 : 0.4, 0.4, nx ? 0.4 : 6), TX.wood, x, h - 1.6, z);
  for (const s of [-2.6, 2.6]) paint(new THREE.CylinderGeometry(0.18, 0.25, 0.7, 6), 0x7aa89a, x + nx * s, h - 1.1, z + nz * s);
}
function lamp(x, z, dir) {
  addPole(x, z, 0, 17, TX.tin, 0.3); paint(boxGeo(5, 0.3, 0.3, 0), 0x8a9296, x + dir * 2.5, 16.2, z); paint(boxGeo(2, 0.45, 1, 0), 0xf6f2d8, x + dir * 4.6, 15.9, z);
}

/* ---------- ground: a 4 unit grid, sampled the same way it is drawn ---------- */
const HUB = { x0: -198, x1: 198, z0: -290, z1: 190, s: 4, grid: null, nx: 100 };
const RES = { x: -20, z: -200, rx: 100, rz: 40, y: -1 };            // reservoir
const POOL = [-22, 14, -134, -118];
const FLATS = [[-142, -56, -34, 72], [44, 142, -44, 68], [-42, 48, -146, -46], [-26, 26, 30, 152], [10, 52, -172, -140], [-60, 60, -58, 58]];
const resE = (x, z) => Math.hypot((x - RES.x) / RES.rx, (z - RES.z) / RES.rz);
function hubRaw(x, z) {
  let m = 1;
  for (const [a, b, c, d] of FLATS) m = Math.min(m, smooth(Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d)) / 26));
  const e = resE(x, z);
  m *= smooth((e - 1.02) / 0.5);
  let h = m * 2.4 * (1.1 + Math.sin(x * 0.052 + 1) * 0.6 + Math.sin(z * 0.06) * 0.6);
  h += 3.2 * smooth((e - 1) / 0.14) * smooth((1.55 - e) / 0.35) * (1 - Math.exp(-(((x - 26) / 24) ** 2)) * (z > -200 ? 1 : 0));  // grassy bank
  const road = smooth((Math.abs(x) - 18) / 26);
  h += 26 * smooth((Math.abs(x) - 142) / 48) + 26 * smooth((-250 - z) / 34) + lerp(7, 24, road) * smooth((z - 148) / 38);
  if (e < 1) h = -14 * smooth((1 - e) / 0.55);
  return caveCut(x, z, h);
}
function hubHeight(x, z) {
  const H = HUB, fx = clamp((x - H.x0) / H.s, 0, 98.999), fz = clamp((z - H.z0) / H.s, 0, 119.999), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
  const a = H.grid[j * 100 + i], b = H.grid[j * 100 + i + 1], c = H.grid[j * 100 + 100 + i], d = H.grid[j * 100 + 101 + i];
  let h = v > u ? a + (c - a) * v + (d - c) * u : a + (b - a) * u + (d - b) * v;
  const r = Math.hypot(x, z), street = Math.abs(x) < 15 && z > 0;
  if (r < 48 || street) h += 0.05; else if (r < 56) h += 0.16;       // road and sidewalk sit on the grass
  return h;
}
function hubGround() {
  const H = HUB;
  if (!H.grid) { H.grid = new Float32Array(100 * 121); for (let j = 0; j <= 120; j++) for (let i = 0; i < 100; i++) H.grid[j * 100 + i] = hubRaw(H.x0 + i * 4, H.z0 + j * 4); }
  const chunks = new Map(), G = (i, j) => H.grid[clamp(j, 0, 120) * 100 + clamp(i, 0, 99)];
  for (let j = 0; j < 120; j++) for (let i = 0; i < 99; i++) {
    const x = H.x0 + i * 4, z = H.z0 + j * 4, cx = x + 2, cz = z + 2, h = G(i, j);
    if (inRect(cx, cz, POOL) || (cx === 0 && cz === 0)) continue;
    const e = resE(cx, cz), tex = e < 1.03 ? TX.sand : Math.abs(cx) > 150 || cz < -254 || (cz > 162 && Math.abs(cx) > 18) ? TX.forest : cx < -58 && cz > -60 && cz < 86 ? TX.patchy : TX.lawn;
    const key = tex.uuid + (i / 25 | 0) + ',' + (j / 25 | 0);
    if (!chunks.has(key)) chunks.set(key, { tex, pos: [], uv: [], col: [], nor: [] });
    const c = chunks.get(key);
    for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
      const y = G(i + a, j + b), gx = (G(i + a + 1, j + b) - G(i + a - 1, j + b)) / 8, gz = (G(i + a, j + b + 1) - G(i + a, j + b - 1)) / 8, l = Math.hypot(gx, 1, gz), s = y < -1 ? clamp(1 + y * 0.045, 0.4, 1) : clamp(0.92 + y * 0.02, 0.9, 1.1);
      c.pos.push(x + a * 4, y, z + b * 4); c.uv.push((x + a * 4) / 9, -(z + b * 4) / 9); c.nor.push(-gx / l, 1 / l, -gz / l); c.col.push(s, s, s);
    }
  }
  for (const c of chunks.values()) {
    const g = new THREE.BufferGeometry();
    for (const [k, v, n] of [['position', c.pos, 3], ['normal', c.nor, 3], ['uv', c.uv, 2], ['color', c.col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
    World.group.add(new THREE.Mesh(g, vmat(c.tex)));
  }
}
/* ---------- water ---------- */
// Each body of water: inside(x,z), surface height y, and the bank to wash up on.
function waterAt(x, z) { for (const w of World.waters) if (w.inside(x, z) && !(w.lo > Player.pos.y || w.hi < Player.pos.y)) return w; return null; }   // lo, hi: water on one floor of several
function waterSheet(geo, x, y, z, tile, color, opacity) {
  geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: TX.water, color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }));
  m.position.set(x, y, z); m.renderOrder = 1; World.group.add(m); return m;
}

/* ---------- gates ---------- */
const beamTex = canvasTex(8, 64, g => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.fillRect(0, 0, 8, 64); }, false);
const haloTex = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, false);
const swirlTex = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(0.45, '#cfcfcf'); r.addColorStop(1, '#6a6a6a'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.16 + k * 2.09, q = i * 0.8; g.lineTo(32 + Math.cos(a) * q, 32 + Math.sin(a) * q); } g.stroke(); } }, false);
const starCount = () => stars.filter(Boolean).length;
const TEAL = 0x1fe8cc, RED = 0xff3020, GOLD = 0xffc81e;
function halo(x, y, z, size, color, op = 0.7) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op }));
  s.position.set(x, y, z); s.scale.setScalar(size); World.group.add(s);
  World.movers.push({ update: t => { s.material.opacity = op * (0.8 + Math.sin(t * 2.6) * 0.2); s.scale.setScalar(size * (1 + Math.sin(t * 2.6) * 0.06)); } });
}
function glowPool(x, y, z, w, d, color, op) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: haloTex, color, transparent: true, depthWrite: false, opacity: op, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); World.group.add(m); World.movers.push({ update: t => { m.material.opacity = op * (0.8 + Math.sin(t * 2.6) * 0.2); } });
}
function glowShaft(x, y, z, r0, r1, h, color, op) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 18, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.position.set(x, y + h / 2, z); World.group.add(m); World.movers.push({ update: t => { m.material.opacity = op * (0.8 + Math.sin(t * 2.6) * 0.2); } });
}
// big cartoon keyhole and the number of lids a plain door wants. No glow: no level behind it yet.
function keyDoor(F, a, y, need) {
  const tex = canvasTex(64, 128, g => {
    g.fillStyle = '#7a4a24'; g.fillRect(0, 0, 64, 128); g.strokeStyle = '#2a1808'; g.lineWidth = 6; g.strokeRect(0, 0, 64, 128);
    g.fillStyle = '#ffce48'; g.strokeStyle = '#2a1808'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fill(); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(32, 32, 19, 0, 7); g.stroke();
    g.fillStyle = '#2a1808'; g.font = '900 24px Arial'; g.textAlign = 'center'; g.fillText(String(need), 32, 41);
    g.fillStyle = '#e8b83c'; g.beginPath(); g.arc(32, 82, 19, 0, 7); g.fill(); g.fillRect(19, 92, 26, 28);
    g.fillStyle = '#140c04'; g.beginPath(); g.arc(32, 82, 9, 0, 7); g.fill(); g.beginPath(); g.moveTo(32, 80); g.lineTo(43, 112); g.lineTo(21, 112); g.fill();
  }, false);
  F.dab(a, y, 0, 5.2, 8.7, 0.3, 0xfaf7ee); F.trim(a, y, 0.1, 4, 8, 0.32, tex);
  const [x, z] = F.at(a, 1); World.gates.push({ x, y, z, r: 1.6, need });
}
// LEVEL 1: a real trash can knocked on its side, mouth facing the street. Walk in.
function canGate(x, z) {
  const R = 1.55, len = 4.2, back = z - len, color = starsIn(1) >= 6 ? GOLD : TEAL, cy = R - 0.12;
  const shell = (r, l, off, side, tex) => { const g = new THREE.CylinderGeometry(r, r * 0.93, l, 18, 1, true); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side, emissive: side === THREE.BackSide ? new THREE.Color(color).multiplyScalar(0.55) : 0x101010 })); m.position.set(x, cy, z - off); World.group.add(m); };
  shell(R, len, len / 2, THREE.FrontSide, TX.tin); shell(R - 0.05, len, len / 2, THREE.BackSide, TX.tin);
  for (const o of [0.12, 1.4, 2.8, len - 0.1]) { const t = new THREE.TorusGeometry(R * (1 - o * 0.017) + 0.02, 0.09, 5, 20); deco(t, TX.tin, x, cy, z - o); }
  deco(new THREE.CircleGeometry(R * 0.94, 18).rotateY(Math.PI), TX.tin, x, cy, back);
  const goo = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 20), new THREE.MeshBasicMaterial({ map: swirlTex, color })); goo.position.set(x, cy, z - 2.7); World.group.add(goo);
  World.movers.push({ update: t => { goo.rotation.z = -t * 1.6; } });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.1, R * 1.35, 4, 18, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, color, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  cone.material.map = beamTex; cone.rotation.x = -Math.PI / 2; cone.scale.y = -1; cone.position.set(x, cy, z + 1.9); World.group.add(cone);
  World.movers.push({ update: t => { cone.material.opacity = 0.16 + Math.sin(t * 2.6) * 0.06; } });
  halo(x, cy, z + 0.3, 9, color, 0.55); glowPool(x, 0.2, z + 4, 9, 11, color, 0.55);
  for (const s of [-1, 1]) World.solids.push({ x0: x + s * R - 0.15, x1: x + s * R + 0.15, z0: back, z1: z, y0: 0, y1: R * 2 - 0.15, noCam: true, can: true });
  World.solids.push({ x0: x - R, x1: x + R, z0: back, z1: z, y0: R * 2 - 0.3, y1: R * 2 - 0.12, noCam: true }, { x0: x - R, x1: x + R, z0: back - 0.2, z1: back, y0: 0, y1: R * 2 - 0.15, noCam: true, can: true });
  // the lid, and what fell out
  const lid = new THREE.CylinderGeometry(1.7, 1.7, 0.18, 18); lid.rotateX(0.12); deco(lid, TX.tin, x + 4.2, 0.35, z + 2.4); paint(boxGeo(0.9, 0.25, 0.2, 0), 0x55595e, x + 4.2, 0.6, z + 2.4);
  for (const [dx, dz, r] of [[-3.4, 0.4, 1.1], [-4.6, -1.4, 0.9], [3.2, -2, 1]]) { leafBall(r, x + dx, r * 0.72, z + dz, TX.tire, 1); paint(new THREE.ConeGeometry(0.25, 0.6, 5), 0x2c2a30, x + dx, r * 1.65, z + dz); }
  paint(boxGeo(1.7, 0.2, 1.7, 0), 0xe6d2a4, x - 2.7, 0.16, z + 3, 0.5); paint(boxGeo(0.35, 1, 0.35, 0), 0xc83a30, x + 2.4, 0.2, z + 4.4, 1, 1.5); paint(new THREE.TorusGeometry(0.4, 0.13, 5, 8, 3.6).rotateX(1.57), 0xffd83c, x - 1.9, 0.2, z + 5.2);
  paint(boxGeo(0.25, 2.4, 0.25, 0), 0x8a5e34, x - 5.6, 1.2, z + 1.8); sign(x - 5.6, 2.9, z + 2, ['TRAILER PARK', starsIn(1) + ' / 6 LIDS'], 4.2);
  World.gates.push({ level: 1, enter: 'walk', x, y: 0, z, n: [0, 1], need: 0 });
}
// THE SNOW GLOBE: the garage fridge stands open, with something cold swirling inside
function fridgeGate(x, z) {                                       // x centre, z of the door side
  const color = starsIn(3) >= 6 ? GOLD : 0x8adcff, w = 3.6, back = z - w, W = 0xe4e8ec;
  for (const s of [-1, 1]) { const px = x + s * (w / 2 - 0.14); paint(boxGeo(0.28, 7.6, w, 0, 0.85), W, px, 3.9, z - w / 2); World.solids.push({ x0: px - 0.14, x1: px + 0.14, z0: back, z1: z, y0: 0, y1: 7.7, noCam: true }); }
  paint(boxGeo(w, 7.6, 0.25, 0, 0.85), W, x, 3.9, back + 0.12); paint(boxGeo(w, 0.3, w, 0), W, x, 7.6, z - w / 2);
  paint(boxGeo(w, 0.35, w, 0), W, x, 5.4, z - w / 2); paint(boxGeo(w - 0.1, 1.9, 0.3, 0, 0.9), W, x, 6.6, z + 0.1); paint(boxGeo(0.25, 1.3, 0.3, 0), 0x55595e, x - 1.2, 6.5, z + 0.35);   // freezer half stays shut
  World.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: back, z1: z + 0.2, y0: 5.2, y1: 7.7, noCam: true }, { x0: x - w / 2, x1: x + w / 2, z0: back - 0.2, z1: back + 0.2, y0: 0, y1: 7.7, noCam: true });
  // the door, with shelves and leftovers inside it. Shut across the front until it is unlocked, then swung wide
  const dx = x - w / 2 - 0.1, door = nest(dx, 0, z + 0.14); bit(BOX(0.3, 5, 3.6), W, 0, 2.65, 1.8, door); bit(BOX(0.25, 1.9, 0.25), 0x55595e, -0.3, 3.2, 3.1, door);
  for (const y of [1.2, 2.9]) bit(BOX(0.6, 0.2, 3), 0xb8d0dc, 0.4, y, 1.7, door);
  for (const [dz, y, h, hex] of [[0.8, 1.3, 1.1, 0xd23a30], [1.6, 1.3, 1.3, 0xf0c040], [2.6, 1.3, 0.9, 0x4a9a50], [1, 3, 1.2, 0xf4f4f4], [2.2, 3, 0.8, 0xe88ab0]]) bit(BOX(0.42, h, 0.55), hex, 0.43, y + h / 2, dz, door);
  melt(door);
  const lock = gateLock(3, { at: { x, y: 3.6, z: z + 0.9 }, r: 3, eye: [x + 2.6, 5.4, z + 14], look: [x + 0.4, 3.9, z],
    glow() {
      const goo = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, 5), new THREE.MeshBasicMaterial({ map: haloTex, color })); goo.position.set(x, 2.65, z - 2.6); World.group.add(goo);
      const eye = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ map: swirlTex, color })); eye.position.set(x, 2.6, z - 2.5); World.group.add(eye); World.movers.push({ update: t => { eye.rotation.z = -t * 1.4; } });
      halo(x, 2.6, z + 0.2, 8, color, 0.55); glowPool(x, 0.24, z + 3, 8, 10, color, 0.55);
      sign(x + 4.6, 7.4, z - 3.35, ['SNOW GLOBE', starsIn(3) + ' / 6 LIDS'], 4.2);
    },
    dim() { const g = nest(x, 0, z + 0.55); for (const k of [-1, 1]) chainPath([[-k * 2, 1, -1], [-k * 1.9, 1.1, 0], [k * 1.9, 6.2, 0], [k * 2, 6.3, -1]], g); numLock(gateNeed(3), 0, 3.5, 0.5, 1.05, g); melt(g); sign(x + 4.6, 7.4, z - 3.35, ['SNOW GLOBE', 'NEEDS ' + lidWord(gateNeed(3))], 4.2); },
    swing(k) { door.rotation.y = (1 - k) * 1.5708; },
    shutBox: [{ x0: x - w / 2, x1: x + w / 2, z0: z, z1: z + 0.5, y0: 0, y1: 5.3, noCam: true }], openBox: [{ x0: dx - 0.18, x1: dx + 0.18, z0: z + 0.1, z1: z + 3.6, y0: 0, y1: 5.2, noCam: true }] });
  World.gates.push({ level: 3, enter: 'fridge', x, y: 0.12, z, r: 1.6, n: [0, 1], lock });
}
// LEVEL 2: the manhole in the middle of the circle
function manhole() {
  const color = starsIn(2) >= 6 ? GOLD : TEAL, r = 1.9, box = (x0, x1) => ({ x0, x1, z0: -1.65, z1: 1.65, y0: 0, y1: 0.42 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 9, 18, 1, true), new THREE.MeshLambertMaterial({ map: TX.brick, side: THREE.BackSide, emissive: new THREE.Color(color).multiplyScalar(0.35) })); shaft.position.y = -4.5; World.group.add(shaft);
  const rim = new THREE.TorusGeometry(r + 0.18, 0.2, 5, 24); rim.rotateX(Math.PI / 2); deco(rim, TX.tin, 0, 0.08, 0);
  const cover = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.3, 24), [mat(TX.tin), mat(TX.manhole), mat(TX.manhole)]); World.group.add(cover);
  const lock = gateLock(2, { at: { x: 0.6, y: 1.4, z: 0 }, r: 4, eye: [-5, 9.5, 14], look: [0.8, 1, 0],
    glow() {
      const goo = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ map: swirlTex, color })); goo.rotation.x = -Math.PI / 2; goo.position.y = -4; World.group.add(goo); World.movers.push({ update: t => { goo.rotation.z = t * 1.5; } });
      glowShaft(0, -3, 0, r - 0.1, r + 1.2, 13, color, 0.6); halo(0, 1, 0, 11, color, 0.5); glowPool(0, 0.16, 0, 15, 15, color, 0.5); sign(-5.6, 2.9, -0.8, ['DOWN THE DRAIN', starsIn(2) + ' / 6 LIDS'], 4.2);
    },
    dim() {
      glowShaft(-0.7, -0.5, 0, 1.3, 2, 8, RED, 0.55); halo(-0.9, 0.7, 0, 9, RED, 0.6); glowPool(0, 0.16, 0, 13, 13, RED, 0.55); sign(-5.6, 2.9, -0.8, ['DOWN THE DRAIN', 'NEEDS ' + lidWord(gateNeed(2))], 4.2);
      const g = nest(0.6, 0.66, 0); for (const a of [0.7, -0.7]) { const c = Math.cos(a) * 2.5, s = Math.sin(a) * 2.5; chainPath([[-c, 0, -s], [c, 0.1, s]], g); } melt(g);
      const p = nest(0.4, 3.1, 0), l = numLock(gateNeed(2), 0, 0, 0, 1.15, p); World.movers.push({ update: t => { l.position.y = Math.sin(t * 2) * 0.25; p.rotation.y = Math.atan2(camera.position.x - 0.4, camera.position.z); } });
    },
    swing(k) { cover.position.set(lerp(1.05, 4.8, k), lerp(0.36, 0.28, k) + Math.sin(k * Math.PI) * 2.2, 0); cover.rotation.z = lerp(0.09, 0.04, k) - Math.sin(k * Math.PI) * 0.5; },
    opened() { World.holes = [...World.holes, { x: 0, z: 0, r }]; }, shutBox: [box(-0.8, 2.9)], openBox: [box(3.2, 6.4)] });
  paint(boxGeo(0.25, 2.4, 0.25, 0), 0x8a5e34, -5.6, 1.2, -1);
  World.gates.push({ level: 2, enter: 'drop', x: 0, y: 0, z: 0, r: 2.2, n: [0, 1], lock });
}

/* ---------- the neighbourhood ---------- */
function buildHub() {
  seed = 4242;                                                     // same street every visit
  World = newWorld(); World.cell = 200; World.day = true; World.mood = 'day'; World.night = World.hush = Dusk.coming;
  World.holes = [POOL];
  hubGround();
  World.terrain = hubHeight; World.spawn.set(0, 0.05, 106);
  // invisible limits beyond the tree line. World.edge turns him round before he ever feels them
  World.edge = { x0: -177, x1: 177, z0: -273, z1: 171, w: 34 };
  for (const [x, z, w, d] of [[-178, -50, 2, 480], [178, -50, 2, 480], [0, -274, 360, 2], [0, 172, 360, 2]]) block(x, -20, z, w, 140, d, null).noCam = true;

  /* street, curb and sidewalk */
  ringSlab(1.9, 48, 0.05, TX.road, 0, 9); 
  road([[0, 44], [0, 189]], 30, TX.road);
  const gap = 0.32; ringSlab(47.4, 48.4, 0.2, TX.plain, gap); ringSlab(48.4, 56, 0.16, TX.walk, gap - 0.04, 5);
  for (const s of [-1, 1]) { slab(s < 0 ? -21 : 15.9, s < 0 ? -15.9 : 21, 49, 150, TX.walk, 0.13, 5); paint(boxGeo(1, 0.3, 102, 0, 1), 0xe4e1d6, s * 15.4, 0.08, 99); ledgeLine(s * 15.4, 48.5, s * 15.4, 149.5, 0.23); }
  for (const [x, z] of [[15.2, 118]]) { paint(boxGeo(0.7, 0.32, 4.4, 0), 0x1c1c20, x, 0.1, z); }
  for (const [x, z, a] of [[-18, 12, 0.6], [20, -22, 1.9], [6, 74, 0.1]]) paint(new THREE.PlaneGeometry(9, 3).rotateX(-Math.PI / 2), 0x57575e, x, 0.075, z, a);
  // road closed at the top of the rise
  for (const x of [-7.5, 7.5]) { const y = terrainAt(x, 158); block(x, y + 2.2, 158, 12, 1.4, 0.5, TX.hazard, { tile: 3 }); for (const s of [-5, 5]) paint(boxGeo(0.5, 4, 0.5, 0), 0xf0f0f0, x + s, y + 2, 158.4); }
  block(0, terrainAt(0, 158), 158, 32, 6, 0.6, null).noCam = true;
  sign(0, terrainAt(0, 158) + 5.6, 157.6, ['ROAD CLOSED', 'raccoon season'], 7, Math.PI);
  paint(boxGeo(0.4, 7, 0.4, 0), 0x8a9296, 24, 3.5, 60); { const y = 7.6; sign(24, y, 60.3, ["REGGIE'S CT", 'no outlet'], 6.5); paint(boxGeo(6.9, 3.6, 0.15, 0), 0x2a1808, 24, y, 60.1); }

  /* ---- 1. the rental ---- */
  const A = bigHouse({ cx: -113, cz: 9, n: [1, 0], W: 54, D: 36, siding: TX.sidingTan, roof: TX.shingle, rise: 13.5, ridge: 'side', shutter: 0x6a7048 }), a = A.F;
  a.solid(0, 0, 0, 28, 1.2, 10, TX.wood, { tile: 3 }); a.solid(0, 0, 10, 8, 0.8, 1.4, TX.wood); a.solid(0, 0, 11.4, 8, 0.4, 1.4, TX.wood);
  a.door(0, 1.2, TX.doorGreen); a.win(-9, 4.6, 5.4, 5, 0x6a7048); a.win(9, 4.6, 5.4, 5, 0x6a7048); for (const p of [-21, 21]) a.win(p, 4, 5, 5.6, 0x6a7048); for (const p of [-21, -8, 8, 21]) a.win(p, 15.6, 5, 5.6, 0x6a7048);
  a.solid(0, 10.6, 0, 30, 0.7, 11, TX.shingle, { tile: 3 }); a.dab(0, 10.1, 10.2, 30, 0.6, 0.5, 0xe6dcc0);
  for (const [p, lean] of [[-13, 0.05], [-5, -0.03], [5, 0.04], [13, -0.09]]) { const [x, z] = a.at(p, 9.4); paint(boxGeo(0.7, 9.4, 0.7, 0, 0.8), 0xe6dcc0, x, 5.9, z, 0, lean); }
  for (const s of [-1, 1]) { a.dab(s * 9, 3.6, 9.3, 8, 0.25, 0.25, 0xe6dcc0); for (let i = 0; i < 7; i++) if ((i + s) % 5) a.dab(s * (5.6 + i * 1.1), 1.2, 9.35, 0.2, 2.5, 0.2, 0xe6dcc0); }
  a.solid(-9.5, 1.2, 1.2, 7.4, 1.5, 3, TX.flannel, { tile: 2 }); a.solid(-9.5, 1.2, 0.5, 7.4, 3.2, 0.9, TX.flannel, { tile: 2 });   // porch couch
  cellarWindow(); popMachine(); downspout(a, -25.5, 0, 24.5); downspout(A.B, 25, 0, 24.5); chimney(-119, 26, 27, 42);
  // washer, then fridge, then the porch roof
  { const [x, z] = a.at(20.5, 5); paint(boxGeo(3.4, 3.7, 3.4, 0, 0.85), 0xe8ecee, x, 1.85, z); World.solids.push({ x0: x - 1.7, x1: x + 1.7, z0: z - 1.7, z1: z + 1.7, y0: 0, y1: 3.7 }); paint(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 14).rotateZ(Math.PI / 2), 0x49606e, x + 1.72, 1.8, z); groundShade(x, z, 5, 5); }
  { const [x, z] = a.at(16.7, 5.4); paint(boxGeo(3.4, 7.5, 3.6, 0, 0.85), 0xd9c9a0, x, 3.75, z); World.solids.push({ x0: x - 1.7, x1: x + 1.7, z0: z - 1.8, z1: z + 1.8, y0: 0, y1: 7.5 }); paint(boxGeo(0.1, 0.12, 3.5, 0), 0x6a5e40, x + 1.72, 4.6, z); paint(boxGeo(0.2, 1.4, 0.2, 0), 0x55595e, x + 1.8, 5.6, z + 1.3); groundShade(x, z, 5, 5); }
  slab(-83, -55.4, 5.5, 12.5, TX.walk, 0.08, 4); 
  for (const [x, z, n] of [[-88, -20, 4], [-86, -23.5, 2]]) for (let i = 0; i < n; i++) { const g = new THREE.TorusGeometry(1.25, 0.55, 6, 12); g.rotateX(Math.PI / 2); deco(g, TX.tire, x, 0.5 + i, z); if (!i) World.solids.push({ x0: x - 1.6, x1: x + 1.6, z0: z - 1.6, z1: z + 1.6, y0: 0, y1: n + 0.05 }); }
  bigCar(-112, 50, true, TX.car[3]); for (const [x, y] of [[-117.6, 0], [-106.4, 0]]) for (const s of [-3.4, 3.4]) paint(boxGeo(2, 1, 2, 0), 0x8a8a86, x, 0.5, 50 + s);
  postbox(-54, -4, 0x5a7a94); oak(-78, -40, 0, 1); oak(-88, 74, 1, 0);
  canGate(-62, 34);

  /* ---- 2. the tidy family house ---- */
  const T = bigHouse({ cx: 0, cz: -90, n: [0, 1], W: 54, D: 36, siding: TX.sidingW, roof: TX.shingleDark, rise: 16, ridge: 'front', shutter: 0x2c4a7c }), f = T.F;
  f.solid(0, 0, 0, 16, 1.2, 8, TX.brick, { tile: 3 }); f.solid(0, 0, 8, 9, 0.8, 1.4, TX.brick); f.solid(0, 0, 9.4, 9, 0.4, 1.4, TX.brick);
  f.door(0, 1.2, TX.doorRed); for (const p of [-19, -10.5, 10.5, 19]) f.win(p, 4, 5, 5.6, 0x2c4a7c); for (const p of [-19, -7, 7, 19]) f.win(p, 15.6, 5, 5.6, 0x2c4a7c); f.win(0, 29, 5, 5, 0);
  for (const p of [-7, 7]) { const [x, z] = f.at(p, 7); paint(new THREE.CylinderGeometry(0.55, 0.65, 10.4, 10), 0xffffff, x, 6.4, z); World.solids.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.5, z1: z + 0.5, y0: 1.2, y1: 11.6 }); }
  f.solid(0, 11.6, 0, 17.6, 0.8, 8.8, TX.plain); pitchedRoof(0, -67.6, 12.4, 4.6, 8.8, 4, 'z', TX.shingleDark, TX.sidingW, 0.3);
  downspout(T.L, 16, 0, 24.5); downspout(T.R, 16, 0, 24.5); chimney(14, -100, 28, 45);
  slab(-4, 4, -61, -55.6, TX.walk, 0.1, 4); slab(-4, 4, -61.2, -55, TX.walk, 0.09, 4);
  flowers(-26, -9.5, -71.5, -68, 30); flowers(9.5, 26, -71.5, -68, 30);
  hedge(-18, -66.6, 17, 1.8, 2.4); hedge(18, -66.6, 17, 1.8, 2.4);
  picket(-40, -59, -5, -59); picket(5, -59, 30, -59); picket(-40, -59, -40, -108);
  postbox(9, -57.2, 0xd23a30); paint(new THREE.ConeGeometry(0.5, 1.2, 7), 0xd23a30, 24, 1.9, -64.5); paint(new THREE.SphereGeometry(0.42, 7, 5), 0xf0c09a, 24, 1.15, -64.5); paint(new THREE.CylinderGeometry(0.4, 0.55, 0.9, 7), 0x3a6ec0, 24, 0.45, -64.5); paint(new THREE.ConeGeometry(0.36, 0.7, 6).rotateX(Math.PI), 0xffffff, 24, 0.85, -64.2);
  oak(-58, -84, 1, 0); oak(62, -92, 0, 1);
  // back yard
  keyDoor(T.B, 0, 0.05, GATES.house); for (const [a, b, c, e] of [[-28, 22, -139, -134], [-28, 22, -118, -108], [-28, -22, -134, -118], [14, 22, -134, -118]]) slab(a, b, c, e, TX.walk, 0.05, 6);
  const [px0, px1, pz0, pz1] = POOL;
  ledgeLine(px0, pz0, px0, pz1, 0.18); ledgeLine(px0, pz0, px1, pz0, 0.18); ledgeLine(px0, pz1, px1, pz1, 0.18); ledgeLine(px1, pz0, px1, -127.5, 0.18); ledgeLine(px1, -124.5, px1, pz1, 0.18);      // the white coping, and the diving board in the way
  World.solids.push({ x0: px0 - 3, x1: px0, z0: pz0 - 3, z1: pz1 + 3, y0: -9, y1: 0.05, noCam: true }, { x0: px1, x1: px1 + 3, z0: pz0 - 3, z1: pz1 + 3, y0: -9, y1: 0.05, noCam: true }, { x0: px0, x1: px1, z0: pz0 - 3, z1: pz0, y0: -9, y1: 0.05, noCam: true }, { x0: px0, x1: px1, z0: pz1, z1: pz1 + 3, y0: -9, y1: 0.05, noCam: true }, { x0: px0 - 3, x1: px1 + 3, z0: pz0 - 3, z1: pz1 + 3, y0: -10, y1: -7.5 });
  { const w = px1 - px0, d = pz1 - pz0, q = (p, n, u, v, s) => addStatic(quadGeo(p, n, [[0, 0], [u / 4, 0], [u / 4, v / 4], [0, v / 4]], s), vmat(TX.tile));
    q([[px0, -7.5, pz0], [px1, -7.5, pz0], [px1, -7.5, pz1], [px0, -7.5, pz1]], [0, 1, 0], w, d, 0.8);
    q([[px0, -7.5, pz0], [px1, -7.5, pz0], [px1, 0.05, pz0], [px0, 0.05, pz0]], [0, 0, 1], w, 7.5, 0.95); q([[px0, -7.5, pz1], [px1, -7.5, pz1], [px1, 0.05, pz1], [px0, 0.05, pz1]], [0, 0, -1], w, 7.5, 0.85);
    q([[px0, -7.5, pz0], [px0, -7.5, pz1], [px0, 0.05, pz1], [px0, 0.05, pz0]], [1, 0, 0], d, 7.5, 0.9); q([[px1, -7.5, pz0], [px1, -7.5, pz1], [px1, 0.05, pz1], [px1, 0.05, pz0]], [-1, 0, 0], d, 7.5, 0.9);
    for (const [x, z, bw, bd] of [[(px0 + px1) / 2, pz0 - 0.5, w + 2, 1], [(px0 + px1) / 2, pz1 + 0.5, w + 2, 1], [px0 - 0.5, (pz0 + pz1) / 2, 1, d], [px1 + 0.5, (pz0 + pz1) / 2, 1, d]]) paint(boxGeo(bw, 0.24, bd, 0, 0.9), 0xffffff, x, 0.06, z);
    waterSheet(new THREE.PlaneGeometry(w, d, 1, 1), (px0 + px1) / 2, -0.5, (pz0 + pz1) / 2, 12, 0xa8f4ff, 0.6);
    World.waters.push({ inside: (x, z) => inRect(x, z, POOL), y: -0.5, fog: 0x4cc4e4 }); }
  block(20, 0.9, -126, 13, 0.4, 2.6, TX.plain, { tile: 3 }); for (const x of [19, 24]) paint(boxGeo(0.5, 0.9, 2, 0), 0x9aa3a6, x, 0.45, -126);      // diving board
  for (const x of [-16, -8, 4]) { block(x, 0.05, -112.6, 2.8, 1.3, 6, TX.plain, { tile: 3, grind: false }); paint(boxGeo(2.8, 0.3, 3, 0), 0x3aa0d8, x, 2, -110.6); paint(boxGeo(2.9, 0.1, 6.1, 0), 0x3aa0d8, x, 1.4, -112.6); }
  addPole(-12, -111, 0, 11, TX.plain, 0.18); paint(new THREE.ConeGeometry(5.6, 2.2, 8, 1), 0xff6a4a, -12, 10, -111);
  grillGate(45, -122, -0.75);
  // back fence with one loose board
  const fence = (x0, x1) => { World.solids.push({ x0, x1, z0: -140.4, z1: -139.6, y0: -2, y1: 7.6, noCam: false, grind: true, mid: true }); for (let x = x0; x < x1 - 0.1; x += 10) { const w = Math.min(10, x1 - x), g = boxGeo(w, 7.6, 0.5, 7.6); deco(g, TX.fence, x + w / 2, 3.8, -140); } };
  fence(-160, 31.4); fence(36.2, 160); paint(boxGeo(1.8, 7.4, 0.35, 0), 0x8c663c, 37.6, 3.7, -139.4, 0, -0.42); paint(boxGeo(5.6, 0.7, 0.4, 0), 0x7a5530, 33.8, 7.2, -140);
  road([[34, -58], [34, -140], [30, -152], [16, -160], [8, -163]], 5, TX.dirt);

  /* ---- 3. the garage house ---- */
  const G = bigHouse({ cx: 113, cz: -1, n: [-1, 0], W: 54, D: 36, siding: TX.sidingBlue, roof: TX.shingle, rise: 13.5, ridge: 'side', shutter: 0xffffff }), h = G.F;
  h.solid(0, 0, 0, 12, 1.2, 7, TX.walk, { tile: 3 }); h.solid(0, 0, 7, 8, 0.8, 1.4, TX.walk); h.solid(0, 0, 8.4, 8, 0.4, 1.4, TX.walk);
  h.door(0, 1.2, TX.doorNavy); for (const p of [-19, -10, 10, 19]) h.win(p, 4, 5, 5.6, 0xffffff); for (const p of [-20, -7, 7, 20]) h.win(p, 15.6, 5, 5.6, 0xffffff);
  h.solid(0, 10.8, 0, 13, 0.7, 8, TX.shingle, { tile: 3 }); for (const p of [-5.4, 5.4]) { const [x, z] = h.at(p, 7.2); paint(boxGeo(0.7, 9.6, 0.7, 0), 0xffffff, x, 6, z); }
  downspout(h, 25, 0, 24.5); chimney(119, -18, 27, 42); 
  slab(56, 95, -4.5, 2.5, TX.walk, 0.08, 4); slab(48, 89.7, 28, 52, TX.walk, 0.1, 8); slab(40, 50, 30, 50, TX.walk, 0.17, 8);
  hedge(90, -20, 1.8, 12, 2.6); hedge(90, 14, 1.8, 12, 2.6); flowers(91.4, 94.4, 8, 24, 16);
  // garage: x 89..117, z 26..54, open to the street
  const gw = (x, z, w, d, y, ht) => { block(x, y, z, w, ht, d, TX.sidingBlue, { tile: 5 }); };
  gw(103, 53.6, 28, 0.8, 0, 16); gw(103, 26.6, 28, 0.8, 0, 16); gw(116.6, 40, 0.8, 26.2, 0, 16); gw(89.4, 29.5, 0.8, 5, 0, 16); gw(89.4, 50.5, 0.8, 5, 0, 16); gw(89.4, 40, 0.8, 16, 10, 6);
  for (const z of [32, 48]) paint(boxGeo(1.1, 10, 0.5, 0), 0xffffff, 89.3, 5, z); paint(boxGeo(1.1, 0.6, 16.6, 0), 0xffffff, 89.3, 10.1, 40);
  World.solids.push({ x0: 88, x1: 118, z0: 25, z1: 55, y0: 16, y1: 16.5 }); paint(boxGeo(30, 0.5, 30, 0, 0.7), 0xfaf7ee, 103, 16.25, 40);
  pitchedRoof(103, 40, 16.5, 15, 15, 7, 'x', TX.shingle, TX.sidingBlue);
  slab(89.5, 116.4, 27, 53.4, TX.concrete, 0.12, 6);
  { const g = new THREE.CylinderGeometry(1.3, 1.3, 15.6, 10); g.rotateX(Math.PI / 2); deco(g, TX.plain, 91.4, 11.6, 40); for (let i = 0; i < 4; i++) paint(boxGeo(4.4, 0.25, 15.4, 0), 0xf0ede2, 94.8 + i * 4.6, 13.4, 40); }
  // bench 3.6 high, shelf 7.3, rafters 11.1: each is one jump and grab above the last
  block(113.8, 3.1, 37.5, 4.6, 0.5, 18, TX.wood, { tile: 3 }); World.solids.push({ x0: 111.5, x1: 116.2, z0: 28.5, z1: 46.5, y0: 0, y1: 3.6 }); for (const z of [29, 46]) paint(boxGeo(0.6, 3.1, 0.6, 0), 0x7a5228, 112, 1.55, z); deco(boxGeo(4, 0.3, 14, 3), TX.wood, 114, 1, 36);
  deco(boxGeo(0.2, 5, 14, 1), TX.crate, 116, 6.9, 36);
  for (const [z, w, ht, hex] of [[30.5, 0.4, 2.6, 0x9aa3a6], [32.3, 1.6, 1.2, 0xd23a30], [34.6, 0.5, 2.2, 0x3a6ec0], [36.5, 0.35, 3, 0xe0a030], [38.6, 1.8, 0.5, 0x9aa3a6], [41, 0.6, 2.4, 0x3c8a34]]) paint(boxGeo(0.25, ht, w, 0), hex, 115.8, 7, z);
  paint(boxGeo(1.6, 1.3, 3, 0, 0.8), 0xd23a30, 114.8, 4.25, 31); paint(boxGeo(1.4, 1.2, 1.2, 0, 0.8), 0x5a6a74, 112.6, 4.2, 42.4); paint(new THREE.CylinderGeometry(0.4, 0.4, 1, 8), 0xe0a030, 113, 4.1, 34.4);
  block(107, 6.8, 51.3, 16, 0.5, 3.8, TX.wood, { tile: 3 }); for (const x of [100, 107, 114]) paint(boxGeo(0.35, 6.8, 0.35, 0), 0x7a5228, x, 3.4, 49.8);
  block(107, 3.2, 52, 16, 0.4, 2.4, TX.wood, { tile: 3, ghost: true });
  for (const [x, y, s, hex] of [[101, 3.4, 1.8, 0xc49450], [104, 3.4, 1.4, 0x3a8a9a], [110, 3.4, 2, 0xc49450], [112.6, 3.4, 1.4, 0xd23a30], [113.4, 7.3, 1.6, 0xc49450]]) paint(boxGeo(s, s, s, 0, 0.75), hex, x, y + s / 2, 52);
  for (const x of [96, 104, 112]) block(x, 10.3, 40, 1.3, 0.8, 26, TX.wood, { tile: 3 });
  block(107.5, 11.1, 30, 10.5, 0.3, 6, TX.wood, { tile: 3 }); for (const [x, s] of [[110.5, 2.4], [107, 1.8]]) crate(x, 28.6, s, 11.4);
  capLine(104, 50, 104, 36, 4, 11.8); capLine(96, 32, 96, 48, 4, 11.8); addCan(105, 31.5, 11.4);
  fridgeGate(95.6, 30.8);
  crate(100, 29.4, 3.2, 0.1); crate(103.6, 28.9, 2.2, 0.1);
  bigCar(66, 40, true, TX.car[0]);
  addPole(86.5, 25.6, 0, 13, TX.tin, 0.3); paint(boxGeo(0.3, 4, 6, 0), 0xffffff, 85, 12.6, 25.6); paint(boxGeo(0.1, 1.6, 2, 0), 0xd23a30, 84.8, 12.2, 25.6); { const g = new THREE.TorusGeometry(0.95, 0.1, 5, 14); g.rotateX(Math.PI / 2); paint(g, 0xff6a2a, 83.8, 11.4, 25.6); } paint(new THREE.IcosahedronGeometry(0.75, 1), 0xe8802c, 78, 0.85, 27);
  postbox(55, 14, 0x3c8a34); oak(76, -52, 0, 1); oak(98, 84, -1, 0);

  /* street furniture */
  utilityPole(-26, 142, 30); utilityPole(-26, 92, 30); utilityPole(-58, 58, 30, 0, 1); 
  addWire(-26, 142, -26, 92, 30); addWire(-26, 92, -58, 58, 30); addWire(-58, 58, -95, 33, 30); capLine(-26, 138, -26, 96, 6, 30.7); capLine(-62, 55, -88, 38, 4, 30.7);
  lamp(-24, 66, 1); lamp(52, -30, -1); lamp(24, 122, -1);
  { const x = 26, z = 52; paint(new THREE.CylinderGeometry(0.6, 0.7, 2.2, 8), 0xe03a2a, x, 1.1, z); paint(new THREE.SphereGeometry(0.62, 8, 5), 0xe03a2a, x, 2.2, z); paint(boxGeo(2, 0.55, 0.55, 0), 0xe8c040, x, 1.5, z); World.solids.push({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.6, z1: z + 0.6, y0: 0, y1: 2.5 }); }
  for (const [x, z] of [[-50, -34], [58, 22], [-70, 52], [45, -72], [30, 100]]) addCan(x, z);
  hedge(-60, 100, 2.2, 24); hedge(64, 92, 24, 2.2); for (const [x, z, r] of [[-40, 120, 2.4], [44, 126, 2.8], [118, 78, 3], [-128, 84, 3], [-46, -120, 2.6], [60, -124, 3]]) leafBall(r, x, Math.max(0, terrainAt(x, z)) + r * 0.6, z);

  /* ---- the reservoir ---- */
  const rw = waterSheet(new THREE.CircleGeometry(1, 48).scale(RES.rx, RES.rz, 1), RES.x, RES.y, RES.z, 16, 0xbfe4ff, 0.78);
  World.waters.push({ inside: (x, z) => resE(x, z) < 1, y: RES.y, fog: 0x1f5a78 });
  World.movers.push({ update: t => { TX.water.offset.set(Math.sin(t * 0.25) * 0.25, t * 0.02); rw.position.y = RES.y + Math.sin(t * 0.9) * 0.04; } });
  block(-52, 0.1, -170, 5, 0.5, 26, TX.wood, { tile: 3, grind: false }); for (const k of [-54.5, -49.5]) for (const z of [-180.5, -171.5]) ledgeLine(k, z, k, z + 8, 0.6);      // between the piles
  for (const z of [-181, -172, -163]) for (const s of [-2.4, 2.4]) { paint(new THREE.CylinderGeometry(0.4, 0.4, 13, 7), 0x6a4526, -52 + s, -4.4, z); }
  // outflow: concrete headwall with a barred pipe under the surface
  block(58, -14, -200, 6, 16.5, 22, TX.concrete, { tile: 5 }); { const g = new THREE.CylinderGeometry(3.6, 3.6, 5, 16, 1, true); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.concrete, side: THREE.DoubleSide })); m.position.set(53, -4.6, -200); World.group.add(m); const k = new THREE.Mesh(new THREE.CircleGeometry(3.55, 16), new THREE.MeshBasicMaterial({ color: 0x050a0c })); k.rotation.y = -Math.PI / 2; k.position.set(54.8, -4.6, -200); World.group.add(k); for (let i = -2; i <= 2; i++) { const l = 2 * Math.sqrt(3.5 ** 2 - (i * 1.2) ** 2); deco(boxGeo(0.3, l, 0.3), TX.rust, 50.8, -4.6, -200 + i * 1.2); } }
  World.solids.push({ x0: 50.4, x1: 55, z0: -203.6, z1: -196.4, y0: -8.2, y1: -1 });
  sign(52, 2.2, -188.8, ['OUTFLOW', 'sewer district 2'], 6, -0.6);
  sign(20, 3.4, -156, ['RESERVOIR', 'no lifeguard'], 5); paint(boxGeo(0.35, 3, 0.35, 0), 0x8a5e34, 20, 1.2, -156.2);
  capRing(-20, -200, 9, 8, -12.6); capLine(30, -200, 46, -200, 4, -5.5); capLine(-52, -186, -52, -200, 4, -4.5, -9);
  for (const [x, z] of [[-60, -196], [10, -210], [-5, -180]]) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 9, 6), flat(0xff5a30))); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.4, 10), flat(0xffffff)); g.add(b); World.group.add(g); World.movers.push({ update: t => { g.position.set(x, RES.y + 0.25 + Math.sin(t * 1.3 + x) * 0.18, z); g.rotation.z = Math.sin(t + z) * 0.2; } }); }
  for (let i = 0; i < 26; i++) { const q = srand() * 6.283, r = 0.55 + srand() * 0.2, x = RES.x + Math.cos(q) * RES.rx * r, z = RES.z + Math.sin(q) * RES.rz * r, y = terrainAt(x, z); if (x > 40) continue; for (let k = 0; k < 3; k++) paint(new THREE.ConeGeometry(0.35, 3 + srand() * 3, 4), 0x2f7a4a, x + k * 0.7, y + 1.6, z + (k % 2), 0, srand() * 0.3 - 0.15); }

  /* woods round the edge */
  for (let i = 0; i < 118; i++) {
    const u = i / 118 * 4, s = u | 0, q = u - s, j = srand();
    const [x, z] = s === 0 ? [-(148 + j * 26), lerp(-262, 164, q)] : s === 1 ? [148 + j * 26, lerp(-262, 164, q)] : s === 2 ? [lerp(-150, 150, q), -(254 + j * 16)] : [lerp(-150, 150, q), 158 + j * 12];
    if (s === 3 && Math.abs(x) < 24) continue;
    pine(x, z, 26 + srand() * 16);
  }
  for (const [x, z, k] of [[-104, -108, 30], [108, -108, 32], [-128, -124, 28], [130, 112, 30], [-120, 118, 32], [86, 128, 26], [96, -170, 30], [112, -190, 34], [-136, -170, 32], [70, -236, 30]]) pine(x, z, k);

  /* sky life: clouds that drift, birds, butterflies */
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283, r = 250 + srand() * 60, y = 95 + srand() * 60, k = 70 + srand() * 50;
    const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false })); c.scale.set(k, k * 0.45, 1); World.group.add(c); World.clouds.push(c);
    World.movers.push({ update: t => { const b = a + t * 0.006; c.position.set(Math.cos(b) * r, y, -50 + Math.sin(b) * r); } });
  }
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Group(), wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.7).rotateX(-Math.PI / 2).translate(s, 0, 0), new THREE.MeshBasicMaterial({ color: 0x30303a, side: THREE.DoubleSide })); b.add(w); return w; }); World.group.add(b);
    World.movers.push({ update: t => { const a = t * 0.16 + i * 0.35, r = 70 + i * 6; b.position.set(Math.cos(a) * r, 62 + Math.sin(t * 0.5 + i) * 4, -30 + Math.sin(a) * r); b.rotation.y = -a; wings.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * Math.sin(t * 9 + i) * 0.6; }); } });
  }
  for (const [x, z, hex] of [[-18, -66, 0xffe14a], [16, -65, 0xff9ad0], [92, 14, 0xffffff], [20, -68, 0x9ad0ff]]) {
    const b = new THREE.Group(), wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5).rotateX(-Math.PI / 2).translate(s * 0.2, 0, 0), new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide })); b.add(w); return w; }); World.group.add(b);
    World.movers.push({ update: t => { b.position.set(x + Math.sin(t * 0.7 + z) * 4, 3.4 + Math.sin(t * 2.3 + x) * 0.8, z + Math.cos(t * 0.9 + x) * 2); b.rotation.y = t; wings.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * Math.sin(t * 16) * 0.9; }); } });
  }
  /* caps for whoever turns the whole street over */
  capLine(34, -144, 15, -160.5, 6); capLine(-120, 49.6, -104, 49.6, 5); capLine(63, 40, 70, 40, 3); capLine(-60, 90, -60, 110, 4); capLine(54, 92, 74, 92, 4); capLine(90, -24, 90, -16, 2); capLine(90, 10, 90, 18, 2); capLine(-40, -104, -40, -64, 6, 4.2); capLine(-89, 0, -89, 18, 4); capLine(90, -5, 90, 3, 3); capLine(lerp(POOL[0], POOL[1], 0.15), (POOL[2] + POOL[3]) / 2, lerp(POOL[0], POOL[1], 0.85), (POOL[2] + POOL[3]) / 2, 7, -3);
  manhole(); truckGate(26, -22); caveMouth(); drainGate();
  if (World.night) Dusk.plug();
  flushStatics();
}

/* ---------- level 1: Trailer Park & Scrapyard ---------- */
function buildLevel() {
  World = newWorld(); World.level = 1;
  World.terrain = hillHeight; World.holes = PITS;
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
  // broken gangway to the Bruiser's roof: one ordinary jump across the gap
  for (const [z, d] of [[-18.95, 3.1], [-13.2, 2.4]]) { block(-7.5, 14, z, 3.4, 0.5, d, TX.wood, { tile: 3, grind: false }); for (const s of [-1.55, 1.55]) deco(boxGeo(0.14, 0.3, d), TX.rust, -7.5 + s, 14.6, z); }

  /* --- house trailer and porch --- */
  const trailer = (x, z) => {
    block(x, 0, z, 14, 4.5, 8, TX.trailer, { tile: 6, grind: false }); for (const k of [-4.3, 4.3]) ledgeLine(x - 7.3, z + k, x + 7.3, z + k, 4.7); for (const k of [-7.3, 7.3]) ledgeLine(x + k, z - 4.3, x + k, z + 4.3, 4.7);
    deco(boxGeo(14.6, 0.3, 8.6), TX.tin, x, 4.55, z);
    block(x, 0, z + 7, 14, 1.2, 6, TX.wood, { grind: false });
    block(x, 0, z + 10.4, 6, 0.8, 0.8, TX.wood); block(x, 0, z + 11.2, 6, 0.4, 0.8, TX.wood);
    for (const dx of [-6.7, -3, 3, 6.7]) deco(boxGeo(0.25, 2.6, 0.25), TX.wood, x + dx, 2.5, z + 9.8);
    deco(boxGeo(14.2, 0.2, 0.3), TX.wood, x, 3.8, z + 9.8); ledgeLine(x - 7.1, z + 9.8, x + 7.1, z + 9.8, 3.9);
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
  for (const [x, z, s] of [[-64, -74, 3], [-82, -60, 2.4], [-52, -70, 2], [-70, -90, 2.6], [-90, -30, 2], [-58, -52, 1.8]]) block(x, terrainAt(x, z) - 0.6, z, s * 1.6, s, s * 1.3, TX.scrap, { tile: 3, grind: false });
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
  buildRepo();
  flushStatics();
}
