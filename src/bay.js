/* =====================================================================
   LIGHTHOUSE BAY: the last minute of a sunset, a ring of cliffs, and deep water.
   Nothing in the hub tells you how to get here.
   Angles are measured from the mouth of the bay, which looks at the sun (-z).
   ===================================================================== */
const mix3 = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
const ramp3 = (stops, e) => { for (let i = 1; i < stops.length; i++) if (e <= stops[i][0]) return mix3(rgb(stops[i - 1][1]), rgb(stops[i][1]), smooth((e - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]))); return rgb(stops[stops.length - 1][1]); };
const baySky = canvasTex(512, 256, g => { // fire on one side, night on the other, all in one picture
  const im = g.createImageData(512, 256), day = [[0, 0xff9a50], [0.05, 0xff6638], [0.15, 0xd83046], [0.34, 0x8c2866], [0.6, 0x3c1c58], [1, 0x120e2e]], night = [[0, 0x74386a], [0.1, 0x47295f], [0.32, 0x201c4c], [1, 0x070920]];
  for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) {
    const e = Math.max(0, 1 - y / 128), d = Math.abs(((x / 512 - 0.75) % 1 + 1.5) % 1 - 0.5) * 2, c = mix3(ramp3(day, e), ramp3(night, e), smooth(d * 1.3 - 0.12)), i = (y * 512 + x) * 4;
    const glow = Math.exp(-((d * 5) ** 2) - (e * 5) ** 2) * 42; im.data[i] = c[0] + glow; im.data[i + 1] = c[1] + glow * 0.75; im.data[i + 2] = c[2] + glow * 0.3; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 46; i++) { // long thin clouds, lit from below
    const x = 384 + (srand() + srand() - 1) * 170, y = 76 + srand() * 42, w = 14 + srand() * 46, a = 1 - Math.abs(x - 384) / 190;
    g.fillStyle = `rgba(90,24,70,${0.3 * a})`; g.beginPath(); g.ellipse(x, y - 1.3, w, 1.7, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,${120 + srand() * 60 | 0},84,${0.42 * a})`; g.beginPath(); g.ellipse(x + 3, y, w * 0.85, 0.9, 0, 0, 7); g.fill();
  }
});
TX.auroraA = canvasTex(256, 64, g => { for (let x = 0; x < 256; x++) { const q = x / 256 * 6.283, k = 0.42 + 0.3 * Math.sin(q * 3 + 1) + 0.18 * Math.sin(q * 11) + 0.12 * Math.sin(q * 29 + 2), l = g.createLinearGradient(0, 0, 0, 64), a = clamp(k, 0.04, 1); l.addColorStop(0, 'rgba(150,60,220,0)'); l.addColorStop(0.35, `rgba(120,90,230,${a * 0.35})`); l.addColorStop(0.72, `rgba(60,240,170,${a * 0.8})`); l.addColorStop(0.9, `rgba(120,255,190,${a})`); l.addColorStop(1, 'rgba(60,255,170,0)'); g.fillStyle = l; g.fillRect(x, 0, 1, 64); } });
TX.glint = canvasTex(64, 256, g => { for (let i = 0; i < 420; i++) { const y = srand() * 256, w = 3 + srand() * 13, x = 32 + (srand() + srand() + srand() - 1.5) * 34; g.fillStyle = `rgba(255,${140 + srand() * 80 | 0},90,${0.2 + srand() * 0.6})`; g.fillRect(x - w / 2, y, w, 1.4); } });
TX.shaft = canvasTex(32, 64, g => { const im = g.createImageData(32, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.sin((x + 0.5) / 32 * Math.PI) ** 2 * smooth(y / 12) * (1 - y / 64) ** 1.3; } g.putImageData(im, 0, 0); }, false);
TX.seaRock = canvasTex(64, 64, g => { speckle(g, 64, 64, '#a89aa4', ['#968892', '#b8aab2', '#857884', '#c4b8bc'], 520, 3); for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(70,52,72,.2)'; g.fillRect(0, i * 9 + srand() * 5, 64, 1 + srand() * 2); } });

/* ---------- the shape of it ---------- */
const BAY = { mouth: 0.4, len: 45, water: -0.4, tide0: 98, tide1: 138, light: [80, -104], top: 43, hole: [12, -26], ship: [-36, -58] };   // half the opening (45 degrees in all), the straight stretch in the middle, sea level, where the current starts and wins
const bayZ = z => z > 0 ? z : z > -BAY.len ? 0 : z + BAY.len;                                       // two half circles with a straight stretch between them
const bayTurn = (x, z) => Math.atan2(x, -bayZ(z)), bayRad = (x, z) => Math.hypot(x, bayZ(z));
const bayShore = a => 75 + 4 * Math.sin(a * 3 + 1) + 2.4 * Math.sin(a * 7);
const bayWall = a => 126 + 4 * Math.sin(a * 5 + 2) + 2.5 * Math.sin(a * 11);
const along = (t, p) => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };
const COVE = [[-46, 9], [-26, 4.6], [-12, 2.2], [0, 0], [10, -3], [22, -8], [30, -11], [42, -26], [75, -31]], STEEP = [[-46, 12], [-8, 9.5], [-3, 6], [0, 0], [3, -6], [14, -10], [19, -24], [75, -31]], SHELF = [[-46, 12], [-34, 9], [-17, 1.9], [0, 0.7], [2.5, -1], [5, -5], [14, -10], [19, -24], [75, -31]];
// the walk up the ridge: x, z, height
const RIDGE = [[44, 76, 3], [70, 59, 7], [98, 40, 13], [106, 28, 14], [107, 21, 20], [92, 4, 24], [87, -12, 25.5], [87, -26, 27], [104, -42, 32], [92.5, -52, 35.6], [90.5, -58, 36], [90.5, -84, 38.5], [88, -91, 42], [80, -98, 43]];
const curveOf = (pts, n) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], 0, p[1])), false, 'centripetal'), m = pts.length - 1, out = []; for (let i = 0; i <= m * n; i++) { const p = c.getPoint(i / (m * n)), k = Math.min(m - 1, i / n | 0); out.push([p.x, p.z, lerp(pts[k][2], pts[k + 1][2], i / n - k)]); } return out; };
const RIDGELINE = curveOf(RIDGE, 6);   // the same walk without corners
const TIDEPOOLS = [[-84, 24, 5], [-86, 4, 6], [-82, -16, 4.6]];
const CUTS = [{ z: -12, w: 7.5, x: 109, y: -7 }, { z: -70.5, w: 10.5, x: 116, y: -7, s: 18 }, { z: 42, w: 6, x: -110, y: -6 }];   // where the sea has bitten into the land: under the stacks, under the bridge, and the cave in the west
const bayHeight = (x, z) => { const h = bayGrid(x, z), r = bayRad(x, z), a = bayTurn(x, z), w = bayWall(a); return h + (r > w ? 100 * smooth((r - w) / 10) * smooth((Math.abs(a) - BAY.mouth) / 0.13) : 0); };
function bayLand(x, z) { // without the wall
  const r = bayRad(x, z), a = bayTurn(x, z), q = Math.abs(a), d = Math.max(-46, bayShore(a) - r), m = smooth((q - BAY.mouth) / 0.13), cove = smooth((q - 2.62) / 0.2), west = a < 0 ? smooth((2.35 - q) / 0.25) * smooth((q - 1.1) / 0.25) : 0;
  const rock = lerp(along(d, STEEP), along(d, SHELF), west); let h = lerp(-32 - Math.max(0, r - 74) * 0.12, lerp(rock, along(d, COVE), cove), r < 40 ? 1 : m);
  if (x > 20 && z < 90) { // the ridge: rock down to the bay on one side, broken rock up to the wall on the other
    let best = 1e9, H = 0, out = 0; for (let i = 1; i < RIDGELINE.length; i++) { const A = RIDGELINE[i - 1], B = RIDGELINE[i], dx = B[0] - A[0], dz = B[1] - A[1], t = clamp(((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz), 0, 1), px = A[0] + dx * t, pz = A[1] + dz * t, e = Math.hypot(x - px, z - pz); if (e < best) { best = e; H = lerp(A[2], B[2], t); out = r - bayRad(px, pz); } }
    const f = Math.max(0, best - 5.2), far = f * f / (f + 1.2); H += out > 0 ? Math.min(9, far * 1.5) * (0.8 + 0.2 * Math.sin(x * 0.4 + z * 0.3)) : -far * 2.3;
    H = Math.max(H, BAY.top - Math.max(0, Math.hypot(x - BAY.light[0], z - BAY.light[1]) - 15) * 2.3);
    if (Math.hypot(x - BAY.light[0], z - BAY.light[1]) < 15) H = BAY.top;                              // flat, for the lighthouse
    h = Math.max(h, H * Math.min(1, m * 1.5) - (1 - m) * 40);
  }
  for (const [px, pz, pr] of TIDEPOOLS) h -= 3.6 * smooth((pr - Math.hypot(x - px, z - pz)) / 3);
  for (const c of CUTS) if (x * c.x > 0) h = Math.min(h, c.y + Math.max(0, Math.abs(z - c.z) - c.w, Math.abs(x) - Math.abs(c.x)) * (c.s || 12));
  h = lerp(h, -30, smooth((17 - Math.abs(x - BAY.ship[0])) / 6) * smooth((33 - Math.abs(z - BAY.ship[1])) / 7));   // a level bed for the wreck
  h -= 34 * smooth((1.3 - Math.hypot((x - BAY.hole[0]) / 25, (z - BAY.hole[1]) / 19)) / 0.6);       // and this goes all the way down
  h += 0.9 * Math.sin(x * 0.17) * Math.cos(z * 0.21) * smooth((-h - 5) / 8);
  return h;
}
// He stands on exactly the triangles you see: both come out of this grid.
const GRID = { s: 3, x0: -49, x1: 49, z0: -90, z1: 48, h: null };
function gridFill() { if (GRID.h) return; const w = GRID.x1 - GRID.x0 + 1, d = GRID.z1 - GRID.z0 + 1; GRID.w = w; GRID.h = new Float32Array(w * d); for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) GRID.h[k * w + i] = bayLand((i + GRID.x0) * GRID.s, (k + GRID.z0) * GRID.s);
  // weather the broken rock behind the ridge, but not the path itself nor the places where the sea has cut in
  const spots = []; for (let k = 1; k < d - 1; k++) for (let i = 1; i < w - 1; i++) { const x = (i + GRID.x0) * GRID.s, z = (k + GRID.z0) * GRID.s; if (x < 24 || GRID.h[k * w + i] < 2 || CUTS.some(c => c.x > 0 && Math.abs(z - c.z) < c.w + 4) || Math.hypot(x - BAY.light[0], z - BAY.light[1]) < 17 || RIDGELINE.some(p => Math.hypot(p[0] - x, p[1] - z) < 6.5)) continue; spots.push(k * w + i); }
  for (let n = 0; n < 3; n++) { const was = GRID.h.slice(); for (const s of spots) GRID.h[s] = was[s] * 0.4 + (was[s - 1] + was[s + 1] + was[s - w] + was[s + w]) * 0.15; }
}
function bayGrid(x, z) {
  const S = GRID.s, u = clamp(x / S - GRID.x0, 0, GRID.x1 - GRID.x0 - 0.001), v = clamp(z / S - GRID.z0, 0, GRID.z1 - GRID.z0 - 0.001), i = u | 0, k = v | 0, a = u - i, b = v - k, H = GRID.h, n = k * GRID.w + i, p = H[n], q = H[n + GRID.w + 1];
  return a > b ? p + (H[n + 1] - p) * a + (q - H[n + 1]) * b : p + (H[n + GRID.w] - p) * b + (q - H[n + GRID.w]) * a;
}
function bayGround() {
  gridFill(); const ch = new Map(), S = GRID.s, w = GRID.w, d = GRID.z1 - GRID.z0 + 1, H = (i, k) => GRID.h[clamp(k, 0, d - 1) * w + clamp(i, 0, w - 1)];
  // How rocky each spot is, softened, so grass and stone meet along a curve and not along the edges of triangles.
  let steep = new Float32Array(w * d); const nor = [];
  for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) { const gx = (H(i + 1, k) - H(i - 1, k)) / (2 * S), gz = (H(i, k + 1) - H(i, k - 1)) / (2 * S), l = Math.hypot(gx, 1, gz); nor.push([-gx / l, 1 / l, -gz / l]); steep[k * w + i] = clamp((0.79 - 1 / l) * 4, -1, 1); }
  for (let n = 0; n < 2; n++) { const was = steep, at = (i, k) => was[clamp(k, 0, d - 1) * w + clamp(i, 0, w - 1)]; steep = new Float32Array(w * d); for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) steep[k * w + i] = (at(i, k) * 4 + (at(i - 1, k) + at(i + 1, k) + at(i, k - 1) + at(i, k + 1)) * 2 + at(i - 1, k - 1) + at(i + 1, k - 1) + at(i - 1, k + 1) + at(i + 1, k + 1)) / 16; }
  { const seen = new Uint8Array(w * d); for (let s = 0; s < w * d; s++) { if (seen[s] || steep[s] >= 0 || GRID.h[s] < 0.3) continue; const patch = [s]; seen[s] = 1; for (let q = 0; q < patch.length; q++) for (const o of [1, -1, w, -w]) { const t = patch[q] + o; if (t >= 0 && t < w * d && !seen[t] && steep[t] < 0 && GRID.h[t] >= 0.3) { seen[t] = 1; patch.push(t); } } if (patch.length < 22) for (const t of patch) steep[t] = 0.12; } }   // no crumbs of lawn stuck to a cliff
  const pt = (i, k) => { const n = k * w + i, x = (i + GRID.x0) * S, z = (k + GRID.z0) * S, y = GRID.h[n], a = Math.abs(bayTurn(x, z)); return [x, y, z, ...nor[n], Math.max(steep[n], (-45 - y) / 4), Math.max(Math.min((2.6 - y) / 2, (a - 2.62) * 6), (-1 - y) / 2), Math.max(0.3 - y, Math.min(2.6 - y, (a - 1) * 20)) / 2]; };
  const split = (poly, f) => { const yes = [], no = []; poly.forEach((A, n) => { const B = poly[(n + 1) % poly.length]; (A[f] > 0 ? yes : no).push(A); if (A[f] > 0 !== B[f] > 0) { const t = A[f] / (A[f] - B[f]), M = A.map((v, m) => v + (B[m] - v) * t); yes.push(M); no.push(M); } }); return [yes, no]; };
  const lay = (tex, poly, where) => {
    if (poly.length < 3) return; const o = chunkOf(ch, tex, where), rock = tex === TX.seaRock, m = poly[0], flat = m[4] > 0.62, side = Math.abs(m[3]) > Math.abs(m[5]);
    for (let q = 2; q < poly.length; q++) for (const p of [poly[0], poly[q - 1], poly[q]]) { const dp = clamp(-p[1] / 62, 0, 1), warm = (p[1] > 0 ? 1 : 0) * clamp(-p[5] * 0.8 - p[3] * 0.25, 0, 1) * 0.5, n = (tex === TX.lawn ? 0.66 : 1) * (0.92 + 0.08 * Math.sin(p[0] * 1.3 + p[2] * 0.9));
      o.pos.push(p[0], p[1], p[2]); o.nor.push(p[3], p[4], p[5]); rock ? flat ? o.uv.push(p[0] / 9, p[2] / 9) : o.uv.push((side ? p[2] : p[0]) / 9, p[1] / 9) : o.uv.push(p[0] / 8, p[2] / 8); o.col.push(n * (0.82 + warm) * (1 - 0.72 * dp), n * (0.74 + warm * 0.4) * (1 - 0.42 * dp), n * 0.86 * (1 - 0.1 * dp)); }
  };
  for (let i = 0; i < w - 1; i++) for (let k = 0; k < d - 1; k++) {
    const x = (i + GRID.x0 + 0.5) * S, z = (k + GRID.z0 + 0.5) * S, r = bayRad(x, z), a = Math.abs(bayTurn(x, z)); if (r > 141 && a > 0.62) continue; if (r > bayWall(bayTurn(x, z)) + 9 && a > BAY.mouth + 0.1) continue;   // from here on it is the cliff's business
    const v = [pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1)], where = Math.floor(i / 25) + ',' + Math.floor(k / 26);
    for (const t of [[0, 2, 1], [0, 3, 2]]) { const [rock, rest] = split(t.map(j => v[j]), 6), [sand, dry] = split(rest, 7), [low, lawn] = split(dry, 8); lay(TX.seaRock, rock, where); lay(TX.sand, sand, where); lay(TX.seaRock, low, where); lay(TX.lawn, lawn, where); }
  }
  groundMeshes(ch); bayTrail();
}
// a worn track from the beach to the lighthouse, laid on the ground with soft edges
function bayTrail() {
  const nor = [], line = curveOf([[10, 88, 0], [26, 83, 0], ...RIDGE.slice(0, -1), [84, -95, 43]], 14), pos = [], uv = [], col = [], idx = [], N = 6; let run = 0, was = 0;
  line.forEach(([x, z, y], i) => {
    const A = line[Math.max(0, i - 1)], B = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l, half = 1.9 + 0.35 * Math.sin(i * 0.31) + 0.2 * Math.sin(i * 0.83); if (i) run += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
    const h = bayGrid(x, z), next = bayGrid(B[0], B[1]), ok = Math.abs(next - h) / Math.max(0.3, Math.hypot(B[0] - x, B[1] - z)) < 0.95 && (h > y - 1.4 || z > 78) && i > 1 && i < line.length - 2, base = pos.length / 3;
    for (let k = 0; k <= N; k++) { const s = (k / N * 2 - 1) * half, X = x + nx * s, Z = z + nz * s, e = 1 - Math.abs(k / N * 2 - 1); pos.push(X, bayGrid(X, Z) + 0.05, Z); { const gx = (bayGrid(X + 1, Z) - bayGrid(X - 1, Z)) / 2, gz = (bayGrid(X, Z + 1) - bayGrid(X, Z - 1)) / 2, q = Math.hypot(gx, 1, gz); nor.push(-gx / q, 1 / q, -gz / q); } uv.push(s / 4, run / 4); col.push(0.86, 0.7, 0.72, ok ? smooth(e * 1.7) * 0.92 : 0); }
    if (ok && was) for (let k = 0; k < N; k++) { const p = base - N - 1 + k, q = base + k; idx.push(p, q, p + 1, p + 1, q, q + 1); } was = ok;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.dirt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.receiveShadow = true; World.group.add(m);
}
// the wall: out of the mist on one side, all the way round, and back into the mist on the other
function bayCliffs() {
  const L = BAY.len, line = [], n = 76, arm = 15, end = Math.PI * 2 - BAY.mouth - 0.06, a0 = BAY.mouth + 0.06;
  for (let i = arm; i > 0; i--) { const t = i / arm, r = 132 + 300 * t; const x = lerp(62, 104, t) + 7 * Math.sin(i * 1.3); line.push([Math.asin(x / r), r, lerp(70, 40, t) + 5 * Math.sin(i * 1.1), -L]); }
  for (let i = 0; i <= n; i++) { const a = lerp(a0, end, i / n), s = Math.min(i, n - i); const top = lerp(70, 46, smooth(s / 22)) + 6 * Math.sin(a * 4) + 5 * Math.sin(a * 9 + 1) + (i % 3 - 1) * 3, was = line[line.length - 1]; if (was[3] !== (Math.cos(a) > 0 ? -L : 0)) for (let k = 1; k < 7; k++) line.push([a, bayWall(a) + 1 + 2 * Math.sin(k * 2.1), top + 4 * Math.sin(k * 1.9), Math.cos(a) > 0 ? -L * k / 7 : -L * (1 - k / 7)]); line.push([a, bayWall(a) + 1, top, Math.cos(a) > 0 ? -L : 0]); }
  for (let i = 1; i <= arm; i++) { const t = i / arm, r = 132 + 300 * t; const x = lerp(62, 112, t) + 7 * Math.sin(i * 1.5 + 1); line.push([Math.PI * 2 - Math.asin(x / r), r, lerp(70, 36, t) + 5 * Math.sin(i * 0.9 + 2), -L]); }
  const rows = [-36, 0, 14, 30, 48, 66, 84, 100], H = [], N = line.length, face = (P, Q, cols, tex) => { // P,Q rows of points, wound to look inward
    const g = { pos: [], nor: [], uv: [], col: [] }; for (let i = 0; i < P.length - 1; i++) for (const t of [[P[i], Q[i], Q[i + 1]], [P[i], Q[i + 1], P[i + 1]]]) { const u = new V3().subVectors(t[1], t[0]), w = new V3().subVectors(t[2], t[0]), m = u.cross(w).normalize(); if (m.dot(new V3(-t[0].x, 40, -t[0].z)) < 0) m.negate(); const lit = clamp(-m.z * 0.9 + 0.12, 0, 1); for (const p of t) { g.pos.push(p.x, p.y, p.z); g.nor.push(m.x, m.y, m.z); g.uv.push((p.u || 0) / 16, p.y / 16); const c = cols(p.y, lit); g.col.push(...c); } }
    const geo = new THREE.BufferGeometry(); for (const [k, v, q] of [['position', g.pos, 3], ['normal', g.nor, 3], ['uv', g.uv, 2], ['color', g.col, 3]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, q)); return geo; };
  const stone = (y, lit) => { const b = 0.82 + 0.14 * Math.sin(y * 0.55) , d = y < 0 ? 0.55 : 1; return [b * lerp(0.5, 1.5, lit) * d, b * lerp(0.42, 0.86, lit) * d, b * lerp(0.62, 0.7, lit)]; };
  const spots = rows.map((y, j) => line.map(([a, r, top, dz], i) => { const t = Math.max(0, y) / 100, o = r + t * 9 + (j ? 3.4 : 0) + (j % 2 ? 2 : 0) * Math.sin(i * 2.7 + j) + 2 * Math.sin(i * 1.3 + j * 2.1); return new V3(Math.sin(a) * o, y < 0 ? y : t * top, dz - Math.cos(a) * o); }));
  let walked = 0; line.forEach((l, i) => { if (i) walked += Math.hypot(spots[0][i].x - spots[0][i - 1].x, spots[0][i].z - spots[0][i - 1].z); spots.forEach(q => { q[i].u = walked; }); });
  spots.push(line.map(([a, r, top, dz]) => new V3(Math.sin(a) * (r + 34), top * 0.86, dz - Math.cos(a) * (r + 34))));
  const mat = new THREE.MeshLambertMaterial({ map: TX.seaRock, vertexColors: true, side: THREE.DoubleSide });
  for (let c = 0; c < N - 1; c += 18) { const parts = []; for (let j = 0; j < spots.length - 1; j++) parts.push(face(spots[j].slice(c, c + 19), spots[j + 1].slice(c, c + 19), stone)); World.group.add(new THREE.Mesh(THREE.mergeGeometries(parts), mat)); parts.forEach(p => p.dispose()); }
  // mountains behind, with the last light on their tips
  const far = []; for (let i = 0; i <= 54; i++) { const a = lerp(0.62, Math.PI * 2 - 0.62, i / 54), k = Math.sin((i / 54) * Math.PI); far.push([a, 205 + 16 * Math.sin(i * 2.3), (i % 2 ? 1 : 0.62) * (58 + 34 * k + 16 * Math.sin(i * 1.9))]); }
  const peak = (y, lit) => { const k = smooth((y - 58) / 44); return [lerp(0.3, 1.35, k * (0.35 + lit)), lerp(0.24, 0.66, k * (0.35 + lit)), lerp(0.46, 0.68, k)]; }, F = [0, 0.55, 1].map(t => far.map(([a, r, h], i) => new V3(Math.sin(a) * (r + t * 22), 20 + t * h, -Math.cos(a) * (r + t * 22) - (Math.cos(a) > 0 ? L : L * smooth(Math.cos(a) * 3 + 1)))));
  World.group.add(new THREE.Mesh(THREE.mergeGeometries([face(F[0], F[1], peak), face(F[1], F[2], peak)]), mat));
}
function bayHeavens() { // everything that hangs in the sky goes where the lens goes
  const T = World.dome = new THREE.Group(); World.group.add(T); World.clouds.push(T);
  const p = [], c = []; for (let i = 0; i < 620; i++) { let x, y, z; do { x = srand() * 2 - 1; y = srand(); z = srand() * 2 - 1; } while (Math.hypot(x, y, z) > 1 || Math.hypot(x, y, z) < 0.2 || y < 0.08 || srand() > 0.62 + z * 0.6 + y * 0.3); const l = 385 / Math.hypot(x, y, z), b = 0.35 + srand() * 0.65; p.push(x * l, y * l, z * l); c.push(b, b * (0.88 + srand() * 0.12), b); }
  for (const [s, a, b] of [[1.6, 0, 520], [3, 520, 620]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.slice(a * 3, b * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.slice(a * 3, b * 3), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: s, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = -3; T.add(m); }
  const S = (map, col, x, y, s, o) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, fog: false, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); q.position.set(x, y, -384); q.scale.set(s, s, 1); q.renderOrder = -2; T.add(q); return q; };
  const half = canvasTex(64, 64, g => { g.beginPath(); g.rect(0, 0, 64, 34); g.clip(); const l = g.createLinearGradient(0, 4, 0, 34); l.addColorStop(0, '#fff0b0'); l.addColorStop(1, '#ff8038'); g.fillStyle = l; g.beginPath(); g.arc(32, 40, 28, 0, 7); g.fill(); }, false);   // most of it has gone already
  S(haloTex, 0xff4a28, 0, 4, 330, 0.45); S(haloTex, 0xff9a50, 0, 2, 120, 0.5); { const q = S(half, 0xffffff, 0, 1, 58, 1); q.material.blending = THREE.NormalBlending; }
  World.lights = []; for (const [r, y, h, a0, a1, o, sp] of [[330, 74, 110, 0.12, 0.62, 0.5, 0.006], [350, 112, 140, 0.36, 0.92, 0.42, -0.0045], [340, 150, 90, 0.2, 0.8, 0.26, 0.009]]) {
    const g = new THREE.PlaneGeometry(1, 1, 48, 1), q = g.attributes.position, fadeEnds = []; for (let i = 0; i < q.count; i++) { const t = q.getX(i) + 0.5, top = q.getY(i) > 0, a = Math.PI * lerp(a0, a1, t) , w = r + 26 * Math.sin(t * 13 + r) ; q.setXYZ(i, Math.cos(a) * w * 0.94, y + 26 * Math.sin(t * 7 + r) + (top ? h : 0), Math.sin(a) * w * 0.94); fadeEnds.push(...[0, 0, 0].fill(smooth(Math.sin(t * Math.PI) * 1.6))); } g.setAttribute('color', new THREE.Float32BufferAttribute(fadeEnds, 3));
    const tex = TX.auroraA.clone(); tex.needsUpdate = true; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, opacity: o, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = -2; T.add(m); World.lights.push({ m, sp, o });
  }
}
function buildBay() {
  seed = 7007; World = newWorld(); const W = World; Object.assign(W, { level: 6, mood: 'bay', cell: 200, cliffs: true, spawnYaw: Math.PI, terrain: bayHeight, kill: p => p.y < -110, edge: { x0: -900, x1: 900, z0: -240, z1: 900, w: 50 } });      // edge: the way out to sea, for anyone flying
  W.spawn.set(0, 92, 20); bayGround(); bayCliffs(); bayHeavens();
  W.sea = waterSheet(new THREE.PlaneGeometry(1100, 1100), 0, BAY.water, 0, 22, 0xb06a92, 0.9); W.sea.position.y = BAY.water;
  { const g = new THREE.RingGeometry(150, 620, 40, 1).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x3c4a72 })); m.position.y = -48; W.group.add(m); }   // the ocean floor goes on
  { const g = new THREE.PlaneGeometry(1, 1, 1, 12).rotateX(-Math.PI / 2), q = g.attributes.position, c = []; for (let i = 0; i < q.count; i++) { const k = smooth((0.5 - q.getZ(i)) * 5) * smooth((q.getZ(i) + 0.5) * 6 + 0.4); c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); W.glint = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TX.glint, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.75 })); W.glint.scale.set(58, 1, 380); W.glint.renderOrder = 2; W.group.add(W.glint); W.clouds.push(W.glint); }
  W.waters.push({ inside: (x, z) => bayHeight(x, z) < BAY.water, y: BAY.water, deep: true, fog: 0x14607c, far: 92, flow: (x, z) => { const v = bayZ(z), r = Math.hypot(x, v), k = smooth((r - BAY.tide0) / (BAY.tide1 - BAY.tide0)) * 11; return r > 1 ? { x: -x / r * k, z: -v / r * k } : { x: 0, z: 0 }; } });
  // near the open sea the water takes him by the shoulders and turns him round
  W.tide = (P, dt) => { const v = bayZ(P.pos.z), r = Math.hypot(P.pos.x, v), k = smooth((r - BAY.tide0) / (BAY.tide1 - BAY.tide0 - 14)); if (!k) return; const d = angDiff(Math.atan2(-P.pos.x, -v), P.yaw), side = Math.abs(d) > 2.9 ? (W.turnSide = W.turnSide || (P.pos.x > 0 ? 1 : -1)) : (W.turnSide = Math.sign(d)); if (Math.abs(d) > 0.25) P.yaw += side * Math.min(1, Math.abs(d)) * k * 3.4 * dt; };
  // under water: shafts of the last light, and specks that glow where it is dark
  W.shafts = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 12 + i * 5, m = new THREE.Mesh(new THREE.PlaneGeometry(8 + srand() * 8, 46), new THREE.MeshBasicMaterial({ map: TX.shaft, color: 0xffd0a8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(Math.sin(a) * r, -23, Math.cos(a) * r); m.rotation.set(0.16, a, 0.2); m.renderOrder = 2; W.group.add(m); W.shafts.push(m); }
  { const p = []; for (let i = 0; i < 420; i++) { const a = srand() * 6.283, r = Math.sqrt(srand()) * (i < 170 ? 24 : 66), x = Math.sin(a) * r + (i < 170 ? BAY.hole[0] : 0), z = Math.cos(a) * r + (i < 170 ? BAY.hole[1] : -srand() * BAY.len); p.push(x, i < 170 ? -36 - srand() * 27 : -3 - srand() * 26, z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); W.specks = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8affea, size: 0.28, transparent: true, opacity: 0.75, depthWrite: false })); W.specks.frustumCulled = false; W.group.add(W.specks); }
  // banks of mist lying on the water beyond the mouth
  W.haze = []; for (const [x, y, z, w, h, o] of [[-60, 6, -285, 190, 46, 0.5], [70, 8, -315, 220, 54, 0.5], [0, 4, -375, 380, 44, 0.45], [-95, 20, -375, 170, 100, 0.5], [105, 20, -385, 170, 100, 0.5]]) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xf07a58, transparent: true, opacity: o, depthWrite: false, fog: false })); q.position.set(x, y, z); q.scale.set(w, h, 1); W.group.add(q); W.clouds.push(q); W.haze.push(q); q.userData.x = x; }
  bayRocks(); lighthouse(); wreck(); bayLife();
  sign(6, bayHeight(6, 84) + 2.6, 84, ['LIGHTHOUSE BAY', starsIn(6) + ' / 6 LIDS'], 7, Math.PI); paint(boxGeo(0.35, 3, 0.35, 0), 0x6a4526, 6, bayHeight(6, 84) + 1.1, 84.25);
  flushStatics();
  W.arrive = () => { const P = Player; P.set('air'); P.jumpType = 'fall'; P.airT = 0; P.vel.set(0, -3, 0); W.falling = true; Cam.pitch = 0.1; Cam.yaw = Math.PI; Cam.idle = 0; };
}
const MIST = { sun: new THREE.Color(0xe0644c), dark: new THREE.Color(0x4c2c60), reef: new THREE.Color(0x2a7f92), deep: new THREE.Color(0x04142e) };
function stepBay(dt, playing) {
  const P = Player, W = World, t = Game.time, c = camera.position;
  if (W.falling) { P.vel.y = Math.max(P.vel.y, -25); if (P.state === 'swim' || P.state === 'ground') W.falling = false; }
  W.dome.position.set(c.x, c.y > 0 ? c.y * 0.32 : 0, c.z); W.haze.forEach((q, i) => { q.position.x = q.userData.x + Math.sin(t * 0.05 + i * 2) * 14; }); W.glint.position.set(c.x * 0.96, BAY.water + 0.06, c.z - 202); TX.glint.offset.y = t * 0.012 % 1; TX.water.offset.set(Math.sin(t * 0.21) * 0.2, t * 0.014 % 1);
  for (const l of W.lights) { l.m.material.map.offset.x = t * l.sp % 1; l.m.material.opacity = l.o * (0.75 + 0.25 * Math.sin(t * 0.5 + l.o * 40)); }
  W.shafts.forEach((m, i) => { m.visible = !!Mood.under; m.material.opacity = 0.24 + 0.12 * Math.sin(t * 0.6 + i * 1.7); }); W.specks.visible = !!Mood.under; W.sea.material.emissive.set(Mood.under ? 0x2c6c7c : 0); W.specks.position.y = Math.sin(t * 0.3) * 0.8;
  stepDeep(dt, playing); stepWind(dt, playing);
  const f = scene.fog; if (Mood.under) { f.color.lerpColors(MIST.reef, MIST.deep, smooth(-c.y / 58)); if (scene.background) scene.background.copy(f.color); f.far = lerp(98, 60, smooth(-c.y / 58)); }
  else f.color.lerpColors(MIST.sun, MIST.dark, smooth(0.5 - Math.cos(Cam.yaw) * -0.62));                       // the mist is lit from the sea side
}

/* ---------- the way in ----------
   Any water in the hub. Falling in does nothing; showing off is counted, and nobody says what for. */
const PLAIN = ['', 'single', 'fall', 'bounce', 'burn', 'flush', 'jet'];
const digit = {};
function secretDip(w) {
  const P = Player, W = World; if (W.sinking || P.state === 'ground' || (['air', 'wall'].includes(P.state) && PLAIN.includes(P.jumpType)) || P.state === 'hurt' || P.state === 'ragdoll' || P.state === 'eject') return;
  if (W.night) return; W.dips = (W.dips || 0) + 1; if (W.dips > 3) { W.sinking = 0.001; return; }
  ghostCount(W.dips, P.pos.x, w.y, P.pos.z);
}
// A number that nobody explains drifts up out of wherever he did it, with a bell
function ghostCount(n, x, y, z) {
  const W = World; Sound.dip(n); const tex = digit[n] || (digit[n] = canvasTex(128, 128, g => { g.font = 'bold 104px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#6af0ff'; g.shadowBlur = 20; g.fillStyle = '#e8ffff'; for (let i = 0; i < 3; i++) g.fillText(n, 64, 68); }, false)); TX['dip' + n] = tex;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false })), t0 = Game.time; s.renderOrder = 9; W.group.add(s);
  W.movers.push({ update: t => { const k = (t - t0) / 2.6; s.visible = k < 1; if (k >= 1) return; s.position.set(x + Math.sin(k * 5) * 0.4, y + 0.7 + k * 2.4, z); s.scale.setScalar(1.3 + smooth(k * 5) * 0.9); s.material.opacity = Math.min(1, k * 9) * smooth((1 - k) * 2.2); } });
}
function stepSinking(dt) { // no four. White.
  const W = World, f = $('fade'); if (W.sinking === 0.001) { f.style.background = '#fff'; f.style.transition = 'opacity .28s'; f.style.opacity = 1; }
  W.sinking += dt; if (W.sinking > 0.42) Game.load(W.sinkTo || 'bay');
}
// The trees in the hub do the same. A handstand on top of one is counted; to be counted again he has to let go first
function secretStand() {
  const P = Player, W = World; if (W.sinking || P.topped || W.night) return; P.topped = true; W.tops = (W.tops || 0) + 1;
  if (W.tops > 3) { W.sinkTo = 'castle'; W.sinking = 0.001; return; }
  ghostCount(W.tops, P.pole.x, P.pole.y1 + 1.6, P.pole.z);
}
