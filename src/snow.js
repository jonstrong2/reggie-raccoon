
/* ====================== LEVEL: THE SNOW GLOBE ========================
   A 400-wide world under glass. One path winds two and a half times round the mountain.
   Along the path everything is measured in s (laps so far) and u (steps outward from the middle).
   ===================================================================== */
const knit = (a, b) => canvasTex(32, 32, g => { speckle(g, 32, 32, a, [a, b], 40, 1); g.strokeStyle = b; g.lineWidth = 1; for (let x = 0; x < 32; x += 4) for (let y = 0; y < 34; y += 4) { g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 2, y); g.lineTo(x + 4, y - 2); g.stroke(); } });
const frost = (base, cols) => canvasTex(32, 32, g => { speckle(g, 32, 32, base, cols, 190, 4); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 26; i++) g.fillRect(srand() * 32, srand() * 32, 2 + srand() * 3, 1 + srand()); });
const stripes = (a, b) => canvasTex(32, 32, g => { speckle(g, 32, 32, a, [a, '#ece6ee'], 40, 2); g.fillStyle = b; for (let i = -32; i < 64; i += 16) { g.beginPath(); g.moveTo(i, 32); g.lineTo(i + 8, 32); g.lineTo(i + 40, 0); g.lineTo(i + 32, 0); g.fill(); } g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 40; i++) g.fillRect(srand() * 32, srand() * 32, 2, 2); });
const candyTile = (base, dark, light) => canvasTex(32, 32, g => { speckle(g, 32, 32, base, [dark, light, base], 90, 3); g.fillStyle = dark; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 2); for (let x = (y % 16) / 2; x < 32; x += 8) g.fillRect(x, y, 1, 8); } });
Object.assign(TX, {
  snow: canvasTex(64, 64, g => { speckle(g, 64, 64, '#eef3fd', ['#dfe8f8', '#ffffff', '#d3dff4', '#e8ecfb'], 420, 3); g.fillStyle = 'rgba(190,170,235,.10)'; g.fillRect(0, 0, 32, 64); }),
  trail: canvasTex(64, 64, g => { speckle(g, 64, 64, '#d9cfe6', ['#c9bcdc', '#e6def0', '#bdaed2', '#d2c4d8'], 460, 4); g.fillStyle = 'rgba(120,100,160,.25)'; for (let i = 0; i < 12; i++) g.fillRect(srand() * 60, srand() * 60, 3, 5); }),
  ice: canvasTex(64, 64, g => { speckle(g, 64, 64, '#8fd8ee', ['#a8e6f8', '#79c6e2', '#9adcf0'], 170, 5); g.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(srand() * 64, srand() * 64); g.lineTo(srand() * 64, srand() * 64); g.stroke(); } }),
  iceCrack: canvasTex(64, 64, g => { speckle(g, 64, 64, '#a9e2f0', ['#c2f0fa', '#8fcfe2'], 120, 4); g.strokeStyle = '#2f6f96'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + srand() * 0.4; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); g.lineTo(32 + Math.cos(a + 0.35) * 34, 32 + Math.sin(a + 0.35) * 34); g.stroke(); } }),
  crag: canvasTex(64, 64, g => { speckle(g, 64, 64, '#a6a9d8', ['#9799ca', '#b2b5e2', '#a0a3d4'], 260, 5); for (let i = 0; i < 46; i++) { const x = srand() * 64, y = srand() * 64, w = 8 + srand() * 18, c = ['#8285bc', '#c6caf0', '#7478ae', '#bcb4e2'][i % 4]; g.globalAlpha = 0.7; g.fillStyle = c; for (const ox of [-64, 0]) { g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + w, y - w * 0.3); g.lineTo(x + ox + w * 0.9, y - w * 0.3 + 2.5); g.lineTo(x + ox + 2, y + 2.5); g.fill(); } } g.globalAlpha = 1; }),
  igloo: canvasTex(32, 32, g => { speckle(g, 32, 32, '#dcecfa', ['#cbdff2', '#eef6ff'], 80, 3); g.fillStyle = '#93b4d6'; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 1); for (let x = (y % 16) / 2; x < 32; x += 16) g.fillRect(x, y, 1, 8); } }),
  litWin: canvasTex(32, 32, g => { speckle(g, 32, 32, '#ffd264', ['#ffe08a', '#ffc040'], 60, 4); g.fillStyle = '#7a3f2a'; g.fillRect(0, 0, 32, 3); g.fillRect(0, 29, 32, 3); g.fillRect(0, 0, 3, 32); g.fillRect(29, 0, 3, 32); g.fillRect(14, 0, 3, 32); g.fillRect(0, 14, 32, 3); }, false),
  candy: stripes('#fff6fa', '#ff5d86'), candyBlue: stripes('#f6fbff', '#4fa8f0'),
  frosts: [frost('#4fbcae', ['#3da394', '#6bd2c2']), frost('#64a8ea', ['#4c90d4', '#86c0f6']), frost('#a880e8', ['#9068d2', '#c0a0f4']), frost('#ea80b8', ['#d468a2', '#f6a2cc'])],
  yeti: canvasTex(32, 32, g => { speckle(g, 32, 32, '#d6e6fa', ['#b8cdec', '#f0f7ff', '#a6bfe4'], 170, 3); g.fillStyle = '#9db6de'; for (let i = 0; i < 26; i++) g.fillRect(srand() * 32, srand() * 32, 1, 5); }),
  yetiSkin: cloth('#6f9ad8', '#5c86c6'), coal: cloth('#22222c', '#32323e'), carrot: canvasTex(16, 16, g => { speckle(g, 16, 16, '#f58a2c', ['#e2761c', '#ffa04a'], 40, 2); g.fillStyle = '#c86414'; for (let y = 2; y < 16; y += 5) g.fillRect(0, y, 9, 1); }),
  mitten: knit('#e8486c', '#b52c50'), scarf: knit('#4fb0a0', '#2f8a7c'),
  roofPink: candyTile('#d8587c', '#a83a5c', '#ee7c9a'), roofGrape: candyTile('#8060c0', '#5c4298', '#a084dc'), roofMint: candyTile('#46a890', '#2f8270', '#6cc8b0'), roofOrange: candyTile('#dc8040', '#ac5c26', '#f4a060'),
  wallCream: clapboard('#f4dcae', '#cfae78'), wallBlue: clapboard('#a8d8ea', '#76aac2'), wallRose: clapboard('#f0b4c8', '#c88098'), wallLime: clapboard('#d4e4a4', '#a2b874')
});

const GL = { R: 196, x: 0, z: -45, top: 100, T: 2.5, base: 0.5, foot: 126, lake: { x: 112, z: 80, rx: 46, rz: 36 }, hole: [84, 92, 3.6], den: [140, 72, 3.2], S: 2.5, N: 160, grid: null };
const curve = (t, s) => { if (s <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (s <= t[i][0]) { const a = t[i - 1], b = t[i]; return lerp(a[1], b[1], (s - a[0]) / (b[0] - a[0])); } return t[t.length - 1][1]; };
const RISE = [[0, 0], [0.08, 1.5], [0.25, 10], [0.33, 10.5], [0.5, 20], [0.56, 20.5], [0.75, 30], [0.95, 38], [1.03, 38.5], [1.25, 49], [1.5, 59], [1.56, 59.5], [1.75, 70], [2, 80], [2.06, 80.5], [2.3, 94], [2.5, 100]];
const WIDE = [[0, 8], [0.04, 6], [0.22, 6], [0.27, 10], [0.33, 10], [0.37, 6], [0.47, 6], [0.5, 10], [0.56, 10], [0.59, 4], [0.69, 4], [0.72, 6], [0.9, 6], [0.95, 10], [1.03, 10], [1.07, 6], [1.25, 5.5], [1.4, 5.5], [1.5, 10], [1.56, 10], [1.62, 5], [1.7, 4], [1.85, 4], [1.9, 6], [2, 9], [2.07, 9], [2.12, 5.5], [2.5, 6]];
const GAPS = [[0.37, 0.395], [0.86, 0.9], [1.3, 1.345], [2.2, 2.26]], SLICK = [[0.72, 0.84], [2.09, 2.18]];
const pathR = s => s >= GL.T ? 24 : 104 - 32 * s, pathY = s => GL.base + curve(RISE, s), pathW = s => curve(WIDE, s);
// a spot on the path, u units outward of its middle
function onPath(s, u = 0) { const a = s * Math.PI * 2, r = pathR(s) + u; return { x: GL.x + Math.sin(a) * r, y: pathY(s), z: GL.z + Math.cos(a) * r, out: [Math.sin(a), Math.cos(a)], up: [Math.cos(a), -Math.sin(a)], a }; }
// which lap of the path is this spot on? null when it is not on the path at all
function pathAt(x, y, z) {
  const d = Math.hypot(x - GL.x, z - GL.z), f = ((Math.atan2(x - GL.x, z - GL.z) / (Math.PI * 2)) % 1 + 1) % 1;
  for (let n = 0; n < 3; n++) { const s = f + n; if (s < GL.T && Math.abs(y - pathY(s)) < 9 && Math.abs(d - pathR(s)) < pathW(s) + 3) return { s, u: d - pathR(s) }; }
  return null;
}
const lakeE = (x, z) => Math.hypot((x - GL.lake.x) / GL.lake.rx, (z - GL.lake.z) / GL.lake.rz);
// the plain round the mountain: a square grid of heights
function plainAt(x, z) {
  const d = Math.hypot(x - GL.x, z - GL.z), rim = Math.hypot(x, z), e = lakeE(x, z);
  const wild = smooth((d - GL.foot) / 24) * smooth((e - 1.05) / 0.4) * smooth((Math.hypot(x + 34, z - 104) - 46) / 20) * smooth((Math.abs(x) - 12) / 12);
  let h = GL.base + wild * (2.2 + Math.sin(x * 0.07 + 1) * 1.6 + Math.sin(z * 0.06 + x * 0.03) * 1.8);
  if (rim > 172) h += (rim - 172) ** 2 * 0.022 * smooth((e - 1) / 0.35);   // level all along the lake shore
  return h;
}
const lakeAt = (x, z, e) => lerp(plainAt(x, z), -20, smooth((1 - e) / 0.17));   // inside the shore: down from the snow to the lake bed
// how far inside the village roads a spot is (less than 0: off them). Two roads with rounded ends and a rounded crossing
function onRoad(x, z) {
  const strip = (along, across, a, b, half) => half - Math.hypot(across, Math.max(0, a - along, along - b)), wob = (v, k) => Math.sin(v * 0.21 + k) * 0.5 + Math.sin(v * 0.09 + k) * 0.4;
  const p = strip(z, x, 56, 166, 6.45 + wob(z, 1) * clamp((z - 84) / 9, 0, 1)), q = strip(x, z - 102, -37, 57, 6 + wob(x, 3)), k = clamp(5 - Math.abs(p - q), 0, 5);
  return Math.max(p, q) + k * k / 20;
}
// the part of a flat polygon where f is 0 or more. Points are [x, y, z]
function trim(poly, f) {
  const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], a = f(p[0], p[2]), b = f(q[0], q[2]); if (a >= 0) out.push(p); if (a * b < 0) { const t = a / (a - b); out.push(p.map((v, k) => lerp(v, q[k], t))); } }
  return out;
}
// The mountain is made of strips that follow the path: cliff, path, cliff, path... up to the flat top.
// ring() lists where one strip meets the next along a line from the foot (f laps round) to the middle, as r, y pairs.
// Both the picture and the ground Reggie stands on come from it, so they always agree.
const LINE = new Float64Array(40);
const laps = f => f < GL.T % 1 ? 3 : 2;                           // how many times the path passes this side
const tear = s => { let t = 0; for (const [a, b] of GAPS) t = Math.max(t, clamp(Math.min(s - a, b - s) * Math.PI * 2 * pathR(s) / 1.4, 0, 1)); return t; };
function ring(f, N = laps(f)) {
  let k = 0, y0 = GL.base, r0 = Math.min(GL.foot - 0.1, 128 - 32 * f); const put = (r, y) => { LINE[k++] = r; LINE[k++] = y; };
  put(GL.foot, y0); put(r0, y0);
  for (let n = 0; n < N; n++) {
    const s = f + n, r = pathR(s), w = pathW(s), y = pathY(s), t = tear(s), low = y - 14, u = clamp((low - y0) / 1.6, 0.1 - w, w - 0.1), dip = v => lerp(y, Math.max(y0, low - v * 1.6), t);   // a gap is a chute that spits you out over the edge
    put(r + w, dip(w)); put(r + u, dip(u)); r0 = r - w; put(r0, y0 = dip(-w));
  }
  const top = GL.base + GL.top; put(Math.min(30, r0 - (top - y0) * 0.25), top); put(0, top);
  return k;
}
function hillAt(d, f) {
  const k = ring(f); let i = 2; while (i < k - 2 && LINE[i] > d) i += 2;
  return lerp(LINE[i + 1], LINE[i - 1], clamp((d - LINE[i]) / Math.max(1e-6, LINE[i - 2] - LINE[i]), 0, 1));
}
const lapOf = (dx, dz) => ((Math.atan2(dx, dz) / (Math.PI * 2)) % 1 + 1) % 1;
function globeHeight(x, z) {
  const dx = x - GL.x, dz = z - GL.z, d = Math.hypot(dx, dz); if (d < GL.foot) return hillAt(d, lapOf(dx, dz)); const e0 = lakeE(x, z); if (e0 < 1) return lakeAt(x, z, e0);
  const { S, N, grid } = GL, fx = clamp(x / S + N / 2, 0, N - 0.001), fz = clamp(z / S + N / 2, 0, N - 0.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, W = N + 1;
  const a = grid[j * W + i], b = grid[j * W + i + 1], c = grid[(j + 1) * W + i], e = grid[(j + 1) * W + i + 1];
  return v > u ? a + (c - a) * v + (e - c) * u : a + (b - a) * u + (e - b) * v;
}
const groundMeshes = chunks => { for (const c of chunks.values()) { const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', c.pos, 3], ['normal', c.nor, 3], ['uv', c.uv, 2], ['color', c.col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); const m = new THREE.Mesh(g, vmat(c.tex)); m.receiveShadow = true; World.group.add(m); } };
const chunkOf = (chunks, tex, where) => { const key = tex.uuid + where; if (!chunks.has(key)) chunks.set(key, { tex, pos: [], uv: [], col: [], nor: [] }); return chunks.get(key); };
const dusk = (y, s) => { const k = smooth((y - 45) / 50); return [s, s * lerp(1, 0.9, k), s * lerp(1, 0.96, k)]; };
const ROAD = 0.0082;                                             // the village road runs up to the foot of the path, this far round either side
function mountainMesh() {
  const chunks = new Map(), cuts = new Set([0, 1, GL.T % 1, ROAD, 1 - ROAD]), M = 280, top = GL.base + GL.top; for (let i = 1; i < M; i++) cuts.add(i / M);
  for (const [a, b] of GAPS) { const d = 1.4 / (Math.PI * 2 * pathR(a)); for (const s of [a, a + d, b - d, b]) cuts.add(s % 1); } for (const [a, b] of SLICK) { cuts.add(a % 1); cuts.add(b % 1); }
  const fs = [...cuts].sort((a, b) => a - b).filter((f, i, l) => !i || f - l[i - 1] > 1e-5);
  const along = s => Math.PI * 2 * (s < GL.T ? 104 * s - 16 * s * s : 104 * GL.T - 16 * GL.T ** 2 + 26 * (s - GL.T));   // how far you have walked by s
  const wave = (l, a, b) => (Math.sin(l * a) + Math.sin(l * a * 0.43 + b)) / 2;
  const column = (f, N) => {                                      // the same line, with the extra rows that carry the snow and the rock
    const k = ring(f, N), L = LINE.slice(0, k), rows = []; let i = 2;
    const row = (kind, s, r, y, m) => rows.push({ kind, s, r, y, m });
    row('snow', f, GL.foot + 1.5, GL.base - 0.6, 0); row('snow', f, GL.foot, GL.base, 0);
    for (let n = 0; n <= N; n++) {
      const s = f + n, [r0, y0, r1, y1] = L.slice(i, i + 4), h = Math.max(0, y1 - y0), l = along(s), m = h / Math.max(0.3, r0 - r1);
      const low = Math.max(0, 7 - h), lip = Math.min(h / 2, low + 1.9 + wave(l, 0.5, 1) + 7 * Math.max(0, wave(l, 0.13, 2.2)) ** 2), bank = Math.min(h / 2, low + 1.3 + 0.8 * wave(l, 0.4, 4) + 4 * Math.max(0, wave(l, 0.17, 0.6)) ** 3), at = (kind, up) => row(kind, s, lerp(r0, r1, h ? up / h : 0), y0 + up, m);
      row('snow', s, r0, y0, 0); at('drift', 0); at('drift', bank); for (let q = 0; q <= 4; q++) at('rock', lerp(bank, h - lip, q / 4)); at('drift', h - lip); at('drift', h); if (!h) { rows[rows.length - 1].r = r1; } i += 2;
      if (n === N) { for (const q of [1, 0.55, 0]) row('snow', s, r1 * q, top, 0); break; }
      const r = pathR(s), w = pathW(s), y = q => q >= L[i + 2] ? lerp(L[i + 3], L[i + 1], (q - L[i + 2]) / (L[i] - L[i + 2])) : lerp(L[i + 5], L[i + 3], (q - L[i + 4]) / (L[i + 2] - L[i + 4])), mid = clamp(L[i + 2], r - w + 1, r + w - 1);
      for (const [kind, q] of [['edge', r + w], ['edge', r + w - 1], ['path', r + w - 1], ['path', mid], ['path', r - w + 1], ['edge', r - w + 1], ['edge', r - w]]) row(kind, s, q, y(q), 0);
      i += 4;
    }
    const a = f * Math.PI * 2; for (const p of rows) { p.x = GL.x + Math.sin(a) * p.r; p.z = GL.z + Math.cos(a) * p.r; } return { f, a, rows };
  };
  const slope = (p, a) => { const e = 0.25, f = a / (Math.PI * 2), hr = (hillAt(p.r + e, f) - hillAt(p.r - e, f)) / (2 * e), df = e / (Math.PI * 2 * p.r), hs = (hillAt(p.r, (f + df) % 1) - hillAt(p.r, (f - df + 1) % 1)) / (2 * e); return [hr, hs]; };
  for (let c = 0; c < fs.length - 1; c++) {
    const N = laps((fs[c] + fs[c + 1]) / 2), A = column(fs[c], N), B = column(fs[c + 1], N), where = fs[c] * 8 | 0, fm = (fs[c] + fs[c + 1]) / 2;
    for (let i = 0; i < A.rows.length - 1; i++) {
      const a = A.rows[i], b = A.rows[i + 1], d = B.rows[i], e = B.rows[i + 1]; if (a.kind !== b.kind) continue;
      const s = (a.s + d.s) / 2, wall = a.kind !== 'rock' && a.kind !== 'snow' && Math.abs(tear(a.s) - tear(d.s)) > 0.5, torn = wall || ((a.kind === 'path' || a.kind === 'edge') && GAPS.some(g => s > g[0] && s < g[1])), rock = a.kind === 'rock', steep = !torn && (rock || (a.kind === 'drift' && a.m > 0.8));
      const road = !torn && i > 0 && s < 1 && a.kind !== 'path' && a.r > 97 && a.y < 1.6 && (fm < ROAD || fm > 1 - ROAD);
      const tex = rock || torn ? TX.crag : road ? TX.trail : a.kind === 'path' ? SLICK.some(g => s > g[0] && s < g[1]) ? TX.ice : TX.trail : TX.snow, o = chunkOf(chunks, tex, where);
      const v = (p, an) => {
        const l = along(p.s), sn = Math.sin(an), cs = Math.cos(an); let hr = rock || a.kind === 'drift' ? -p.m : 0, hs = 0, k = 0.93 + clamp(p.y * 0.001, 0, 0.1);
        if (torn) { [hr, hs] = slope(p, an); k *= 0.9; }
        if (rock) { const n = wave(l + p.y * 0.5, 0.33, 1.3); hs = n * 2; k *= 0.97 + 0.2 * wave(l - p.y * 0.9, 0.21, 3); }   // folds in the rock, drawn with light
        const nx = -hr * sn - hs * cs, nz = -hr * cs + hs * sn, q = Math.hypot(nx, 1, nz);
        o.pos.push(p.x, p.y, p.z); o.nor.push(nx / q, 1 / q, nz / q); o.col.push(...dusk(p.y, k));
        if (steep) o.uv.push(l / 13, p.y / 11); else if (torn) o.uv.push(wall ? p.r / 13 : l / 13, wall ? p.y / 11 : p.r / 7); else o.uv.push(p.x / 8, -p.z / 8);
      };
      v(a, A.a); v(d, B.a); v(e, B.a); v(a, A.a); v(e, B.a); v(b, A.a);
    }
  }
  groundMeshes(chunks);
}
function lakeBed(chunks) {                                        // rings from the shore down to the bed
  const L = GL.lake, M = 96, rings = [1.02, 1, 0.99, 0.975, 0.955, 0.93, 0.9, 0.865, 0.83, 0.55, 0.28, 0];
  const p = (e, i) => { const a = i / M * Math.PI * 2, x = L.x + Math.cos(a) * L.rx * e, z = L.z + Math.sin(a) * L.rz * e; return [x, e > 1 ? plainAt(x, z) - 0.5 : lakeAt(x, z, e), z, a, e]; };
  for (let i = 0; i < M; i++) for (let k = 0; k < rings.length - 1; k++) {
    const o = chunkOf(chunks, k < 3 ? TX.snow : TX.crag, 'lake' + (i / 24 | 0)), A = p(rings[k], i), B = p(rings[k], i + 1), C = p(rings[k + 1], i + 1), D = p(rings[k + 1], i);
    for (const [x, y, z, a, e] of [A, C, B, A, D, C]) {
      const m = e < 1 && e > 0.83 ? (lakeAt(x, z, Math.min(1, e + 0.01)) - lakeAt(x, z, e - 0.01)) / (0.02 * L.rz) : 0, nx = -Math.cos(a) * m, nz = -Math.sin(a) * m, l = Math.hypot(nx, 1, nz), s = clamp(1 + y * 0.03, 0.45, 0.95), steep = k > 2 && k < 8;
      o.pos.push(x, y, z); o.nor.push(nx / l, 1 / l, nz / l); o.col.push(s, s, s); if (steep) o.uv.push(a * 40 / 11, y / 11); else o.uv.push(x / 8, -z / 8);
    }
  }
}
function globeGround() {
  const { S, N } = GL, W = N + 1; if (!GL.grid) { GL.grid = new Float32Array(W * W); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) GL.grid[j * W + i] = plainAt((i - N / 2) * S, (j - N / 2) * S); }
  const G = (i, j) => GL.grid[clamp(j, 0, N) * W + clamp(i, 0, N)], chunks = new Map();
  const v = (o, [x, y, z]) => {
    const at = (a, b) => G(Math.round(a / S + N / 2), Math.round(b / S + N / 2)), gx = (at(x + S, z) - at(x - S, z)) / (2 * S), gz = (at(x, z + S) - at(x, z - S)) / (2 * S), l = Math.hypot(gx, 1, gz);
    o.pos.push(x, y, z); o.uv.push(x / 8, -z / 8); o.nor.push(-gx / l, 1 / l, -gz / l); o.col.push(...dusk(y, 0.93 + clamp(y * 0.001, 0, 0.1)));
  };
  const fill = (tex, poly, where) => { if (poly.length < 3) return; const o = chunkOf(chunks, tex, where); for (let k = 2; k < poly.length; k++) for (const p of [poly[0], poly[k - 1], poly[k]]) v(o, p); };
  const past = [(x, z) => Math.hypot(x - GL.x, z - GL.z) - GL.foot, (x, z) => (lakeE(x, z) - 1) * GL.lake.rz, (x, z) => GL.R + 4 - Math.hypot(x, z)];   // the ground stops at the mountain, the shore and the glass
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const tri of [[[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 1], [1, 0]]]) {
    let poly = tri.map(([a, b]) => [(i + a - N / 2) * S, G(i + a, j + b), (j + b - N / 2) * S]); for (const f of past) poly = trim(poly, f);
    const where = (i / 26 | 0) + ',' + (j / 26 | 0); fill(TX.trail, trim(poly, onRoad), where); fill(TX.snow, trim(poly, (x, z) => -onRoad(x, z)), where);
  }
  lakeBed(chunks);
  groundMeshes(chunks); mountainMesh();
}

/* ---------- the tea tray run: a bobsled chute wound once round the mountain ---------- */
const CHUTE = { half: 3.8, gaps: [[172, 180], [318, 327]], pts: null };
function chuteBuild() {
  if (CHUTE.pts) return;
  const raw = [], M = 260;
  for (let i = 0; i <= M; i++) { const t = i / M, a = (-0.092 + t) * Math.PI * 2, d = lerp(27, 119, t); raw.push([GL.x + Math.sin(a) * d, GL.z + Math.cos(a) * d]); }
  const [ex, ez] = raw[M], c = new THREE.CatmullRomCurve3([[ex - 8, ez - 5], [ex, ez], [-44, 68], [-26, 82], [-14, 98]].map(p => new V3(p[0], 0, p[1]))); for (let i = 1; i <= 60; i++) { const p = c.getPoint(0.25 + 0.75 * i / 60); raw.push([p.x, p.z]); }
  const pts = [], step = 1; let px = raw[0][0], pz = raw[0][1]; pts.push({ x: px, z: pz });
  for (let i = 1; i < raw.length;) { const dx = raw[i][0] - px, dz = raw[i][1] - pz, l = Math.hypot(dx, dz); if (l < step) { i++; continue; } px += dx / l * step; pz += dz / l * step; pts.push({ x: px, z: pz }); }
  const n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(n - 1, i + 2)], l = Math.hypot(b.x - a.x, b.z - a.z), p = pts[i]; p.dx = (b.x - a.x) / l; p.dz = (b.z - a.z) / l; }
  // ride clear of everything below it, always going down
  const ends = i => Math.min(1, i / 26) * Math.min(1, (n - 1 - i) / 40);
  let y = GL.base + 0.3;
  for (let i = n - 1; i >= 0; i--) { const p = pts[i]; let need = -9; for (let u = -5; u <= 5; u += 2.5) for (const k of [-3, 0, 3]) need = Math.max(need, globeHeight(p.x - p.dz * u + p.dx * k, p.z + p.dx * u + p.dz * k)); y = Math.max(y + (i > n - 45 ? 0.05 : 0.16), need + 0.3 + 4.6 * ends(i)); p.y = y; }
  const cap = GL.top + GL.base + 0.7; for (const p of pts) p.y = Math.min(p.y, cap);
  for (let k = 0; k < 6; k++) { const ys = pts.map(p => p.y); for (let i = 4; i < n - 4; i++) { let s = 0; for (let j = -4; j <= 4; j++) s += ys[i + j]; pts[i].y = s / 9; } }
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 6)], b = pts[Math.min(n - 1, i + 6)]; pts[i].drop = (a.y - b.y) / 12; pts[i].bend = angDiff(Math.atan2(b.dx, b.dz), Math.atan2(a.dx, a.dz)) / 12; }
  CHUTE.pts = pts; CHUTE.len = n - 1; CHUTE.cells = new Map();
  pts.forEach((p, i) => { const k = Math.floor(p.x / 8) + ',' + Math.floor(p.z / 8); if (!CHUTE.cells.has(k)) CHUTE.cells.set(k, []); CHUTE.cells.get(k).push(i); });
}
function chuteSpot(l, u) { const { pts, len } = CHUTE, i = clamp(l, 0, len - 0.001), k = i | 0, t = i - k, a = pts[k], b = pts[k + 1], dx = lerp(a.dx, b.dx, t), dz = lerp(a.dz, b.dz, t); return { x: lerp(a.x, b.x, t) - dz * u, y: lerp(a.y, b.y, t) + 0.1 * u * u, z: lerp(a.z, b.z, t) + dx * u, dx, dz, drop: a.drop, bend: a.bend }; }
const inGap = l => CHUTE.gaps.some(([a, b]) => l > a && l < b);
function chuteNear(x, z) {
  let bi = -1, bd = 36; const cx = Math.floor(x / 8), cz = Math.floor(z / 8);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const k of CHUTE.cells.get((cx + i) + ',' + (cz + j)) || []) { const p = CHUTE.pts[k], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; bi = k; } }
  if (bi < 0) return null; const p = CHUTE.pts[bi]; return { l: bi, u: -(x - p.x) * p.dz + (z - p.z) * p.dx };
}
function chuteMesh() {
  const { pts, half, len } = CHUTE, K = 6, geos = [];
  for (let from = 0; from < len;) {                              // pieces, so off-screen parts are skipped
    const gap = CHUTE.gaps.find(([a, b]) => from >= a && from < b); if (gap) { from = gap[1]; continue; }
    const stop = Math.min(len, from + 48, ...CHUTE.gaps.filter(g => g[0] > from).map(g => g[0])), pos = [], uv = [], col = [], idx = [], rows = Math.ceil((stop - from) / 2);
    for (let r = 0; r <= rows; r++) { const l = Math.min(stop, from + r * 2); for (let k = 0; k <= K; k++) { const u = (k / K * 2 - 1) * half, q = chuteSpot(l, u), s = 0.82 + 0.18 * Math.abs(u) / half; pos.push(q.x, q.y, q.z); uv.push(k / K * 1.5, l / 6); col.push(s, s, 1); } }
    for (let r = 0; r < rows; r++) for (let k = 0; k < K; k++) { const a = r * (K + 1) + k, b = a + 1, c = a + K + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    World.group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.ice, vertexColors: true, side: THREE.DoubleSide })));
    for (const s of [-1, 1]) { const line = []; for (let l = from; l <= stop; l += 3) { const q = chuteSpot(l, s * half); line.push(new V3(q.x, q.y + 0.1, q.z)); } if (line.length > 1) { const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), line.length * 2, 0.34, 5); const a = t.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * (stop - from) / 3); World.group.add(new THREE.Mesh(t, mat(TX.candy))); } }
    from = stop;
  }
  // legs stand only where he can walk all the way round them: on steep rock a leg makes a slot to get stuck in
  const roomy = l => { const q = chuteSpot(l, 0); if (inGap(l) || q.y - terrainAt(q.x, q.z) < 3) return false; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (slopeAt(q.x + x, q.z + z).m > 0.8) return false; return true; };
  for (let at = 44; at < len - 50; at += 36) { const l = [0, 5, -5, 10, -10, 15, -15].map(d => at + d).find(roomy); if (l === undefined) continue; const q = chuteSpot(l, 0), y = terrainAt(q.x, q.z); const h = q.y - y + 1, g = new THREE.CylinderGeometry(0.75, 0.95, h, 9), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 2, a.getY(i) * h / 4); deco(g, TX.candy, q.x, y + h / 2 - 1, q.z); World.solids.push({ x0: q.x - 0.8, x1: q.x + 0.8, z0: q.z - 0.8, z1: q.z + 0.8, y0: y - 1, y1: q.y - 0.6, noCam: true, can: true }); }
}
function startSled(l, u, v, tray) {
  const P = Player; P.set('flush'); P.sled = { l, u, vu: 0, v, hop: 0, vh: 0, tray }; P.jumpType = ''; P.whipT = 0; P.crouching = false; P.ground = null; P.buffer = 0; Sound.land();
  if (tray) { World.av = { l: -20, v: 15, t: 0 }; Sound.rumble(); Sound.roar(); Cam.shake = 0.5; HUD.toast('AVALANCHE! GO GO GO!', 2.5); }
}
// snowballs that would block the view of Reggie shrink out of the way of the camera
function slushClear(x, y, z, r) {
  const c = camera.position, p = Player.pos, dx = p.x - c.x, dy = p.y + 1 - c.y, dz = p.z - c.z, k = clamp(((x - c.x) * dx + (y - c.y) * dy + (z - c.z) * dz) / (dx * dx + dy * dy + dz * dz || 1), 0, 1);
  return clamp((Math.hypot(x - c.x - dx * k, y - c.y - dy * k, z - c.z - dz * k) - r - 0.6) / 1.5, 0.01, 1);
}
function sledOff(msg) { const P = Player; P.sled = null; P.rideCd = 1.2; if (World.av) { World.av = null; if (msg) HUD.toast(msg, 2.5); } }
function sledHurt(n) { const P = Player; if (P.invuln > 0 || buzzing()) return; P.health = Math.max(0, P.health - n); P.invuln = 1.2; Sound.hurt(); HUD.hurt(); if (P.health <= 0) Game.die(); }
function updateSled(dt, inX, inZ) {
  const P = Player, S = P.sled; if (!S) { P.set('air'); P.jumpType = ''; return; }
  const q = chuteSpot(S.l, S.u), side = -inX * q.dz + inZ * q.dx, ahead = inX * q.dx + inZ * q.dz;
  S.v += (20.5 + (q.drop - 0.2) * 26 + ahead * 2.5 - S.v) * 0.85 * dt; S.v = Math.max(5, S.v);
  if (S.hop <= 0) S.vu += (side * 30 - S.u * 7 - q.bend * S.v * S.v * 0.55 - S.vu * 2.4) * dt; else S.vu += side * 9 * dt;
  S.u += S.vu * dt; S.l += S.v * dt;
  if (P.buffer > 0 && S.hop <= 0) { S.vh = 11.5; S.hop = 0.01; P.buffer = 0; Sound.jump(); }
  if (S.hop > 0) { S.vh -= 30 * World.grav * dt; S.hop += S.vh * dt; if (S.hop <= 0) { S.hop = 0; S.vh = 0; Sound.land(); puff(P.pos.x, P.pos.y + 0.2, P.pos.z, 0xffffff, 6, 4); } }
  const H = CHUTE.half - 0.4;
  if (Math.abs(S.u) > H) { const s = Math.sign(S.u); if (Math.abs(S.vu) > 8.5 || S.hop > 1.2) { fling(s); return; } S.u = s * H; S.vu *= -0.35; S.v *= 1 - 0.5 * dt; }
  const p = chuteSpot(S.l, S.u); P.pos.set(p.x, p.y + S.hop + 0.12, p.z); P.vel.set(p.dx * S.v - p.dz * S.vu * 0.4, 0, p.dz * S.v + p.dx * S.vu * 0.4); P.yaw = Math.atan2(P.vel.x, P.vel.z);
  if (S.hop <= 0 && inGap(S.l)) { P.pos.y -= 0.5; P.vel.set(p.dx * S.v * 0.6, 0, p.dz * S.v * 0.6); P.set('air'); P.jumpType = 'fall'; P.airT = 0; P.coyote = 0; sledOff('Jump the gaps!'); return; }
  for (const o of World.bumps) if (Math.abs(o.l - S.l) < 1.1 && Math.abs(o.u - S.u) < 1.35 && S.hop < 1.5) { S.v = 8; S.vu = (S.u >= o.u ? 1 : -1) * 6; S.l -= 0.6; Cam.shake = 0.35; Sound.crash(); puff(P.pos.x, P.pos.y + 0.7, P.pos.z, 0xffc0d4, 10, 5); sledHurt(1); if (Game.state !== 'play') return; }
  if (S.l >= CHUTE.len - 1) {
    const won = S.tray; P.set('ground'); P.vel.set(p.dx * 14, 0, p.dz * 14); P.jumpType = ''; sledOff(); P.pos.y = groundAt(P.pos.x, P.pos.y + 1, P.pos.z).h;
    if (won && !World.stars.some(s => s.i === 14)) { puff(p.x, p.y + 1, p.z, 0xffffff, 26, 9); World.enemyStar(14, -8, 2.2, 108, 'You outran an avalanche on a tea tray!'); }
    return;
  }
  if (Math.random() < dt * 26 && S.hop <= 0) puff(P.pos.x, P.pos.y + 0.1, P.pos.z, 0xffffff, 1, 3);
  P.hiss = (P.hiss || 0) - dt; if (P.hiss <= 0 && S.hop <= 0) { P.hiss = 0.2; Sound.noise(0.25, 1500 + S.v * 60, 0.09); }
  function fling(s) { P.vel.set(p0().dx * S.v * 0.7 - p0().dz * s * 9, 6, p0().dz * S.v * 0.7 + p0().dx * s * 9); P.set('air'); P.jumpType = 'fall'; P.airT = 0; P.coyote = 0; sledOff('Over the side!'); }
  function p0() { return q; }
}

/* ---------- enemies ---------- */
const snowPuff = (x, y, z, n = 14, v = 6) => puff(x, y, z, 0xffffff, n, v);
class Chucker extends Enemy {                                     // hucks snowballs. Dodge, or tail-flick them back
  constructor(x, y, z, range = 40) {
    super(x, y, z); this.range = range; this.r = 0.85; this.h = 2.9; this.t = rand(0, 1); const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0, 0, root); World.group.add(root);
    part(SPH(1, 10, 7), TX.snow, 0, 0.8, 0, b); part(SPH(0.75, 10, 7), TX.snow, 0, 1.95, 0, b); const head = this.head = pivot(0, 2.85, 0, b); part(SPH(0.52, 9, 6), TX.snow, 0, 0, 0, head);
    angryFace(head, 0.12, 0.48, 0.75); part(CONE(0.1, 0.7, 6), TX.carrot, 0, -0.05, 0.78, head).rotation.x = Math.PI / 2; const bk = part(CYL(0.34, 0.46, 0.55, 9), TX.tin, 0, 0.6, -0.05, head); bk.rotation.z = 0.15;
    for (const y of [1.7, 2.1]) part(SPH(0.09, 5, 4), TX.coal, 0, y, 0.73, b); const sc = new THREE.TorusGeometry(0.5, 0.15, 5, 12); sc.rotateX(Math.PI / 2); part(sc, TX.mitten, 0, 2.45, 0, b);
    this.arms = [-1, 1].map(s => { const a = pivot(s * 0.65, 2.1, 0, b); part(CYL(0.05, 0.08, 1.2, 5), TX.bark, 0, 0.6, 0, a); part(BOX(0.3, 0.3, 0.2), TX.mitten, 0, 1.2, 0, a); a.rotation.z = -s * 1.1; return a; });
    this.ball = part(SPH(0.4, 8, 6), TX.snow, 0, 1.6, 0, this.arms[1]); bake(b); bake(head);
  }
  center() { return new V3(this.pos.x, this.pos.y + 1.7, this.pos.z); }
  think(dt) {
    const P = Player, d = this.distToPlayer(), eye = this.center().add(new V3(0, 1, 0)), see = d < this.range && d > 2 && Math.abs(P.pos.y - this.pos.y) < 13 && P.state !== 'swim' && rayBlocked(eye, new V3(P.pos.x, P.pos.y + 1.2, P.pos.z)) >= 1; let wind = 0;
    if (this.state === 'patrol') { this.face(this.pos.x + Math.sin(Game.time * 0.6 + this.home.x), this.pos.z + 1, dt, 2); if (see && this.t > 0.7) { this.set('telegraph'); this.shots = (this.shots || 0) + 1; } }
    else if (this.state === 'telegraph') {
      this.face(P.pos.x, P.pos.z, dt, 7); wind = Math.min(1, this.t * 2.2);
      if (this.t > 0.7) { const f = this.center().add(new V3(Math.sin(this.yaw) * 1, 1.1, Math.cos(this.yaw) * 1)), k = 0.3 + (this.shots % 2) * 0.25; throwBall(this, f, new V3(P.pos.x + P.vel.x * k, P.pos.y + 1, P.pos.z + P.vel.z * k), 20, 0x4aa8ff, 14); this.set('cooldown'); }
    } else if (this.t > 1.3) this.set('patrol');
    const fling = this.state === 'cooldown' ? Math.max(0, 1 - this.t * 3) : 0; this.arms[1].rotation.x = -wind * 1.5 + fling * 1.9; this.ball.visible = this.state !== 'cooldown' || this.t > 0.8;
    this.body.position.y = this.state === 'telegraph' ? Math.abs(Math.sin(this.t * 14)) * 0.12 : 0; this.head.rotation.z = Math.sin(Game.time * 2 + this.home.z) * 0.08;
  }
  kill() { if (this.dead) return; super.kill(); snowPuff(this.pos.x, this.pos.y + 1.4, this.pos.z, 18, 7); }
  bump() { pushAway(Player.pos, this.pos, this.r + CFG.radius); }
}
class Snowball extends Enemy {                                    // asleep it is a lump of snow. Awake it grows as it chases
  constructor(x, z) {
    super(x, terrainAt(x, z), z); const root = this.model = new THREE.Group(); World.group.add(root); this.spin = pivot(0, 0, 0, root); part(new THREE.IcosahedronGeometry(1, 2), TX.snow, 0, 0, 0, this.spin); for (const s of [0, 2.1, 4.2]) part(CONE(0.12, 0.5, 4), TX.bark, Math.cos(s) * 0.98, Math.sin(s) * 0.98, 0.2, this.spin).rotation.z = s - 1.57;
    this.brow = pivot(0, 0, 0, root); angryFace(this.brow, 0.25, 0.92, 1.1); bake(this.spin); bake(this.brow); this.size(0.7);
  }
  size(r) { this.r = r; this.h = r * 2; }
  think(dt) {
    const d = this.distToPlayer(), P = Player;
    if (this.state === 'gone') { if (this.t > 5 && d > 14) { this.pos.copy(this.home); this.size(0.7); this.set('patrol'); } return; }
    if (this.state === 'patrol') { this.face(P.pos.x, P.pos.z, dt, 4); if (d < 24 && Math.abs(P.pos.y - this.pos.y) < 4 && P.state !== 'swim') { this.set('telegraph'); Sound.hiss(); } }
    else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 9); if (this.t > 0.5) this.set('attack'); }
    else {
      this.size(Math.min(2.5, 0.7 + this.t * 0.36)); this.face(P.pos.x, P.pos.z, dt, 1.9); const v = Math.min(11.5, 6 + this.t * 1.1), x = this.pos.x, z = this.pos.z, ok = this.walk(v, dt), went = Math.hypot(this.pos.x - x, this.pos.z - z);
      this.spin.rotation.x += v * dt / this.r; if (Math.random() < dt * 12) snowPuff(this.pos.x, this.pos.y + 0.2, this.pos.z, 1, 3);
      if (!ok || went < v * dt * 0.4 || this.t > 7 || lakeE(this.pos.x, this.pos.z) < 1.03) this.burst();
    }
  }
  burst() { snowPuff(this.pos.x, this.pos.y + this.r, this.pos.z, 10 + this.r * 8, 4 + this.r * 2); Sound.stomp(); this.set('gone'); }
  update(dt) { this.t += dt; this.think(dt); if (Game.state === 'play' && this.state !== 'gone' && !rabidTouch(this)) this.contact(); this.model.position.set(this.pos.x, this.pos.y + this.r * 0.95, this.pos.z); this.model.rotation.y = this.yaw; this.model.scale.setScalar(this.r); if (this.state === 'gone') this.model.visible = false; const c = this.state === 'telegraph' ? Math.sin(this.t * 40) * 0.05 : 0; this.model.position.x += c; }
  hit(how) { if (this.r > 1.5 && how !== 'pound' && how !== 'ball') { HUD.toast('Too big! Get out of the way!', 1); return; } spawnCapDrop(this.pos); this.burst(); }
  contact() { if (this.state === 'gone') return; super.contact(); }
  bump() { if (this.state !== 'attack') return pushAway(Player.pos, this.pos, this.r + CFG.radius); if (hurtPlayer(this.r > 1.5 ? 2 : 1, this.pos.x, this.pos.z)) this.burst(); }
  shadow() { super.shadow(); if (this.state === 'gone' && this.blob) this.blob.visible = false; }
}
// big ones that come down the mountain path, fatter all the way
function rollers(dt, playing) {
  const P = Player, W = World;
  for (const g of W.rollGuns) {
    const q = pathAt(P.pos.x, P.pos.y, P.pos.z); g.t -= dt; if (g.face) g.face.rotation.x = -Math.max(0, 0.4 - g.t) * 0.9;
    if (playing && q && q.s > g.s0 - 0.015 && q.s < g.s1 - 0.008 && g.t <= 0) { g.t = g.every; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), mat(TX.snow)); W.group.add(m); W.rolls.push({ m, s: g.s1, u: rand(-2, 2), r: 0.7, v: 9, g, wob: rand(0, 6) }); Sound.spit(); const p = onPath(g.s1); snowPuff(p.x, p.y + 1.6, p.z, 8, 5); }
  }
  for (let i = W.rolls.length - 1; i >= 0; i--) {
    const b = W.rolls[i], q = pathAt(P.pos.x, P.pos.y, P.pos.z), w = pathW(b.s) - b.r * 0.8; b.v = Math.min(14, b.v + 2 * dt); b.r = Math.min(2.5, b.r + 0.5 * dt); b.s -= b.v * dt / (Math.PI * 2 * pathR(b.s));
    if (q && Math.abs(q.s - b.s) < 0.06) b.u += clamp(q.u - b.u, -2.2 * dt, 2.2 * dt); b.u = clamp(b.u, -w, w);
    const p = onPath(b.s, b.u), y = terrainAt(p.x, p.z); b.m.position.set(p.x, Math.max(y, p.y - 3) + b.r * 0.95, p.z); b.m.scale.setScalar(b.r); b.m.rotateOnWorldAxis(new V3(p.up[1], 0, -p.up[0]).negate(), b.v * dt / b.r);
    if (Math.random() < dt * 8) snowPuff(p.x, y + 0.2, p.z, 1, 3);
    const dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz), dy = P.pos.y - (b.m.position.y - b.r); let gone = b.s < b.g.s0;
    if (playing && d < b.r + 0.35 && dy > -1.4 && dy < b.r * 1.75) { if (P.rabid > 0 || (b.r < 1.3 && (P.whipT > 0.02 || P.state === 'pound'))) { gone = true; spawnCapDrop(b.m.position); } else if (P.state !== 'flush' && hurtPlayer(b.r > 1.6 ? 2 : 1, p.x, p.z)) gone = true; }
    else if (playing && P.whipT > 0.08 && b.r < 1.3 && d < b.r + 1.7 && Math.abs(dy) < 2) { gone = true; Sound.stomp(); }
    if (gone) { snowPuff(p.x, b.m.position.y, p.z, 18, 8); W.group.remove(b.m); b.m.geometry.dispose(); W.rolls.splice(i, 1); }
  }
}
// grumpy icicles: walk underneath and down they come
function addIcicle(x, y, z, size = 1) { const m = new THREE.Group(), g = new THREE.ConeGeometry(0.62, 3, 6); g.rotateX(Math.PI); part(g, TX.ice, 0, -1.5, 0, m); angryFace(m, -0.75, 0.5, 0.8); bake(m); m.position.set(x, y, z); m.scale.setScalar(size); World.group.add(m); World.icicles.push({ m, x, y, z, size, st: 'hang', t: 0, v: 0 }); }
function icicles(dt, playing) {
  const P = Player;
  for (const c of World.icicles) {
    c.t += dt; const d = Math.hypot(P.pos.x - c.x, P.pos.z - c.z); c.m.visible = c.st !== 'gone' && d < 75;
    if (c.st === 'hang') { if (c.m.scale.x < c.size) c.m.scale.setScalar(Math.min(c.size, c.m.scale.x + dt * 0.8)); else { if (d < 9) c.m.rotation.y = Math.atan2(P.pos.x - c.x, P.pos.z - c.z); if (playing && d < 2.9 && P.pos.y < c.y - 3 && P.pos.y > c.y - 17) { c.st = 'shake'; c.t = 0; Sound.tone(1500, 700, 0.25, 'square', 0.1); } } }
    else if (c.st === 'shake') { c.m.position.x = c.x + Math.sin(c.t * 70) * 0.12; if (c.t > 0.42) { c.st = 'fall'; c.v = 0; } }
    else if (c.st === 'fall') {
      c.v += 46 * dt; c.m.position.y -= c.v * dt; const tip = c.m.position.y - 3 * c.size, g = groundAt(c.x, tip + 2, c.z, 0.2).h;
      if (playing && d < 1.05 && P.pos.y < c.m.position.y && P.pos.y + 1.5 > tip) { hurtPlayer(1, c.x, c.z); }
      if (tip < g) { puff(c.x, g + 0.6, c.z, 0xa8ecff, 14, 7); Sound.plink(); Sound.crash(); c.st = 'gone'; c.t = 0; c.m.visible = false; }
    } else if (c.t > 3.5) { c.st = 'hang'; c.t = 0; c.m.visible = true; c.m.position.set(c.x, c.y, c.z); c.m.scale.setScalar(0.05); }
  }
}
// mean mittens: they live in the cliff and slap you off the ledge
function addMitten(s, tex = TX.mitten) {
  const w = pathW(s), p = onPath(s, -w - 1.2), m = new THREE.Group(), hand = pivot(0, 0, 0, m); part(BOX(2.3, 2.5, 0.95), tex, 0, 0.3, 0, hand); part(SPH(1.15, 9, 6), tex, 0, 1.5, 0, hand).scale.set(1, 0.8, 0.45); part(BOX(0.8, 1.4, 0.8), tex, 1.4, 0, 0, hand).rotation.z = -0.6; part(CYL(1.25, 1.25, 0.8, 10), TX.white, 0, -1.2, 0, hand); angryFace(hand, 0.6, 0.5, 1.5); bake(hand);
  const arm = part(CYL(0.42, 0.42, 1, 7), TX.candy, 0, -0.2, -0.5, m); arm.rotation.x = Math.PI / 2; World.group.add(m); m.rotation.y = Math.atan2(p.out[0], p.out[1]);
  part(CYL(1.7, 1.7, 0.5, 12), TX.coal, 0, 0, 0, m); const hole = m.children[m.children.length - 1]; hole.rotation.x = Math.PI / 2; hole.position.z = 0.3;
  World.mittens.push({ m, hand, arm, p, s, w, k: 0, st: 'idle', t: rand(0, 1) }); m.position.set(p.x, p.y + 1.7, p.z);
}
function mittens(dt, playing) {
  const P = Player;
  for (const c of World.mittens) {
    c.t += dt; const dx = P.pos.x - c.p.x, dz = P.pos.z - c.p.z, along = Math.abs(dx * c.p.up[0] + dz * c.p.up[1]), out = dx * c.p.out[0] + dz * c.p.out[1], reach = c.w * 2 + 0.6, close = along < 6 && Math.abs(P.pos.y - c.p.y) < 4 && out > -1 && out < reach + 3; let want = 0.09;
    if (c.st === 'idle') { want = 0.09 + Math.sin(Game.time * 2 + c.s * 40) * 0.03; if (playing && close && along < 3.2 && c.t > 0.3) { c.st = 'wind'; c.t = 0; Sound.aim(); } }
    else if (c.st === 'wind') { want = -0.02; c.hand.rotation.z = Math.sin(c.t * 40) * 0.12; if (c.t > 0.48) { c.st = 'slap'; c.t = 0; c.did = false; Sound.whip(); } }
    else if (c.st === 'slap') { want = 1; if (c.t > 0.5) { c.st = 'back'; c.t = 0; } }
    else if (c.st === 'back') { if (c.t > 1) { c.st = 'idle'; c.t = 0; } }
    else if (c.st === 'off') { want = -0.25; if (c.t > 6) { c.st = 'idle'; c.t = 0; } }
    c.k += (want - c.k) * Math.min(1, (c.st === 'slap' ? 24 : 7) * dt); const far = c.k * reach; c.hand.position.z = far + 0.5; if (c.st !== 'wind') c.hand.rotation.z *= 0.9; c.arm.scale.y = Math.max(0.1, far); c.arm.position.z = far / 2;
    if (playing && (c.st === 'wind' || c.st === 'slap') && along < 2.9 && Math.abs(out - far) < 3.2 && P.whipT > 0.08 && Math.abs(P.pos.y - c.p.y) < 2.5) { c.st = 'off'; c.t = 0; Sound.stomp(); HUD.toast('HIGH FIVE!', 1); puff(P.pos.x, P.pos.y + 1, P.pos.z, 0xffe060, 10, 5); spawnCapDrop({ x: c.p.x + c.p.out[0] * 3, y: c.p.y, z: c.p.z + c.p.out[1] * 3 }); }
    else if (playing && c.st === 'slap' && !c.did && along < 1.75 && out > 0 && out < far + 1.3 && Math.abs(P.pos.y + 0.5 - c.p.y - 1) < 2.4) { c.did = true; if (hurtPlayer(1, P.pos.x - c.p.out[0], P.pos.z - c.p.out[1])) P.vel.set(c.p.out[0] * 15, 8, c.p.out[1] * 15); }
  }
}

/* ---------- BRAIN FREEZE ----------
   He charges head first. Stand in front of an ice pillar and move: he headbutts it, gets dizzy, and then it is your turn. */
class Yeti extends Enemy {
  constructor() {
    super(GL.x, GL.top + GL.base, GL.z); this.r = 1.5; this.h = 4.4; this.hp = 3; this.invuln = 0; this.n = 0; this.ring = 0; this.awake = false;
    const root = this.model = new THREE.Group(), b = this.body = pivot(0, 1.5, 0, root), F = TX.yeti, K = TX.yetiSkin; World.group.add(root);
    part(SPH(1.65, 12, 9), F, 0, 1, 0, b).scale.set(1, 1.05, 0.85); part(SPH(1.05, 10, 7), TX.snow, 0, 0.8, 0.62, b).scale.set(1, 1.1, 0.75); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; part(CONE(0.42, 1, 4), F, Math.sin(a) * 1.35, -0.15, Math.cos(a) * 1.1, b).rotation.x = Math.PI; }
    const h = this.head = pivot(0, 2.45, 0.5, b); part(SPH(1.05, 11, 8), F, 0, 0, 0, h); part(BOX(1.25, 0.85, 0.5), K, 0, -0.05, 0.75, h); angryFace(h, 0.2, 1, 1.5); for (const s of [-1, 1]) { const n = part(CONE(0.26, 1.1, 6), TX.sidingC, s * 0.85, 0.75, 0, h); n.rotation.z = -s * 0.7; part(CONE(0.09, 0.3, 4), TX.white, s * 0.28, -0.32, 1.08, h); } for (const x of [-0.3, 0, 0.3]) part(CONE(0.25, 0.7, 4), F, x, 1.05, 0.1, h).rotation.z = -x;
    this.arms = [-1, 1].map(s => { const a = pivot(s * 1.45, 1.75, 0, b); part(CYL(0.5, 0.42, 1.6, 8), F, 0, -0.7, 0, a); part(SPH(0.62, 8, 6), F, 0, -1.6, 0, a); part(BOX(0.7, 0.35, 0.6), K, 0, -2, 0.15, a); a.rotation.z = s * 0.35; return a; }); this.legs = [-1, 1].map(s => { const l = pivot(s * 0.7, 0, 0, b); part(CYL(0.5, 0.55, 1.2, 8), F, 0, -0.7, 0, l); part(BOX(0.95, 0.4, 1.4), K, 0, -1.3, 0.25, l); return l; });
    bake(b); bake(h); for (const l of [...this.arms, ...this.legs]) bake(l);
    this.birds = pivot(0, 5.6, 0.3, root); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), new THREE.MeshBasicMaterial({ color: 0xffe040 })); m.position.set(Math.cos(i * 1.57) * 1.2, 0, Math.sin(i * 1.57) * 1.2); this.birds.add(m); }
    this.wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 5, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9aeaff, transparent: true, opacity: 0.85 })); this.wave.visible = false; World.group.add(this.wave);
  }
  center() { return new V3(this.pos.x, this.pos.y + 2.2, this.pos.z); }
  here() { const P = Player; return Math.hypot(P.pos.x - GL.x, P.pos.z - GL.z) < 19 && P.pos.y > GL.top - 1; }
  rim() { const dx = this.pos.x - GL.x, dz = this.pos.z - GL.z, d = Math.hypot(dx, dz); if (d <= 16.4) return false; this.pos.x = GL.x + dx / d * 16.4; this.pos.z = GL.z + dz / d * 16.4; return true; }
  walk(v, dt) { this.pos.x += Math.sin(this.yaw) * v * dt; this.pos.z += Math.cos(this.yaw) * v * dt; }
  think(dt) {
    const P = Player, on = this.here(), s = this.state, floor = GL.top + GL.base; this.invuln -= dt; let sw = 0, lean = 0, arm = 0;
    if (on && !this.awake && !this.dead) { this.awake = true; this.set('intro'); Sound.roar(); Cam.shake = 0.5; HUD.toast('BRAIN FREEZE!', 2.5); }
    if (!on && this.awake) { this.gone = (this.gone || 0) + dt; if (this.gone > 3) { this.awake = false; this.set('patrol'); } } else this.gone = 0;
    if (s === 'patrol') { this.face(GL.x, GL.z + 40, dt, 2); arm = 0.1; this.body.position.y = 1.5 + Math.sin(Game.time * 1.6) * 0.06; }
    else if (s === 'intro') { arm = -2.7; this.face(P.pos.x, P.pos.z, dt, 5); if (this.t > 1.3) this.next(); }
    else if (s === 'toss') { this.face(P.pos.x, P.pos.z, dt, 7); arm = -2.6 * Math.min(1, this.t * 3); if (this.t > 0.7) { throwBall(this, this.center().add(new V3(0, 2.4, 0)), new V3(P.pos.x + P.vel.x * 0.35, P.pos.y + 1, P.pos.z + P.vel.z * 0.35), 17, 0x9aeaff, 14); this.set('cooldown'); } }
    else if (s === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 9); lean = -0.35; arm = -2.3; sw = 1.3; if (Math.random() < 0.3) snowPuff(this.pos.x, this.pos.y + 0.2, this.pos.z, 1, 4); if (this.t > (this.hp === 1 ? 0.7 : 0.9)) { this.set('attack'); Sound.roar(); } }
    else if (s === 'attack') {
      lean = 1.05; arm = 0.9; sw = 1.4; this.walk(this.hp === 1 ? 17 : 15, dt); this.anim += dt * 6;
      const c = World.crown.find(c => c.live && Math.hypot(c.x - this.pos.x, c.z - this.pos.z) < 3.9 && (c.x - this.pos.x) * Math.sin(this.yaw) + (c.z - this.pos.z) * Math.cos(this.yaw) > 0);
      if (c) { breakPillar(c); this.set('stunned'); Cam.shake = 0.6; HUD.toast(this.hp === 3 ? 'BONK! He is seeing stars. Get him!' : 'BONK!', 1.8); }
      else if (this.rim()) { this.set('skid'); Sound.land(); }
    } else if (s === 'skid') { lean = -0.2; arm = -1; if (this.t > 0.7) this.next(); }                       // missed the ice: no headache
    else if (s === 'leap') { const k = Math.min(1, this.t / 0.85); this.pos.x = lerp(this.fx, this.tx, k); this.pos.z = lerp(this.fz, this.tz, k); this.pos.y = floor + Math.sin(k * Math.PI) * 9; arm = -2.6; if (k >= 1) { this.pos.y = floor; this.ring = 1.5; this.rung = false; Sound.pound(); Cam.shake = 0.6; snowPuff(this.pos.x, floor + 0.3, this.pos.z, 20, 8); this.set('cooldown'); } }
    else if (s === 'stunned') { lean = 0.5 + Math.sin(this.t * 3) * 0.15; arm = 0.3; if (this.t > (this.brief || 3.4)) { this.brief = 0; this.next(); } }
    else if (s === 'reeling') { lean = -0.4 + Math.sin(this.t * 14) * 0.12; arm = -0.6; if (this.t > 1.8) this.next(); }
    else { if (this.t > 0.8) this.next(); }
    if (this.ring > 0) { this.ring += 13 * dt; const d = this.distToPlayer(); if (!this.rung && Math.abs(d - this.ring) < 0.8 && P.pos.y < floor + 0.6 && P.pos.y > floor - 1) { this.rung = true; hurtPlayer(1, this.pos.x, this.pos.z); } if (this.ring > 19) this.ring = 0; this.wave.visible = this.ring > 0; this.wave.position.set(this.wx ?? this.pos.x, floor + 0.3, this.wz ?? this.pos.z); this.wave.scale.set(this.ring, 6, this.ring); } else this.wave.visible = false;
    this.anim += dt * 9; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.anim + i * Math.PI) * sw * 0.5; }); this.arms.forEach((a, i) => { a.rotation.x += (arm - a.rotation.x) * Math.min(1, 10 * dt); }); this.body.rotation.x += (lean - this.body.rotation.x) * Math.min(1, 9 * dt);
    this.birds.visible = this.state === 'stunned'; this.birds.rotation.y += dt * 6; this.model.visible = !(this.invuln > 0 && Math.floor(Game.time * 16) % 2);
  }
  next() {
    if (!this.awake) return this.set('patrol'); this.n++; const P = Player;
    if (this.hp <= 2 && this.n % 3 === 1) return this.set('toss');
    if (this.hp === 1 && this.n % 3 === 2) { const dx = P.pos.x - GL.x, dz = P.pos.z - GL.z, k = Math.min(1, 13 / (Math.hypot(dx, dz) || 1)); this.fx = this.pos.x; this.fz = this.pos.z; this.wx = this.tx = GL.x + dx * k; this.wz = this.tz = GL.z + dz * k; this.set('leap'); Sound.longJump(); return; }
    this.set('telegraph');
  }
  contact() {
    const P = Player, d = this.distToPlayer(), dy = P.pos.y - this.pos.y; if (!this.awake || this.state === 'leap') return;
    if (P.whipT > 0.08 && d < 3.5 && Math.abs(dy) < 3) { this.hit('whip'); return; }
    if (d > this.r + CFG.radius || dy > this.h + 0.1 || dy < -CFG.height) return;
    if (this.state === 'stunned' && this.invuln <= 0 && (['dive', 'slide', 'rollout', 'pound'].includes(P.state) || (P.vel.y < -1 && dy > this.h * 0.4))) { this.hit('stomp'); this.shove(8, 11); return; }
    if (P.state === 'pound' || (P.vel.y < -1 && dy > this.h * 0.65)) { this.shove(5, 13); Sound.stomp(); return; }
    if (this.state === 'stunned' || this.state === 'reeling' || this.state === 'skid') return pushAway(P.pos, this.pos, this.r + CFG.radius);
    if (hurtPlayer(this.state === 'attack' ? 2 : 1, this.pos.x, this.pos.z) && this.state === 'attack') this.set('cooldown'); else pushAway(P.pos, this.pos, this.r + CFG.radius);
  }
  shove(v, up) { const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, k = Math.hypot(dx, dz) || 1; P.vel.set(dx / k * v, up, dz / k * v); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; }
  hit(how) {
    if (this.invuln > 0 || this.dead) return;
    if (how === 'ball') { if (!['stunned', 'reeling', 'leap'].includes(this.state)) { this.brief = 2; this.set('stunned'); Sound.crash(); HUD.toast('Right in the face! Quick!', 1.8); } return; }
    if (this.state !== 'stunned') { if (this.state !== 'reeling') HUD.toast('Make him headbutt an ice pillar first!', 1.8); this.invuln = 0.4; Sound.land(); if (Player.whipT > 0) { this.shove(8, 6); Player.whipT = 0; } return; }
    this.hp--; this.brief = 0; this.invuln = 1.8; Sound.crash(); puff(this.pos.x, this.pos.y + 2.5, this.pos.z, 0xffe060, 18, 7);
    if (this.hp <= 0) { this.kill(); this.awake = false; this.wave.visible = false; snowPuff(this.pos.x, this.pos.y + 2, this.pos.z, 30, 10); World.enemyStar(10, GL.x, GL.top + GL.base + 2, GL.z, 'Brain Freeze is out cold!'); }
    else { this.set('reeling'); HUD.toast('BRAIN FREEZE: ' + this.hp + ' HIT' + (this.hp > 1 ? 'S' : '') + ' LEFT'); if (!World.crown.some(c => c.live)) World.crown.forEach(growPillar); }
  }
}
function growPillar(c) { if (c.live) return; c.live = true; c.g.visible = true; World.solids.push(c.solid); }
function breakPillar(c) { c.live = false; c.g.visible = false; c.back = 14; World.solids.splice(World.solids.indexOf(c.solid), 1); Sound.crash(); Sound.plink(); for (const y of [1, 3, 5]) puff(c.x, c.solid.y0 + y, c.z, 0xa8ecff, 12, 8); }

// the igloo is a real dome: solid from both sides, and the only way in is up through the floor
function igloo(P) {
  const dx = P.pos.x - GL.den[0] || 0.01, dz = P.pos.z - GL.den[1], d = Math.hypot(dx, dz) || 0.01, y = P.pos.y;
  if (y < -0.7) { World.inDen = d < 7; return; }                              // under the ice: whichever way he comes up
  if (d > 10) World.inDen = false;
  const shell = Math.sqrt(Math.max(0, 64 - (y - 0.3) * (y - 0.3)));           // how wide the dome is at his height
  let to = d;
  if (World.inDen) { to = Math.min(d, Math.sqrt(Math.max(0, 64 - (y + 1.4) * (y + 1.4))) - 0.9); if (y > 5) { P.pos.y = 5; P.vel.y = Math.min(P.vel.y, 0); } }
  else if (y < 8.3) to = Math.max(d, shell + 0.45);
  if (to === d) return;
  const nx = dx / d, nz = dz / d, v = P.vel.x * nx + P.vel.z * nz; P.pos.x = GL.den[0] + nx * to; P.pos.z = GL.den[1] + nz * to;
  if (World.inDen ? v > 0 : v < 0) { P.vel.x -= nx * v; P.vel.z -= nz * v; }
}
/* ---------- once a frame ---------- */
const POLITE = ['Good day to you, sir. I appear to be upside down.', 'Terribly sorry to be a bother. Have you seen my hat?', 'One hates to ask, but my nose has gone missing.', 'I would wave, but I am short one arm.', 'Lovely weather. The sky is under my feet.'];
function stepSnow(dt, playing) {
  const P = Player, W = World, S = W.shake;
  if (playing) {
    // the globe gets picked up and shaken every half minute or so
    S.t -= dt;
    if (S.st === 'calm' && S.t <= 0) { S.st = 'warn'; S.t = 2.6; Sound.rumble(); HUD.toast('Somebody is picking up the globe...', 2.6); }
    else if (S.st === 'warn') { Cam.shake = Math.max(Cam.shake, 0.25); if (S.t <= 0) { S.st = 'on'; S.t = 11; Sound.rumble(); Sound.triple(); } }
    else if (S.st === 'on') { Cam.shake = Math.max(Cam.shake, S.t > 9.6 ? 0.3 : 0); HUD.toast('SHAKE! Low gravity: ' + Math.ceil(S.t), 0.15); if (S.t <= 0) { S.st = 'calm'; S.t = 27; HUD.toast('Settling down.', 1.2); } }
    W.grav = S.st === 'on' ? 0.3 : 1;
    // glass
    const lim = GL.R - 3, r = Math.hypot(P.pos.x, P.pos.y, P.pos.z), flat = Math.hypot(P.pos.x, P.pos.z);
    if (r > lim && flat > 1) { const want = Math.sqrt(Math.max(1, lim * lim - P.pos.y * P.pos.y)), k = want / flat, nx = P.pos.x / flat, nz = P.pos.z / flat, into = P.vel.x * nx + P.vel.z * nz; P.pos.x *= k; P.pos.z *= k; if (into > 0) { P.vel.x -= nx * into; P.vel.z -= nz * into; if (into > 6) { Sound.tone(1900, 1700, 0.3, 'sine', 0.2); HUD.toast('*tink* It is glass.', 1.5); } } }
    // stay off the steep bank while under the ice
    if (P.state === 'swim') { const e = lakeE(P.pos.x, P.pos.z); if (e > 0.89) { P.pos.x = GL.lake.x + (P.pos.x - GL.lake.x) * 0.89 / e; P.pos.z = GL.lake.z + (P.pos.z - GL.lake.z) * 0.89 / e; } }
    igloo(P);
    P.rideCd = (P.rideCd || 0) - dt;
    // tea tray
    const T = W.tray; if (P.state === 'ground' && Math.hypot(P.pos.x - T.x, P.pos.z - T.z) < 1.9 && Math.abs(P.pos.y - T.y) < 2 && P.rideCd <= 0) startSled(5, 0, 12, true);
  }
  const T = W.tray, on = P.state === 'flush' && P.sled && P.sled.tray;
  if (on) { T.m.position.set(P.pos.x, P.pos.y + 0.02, P.pos.z); T.m.rotation.set(0, P.yaw, 0); T.m.scale.setScalar(0.62); } else { T.m.position.set(T.x, T.y + 0.5 + Math.sin(Game.time * 2) * 0.15, T.z); T.m.rotation.set(0.3, Game.time, 0); T.m.scale.setScalar(1); }
  // the avalanche
  const A = W.av; W.slush.visible = !!A;
  if (A) {
    A.t += dt; A.v = Math.min(20.9, 15 + A.t * 0.8); A.l += A.v * dt; const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
    for (let i = 0; i < W.slush.count; i++) { const o = W.slushAt[i], l = A.l - o.l, q = chuteSpot(Math.max(0, l), o.u), b = Math.abs(Math.sin(A.t * o.f + o.l)) * 1.6, k = l < 0 ? 0.01 : o.r * slushClear(q.x, q.y + o.r * 0.7 + b, q.z, o.r); Q.setFromEuler(E.set(A.t * o.f, o.l, 0)); M.compose(new V3(q.x, q.y + o.r * 0.7 + b, q.z), Q, new V3(k, k, k)); W.slush.setMatrixAt(i, M); } W.slush.instanceMatrix.needsUpdate = true;
    if (A.l > 0 && Math.random() < 0.5) { const q = chuteSpot(A.l, rand(-3, 3)); snowPuff(q.x, q.y + 1.5, q.z, 2, 7); } A.roar = (A.roar || 0) - dt; if (A.roar <= 0) { A.roar = 0.5; Sound.noise(0.7, 130, clamp(0.9 - (P.sled ? P.sled.l - A.l : 60) / 60, 0.1, 0.9)); }
    if (playing && P.sled && P.sled.l - A.l < 1) { const q = chuteSpot(P.sled.l, 0); sledOff('BURIED! Back up you go.'); P.set('hurt'); P.vel.set(-q.dz * 9 + q.dx * 6, 9, q.dx * 9 + q.dz * 6); P.jumpType = ''; sledHurt(2); }
  }
  for (const b of W.balls) if (Math.random() < dt * 28) puff(b.m.position.x, b.m.position.y, b.m.position.z, 0xbfe4ff, 1, 1.2);   // a trail, so a snowball shows up against snow
  stepBalls(dt, playing); rollers(dt, playing); icicles(dt, playing); mittens(dt, playing);
  for (const c of W.crown) if (!c.live && W.boss.dead === false) { c.back -= dt; if (c.back <= 0 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > 4 && Math.hypot(W.boss.pos.x - c.x, W.boss.pos.z - c.z) > 5) growPillar(c); }
  // thin ice and crumbling blocks: stand on one too long and it goes
  for (const c of W.brittle) {
    const under = playing && P.ground === c.solid && P.state !== 'air';
    if (c.st === 'ok') { if (under) { c.st = 'crack'; c.t = c.hold; Sound.plink(); } }
    else if (c.st === 'crack') { c.t -= dt; c.m.position.y = c.y + Math.sin(c.t * 60) * 0.05; if (c.t <= 0) { c.st = 'gone'; c.t = c.back; W.solids.splice(W.solids.indexOf(c.solid), 1); c.m.visible = false; Sound.crash(); puff(c.x, c.y, c.z, 0xa8ecff, 16, 6); if (P.ground === c.solid) P.ground = null; } }
    else { c.t -= dt; if (c.t <= 0 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > c.w) { c.st = 'ok'; c.m.visible = true; c.m.position.y = c.y; W.solids.push(c.solid); } }
  }
  W.den.visible = !((W.inDen || P.pos.y < -0.7) && Math.hypot(P.pos.x - GL.den[0], P.pos.z - GL.den[1]) < 8);
  if (!playing) return;
  for (const g of W.gems) if (g.live && g.m.position.distanceTo(new V3(P.pos.x, P.pos.y + 0.9, P.pos.z)) < 1.9) { g.live = false; g.m.visible = false; W.gemCount++; Sound.slice(); puff(P.pos.x, P.pos.y + 1, P.pos.z, 0xffa0e0, 14, 6); HUD.toast('GEM ' + W.gemCount + ' OF 5', 2); if (W.gemCount === 5) W.enemyStar(11, g.m.position.x, g.m.position.y + 0.4, g.m.position.z, 'All 5 gems!'); }
  // hang about at the foot of a crack and you get told how it works
  for (const c of W.cracks) if (c.t < 9 && Math.abs(P.pos.x - c.x) < 2 && Math.abs(P.pos.z - c.z) < 2.6 && Math.abs(P.pos.y - c.y) < 4) { c.t += dt; if (c.t > 0.7) { for (const o of W.cracks) o.t = 9; HUD.toast('Claw marks... Jump at a wall, then jump again off it', 4); } }
  // the gentleman snowman
  const F = W.gent, near = Math.hypot(P.pos.x - F.x, P.pos.z - F.z) < 7 && P.pos.y < 8, have = W.bits.filter(b => b.got).length;
  for (const b of W.bits) if (!b.got && b.m.position.distanceTo(new V3(P.pos.x, P.pos.y + 0.9, P.pos.z)) < 2) { b.got = true; b.m.visible = false; Sound.slice(); puff(P.pos.x, P.pos.y + 1.2, P.pos.z, 0xffe060, 12, 5); HUD.toast(have === 2 ? 'Got his ' + b.name + '! That is everything. Take it back to him.' : 'Got his ' + b.name + '! (' + (have + 1) + ' of 3)', 3); }
  F.talk -= dt;
  if (F.flip > 0) { F.flip = Math.min(1, F.flip + dt / 1.1); const k = smooth(F.flip); F.g.rotation.z = Math.PI * (1 - k); F.g.position.y = F.y + lerp(7.6, 0, k) + Math.sin(k * Math.PI) * 4; if (F.flip === 1 && !F.done) { F.done = true; Sound.pound(); snowPuff(F.x, F.y + 1, F.z, 20, 7); W.enemyStar(12, F.x - 4, F.y + 1.7, F.z + 3, 'Much obliged, my good raccoon!'); } }
  else if (near && have === 3) { F.flip = 0.001; F.hat.visible = F.nose.visible = F.arm.visible = true; Sound.triple(); }
  else if (near && F.talk <= 0) { F.talk = 4.5; HUD.toast('“' + (have && F.n % 2 ? 'Splendid! Only ' + (3 - have) + ' more to find.' : POLITE[F.n % POLITE.length]) + '”', 4); F.n++; Sound.tone(420, 520, 0.12, 'triangle', 0.15); Sound.tone(520, 460, 0.14, 'triangle', 0.15, 0.13); }
}

/* ---------- pieces of the world ---------- */
function frostTree(x, z, h, k) {
  const y = terrainAt(x, z); addPole(x, z, y - 0.3, y + h, TX.bark, 0.05 * h > 0.7 ? 0.7 : 0.05 * h);
  for (const [r, ht, at] of [[0.27, 0.36, 0.44], [0.21, 0.32, 0.66], [0.14, 0.27, 0.87]]) { deco(new THREE.ConeGeometry(r * h, ht * h, 9, 1, true), TX.frosts[k % 4], x, y + h * at, z, srand() * 6); deco(new THREE.ConeGeometry(r * h * 0.66, ht * h * 0.6, 9, 1, true), TX.snow, x, y + h * (at + ht * 0.225), z, srand() * 6); }
  groundShade(x, z, h * 0.5, h * 0.5);
}
function candyLamp(x, z) { const y = terrainAt(x, z); addPole(x, z, y, y + 7, TX.candy, 0.3); deco(new THREE.SphereGeometry(0.9, 9, 7), TX.litWin, x, y + 7.6, z); deco(new THREE.ConeGeometry(1.15, 0.8, 9), TX.snow, x, y + 8.6, z); halo(x, y + 7.6, z, 9, 0xffc860, 0.6); }
function cottage(x, z, axis, wall, roof) {                         // Reggie-sized, 11 by 9
  const y = GL.base, W = axis === 'x' ? 11 : 9, D = axis === 'x' ? 9 : 11; block(x, y - 0.6, z, W, 7.6, D, wall, { tile: 4, grind: false }); groundShade(x, z, W + 4, D + 4);
  pitchedRoof(x, z, y + 7, 6.7, 5.7, 5.4, axis, roof, wall, 1.2);
  const P = (u, h, v) => axis === 'x' ? [x + u, h, z + v] : [x + v, h, z + u];
  for (const s of [-1, 1]) { const a = 0.12, b = 0.72, e = 0.32, hint = axis === 'x' ? [0, 1, s] : [s, 1, 0]; addStatic(quadGeo([P(-6.8, y + 7 + 5.4 * (1 - b) + e, s * 5.7 * b), P(6.8, y + 7 + 5.4 * (1 - b) + e, s * 5.7 * b), P(6.8, y + 12.4 + e, 0), P(-6.8, y + 12.4 + e, 0)], hint, [[0, 0], [2, 0], [2, 1], [0, 1]]), vmat(TX.snow)); for (let i = 0; i < 6; i++) { const [px, py, pz] = P(-5.6 + i * 2.25, y + 7 + 5.4 * (1 - b) + 0.12, s * 5.7 * b); deco(new THREE.IcosahedronGeometry(1.1, 1).scale(1, 0.38, 0.8), TX.snow, px, py, pz); } }
  // door and lit windows on the side that faces the plaza, windows on the rest
  const faces = [[0, 1], [0, -1], [1, 0], [-1, 0]], toward = faces.reduce((m, f) => f[0] * (-14 - x) + f[1] * (102 - z) > m[0] * (-14 - x) + m[1] * (102 - z) ? f : m);
  for (const f of faces) { const F = side(x, z, f[0], f[1], (f[0] ? W : D) / 2), door = f === toward; if (door) { F.dab(0, y, 0, 2.9, 4.8, 0.2, 0xffffff); F.trim(0, y, 0.08, 2.3, 4.4, 0.24, TX.doorRed); F.dab(0, y - 0.1, 0, 3.4, 0.35, 1.4, 0xe8eefa); } for (const a of door ? [-3.2, 3.2] : [0]) { F.dab(a, y + 2.4, 0, 2.6, 2.6, 0.18, 0xffffff); F.trim(a, y + 2.65, 0.06, 2.1, 2.1, 0.22, TX.litWin); F.dab(a, y + 2.2, 0, 3, 0.3, 0.6, 0xf4f8ff); } if (door) { const [hx, hz] = F.at(0, 1.4); halo(hx, y + 3.6, hz, 11, 0xffb050, 0.4); } }
  const [cx, , cz] = P(3, 0, -2.2); block(cx, y + 9, cz, 1.8, 5.6, 1.8, TX.brick, { tile: 2 }); block(cx, y + 14.6, cz, 2.3, 0.45, 2.3, TX.snow); World.movers.push({ update: () => { if (Math.random() < 0.03 && Math.hypot(Player.pos.x - x, Player.pos.z - z) < 90) puff(cx, y + 15.6, cz, 0xe8e0f4, 1, 2); } });
}
function plank(s, u, size) { const p = onPath(s, u); loose(p.x, p.y, p.z, size, 1.6, TX.ice); }   // floats, so nothing stands in the chute below to get stuck behind
function loose(x, y, z, w, h, tex) { const m = new THREE.Mesh(boxGeo(w, h, w, 3), vmat(tex)); const c = new THREE.Mesh(boxGeo(w * 1.04, 0.3, w * 1.04, 3), vmat(TX.snow)); if (tex !== TX.iceCrack && World.level === 3) { c.position.y = h / 2; m.add(c); } m.position.set(x, y - h / 2, z); World.group.add(m); const s = { x0: x - w / 2, x1: x + w / 2, z0: z - w / 2, z1: z + w / 2, y0: y - h, y1: y, ice: tex === TX.iceCrack, loose: true }; World.solids.push(s); return { m, s }; }
function floe(p, dir, amp, rate, phase) { // slides (or bobs, when dir has a y) on a sine
  const { m, s } = loose(p.x, p.y, p.z, 4.4, 1.6, TX.ice); let last = 0;
  World.movers.push({ update: t => { const k = Math.sin(t * rate + phase) * amp, d = k - last; last = k; s.dx = dir[0] * d; s.dz = dir[2] * d; s.x0 += s.dx; s.x1 += s.dx; s.z0 += s.dz; s.z1 += s.dz; s.y0 += dir[1] * d; s.y1 += dir[1] * d; m.position.x += s.dx; m.position.y += dir[1] * d; m.position.z += s.dz; } });
}
function brittle(x, y, z, w, h, hold, back, tex) { const { m, s } = loose(x, y, z, w, h, tex); World.brittle.push({ m, solid: s, x, y: m.position.y, z, w, st: 'ok', t: 0, hold, back }); }
// cracks in the cliff between one lap and the next, climbed by kicking from wall to wall. Square to the world,
// so they sit where the mountain faces straight along z: dir is +1 for the village side, -1 for the back.
const CRACK = { half: 2, wall: 1.7, deep: 4.3 };
function rib(cx, q, dir, y, h, face, out, spread) {                     // rock that swells out of the cliff on one side of a crack
  const { half: W, wall: T } = CRACK, back = face - 6.5, x0 = cx + q * W, zOf = r => GL.z + dir * r, n = 4;
  const hit = (a, b, r) => { World.solids.push({ x0: Math.min(x0 + q * a, x0 + q * b), x1: Math.max(x0 + q * a, x0 + q * b), z0: Math.min(zOf(back), zOf(r)), z1: Math.max(zOf(back), zOf(r)), y0: y, y1: y + h, noCam: true, can: true }); };
  const line = [[0, out], [T, out]]; for (let i = 1; i <= n; i++) line.push([T + spread * i / n, lerp(out, face - 5, (i / n) ** 0.8) + (i < n ? Math.sin(i * 2.3 + y) * 0.25 : 0)]);
  hit(0, T, out); for (let i = 1; i < line.length - 1; i++) hit(line[i][0], line[i + 1][0], (line[i][1] + line[i + 1][1]) / 2);
  const wall = (a, b, hint, w) => addStatic(quadGeo([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], hint, [[0, 0], [w / 11, 0], [w / 11, h / 11], [0, h / 11]]), vmat(TX.crag)), at = p => [x0 + q * p[0], zOf(p[1])];
  wall(at([0, back]), at([0, out]), [-q, 0, 0], out - back);
  for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], A = at(a), B = at(b), w = Math.hypot(A[0] - B[0], A[1] - B[1]); wall(A, B, [q * 0.4, 0, dir], w); for (const [yy, up, t] of [[y + h, 1, TX.snow], [y, -1, TX.crag]]) addStatic(quadGeo([[A[0], yy, A[1]], [B[0], yy, B[1]], [B[0], yy, zOf(back)], [A[0], yy, zOf(back)]], [0, up, 0], [[0, 0], [w / 4, 0], [w / 4, 2], [0, 2]]), vmat(t)); }
}
// one pitch: a floor at y, a rock face at the back, up to a ledge at y + up. kind 'kick' is a crack to wall jump, 'pole' is an icicle to climb and flip off.
// open: the side (-1, 1) you long jump in from, where the rib hangs clear of the floor. away: the side you leave by, a short runway level with the ledge
function pitch(kind, cx, dir, y, up, face, open = 0, away = 0) {
  const { half: W, deep: D } = CRACK, kick = kind === 'kick', out = kick ? face + D + 0.5 : face, mid = GL.z + dir * (face - 3.25);
  const st = block(cx, y - 0.5, mid, W * 2, up + 0.5, 6.5, TX.crag, { tile: 11 }); st.noCam = true; block(cx, y + up - 0.3, mid, W * 2, 0.31, 6.6, TX.snow, { tile: 4, ghost: true });
  for (const q of [-1, 1]) {
    const from = kick && q === open ? y + 4.6 : y - 1.5, to = y + up + (away || !kick ? 0 : q > 0 ? 1.5 : 0.8); rib(cx, q, dir, from, to - from, face, out, q === away ? 1.5 : 5.5);
    if (kick) for (let i = 0; i < 3; i++) for (let c = 0; c < 3; c++) if (y + 2.4 + i * 3.4 > from + 0.5) paint(boxGeo(0.06, 0.8, 0.08, 0), 0x5a5a92, cx + q * (W - 0.02), y + 2.6 + i * 3.4 + (q > 0 ? 1.7 : 0), GL.z + dir * (face + 1.6 + c * 0.27));   // old claw marks
  }
  if (!kick) { const z = GL.z + dir * (face + 3.3), h = up - 2; World.poles.push({ x: cx, z, r: 0.28, y0: y, y1: y + h, open: true }); deco(new THREE.CylinderGeometry(0.3, 0.42, h, 7), TX.ice, cx, y + h / 2, z); deco(new THREE.ConeGeometry(0.95, 1.1, 7), TX.snow, cx, y + 0.4, z); }
  for (const h of [0.4, 0.75]) addCap(cx + (h < 0.5 ? -0.9 : 0.9), GL.z + dir * (face + (kick ? 1.8 : 3.3)), y + up * h);
}
// how far out from the middle the rock face of pitch k - 1 (and so the ledge above it) stands
const climbFace = (s, xs, k) => { const r0 = pathR(s) - pathW(s), r1 = s + 1 >= GL.T ? pathR(GL.T) + 6 : pathR(s + 1) + pathW(s + 1), r = lerp(r0, r1, k / xs.length); return Math.sqrt(r * r - xs[k - 1] ** 2) + CRACK.deep - 0.4 + (k === 1 ? 2.2 : 0); };   // the first one stands clear of the foot of the cliff
function climb(s, dir, xs, kinds) {                              // xs: where each pitch stands. A change of x is a long jump
  const y0 = pathY(s), N = xs.length, up = (pathY(s + 1) - y0) / N;
  xs.forEach((cx, k) => {
    const y = y0 + k * up, f = climbFace(s, xs, k + 1), hop = k && xs[k - 1] !== cx ? Math.sign(xs[k - 1] - cx) : 0, on = k < N - 1 && xs[k + 1] !== cx ? Math.sign(xs[k + 1] - cx) : 0;
    pitch(kinds[k], cx, dir, y, up, f, hop, on);
    if (hop) { const z = GL.z + dir * (f + 1); block(cx, y - 1.6, z, CRACK.half * 2 + 3.4, 1.6, 8.6, TX.crag, { tile: 11 }); block(cx, y - 0.3, z, CRACK.half * 2 + 3.5, 0.31, 8.7, TX.snow, { tile: 4, ghost: true }); }   // the shelf you land on
    if (kinds[k] === 'kick') World.cracks.push({ x: cx, z: GL.z + dir * (f + 2), y, t: 0 });
  });
}
function island(x, y, z, r, k) {
  for (const [a, b] of [[0.92, 0.5], [0.5, 0.92], [0.74, 0.74]]) World.solids.push({ x0: x - r * a, x1: x + r * a, z0: z - r * b, z1: z + r * b, y0: y - 1.6, y1: y });
  deco(new THREE.CylinderGeometry(r, r * 1.04, 0.9, 14), TX.snow, x, y - 0.45, z); const g = new THREE.CylinderGeometry(r * 0.98, r * 0.12, r * 1.5, 9, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + Math.sin(i * 12.9) * 0.1; p.setX(i, p.getX(i) * n); p.setZ(i, p.getZ(i) * n); } g.computeVertexNormals(); deco(g, TX.crag, x, y - 0.8 - r * 0.75, z);
  const c = r * 0.62; for (const [dx, dz, q] of [[c, 0.4, 2.6], [-c * 0.8, -c * 0.6, 1.9]]) { for (const [rr, at] of [[0.34, 0.5], [0.24, 0.9]]) deco(new THREE.ConeGeometry(rr * q * 1.5, q * 0.9, 8), TX.frosts[k % 4], x + dx, y + q * at, z + dz); deco(new THREE.ConeGeometry(q * 0.22, q * 0.5, 8), TX.snow, x + dx, y + q * 1.2, z + dz); }
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.85), new THREE.MeshLambertMaterial({ color: 0xff86d4, emissive: 0x902f74, flatShading: true })); m.scale.y = 1.3; m.position.set(x, y + 1.7, z); World.group.add(m); World.gems.push({ m, live: true }); halo(x, y + 1.7, z, 6, 0xff90e0, 0.5); World.movers.push({ update: t => { m.rotation.y = t * 2; } });
}

/* ---------- the level ---------- */
function buildSnow() {
  seed = 4100; World = newWorld(); const W = World, L = GL.lake;
  Object.assign(W, { level: 3, mood: 'snow', cell: 200, cliffs: true, air: 1.9, spawnYaw: Math.PI, shake: { st: 'calm', t: 24 }, gems: [], gemCount: 0, bits: [], rolls: [], rollGuns: [], icicles: [], mittens: [], brittle: [], cracks: [], crown: [], bumps: [], av: null });
  Player.sled = null; Player.rideCd = 0; W.inDen = false; Player.steep = 0;
  W.terrain = globeHeight; globeGround(); W.spawn.set(0, terrainAt(0, 158), 158); chuteBuild(); chuteMesh();
  W.kill = p => p.y < -45;
  W.icy = P => { if (P.ground) return !!P.ground.ice; const q = pathAt(P.pos.x, P.pos.y, P.pos.z); return !!q && SLICK.some(([a, b]) => q.s > a && q.s < b); };
  W.ride = P => { if (P.vel.y > 0 || P.rideCd > 0 || !['air', 'ground', 'dive', 'pound', 'hurt', 'slide', 'rollout'].includes(P.state)) return false; const q = chuteNear(P.pos.x, P.pos.z); if (!q || Math.abs(q.u) > CHUTE.half - 0.3 || q.l < 8 || q.l > CHUTE.len - 12 || inGap(q.l)) return false; const h = chuteSpot(q.l, q.u).y; if (P.pos.y > h + 0.2 || P.pos.y < h - 1.1) return false; startSled(q.l, q.u, 9, false); return true; };

  /* ---- the lake: a lid of ice with two holes and three thin patches ---- */
  const cuts = [[...GL.hole], [...GL.den]], thin = [[112, 102], [106, 62], [122, 90]];
  for (let z = L.z - L.rz - 2; z < L.z + L.rz + 2; z += 2) {
    const c = z + 1, k = 1 - ((c - L.z) / L.rz) ** 2, half = L.rx * Math.sqrt(Math.max(0, k)) + 1.5; if (k <= 0 && half < 2) continue;
    let spans = [[L.x - half, L.x + half]]; const cut = (a, b) => { spans = spans.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([m, n]) => n - m > 0.05)); };
    for (const [x, hz, r] of cuts) { const d = Math.abs(c - hz); if (d < r) { const w = Math.sqrt(r * r - d * d); cut(x - w, x + w); } } for (const [x, hz] of thin) if (Math.abs(c - hz) < 4) cut(x - 4, x + 4);
    for (const [a, b] of spans) { W.solids.push({ x0: a, x1: b, z0: z, z1: z + 2, y0: -1, y1: 0.35, ice: true }); slab(a, b, z, z + 2, TX.ice, 0.35, 11); addStatic(quadGeo([[a, -1, z], [b, -1, z], [b, -1, z + 2], [a, -1, z + 2]], [0, -1, 0], [[a / 11, z / 11], [b / 11, z / 11], [b / 11, z / 11 + 0.18], [a / 11, z / 11 + 0.18]], 0.8), vmat(TX.ice)); }
  }
  for (const [x, z] of thin) brittle(x, 0.35, z, 8, 0.5, 0.75, 6, TX.iceCrack);
  for (const [x, z, r] of cuts) { const t = new THREE.TorusGeometry(r + 0.35, 0.38, 6, 20); t.rotateX(Math.PI / 2); deco(t, TX.snow, x, 0.42, z); const c = new THREE.CylinderGeometry(r + 0.1, r + 0.1, 1.4, 20, 1, true), m = new THREE.Mesh(c, new THREE.MeshLambertMaterial({ map: TX.ice, side: THREE.DoubleSide })); m.position.set(x, -0.35, z); W.group.add(m); waterSheet(new THREE.CircleGeometry(r + 0.1, 20), x, -0.2, z, 6, 0x4a8ad0, 0.85); }
  W.waters.push({ inside: (x, z) => lakeE(x, z) < 1, y: -0.2, deep: true, fog: 0x1c4a7c });
  // under the lid
  for (const [x, z, r] of [[100, 86, 2.4], [113, 76, 3], [126, 86, 2.6], [122, 66, 2.2], [98, 72, 2.2], [132, 78, 1.6]]) { const y = globeHeight(x, z); deco(new THREE.CylinderGeometry(r, r * 1.3, -y - 0.9, 8), TX.ice, x, (y - 1) / 2, z); W.solids.push({ x0: x - r * 0.9, x1: x + r * 0.9, z0: z - r * 0.9, z1: z + r * 0.9, y0: y, y1: -1.05 }); }
  for (let i = 0; i < 24; i++) { const a = srand() * 6.283, r = Math.sqrt(srand()) * 0.7, x = L.x + Math.cos(a) * L.rx * r, z = L.z + Math.sin(a) * L.rz * r; deco(new THREE.ConeGeometry(0.4, 3 + srand() * 4, 4), TX.frosts[i % 4], x, globeHeight(x, z) + 1.6, z); }
  for (let i = 0; i < 7; i++) { const f = new THREE.Group(); part(SPH(0.7, 8, 6), i % 2 ? TX.carrot : TX.frosts[3], 0, 0, 0, f).scale.set(0.5, 0.8, 1.2); part(CONE(0.5, 0.8, 4), TX.frosts[2], 0, 0, -1, f).scale.x = 0.3; bake(f); W.group.add(f); W.movers.push({ update: t => { const a = t * (0.25 + i * 0.03) + i, r = 0.28 + i * 0.06; f.position.set(L.x + Math.cos(a) * L.rx * r, -7 - (i % 4) * 2.4 + Math.sin(t + i), L.z + Math.sin(a) * L.rz * r); f.rotation.y = Math.atan2(-Math.sin(a) * L.rx, Math.cos(a) * L.rz); } }); }
  capLine(GL.hole[0], GL.hole[1], 100, 80, 4, -4, -9); capLine(106, 80, 119, 80, 3, -10, -10); capLine(127, 77, GL.den[0], GL.den[1], 4, -9, -4);
  for (const [x, z, q] of [[104, 80, 5], [118, 78, 5], [132, 74, 5]]) halo(x, -9, z, q, 0x9ae8ff, 0.45);
  halo(GL.den[0], -2, GL.den[1], 9, 0xffe060, 0.6);
  // igloo: no door, only a hole in the floor
  { const [x, z] = GL.den; const g = new THREE.SphereGeometry(8, 16, 8, 0, 6.2832, 0, Math.PI / 2), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 9, a.getY(i) * 5); W.den = new THREE.Mesh(g, mat(TX.igloo)); W.den.position.set(x, 0.3, z); W.group.add(W.den);
    sign(x - 9.4, 2.7, z + 3.4, ['NO DOOR', 'try the fish entrance'], 4.4, -Math.PI / 2); addStar(13, x, 2.1, z); }
  paint(boxGeo(0.25, 2.4, 0.25, 0), 0x8a5e34, 77, 1.5, 96); sign(77, 3.1, 96.2, ['FISHING HOLE', 'cold. very cold.'], 4.2); sign(77, 3.1, 95.8, ['FISHING HOLE', 'cold. very cold.'], 4.2, Math.PI);
  block(89.6, 0.35, 95, 1.4, 1, 1.4, TX.crate, { tile: 1.4 });

  /* ---- the village ---- */
  cottage(-52, 96, 'z', TX.wallCream, TX.roofPink); cottage(-44, 122, 'x', TX.wallBlue, TX.roofGrape); cottage(-70, 114, 'z', TX.wallRose, TX.roofMint); cottage(-20, 130, 'x', TX.wallLime, TX.roofOrange); cottage(-74, 86, 'x', TX.wallBlue, TX.roofPink); cottage(26, 128, 'x', TX.wallCream, TX.roofMint);
  crate(-13, 132, 2.8, GL.base); crate(-13, 129, 1.6, GL.base); block(-28, GL.base, 132, 3, 4.4, 3, TX.candyBlue, { tile: 3 });
  block(-37.2, GL.base, 131, 3, 3, 3, TX.candy, { tile: 3 }); block(-41, GL.base, 131, 3.4, 6, 3.4, TX.candyBlue, { tile: 3 });   // presents: the way up to the hat
  for (const [x, z, s, t] of [[-33, 112, 2, TX.candy], [-30.6, 112.6, 1.4, TX.candyBlue], [-60, 104, 1.8, TX.candyBlue], [14, 134, 2, TX.candy], [38, 122, 1.6, TX.candy]]) block(x, GL.base, z, s, s, s, t, { tile: s });
  for (const [x, z] of [[-9, 150], [9, 142], [-9, 118], [9, 96], [-9, 78], [9, 68], [-36, 92], [-62, 100], [36, 108], [58, 96]]) candyLamp(x, z);
  paint(boxGeo(0.3, 3, 0.3, 0), 0x8a5e34, 7.5, 2, 116); sign(7.5, 4, 116.2, ['SUMMIT: UP', 'LAKE: RIGHT, VILLAGE: LEFT'], 6);
  paint(boxGeo(0.3, 3, 0.3, 0), 0x8a5e34, -7, 2, 63); sign(-7, 4, 63.2, ['NO RAILINGS', 'mind the edge'], 5);
  // snow fort, handy against chuckers
  for (const [x, z, w, d] of [[30, 82, 9, 1.6], [25.8, 85, 1.6, 6], [56, 116, 7, 1.6]]) block(x, GL.base, z, w, 2, d, TX.igloo, { tile: 3 });

  /* ---- the gentleman ---- */
  { const x = 20, z = 106, y = terrainAt(x, z), g = new THREE.Group(); W.group.add(g);
    part(SPH(2.1, 13, 9), TX.snow, 0, 1.7, 0, g); part(SPH(1.55, 12, 8), TX.snow, 0, 4.3, 0, g); const hd = pivot(0, 6.4, 0, g); part(SPH(1.1, 11, 8), TX.snow, 0, 0, 0, hd);
    for (const s of [-1, 1]) { part(SPH(0.17, 6, 5), TX.coal, s * 0.38, 0.25, 1, hd); part(SPH(0.14, 5, 4), TX.coal, s * 0.42, -0.42, 0.95, hd); } for (const s of [-0.2, 0, 0.2]) part(SPH(0.12, 5, 4), TX.coal, s, -0.52, 0.98, hd); for (const q of [3.7, 4.4, 5]) part(SPH(0.17, 6, 5), TX.coal, 0, q, 1.5 - Math.abs(q - 4.3) * 0.15, g);
    const sc = new THREE.TorusGeometry(1, 0.3, 6, 16); sc.rotateX(Math.PI / 2); part(sc, TX.scarf, 0, 5.5, 0, g); part(BOX(0.5, 1.7, 0.2), TX.scarf, 0.6, 4.7, 1.45, g); const arm = s => { const a = pivot(s * 1.3, 4.7, 0, g); part(CYL(0.09, 0.14, 2.6, 5), TX.bark, s * 1.1, 0.5, 0, a).rotation.z = -s * 1.1; part(CYL(0.06, 0.08, 0.8, 4), TX.bark, s * 1.9, 1.2, 0, a); return a; }; arm(-1);
    const nose = part(CONE(0.24, 1.5, 7), TX.carrot, 0, -0.05, 1.7, hd); nose.rotation.x = Math.PI / 2; const hat = pivot(0, 0.85, 0, hd); part(CYL(1.35, 1.35, 0.16, 14), TX.coal, 0, 0, 0, hat); part(CYL(0.85, 0.8, 1.5, 12), TX.coal, 0, 0.8, 0, hat); part(CYL(0.88, 0.86, 0.3, 12), TX.mitten, 0, 0.25, 0, hat);
    const right = arm(1); hat.visible = nose.visible = right.visible = false; g.position.set(x, y + 7.6, z); g.rotation.z = Math.PI; g.rotation.y = -0.5; W.gent = { g, x, y, z, hat, nose, arm: right, flip: 0, done: false, talk: 0, n: 0 }; W.solids.push({ x0: x - 1.8, x1: x + 1.8, z0: z - 1.8, z1: z + 1.8, y0: y, y1: y + 7, noCam: true, can: true }); groundShade(x, z, 6, 6);
    const bit = (name, src, px, py, pz) => { const m = new THREE.Group(), c = src.clone(); c.visible = true; c.position.set(0, 0, 0); c.traverse(o => { o.visible = true; }); m.add(c); m.position.set(px, py, pz); W.group.add(m); W.bits.push({ name, m, got: false }); halo(px, py, pz, 6, 0xffe060, 0.5); W.movers.push({ update: t => { m.rotation.y = t * 1.6; m.position.y = py + Math.sin(t * 2.2) * 0.15; } }); };
    bit('hat', hat, -44 + 3, GL.base + 15.9, 122 - 2.2);                               // on the blue cottage's chimney
    { const tx = -100, tz = 40, ty = terrainAt(tx, tz); frostTree(tx, tz, 26, 2); bit('nose', nose, tx, ty + 27.6, tz); }                    // on top of the tallest tree
    { const p = onPath(0.53, -6); bit('arm', right, p.x, p.y + 1.6, p.z); } }

  /* ---- up the mountain ---- */
  const face = (s, f = 1) => { const p = onPath(s); return Math.atan2(p.up[0] * f, p.up[1] * f); };
  const caps = (s0, s1, n, u = 0) => { for (let i = 0; i < n; i++) { const p = onPath(lerp(s0, s1, n < 2 ? 0 : i / (n - 1)), u); addCap(p.x, p.z, Math.max(p.y, terrainAt(p.x, p.z)) + 0.8); } };
  const chuck = (s, u, range = 30) => { const p = onPath(s, u); W.enemies.push(new Chucker(p.x, terrainAt(p.x, p.z), p.z, range)); };
  const can = (s, u) => { const p = onPath(s, u); addCan(p.x, p.z, terrainAt(p.x, p.z)); };
  const gun = (s0, s1, every) => { const p = onPath(s1, -0.5), g = new THREE.Group(); part(SPH(2.6, 12, 8), TX.snow, 0, 1, 0, g); part(CYL(1.5, 1.2, 2.6, 12), TX.tin, 0, 2, 1.7, g).rotation.x = Math.PI / 2; part(CYL(1.2, 1.2, 0.2, 12), TX.coal, 0, 2, 3, g).rotation.x = Math.PI / 2; const f = pivot(0, 3.4, 1, g); angryFace(f, 0, 0.6, 2.2); bake(g); const w = pathW(s1); g.position.set(p.x - p.out[0] * (w - 0.5), p.y, p.z - p.out[1] * (w - 0.5)); g.rotation.y = Math.atan2(-p.up[0], -p.up[1]); W.group.add(g); W.solids.push({ x0: g.position.x - 1.8, x1: g.position.x + 1.8, z0: g.position.z - 1.8, z1: g.position.z + 1.8, y0: p.y - 1, y1: p.y + 3.2, noCam: true, can: true }); W.rollGuns.push({ s0, s1, every, t: 0.6, face: f }); };
  const arch = (s, n) => { // a stone arch across the path with a row of grumps
    const p = onPath(s), w = pathW(s), a = Math.atan2(p.out[0], p.out[1]), g = boxGeo(3, 2.4, w * 2 + 8, 4); g.rotateY(a); g.translate(p.x, p.y + 10.6, p.z); addStatic(g, vmat(TX.crag)); const t = boxGeo(3.6, 0.8, w * 2 + 8.6, 4); t.rotateY(a); t.translate(p.x, p.y + 12, p.z); addStatic(t, vmat(TX.snow)); const q = onPath(s, w + 2.4); for (const [k, r] of [[0, 1.7], [4, 1.4], [8, 1.5]]) deco(new THREE.CylinderGeometry(r, r * 1.15, 5, 7), TX.crag, q.x, p.y - 1 + k, q.z, k); W.solids.push({ x0: q.x - 1.3, x1: q.x + 1.3, z0: q.z - 1.3, z1: q.z + 1.3, y0: p.y - 8, y1: p.y + 10, noCam: true, can: true });
    for (let i = 0; i < n; i++) { const o = onPath(s, lerp(-w + 1.4, w - 1.4, n < 2 ? 0.5 : i / (n - 1))); addIcicle(o.x, p.y + 9.5, o.z, 0.9 + (i % 2) * 0.2); } };

  caps(0.01, 0.07, 6); chuck(0.1, 3.5); gun(0.115, 0.215, 2.9); caps(0.13, 0.2, 5, 3); chuck(0.29, 6); can(0.27, -7); can(0.31, -7); caps(0.27, 0.32, 5); candyLampAt(0.3, 7.5);
  plank(0.3785, 2, 4.2); plank(0.3872, -2, 4.2); arch(0.42, 4); arch(0.445, 4); caps(0.41, 0.46, 5); chuck(0.5, 6.5); chuck(0.555, -5.5); can(0.52, 7.5); can(0.54, 7.5);
  for (const s of [0.605, 0.632, 0.662, 0.684]) addMitten(s, s > 0.65 ? TX.scarf : TX.mitten); caps(0.6, 0.69, 7, 1.4);
  caps(0.73, 0.83, 6, -3); chuck(0.845, -3.5); { const a = onPath(0.8733), b = onPath(0.8875); floe(a, [a.out[0], 0, a.out[1]], 4.2, 1.1, 0); floe(b, [b.out[0], 0, b.out[1]], 4.2, 1.1, 2.6); }
  can(1.01, -8); can(1.045, -5); can(1.02, 8); caps(0.95, 1.02, 6, 3); chuck(0.985, 7); candyLampAt(0.99, -8.5);
  gun(1.055, 1.235, 2.5); caps(1.08, 1.21, 7, -3); chuck(1.27, 3.2);
  { const a = onPath(1.3135), b = onPath(1.3315); floe(a, [0, 1, 0], 2.4, 1.3, 0); floe(b, [0, 1, 0], 2.4, 1.3, 2.2); }
  arch(1.38, 4); arch(1.41, 3); arch(1.44, 4); caps(1.37, 1.45, 6); chuck(1.47, 6); chuck(1.545, 6); can(1.535, 7.5); can(1.55, -7.5);
  caps(1.58, 1.68, 6); for (const s of [1.71, 1.745, 1.78, 1.82]) addMitten(s, s > 1.76 ? TX.scarf : TX.mitten); caps(1.7, 1.84, 6, 1.5); arch(1.9, 4);
  can(2.02, -6); can(2.05, -6); chuck(2.03, 5); caps(2, 2.06, 4); caps(2.1, 2.17, 4, 2);
  for (const s of [2.216, 2.23, 2.244]) { const p = onPath(s, s === 2.23 ? 1.6 : -1); brittle(p.x, p.y, p.z, 3.2, 1.6, 0.6, 3, TX.ice); }
  caps(2.29, 2.44, 6); chuck(2.39, 3, 22);   // too short a throw to reach anyone still jumping the blocks
  arch(2.42, 3);
  climb(1, 1, [-18, 0, 0], ['pole', 'kick', 'pole']); climb(1.5, -1, [0, -18, 0], ['kick', 'pole', 'kick']);
  // ice stairs: a shortcut for good climbers, from low on the first lap to the second
  for (let i = 0; i < 10; i++) { const r = 91.5 - i * 2.02, a = 0.158 * 6.2832 + (i % 2 ? 1.9 : -1.9) / r, x = GL.x + Math.sin(a) * r, z = GL.z + Math.cos(a) * r, top = pathY(0.158) + (i + 1) * 3.85; block(x, top - 5, z, 3.6, 4.7, 3.6, TX.ice, { tile: 4 }); block(x, top - 0.3, z, 3.7, 0.3, 3.7, TX.snow, { tile: 4, ghost: true }); W.solids[W.solids.length - 1].y1 = top; if (i % 3 === 1) addCap(x, z, top + 0.8); }
  { const p = onPath(0.15, -5); sign(p.x, p.y + 3.2, p.z, ['ICE STAIRS', 'for show-offs'], 3.6, Math.atan2(p.out[0], p.out[1])); }

  /* ---- the summit ---- */
  const top = GL.top + GL.base;
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.31, x = GL.x + Math.sin(a) * 18.6, z = GL.z + Math.cos(a) * 18.6, h = 8 + (i % 3) * 2.5, g = new THREE.Group(); g.position.set(x, top - 0.5, z); const m = part(CONE(2.5, h, 6), TX.ice, 0, h / 2, 0, g); m.rotation.z = -Math.sin(a) * 0.14; m.rotation.x = Math.cos(a) * 0.14; part(CONE(1.2, h * 0.5, 5), TX.ice, 1.7, h * 0.24, 0.6, g); part(CONE(1, h * 0.42, 5), TX.ice, -1.6, h * 0.2, -0.5, g); part(CONE(1, h * 0.35, 6), TX.snow, -Math.sin(a) * -0.1 * h * 0.35, h * 0.85, 0, g).visible = false; bake(g); W.group.add(g); const solid = { x0: x - 1.9, x1: x + 1.9, z0: z - 1.9, z1: z + 1.9, y0: top - 1, y1: top + 6.5, noCam: true, can: true }; W.solids.push(solid); W.crown.push({ x, z, g, solid, live: true, back: 0 }); }
  W.boss = new Yeti(); W.enemies.push(W.boss); halo(GL.x, top + 13, GL.z, 26, 0x9aeaff, 0.35);
  { const q = chuteSpot(3, 0), m = new THREE.Group(), y = terrainAt(q.x, q.z); part(BOX(2.6, 0.14, 1.9), TX.tin, 0, 0, 0, m); for (const s of [-1, 1]) { part(BOX(2.6, 0.3, 0.14), TX.tin, 0, 0.16, s * 0.95, m); part(BOX(0.14, 0.3, 1.9), TX.tin, s * 1.3, 0.16, 0, m); } part(CYL(0.6, 0.6, 0.05, 12), TX.mitten, 0, 0.1, 0, m); bake(m); W.group.add(m); W.tray = { m, x: q.x, y, z: q.z }; halo(q.x, y + 0.8, q.z, 7, 0xffe060, 0.6);
    const a = Math.atan2(-q.dx, -q.dz); for (const s of [-1, 1]) { const px = q.x - q.dz * s * 4.6, pz = q.z + q.dx * s * 4.6; addPole(px, pz, y, y + 6.5, TX.candyBlue, 0.3); } sign(q.x + q.dx * 0.6, y + 6.4, q.z + q.dz * 0.6, ['TEA TRAY RUN', 'hold on to your whiskers'], 8.6, a); }
  { const e = chuteSpot(CHUTE.len, 0); for (const s of [-1, 1]) { const x = e.x - e.dz * s * 5, z = e.z + e.dx * s * 5; addPole(x, z, terrainAt(x, z), terrainAt(x, z) + 6, TX.candy, 0.3); } const g = boxGeo(10.4, 1.4, 0.3, 1.4); g.rotateY(Math.atan2(e.dx, e.dz)); g.translate(e.x, GL.base + 6, e.z); addStatic(g, vmat(TX.hazard)); }
  // things in the way of a tea tray
  for (const [l, u] of [[52, 0], [78, -2], [84, 2], [112, 1.4], [128, -1.6], [150, 0], [204, 2.1], [210, -2.1], [236, 0], [262, -1.8], [270, 1.8], [292, 0.2], [350, 1.6], [362, -1.6], [390, 0], [414, -2], [420, 2], [446, 0]]) { if (l > CHUTE.len - 40) continue; const q = chuteSpot(l, u); deco(new THREE.CylinderGeometry(0.55, 0.62, 1.9, 8), TX.candyBlue, q.x, q.y + 0.9, q.z); deco(new THREE.SphereGeometry(0.72, 8, 6), TX.mitten, q.x, q.y + 2, q.z); W.bumps.push({ l, u }); }
  for (let l = 30; l < CHUTE.len - 30; l += 27) for (let i = 0; i < 3; i++) if (!inGap(l + i * 3)) { const u = Math.sin(l * 0.7) * 2, q = chuteSpot(l + i * 3, u); addCap(q.x, q.z, q.y + 0.8); }
  W.slush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ map: TX.snow }), 46); W.slush.frustumCulled = false; W.slush.visible = false; W.group.add(W.slush); W.slushAt = Array.from({ length: 46 }, () => ({ l: srand() * 15, u: (srand() - 0.5) * 7, r: 0.8 + srand() * 1.5, f: 3 + srand() * 5 }));

  /* ---- floating islands, for when the globe shakes ---- */
  [[37, 135, 8.6, 7], [51, 119, 16.6, 6.5], [46, 97, 24.6, 6], [32, 82, 32.6, 6], [12, 75, 40.6, 6.5]].forEach(([x, z, y, r], i) => island(x, y, z, r, i));

  /* ---- the snowfield ---- */
  const free = (x, z, r) => Math.hypot(x, z) < 176 && Math.hypot(x - GL.x, z - GL.z) > 120 && lakeE(x, z) > 1.12 && !(Math.abs(x) < 13 + r && z > 40) && Math.hypot(x + 46, z - 106) > 44 && !(x > -82 && x < 0 && z > 40 && z < 100) && !(x > 10 && x < 78 && z > 66 && z < 140) && Math.hypot(x + 100, z - 40) > 11;
  let made = 0; for (let i = 0; i < 2400 && made < 120; i++) { const a = srand() * 6.283, d = Math.sqrt(srand()) * 178, x = Math.sin(a) * d, z = Math.cos(a) * d; if (!free(x, z, 0) || W.poles.some(p => Math.hypot(p.x - x, p.z - z) < 9)) continue; frostTree(x, z, 9 + srand() * 9, made++); }
  for (const [x, z] of [[44, 98], [-24, 74], [70, 138], [-112, 66], [-140, 0], [-128, -70], [136, 0], [118, -92], [40, -172], [-60, -164], [150, 26]]) if (lakeE(x, z) > 1.1) W.enemies.push(new Snowball(x, z));
  for (const [x, z] of [[62, 78], [92, 128], [-90, 66], [-128, 34], [134, -40], [-142, -40], [0, -174], [150, 116]]) W.enemies.push(new Chucker(x, Math.max(terrainAt(x, z), groundAt(x, 5, z, 0.2).h), z));
  for (const [x, z] of [[-34, 84], [-58, 124], [32, 118], [-84, 104], [64, 128], [-120, 20], [128, 18], [-110, -110], [100, -120], [10, -168], [160, 60], [-150, 60]]) addCan(x, z);
  capLine(0, 148, 0, 72, 8); capRing(20, 106, 5, 8); capLine(-46, 104, -24, 104, 5); capLine(40, 100, 72, 96, 5); capRing(L.x, L.z + 2, 14, 8, 1.1); capRing(-100, 40, 5, 6);
  for (const [x, z, r] of [[-26, 160, 2.2], [24, 156, 2.6], [-108, 104, 3], [96, 134, 2.4], [-88, 26, 3], [146, -20, 3.4], [-150, -84, 4], [70, -164, 3.4]]) { const y = terrainAt(x, z); leafBall(r, x, y + r * 0.4, z, TX.snow); }

  /* ---- glass, sky, weather ---- */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(GL.R + 3, 36, 18, 0, 6.2832, 0, 1.6), new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, fog: false })); W.group.add(dome);
  for (const [th, ph, w, h, o] of [[0.6, 0.85, 0.42, 0.3, 0.2], [1.02, 0.92, 0.09, 0.26, 0.16], [3.7, 0.95, 0.3, 0.28, 0.14], [4.05, 1, 0.07, 0.22, 0.12]]) W.group.add(new THREE.Mesh(new THREE.SphereGeometry(GL.R + 1, 12, 8, th, w, ph - h / 2, h), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, fog: false })));
  { const t = new THREE.TorusGeometry(GL.R + 5, 4.6, 8, 72); t.rotateX(Math.PI / 2); const m = new THREE.Mesh(t, new THREE.MeshLambertMaterial({ map: TX.crust, color: 0xffd880, emissive: 0x4a3000 })); m.position.y = 15.5; W.group.add(m); }
  // the rest of the fridge shelf, very large and a bit out of focus
  const haze = (geo, tex, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: 0xc9a6dc, fog: false, transparent: true, opacity: 0.62 })); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = -1; W.group.add(m); return m; };
  haze(new THREE.BoxGeometry(76, 150, 76), signTexture(['MILK', 'best before: yikes'], '#8a86d8'), -215, 66, -205, 0.75); haze(new THREE.CylinderGeometry(26, 34, 120, 14), TX.mitten, 235, 50, -190); haze(new THREE.CylinderGeometry(9, 16, 34, 12), TX.white, 235, 126, -190); haze(new THREE.CylinderGeometry(44, 44, 90, 16), TX.frosts[0], -285, 36, 95); haze(new THREE.CylinderGeometry(47, 47, 14, 16), TX.tin, -285, 88, 95); haze(new THREE.BoxGeometry(130, 16, 130), signTexture(['PIZZA', 'NOT FOR RACCOONS'], '#b0563c'), 280, 14, 90, -1.2);
  for (const [z, y, c, a] of [[-215, 165, 0x58e8b4, 0.34], [-190, 200, 0xe070d8, 0.26]]) { const g = new THREE.PlaneGeometry(460, 60, 60, 1), q = g.attributes.position, v = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) v.fill(Math.cos(q.getX(i) / 460 * Math.PI) ** 2 * (0.75 + Math.sin(q.getX(i) * 0.21) * 0.25), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(v, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: beamTex, vertexColors: true, color: c, transparent: true, opacity: a, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.position.set(0, y, z); W.group.add(m); W.movers.push({ update: t => { for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 0.035 + t * 0.35) * 18); q.needsUpdate = true; } }); }
  { const N = 1100, B = 70, base = Array.from({ length: N }, () => [srand() * B, srand() * B, srand() * B, srand() * 6]), g = new THREE.BufferGeometry(), a = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: haloTex, color: 0xffffff, size: 0.55, transparent: true, depthWrite: false, opacity: 0.95 })); m.frustumCulled = false; W.group.add(m); let y = 0, sw = 0, last = 0; const wrap = (v, c) => c + ((v - c) % B + B) % B - B / 2;
    W.movers.push({ update: t => { const dt = clamp(t - last, 0, 0.1); last = t; const wild = W.shake.st === 'on' ? 1 : 0; sw += (wild - sw) * Math.min(1, 2 * dt); y += dt * lerp(4, -9, sw); const c = camera.position; for (let i = 0; i < N; i++) { const b = base[i], k = 1 + sw * 7; a[i * 3] = wrap(b[0] + Math.sin(t * (0.6 + sw * 2) + b[3]) * k, c.x); a[i * 3 + 1] = wrap(b[1] - y * (0.8 + b[3] * 0.08), c.y); a[i * 3 + 2] = wrap(b[2] + Math.cos(t * (0.5 + sw * 2) + b[3]) * k, c.z); } g.attributes.position.needsUpdate = true; m.visible = !Mood.under; } }); }
  flushStatics();
  function candyLampAt(s, u) { const p = onPath(s, u); candyLamp(p.x, p.z); }
}
