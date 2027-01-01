/* ================== THE UNDERCROFT ==================
   Three floors of maze round one big hole. Light grey is what breaks: walls by whip, dive or drink, cracked floors by a stomp.
   Each letter below is a square of 8 metres. # rock  . floor  B brick wall  X cracked floor  T round tunnel  ~ stream
   O deep water  L the great lake (drownedHall)  U pole up to the floor above  j jumping off place  b buckets  A W the void  c can  m mole  S start  1 to 4 lids */
const CV = { S: 8, H: 16, top: 9, R: 4.9, ax: 3, at: { x: -132, z: -244, yaw: 0.93, y: 3.4 }, den: { x: 40, z: -8, y: -23, r: 18 }, dead: -46,
  maps: [`###############
#O....TTTTT..c#
#O###.#...#B#.#
#O#c#.#.m.#.#.#
#O#.B..~~~..#.#
#OO##AA~AA###.#
#.O.jAAWAAj.X.#
#.O##AW1WA##.##
#.O.jAAWAAj..m#
#U#.#AA~AA#.#.#
#.#.B..~~~..#.#
#.#.###.###.B.#
#...TTTTTTT.#c#
#.c#2LLLLL#..U#
###LLLLLLLLL###`, `###############
#O..TTTTT..cU.#
#O#.#.###.###.#
#O#.B.#c#.#...#
#O#..m~~~.B.#.#
#O###AAAAA~##.#
#...#AAWAA~#..#
##.bbbbbbbbb4.#
#..##AAWAA#.###
#.#.#AAAAA#.#c#
#.#.B..m..BX#.#
#.#######.###.#
#...TT#3#TT...#
#.#Uc.#.#..m#.#
###############`, `###############
#S..#TTTTT#..c#
#...B.###.T.#.#
#.#.#.#c#.###X#
#.#.~~~~B..#..#
#.###AAAAA~.#.#
#..X#AAWAA~..B#
##.##AWWWA~##.#
#c..jAAWAAj..m#
#.#.#AAAAA#.#.#
#.#.B..m..B.#.#
#.#.###.###.#.#
#...TTTXTTT...#
#X#c..#.#..m#c#
###############`].map(m => m.split('\n')),
  rats: [[2, 3, 9], [2, 11, 10], [2, 12, 8], [1, 13, 5], [1, 2, 12], [1, 9, 13], [0, 3, 4], [0, 9, 2], [0, 13, 10], [0, 2, 12]],
  swords: [[2, 9, 10], [2, 13, 9], [1, 3, 2], [1, 12, 12], [1, 11, 8], [0, 5, 3], [0, 11, 10], [0, 3, 10]],
  fires: [[2, 11, 6], [1, 9, 4], [1, 5, 10], [0, 7, 2], [0, 5, 10]] };
{ const R = (a, b) => a + (b - a) * srand();
  const rows = (cracked, a, c, m) => canvasTex(128, 128, g => { g.fillStyle = m; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 4; r++) for (let k = -1; k < 2; k++) { const x = k * 64 + (r % 2 ? 32 : 0), y = r * 32; g.fillStyle = [a, c][(r + k + 4) % 2]; g.fillRect(x + 3, y + 3, 58, 26); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 3, y + 3, 58, 4); g.fillStyle = 'rgba(0,0,20,.28)'; g.fillRect(x + 3, y + 24, 58, 5); }
    for (let i = 0; i < 500; i++) { g.fillStyle = srand() < 0.5 ? 'rgba(20,25,50,.16)' : 'rgba(255,255,255,.10)'; g.fillRect(srand() * 128, srand() * 128, 3, 3); }
    if (cracked) { g.strokeStyle = '#1a2036'; for (let i = 0; i < 6; i++) { g.lineWidth = R(3, 5); let x = 64, y = 64, q = i * 1.05 + R(-0.2, 0.2); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { q += R(-0.6, 0.6); x += Math.cos(q) * 18; y += Math.sin(q) * 18; g.lineTo(x, y); } g.stroke(); } } });
  TX.cvRock = canvasTex(128, 128, g => { speckle(g, 128, 128, '#303747', ['#242a38', '#3d4557', '#1c212d', '#495266'], 900, 5); g.strokeStyle = '#111728'; g.lineWidth = 2.5; for (let i = 0; i < 13; i++) { let x = srand() * 128, y = srand() * 128; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += R(-20, 20), y += R(-16, 16)); g.stroke(); } });
  TX.cvStone = rows(false, '#454e63', '#3b4457', '#191e2b'); TX.cvPale = canvasTex(64, 64, g => { speckle(g, 64, 64, '#a4aec4', ['#939eb6', '#b4bdd0', '#8a94ac'], 260, 4); g.strokeStyle = '#626d8a'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(4, 4, 56, 4); }); TX.cvCrack = rows(true, '#a4aec4', '#939eb6', '#4a5470');
  TX.cvFur = canvasTex(32, 32, g => { speckle(g, 32, 32, '#3a2a22', ['#2a1d16', '#4c382c', '#1e1510'], 190, 3); g.fillStyle = '#17100b'; for (let i = 0; i < 28; i++) g.fillRect(srand() * 32, srand() * 32, 1, 5); }); TX.cvSkin = canvasTex(16, 16, g => speckle(g, 16, 16, '#6a5648', ['#5a483c', '#7a6656'], 40, 2));
  TX.cvFall = canvasTex(64, 128, g => { g.fillStyle = '#4a8fd0'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 90; i++) { g.fillStyle = ['rgba(225,244,255,.65)', 'rgba(150,205,250,.55)', 'rgba(40,90,170,.5)'][i % 3]; const x = srand() * 64, y = srand() * 128, w = R(1, 4), h = R(20, 70); g.fillRect(x, y, w, h); g.fillRect(x, y - 128, w, h); } });
  const wavy = (g, W, H, col, n, w, len) => { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = srand() * W, y = srand() * H, l = R(len * 0.5, len), q = srand() * 6, a = R(2, 5); g.lineWidth = R(w * 0.5, w); for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { g.beginPath(); for (let k = 0; k <= 10; k++) g[k ? 'lineTo' : 'moveTo'](x + ox + Math.sin(q + k * 0.55) * a, y + oy + k / 10 * l); g.stroke(); } } };
  TX.cvWater = canvasTex(128, 128, g => { g.fillStyle = '#1f5796'; g.fillRect(0, 0, 128, 128); g.lineJoin = 'round'; for (const [c, w, o] of [['rgba(60,130,200,.55)', 7, 0], ['rgba(150,215,250,.5)', 2.2, 0]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { g.strokeStyle = c; g.lineWidth = w; const x = i * 32 + 16 + Math.sin(i * 5 + j * 3) * 7 + ox, y = j * 32 + 16 + Math.cos(i * 4 + j * 7) * 7 + oy; g.beginPath(); for (let k = 0; k <= 14; k++) { const q = k / 14 * 6.283, d = 17 + 4 * Math.sin(q * 3 + i + j * 2); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(q) * d, y + Math.sin(q) * d); } g.stroke(); } });
  TX.cvStream = canvasTex(128, 256, g => { g.fillStyle = '#2566ab'; g.fillRect(0, 0, 128, 256); wavy(g, 128, 256, 'rgba(24,74,140,.6)', 26, 9, 110); wavy(g, 128, 256, 'rgba(96,170,226,.55)', 34, 5, 100); wavy(g, 128, 256, 'rgba(226,246,255,.75)', 20, 2.4, 60); }); TX.hillRock = canvasTex(128, 128, q => speckle(q, 128, 128, '#59606c', ['#4a515d', '#6c7482', '#3c424e', '#7d8794'], 900, 5)); }

const cellX = i => (i - 7) * CV.S, cellOf = v => Math.floor(v / CV.S + 7.5);
const cvAt = (k, i, j) => k >= 0 && k < 3 && j >= 0 && j < 15 && i >= 0 && i < 15 ? CV.maps[k][j][i] : '#';
const isVoid = (k, i, j) => i > 4 && i < 10 && j > 4 && j < 10 && !(k === 0 && cvAt(k, i, j) === '~');
const isRock = (k, i, j) => cvAt(k, i, j) === '#';
const holed = (k, i, j) => cvAt(k, i, j) === 'X' || (k === 0 ? false : cvAt(k - 1, i, j) === 'U') || cvAt(k, i, j) === '3';      // a square hole in this floor
const openTop = (k, i, j) => k < 2 && holed(k + 1, i, j);
const isArch = (k, i, j) => cvAt(k, i, j) === 'T' && !openTop(k, i, j) && !holed(k, i, j);
const storey = y => clamp(Math.floor((y + 7) / CV.H), 0, 2);
const NESW = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// a bend: open on just two sides that meet at a corner. Returns which way the inside of the bend lies
function bend(k, i, j) {
  if (!'.~mcS'.includes(cvAt(k, i, j)) || isVoid(k, i, j) || holed(k, i, j) || openTop(k, i, j)) return null; const o = NESW.map(([a, b]) => !isRock(k, i + a, j + b)); if (o.filter(Boolean).length !== 2 || o[0] === o[2]) return null;
  return [o[1] ? 1 : -1, o[2] ? 1 : -1];
}
const midOf = (k, i, j) => { const b = bend(k, i, j); return { x: cellX(i) + (b ? b[0] * 1.2 : 0), y: k * CV.H, z: cellX(j) + (b ? b[1] * 1.2 : 0) }; };
/* ---------- feet and walls: every solid is also filed under the squares it touches, so nobody has to look through all of them ---------- */
function filedSolids() {
  const all = [], bins = new Map(), none = [], span = s => { const q = s.roam || [s.x0, s.x1, s.z0, s.z1], o = []; for (let i = Math.floor((q[0] - 1.7) / 8); i <= Math.floor((q[1] + 1.7) / 8); i++) for (let j = Math.floor((q[2] - 1.7) / 8); j <= Math.floor((q[3] + 1.7) / 8); j++) o.push(i * 1000 + j); return o; };
  all.push = (...l) => { for (const s of l) { s.bins = span(s); for (const b of s.bins) { if (!bins.has(b)) bins.set(b, []); bins.get(b).push(s); } Array.prototype.push.call(all, s); } return all.length; };
  all.splice = (i, n = 1) => { if (i < 0) return []; const out = Array.prototype.splice.call(all, i, n); for (const s of out) for (const b of s.bins) { const l = bins.get(b), q = l.indexOf(s); if (q >= 0) l.splice(q, 1); } return out; };
  World.near = (x, z) => bins.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) || none; return all;
}
const wallOff = s => { const S = World.solids, i = S.indexOf(s); if (i >= 0) S.splice(i, 1); };
function cvSolid(x0, x1, y0, y1, z0, z1, o) { const s = { x0, x1, y0, y1, z0, z1, ...o }; World.solids.push(s); return s; }
function cvTurned(x, z, yaw, hw, half, y0, y1) { const s = turnSolid({ rot: true, hw, l0: -half, l1: half, y0, y1 }, x, z, yaw); World.solids.push(s); return s; }
/* ---------- what you see: lumpy rock, lit by the mushrooms, in chunks that only show when he is near their floor ---------- */
function cvBuilder() {
  const lamps = new Map(), chunks = new Map(), key = (x, z) => Math.floor(x / 11) * 1000 + Math.floor(z / 11), tmp = new THREE.Color();
  const B = {
    lamp(x, y, z, hex, k = 1) { tmp.set(hex); const b = key(x, z); if (!lamps.has(b)) lamps.set(b, []); lamps.get(b).push([x, y, z, tmp.r * k, tmp.g * k, tmp.b * k]); },
    light(x, y, z, fade) {
      let r = 0.95, g = 0.95, b = 1.05; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const l of lamps.get(key(x + i * 11, z + j * 11)) || []) { const d = Math.hypot(x - l[0], y - l[1], z - l[2]); if (d < 11) { const k = 2.6 * (1 - d / 11) ** 2; r += l[3] * k; g += l[4] * k; b += l[5] * k; } }
      if (fade) { const f = clamp((y - fade[0]) / (fade[1] - fade[0]), 0, 1) ** 1.6; r *= f; g *= f; b *= f; } return [r, g, b];
    },
    lump(x, y, z) { // the same push for the same place, so neighbouring walls stay joined. None where a floor or a brick tunnel begins
      let w = 1; for (const f of [0, 16, 32]) w = Math.min(w, Math.abs(y - f) / 1.4); if (w < 0.01) return [0, 0, 0]; const k = storey(y); for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) if (y > -7 && y - k * 16 < 9.1 && isArch(k, cellOf(x + a), cellOf(z + b))) return [0, 0, 0];
      return [w * 0.42 * (Math.sin(x * 1.3 + y * 0.9 + z * 0.7) + 0.5 * Math.sin(y * 2.1 - x * 0.7)), w * 0.3 * Math.sin(x * 0.9 - z * 1.2 + y * 0.4), w * 0.42 * (Math.sin(z * 1.4 - y * 0.8 + x * 0.6) + 0.5 * Math.sin(y * 1.7 + z * 0.8))];
    },
    // a sheet given by where(u, v). face: which way it looks, or a function of the point
    sheet(ck, tex, where, nu, nv, face, o = {}) {
      const id = ck + '|' + tex.uuid; if (!chunks.has(id)) chunks.set(id, { ck, tex, p: [], n: [], t: [], c: [] }); const C = chunks.get(id), V = [], W = (nu + 1);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = where(i / nu, j / nv), d = o.flat ? [0, 0, 0] : B.lump(...q), m = o.by ? o.by(i / nu, j / nv) : 1; V.push([q[0] + d[0] * m, q[1] + d[1] * m, q[2] + d[2] * m, q, B.light(q[0], q[1], q[2], o.fade), o.uvAt && o.uvAt(i / nu, j / nv)]); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (o.skip && o.skip(i, j)) continue; const a = V[j * W + i], b = V[j * W + i + 1], c = V[j * W + W + i + 1], d = V[j * W + W + i];
        for (const T of [[a, b, c], [a, c, d]]) {
          const [A, E, F] = T, ux = E[0] - A[0], uy = E[1] - A[1], uz = E[2] - A[2], vx = F[0] - A[0], vy = F[1] - A[1], vz = F[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) continue; nx /= l; ny /= l; nz /= l;
          const f = typeof face === 'function' ? face(A) : face, turn = nx * f[0] + ny * f[1] + nz * f[2] < 0, s = turn ? -1 : 1, ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), t = o.tile || 4;
          for (const v of turn ? [A, F, E] : T) { const q = v[3]; C.p.push(v[0], v[1], v[2]); C.n.push(nx * s, ny * s, nz * s); C.c.push(...v[4]); if (v[5]) C.t.push(...v[5]); else if (o.uv) C.t.push(...o.uv(q)); else if (ay > ax && ay > az) C.t.push(q[0] / t, q[2] / t); else C.t.push((ax > az ? q[2] : q[0]) / t, q[1] / t); }
        } }
    },
    quad(ck, tex, a, b, c, d, nu, nv, face, o) { B.sheet(ck, tex, (u, v) => [0, 1, 2].map(k => lerp(lerp(a[k], b[k], u), lerp(d[k], c[k], u), v)), nu, nv, face, o); },
    box(ck, tex, x0, x1, y0, y1, z0, z1, o = { flat: true }) {
      const Q = (a, b, c, d, f) => B.quad(ck, tex, a, b, c, d, 2, 2, f, o); Q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]); Q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); Q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); Q([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]);
      Q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]); Q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    },
    done() {
      World.chunks = []; for (const c of chunks.values()) { const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', c.p, 3], ['normal', c.n, 3], ['uv', c.t, 2], ['color', c.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); const m = new THREE.Mesh(g, vmat(c.tex)); World.group.add(m); World.chunks.push({ m, ck: c.ck, k: +c.ck.split(',')[0] }); }
    }
  }; return B;
}
const cvChunk = (k, i, j) => i > 3 && i < 11 && j > 3 && j < 11 ? '9,hole' : k + ',' + (i / 5 | 0) + ',' + (j / 5 | 0);
function shrooms(list) { // [x, y, z, size, colour]: one mesh and one cloud of glows for the lot
  const T = new THREE.Group(); World.group.add(T); const pos = [], col = [], c = new THREE.Color();
  for (const [x, y, z, k, hex] of list) { for (const [dx, dz, h] of [[0, 0, 1], [0.5, 0.2, 0.6], [-0.4, 0.3, 0.7]]) { lit(CYL(0.09 * k, 0.13 * k, h * k, 5), 0x8fa4b8, x + dx * k, y + h * k / 2, z + dz * k, T); lit(new THREE.SphereGeometry(0.38 * k * (0.5 + h / 2), 8, 3, 0, 6.3, 0, 1.6).scale(1, 0.7, 1), hex, x + dx * k, y + h * k, z + dz * k, T); } pos.push(x, y + 0.8 * k, z); c.set(hex); col.push(c.r, c.g, c.b); }
  melt(T); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); T.add(new THREE.Points(g, new THREE.PointsMaterial({ map: haloTex, size: 6, vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }))); return T;
}

function buildCave() {
  seed = 6464; World = newWorld(); const W = World, S = CV.S, H = CV.H, TOP = CV.top, B = cvBuilder(), P = Player; W.solids = filedSolids();
  Object.assign(W, { level: 7, mood: 'cave', cell: 400, spawnYaw: Math.PI / 2, kill: p => p.y < CV.dead + 4, capFloor: CV.dead + 6, walls: [], plates: [], crumbs: [], fallers: [], moving: [] }); W.spawn.set(cellX(1), 2 * H + 0.05, cellX(1));
  W.awake = e => e.deepOne ? P.pos.y < 6 && e.pos.distanceTo(P.pos) < 75 : Math.abs(e.pos.y - P.pos.y) < 13 && e.distToPlayer() < 46;
  for (let k = 0; k < 3; k++) W.waters.push({ inside: (x, z) => cvAt(k, cellOf(x), cellOf(z)) === 'O' || (!k && inLake(x, z)), y: k * H - 0.6, lo: k ? k * H - 6.95 : -40, hi: k * H + TOP, deep: true, fog: k ? 0x0c3468 : 0x0a2c54, far: k ? 44 : 78 });
  W.waters.push({ inside: (x, z) => inRect(x, z, LAKE.pipe), y: -0.6, lo: -40, hi: -8, deep: true, fog: 0x0a2c54, far: 78 });      // the drowned tunnel, under dry floor
  /* lamps first: the rock is painted by their light */
  const caps = [[], [], []], CY = 0x48d8ff, VI = 0x9a78ff;
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) {
    const c = cvAt(k, i, j); if (c === '#' || isVoid(k, i, j) || 'OBL'.includes(c)) continue; const far = !'SX1234UjT'.includes(c) && srand() > 0.42; if (far) continue;
    const side = NESW.filter(([a, b]) => isRock(k, i + a, j + b)); if (!side.length) continue; const [a, b] = side[srand() * side.length | 0], w = isArch(k, i, j) ? 3.3 : 3.1, u = bend(k, i, j) ? 0.3 : srand() * 4 - 2, m = bend(k, i, j) ? midOf(k, i, j) : { x: cellX(i), z: cellX(j) }, r = bend(k, i, j) ? 2 : w, x = m.x + a * r + (a ? 0 : u), z = m.z + b * r + (b ? 0 : u), hex = (i + j + k) % 3 === 1 ? VI : CY, s = 0.8 + srand() * 0.8;
    caps[k].push([x, k * H, z, s, hex]); B.lamp(x, k * H + 1.5, z, hex);
  }
  for (const [x, y, z, h] of [[0, 34, 0, 0xa8d8ff], [0, 20, 6, 0x7ab8ff], [0, 5, 0, 0xa8d8ff], [14, 2, 14, CY], [-14, 18, -14, VI]]) B.lamp(x, y, z, h, 1.2);
  const den = CV.den; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; B.lamp(den.x + Math.sin(a) * 13, den.y + 4, den.z + Math.cos(a) * 13, i % 2 ? VI : CY, 1.1); }

  /* rock, floors and roofs */
  for (let k = 0; k < 3; k++) {
    const F = k * H, used = new Set(), kind = (i, j) => { if (i < 0 || j < 0 || i > 14 || j > 14) return ''; if (isVoid(k, i, j)) return ''; const c = cvAt(k, i, j); return c === 'L' ? '' : c === '#' ? '#' : c === 'O' ? 'O' : holed(k, i, j) ? '' : '.'; };
    for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) { // merge the squares into as few boxes as will do
      const q = kind(i, j); if (!q || used.has(i + j * 15)) continue; let w = 1, d = 1; while (kind(i + w, j) === q && !used.has(i + w + j * 15)) w++; for (; ; d++) { let ok = true; for (let a = 0; a < w && ok; a++) ok = kind(i + a, j + d) === q && !used.has(i + a + (j + d) * 15); if (!ok) break; } for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) used.add(i + a + (j + b) * 15);
      const deep = k ? -6 : LAKE.west; cvSolid(cellX(i) - 4, cellX(i + w - 1) + 4, F + (q === 'O' ? (k ? deep - 0.9 : LAKE.y - 1) : -7), q === '#' ? F + TOP : q === 'O' ? F + deep : F, cellX(j) - 4, cellX(j + d - 1) + 4);
    }
    for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) {
      const c = cvAt(k, i, j), x = cellX(i), z = cellX(j), hole = isVoid(k, i, j), ck = cvChunk(k, i, j), arch = isArch(k, i, j), up = openTop(k, i, j), gap = !hole && holed(k, i, j), mid4 = (a, b) => a > 0 && a < 3 && b > 0 && b < 3; if (c === '#' || c === 'L') continue;
      if (!hole) {
        const deep = c === 'O' ? k ? -6 : LAKE.west : 0; B.quad(ck, c === 'O' ? TX.cvRock : TX.cvStone, [x - 4, F + deep, z - 4], [x + 4, F + deep, z - 4], [x + 4, F + deep, z + 4], [x - 4, F + deep, z + 4], 4, 4, [0, 1, 0], { flat: true, skip: gap && mid4 });
        if (deep) NESW.forEach(([a, b]) => { const n = cvAt(k, i + a, j + b); if (n === 'O') return; const pipe = !k && i === 2 && j === 8 && b === 1; if (!k && !pipe) cvSolid(x + a * 8 - 4, x + a * 8 + 4, LAKE.y - 1, -7, z + b * 8 - 4, z + b * 8 + 4);
          if (pipe) { B.quad(ck, TX.cvRock, [x - 4, LAKE.y1, z + 4], [x + 4, LAKE.y1, z + 4], [x + 4, 0, z + 4], [x - 4, 0, z + 4], 4, 5, [0, 0, -1], { flat: true }); return; }
          B.quad(ck, TX.cvRock, [x + a * 4 - b * 4, F + deep, z + b * 4 - a * 4], [x + a * 4 + b * 4, F + deep, z + b * 4 + a * 4], [x + a * 4 + b * 4, F, z + b * 4 + a * 4], [x + a * 4 - b * 4, F, z + b * 4 - a * 4], 4, 4, [-a, 0, -b], { flat: true }); });
        if (gap) { // the way through: a square shaft in the thickness of the floor
          for (const [a, b] of NESW) { B.quad(ck, TX.cvRock, [x + a * 2 - b * 2, F - 7, z + b * 2 - a * 2], [x + a * 2 + b * 2, F - 7, z + b * 2 + a * 2], [x + a * 2 + b * 2, F, z + b * 2 + a * 2], [x + a * 2 - b * 2, F, z + b * 2 - a * 2], 2, 3, [-a, 0, -b]); }
          cvSolid(x - 4, x - 2, F - 7, F, z - 4, z + 4); cvSolid(x + 2, x + 4, F - 7, F, z - 4, z + 4); cvSolid(x - 2, x + 2, F - 7, F, z - 4, z - 2); cvSolid(x - 2, x + 2, F - 7, F, z + 2, z + 4);
        }
      }
      if (arch) { // round like the sewer: walls that lean out, a barrel roof
        const wall = s => isRock(k, i, j + s), on = (d, s) => isArch(k, i + d, j) && isRock(k, i + d, j + s), R = CV.R, half = Math.sqrt(R * R - 16);
        for (const s of [-1, 1]) if (wall(s)) B.sheet(ck, TX.cvStone, (u, v) => { const y = v * (CV.ax + half), e = Math.min(on(-1, s) ? 1 : smooth(u * 2), on(1, s) ? 1 : smooth((1 - u) * 2)), w = Math.sqrt(R * R - (y - CV.ax) ** 2); return [x - 4 + u * 8, F + y, z + s * lerp(4, w, e)]; }, 4, 5, [0, 0, -s], { flat: true });
        B.sheet(ck, TX.cvStone, (u, v) => { const q = v * 8 - 4; return [x - 4 + u * 8, F + CV.ax + Math.sqrt(R * R - q * q), z + q]; }, 2, 8, p => [0, F + CV.ax - p[1], z - p[2]], { flat: true, uv: q => [q[0] / 4, q[2] / 4] });
        cvSolid(x - 4, x + 4, F + 7.3, F + TOP, z - 4, z + 4);
        for (const s of [-1, 1]) { if (!wall(s) && !isArch(k, i, j + s)) B.sheet(ck, TX.cvStone, (u, v) => [x - 4 + u * 8, F + lerp(CV.ax + half, TOP, v), z + s * 4], 4, 2, [0, 0, s], { by: (u, v) => v });
          if (isRock(k, i + s, j)) B.quad(ck, TX.cvStone, [x + s * 4, F, z - 5], [x + s * 4, F, z + 5], [x + s * 4, F + TOP, z + 5], [x + s * 4, F + TOP, z - 5], 4, 4, [-s, 0, 0], { flat: true });
          else if (!isArch(k, i + s, j)) B.sheet(ck, TX.cvStone, (u, v) => { const q = u * 8 - 4; return [x + s * 4, F + lerp(CV.ax + Math.sqrt(R * R - q * q), TOP, v), z + q]; }, 8, 2, [s, 0, 0], { by: (u, v) => v }); }
      } else {
        if (!hole || k === 2) B.quad(ck, TX.cvRock, [x - 4, F + TOP, z - 4], [x + 4, F + TOP, z - 4], [x + 4, F + TOP, z + 4], [x - 4, F + TOP, z + 4], 4, 4, [0, -1, 0], { skip: up && mid4 });
        const b2 = bend(k, i, j);
        if (b2) { // carry the corridor round the corner
          const ix = x + b2[0] * 4, iz = z + b2[1] * 4, at = q => [ix - Math.cos(q) * 8 * b2[0], iz - Math.sin(q) * 8 * b2[1]];
          for (let n = 0; n < 4; n++) { const a = at(n * Math.PI / 8), e = at((n + 1) * Math.PI / 8), mx = (a[0] + e[0]) / 2, mz = (a[1] + e[1]) / 2, ox = mx - ix, oz = mz - iz, l = Math.hypot(ox, oz); B.quad(ck, TX.cvRock, [a[0], F, a[1]], [e[0], F, e[1]], [e[0], F + TOP, e[1]], [a[0], F + TOP, a[1]], 1, 4, [-ox, 0, -oz]); cvTurned(mx + ox / l * 0.8, mz + oz / l * 0.8, Math.atan2(e[0] - a[0], e[1] - a[1]), 0.8, Math.hypot(e[0] - a[0], e[1] - a[1]) / 2 + 0.1, F, F + TOP); }
        } else NESW.forEach(([a, b]) => { if (isRock(k, i + a, j + b)) B.quad(ck, TX.cvRock, [x + a * 4 - b * 4, F, z + b * 4 - a * 4], [x + a * 4 + b * 4, F, z + b * 4 + a * 4], [x + a * 4 + b * 4, F + TOP, z + b * 4 + a * 4], [x + a * 4 - b * 4, F + TOP, z + b * 4 - a * 4], 4, 4, [-a, 0, -b]); });
      }
      if (hole) NESW.forEach(([a, b]) => { // the sides of the big hole between one floor and the next, and down into nothing
        if (isVoid(k, i + a, j + b)) return; const side = (y0, y1, n, o) => B.quad('9,hole', TX.cvRock, [x + a * 4 - b * 4, y0, z + b * 4 - a * 4], [x + a * 4 + b * 4, y0, z + b * 4 + a * 4], [x + a * 4 + b * 4, y1, z + b * 4 + a * 4], [x + a * 4 - b * 4, y1, z + b * 4 - a * 4], 4, n, [-a, 0, -b], o);
        if (k) side(F - 7, F, 3); else side(CV.dead, F, 14, { fade: [-32, 0] });
      });
    }
  }
  cvSolid(-60, 60, 41, 47, -60, 60); for (const s of [-1, 1]) { cvSolid(s > 0 ? 20 : -23, s > 0 ? 23 : -20, CV.dead, -7, -23, 23); cvSolid(-20, 20, CV.dead, -7, s > 0 ? 20 : -23, s > 0 ? 23 : -20); cvSolid(-4, 4, CV.dead, -7, s > 0 ? 12 : -20, s > 0 ? 20 : -12); }
  /* teeth of rock hanging from the roof */
  for (let n = 0; n < 150; n++) { const k = n % 3, i = 1 + srand() * 13 | 0, j = 1 + srand() * 13 | 0, x = cellX(i) + srand() * 6 - 3, z = cellX(j) + srand() * 6 - 3, l = 1 + srand() * 2.2, r = 0.3 + srand() * 0.4, y = k * H + TOP; if (isRock(k, i, j) || isVoid(k, i, j) || isArch(k, i, j) || openTop(k, i, j) || bend(k, i, j) || 'BU'.includes(cvAt(k, i, j))) continue; B.sheet(cvChunk(k, i, j), TX.cvRock, (u, v) => [x + Math.cos(u * 6.283) * r * (1 - v), y + 0.4 - v * l, z + Math.sin(u * 6.283) * r * (1 - v)], 5, 1, p => [p[0] - x, 0, p[2] - z], { flat: true }); }

  /* ---- breakable walls ---- */
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) if (cvAt(k, i, j) === 'B') {
    const x = cellX(i), z = cellX(j), F = k * H, ew = !isRock(k, i - 1, j) && !isRock(k, i + 1, j), ck = cvChunk(k, i, j), put = (u0, u1, y0, y1) => { const q = ew ? [x - 0.9, x + 0.9, F + y0, F + y1, z + u0, z + u1] : [x + u0, x + u1, F + y0, F + y1, z - 0.9, z + 0.9]; B.box(ck, TX.cvRock, ...q); cvSolid(...q); };
    put(-4.6, -3, 0, TOP + 0.4); put(3, 4.6, 0, TOP + 0.4); put(-3, 3, 6, TOP + 0.4);
    const w = { x, z, y: F, ew, whole: true, list: [], solid: ew ? cvSolid(x - 0.6, x + 0.6, F, F + 6, z - 3, z + 3) : cvSolid(x - 3, x + 3, F, F + 6, z - 0.6, z + 0.6) };
    for (let r = 0; r < 6; r++) { const cut = r % 2 ? [-3, -2.4, -1.2, 0, 1.2, 2.4, 3] : [-3, -1.8, -0.6, 0.6, 1.8, 3]; for (let n = 0; n + 1 < cut.length; n++) { const u = (cut[n] + cut[n + 1]) / 2, l = cut[n + 1] - cut[n]; w.list.push({ x: ew ? x : x + u, z: ew ? z + u : z, y: F + r + 0.5, l, live: true }); } } W.walls.push(w);
  }
  { const all = W.walls.flatMap(w => w.list), m = W.brickMesh = new THREE.InstancedMesh(boxGeo(1, 1, 1, 0, 0.8), vmat(TX.cvPale), all.length), M = new THREE.Matrix4(); m.frustumCulled = false; W.group.add(m); let n = 0; for (const w of W.walls) for (const b of w.list) { b.n = n++; M.makeScale(w.ew ? 1.2 : b.l * 0.97, 0.96, w.ew ? b.l * 0.97 : 1.2); M.setPosition(b.x + (b.n * 7 % 5 - 2) * 0.03 * (w.ew ? 1 : 0), b.y, b.z + (b.n * 7 % 5 - 2) * 0.03 * (w.ew ? 0 : 1)); m.setMatrixAt(b.n, M); } }
  /* ---- cracked floors ---- */
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) if ('X3'.includes(cvAt(k, i, j))) { const x = cellX(i), z = cellX(j), y = k * H, m = new THREE.Mesh(boxGeo(3.98, 0.9, 3.98, 4), vmat(TX.cvCrack)); m.position.set(x, y - 0.42, z); W.group.add(m); W.plates.push({ x, y, z, m, live: true, solid: cvSolid(x - 2, x + 2, y - 0.9, y, z - 2, z + 2) }); }
  /* ---- poles up through the roof ---- */
  for (let k = 0; k < 2; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) if (cvAt(k, i, j) === 'U') { const x = cellX(i), z = cellX(j), y = k * H; addPole(x, z, y, y + H + 2, TX.bark, 0.24); for (let q = 1.5; q < H + 1; q += 2.4) deco(new THREE.TorusGeometry(0.3, 0.09, 5, 9).rotateX(Math.PI / 2), TX.rust, x, y + q, z); }

  /* ---- running water, the falls, the pools ---- */
  const strip = (list, op, tex = TX.cvWater) => { const p = [], t = []; for (const q of list) for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...q[i].slice(0, 3)); t.push(q[i][3], q[i][4]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, color: 0xb8d4ff })); m.renderOrder = 1; W.group.add(m); return m; };
  const pool = [];
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) { const c = cvAt(k, i, j), x = cellX(i), z = cellX(j), y = k * H;
    if (c === 'O') pool.push([[-4, -4], [-4, 4], [4, 4], [4, -4]].map(([a, b]) => [x + a, y - 0.6, z + b, (x + a) / 6, (z + b) / 6]));
  }
  for (const [x0, x1, z0, z1] of [[-20, 20, 44, 52], [-36, 36, 52, 92]]) for (let x = x0; x < x1; x += 8) for (let z = z0; z < z1; z += 8) pool.push([[0, 0], [0, 8], [8, 8], [8, 0]].map(([a, b]) => [x + a, -0.6, z + b, (x + a) / 9, (z + b) / 9]));
  strip(pool, 0.62); const brook = streams();
  const fall = [3, 2.2].map((r, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 41, 12, 1, true), new THREE.MeshBasicMaterial({ map: i ? TX.cvFall : TX.cvFall.clone(), transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide })); m.material.map.repeat.set(3, 2); m.material.map.needsUpdate = true; m.position.set(0, 20.6, 0); m.renderOrder = 2; W.group.add(m); return m; });
  halo(0, 1, 0, 13, 0xa8d8ff, 0.5); halo(0, 40, 0, 16, 0xa8d8ff, 0.45);
  W.movers.push({ update: t => { fall[0].material.map.offset.y = t * 1.1; fall[1].material.map.offset.y = t * 1.5; brook[0].offset.y = -t * 0.55; brook[1].offset.set(0.37, -t * 0.85); brook[2].offset.y = -t * 1.1; TX.cvWater.offset.set(Math.sin(t * 0.3) * 0.06, t * 0.015); if (Math.abs(P.pos.y) < 20 && Math.random() < 0.3) puff(rand(-3, 3), 0.3, rand(-3, 3), 0xcfeaff, 1, 3); } });

  /* ---- the island under the falls and the stones to jump ---- */
  const column = (x, z, r, top, tex) => { B.sheet('9,hole', TX.cvStone, (u, v) => [x + Math.cos(u * 6.283) * r * lerp(0.8, 1, v), lerp(CV.dead, top, v), z + Math.sin(u * 6.283) * r * lerp(0.8, 1, v)], 9, 16, p => [p[0] - x, 0, p[2] - z], { flat: true, fade: [top - 34, top] }); if (tex) B.sheet('9,hole', tex, (u, v) => [x + Math.cos(u * 6.283) * r * v, top, z + Math.sin(u * 6.283) * r * v], 9, 1, [0, 1, 0], { flat: true }); };
  column(0, 0, 4.6, 0, TX.cvStone); for (const a of [0, Math.PI / 4]) cvTurned(0, 0, a, 4, 4, CV.dead, 0);
  const stone = (x, z, y, loose) => { const r = 1.95, h = 1.65, S = cvSolid(x - h, x + h, CV.dead, y, z - h, z + h); if (!loose) return column(x, z, r, y, TX.cvStone);
    const side = new THREE.CylinderGeometry(r, r * 0.8, 40, 9, 14, true), top = new THREE.CircleGeometry(r, 9).rotateX(-Math.PI / 2), g = nest(x, y, z); side.translate(0, -20, 0); for (const q of [side, top]) { const p = q.attributes.position, t = q.attributes.uv, c = []; for (let i = 0; i < p.count; i++) { const f = clamp((p.getY(i) + 34) / 34, 0, 1) ** 1.6; c.push(f, f, f * 1.05); if (q === side) t.setXY(i, t.getX(i) * 3, t.getY(i) * 10); } q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.add(new THREE.Mesh(q, vmat(TX.cvCrack))); }
    W.crumbs.push({ m: g, x, y, z, st: 'ok', t: 0, v: 0, solid: S }); };
  stone(-14.6, 8, 32); stone(-7.4, 8, 32.6, true); stone(0, 9, 33.4); stone(7.4, 8, 32.6, true); stone(14.6, 8, 32);
  stone(-15.2, -7.6, 0); stone(-9.6, -4.6, 0.7); stone(15.2, -7.6, 0, true); stone(9.6, -4.6, 0.7, true);
  buckets();

  /* ---- lids, cans, caps ---- */
  addStar(36, 0, 1.5, 0); addStar(37, 0, LAKE.y - -6.6, 62.5); addStar(39, 5, H + 4.2, -3.4);
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) if (cvAt(k, i, j) === 'c') { const m = midOf(k, i, j), o = holed(k, i, j) ? 3 : 0; addCan(m.x + o, m.z + o, k * H); }
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) { const c = cvAt(k, i, j), m = midOf(k, i, j), F = k * H; if (isVoid(k, i, j)) continue; if (c === 'T' && !openTop(k, i, j)) capLine(m.x - 2, m.z, m.x + 2, m.z, 2, F + 0.7); else if (c === 'O') addCap(m.x, m.z, F - (k ? 4.5 : 8 + j)); else if ((c === '.' || c === '~') && !holed(k, i, j) && (i * 5 + j * 3 + k) % 4 === 0) addCap(m.x, m.z, F + 0.7); }
  for (const [x, z, y] of [[-14.6, 8, 32], [-7.4, 8, 32.6], [0, 9, 33.4], [7.4, 8, 32.6], [14.6, 8, 32], [-15.2, -7.6, 0], [-9.6, -4.6, 0.7], [15.2, -7.6, 0], [9.6, -4.6, 0.7]]) addCap(x, z, y + 1);

  /* ---- who lives here ---- */
  const E = W.enemies, put = (l, f) => { for (const [k, i, j] of l) { const m = midOf(k, i, j); f(m.x, m.y, m.z, k, i, j); } };
  put(CV.rats, (x, y, z) => { for (const [a, b] of [[0, 1.3], [1.2, -0.8], [-1.2, -0.7]]) E.push(new CaveRat(x + a, z + b, y)); });
  put(CV.swords, (x, y, z) => E.push(new Bones(x, y, z, false))); put(CV.fires, (x, y, z) => E.push(new Bones(x, y, z, true)));
  for (let k = 0; k < 3; k++) for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) if (cvAt(k, i, j) === 'm') { const w = NESW.find(([a, b]) => isRock(k, i + a, j + b)) || [0, 1]; E.push(new Mole(cellX(i), k * H, cellX(j), w)); }
  for (const [x, y, z, n, r] of [[0, 39, 10, 5, 8], [8, 23.5, 9, 4, 7], [-6, 7.5, -12, 5, 7], [cellX(13), 38, cellX(5), 3, 2], [cellX(3), 22, cellX(3), 3, 2], [cellX(13), 6.5, cellX(4), 4, 2], [cellX(9), 22, cellX(12.6), 3, 1.6]]) { const pack = { out: 0, t: 1 + srand() * 2 }; for (let i = 0; i < n; i++) E.push(new Bat(x, y, z, r, i / n * 6.283, pack)); }

  /* ---- Grunk's den ---- */
  const D = den, wallTop = -7; B.sheet('9,den', TX.cvRock, (u, v) => [D.x + Math.sin(u * 6.283) * D.r, lerp(CV.dead, wallTop + 0.5, v), D.z + Math.cos(u * 6.283) * D.r], 36, 14, p => [D.x - p[0], 0, D.z - p[2]], { fade: [-46, -20] }); B.quad('9,den', TX.cvRock, [D.x - 20, wallTop, D.z - 20], [D.x + 20, wallTop, D.z - 20], [D.x + 20, wallTop, D.z + 20], [D.x - 20, wallTop, D.z + 20], 20, 20, [0, -1, 0], { skip: (a, b) => a > 8 && a < 11 && b > 8 && b < 11 });
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, r = D.r + 0.9; cvTurned(D.x + Math.sin(a) * r, D.z + Math.cos(a) * r, a + Math.PI / 2, 1.2, 3.1, CV.dead, -7); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.2, r = D.r - 1.2, x = D.x + Math.sin(a) * r, z = D.z + Math.cos(a) * r; caps[0].push([x, D.y - 1.5 + (i % 3), z, 2, i % 2 ? VI : CY]); }
  drownedHall(B); denFloor(); W.boss = new Grunk(); E.push(W.boss);
  W.shroomMesh = caps.map(shrooms); B.done(); flushStatics();
}
/* ---------- running water ----------
   One sheet for each floor: it runs down towards the big hole, laps at a ragged shore and goes over the edge in full curtains. */
function streams() {
  const V = [{ p: [], t: [], c: [] }, { p: [], t: [], c: [] }], put = (L, l) => { for (const q of [l[0], l[1], l[2], l[0], l[2], l[3]]) { L.p.push(q[0], q[1], q[2]); L.t.push(q[3], q[4]); L.c.push(...q[5]); } }, wet = (k, i, j) => cvAt(k, i, j) === '~', gap = (x, z, i, j) => Math.hypot(Math.max(0, Math.abs(x - cellX(i)) - 4), Math.max(0, Math.abs(z - cellX(j)) - 4));
  for (let k = 0; k < 3; k++) {
    const y = k * CV.H, dry = (i, j) => !isRock(k, i, j) && !isVoid(k, i, j) && !wet(k, i, j), shore = (x, z) => { const i = cellOf(x), j = cellOf(z); let d = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (wet(k, i, j) ? dry(i + a, j + b) : wet(k, i + a, j + b)) d = Math.min(d, gap(x, z, i + a, j + b)); return (wet(k, i, j) ? d : -d) + 1.5 + Math.sin(x * 0.9 + z * 0.5) * 0.55 + Math.sin(z * 1.3 - x * 0.7) * 0.45; };
    const at = (x, z) => { const f = shore(x, z), R = Math.hypot(x, z), foam = Math.max(0, 1 - Math.abs(f - 0.35) / 0.6), a = clamp(f / 0.5, 0, 1); return [x, y + 0.07, z, (Math.atan2(x, z) / 6.283 + 1) * 30, -R / 9, [0.62 + foam * 0.6, 0.8 + foam * 0.45, 1 + foam * 0.3, a * 0.86]]; };
    for (let j = 1; j < 14; j++) for (let i = 1; i < 14; i++) { if (isRock(k, i, j) || (isVoid(k, i, j)) || !(wet(k, i, j) || NESW.some(([a, b]) => wet(k, i + a, j + b)))) continue;
      for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) { const x = cellX(i) - 4 + a * 0.8, z = cellX(j) - 4 + b * 0.8, q = [at(x, z), at(x, z + 0.8), at(x + 0.8, z + 0.8), at(x + 0.8, z)]; if (q.every(v => v[5][3] <= 0)) continue; for (const v of q) if (v[3] - q[0][3] > 15) v[3] -= 30; else if (v[3] - q[0][3] < -15) v[3] += 30; put(V[0], q); }
      if (wet(k, i, j)) for (const [a, b] of NESW) if (isVoid(k, i + a, j + b)) { // over the edge
        const more = s => wet(k, i + (b ? s : 0), j + (a ? s : 0)) && isVoid(k, i + a + (b ? s : 0), j + b + (a ? s : 0)), rim = [[3.7, 0.08, 1], [4.45, 0.05, 1.2], [4.85, -0.3, 1.25], [5.02, -1, 1], [5.1, -6, 0.9], [5.1, -14, 0.85], [5.1, -24, 0.8]], ends = [-4, -3.2, 3.2, 4], P = (s, n) => { const [o, h, w] = rim[n], u = s * (n > 1 ? 1 : 1), fade = (Math.abs(s) > 3.5 && !more(Math.sign(s)) ? 0 : 1) * (n === 6 ? 0 : n === 5 ? 0.6 : 0.9); return [cellX(i) + a * o + (b ? u : 0), y + h, cellX(j) + b * o + (a ? u : 0), ((b ? cellX(i) : cellX(j)) + s) / 4, -h / 9 + 0.1 * n, [w * 0.9, w, w * 1.05, fade]]; };
        for (let n = 0; n < 6; n++) for (let e = 0; e < 3; e++) put(V[1], [P(ends[e], n), P(ends[e], n + 1), P(ends[e + 1], n + 1), P(ends[e + 1], n)]); } }
  }
  const make = (L, tex, op, up = 0) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(L.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 4)); const map = tex.clone(); map.needsUpdate = true; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.position.y = up; m.renderOrder = 1 + up; World.group.add(m); return map; };
  return [make(V[0], TX.cvStream, 0.95), make(V[0], TX.cvStream, 0.35, 0.03), make(V[1], TX.cvFall, 0.95)];
}

/* ---------- the drowned hall ----------
   A lake as wide as the maze is deep. Someone, long ago, carved a Grunk the size of a house: his brow breaks the surface and he holds a lid in his lap, thirty metres down.
   A flooded tunnel under the west corridor joins it to the other pool. */
const LAKE = { y: -32, west: -24, y0: -22, y1: -14, pipe: [-44, -36, 12, 68] };
const inLake = (x, z) => inRect(x, z, [-20, 20, 44, 52]) || inRect(x, z, [-36, 36, 52, 92]);
function drownedHall(B) {
  const W = World, Y = LAKE.y, ck = '9,lake', T = TX.cvRock, dim = { fade: [-75, -4] }, { y0, y1 } = LAKE, CY = 0x48d8ff, VI = 0x9a78ff, box = cvSolid;
  // what he bumps into
  box(-44, 44, Y - 4, Y, 36, 100); box(-36, -20, Y, -7, 36, 52); box(20, 44, Y, -7, 36, 52); box(-20, 20, Y, -7, 36, 44); box(36, 44, Y, 26, 52, 96); box(-44, -36, Y, 26, 68, 96); box(-44, -36, Y, y0, 12, 68); box(-44, -36, y1, -7, 12, 68); box(-44, -36, -7, 26, 60, 68); box(-44, 44, Y, 26, 92, 100); box(-44, 44, 22, 27, 60, 96); box(-52, -44, y0 - 4, -7, 12, 72); box(-36, -28, y0 - 4, -7, 12, 40);
  // lamps, then rock
  const M = [], glow = (x, y, z, k, hex) => { M.push([x, y, z, k, hex]); B.lamp(x, y + k * 1.4, z, hex, 0.6 + k * 0.3); };
  for (const [x, z, k, v] of [[-30, 57, 3.4, 0], [-26, 84, 4.6, 1], [31, 60, 4, 1], [27, 72, 2.6, 0], [-14, 56, 2.4, 0], [15, 57, 3, 0], [-17, 86, 3, 0], [32, 86, 3.6, 0], [-32, 70, 2.4, 1], [8, 88, 3, 1]]) glow(x, Y, z, k, v ? VI : CY); for (const [x, y, z, k, v] of [[-42.6, y0, 24, 1.2, 0], [-37.6, y0, 38, 1.4, 1], [-42.4, y0, 52, 1.3, 0], [22, 0.4, 89, 1.8, 0], [31, 0.4, 84, 1.4, 1], [-22, 0, 46.5, 1, 0], [33.5, 0, 46, 1.2, 0]]) glow(x, y, z, k, v ? VI : CY);
  const quad = (tex, a, b, c, d, w, h, face, o) => B.quad(ck, tex, a, b, c, d, Math.max(1, Math.round(w / 2.7)), Math.max(1, Math.round(h / 2.7)), face, { by: (u, v) => Math.min(1, Math.min(u, 1 - u) * w / 2, Math.min(v, 1 - v) * h / 2), ...o });      // the lumps die out at the edges, so neighbours always meet
  const wx = (x, z0, z1, a, b, s, o = dim) => quad(T, [x, a, z0], [x, a, z1], [x, b, z1], [x, b, z0], z1 - z0, b - a, [s, 0, 0], o), wz = (z, x0, x1, a, b, s, o = dim) => quad(T, [x0, a, z], [x1, a, z], [x1, b, z], [x0, b, z], x1 - x0, b - a, [0, 0, s], o), flat = (y, x0, x1, z0, z1, s, tex = T, o = dim) => quad(tex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], x1 - x0, z1 - z0, [0, s, 0], o);
  flat(Y, -36, 36, 44, 92, 1, TX.cvStone); wz(44, -20, 20, Y, 0, 1); wz(52, -36, -20, Y, 0, 1); wz(52, 20, 36, Y, 0, 1); wx(-20, 44, 52, Y, 0, 1); wx(20, 44, 52, Y, 0, -1); wz(52, -36, -28, 0, 9, 1); wz(52, 20, 28, 0, 9, 1); wx(20, 44, 52, 0, 9, -1);
  wx(36, 52, 92, Y, 22, -1); wx(-36, 68, 92, Y, 22, 1); wx(-36, 52, 68, Y, y0, 1); wx(-36, 52, 68, y1, 22, 1); wz(92, -36, 36, Y, 22, -1); flat(9, -20, 20, 44, 52, -1); flat(9, -36, 36, 52, 60, -1); wz(60, -36, 36, 9, 22, 1); B.sheet(ck, T, (u, v) => [-36 + u * 72, 22 - 6 * (u * 2 - 1) ** 2 - 2 * v, 60 + v * 32], 20, 10, [0, -1, 0], {});
  { const n = 18, m = 8; B.sheet(ck, TX.cvStone, (u, v) => { const a = v * Math.PI * 2; return [-40 + Math.cos(a) * 4, (y0 + y1) / 2 + Math.sin(a) * 4, 12 + u * 40]; }, n, 14, p => [-40 - p[0], -18 - p[1], 0], { flat: true, uvAt: (u, v) => [u * 10, v * 6] }); }
  wx(-44, 52, 68, y0, y1, 1); flat(y0, -44, -36, 52, 68, 1); flat(y1, -44, -36, 52, 68, -1); wz(68, -44, -36, y0, y1, -1); wz(52, -44, -36, y0, y0 + 0.1, 1);
  for (const [z, f] of [[12, -1], [52, 1]]) B.sheet(ck, TX.cvStone, (u, v) => { const a = u * 6.28319, c = Math.cos(a), q = Math.sin(a), k = lerp(3.95, 4.1 / Math.max(Math.abs(c), Math.abs(q)), v); return [-40 + c * k, -18 + q * k, z]; }, 32, 2, [0, 0, f], { flat: true });      // round pipe, square hole: fill the corners
  wz(12, -44, -36, LAKE.west, y0, -1, { flat: true });
  // a shelf on the far side
  box(16, 36, Y, 0.4, 82, 92); B.quad(ck, TX.cvStone, [16, 0.4, 82], [36, 0.4, 82], [36, 0.4, 92], [16, 0.4, 92], 6, 3, [0, 1, 0], { flat: true }); wz(82, 16, 36, Y, 0.4, -1, { ...dim, flat: true }); wx(16, 82, 92, Y, 0.4, -1, { ...dim, flat: true }); addCan(26, 88, 0.4); for (let i = 0; i < 4; i++) addCap(20 + i * 4, 84.5, 1.1);
  // broken columns
  for (const [x, z, h, l] of [[-22, 62, 17, 0], [23, 65, 24, 0], [-24, 77, 26, 0], [22, 78, 12, 0], [-9, 53, 7, 0]]) { const r = 1.9; B.sheet(ck, TX.cvStone, (u, v) => [x + Math.cos(u * 6.283) * r * (v > 0.95 ? 0.7 : 1), Y + h * v, z + Math.sin(u * 6.283) * r * (v > 0.95 ? 0.7 : 1)], 10, Math.round(h / 2), p => [p[0] - x, 0.01, p[2] - z], { flat: true }); B.box(ck, TX.cvStone, x - 2.7, x + 2.7, Y, Y + 1.4, z - 2.7, z + 2.7); box(x - 1.7, x + 1.7, Y, Y + h, z - 1.7, z + 1.7); box(x - 2.7, x + 2.7, Y, Y + 1.4, z - 2.7, z + 2.7); }
  B.sheet(ck, TX.cvStone, (u, v) => [-31 + v * 13, Y + 1.7 + Math.sin(u * 6.283) * 1.8, 65 + v * 4 + Math.cos(u * 6.283) * 1.8], 10, 6, p => [0, p[1] - Y - 1.7, 0.01], { flat: true });
  // the idol
  const X = 0, Z = 76, stone = (g, x, y, z, k = 5) => { const t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) * k, t.getY(i) * k * 0.6); deco(g, TX.hillRock, X + x, y, Z + z); }, ball = (r, a, b, c) => new THREE.SphereGeometry(r, 14, 10).scale(a, b, c), cone = (r, h, rx, rz) => { const g = new THREE.ConeGeometry(r, h, 7); g.rotateX(rx); g.rotateZ(rz); return g; };
  stone(ball(9.5, 1.1, 1.08, 0.85), 0, -19, 1, 7); stone(ball(6, 1, 1.1, 0.5), 0, -21, -6, 5); stone(ball(6, 1.7, 0.8, 1), 0, -11.5, 2, 6); stone(ball(5.4, 1.12, 1.02, 1), 0, -4.4, -2.6, 5); stone(new THREE.BoxGeometry(8, 3.8, 4), 0, -6.6, -6.6, 3); stone(new THREE.BoxGeometry(8.6, 1.5, 3), 0, -2.6, -7.4, 3);
  for (const s of [-1, 1]) { stone(cone(1.5, 5, 0, -s * 0.5), s * 5.2, 0, -1.6, 2); stone(cone(0.7, 2.4, 0, 0), s * 2.7, -4.6, -8.7, 1); stone(ball(3.8, 1, 1, 1), s * 9.8, -12.5, 0, 4); stone(new THREE.CylinderGeometry(2.7, 2.3, 11, 9).rotateX(0.35).rotateZ(-s * 0.05), s * 10.2, -18.4, -2.2, 4); stone(new THREE.CylinderGeometry(2.3, 2, 10, 9).rotateX(1.32).rotateZ(s * 0.55), s * 7.2, -24.6, -8.4, 4); stone(ball(2.4, 1.1, 0.6, 1.25), s * 2.9, -26.6, -13, 3); stone(new THREE.CylinderGeometry(3, 3.4, 11, 9).rotateX(1.5).rotateZ(-s * 0.3), s * 6.6, -29.4, -8, 4); stone(ball(3, 1, 1.15, 1), s * 7.6, -29.4, -14, 3); }
  box(-8.5, 8.5, Y, -9, Z - 5, Z + 9); box(-13, 13, -24, -9.5, Z - 3, Z + 3.5); box(-5, 5, -9, 0.6, Z - 8, Z + 2.6); box(-10.5, 10.5, Y, -27.4, Z - 15.5, Z - 5);
  for (const s of [-1, 1]) { { const e = new THREE.Mesh(SPH(0.95, 9, 7), new THREE.MeshBasicMaterial({ color: 0x9cf0ff, fog: false })); e.position.set(X + s * 2.3, -4, Z - 8.1); W.group.add(e); } halo(X + s * 2.3, -4, Z - 8.8, 7, CY, 0.75); }
  // light falling through the water on to his hands
  W.shafts = new THREE.Group(); W.group.add(W.shafts); for (const [x, z, r, o] of [[0, 62.5, 2.6, 0.05], [-19, 70, 2.4, 0.03], [20, 60, 2.6, 0.03], [-8, 88, 2, 0.03]]) for (const w of [0.45, 0.7, 0.88, 1]) { const g = new THREE.CylinderGeometry(r * w * 0.6, r * w * 1.5, 31, 14, 6, true), c = [], p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 31 + 0.5; c.push(1, 1, 1, Math.min(1, (1 - h) * 7) * (0.12 + 0.88 * h)); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: x ? 0x7ac8ff : 0xffe49a, vertexColors: true, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.set(x, -16.2, z); m.renderOrder = 2; W.shafts.add(m); } halo(0, -25, 62.5, 11, 0xffd860, 0.6);
  // caps wind down round him, and through the tunnel
  for (let i = 0; i < 14; i++) { const a = Math.PI + i * 0.62, R = 15.5; addCap(X + Math.sin(a) * R, Math.min(91, Z - 4 + Math.cos(a) * R), -3 - i * 1.7); } for (let i = 0; i < 6; i++) addCap(-40, 18 + i * 7, -18);
  // air
  for (const [x, z, y] of [[12.5, 60, Y], [-13, 80, Y], [-40, 34, y0], [26, 74, Y]]) { W.vents.push({ x, y, z }); paint(new THREE.CylinderGeometry(0.6, 1.1, 0.7, 8), 0x56627c, x, y + 0.3, z); halo(x, y + 1.4, z, 5, 0xbdf6ff, 0.5); W.movers.push({ update: () => { const p = Player.pos; if (p.y < -1 && Math.abs(p.x - x) + Math.abs(p.z - z) < 60 && Math.random() < 0.35) { const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.scale.setScalar(rand(1, 2.2)); m.position.set(x + rand(-0.5, 0.5), y + 0.8, z + rand(-0.5, 0.5)); W.group.add(m); W.effects.push({ m, v: new V3(rand(-0.3, 0.3), rand(3, 5), rand(-0.3, 0.3)), life: 2, gravity: 0 }); } } }); }
  // a fall in the far corner, blind white fish, and what eats them
  { const g = new THREE.PlaneGeometry(13, 23, 6, 1), map = TX.cvFall.clone(); map.needsUpdate = true; map.repeat.set(3, 1.4); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); for (let i = 0; i < g.attributes.position.count; i++) g.attributes.position.setZ(i, Math.cos(g.attributes.position.getX(i) * 0.24) * 1.5); m.position.set(-20, 10.4, 90.4); m.rotation.y = Math.PI; m.renderOrder = 2; W.group.add(m); W.movers.push({ update: t => { map.offset.y = t * 0.9; if (Player.pos.z > 30 && Player.pos.y < 12 && Math.random() < 0.4) puff(-20 + rand(-6, 6), -0.3, 88.6, 0xcfeaff, 1, 3); } }); halo(-20, 0, 88, 14, 0xa8d8ff, 0.4); }
  const f = new THREE.ConeGeometry(0.22, 0.95, 5).rotateX(Math.PI / 2).scale(0.55, 1, 1); W.shoal = new THREE.InstancedMesh(f, new THREE.MeshBasicMaterial({ color: 0xbfeaff }), 70); W.shoal.frustumCulled = false; W.group.add(W.shoal); W.shoal.o = new THREE.Object3D();
  for (const [x, y, z, R] of [[0, -17, 74, 19], [-20, -26, 68, 8], [20, -13, 70, 9]]) W.enemies.push(new Lurker(x, y, z, R));
  W.lakeShrooms = shrooms(M);
}
function stepLake(dt) {
  const W = World, low = Player.pos.y < 14; W.lakeShrooms.visible = low; W.shafts.visible = !!Mood.under; W.shoal.visible = low && Player.pos.y < 1; if (!W.shoal.visible) return; const o = W.shoal.o, t = Game.time;
  for (let i = 0; i < 70; i++) { const n = i % 3, a = t * [0.35, -0.5, 0.42][n] + n * 2 + (i / 3 | 0) * 0.075, R = [16, 11, 24][n] + Math.sin(i * 7.7) * 1.8, at = q => [Math.sin(q) * R * (n === 2 ? 1.2 : 1) + [0, 16, 0][n], [-12, -22, -7][n] + Math.sin(q * 3 + i) * 1.3 + Math.sin(i * 3.1) * 1.4, clamp(73 + Math.cos(q) * R * 0.8, 54.5, 90)], p = at(a), q = at(a + ([1, -1, 1][n]) * 0.05); o.position.set(...p); o.lookAt(...q); o.rotateY(Math.sin(t * 9 + i) * 0.25); o.updateMatrix(); W.shoal.setMatrixAt(i, o.matrix); } W.shoal.instanceMatrix.needsUpdate = true;
}
/* A big blind fish with a lamp. It goes its rounds; swim too near and the lamp turns red, then it rushes. Two whips. */
class Lurker extends Enemy {
  constructor(x, y, z, R) {
    super(x, y, z); this.R = R; this.a = srand() * 6; this.hp = 2; this.r = 1.3; this.h = 2; this.deepOne = true; this.invuln = 0; this.dir = new V3(0, 0, 1); this.set('round'); const T = this.model = new THREE.Group(), b = this.body = pivot(0, 1, 0, T); World.group.add(T);
    bit(SPH(1.3, 11, 8).scale(0.8, 1, 1.25), 0x3c4668, 0, 0, 0, b); bit(new THREE.SphereGeometry(1.15, 11, 5, 0, 6.3, 1.7, 1.4).scale(0.85, 0.8, 1.2), 0x8a94ac, 0, -0.35, 0.3, b); bit(SPH(0.95, 9, 6).scale(0.85, 0.35, 0.8), 0x240a14, 0, -0.25, 0.85, b); for (let i = 0; i < 9; i++) { const q = (i - 4) * 0.27; bit(CONE(0.09, 0.5, 4), 0xf4f0dc, Math.sin(q) * 0.85, i % 2 ? -0.05 : -0.5, 0.75 + Math.cos(q) * 0.75, b, i % 2 ? Math.PI : 0); } for (const s of [-1, 1]) { bit(SPH(0.17, 7, 5), 0xdfe8f4, s * 0.72, 0.42, 0.95, b); bit(CONE(0.5, 1.1, 4).scale(1, 1, 0.2), 0x2c3452, s * 1.15, -0.1, -0.1, b, 0, 0, s * 1.9); } bit(CONE(0.5, 1.2, 4).scale(0.25, 1, 1), 0x2c3452, 0, 1.35, -0.3, b, -0.5); bit(CYL(0.05, 0.07, 1.6, 5), 0x3c4668, 0, 1.7, 0.95, b, 0.75); fuse(b);
    this.tail = pivot(0, 0, -1.3, b); bit(CONE(0.55, 1.3, 6).scale(0.6, 1, 1), 0x3c4668, 0, 0, -0.3, this.tail, -Math.PI / 2); bit(CONE(0.95, 1.2, 4).scale(0.15, 1, 1), 0x2c3452, 0, 0, -1.25, this.tail, Math.PI / 2); fuse(this.tail); this.bulb = lit(SPH(0.26, 8, 6), 0xfff0a0, 0, 2.2, 1.6, b); this.bulb.material = new THREE.MeshBasicMaterial({ color: 0xfff0a0 }); this.glow = shine(0, 2.2, 1.6, 5, 0xffe070, 0.9, b);
  }
  gap() { const P = Player; return Math.hypot(P.pos.x - this.pos.x, P.pos.y + 0.7 - this.pos.y - 1, P.pos.z - this.pos.z); }
  think(dt) {
    const P = Player, H = this.home, d = this.gap(), wet = P.state === 'swim', aim = new V3(P.pos.x - this.pos.x, P.pos.y - 0.3 - this.pos.y, P.pos.z - this.pos.z).normalize(), s = this.state; let v = 3.4, to = null, turn = 1.8; this.invuln -= dt;
    if (s === 'round') { this.a += dt * 3.4 / this.R; to = new V3(H.x + Math.sin(this.a) * this.R - this.pos.x, H.y + Math.sin(this.a * 2) * 2.5 - this.pos.y, H.z + Math.cos(this.a) * this.R * 0.72 - this.pos.z).normalize(); if (wet && d < 10 && this.t > 2.5 && rayBlocked(this.pos.clone().add(new V3(0, 1, 0)), new V3(P.pos.x, P.pos.y + 0.8, P.pos.z)) >= 1) { this.set('telegraph'); Sound.aim(); } }
    else if (s === 'telegraph') { v = 0.4; to = aim; turn = 6; if (this.t > 0.75) { this.set('attack'); Sound.gargle(); } }
    else if (s === 'attack') { v = 15 * (1 - this.t / 1.3); to = aim; turn = 0.9; if (this.t > 1.1) this.set('round'); }
    else { v = -3; if (this.t > 0.8) this.set('round'); }
    if (to) { this.dir.lerp(to, Math.min(1, turn * dt)).normalize(); } const n = this.pos.clone().addScaledVector(this.dir, v * dt); n.y = clamp(n.y, LAKE.y + 0.5, -4); if (inLake(n.x, n.z)) { const q = n.clone(); q.y += 0.2; pushOut(q, 1.2, 1.6); this.pos.x = q.x; this.pos.z = q.z; this.pos.y = n.y; } else if (s === 'attack') this.set('round');
    this.yaw = Math.atan2(this.dir.x, this.dir.z); this.body.rotation.x = -Math.asin(clamp(this.dir.y, -1, 1)); this.tail.rotation.y = Math.sin(Game.time * (s === 'attack' ? 22 : 6)) * 0.5; const hot = s === 'telegraph' || s === 'attack'; this.bulb.material.color.set(hot ? 0xff3020 : 0xfff0a0); this.glow.material.color.set(hot ? 0xff3020 : 0xffe070); this.model.visible = !(this.invuln > 0 && Math.floor(Game.time * 16) % 2);
  }
  contact() { const P = Player, d = this.gap(); if (P.state !== 'swim') return; if (P.whipT > 0.06 && d < 3.4) return this.hit('whip'); if (d < 1.75 && this.state !== 'back') { if (P.rabid > 0) return this.kill(); if (hurtPlayer(1, this.pos.x, this.pos.z)) this.set('back'); } }
  hit() { if (this.dead || this.invuln > 0) return; this.hp--; this.invuln = 0.7; Sound.stomp(); puff(this.pos.x, this.pos.y + 1, this.pos.z, 0xbfeaff, 8, 5); if (this.hp <= 0) this.kill(); else this.set('back'); }
  shadow() { super.shadow(); this.blob.visible = false; }
}
function flowAt(k, i, j) { const a = 7 - i, b = 7 - j; return Math.abs(a) > Math.abs(b) || (k === 0 && false) ? [Math.sign(a), 0] : [0, Math.sign(b)]; }
/* ---------- a loop of buckets over the void ---------- */
function buckets() {
  const W = World, X = 18.3, Z = 3.4, len = 4 * X + 4 * Z, y = 16.15, N = 7, steel = 0x9aa4b4, T = new THREE.Group(); W.group.add(T);
  for (const s of [-1, 1]) { bit(CYL(0.12, 0.12, 2 * X + 6, 5), steel, 0, y + 6.4, s * Z, T, 0, 0, Math.PI / 2); bit(CYL(0.12, 0.12, 2 * Z, 5), steel, s * X, y + 6.4, 0, T, Math.PI / 2); for (const q of [-1, 1]) bit(CYL(1, 1, 0.4, 12), 0x5a6272, s * X, y + 6.4, q * Z, T); } melt(T);
  const at = s => { s = (s % len + len) % len; return s < 2 * X ? [-X + s, -Z] : s < 2 * X + 2 * Z ? [X, -Z + s - 2 * X] : s < 4 * X + 2 * Z ? [X - (s - 2 * X - 2 * Z), Z] : [-X, Z - (s - 4 * X - 2 * Z)]; };
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group(); W.group.add(g); bit(CYL(1.75, 1.35, 2.1, 10), 0x7a5230, 0, -1.05, 0, g); bit(CYL(1.6, 1.6, 0.1, 10), 0xa07a48, 0, -0.02, 0, g); for (const h of [-0.5, -1.6]) bit(new THREE.TorusGeometry(h > -1 ? 1.7 : 1.48, 0.12, 5, 12), 0x6a7484, 0, h, 0, g, Math.PI / 2); for (const s of [-1, 1]) bit(CYL(0.06, 0.06, 6.5, 4), steel, s * 0.78, 3.2, 0, g, 0, 0, s * 0.24); melt(g);
    const s = { x0: 0, x1: 0, z0: 0, z1: 0, y0: y - 2, y1: y, dx: 0, dz: 0, noCam: true, roam: [-21, 21, -6, 6] }; W.solids.push(s); let px = 0, pz = 0, n = 0;
    W.movers.push({ update: t => { const [x, z] = at(t * 4.2 + i * len / N); s.dx = n ? x - px : 0; s.dz = n++ ? z - pz : 0; px = x; pz = z; s.x0 = x - 1.5; s.x1 = x + 1.5; s.z0 = z - 1.5; s.z1 = z + 1.5; g.position.set(x, y, z); } });
  }
}

/* ---------- smashing things ---------- */
const brickGone = new THREE.Matrix4().makeScale(0, 0, 0);
function smashWall(w, x, y, z, r) { // every brick this close to the blow goes
  const hit = w.list.filter(b => b.live && Math.hypot(b.x - x, b.y - y, b.z - z) < r); if (!hit.length) return false; const W = World;
  if (w.whole) { w.whole = false; wallOff(w.solid); for (const b of w.list) { const l = b.l / 2; b.solid = w.ew ? cvSolid(b.x - 0.6, b.x + 0.6, b.y - 0.5, b.y + 0.5, b.z - l, b.z + l) : cvSolid(b.x - l, b.x + l, b.y - 0.5, b.y + 0.5, b.z - 0.6, b.z + 0.6); } }
  for (const b of hit) { b.live = false; wallOff(b.solid); W.brickMesh.setMatrixAt(b.n, brickGone); puff(b.x, b.y, b.z, 0xa4aec4, 3, 6); } W.brickMesh.instanceMatrix.needsUpdate = true; Sound.crash(); Sound.noise(0.25, 300, 0.3); Cam.shake = Math.max(Cam.shake, 0.18); return true;
}
function breakPlate(p) { p.live = false; p.m.visible = false; wallOff(p.solid); Sound.crash(); Sound.pound(); Cam.shake = 0.4; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) puff(p.x + a, p.y - 0.4, p.z + b, 0xa4aec4, 6, 6); }
function stepCave(dt, playing) {
  const W = World, P = Player, k = P.pos.y < -9 ? -1 : storey(P.pos.y), seen = f => f ? Math.abs(f * 16 + 4 - P.pos.y) < 17 : P.pos.y < 21;      // the bottom floor's pools go a long way down, so it shows all the way
  for (const c of W.chunks) c.m.visible = c.ck === '9,den' ? P.pos.y < 4 && P.pos.x > 14 : c.ck === '9,lake' ? P.pos.y < 14 : c.k === 9 || seen(c.k); W.shroomMesh.forEach((m, i) => { m.visible = seen(i); });
  if (playing) {
    const roll = ['dive', 'slide', 'rollout'].includes(P.state), fast = (P.rabid > 0 || (P.sk && !P.sk.down)) && Math.hypot(P.vel.x, P.vel.z) > 5, whip = P.whipT > 0.06; if (roll || fast || whip) {
      const s = Math.sin(P.yaw), c = Math.cos(P.yaw); for (const w of W.walls) if (Math.abs(w.y - P.pos.y) < 6.5 && Math.hypot(w.x - P.pos.x, w.z - P.pos.z) < 5) smashWall(w, P.pos.x + s * 0.8, P.pos.y + 0.95, P.pos.z + c * 0.8, fast ? 2.3 : whip ? 1.75 : 1.55); }
    if (P.state === 'pound' && P.vel.y < -20) for (const p of W.plates) if (p.live && Math.abs(P.pos.x - p.x) < 2.3 && Math.abs(P.pos.z - p.z) < 2.3 && P.pos.y - p.y < 0.9 && P.pos.y > p.y - 0.5) { breakPlate(p); P.set('air'); P.jumpType = 'fall'; P.airT = 0; P.ground = null; P.vel.set(0, -3, 0); P.peak = p.y; P.pos.x = clamp(P.pos.x, p.x - 1.5, p.x + 1.5); P.pos.z = clamp(P.pos.z, p.z - 1.5, p.z + 1.5); }
    if (k >= 0 && P.state === 'ground' && P.pos.y - k * 16 < 0.3) { const i = cellOf(P.pos.x), j = cellOf(P.pos.z); if (cvAt(k, i, j) === '~') { const f = flowAt(k, i, j); P.pos.x += f[0] * 2 * dt; P.pos.z += f[1] * 2 * dt; if (Math.hypot(P.vel.x, P.vel.z) > 3 && Math.random() < 0.35) puff(P.pos.x, P.pos.y + 0.2, P.pos.z, 0xbfe4ff, 1, 3); } }
  }
  for (const c of W.crumbs) { // cracked pillars: he has a moment, then the whole thing goes down into the dark. Another grinds up in its place
    const p = c.m.position; c.t -= dt;
    if (c.st === 'ok') { if (playing && P.ground === c.solid) { c.st = 'crack'; c.t = 1.15; Sound.plink(); Sound.rumble(); } }
    else if (c.st === 'crack') { p.x = c.x + Math.sin(c.t * 60) * 0.07; if (Math.random() < 0.3) puff(c.x + rand(-1.8, 1.8), c.y - 0.6, c.z + rand(-1.8, 1.8), 0xa4aec4, 1, 2); if (c.t <= 0) { c.st = 'fall'; c.t = 3.6; c.v = 2; wallOff(c.solid); Sound.crash(); puff(c.x, c.y, c.z, 0xa4aec4, 14, 5); } }
    else if (c.st === 'fall') { c.v += 26 * dt; p.y = Math.max(c.y - 60, p.y - c.v * dt); c.m.rotation.z = Math.min(0.12, c.m.rotation.z + dt * 0.08); if (c.t <= 0) { c.st = 'rise'; c.t = 1.4; p.x = c.x; c.m.rotation.z = 0; } }
    else { p.y = c.y - 45 * smooth(Math.max(0, c.t) / 1.4); if (c.t <= 0) { if (Math.abs(P.pos.x - c.x) < 2.2 && Math.abs(P.pos.z - c.z) < 2.2 && P.pos.y < c.y) c.t = 0.05; else { c.st = 'ok'; p.y = c.y; W.solids.push(c.solid); Sound.land(); } } }
  }
  stepLake(dt, playing); if (playing) stepCrypt(dt);
  stepBalls(dt, playing); stepDen(dt);
}

/* ---------- bats ----------
   They hang about in a crowd, then one comes in low and flat. Never while he is out over the void: the jumps are hard enough. */
const overVoid = () => { const p = Player.pos; return p.y > -9 && isVoid(storey(p.y + 1), cellOf(p.x), cellOf(p.z)); };
class Bat extends Enemy {
  constructor(x, y, z, reach, a, pack) {
    super(x, y, z); this.reach = reach; this.a = a; this.pack = pack; this.r = 0.6; this.h = 1; this.set('fly'); const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0.5, 0, root); World.group.add(root); root.scale.setScalar(1.15);
    bit(SPH(0.5, 9, 7), 0x4a3a6a, 0, 0, 0, b); for (const s of [-1, 1]) { bit(CONE(0.17, 0.5, 4), 0x4a3a6a, s * 0.27, 0.55, 0, b, 0, 0, -s * 0.3); lit(SPH(0.11, 6, 4), 0xffe23a, s * 0.18, 0.1, 0.44, b); lit(CONE(0.05, 0.17, 4), 0xffffff, s * 0.1, -0.2, 0.44, b, Math.PI); } melt(b);
    this.wings = [-1, 1].map(s => { const w = pivot(s * 0.35, 0, 0, b), sh = new THREE.Shape(); [[0, 0.25], [0.9, 0.75], [1.9, 0.35], [1.55, -0.05], [1.25, -0.4], [0.95, -0.1], [0.55, -0.45], [0.3, -0.15], [0, -0.25]].forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0] * s, p[1])); w.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), Bat.skin)); return w; });
  }
  think(dt) {
    const P = Player, H = this.home, K = this.pack; let flap = 11, amp = 0.55, tilt = 0; if (K.at !== Game.time) { K.at = Game.time; K.t -= dt; }
    if (this.state === 'fly') {
      this.a += dt * 1.1; const tx = H.x + Math.cos(this.a) * this.reach, tz = H.z + Math.sin(this.a * 1.3) * this.reach, k = Math.min(1, 2.4 * dt); this.face(tx, tz, dt, 5); this.pos.x += (tx - this.pos.x) * k; this.pos.z += (tz - this.pos.z) * k; this.pos.y += (H.y + Math.sin(this.a * 3) * 0.6 - this.pos.y) * k;
      if (K.t <= 0 && !K.out && !overVoid() && this.distToPlayer() < 16 && Math.abs(P.pos.y - H.y) < 11 && rayBlocked(this.pos, new V3(P.pos.x, P.pos.y + 1, P.pos.z)) >= 1) { K.out++; K.t = 2.8; this.set('telegraph'); Sound.tone(2600, 3400, 0.09, 'square', 0.07); Sound.tone(3000, 2200, 0.12, 'square', 0.07, 0.1); }
    } else if (this.state === 'telegraph' && overVoid()) { K.out--; K.t = 2.8; this.set('fly'); }
    else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 14); flap = 34; amp = 0.8; if (this.t > 0.5) { const dx = P.pos.x + P.vel.x * 0.35 - this.pos.x, dz = P.pos.z + P.vel.z * 0.35 - this.pos.z, d = Math.hypot(dx, dz) || 1; this.dir = [dx / d, dz / d]; this.far = d; this.low = P.pos.y + 0.35; this.from = this.pos.clone(); this.yaw = Math.atan2(dx, dz); this.set('attack'); Sound.whip(); } }
    else if (this.state === 'attack') { // drops in the first half, then flat and fast past him
      tilt = 0.45; flap = 5; amp = 0.2; const v = 15, q = clamp(this.t * v / Math.max(3, this.far * 0.65), 0, 1), next = new V3(this.pos.x + this.dir[0] * v * dt, lerp(this.from.y, this.low, smooth(q)), this.pos.z + this.dir[1] * v * dt), c = this.pos.clone(); c.y += 0.4; const n = next.clone(); n.y += 0.4;
      if (rayBlocked(c, n) < 1 || overVoid() || this.t * v > this.far + 7) { this.set('back'); this.away = this.pos.clone(); } else this.pos.copy(next);
    } else if (this.state === 'back') { const q = Math.min(1, this.t / 1.5); this.pos.lerpVectors(this.away, this.from, smooth(q)); this.pos.y = lerp(this.away.y, this.from.y, Math.min(1, q * 1.6)); this.face(this.from.x, this.from.z, dt, 6); if (q >= 1) { K.out--; this.set('fly'); } }
    this.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (Math.sin(Game.time * flap + this.home.x + this.a) * amp + 0.15); }); this.body.rotation.x += (tilt - this.body.rotation.x) * Math.min(1, 12 * dt);
  }
  kill() { if (this.dead) return; if (this.state !== 'fly') this.pack.out--; super.kill(); Sound.tone(3200, 700, 0.18, 'square', 0.09); }
  bump() { if (this.state === 'attack' && !overVoid()) hurtPlayer(1, this.pos.x, this.pos.z); }
}
Bat.skin = new THREE.MeshLambertMaterial({ color: 0x8a66bc, side: THREE.DoubleSide }); Bat.skin.userData.keep = true;
class CaveRat extends SewerRat { constructor(x, z, y) { super(x, z, y); this.model.scale.setScalar(1.6); this.r = 0.6; for (const s of [-1, 1]) lit(SPH(0.05, 7, 5), 0xff3828, s * 0.1, 0.06, 0.12, this.parts.head); } }

/* ---------- the drowned crew ----------
   Two hits each. The captain hides behind his shield: go round him, or wait for the swing. The gunner lobs fire, and it can be whipped back. */
const fuse = g => { melt(g); for (const m of g.children) if (m.isMesh) m.userData.live = true; return g; };
class Bones extends Enemy {
  constructor(x, y, z, gun) {
    super(x, y, z); this.gun = gun; this.hp = 2; this.guard = !gun; this.wait = 0; this.r = 0.6; this.h = 2.4; this.yaw = rand(0, 6); const root = this.model = new THREE.Group(), bone = 0xe8e4d0, dk = 0x140c14, g = this.body = pivot(0, 0, 0, root); World.group.add(root); root.scale.setScalar(1.08);
    this.legs = [-1, 1].map(s => { const l = pivot(s * 0.2, 0.85, 0, g); bit(loft([[-0.72, 0.09, 0.09], [-0.62, 0.055, 0.055], [-0.42, 0.055, 0.055], [-0.36, 0.1, 0.1], [-0.28, 0.06, 0.06], [-0.06, 0.06, 0.06], [0.04, 0.11, 0.11]], 6, 'y'), bone, 0, 0, 0, l); bit(loft([[-0.14, 0.09, 0.07], [0.02, 0.12, 0.1, 0.02], [0.2, 0.12, 0.06, -0.02], [0.3, 0.07, 0.035, -0.04]], 7), gun ? 0x2a2440 : dk, 0, -0.77, 0, l); return fuse(l); });
    const h = this.head = pivot(0, 2.05, 0.04, g); bit(loft([[-0.2, 0.17, 0.17, 0.09], [-0.1, 0.24, 0.24, 0.04], [0.06, 0.33, 0.33], [0.24, 0.3, 0.32, -0.02], [0.37, 0.13, 0.15, -0.02]], 10, 'y'), bone, 0, 0, 0, h); this.jaw = pivot(0, -0.2, 0.05, h); bit(soft(BOX(0.36, 0.2, 0.32)), bone, 0, -0.04, 0.04, this.jaw); for (let i = -1; i < 2; i++) bit(BOX(0.03, 0.13, 0.02), dk, i * 0.1, -0.02, 0.2, this.jaw); fuse(this.jaw);
    for (const s of [-1, 1]) { bit(SPH(0.11, 7, 5), dk, s * 0.14, 0.05, 0.26, h); if (gun || s < 0) lit(SPH(0.05, 6, 4), gun ? 0xff7a20 : 0x60e0ff, s * 0.14, 0.05, 0.36, h); }
    if (gun) { bit(new THREE.SphereGeometry(0.36, 10, 5, 0, 6.3, 0, 1.5), 0xb02a2a, 0, 0.1, -0.02, h); bit(CYL(0.365, 0.365, 0.09, 12), 0xb02a2a, 0, 0.14, -0.02, h); bit(CONE(0.1, 0.42, 4), 0xb02a2a, 0.34, 0.05, -0.22, h, 0, 0, 0.9); }
    else { bit(CYL(0.34, 0.36, 0.24, 10), 0x2a2440, 0, 0.36, 0, h); for (const s of [-1, 1]) bit(loft([[-0.62, 0.05, 0.05, 0.04], [-0.4, 0.07, 0.13], [0, 0.07, 0.24, 0.06], [0.4, 0.07, 0.13], [0.62, 0.05, 0.05, 0.04]], 7).rotateY(1.5708), 0x2a2440, 0, 0.42, s * 0.2, h); for (const q of [-1, 1]) bit(CYL(0.035, 0.035, 0.66, 5), 0xe0a830, q * 0.31, 0.59, 0.2, h, 0, 0, q * 1.16); bit(SPH(0.09, 6, 4), bone, 0, 0.44, 0.28, h); bit(SPH(0.13, 7, 5), dk, 0.14, 0.05, 0.28, h); bit(BOX(0.72, 0.05, 0.02), dk, 0, 0.17, 0.31, h, 0, 0, -0.25); } fuse(h);
    this.arms = [-1, 1].map(s => { const a = pivot(s * 0.42, 1.64, 0, g); bit(loft([[-0.78, 0.07, 0.07], [-0.68, 0.045, 0.045], [-0.44, 0.045, 0.045], [-0.38, 0.085, 0.085], [-0.3, 0.05, 0.05], [-0.06, 0.05, 0.05], [0.05, 0.1, 0.1]], 6, 'y'), bone, 0, 0, 0, a); bit(SPH(0.1, 6, 4), bone, 0, -0.82, 0, a); return a; });
    if (gun) { this.coal = pivot(0, -1.1, 0, this.arms[1]); lit(SPH(0.3, 8, 6), 0xfff0a0, 0, 0, 0, this.coal); shine(0, 0, 0, 2.2, 0xff7a18, 0.9, this.coal); }
    else { const w = pivot(0, -0.85, 0, this.arms[1]); w.rotation.x = 1.75; bit(BOX(0.1, 1.25, 0.24), 0xc4ccd8, 0, 0.72, 0, w); bit(CONE(0.17, 0.35, 4), 0xc4ccd8, 0, 1.5, 0, w); bit(BOX(0.12, 0.1, 0.5), 0xe0a830, 0, 0.12, 0, w); const d = this.shield = pivot(0, -0.85, 0.05, this.arms[0]); d.rotation.x = 2.75; bit(CYL(0.66, 0.66, 0.1, 14), 0x8a5e34, 0, -0.05, 0, d); bit(new THREE.TorusGeometry(0.66, 0.07, 5, 16), 0xe0a830, 0, -0.05, 0, d, Math.PI / 2); bit(SPH(0.17, 8, 5), 0xe0a830, 0, -0.1, 0, d); fuse(d); }
    for (const a of this.arms) fuse(a);
    bit(CYL(0.3, 0.24, 0.22, 8), gun ? 0xb02a2a : 0x2c4a90, 0, 0.92, 0, g); bit(CYL(0.07, 0.07, 0.75, 6), bone, 0, 1.3, -0.04, g); for (let i = 0; i < 3; i++) bit(new THREE.TorusGeometry(0.29 - i * 0.04, 0.05, 5, 10), bone, 0, 1.52 - i * 0.17, 0.02, g, Math.PI / 2); bit(soft(BOX(0.84, 0.13, 0.17)), bone, 0, 1.66, 0, g); fuse(g);
  }
  center() { return new V3(this.pos.x, this.pos.y + 1.4, this.pos.z); }
  sees(d) { const P = Player; return d < 17 && Math.abs(P.pos.y - this.pos.y) < 4 && rayBlocked(this.center().add(new V3(0, 0.7, 0)), new V3(P.pos.x, P.pos.y + 1.1, P.pos.z)) >= 1; }
  think(dt) {
    const P = Player, d = this.distToPlayer(); let go = 0, right = -0.35, left = this.guard ? -1.25 : -0.3, chat = 0; this.wait -= dt; this.invuln -= dt; this.look = (this.look || 0) - dt; if (this.look <= 0) { this.look = 0.2; this.seen = this.sees(d); }
    const s = this.state;
    if (s === 'patrol') { if (this.t > 2.6) { this.t = 0; this.yaw += rand(-1.6, 1.6); if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 3) this.yaw = Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z); } if (this.walk(1.3, dt)) go = 0.5; else this.yaw += 2; if (this.seen) { this.set('chase'); Sound.gargle(); chat = 1; } }
    else if (s === 'chase') {
      this.face(P.pos.x, P.pos.z, dt, this.gun ? 7 : 3.4); if (!this.seen && this.t > 2.5) this.set('patrol'); if (this.seen) this.t = 0;
      if (this.gun) { const v = d > 11 ? 2.6 : d < 6 ? -2.4 : 0; if (v) { this.walk(v, dt); go = 0.8; } right = -1.9; if (this.wait <= 0 && this.seen) { this.set('telegraph'); Sound.aim(); } }
      else { if (d > 2.1) { this.walk(4, dt); go = 1; } if (d < 2.9 && this.wait <= 0 && Math.abs(P.pos.y - this.pos.y) < 2) { this.set('telegraph'); Sound.aim(); } }
    } else if (s === 'telegraph') { right = -2.9; chat = 1; this.face(P.pos.x, P.pos.z, dt, this.gun ? 9 : 2.2); if (this.t > (this.gun ? 0.75 : 0.5)) { this.set('attack'); this.did = false; Sound.whip(); if (this.gun) this.shoot(); } }
    else if (s === 'attack') { right = this.gun ? -0.9 : -0.2; left = 0.4; if (!this.gun && !this.did && this.t < 0.22 && d < 2.7) { const f = (P.pos.x - this.pos.x) * Math.sin(this.yaw) + (P.pos.z - this.pos.z) * Math.cos(this.yaw); if (f > 0.3 * d && Math.abs(P.pos.y - this.pos.y) < 1.9 && hurtPlayer(1, this.pos.x, this.pos.z)) this.did = true; } if (this.t > (this.gun ? 0.4 : 0.35)) this.set('tired'); }
    else if (s === 'tired') { right = -0.1; left = 0.5; if (this.t > (this.gun ? 0.6 : 1.15)) { this.wait = this.gun ? 1.3 : 0.5; this.set('chase'); } }
    else { left = 0.8; right = 0.6; if (this.t > 0.7) { this.wait = 0.3; this.set('chase'); } }                                          // rattled
    this.anim += dt * go * 11; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.anim + i * Math.PI) * go * 0.7; }); const k = Math.min(1, (s === 'attack' ? 26 : 10) * dt); this.arms[1].rotation.x += (right - this.arms[1].rotation.x) * k; this.arms[0].rotation.x += (left - this.arms[0].rotation.x) * k; this.jaw.rotation.x = chat ? Math.abs(Math.sin(Game.time * 22)) * 0.5 : 0.05; this.body.rotation.z = s === 'rattled' ? Math.sin(this.t * 34) * 0.12 : Math.sin(this.anim) * 0.04 * go; if (this.coal) this.coal.visible = s !== 'attack' && s !== 'tired';
    this.model.visible = this.model.visible && !(this.invuln > 0 && Math.floor(Game.time * 18) % 2);
  }
  shoot() { const P = Player, f = this.center().add(new V3(Math.sin(this.yaw) * 0.8, 0.9, Math.cos(this.yaw) * 0.8)); throwBall(this, f, new V3(P.pos.x + P.vel.x * 0.4, P.pos.y + 0.9, P.pos.z + P.vel.z * 0.4), 11, 0xffa030, 9); const m = World.balls[World.balls.length - 1].m; m.material.dispose(); m.material = new THREE.MeshBasicMaterial({ color: 0xfff0a0 }); shine(0, 0, 0, 2.6, 0xff7a18, 0.95, m); }
  hit(how) {
    if (this.dead || this.invuln > 0) return; const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, front = (dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / (Math.hypot(dx, dz) || 1) > 0.15;
    if (this.guard && front && (how === 'whip' || how === 'dive') && ['patrol', 'chase', 'telegraph'].includes(this.state)) { this.invuln = 0.35; Sound.plink(); Sound.land(); puff(this.pos.x + Math.sin(this.yaw) * 0.8, this.pos.y + 1.4, this.pos.z + Math.cos(this.yaw) * 0.8, 0xffe060, 6, 4); if (how === 'dive') P.set('hurt'); const l = Math.hypot(dx, dz) || 1; P.vel.x = dx / l * 7; P.vel.z = dz / l * 7; if (!World.told) { World.told = true; HUD.toast('BLOCKED! Hit him right after he swings, or get behind him.', 3); } return; }
    this.hp--; this.invuln = 0.6; Sound.stomp(); Sound.plink(); puff(this.pos.x, this.pos.y + 1.4, this.pos.z, 0xf4f0dc, 9, 5); if (this.hp <= 0) return this.kill(); if (this.shield) { this.guard = false; this.shield.visible = false; puff(this.pos.x, this.pos.y + 1.2, this.pos.z, 0x8a5e34, 8, 6); } this.set('rattled');
  }
  kill() { if (this.dead) return; super.kill(); Sound.crash(); puff(this.pos.x, this.pos.y + 1.2, this.pos.z, 0xf4f0dc, 18, 7); }
  bump() { if (this.state !== 'rattled' && this.state !== 'tired') hurtPlayer(1, this.pos.x, this.pos.z); pushAway(Player.pos, this.pos, this.r + CFG.radius); }
}

/* ---------- the room with no door ----------
   Looks empty. Then the crew that was buried here gets up, twice. The lid is theirs until they are all beaten. */
function stepCrypt(dt) {
  const W = World, P = Player, x = cellX(7), z = cellX(12), y = CV.H, C = W.crypt || (W.crypt = { n: 0, t: 0.9, crew: [] }), inside = Math.abs(P.pos.x - x) < 4 && P.pos.z > z - 4 && P.pos.z < z + 12 && P.pos.y > y - 0.5 && P.pos.y < y + 8;
  for (const e of C.crew) if (e.rise > 0) { e.rise -= dt; e.model.position.y = e.pos.y - Math.max(0, e.rise) * 2.6; if (Math.random() < 0.5) dust(e.pos.x, y + 0.2, e.pos.z, 1, 3); if (e.rise <= 0) { e.think = e.brain; e.contact = e.touch; } }
  if (C.n > 2 || !C.crew.every(e => e.dead)) return; if (C.n < 2 && !inside) return; C.t -= dt; if (C.t > 0) return;
  C.n++; C.t = 1; if (C.n > 2) { Sound.appear(); W.enemyStar(38, x, y + 1.6, z + 8, 'Rest in pieces!'); return; }
  Sound.rumble(); Sound.gargle(); Cam.shake = 0.4; if (C.n === 1) HUD.toast('Somebody was buried in here...', 2);
  const far = P.pos.z > z + 4 ? -2.6 : 10.4;      // they come up at whichever end he is not
  C.crew = (C.n === 1 ? [[-2.8, 0, 's'], [2.8, 0, 's'], [0, 0.6, 'r'], [1, -0.6, 'r'], [-1, -0.6, 'r']] : [[-2.8, 0, 'g'], [2.8, 0, 'g'], [-1.6, far > 0 ? -3 : 1.2, 's'], [2.9, far > 0 ? -3 : 1.2, 's']]).map(([a, b, kind]) => { const e = kind === 'r' ? new CaveRat(x + a, z + far + b, y) : new Bones(x + a, y, z + far + b, kind === 'g'); e.rise = 0.9; e.brain = e.think; e.touch = e.contact; e.think = e.contact = () => {}; e.yaw = far > 0 ? Math.PI : 0; W.enemies.push(e); return e; });
}

/* ---------- moles ----------
   One waits inside the rock, comes out through it, then hunts from below. Hit him while his head is up. */
class Mole extends Enemy {
  constructor(x, y, z, w) {
    super(x, y, z); this.w = w; this.r = 0.9; this.h = 1.6; this.up = 0; this.set('hide'); this.pos.x += w[0] * 5.2; this.pos.z += w[1] * 5.2; this.yaw = Math.atan2(-w[0], -w[1]); const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0, 0, root); World.group.add(root);
    part(SPH(0.95, 10, 8), TX.cvFur, 0, 0.85, 0, b).scale.set(1, 0.95, 1.15); part(CONE(0.42, 0.85, 8), TX.cvSkin, 0, 0.8, 1.2, b).rotation.x = Math.PI / 2; bake(b); const q = pivot(0, 0.85, 0, b); lit(SPH(0.2, 7, 5), 0xff8fa8, 0, -0.05, 1.65, q); bit(new THREE.SphereGeometry(0.68, 12, 6, 0, 6.3, 0, 1.6), 0xffb81c, 0, 0.52, -0.1, q); bit(CYL(0.84, 0.84, 0.09, 14), 0xffb81c, 0, 0.55, -0.02, q); lit(SPH(0.15, 7, 5), 0xfffbe0, 0, 0.86, 0.6, q); for (const s of [-1, 1]) { lit(SPH(0.13, 6, 4), 0xffffff, s * 0.34, 0.24, 1.02, q); lit(SPH(0.06, 5, 3), 0x141014, s * 0.34, 0.24, 1.13, q); } melt(q);
    this.paws = [-1, 1].map(s => { const p = pivot(s * 0.95, 0.5, 0.5, b); bit(BOX(0.65, 0.3, 0.7), 0x6a5648, 0, 0, 0.2, p); for (const c of [-0.2, 0, 0.2]) bit(CONE(0.09, 0.45, 4), 0xffffff, c, 0, 0.7, p, Math.PI / 2); return fuse(p); });
    this.hill = nest(0, 0, 0); for (let i = 0; i < 6; i++) bit(new THREE.DodecahedronGeometry(0.35 + (i % 3) * 0.12, 0), i % 2 ? 0x4a5676 : 0xa4aec4, Math.cos(i * 1.05) * 0.7, 0.08, Math.sin(i * 1.05) * 0.7, this.hill); melt(this.hill); this.hill.visible = false;
  }
  think(dt) {
    const P = Player, d = this.distToPlayer(), level = Math.abs(P.pos.y - this.pos.y) < 3, s = this.state; let up = 0;
    if (s === 'hide') { if (d < 9 && level) { this.set('burst'); Sound.crash(); Sound.rumble(); Cam.shake = 0.3; for (const y of [0.6, 1.4]) puff(this.home.x + this.w[0] * 3.8, this.pos.y + y, this.home.z + this.w[1] * 3.8, 0x5a6684, 12, 7); this.face(P.pos.x, P.pos.z, 1, 9); } }
    else if (s === 'burst') { up = 1; const v = 11 * Math.max(0, 1 - this.t / 0.65); this.pos.x -= this.w[0] * v * dt; this.pos.z -= this.w[1] * v * dt; if (this.t > 0.65) { this.pos.x = clamp(this.pos.x, this.home.x - 3, this.home.x + 3); this.pos.z = clamp(this.pos.z, this.home.z - 3, this.home.z + 3); this.set('dizzy'); } }
    else if (s === 'dizzy') { up = 1; if (this.t > 1.5) { this.set('under'); Sound.squish(); } }
    else if (s === 'under') { if (d < 20 && level) this.face(P.pos.x, P.pos.z, dt, 5); else this.face(this.home.x, this.home.z, dt, 5); const y = this.pos.y; if (this.t > 0.4 && !this.walk(6.2, dt)) this.yaw += 1.4; this.pos.y = y; if (Math.random() < 0.25) dust(this.pos.x, this.pos.y + 0.2, this.pos.z, 1, 3); if (d < 1.7 && level && this.t > 0.9) { this.set('pop'); Sound.aim(); } }
    else if (s === 'pop') { if (this.t > 0.42) { up = 1; if (!this.out) { this.out = true; Sound.crash(); dust(this.pos.x, this.pos.y + 0.4, this.pos.z, 12, 6); if (d < 1.7 && P.pos.y - this.pos.y < 1.2) hurtPlayer(1, this.pos.x, this.pos.z); } } if (this.t > 1.1) { this.out = false; this.set('dizzy'); } }
    this.up += (up - this.up) * Math.min(1, 14 * dt); this.body.position.y = (this.up - 1) * 2.1; this.body.visible = this.up > 0.05; this.body.rotation.x = s === 'burst' ? 0.3 : 0; this.paws.forEach((p, i) => { p.rotation.x = Math.sin(Game.time * 9 + i * Math.PI) * 0.5; });
    this.hill.visible = s === 'under' || s === 'pop'; this.hill.position.set(this.pos.x, this.pos.y + (s === 'pop' ? Math.sin(this.t * 60) * 0.08 : 0), this.pos.z); this.hill.rotation.y += dt * 5;
  }
  contact() { if (this.up > 0.5) super.contact(); }
  hit(how) { if (this.up > 0.5 || how === 'pound') this.kill(); }
  kill() { this.hill.visible = false; super.kill(); Sound.squish(); }
  bump() { if (this.state === 'burst') hurtPlayer(1, this.pos.x, this.pos.z); pushAway(Player.pos, this.pos, this.r + CFG.radius); }
  shadow() { super.shadow(); if (this.up < 0.5) this.blob.visible = false; }
}

/* ---------- GRUNK ----------
   He jumps at Reggie and brings the club down. The floor will not take it, and one more good knock drops a slab into the dark.
   Get a pillar in the way: the club sticks in it, and that is the moment. Three times. */
const tileAt = (x, z) => World.tiles.find(t => Math.abs(t.x - x) <= 2 && Math.abs(t.z - z) <= 2);
function denFloor() {
  const W = World, D = CV.den, L = W.tiles = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) * 4 < 20.5) { const x = D.x + i * 4, z = D.z + j * 4; L.push({ i, j, x, z, st: 'ok', t: 0, y: 0, core: !i && !j, solid: cvSolid(x - 2, x + 2, D.y - 1.4, D.y, z - 2, z + 2) }); }
  const m = W.tileMesh = new THREE.InstancedMesh(boxGeo(3.92, 1.4, 3.92, 4), vmat(TX.cvCrack), L.length); m.frustumCulled = false; W.group.add(m); L.forEach((t, n) => { t.n = n; m.setColorAt(n, new THREE.Color(1, 1, 1)); });
  W.posts = [[2, -2], [-2, -2], [-3, 1], [3, 1], [0, 3]].map(([i, j]) => { const x = D.x + i * 4, z = D.z + j * 4, g = nest(x, D.y, z), T = pivot(0, 0, 0, g), c = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 15.6, 10), new THREE.MeshLambertMaterial({ map: TX.cvCrack.clone() })); c.material.map.repeat.set(3, 4); c.material.map.needsUpdate = true; c.position.y = 7.8; T.add(c); bit(BOX(3.5, 0.8, 3.5), 0x6c7894, 0, 0.4, 0, T); melt(T); T.traverse(o => { if (o.geometry && o.geometry.type === 'CylinderGeometry') o.userData.live = true; }); const p = { x, z, g, live: true, tile: tileAt(x, z), solid: cvSolid(x - 1.35, x + 1.35, D.y, -7, z - 1.35, z + 1.35, { noCam: true }) }; p.tile.post = p; return p; });
}
const crackTile = (t, hard) => { if (t.core || t.st === 'drop' || t.st === 'gone' || (t.post && t.post.live)) return; if (t.st === 'ok' && !hard) { t.st = 'worn'; Sound.plink(); puff(t.x, CV.den.y + 0.2, t.z, 0xa4aec4, 6, 4); } else { t.st = 'drop'; t.t = 0.55; } };
function dropPost(p) { if (!p.live) return; p.live = false; p.g.visible = false; wallOff(p.solid); Sound.crash(); Sound.rumble(); for (const y of [1, 4, 7]) puff(p.x, CV.den.y + y, p.z, 0xa4aec4, 12, 8); }
function stepDen(dt) {
  const W = World, D = CV.den, M = new THREE.Matrix4(), c = new THREE.Color();
  for (const t of W.tiles) {
    t.t -= dt; let y = 0, sx = 0;
    if (t.st === 'drop') { sx = Math.sin(t.t * 70) * 0.07; if (t.t <= 0) { t.st = 'gone'; t.t = 15; wallOff(t.solid); Sound.crash(); puff(t.x, D.y, t.z, 0xa4aec4, 10, 6); } }
    else if (t.st === 'gone') { const q = 15 - t.t; y = -16 * q * q; if (y < -30) y = -60; if (t.t < 0.9) y = -t.t * 14; if (t.t <= 0) { const P = Player; if (Math.abs(P.pos.x - t.x) < 2.6 && Math.abs(P.pos.z - t.z) < 2.6 && P.pos.y < D.y) t.t = 0.2; else { t.st = 'ok'; W.solids.push(t.solid); y = 0; } } }
    M.makeTranslation(t.x + sx, D.y - 0.7 + y, t.z); W.tileMesh.setMatrixAt(t.n, M); const v = t.st === 'worn' ? 0.42 : t.st === 'drop' ? 0.3 : 1; c.setRGB(v, v, v * 1.05); W.tileMesh.setColorAt(t.n, c);
  }
  W.tileMesh.instanceMatrix.needsUpdate = W.tileMesh.instanceColor.needsUpdate = true; W.tileMesh.visible = Player.pos.y < 6;
}
class Grunk extends Enemy {
  constructor() {
    const D = CV.den; super(D.x, D.y, D.z - 12); this.r = 1.9; this.h = 5; this.hp = 3; this.invuln = 0; this.n = 0; this.miss = 0; this.ring = 0; this.awake = false; this.tile = tileAt(this.pos.x, this.pos.z);
    const root = this.model = new THREE.Group(), b = this.body = pivot(0, 1.6, 0, root), F = TX.cvFur, K = TX.cvSkin; World.group.add(root);
    part(SPH(1.75, 12, 9), F, 0, 1, 0, b).scale.set(1.12, 1.05, 0.95); part(SPH(1, 10, 7), K, 0, 0.7, 0.85, b).scale.set(1, 1.05, 0.7); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; part(CONE(0.45, 1.2, 4), F, Math.sin(a) * 1.5, -0.1, Math.cos(a) * 1.25, b).rotation.x = Math.PI; }
    part(SPH(1.2, 10, 7), F, 0, 2, -0.75, b).scale.set(1.35, 0.9, 1); for (let i = 0; i < 9; i++) part(CONE(0.3, 0.9, 4), F, i * 0.32 - 1.3, 2.6 + (i % 3) * 0.13, -0.8 - (i % 2) * 0.4, b).rotation.set(-0.5, 0, (i - 4) * -0.1); bake(b);
    const moss = pivot(0, 0, 0, b); for (const [x, y, z, r] of [[-0.7, 2.9, -1, 0.5], [0.8, 2.75, -1.1, 0.6], [0, 2.5, -1.7, 0.6]]) bit(SPH(r, 8, 5).scale(1, 0.4, 1), 0x4f7a38, x, y, z, moss); for (const [x, y, z, k] of [[-0.9, 3, -0.9, 0.5], [-0.45, 3.15, -1.1, 0.7], [0.95, 2.95, -1, 0.6]]) { lit(new THREE.SphereGeometry(k * 0.6, 9, 5, 0, 6.3, 0, 1.6), 0x48d8ff, x, y + k * 0.7, z, moss); bit(CYL(0.07, 0.1, k, 6), 0xc8d8e8, x, y + k * 0.2, z, moss); } fuse(moss);
    const h = this.head = pivot(0, 1.95, 1.25, b); part(SPH(0.98, 11, 8), F, 0, 0, 0, h).scale.set(1.1, 0.95, 1); part(BOX(1.45, 0.72, 0.7), K, 0, -0.42, 0.62, h); part(BOX(1.5, 0.2, 0.5), F, 0, 0.28, 0.82, h); part(SPH(0.24, 7, 5), TX.furDark, 0, -0.12, 1.02, h); for (const x of [-0.35, 0, 0.35]) part(CONE(0.28, 0.8, 4), F, x, 0.95, 0, h).rotation.z = -x;
    for (const s of [-1, 1]) { part(BOX(0.62, 0.2, 0.25), F, s * 0.4, 0.3, 1.02, h).rotation.z = s * 0.38; part(CYL(0.16, 0.27, 0.7, 7), K, s * 0.92, 0.68, 0, h).rotation.z = -s * 0.75; part(CONE(0.12, 0.34, 5), TX.white, s * 0.5, -0.3, 1, h); } bake(h); const eyes = pivot(0, 0, 0, h); for (const s of [-1, 1]) { lit(SPH(0.21, 8, 6), 0xffe23a, s * 0.4, 0.1, 1, eyes); lit(SPH(0.065, 6, 4), 0x201000, s * 0.37, 0.09, 1.15, eyes); } fuse(eyes);
    this.arms = [-1, 1].map(s => { const a = pivot(s * 1.7, 1.75, 0.1, b); part(SPH(0.75, 8, 6), F, 0, 0, 0, a); part(CYL(0.55, 0.5, 1.9, 8), F, 0, -0.85, 0, a); part(SPH(0.68, 8, 6), F, 0, -1.8, 0, a); part(BOX(0.8, 0.6, 0.75), K, 0, -2.25, 0.1, a); bake(a); return a; }); this.legs = [-1, 1].map(s => { const l = pivot(s * 0.8, 0, 0, b); part(CYL(0.55, 0.6, 1.2, 8), F, 0, -0.75, 0, l); part(BOX(1.05, 0.45, 1.5), K, 0, -1.4, 0.25, l); bake(l); return l; });
    const club = this.club = pivot(0, -2.25, 0.15, this.arms[1]); part(CYL(0.2, 0.17, 1.5, 8), TX.bark, 0, 0.2, 0, club); part(CYL(0.72, 0.24, 2.7, 9), TX.bark, 0, 2.1, 0, club); part(SPH(0.72, 9, 6), TX.bark, 0, 3.4, 0, club).scale.y = 0.6; for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1.6 + (i % 8) * 0.26, r = 0.36 + (y - 0.8) * 0.14, c = part(CONE(0.13, 0.62, 5), TX.tin, Math.sin(a) * (r + 0.15), y, Math.cos(a) * (r + 0.15), club); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3(Math.sin(a), 0.15, Math.cos(a)).normalize()); } bake(club); club.rotation.x = 2.7;
    this.birds = pivot(0, 6, 0.3, root); for (let i = 0; i < 4; i++) lit(new THREE.OctahedronGeometry(0.26), 0xffe040, Math.cos(i * 1.57) * 1.3, 0, Math.sin(i * 1.57) * 1.3, this.birds); melt(this.birds); this.birds.visible = false;
    this.wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 5, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.85 })); this.wave.visible = false; World.group.add(this.wave); root.scale.setScalar(1.05);
  }
  center() { return new V3(this.pos.x, this.pos.y + 2.6, this.pos.z); }
  here() { const P = Player, D = CV.den; return P.pos.y < -9 && P.pos.y > D.y - 8 && Math.hypot(P.pos.x - D.x, P.pos.z - D.z) < D.r; }
  think(dt) {
    const P = Player, D = CV.den, s = this.state, on = this.here(); this.invuln -= dt; let raise = -0.55, off = -0.4, lean = 0.12, club = 2.4, quick = 9, sw = 0;
    if (on && !this.awake && P.pos.y < D.y + 1.5) { this.awake = true; this.set('intro'); Sound.roar(); Cam.shake = 0.5; HUD.toast('GRUNK!', 2.5); }
    if (s === 'patrol') this.face(D.x, D.z, dt, 2);
    else if (s === 'intro') { raise = -2.7; off = -2.6; club = 2.9; this.face(P.pos.x, P.pos.z, dt, 5); if (this.t > 1.4) this.next(); }
    else if (s === 'leap') { const k = Math.min(1, this.t / 0.8); this.pos.x = lerp(this.fx, this.tx, k); this.pos.z = lerp(this.fz, this.tz, k); this.pos.y = D.y + Math.sin(k * Math.PI) * 4.6; raise = -2.3; off = -2; sw = 0.8; this.face(P.pos.x, P.pos.z, dt, 5); if (k >= 1) { this.pos.y = D.y; Sound.pound(); Cam.shake = 0.35; dust(this.pos.x, D.y + 0.3, this.pos.z, 14, 6); if (this.distToPlayer() < 2.5 && P.pos.y < D.y + 1) hurtPlayer(1, this.pos.x, this.pos.z); this.set('telegraph'); Sound.aim(); } }
    else if (s === 'telegraph') { raise = -2.95; off = -2.3; club = 2.9; lean = -0.3; const T = [0, 0.8, 0.95, 1.1][this.hp]; if (this.t < T - 0.24) this.face(P.pos.x, P.pos.z, dt, 6); if (this.t > T) { this.set('attack'); Sound.whip(); Sound.roar(); this.did = false; } }
    else if (s === 'attack') { raise = -1.15; off = -1; club = 2.85; lean = 0.62; quick = 24; if (this.t > 0.13 && !this.did) this.slam(); if (this.t > 0.5) this.set('cooldown'); }
    else if (s === 'stunned') { raise = -1.7 + Math.sin(this.t * 13) * 0.07; off = -1.6 + Math.sin(this.t * 13) * 0.1; club = 2.95; lean = 0.2 + Math.sin(this.t * 13) * 0.06; if (this.t > 4.8) { if (this.post) dropPost(this.post); this.post = null; Sound.roar(); this.set('cooldown'); } }
    else if (s === 'reeling') { raise = -0.3; off = -1.2; lean = -0.35 + Math.sin(this.t * 14) * 0.12; if (this.t > 1.6) this.next(); }
    else { raise = -0.9; lean = 0.35; if (this.t > (this.hp === 1 ? 0.45 : 0.85)) this.next(); }
    if (this.ring > 0) { this.ring += 12 * dt; const d = Math.hypot(P.pos.x - this.wx, P.pos.z - this.wz); if (!this.rung && Math.abs(d - this.ring) < 0.8 && P.pos.y < D.y + 0.6 && P.pos.y > D.y - 1) { this.rung = true; hurtPlayer(1, this.wx, this.wz); } if (this.ring > 17) this.ring = 0; } this.wave.visible = this.ring > 0; if (this.ring > 0) { this.wave.position.set(this.wx, D.y + 0.3, this.wz); this.wave.scale.set(this.ring, 6, this.ring); }
    const k = Math.min(1, quick * dt), A = this.arms; A[1].rotation.x += (raise - A[1].rotation.x) * k; A[0].rotation.x += (off - A[0].rotation.x) * k; A[0].rotation.z = -0.3; A[1].rotation.z = s === 'patrol' ? 0.3 : -0.12; this.club.rotation.x += (club - this.club.rotation.x) * k; this.body.rotation.x += (lean - this.body.rotation.x) * k; this.anim += dt * 9; this.legs.forEach((l, i) => { l.rotation.x = Math.sin(this.anim + i * Math.PI) * sw * 0.5 - this.body.rotation.x * 0.8; }); this.body.position.y = 1.6 + Math.sin(Game.time * 2) * 0.05;
    this.birds.visible = s === 'stunned'; this.birds.rotation.y += dt * 6; this.model.visible = !(this.invuln > 0 && Math.floor(Game.time * 16) % 2);
  }
  slam() {
    this.did = true; const P = Player, D = CV.den, s = Math.sin(this.yaw), c = Math.cos(this.yaw), x = this.pos.x + s * 4.2, z = this.pos.z + c * 4.2; Cam.shake = 0.6;
    const p = World.posts.filter(p => p.live).find(p => { const dx = p.x - this.pos.x, dz = p.z - this.pos.z, f = dx * s + dz * c, o = Math.abs(dx * c - dz * s); return f > 0.5 && f < 7.4 && o < 2.9; });
    if (Math.hypot(P.pos.x - x, P.pos.z - z) < (p ? 1.7 : 2.4) && P.pos.y < D.y + 2.4 && P.pos.y > D.y - 1) hurtPlayer(1, this.pos.x, this.pos.z);
    if (p) { this.post = p; this.set('stunned'); Sound.crash(); Sound.land(); puff(p.x - s * 1.4, D.y + 3, p.z - c * 1.4, 0xa4aec4, 14, 6); HUD.toast(this.hp === 3 ? 'His club is STUCK! Run round and whip him!' : 'STUCK! Get him!', 2.2); return; }
    if (++this.miss % 3 === 2 && this.hp === 3) HUD.toast('Stand BEHIND a pillar. Let him hit that instead!', 2.6);
    Sound.pound(); Sound.crash(); puff(x, D.y + 0.3, z, 0xa4aec4, 16, 8); for (const t of World.tiles) { const d = Math.hypot(t.x - x, t.z - z); if (t !== this.tile && d < 3.4) crackTile(t, d < 1.9 && this.hp < 2); }
    if (this.hp < 2) { this.ring = 1; this.rung = false; this.wx = x; this.wz = z; }
  }
  next() {
    const P = Player, W = World; if (!this.here()) { this.awake = Game.state !== 'play'; if (!this.awake) return this.set('patrol'); } this.n++; if (!W.posts.some(p => p.live)) { for (const p of W.posts) { p.live = true; p.g.visible = true; W.solids.push(p.solid); if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 2.4) { p.live = false; p.g.visible = false; wallOff(p.solid); } else { if (p.tile.st !== 'ok') { if (p.tile.st === 'gone') W.solids.push(p.tile.solid); p.tile.st = 'ok'; } dust(p.x, CV.den.y + 1, p.z, 12, 6); } } Sound.rumble(); Cam.shake = 0.6; HUD.toast('More rock comes down!', 1.6); }
    if (this.distToPlayer() < 5.6 && this.distToPlayer() > 2.6 && this.n % 3 && !W.posts.some(p => p.live && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 4.6)) return this.set('telegraph');
    // hiding by a pillar works: he comes down on the far side of it
    const hide = W.posts.filter(p => p.live && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 4.6).sort((a, b) => Math.hypot(a.x - P.pos.x, a.z - P.pos.z) - Math.hypot(b.x - P.pos.x, b.z - P.pos.z))[0], behind = t => { if (!hide) return 0; const ax = t.x - P.pos.x, az = t.z - P.pos.z, l = Math.hypot(ax, az) || 1, hx = hide.x - P.pos.x, hz = hide.z - P.pos.z, f = (hx * ax + hz * az) / l, o = Math.abs(hx * az - hz * ax) / l; return f > 0 && f < l - 1.5 && l < 8.5 ? Math.max(0, 1 - o / 2.6) * 7 : 0; };
    let best = this.tile, bd = 1e9; for (const t of W.tiles) { if (t.st === 'drop' || t.st === 'gone' || (t.post && t.post.live) || Math.hypot(t.i, t.j) > 3.7) continue; const d = Math.hypot(t.x - P.pos.x, t.z - P.pos.z), v = Math.abs(d - 4.4) + (d < 3 ? 6 : 0) + Math.hypot(t.x - this.pos.x, t.z - this.pos.z) * 0.06 + (t === this.tile ? 1 : 0) - behind(t); if (v < bd) { bd = v; best = t; } }
    this.tile = best; this.fx = this.pos.x; this.fz = this.pos.z; this.tx = best.x; this.tz = best.z; this.set('leap'); Sound.longJump();
  }
  contact() {
    const P = Player, d = this.distToPlayer(), dy = P.pos.y - this.pos.y; if (!this.awake || this.state === 'leap') return;
    if (P.whipT > 0.08 && d < 3.7 && Math.abs(dy) < 3) return this.hit('whip');
    if (d > this.r + CFG.radius || dy > this.h + 0.1 || dy < -CFG.height) return;
    if (this.state === 'stunned' && this.invuln <= 0 && (['dive', 'slide', 'rollout', 'pound'].includes(P.state) || (P.vel.y < -1 && dy > this.h * 0.4))) { this.hit('stomp'); this.shove(6, 11); return; }
    if (P.state === 'pound' || (P.vel.y < -1 && dy > this.h * 0.65)) { this.shove(5, 12); Sound.stomp(); return; }
    pushAway(P.pos, this.pos, this.r + CFG.radius);
  }
  shove(v, up) { const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, k = Math.hypot(dx, dz) || 1; P.vel.set(dx / k * v, up, dz / k * v); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; }
  hit(how) {
    if (this.invuln > 0 || this.dead) return; if (this.state !== 'stunned') { if (this.state !== 'reeling' && this.awake) HUD.toast('Too tough! Put a pillar between you and that club.', 1.8); this.invuln = 0.4; Sound.land(); if (Player.whipT > 0) { this.shove(5, 5); Player.whipT = 0; } return; }
    this.hp--; this.invuln = 1.6; Sound.crash(); puff(this.pos.x, this.pos.y + 3, this.pos.z, 0xffe060, 18, 7); if (this.post) { dropPost(this.post); this.post = null; }
    if (this.hp > 0) { this.set('reeling'); Sound.roar(); HUD.toast('GRUNK: ' + this.hp + ' HIT' + (this.hp > 1 ? 'S' : '') + ' LEFT'); return; }
    this.kill();
  }
  kill() { // the floor has had enough of him
    if (this.dead) return; const W = World, D = CV.den; this.dead = true; this.awake = false; this.dieT = 3.2; this.sinkV = 3; this.wave.visible = this.birds.visible = false; this.model.visible = true; for (const t of W.tiles) { if (t.st === 'gone') W.solids.push(t.solid); t.st = 'ok'; }
    const P = Player, far = t => Math.hypot(t.x - P.pos.x, t.z - P.pos.z), t = this.hole = W.tiles.filter(t => !t.core && !(t.post && t.post.live) && Math.hypot(t.i, t.j) < 3.8 && far(t) > 6.5).sort((a, b) => Math.hypot(a.x - this.pos.x, a.z - this.pos.z) - Math.hypot(b.x - this.pos.x, b.z - this.pos.z))[0]; this.from = this.pos.clone(); this.flyT = 0; Sound.roar(); Cam.shake = 0.7;      // knocked clean off his feet, well away from Reggie
   
    W.enemyStar(40, D.x, D.y + 1.6, D.z, 'Down goes Grunk!');
  }
  update(dt) { if (!this.dead) return super.update(dt); if (this.dieT <= 0) return; if (this.flyT < 0.8) { this.flyT += dt; const k = Math.min(1, this.flyT / 0.8), t = this.hole; this.pos.set(lerp(this.from.x, t.x, k), CV.den.y + Math.sin(k * Math.PI) * 5, lerp(this.from.z, t.z, k)); this.body.rotation.x = -1.2 * k; this.model.position.copy(this.pos); if (k >= 1) { t.st = 'gone'; t.t = 15; wallOff(t.solid); puff(t.x, CV.den.y + 0.3, t.z, 0xa4aec4, 24, 9); Sound.crash(); Sound.rumble(); Sound.tone(420, 50, 1.8, 'sawtooth', 0.14, 0.2); Cam.shake = 0.7; } return; } this.dieT -= dt; this.sinkV += 30 * dt; this.pos.y -= this.sinkV * dt; this.arms.forEach(a => { a.rotation.x = -2.8 + Math.sin(Game.time * 20) * 0.3; }); this.model.position.copy(this.pos); this.model.rotation.y += dt * 2; if (this.dieT <= 0) this.model.visible = false; }
}

/* ---------- the way in: a real cave at the back of the street, where the trees are thickest ---------- */
const caveLocal = (x, z) => { const A = CV.at, dx = x - A.x, dz = z - A.z, c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [dx * c - dz * s, dx * s + dz * c]; };   // across, and out of the mouth
const caveWorld = (a, b) => { const A = CV.at, c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [A.x + a * c + b * s, A.z - a * s + b * c]; };
const inGlade = (x, z) => { const [a, b] = caveLocal(x, z); return Math.abs(a) < 11.5 && b > -30 && b < 31; };                    // no trees here
function caveCut(x, z, h) { // the hill opens up for it
  const [a, b] = caveLocal(x, z), k = smooth((15 - Math.abs(a)) / 4) * smooth((b + 32) / 4) * smooth((11 - b) / 8); return k ? lerp(h, CV.at.y, k) : h;
}
function caveMouth() {
  const A = CV.at, y = A.y, W = World, keep = seed; seed = 99; const R = (a, b) => a + (b - a) * srand(), G = nest(A.x, y, A.z, A.yaw), dark = [], put = (geo, tex, x, h, z) => { geo.rotateY(A.yaw); const [X, Z] = caveWorld(x, z); deco(geo, tex, X, y + h, Z); };
  const rock = (x, h, z, k, tex = TX.hillRock) => { const g = new THREE.DodecahedronGeometry(k, 0); g.rotateX(R(0, 6)); g.rotateY(R(0, 6)); const n = g.attributes.position.count, c = new Float32Array(n * 3), p = g.attributes.normal, v = tex === TX.hillRock ? 1 : 0.9; for (let i = 0; i < n; i++) c.fill(v * (0.72 + 0.34 * p.getY(i)), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); put(g, tex, x, h, z); };
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), s = Math.sin(a); rock(c * 9.4, s * 9.4 - 0.4, R(-0.6, 1.4), R(1.9, 2.7)); rock(c * 13, s * 12 - 0.4, -4, R(3, 4.4)); if (i > 2 && i < 14) rock(c * 12, s * 13 + 0.6, -3, R(1.6, 2.4), TX.lawn); }
  for (const [x, z, k] of [[-10.6, 4, 1.5], [11, 5, 1.2], [-12.6, 6.5, 0.9], [13, 2, 1.8]]) rock(x, 0.2, z, k);
  { const g = new THREE.CylinderGeometry(15, 16.5, 30, 14, 6, true, -Math.PI / 2 - 0.1, Math.PI + 0.2).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = p.getX(i) * 1.3 + p.getZ(i) * 0.9; p.setXYZ(i, p.getX(i) + Math.sin(q) * 0.7, Math.abs(p.getY(i)) * 0.84 + Math.cos(q * 1.7) * 0.6, p.getZ(i)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.forest, side: THREE.DoubleSide })); g.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 5; }); m.position.set(0, -0.5, -18); G.add(m); }   // the back of the hill
  const shade = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }, m = new THREE.MeshBasicMaterial({ map: TX.hillRock, vertexColors: true, side: THREE.DoubleSide, fog: false }), into = z => { const k = clamp((z + 21) / 20, 0, 1), q = k * k * 0.75; return [q * 0.85, q * 0.95, q * 1.1]; };
  { const t = new THREE.Mesh(shade(new THREE.CylinderGeometry(8.6, 8.2, 26, 16, 14, true).rotateX(Math.PI / 2).translate(0, 0, -12), (a, b, z) => into(z)), m); G.add(t); const f = new THREE.Mesh(shade(new THREE.PlaneGeometry(17.4, 26, 2, 14).rotateX(-Math.PI / 2).translate(0, 0.06, -12), (a, b, z) => into(z)), m); G.add(f); const b = new THREE.Mesh(new THREE.CircleGeometry(8.6, 20), new THREE.MeshBasicMaterial({ color: 0x000003, fog: false })); b.position.z = -23; G.add(b); }
  // the bars. They lift for anyone, once the boulder is gone
  const gate = pivot(0, 0, -9, G); for (let i = -6; i <= 6; i++) { const h = Math.sqrt(Math.max(4, 70 - (i * 1.2) ** 2)); bit(CYL(0.16, 0.16, h, 7), 0x5a6272, i * 1.2, h / 2, 0, gate); } for (const h of [1.4, 4.4]) bit(BOX(15.6, 0.32, 0.3), 0x5a6272, 0, h, 0, gate); melt(gate); const lid = starMesh(false); lid.scale.setScalar(1.25); lid.position.set(0, 3, 0.6); gate.add(lid);
  const bars = cvBar(0, -9, 8.4, 0.3, 0, 9); 
  const glow = []; for (const [x, z, k, hex] of [[-5.6, -5, 0.9, 0x48d8ff], [5.8, -3.4, 0.8, 0x8a6cff], [-5.4, -13, 1.2, 0x48d8ff], [5, -12, 1, 0x48d8ff], [-3.6, -18, 1.1, 0x8a6cff], [4, -19, 1.2, 0x48d8ff]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.5 * k, 9, 5, 0, 6.3, 0, 1.6), new THREE.MeshBasicMaterial({ color: hex, fog: false, transparent: true })), t = new THREE.Mesh(CYL(0.1 * k, 0.15 * k, 1.1 * k, 6), new THREE.MeshBasicMaterial({ color: 0x90a8c0, fog: false, transparent: true })), q = shine(x, 1.1 * k, z, 4.4 * k, hex, 0.7, G); q.material.fog = false; c.position.set(x, 1.1 * k, z); t.position.set(x, 0.55 * k, z); G.add(c, t); glow.push([c.material, 1], [t.material, 1], [q.material, 0.7]); }
  { const q = shine(0, 3, -17, 14, 0x3aa8ff, 0, G); q.material.fog = false; glow.push([q.material, 0.55]); }
  W.movers.push({ update: () => { const P = Player.pos, [a, b] = caveLocal(P.x, P.z), d = Math.hypot(a, b), k = smooth((34 - d) / 20), near = Math.abs(a) < 9 && b < 5 && b > -24 && P.y < y + 9; for (const [q, o] of glow) { q.opacity = o * k; q.visible = k > 0.01; } const to = near ? 8.6 : 0, was = gate.position.y; gate.position.y += (to - was) * 0.07; if (near && was < 0.1) { Sound.rumble(); } bars.y0 = y + gate.position.y; bars.y1 = bars.y0 + 9; lid.rotation.y = Game.time * 1.5; } });
  // walls and roof
  cvBar(-11.8, -13, 3.4, 15, 0, 13.4); cvBar(11.8, -13, 3.4, 15, 0, 13.4); cvBar(0, -26, 9, 2, 0, 13.4); cvBar(0, -12.4, 9, 13.4, 8.3, 13.4); const [sx, sz] = caveWorld(14.5, 9); const sy = terrainAt(sx, sz); paint(boxGeo(0.35, 3, 0.35, 0), 0x6a4526, sx - Math.sin(A.yaw) * 0.2, sy + 1.2, sz - Math.cos(A.yaw) * 0.2);
  // a boulder big enough to plug it
  const name = s => sign(sx, sy + 2.8, sz, ['THE UNDERCROFT', s], 5.4, A.yaw), [bx, bz] = caveWorld(0, 3), [ex, ez] = caveWorld(-7, 29), plug = turnSolid({ rot: true, noCam: true, hw: 8.8, l0: -3, l1: 6.5, y0: y - 1, y1: y + 10.5 }, A.x, A.z, A.yaw);
  const lock = gateLock(7, { at: { x: bx, y: y + 5, z: bz }, r: 11, eye: [ex, y + 9, ez], look: [A.x, y + 5, A.z], hex: [0x7c8494, 0x646c7c, 0x949cac, 0xb8c0ca], chunk: 1.5, shutBox: [plug], glow() { name(starsIn(7) + ' / 6 LIDS'); },
    dim() {
      const g = nest(A.x, y, A.z, A.yaw), b = new THREE.IcosahedronGeometry(1, 2), p = b.attributes.position, ray = (a, h) => { const c = Math.cos(h); return [Math.sin(a) * c * 9.5, 4.4 + Math.sin(h) * 6.9, 1 + Math.cos(a) * c * 6.2]; };
      for (let i = 0; i < p.count; i++) { const q = p.getX(i) * 5 + p.getY(i) * 7 + p.getZ(i) * 3, k = 1 + Math.sin(q) * 0.07 + Math.sin(q * 2.3) * 0.04; p.setXYZ(i, p.getX(i) * k * 9, p.getY(i) * k * 6.4, p.getZ(i) * k * 5.6); } b.computeVertexNormals(); { const u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + p.getZ(i)) * 0.12, (p.getY(i) + p.getZ(i) * 0.5) * 0.12); }
      const m = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ map: TX.hillRock })); m.position.set(0, 4.4, 1); m.userData.live = true; g.add(m);
      for (const h of [-0.32, 0.42]) chainPath(Array.from({ length: 15 }, (_, i) => ray(-1.5 + i / 14 * 3, h * (1 - Math.abs(i - 7) / 9))), g); numLock(gateNeed(7), 0, 4.8, 7.7, 2, g); melt(g); name('NEEDS ' + lidWord(gateNeed(7)));
    } });
  const [gx, gz] = caveWorld(0, 2); W.gates.push({ level: 7, enter: 'cave', x: gx, y, z: gz, r: 6, n: [Math.sin(A.yaw), Math.cos(A.yaw)], lock }); seed = keep;
}
function cvBar(a, b, hw, half, y0, y1) { const A = CV.at, [x, z] = caveWorld(a, b), s = turnSolid({ rot: true, noCam: true, hw, l0: -half, l1: half, y0: A.y + y0, y1: A.y + y1 }, x, z, A.yaw); World.solids.push(s); return s; }
