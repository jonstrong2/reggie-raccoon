
/* ====================== LEVEL 2: DOWN THE DRAIN ======================
   Round rooms and pipes. The floor is flat at y 0 with knee-deep soup at 0.9; two pools go deeper.
   World.spaces lists where there is air: circles, boxes and pipe paths. Everything else is wall.
   ===================================================================== */
const SW = { soup: 0.9, pipeR: 8, pipeY: 6.2, hw: 5.5, J: { r: 26, top: 62, sump: 12, tube: 6, deck: 36.6 }, D: { x: 0, z: 98, r: 36, pool: 31, floor: -45, top: 44, deck: 10 } };
Object.assign(TX, {
  sewer: canvasTex(64, 64, g => {
    speckle(g, 64, 64, '#7c8468', ['#6c7458', '#8a9274', '#747a5c', '#5f6a48'], 420, 3);
    g.fillStyle = '#3d4530'; for (let y = 0; y < 64; y += 11) { g.fillRect(0, y, 64, 2); for (let x = (y % 22) ? 10 : 0; x < 64; x += 21) g.fillRect(x, y, 2, 11); }
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(96,130,30,.45)'; g.fillRect(srand() * 64, 0, 2 + srand() * 3, 10 + srand() * 44); }
  }),
  soup: canvasTex(128, 128, g => { // murky, streaky, foamy: not lawn
    g.fillStyle = '#98921c'; g.fillRect(0, 0, 128, 128); g.lineCap = 'round';
    const streak = (cols, n, w, len) => { for (let i = 0; i < n; i++) { const x = srand() * 128, y = srand() * 128, l = len * (0.5 + srand()); g.strokeStyle = cols[(srand() * cols.length) | 0]; g.lineWidth = w * (0.5 + srand()); for (const [ox, oy] of [[0, 0], [128, 0], [-128, 0], [0, 128], [0, -128]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.bezierCurveTo(x + ox + 7, y + oy + l / 3, x + ox - 7, y + oy + l * 0.66, x + ox + 2, y + oy + l); g.stroke(); } } };
    g.filter = 'blur(3px)'; streak(['#857a14', '#a9a72a', '#7a7d18', '#8a6a16', '#b3ab2c'], 70, 10, 60);
    g.filter = 'blur(1px)'; streak(['#6f4a14', '#7a5a16'], 9, 3, 46); streak(['#cdc95a', '#dedb84'], 11, 1.6, 30);
    g.filter = 'none'; for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(240,238,170,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(srand() * 128, srand() * 128, 1 + srand() * 2.4, 0, 7); g.stroke(); }
  }),
  muck: canvasTex(64, 64, g => { speckle(g, 64, 64, '#6e4316', ['#5c360f', '#83531d', '#4c2c0c', '#96662a'], 300, 7); for (let i = 0; i < 14; i++) { g.strokeStyle = '#c08a3c'; g.lineWidth = 1.5; g.beginPath(); g.arc(srand() * 64, srand() * 64, 2 + srand() * 4, 0, 7); g.stroke(); } }),
  bathtile: canvasTex(32, 32, g => { speckle(g, 32, 32, '#c9d3bd', ['#b8c4aa', '#d6dec8', '#b7b98a'], 90, 2); g.fillStyle = '#7d8768'; for (let i = 0; i < 32; i += 8) { g.fillRect(0, i, 32, 1); g.fillRect(i, 0, 1, 32); } g.fillStyle = 'rgba(120,130,30,.4)'; g.fillRect(9, 0, 3, 22); g.fillRect(24, 6, 2, 26); }),
  belt: canvasTex(32, 32, g => { g.fillStyle = '#33343a'; g.fillRect(0, 0, 32, 32); g.strokeStyle = '#e8b818'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 24); g.lineTo(16, 10); g.lineTo(28, 24); g.stroke(); }),
  poop: canvasTex(16, 16, g => speckle(g, 16, 16, '#7a4a1c', ['#6a3e14', '#8a5826', '#5e3610'], 40, 2)),
  squid: canvasTex(32, 32, g => { speckle(g, 32, 32, '#c8507e', ['#b8426e', '#d8668e'], 70, 3); for (let i = 0; i < 9; i++) { g.fillStyle = '#8f2f58'; g.beginPath(); g.arc(srand() * 32, srand() * 32, 1.5 + srand() * 1.5, 0, 7); g.fill(); } }),
  porcelain: canvasTex(16, 16, g => speckle(g, 16, 16, '#f2f2ea', ['#e2e4d8', '#d8dcb8'], 24, 2))
});

/* ---------- where there is room to be ---------- */
function nearPath(pts, x, z) {
  let best = { d: 1e9 };
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best.d) { const l = Math.sqrt(l2); best = { d, x: px, z: pz, dx: dx / l, dz: dz / l }; }
  }
  return best;
}
function roomInside(s, x, z) { // distance to the wall, positive inside
  if (s.c) return s.c[2] - Math.hypot(x - s.c[0], z - s.c[1]);
  if (s.b) return Math.min(x - s.b[0], s.b[1] - x, z - s.b[2], s.b[3] - z);
  return s.hw - nearPath(s.p, x, z).d;
}
const inSpace = (x, y, z, m) => World.spaces.some(s => y >= s.y0 - 0.3 && y <= s.y1 && roomInside(s, x, z) >= m);
function pushSpaces(p, r, h) {
  let best = null, bd = -1e9, n = null;
  for (const s of World.spaces) {
    if (p.y < s.y0 || p.y > s.y1) continue;
    const d = roomInside(s, p.x, p.z); if (d >= r) { best = null; break; }
    if (d > bd) { bd = d; best = s; }
  }
  if (best) {
    const x = p.x, z = p.z, s = best;
    if (s.c) { const d = Math.hypot(x - s.c[0], z - s.c[1]) || 1, k = (s.c[2] - r) / d; p.x = s.c[0] + (x - s.c[0]) * k; p.z = s.c[1] + (z - s.c[1]) * k; }
    else if (s.b) { p.x = clamp(x, s.b[0] + r, s.b[1] - r); p.z = clamp(z, s.b[2] + r, s.b[3] - r); }
    else { const q = nearPath(s.p, x, z), k = (s.hw - r) / (q.d || 1); p.x = q.x + (x - q.x) * k; p.z = q.z + (z - q.z) * k; }
    const nx = p.x - x, nz = p.z - z, l = Math.hypot(nx, nz); if (l > 1e-6) n = { x: nx / l, z: nz / l };
  }
  for (const s of World.shells) {                            // thin round walls: the glass tube and the drop shaft
    if (p.y + h <= s.y0 || p.y + CFG.step >= s.y1) continue;
    const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz) || 0.01;
    if (Math.abs(d - s.r) >= r) continue;
    const to = d < s.r ? s.r - r : s.r + r, k = d < s.r ? -1 : 1; p.x = s.x + dx / d * to; p.z = s.z + dz / d * to; n = { x: k * dx / d, z: k * dz / d };
  }
  return n;
}

/* ---------- the Big Flush: a slide along a curve ---------- */
const FLUSH = (() => {
  const P = [[46, 14], [56, 16], [60, 28], [58, 44], [72, 54], [96, 50], [118, 56], [124, 74], [112, 90], [92, 90], [74, 84], [62, 92], [66, 110], [84, 114], [104, 116], [108, 134], [92, 146], [70, 141], [54, 126], [36.5, 112]];
  const curve = new THREE.CatmullRomCurve3(P.map(p => new V3(p[0], 0, p[1])), false, 'centripetal'), N = 420, pts = curve.getSpacedPoints(N), len = curve.getLength();
  const y = f => 36.6 - 13 * smooth(f / 0.24) - 17.5 * f;
  // the ground the slide covers, with room at the sides and past both ends for looking ahead
  const xs = pts.map(p => p.x), zs = pts.map(p => p.z), box = [Math.min(...xs) - 8, Math.max(...xs) + 8, Math.min(...zs) - 8, Math.max(...zs) + 8];
  return { pts, N, len, box, half: 4.6, y, open: [[0.31, 0.4], [0.62, 0.7]], gaps: [[0.425, 0.445], [0.915, 0.932]] };
})();
const inRange = (list, f) => list.some(([a, b]) => f > a && f < b);
function flushAt(x, z) { // nearest point on the slide, or null when far from it
  const { pts, N, box: B } = FLUSH; if (x < B[0] || x > B[1] || z < B[2] || z > B[3]) return null; let bi = 0, bd = 1e9;
  for (let i = 0; i <= N; i += 6) { const d = (pts[i].x - x) ** 2 + (pts[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } }
  for (let i = Math.max(0, bi - 6), e = Math.min(N, bi + 6); i <= e; i++) { const d = (pts[i].x - x) ** 2 + (pts[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } }
  let out = null;
  for (const i of [bi - 1, bi]) {
    if (i < 0 || i >= N) continue;
    const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz, raw = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = clamp(raw, 0, 1), l = Math.sqrt(l2);
    const u = ((x - a.x) * -dz + (z - a.z) * dx) / l, d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
    if (!out || d < out.d) out = { d, u, f: (i + t) / N, dx: dx / l, dz: dz / l, end: (i === 0 && raw < 0) || (i === N - 1 && raw > 1) };
  }
  const bank = inRange(FLUSH.open, out.f) ? 0.05 : 0.15;
  out.h = FLUSH.y(out.f) + bank * out.u * out.u; return out;
}
const onFlush = (x, z) => { const q = flushAt(x, z); return q && !q.end && Math.abs(q.u) <= FLUSH.half && q.d <= FLUSH.half && !inRange(FLUSH.gaps, q.f) ? q : null; };
function updateFlush(dt, inX, inZ) { // sitting down, sliding: gravity does the work, the stick steers
  const P = Player, q = onFlush(P.pos.x, P.pos.z);
  if (!q) { P.set('air'); P.jumpType = 'flush'; P.airT = 0; return; }
  const E = 0.25, hx = (flushAt(P.pos.x + E, P.pos.z).h - flushAt(P.pos.x - E, P.pos.z).h) / (2 * E), hz = (flushAt(P.pos.x, P.pos.z + E).h - flushAt(P.pos.x, P.pos.z - E).h) / (2 * E);
  const sp = Math.hypot(P.vel.x, P.vel.z), G = 72;
  if (sp < 3) { P.vel.x += q.dx * 14 * dt; P.vel.z += q.dz * 14 * dt; }
  P.vel.x += (-hx * G + inX * 17 - P.vel.x * 0.36) * dt; P.vel.z += (-hz * G + inZ * 17 - P.vel.z * 0.36) * dt;
  const s2 = Math.hypot(P.vel.x, P.vel.z); if (s2 > 20) { P.vel.x *= 20 / s2; P.vel.z *= 20 / s2; }
  P.yaw = Math.atan2(P.vel.x, P.vel.z);
  if (P.buffer > 0) { P.pos.y += 0.05; jump('flush', 11); Sound.jump(); return; }
  const n = Math.max(1, Math.ceil(s2 * dt / 0.2));
  for (let i = 0; i < n; i++) {
    P.pos.x += P.vel.x * dt / n; P.pos.z += P.vel.z * dt / n;
    const o = onFlush(P.pos.x, P.pos.z);
    if (!o) { P.vel.y = -1; P.set('air'); P.jumpType = 'flush'; P.airT = 0; P.coyote = 0; return; }
    P.pos.y = o.h;
  }
  if (Math.random() < dt * 22) puff(P.pos.x, P.pos.y + 0.2, P.pos.z, 0x8a5c22, 1, 3);
  P.hiss = (P.hiss || 0) - dt; if (P.hiss <= 0) { P.hiss = 0.22; Sound.noise(0.28, 500 + s2 * 25, 0.12); }
}

/* ---------- building blocks ---------- */
function grime(geo) { // slimy near the floor, darker up high
  const p = geo.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = smooth((y + 1) / 6), b = 1 - 0.45 * smooth((y - 16) / 40), d = y < -2 ? lerp(1, 0.55, clamp(-y / 45, 0, 1)) : 1; c.set([lerp(0.62, 1, a) * b * d, lerp(0.74, 1, a) * b * d, lerp(0.34, 0.95, a) * b * d], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
function inward(geo) { // turn a tube inside out
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k], s = a.itemSize, v = a.array; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < s; j++) { const x = (i + 1) * s + j, y = (i + 2) * s + j, t = v[x]; v[x] = v[y]; v[y] = t; } }
  const n = g.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; return g;
}
function pipe(pts, tex = TX.sewer) { // round pipe along straight runs with rounded elbows
  const path = new THREE.CurvePath(); let prev = new V3(pts[0][0], SW.pipeY, pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const c = new V3(pts[i][0], SW.pipeY, pts[i][1]);
    if (i === pts.length - 1) { path.add(new THREE.LineCurve3(prev, c)); break; }
    const next = new V3(pts[i + 1][0], SW.pipeY, pts[i + 1][1]), a = c.clone().sub(prev).normalize().multiplyScalar(-14).add(c), b = next.clone().sub(c).normalize().multiplyScalar(14).add(c);
    path.add(new THREE.LineCurve3(prev, a)); path.add(new THREE.QuadraticBezierCurve3(a, c, b)); prev = b;
  }
  const len = path.getLength(), segs = Math.max(4, Math.round(len / 4)), sample = path.getSpacedPoints(segs), smoothPath = new THREE.CatmullRomCurve3(sample);
  const g = new THREE.TubeGeometry(smoothPath, segs, SW.pipeR, 18, false), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(len / 7), uv.getY(i) * 7);
  addStatic(grime(inward(g)), vmat(tex));
  // iron ribs, and lamps on the ceiling
  for (let d = 8; d < len - 4; d += 14) {
    const p = path.getPointAt(d / len), t = path.getTangentAt(d / len), rib = new THREE.TorusGeometry(SW.pipeR - 0.1, 0.35, 5, 20); rib.rotateY(Math.atan2(t.x, t.z)); deco(rib, TX.rust, p.x, SW.pipeY, p.z);
    if ((d / 14 | 0) % 2 === 0) lampAt(p.x, SW.pipeY + SW.pipeR - 1, p.z);
  }
  const line = path.getSpacedPoints(Math.max(2, Math.round(len / 3))).map(p => [p.x, p.z]);
  soupStrip(line, 6.1); World.pipes.push({ line, len }); return line;
}
function lampAt(x, y, z, size = 8) { paint(boxGeo(1, 0.4, 1, 0), 0x3a3c36, x, y + 0.5, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff2a8 })); b.position.set(x, y + 0.1, z); World.group.add(b); halo(x, y, z, size, 0xffd860, 0.5); }
const soupMat = () => World.soupMat || (World.soupMat = new THREE.MeshLambertMaterial({ map: TX.soup, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, emissive: 0x1c2004 }));
function soupMesh(geo) { const m = new THREE.Mesh(geo, soupMat()); m.renderOrder = 1; World.group.add(m); return m; }
function soupStrip(line, half, y = SW.soup) {
  const pos = [], uv = [], nor = []; let run = 0; const N = i => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * half, (b[0] - a[0]) / l * half]; };
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), na = N(i), nb = N(i + 1);
    const v = [[a[0] - na[0], a[1] - na[1], 0, run], [a[0] + na[0], a[1] + na[1], 1.1, run], [b[0] + nb[0], b[1] + nb[1], 1.1, run + l / 11], [b[0] - nb[0], b[1] - nb[1], 0, run + l / 11]];
    for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(v[k][0], y, v[k][1]); uv.push(v[k][2], v[k][3]); nor.push(0, 1, 0); } run += l / 11;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); soupMesh(g);
}
function soupFlat(geo, x, z, y = SW.soup) { geo.rotateX(-Math.PI / 2); geo.translate(x, y, z); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 11, p.getZ(i) / 11); return soupMesh(geo); }
// doors: { a: angle, r, cy } round holes
function roundWall(cx, cz, r, y0, y1, doors = [], tex = TX.sewer) {
  const n = 88, pos = [], nor = [], uv = [], q = (a0, a1, lo0, lo1, hi0, hi1) => {
    const v = [[a0, lo0], [a1, lo1], [a1, hi1], [a0, hi0]];
    for (const k of [0, 1, 2, 0, 2, 3]) { const [a, y] = v[k]; pos.push(cx + Math.sin(a) * r, y, cz + Math.cos(a) * r); nor.push(-Math.sin(a), 0, -Math.cos(a)); uv.push(a * r / 7, y / 7); }
  };
  for (let i = 0; i < n; i++) {
    const a0 = i / n * 6.28319, a1 = (i + 1) / n * 6.28319, mid = (a0 + a1) / 2;
    const door = doors.find(d => Math.abs(Math.sin(mid - d.a) * r) < d.r && Math.cos(mid - d.a) > 0);
    const steps = Math.max(1, Math.round((y1 - y0) / 16));
    if (!door) { for (let k = 0; k < steps; k++) q(a0, a1, lerp(y0, y1, k / steps), lerp(y0, y1, k / steps), lerp(y0, y1, (k + 1) / steps), lerp(y0, y1, (k + 1) / steps)); continue; }
    const e = [a0, a1].map(a => Math.sqrt(Math.max(0, door.r ** 2 - (Math.sin(a - door.a) * r) ** 2)));
    q(a0, a1, door.cy + e[0], door.cy + e[1], y1, y1);
    if (door.cy - Math.max(...e) > y0) q(a0, a1, y0, y0, door.cy - e[0], door.cy - e[1]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // wind it to face inwards
  const A = new V3(pos[0], pos[1], pos[2]), B = new V3(pos[3], pos[4], pos[5]), C = new V3(pos[6], pos[7], pos[8]);
  const facing = B.sub(A).cross(C.sub(A)).dot(new V3(nor[0], 0, nor[2])); if (facing < 0) { const h = inward(g), m = h.attributes.normal; for (let i = 0; i < m.array.length; i++) m.array[i] *= -1; }
  addStatic(grime(g), vmat(tex));
  for (const d of doors) { const c = new THREE.TorusGeometry(d.r + 0.1, 0.6, 6, 24); c.rotateY(d.a); const k = Math.sqrt(r * r - d.r * d.r * 0.6); deco(c, TX.rust, cx + Math.sin(d.a) * k, d.cy, cz + Math.cos(d.a) * k); }
}
const disc = (x, y, z, r, tex, r0 = 0, down = false) => { const g = r0 ? new THREE.RingGeometry(r0, r, 40) : new THREE.CircleGeometry(r, 40); g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6, p.getZ(i) / 6); g.translate(x, y, z); addStatic(grime(g), vmat(tex)); };
// one flat wall with round doors in it. axis: the direction it faces along
function flatWall(axis, at, dir, a0, a1, y1, doors, tex, y0 = 0, holes = []) {   // holes: extra openings, as outlines
  const pts = [[a0, y0]], h = Math.sqrt(SW.pipeR ** 2 - SW.pipeY ** 2);
  for (const c of [...doors].sort((p, q) => p - q)) { const s = Math.atan2(-SW.pipeY, -h), e = Math.atan2(-SW.pipeY, h); for (let i = 0; i <= 20; i++) { const a = (s + 6.28319) + (e - (s + 6.28319)) * i / 20; pts.push([c + Math.cos(a) * SW.pipeR, SW.pipeY + Math.sin(a) * SW.pipeR]); } }
  pts.push([a1, y0], [a1, y1], [a0, y1]);
  const shape = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes) shape.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ShapeGeometry(shape).toNonIndexed(), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal;
  const flip = (axis === 'z' ? 1 : -1) * dir < 0;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), y = p.getY(i); uv.setXY(i, a / 7, y / 7); axis === 'z' ? p.setXYZ(i, a, y, at) : p.setXYZ(i, at, y, a); axis === 'z' ? n.setXYZ(i, 0, 0, dir) : n.setXYZ(i, dir, 0, 0); }
  if (flip) { inward(g); for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
  addStatic(grime(g), vmat(tex));
  for (const c of doors) { const t = new THREE.TorusGeometry(SW.pipeR + 0.1, 0.6, 6, 24); if (axis === 'x') t.rotateY(Math.PI / 2); deco(t, TX.rust, axis === 'z' ? c : at, SW.pipeY, axis === 'z' ? at : c); }
}
function boxRoom(x0, x1, z0, z1, top, doors, tex, floorTex = tex, y0 = 0) { // doors: { n, s, e, w } lists of centres
  flatWall('z', z0, 1, x0, x1, top, doors.n || [], tex, y0); flatWall('z', z1, -1, x0, x1, top, doors.s || [], tex, y0);
  flatWall('x', x0, 1, z0, z1, top, doors.w || [], tex, y0); flatWall('x', x1, -1, z0, z1, top, doors.e || [], tex, y0);
  for (const [y, t, d] of [[y0, floorTex, 1], [top, tex, -1]]) addStatic(grime(quadGeo([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, d, 0], [[x0 / 7, z0 / 7], [x1 / 7, z0 / 7], [x1 / 7, z1 / 7], [x0 / 7, z1 / 7]])), vmat(t));
}
// the hall round the slide, open where the slide comes in from the deck and where it leaves for the squid's room
function flushRoom() {
  const D = SW.D, tex = TX.sewer, slab = (x0, x1, z0, z1, y, d, t) => addStatic(grime(quadGeo([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, d, 0], [[x0 / 7, z0 / 7], [x1 / 7, z0 / 7], [x1 / 7, z1 / 7], [x0 / 7, z1 / 7]])), vmat(t));
  const exit = [], ring = [], r = 7.5, cy = 10.5, a = Math.atan2(36.5, 14), cz = 118, n = 28;
  for (let i = 0; i < n; i++) { const t = i / n * 6.28319; exit.push([cz - Math.cos(t) * 8.6, cy + Math.sin(t) * r]); }
  flatWall('x', 44, 1, 32, 158, 60, [], tex, -9, [exit]); flatWall('x', 138, -1, 32, 158, 60, [], tex, -9); flatWall('z', 158, -1, 44, 138, 60, [], tex, -9);
  flatWall('z', 32, 1, 66, 138, 60, [], tex, -9); flatWall('z', 32, 1, 44, 46, 60, [], tex, -9);
  flatWall('x', 46, 1, 9, 32, 60, [], tex, -9, [[[9.05, 35.6], [19, 35.6], [19, 45.6], [9.05, 45.6]]]); flatWall('x', 66, -1, 9, 32, 60, [], tex, -9); flatWall('z', 9, 1, 46, 66, 60, [], tex, -9);
  for (const [x0, x1, z0, z1] of [[44, 138, 32, 158], [46, 66, 9, 32]]) { slab(x0, x1, z0, z1, -9, 1, TX.muck); slab(x0, x1, z0, z1, 60, -1, tex); }
  // the short pipe between the two rooms, from the flat wall to the round one
  const pos = [], uv = [], at = (i, k) => { const t = i / n * 6.28319, w = a + Math.asin(Math.cos(t) * r / D.r), y = cy + Math.sin(t) * r; return [lerp(D.x + Math.sin(w) * D.r, 44, k), y, lerp(D.z + Math.cos(w) * D.r, cz - Math.cos(t) * 8.6, k)]; };
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const v = [[i, k / 2], [i + 1, k / 2], [i + 1, (k + 1) / 2], [i, (k + 1) / 2]]; for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...at(...v[j])); uv.push(v[j][0] / 4, v[j][1] * 1.6); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  const m = vmat(tex).clone(); m.side = THREE.DoubleSide; addStatic(grime(g), m);
  const rim = new THREE.TorusGeometry(r + 0.1, 0.6, 6, 28); rim.scale(8.6 / r, 1, 1); rim.rotateY(Math.PI / 2); deco(rim, TX.rust, 44, cy, cz);
}
const beam = (a, b, r, tex) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); const m = A.add(B).multiplyScalar(0.5); deco(g, tex, m.x, m.y, m.z); };
function drip(x, z, y0, y1) { paint(boxGeo(0.5 + srand(), y1 - y0, 0.12, 0), srand() > 0.5 ? 0x6e4a18 : 0x7f8f24, x, (y0 + y1) / 2, z); }

/* ---------- floating muck, decals ---------- */
function floaters() { // turds, corn, paper and one lost duck, all riding the current
  const blobs = (list, hex) => { const g = THREE.mergeGeometries(list.map(([r, x, y, z, sx]) => new THREE.SphereGeometry(r, 7, 5).scale(sx || 1, 0.8, 1).translate(x, y, z))); return new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: hex }), 26); };
  const kinds = [blobs([[0.3, -0.45, 0, 0, 1.5], [0.36, 0, 0, 0.06, 1.4], [0.27, 0.5, 0, -0.04, 1.6]], 0x6a3f14), blobs([[0.13, 0, 0.05, 0, 1.3], [0.12, 0.5, 0.05, 0.3, 1.3], [0.12, -0.3, 0.05, 0.5, 1.3]], 0xffd83a), blobs([[0.5, 0, 0, 0, 1.4], [0.3, 0.6, 0, 0.2, 1.4]], 0xf2f0e2)];
  const things = []; kinds.forEach((m, k) => { m.frustumCulled = false; World.group.add(m); for (let i = 0; i < 26; i++) { const p = World.pipes[(i + k) % World.pipes.length]; things.push({ m, i, p, u: srand() * 7 - 3.5, s: srand() * p.len, spin: srand() * 6, v: 2.4 + srand() * 1.2 }); } });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new V3(0, 1, 0), one = new V3(1, 1, 1), at = new V3();
  World.movers.push({ update: t => {
    for (const o of things) {
      const n = o.p.line.length - 1, f = ((o.s + t * o.v) % o.p.len) / o.p.len * n, i = Math.min(n - 1, f | 0), a = o.p.line[i], b = o.p.line[i + 1], k = f - i, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      at.set(lerp(a[0], b[0], k) - (b[1] - a[1]) / l * o.u, SW.soup + Math.sin(t * 2 + o.spin) * 0.07, lerp(a[1], b[1], k) + (b[0] - a[0]) / l * o.u);
      M.compose(at, Q.setFromAxisAngle(Y, o.spin + t * 0.3), one); o.m.setMatrixAt(o.i, M);
    }
    kinds.forEach(m => { m.instanceMatrix.needsUpdate = true; });
  } });
}
const decalGeo = new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2); decalGeo.userData.keep = true;
const decalMats = { print: new THREE.MeshBasicMaterial({ color: 0x9db02a, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), slime: new THREE.MeshBasicMaterial({ color: 0x7d5a18, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }) };
function decal(kind, x, y, z, size, life, yaw = 0, stretch = 1) {
  const list = World.decals; if (list.length > 44) { World.group.remove(list[0].m); list.shift(); }
  const m = new THREE.Mesh(decalGeo, decalMats[kind]); m.position.set(x, y + 0.05, z); m.rotation.y = yaw; m.scale.set(size, 1, size * stretch); m.renderOrder = 2; World.group.add(m); list.push({ m, kind, x, y, z, size, life, stretch });
}
function sewerFeet(dt, water) { // hot sludge, slippery trails, green footprints
  const P = Player; P.slip -= dt; P.gunk -= dt;
  const down = P.state === 'ground' || P.state === 'slide';
  if (down && World.hot && inRect(P.pos.x, P.pos.z, World.hot) && P.pos.y < 0.4) {
    hurtPlayer(2, P.pos.x, P.pos.z); if (Game.state !== 'play') return;
    P.vel.set(P.vel.x * 0.5, 17, P.vel.z * 0.5); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; Sound.squish(); puff(P.pos.x, 0.6, P.pos.z, 0x8a5c22, 14, 6); HUD.toast('HOT SLUDGE!', 1); return;
  }
  if (!down) return;
  if (water && P.pos.y < water.y - 0.2) { P.gunk = 5; return; }
  if (World.decals.some(d => d.kind === 'slime' && Math.abs(d.y - P.pos.y) < 0.6 && Math.hypot(d.x - P.pos.x, d.z - P.pos.z) < d.size)) P.slip = 0.2;
  if (P.gunk > 0 && Math.hypot(P.vel.x, P.vel.z) > 1) { P.stepT = (P.stepT || 0) - dt; if (P.stepT <= 0) { P.stepT = 0.17; P.foot = -(P.foot || 1); const s = P.foot * 0.2; decal('print', P.pos.x + Math.cos(P.yaw) * s, P.pos.y, P.pos.z - Math.sin(P.yaw) * s, 0.17, 3.5, P.yaw, 1.7); } }
}

/* ---------- valves, and the tube they fill ---------- */
function addValve(x, y, z, yaw) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw;
  const post = new THREE.Mesh(CYL(0.35, 0.5, 1.7, 8), mat(TX.rust)); post.position.y = 0.85; g.add(post);
  const wheel = new THREE.Group(); wheel.position.set(0, 1.9, 0.35); wheel.rotation.x = -0.35;
  const red = new THREE.MeshLambertMaterial({ color: 0xe8301e, emissive: 0x4a0a04 }); wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.15, 6, 16), red));
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(BOX(1.8, 0.16, 0.16), red); s.rotation.z = i * 1.0472; wheel.add(s); } bake(wheel);
  g.add(wheel); World.group.add(g); halo(x, y + 1.9, z, 5, 0xff5030, 0.45);
  const s = { x0: x - 0.5, x1: x + 0.5, z0: z - 0.5, z1: z + 0.5, y0: y, y1: y + 1.7 }; World.solids.push(s);
  const v = { x, y, z, wheel, red, on: false, spin: 0 }; World.valves.push(v); return v;
}
function turnValve(v, quiet) {
  if (v.on) return; v.on = true; v.red.color.set(0x40c040); v.red.emissive.set(0x0a3a0a);
  if (quiet) return; v.spin = 1.6; Sound.valve(); puff(v.x, v.y + 2, v.z, 0xffffff, 16, 6);
  const n = World.valves.filter(o => o.on).length;
  if (n < 3) HUD.toast('VALVE ' + n + ' OF 3', 2.5); else { World.tube.go = true; Sound.rumble(); HUD.toast('All 3! The big glass tube is filling up.', 4); }
}
function buildTube() {
  const J = SW.J, T = World.tube = { fill: 0, go: false }, len = J.deck - 0.8 + 2.2;
  const shell = { x: 0, z: 0, r: J.tube, y0: 5, y1: J.deck - 0.8 }; World.shells.push(shell);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(J.tube, J.tube, len, 28, 1, true), new THREE.MeshLambertMaterial({ color: 0xd8f4e4, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, emissive: 0x204030 })); glass.renderOrder = 4;
  const hoops = new THREE.Group(); for (let i = 0; i <= 5; i++) { const h = new THREE.Mesh(new THREE.TorusGeometry(J.tube + 0.08, 0.26, 5, 28), mat(TX.tin)); h.rotation.x = Math.PI / 2; h.position.y = -len / 2 + i * len / 5; hoops.add(h); }
  const g = new THREE.Group(); g.add(glass, hoops); World.group.add(g);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(J.tube - 0.15, J.tube - 0.15, 1, 24, 1, true), new THREE.MeshLambertMaterial({ map: TX.soup, color: 0xe6ff9a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, emissive: 0x2c3408 })); column.renderOrder = 3; World.group.add(column);
  const top = soupFlat(new THREE.CircleGeometry(J.tube - 0.15, 24), 0, 0, 0);
  const water = { inside: (x, z) => T.fill > 0.15 && x * x + z * z < J.tube * J.tube, y: SW.soup, fog: 0x6e7c18, flow: (x, z, y) => ({ x: 0, z: 0, y: y < water.y - 2 ? 8 : 0 }) }; World.waters.unshift(water);
  T.set = f => {
    T.fill = f; const drop = smooth(f / 0.15), y0 = lerp(5, -2.2, drop), rise = clamp((f - 0.15) / 0.85, 0, 1); shell.y0 = y0; g.position.y = y0 + len / 2;
    water.y = lerp(SW.soup, J.deck - 0.65, rise); column.visible = top.visible = rise > 0; column.position.y = (water.y + 0.5) / 2; column.scale.y = Math.max(0.01, water.y - 0.5); top.position.y = water.y;
  };
  T.set(0);
}

/* ---------- once a frame ---------- */
function stepSewer(dt, playing) {
  const P = Player, T = World.tube, W = World;
  for (const v of W.valves) {
    if (v.spin > 0) { v.spin -= dt; v.wheel.rotation.z += dt * 11; }
    if (v.on || !playing) continue;
    const d = Math.hypot(P.pos.x - v.x, P.pos.z - v.z), dy = P.pos.y - v.y; if (d > 3.2 || Math.abs(dy) > 2.6) continue;
    if ((P.whipT > 0.08 && d < 3) || (['dive', 'slide', 'pound', 'rollout'].includes(P.state) && d < 2)) turnValve(v); else HUD.toast('Tail whip the wheel!', 0.15);
  }
  if (T.go && T.fill < 1) { T.set(Math.min(1, T.fill + dt / 6)); if (T.fill >= 1) { W.enemyStar(5, -10.5, SW.J.deck + 1.7, 0, 'Swim up the tube!'); } }
  for (let i = W.decals.length - 1; i >= 0; i--) { const d = W.decals[i]; d.life -= dt; if (d.life < 0.6) { const k = Math.max(0.01, d.life / 0.6) * d.size; d.m.scale.set(k, 1, k * d.stretch); } if (d.life <= 0) { W.group.remove(d.m); W.decals.splice(i, 1); } }
  stepBalls(dt, playing);
  // squid arms hanging in the deep, only while he is around
  const swimming = P.pos.z > 60 && P.pos.y < 0;
  for (const f of W.feelers) {
    const on = !W.boss.dead && !stars[6]; f.arm.mesh.visible = on; if (!on) continue;
    const t = Game.time + f.x, y0 = SW.D.floor; f.arm.place(k => { const s = 0.5 + k * 4.2; return [f.x + (Math.sin(t * 0.9 + k * 4) - Math.sin(t * 0.9)) * s * 0.7, lerp(y0 - 1, -1.6, k), f.z + (Math.cos(t * 0.75 + k * 3.4) - Math.cos(t * 0.75)) * s * 0.7]; });
    if (playing && swimming) for (const q of f.arm.at) if (Math.hypot(q[0] - P.pos.x, q[2] - P.pos.z) < 1.2 && Math.abs(q[1] - P.pos.y - 0.7) < 1.3) { hurtPlayer(1, q[0], q[2]); break; }
  }
}
// thrown balls: whip one and it goes home
function stepBalls(dt, playing) {
  const P = Player, W = World;
  for (let i = W.balls.length - 1; i >= 0; i--) {
    const b = W.balls[i], p = b.m.position; b.life -= dt; b.m.rotation.x += dt * 7;
    if (b.back) { const o = b.owner.center(); b.v.copy(o).sub(p).normalize().multiplyScalar(30); } else b.v.y -= b.g * dt;
    const next = p.clone().addScaledVector(b.v, dt), d = Math.hypot(next.x - P.pos.x, next.z - P.pos.z), dy = next.y - P.pos.y; let gone = b.life <= 0;
    if (!b.back && playing && P.whipT > 0.02 && d < 2.6 && dy > -1 && dy < 3) { b.back = true; b.life = 4; Sound.plink(); puff(next.x, next.y, next.z, 0xffe060, 8, 5); HUD.toast('RETURN TO SENDER!', 1); }
    else if (!b.back && playing && d < 0.95 && dy > -0.3 && dy < 1.8) { hurtPlayer(1, next.x - b.v.x, next.z - b.v.z); gone = true; }
    else if (b.back && next.distanceTo(b.owner.center()) < 1.6) { b.owner.hit('ball'); gone = true; }
    else if (!b.back) { const g = groundAt(next.x, next.y, next.z, 0.1).h, w = waterAt(next.x, next.z); if ((w && next.y < w.y) || next.y < g + 0.1 || rayBlocked(p, next) < 1) { gone = true; if (W.level === 2 && g > -1 && next.y < g + 0.8 && !(w && w.y > g + 0.2)) decal('slime', next.x, g, next.z, 1.1, 5); } }
    p.copy(next); if (gone) { drop(b.m); W.balls.splice(i, 1); W.level === 3 ? Sound.land() : Sound.squish(); puff(p.x, p.y, p.z, b.hex, 8, 4); }
  }
}
function throwBall(owner, from, to, speed, hex, g = 14) {
  const d = to.clone().sub(from), T = Math.max(0.35, Math.hypot(d.x, d.z) / speed), m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshLambertMaterial({ color: hex })); m.position.copy(from); World.group.add(m);
  World.balls.push({ m, v: new V3(d.x / T, (d.y + 0.5 * g * T * T) / T, d.z / T), g, life: 4, owner, hex, back: false }); Sound.spit();
}

/* ---------- a bendy arm: a string of balls placed along any curve ---------- */
class Arm {
  constructor(n, r0, r1, color = 0xffffff) { this.n = n; this.r0 = r0; this.r1 = r1; this.at = []; this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshLambertMaterial({ map: TX.squid, color }), n); this.mesh.frustumCulled = false; World.group.add(this.mesh); }
  place(fn) { const M = new THREE.Matrix4(); for (let i = 0; i < this.n; i++) { const k = i / (this.n - 1), p = fn(k), s = lerp(this.r0, this.r1, k); this.at[i] = p; M.makeScale(s, s, s); M.setPosition(p[0], p[1], p[2]); this.mesh.setMatrixAt(i, M); } this.mesh.instanceMatrix.needsUpdate = true; }
}

/* ---------- enemies ---------- */
// melt the still parts of a model into one mesh per material, so a room full of enemies stays cheap to draw
// small one-colour bits (eyes, brows, buttons, noses) all share a single painted material
const tint = new Map();
function tintOf(tex) {
  if (!tint.has(tex)) { const c = tex.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) a[k] += d[i + k]; tint.set(tex, new THREE.Color().setRGB(...a.map(v => v / (d.length / 4) / 255), THREE.SRGBColorSpace)); }
  return tint.get(tex);
}
const isBit = m => m.material.map && [TX.white, TX.cap, TX.coal, TX.carrot].includes(m.material.map);
function bake(group) {
  const by = new Map(); for (const m of [...group.children]) if (m.isMesh && !m.isInstancedMesh && !m.children.length) { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k) && !(k === 'color' && m.material.vertexColors)) g.deleteAttribute(k); let mt = m.material; if (isBit(m)) { const c = tintOf(mt.map), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); mt = vmat(TX.plain); } if (!by.has(mt)) by.set(mt, []); by.get(mt).push(g); group.remove(m); m.geometry.dispose(); }
  for (const [mt, list] of by) group.add(new THREE.Mesh(THREE.mergeGeometries(list), mt));
}
reggie.root.traverse(g => { if (g.isGroup) bake(g); });      // Reggie too: each joint becomes one or two pieces to draw instead of a dozen
const angryFace = (parent, y, z, s) => { // white eyes under slanted brows: mad, never happy
  for (const k of [-1, 1]) { part(BOX(0.24 * s, 0.26 * s, 0.08 * s), TX.white, k * 0.2 * s, y, z, parent); part(BOX(0.1 * s, 0.13 * s, 0.06 * s), TX.cap, k * 0.16 * s, y - 0.03 * s, z + 0.05 * s, parent); part(BOX(0.36 * s, 0.1 * s, 0.12 * s), TX.cap, k * 0.21 * s, y + 0.17 * s, z + 0.05 * s, parent).rotation.z = k * 0.5; }
  const m = part(BOX(0.34 * s, 0.07 * s, 0.06 * s), TX.cap, 0, y - 0.32 * s, z + 0.08 * s, parent); for (const k of [-1, 1]) part(BOX(0.07 * s, 0.14 * s, 0.06 * s), TX.cap, k * 0.18 * s, y - 0.37 * s, z + 0.08 * s, parent); return m;
};
class SewerRat extends Critter {
  constructor(x, z, y = 0) { super('rat', x, z, y); const q = this.parts; bake(q.body); bake(q.head); this.model.scale.setScalar(1.35); this.speed = 8; this.r = 0.55; this.h = 1.1; }
  update(dt) {
    super.update(dt); if (this.dead) return;
    if (this.state === 'attack' && this.t < 0.45) this.model.position.y += Math.sin(this.t / 0.45 * Math.PI) * 0.9;    // the lunge
    const w = waterAt(this.pos.x, this.pos.z); if (w && this.pos.y < w.y - 0.5) { this.pos.y = w.y - 0.45; this.model.position.y = Math.max(this.model.position.y, this.pos.y); }                                // swims with its back out
  }
}
class Poop extends Enemy {
  constructor(x, z, y = 0, small = false) {
    super(x, y, z); this.small = small; const k = this.k = small ? 0.62 : 1.15; this.r = 0.75 * k; this.h = 1.5 * k; this.trail = 0; this.safe = small ? 0.6 : 0;
    const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0, 0, root);
    for (const [r, h, at, dx] of [[0.8, 0.34, 0.28, 0], [0.62, 0.3, 0.72, 0.04], [0.42, 0.26, 1.08, -0.03]]) { const g = new THREE.TorusGeometry(r * 0.55, h, 6, 12); g.rotateX(Math.PI / 2); part(g, TX.poop, dx, at, 0, b); part(SPH(r * 0.6, 8, 5), TX.poop, dx, at, 0, b).scale.y = 0.6; }
    part(CONE(0.24, 0.5, 7), TX.poop, 0.05, 1.45, 0, b).rotation.z = -0.35; angryFace(b, 0.82, 0.62, 1); bake(b); root.scale.setScalar(k); World.group.add(root);
    this.fly = part(BOX(0.09, 0.09, 0.09), TX.cap, 0, 2, 0, root);
  }
  center() { return new V3(this.pos.x, this.pos.y + this.h * 0.5, this.pos.z); }
  think(dt) {
    this.safe -= dt; const d = this.distToPlayer(), near = Math.abs(Player.pos.y - this.pos.y) < 4 && d < 17;
    if (near) this.face(Player.pos.x, Player.pos.z, dt, 3); else if (this.t > 2.5) { this.yaw += rand(-1.5, 1.5); this.t = 0; }
    const go = this.walk((near ? 2.6 : 1.1) * (this.small ? 1.7 : 1), dt); if (!go && !near) this.yaw += 2.4;
    this.anim += dt * (near ? 9 : 5); const s = Math.sin(this.anim) * 0.09; this.body.scale.set(1 + s, 1 - s, 1 + s); this.body.rotation.z = Math.sin(this.anim * 0.5) * 0.07;
    this.fly.position.set(Math.sin(Game.time * 5 + this.home.x) * 0.9, 1.9 + Math.sin(Game.time * 7) * 0.2, Math.cos(Game.time * 5) * 0.9);
    this.trail -= dt; if (this.trail <= 0 && !this.small) { this.trail = 0.55; const w = waterAt(this.pos.x, this.pos.z); if (!(w && this.pos.y < w.y - 0.2)) decal('slime', this.pos.x - Math.sin(this.yaw) * 0.5, this.pos.y, this.pos.z - Math.cos(this.yaw) * 0.5, 0.75, 4.5); }
  }
  hit(how) {
    if (this.safe > 0 && how !== 'pound') return; Sound.squish(); this.kill();
    if (!this.small && how !== 'pound' && how !== 'ball') for (const s of [-1, 1]) { const a = Player.yaw + Math.PI / 2 * s, e = new Poop(this.pos.x + Math.sin(a) * 1.1, this.pos.z + Math.cos(a) * 1.1, this.pos.y, true); e.yaw = a; World.enemies.push(e); }
  }
  bump() { if (this.safe <= 0) hurtPlayer(1, this.pos.x, this.pos.z); pushAway(Player.pos, this.pos, this.r + CFG.radius); }
}
class PottyMouth extends Enemy {
  constructor(x, y, z) {
    super(x, y, z); this.r = 1; this.h = 2.3; this.t = rand(0, 1); const root = this.model = new THREE.Group(), P = TX.porcelain; World.group.add(root);
    part(loft([[0, 0.74, 0.74, 0.1], [0.1, 0.72, 0.74, 0.1], [0.3, 0.5, 0.55, 0.06], [0.6, 0.56, 0.64, 0.12], [0.95, 0.84, 0.98, 0.2], [1.17, 0.97, 1.12, 0.2], [1.25, 0.93, 1.08, 0.2]], 12, 'y'), P, 0, 0, 0, root); Soft.on = false; part(new THREE.CylinderGeometry(1.24, 1.13, 1.5, 4, 1).rotateY(0.7854).scale(0.97, 1, 0.36), P, 0, 1.7, -0.75, root); part(BOX(1.85, 0.16, 0.75), P, 0, 2.5, -0.75, root); Soft.on = true; part(BOX(0.35, 0.1, 0.1), TX.tin, -0.5, 2.1, -0.4, root);
    part(CYL(0.72, 0.72, 0.08, 12), TX.soup, 0, 1.24, 0.2, root).scale.z = 1.15; const lid = this.lid = pivot(0, 1.28, -0.5, root); part(CYL(0.98, 0.98, 0.12, 12), P, 0, 0.06, 0.75, lid).scale.z = 1.1;
    for (let i = -2; i <= 2; i++) part(CONE(0.11, 0.26, 4), TX.white, i * 0.27, 0, 1.55 - Math.abs(i) * 0.12, lid).rotation.x = Math.PI; angryFace(root, 0.9, 1.2, 0.95); bake(root); bake(lid);
  }
  center() { return new V3(this.pos.x, this.pos.y + 1.3, this.pos.z); }
  think(dt) {
    const d = this.distToPlayer(), eye = this.center().add(new V3(0, 1.6, 0)), see = d < 30 && Math.abs(Player.pos.y - this.pos.y) < 16 && rayBlocked(eye, new V3(Player.pos.x, Player.pos.y + 1, Player.pos.z)) >= 1; let open = 0;
    if (this.state === 'patrol') { this.face(this.pos.x + Math.sin(Game.time * 0.6 + this.home.x), this.pos.z + 1, dt, 2); if (see && this.t > 0.8) { this.set('telegraph'); Sound.gargle(); } }
    else if (this.state === 'telegraph') { this.face(Player.pos.x, Player.pos.z, dt, 6); open = Math.min(1, this.t * 3) * (0.8 + Math.sin(this.t * 40) * 0.1); if (this.t > 0.95) { const f = this.center().add(new V3(Math.sin(this.yaw) * 1.1, 0.5, Math.cos(this.yaw) * 1.1)); throwBall(this, f, new V3(Player.pos.x + Player.vel.x * 0.35, Player.pos.y + 1.3, Player.pos.z + Player.vel.z * 0.35), 17, 0x6a3f14); this.set('cooldown'); } }
    else { open = Math.max(0, 1 - this.t * 2); if (this.t > 1.7) this.set('patrol'); }
    this.lid.rotation.x = -open * 1.3; this.model.scale.y = this.state === 'telegraph' ? 1 + Math.sin(this.t * 30) * 0.03 : 1;
  }
  kill() { if (this.dead) return; super.kill(); Sound.crash(); puff(this.pos.x, this.pos.y + 1.2, this.pos.z, 0xf2f2ea, 16, 7); }
  bump() { pushAway(Player.pos, this.pos, this.r + CFG.radius); }
}

/* ---------- BIG STINKY ----------
   He slams an arm on the deck and it sticks. Whip the arm (or whip his ink back at him): he flops on the deck. Then hit his face. Three times. */
class Squid extends Enemy {
  constructor() {
    const D = SW.D; super(D.x, -11, D.z - 17); this.hp = 3; this.r = 3; this.h = 5; this.ang = Math.PI; this.dist = 17; this.awake = false; this.state = 'sleep'; this.away = 0; this.up = -11; this.dir = new V3(0, 0, 1); this.k = 0;
    const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0, 0, root), S = TX.squid; World.group.add(root);
    part(SPH(3, 14, 10), S, 0, 3, 0, b).scale.set(1, 1.05, 0.95); part(CONE(2.6, 4.6, 10), S, 0, 7, -0.4, b).rotation.x = -0.12; for (const s of [-1, 1]) { const f = part(CONE(1.5, 2.6, 4), S, s * 2.2, 7.4, -0.5, b); f.rotation.z = s * -1.1; f.scale.z = 0.3; }
    for (const s of [-1, 1]) { part(SPH(0.95, 10, 7), TX.white, s * 1.25, 3.7, 2.2, b); part(SPH(0.42, 7, 5), TX.cap, s * 1.15, 3.6, 3, b); part(BOX(2, 0.5, 0.6), TX.cap, s * 1.35, 4.75, 2.75, b).rotation.z = s * 0.45; }
    part(CONE(0.8, 1.3, 5), TX.boot, 0, 2.1, 3, b).rotation.x = 1.9;
    // the plunger somebody left on him
    part(CYL(0.55, 1.15, 1, 10), TX.sole, 0.5, 9.4, -0.6, b).rotation.z = -0.3; part(CYL(0.14, 0.14, 3, 6), TX.wood, 1.05, 11.2, -0.6, b).rotation.z = -0.3;
    bake(b); this.birds = pivot(0, 7.4, 1, b); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), new THREE.MeshBasicMaterial({ color: 0xffe040 })); m.position.set(Math.cos(i * 1.57) * 2.6, 0, Math.sin(i * 1.57) * 2.6); this.birds.add(m); }
    this.arm = new Arm(24, 1.25, 0.55); this.side = [-1, 1].flatMap(s => [1, 2].map(k => ({ s, k, a: new Arm(12, 0.9, 0.35) })));
    this.mark = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x300010, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); this.mark.visible = false; this.mark.renderOrder = 2; World.group.add(this.mark);
    this.invuln = 0;
  }
  shadow() {}
  center() { return new V3(this.pos.x, this.pos.y + 3.2, this.pos.z); }
  onDeck() { const D = SW.D, P = Player; return Math.abs(P.pos.x - D.x) < D.deck + 0.5 && Math.abs(P.pos.z - D.z) < D.deck + 0.5 && P.pos.y > 0.3; }
  think(dt) {
    const D = SW.D, P = Player, hard = this.hp === 1, on = this.onDeck(); this.invuln -= dt; this.away = on ? 0 : this.away + dt;
    let wantUp = 0, wantDist = 17, wantK = 0; const s = this.state;
    if (s === 'sleep') { wantUp = -11; if (on && this.t > 0.5) { this.awake = true; this.set('rise'); Sound.roar(); HUD.toast('BIG STINKY!', 2.5); this.ang = Math.atan2(P.pos.x - D.x, P.pos.z - D.z) + Math.PI + 0.001; Cam.shake = 0.4; } }
    else if (this.away > 5 && s !== 'flop') { this.awake = false; this.set('sleep'); }
    else if (s === 'rise') { if (this.t > 1.1) { this.set(this.hp < 3 ? 'spit' : 'aim'); this.shots = 0; } }
    else if (s === 'spit') { if (this.shots < 3 && this.t > 0.6 + this.shots * 0.55) { this.shots++; throwBall(this, this.center().addScaledVector(this.look(), 3.4), new V3(P.pos.x + P.vel.x * 0.2, P.pos.y + 0.8, P.pos.z + P.vel.z * 0.2), 15, 0x2a1838, 12); } if (this.t > 2.9) this.set('aim'); }
    else if (s === 'aim') { const lock = hard ? 0.6 : 0.8; if (this.t < lock) this.dir.set(P.pos.x - this.pos.x, 0, P.pos.z - this.pos.z).normalize(); if (this.t > lock + 0.3) { this.set('slam'); Sound.whip(); } }
    else if (s === 'slam') {
      wantK = 1; if (this.t > 0.13) {
        this.set('stuck'); Sound.pound(); Cam.shake = 0.5; const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, side = Math.abs(dx * this.dir.z - dz * this.dir.x);
        for (const q of this.arm.at) if (Math.random() < 0.6) puff(q[0], 2, q[2], 0xc8b080, 2, 5);
        if (on && side < 1.5 && P.pos.y < SW.D.deckY + 1.6) hurtPlayer(2, P.pos.x - this.dir.z * (dx * this.dir.z - dz * this.dir.x), P.pos.z + this.dir.x * (dx * this.dir.z - dz * this.dir.x));
      }
    } else if (s === 'stuck') {
      wantK = 1; if (this.t < 0.2) HUD.toast(this.hp === 3 ? 'His arm is stuck. Whip it!' : 'Stuck again!', 1.6);
      if (this.touchArm()) this.flop(); else if (this.t > (hard ? 2.6 : 3.3)) this.set('dive');
    } else if (s === 'flop') { wantDist = 11.6; wantUp = 0.2; if (this.t > 4.5) this.set('dive'); }
    else if (s === 'reel') { wantUp = -6; if (this.t > 1.4) this.set('dive'); }
    else if (s === 'dive') { wantUp = -11; if (this.t > 1.2) { this.ang += rand(1.2, 5); this.set('rise'); } }
    this.k += (wantK - this.k) * Math.min(1, (wantK ? 26 : 7) * dt); this.up += (wantUp - this.up) * Math.min(1, 5 * dt); this.dist += (wantDist - this.dist) * Math.min(1, 7 * dt);
    this.pos.set(D.x + Math.sin(this.ang) * this.dist, this.up, D.z + Math.cos(this.ang) * this.dist); this.yaw = this.ang + Math.PI;
    this.body.rotation.x = lerp(this.body.rotation.x, this.state === 'flop' ? 0.95 : this.state === 'reel' ? -0.5 : 0, Math.min(1, 7 * dt)); this.body.position.y = Math.sin(Game.time * 2) * 0.25;
    this.birds.visible = this.state === 'flop'; this.birds.rotation.y += dt * 5; this.model.visible = !(this.invuln > 0 && Math.floor(Game.time * 14) % 2);
    // arms
    const p = this.pos, f = this.dir, T = Game.time, lift = this.state === 'aim' ? Math.min(1, this.t * 2.5) : this.state === 'slam' || this.state === 'stuck' ? 1 : 0, wig = this.state === 'stuck' ? Math.sin(T * 26) * 0.22 : 0;
    this.arm.mesh.visible = this.up > -9; this.arm.place(k => { const far = 2 + k * 25 * Math.max(this.k, 0.18 + lift * 0.1), y = lerp(this.up + 1 + Math.sin(k * 2.4) * (lift * 13 + 2), k < 0.12 ? 1.4 : SW.D.deckY + 0.55, this.k); return [p.x + f.x * far + f.z * wig * k, y, p.z + f.z * far - f.x * wig * k]; });
    for (const { s: sd, k: n, a } of this.side) { a.mesh.visible = this.up > -10; const rx = Math.cos(this.yaw) * sd, rz = -Math.sin(this.yaw) * sd; a.place(k => { const o = 2 + n * 1.2 + k * 3.4; return [p.x + rx * o, this.up - 1 + Math.sin(k * 2.6 + Math.sin(T * 2 + n * 2 + sd) * 0.5) * (3.4 + n), p.z + rz * o + Math.sin(T * 1.7 + n + k * 2) * 0.8]; }); }
    this.mark.visible = this.state === 'aim'; if (this.mark.visible) { this.mark.position.set(p.x + f.x * 15, SW.D.deckY + 0.06, p.z + f.z * 15); this.mark.rotation.y = Math.atan2(f.x, f.z); this.mark.material.opacity = 0.25 + Math.min(1, this.t) * 0.35; }
    // on his last hit he rocks the deck
    const q = World.deck, amp = hard && this.awake ? 0.075 : 0, was = q.tilt || { x: 0, z: 0 }; q.tilt = { x: was.x + (Math.sin(T * 1.1) * amp - was.x) * Math.min(1, 3 * dt), z: was.z + (Math.cos(T * 0.83) * amp - was.z) * Math.min(1, 3 * dt) };
    q.mesh.rotation.z = q.tilt.x; q.mesh.rotation.x = -q.tilt.z; if (P.ground === q && P.state === 'ground') { P.pos.x -= q.tilt.x * 34 * dt; P.pos.z -= q.tilt.z * 34 * dt; }
  }
  look() { return new V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  touchArm() {
    const P = Player, d = Math.min(...this.arm.at.map(q => Math.hypot(q[0] - P.pos.x, q[2] - P.pos.z))); if (P.pos.y < 0.3) return false;
    return (P.whipT > 0.08 && d < 2.9) || (['dive', 'slide', 'rollout', 'pound'].includes(P.state) && d < 1.9) || (P.landT > 0.2 && d < 2.6);
  }
  flop() { this.set('flop'); Sound.roar(); Cam.shake = 0.4; HUD.toast('He flopped! Hit his face!', 2); }
  contact() {
    const P = Player, d = this.distToPlayer(), dy = P.pos.y - this.pos.y; if (this.state === 'sleep' || dy < -3 || dy > 7) return;
    if (this.state === 'flop' && this.t > 0.25) {
      const strike = P.whipT > 0.08 && d < 5.2, slam = (['dive', 'slide', 'rollout', 'pound'].includes(P.state) || (P.state === 'air' && P.vel.y < -1)) && d < 4;
      if (strike || slam) { this.hit('face'); const f = this.look(); P.vel.set(f.x * 7, 10, f.z * 7); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.whipT = 0; return; }
    }
    if (d < 3.3) { if (P.state === 'swim' && !['flop', 'reel', 'dive'].includes(this.state)) hurtPlayer(1, this.pos.x, this.pos.z); else pushAway(P.pos, this.pos, 3.3); }
  }
  hit(how) {
    if (this.dead || this.invuln > 0) return;
    if (this.state !== 'flop') { if (how === 'ball' && this.awake) this.flop(); return; }
    this.hp--; this.invuln = 1.4; Sound.crash(); Sound.roar(); const c = this.center(); puff(c.x, c.y, c.z, 0xffe060, 22, 9);
    if (this.hp <= 0) { this.arm.mesh.visible = this.mark.visible = false; for (const a of this.side) a.a.mesh.visible = false; this.awake = false; World.deck.tilt = null; World.deck.mesh.rotation.set(0, 0, 0); this.dead = true; this.dieT = 0.9; puff(c.x, c.y, c.z, 0x2a1838, 30, 12); World.enemyStar(6, SW.D.x, SW.D.deckY + 1.8, SW.D.z, 'BIG STINKY is down!'); }
    else { this.set('reel'); HUD.toast('BIG STINKY: ' + this.hp + ' HIT' + (this.hp > 1 ? 'S' : '') + ' LEFT', 2.5); }
  }
}

/* ---------- the level ---------- */
function buildSewer() {
  seed = 777; World = newWorld(); const J = SW.J, D = SW.D, W = World; D.deckY = 1.6;
  Object.assign(W, { level: 2, mood: 'sewer', cell: 70, pipes: [], feelers: [], spawnYaw: Math.PI }); W.spawn.set(0, 50, 0);
  const dDeep = (x, z) => Math.hypot(x - D.x, z - D.z), rJ = (x, z) => Math.hypot(x, z);
  W.slide = onFlush;
  W.terrain = (x, z) => {
    if (dDeep(x, z) < D.pool) return D.floor; if (dDeep(x, z) < D.r) return 0;
    if (rJ(x, z) < J.sump) return -9;
    if (x > 38 && z > 6) { const q = onFlush(x, z); if (q) return q.h; if (z > 28.5 || x < 65.5) return z < 9 && x < 66 ? 0 : -Infinity; }
    return 0;
  };
  W.slope = (x, z) => { const q = onFlush(x, z); if (!q) return { x: 0, z: 0, m: 0 }; const s = (flushAt(x + q.dx * 0.5, z + q.dz * 0.5).h - q.h) / 0.5; return { x: q.dx * s, z: q.dz * s, m: 0 }; };
  W.kill = p => p.y < -60 || (p.y < -6 && dDeep(p.x, p.z) > D.pool + 1 && rJ(p.x, p.z) > J.sump + 1);

  /* pipes: north, west and east run into the Junction, south runs out to the Deep */
  const N = pipe([[0, -70], [0, -23.5]]), Wp = pipe([[-66, 0], [-23.5, 0]]), E = pipe([[66, 0], [23.5, 0]]), S = pipe([[0, 23.5], [0, 65]]), main = pipe([[-94, 28], [-94, 98], [-33, 98]]);
  W.spaces = [
    { c: [0, 0, J.r], y0: -0.5, y1: J.top }, { c: [0, 0, J.sump], y0: -12, y1: 0.2 }, { c: [D.x, D.z, D.r], y0: -0.5, y1: D.top }, { c: [D.x, D.z, D.pool], y0: -60, y1: 0.2 },
    { p: [[0, -74], [0, -20]], hw: SW.hw, y0: -0.5, y1: 13 }, { p: [[-70, 0], [-20, 0]], hw: SW.hw, y0: -0.5, y1: 13 }, { p: [[70, 0], [20, 0]], hw: SW.hw, y0: -0.5, y1: 13 }, { p: [[0, 20], [0, 68]], hw: SW.hw, y0: -0.5, y1: 13 },
    { p: [[-94, 24], ...main, [-29, 98]], hw: SW.hw, y0: -0.5, y1: 13 },
    { b: [-34, 34, -118, -70], y0: -0.5, y1: 30 }, { b: [-122, -66, -28, 28], y0: -0.5, y1: 22 }, { b: [66, 122, -28, 28], y0: -0.5, y1: 30 },
    { b: [20, 52, 9, 19], y0: 30, y1: 47 }, { b: [44, 66, 6, 36], y0: 31, y1: 60 }, { b: [44, 66, 29, 60], y0: -20, y1: 60 }, { b: [44, 138, 32, 158], y0: -20, y1: 60 }, { p: [[60, 130], [34, 110]], hw: 7, y0: 3, y1: 26 }
  ];
  W.shells.push({ x: 0, z: 0, r: 3, y0: 41, y1: 62 });

  /* water: knee-deep soup with a current, and the Deep with its surges */
  const flows = [[N, 13], [Wp, 13], [E, 13], [S, 13], [main, 13]].map(([line]) => line), surge = t => { const k = t % 6; return k > 3.3 ? Math.min(1, (k - 3.3) * 4) * Math.min(1, (6 - k) * 4) : 0; };
  W.surge = () => surge(Game.time);
  W.waters.push({ inside: (x, z) => dDeep(x, z) < D.r, y: SW.soup, fog: 0x3c5212, deep: true, flow: (x, z, y) => {
    if (y === undefined || y > -12) return { x: 0, y: 0, z: 0 };
    const cover = W.solids.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y1 <= y + 0.6 && y - s.y1 < 6); return { x: 0, z: 0, y: cover ? 0 : W.surge() * 11 };
  } });
  W.waters.push({ inside: (x, z) => rJ(x, z) < J.r + 1 || flows.some(l => nearPath(l, x, z).d < 6) || inRect(x, z, [-34, 34, -118, -70]) || inRect(x, z, [-122, -66, -28, 28]) || inRect(x, z, [64, 77, -28, 28]), y: SW.soup, fog: 0x6e7c18, flow: (x, z) => {
    for (const l of flows) { const q = nearPath(l, x, z); if (q.d < 6) return { x: q.dx * 2.2, z: q.dz * 2.2 }; }
    return z < -70 && Math.abs(x) < 34 ? { x: 0, z: 1.4 } : { x: 0, z: 0 };
  } });
  W.movers.push({ update: t => { TX.soup.offset.y = -t * 0.28 % 1; TX.belt.offset.y = -t * 0.9 % 1; TX.muck.offset.set(Math.sin(t * 0.3) * 0.2, t * 0.04 % 1); } });

  /* ---- the Junction ---- */
  const dr = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(a => ({ a, r: SW.pipeR, cy: SW.pipeY }));
  roundWall(0, 0, J.r, 0, J.top, [...dr, { a: Math.atan2(26, 14), r: 5, cy: J.deck + 4 }]); disc(0, 0, 0, J.r, TX.sewer, J.sump); roundWall(0, 0, J.sump, -9, 0); disc(0, -9, 0, J.sump, TX.muck); disc(0, J.top, 0, J.r, TX.sewer, 3, true);
  soupFlat(new THREE.CircleGeometry(J.r + 0.3, 48), 0, 0);
  { const g = new THREE.TorusGeometry(J.sump, 0.35, 5, 40); g.rotateX(Math.PI / 2); deco(g, TX.rust, 0, 0, 0); }
  for (const y of [18, 30, 48]) { const g = new THREE.TorusGeometry(J.r - 0.1, 0.6, 5, 44); g.rotateX(Math.PI / 2); deco(g, TX.rust, 0, y, 0); }
  for (let i = 0; i < 26; i++) { const a = srand() * 6.28, h = 5 + srand() * 14, y = 16 + srand() * 34; const g = boxGeo(0.7 + srand(), h, 0.15, 0); paint(g, srand() > 0.5 ? 0x6e4a18 : 0x7f8f24, Math.sin(a) * (J.r - 0.15), y, Math.cos(a) * (J.r - 0.15), a); }
  for (const a of [0.78, 2.36, 3.93, 5.5]) lampAt(Math.sin(a) * 24, 17, Math.cos(a) * 24, 13);
  // the drop shaft from the street
  addStatic(grime(inward(new THREE.CylinderGeometry(3, 3, 24, 18, 1, true).translate(0, 53, 0))), vmat(TX.sewer));
  glowShaft(0, 40, 0, 4.6, 2.8, 24, 0xfff6d0, 0.5); glowPool(0, 1.05, 0, 16, 16, 0xfff0b0, 0.35);
  buildTube();
  // the deck round the top of the tube, hung on chains
  const dk = (x0, x1, z0, z1, noShow) => block((x0 + x1) / 2, J.deck - 1.2, (z0 + z1) / 2, x1 - x0, 1.2, z1 - z0, TX.wood, { tile: 4 });
  dk(-14, 14, -14, -6); dk(-14, 14, 6, 19); dk(-14, -6, -6, 6); dk(6, 14, -6, 6); for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(sx * 5.1, J.deck - 1.2, sz * 5.1, 1.8, 1.2, 1.8, TX.wood);
  dk(14, 46, 10, 18); for (const [x, z] of [[-13, -13], [13, -13], [-13, 18], [13, 18]]) beam([x, J.deck, z], [x * 0.9, J.top, z * 0.9], 0.18, TX.tin);
  for (const z of [10.1, 17.9]) for (let x = 20; x <= 44; x += 6) paint(boxGeo(0.3, 1.3, 0.3, 0), 0xe8b818, x, J.deck + 0.65, z);
  // exit tunnel to the slide
  { const x0 = 20, x1 = 46, y = J.deck; for (const [z, d] of [[9, 1], [19, -1]]) addStatic(grime(quadGeo([[x0, y - 1, z], [x1, y - 1, z], [x1, y + 9, z], [x0, y + 9, z]], [0, 0, d], [[0, 0], [4, 0], [4, 1.4], [0, 1.4]])), vmat(TX.sewer)); addStatic(grime(quadGeo([[x0, y + 9, 9], [x1, y + 9, 9], [x1, y + 9, 19], [x0, y + 9, 19]], [0, -1, 0], [[0, 0], [4, 0], [4, 1.4], [0, 1.4]])), vmat(TX.sewer)); }
  sign(15.6, J.deck + 4.6, 14, ['THE BIG FLUSH', 'hold on to your cap'], 5, -Math.PI / 2); paint(boxGeo(0.3, 5, 0.3, 0), 0x7a5228, 15.8, J.deck + 2.2, 11.7); paint(boxGeo(0.3, 5, 0.3, 0), 0x7a5228, 15.8, J.deck + 2.2, 16.3);
  // dry spots round the edge
  for (const [a, h] of [[0.78, 1.7], [2.36, 2.6], [3.93, 1.7], [5.5, 2.6]]) { const x = Math.sin(a) * 19.5, z = Math.cos(a) * 19.5; block(x, 0, z, 5, h, 5, TX.concrete, { tile: 4 }); }

  /* ---- walkways and junk along the pipes ---- */
  const walk = (x, z, w, d) => block(x, 0, z, w, 1.5, d, TX.concrete, { tile: 3 });
  walk(4.7, -36, 1.8, 14); walk(-4.7, -56, 1.8, 14); walk(-36, 4.7, 14, 1.8); walk(-55, -4.7, 12, 1.8); walk(36, -4.7, 14, 1.8); walk(55, 4.7, 12, 1.8); walk(4.7, 36, 1.8, 12); walk(-4.7, 52, 1.8, 14); walk(-89.3, 46, 1.8, 16); walk(-98.7, 70, 1.8, 14); walk(-62, 93.3, 16, 1.8); walk(-46, 102.7, 12, 1.8);
  for (const [x, z, s] of [[-1.5, -48, 1.8], [2, 44, 2], [-46, 1.5, 1.9], [47, 1, 2], [-94, 58, 2.2], [-78, 99, 2]]) crate(x, z, s);

  /* ---- Throne Room: climb past the toilets ---- */
  boxRoom(-34, 34, -118, -70, 30, { s: [0] }, TX.bathtile); soupFlat(new THREE.PlaneGeometry(68, 48), 0, -94);
  const tile = (x, z, w, d, y) => { block(x, 0, z, w, y, d, TX.bathtile, { tile: 5 }); paint(boxGeo(w + 0.4, 0.35, d + 0.4, 0, 0.9), 0xe8e4d0, x, y - 0.15, z); };
  tile(14, -80, 8, 7, 2.6); tile(24, -88, 9, 9, 5.6); tile(26, -101, 10, 9, 8.6); tile(12, -110, 9, 9, 11.6); tile(-2, -109, 13, 12, 14.4);
  tile(-27, -80, 7, 7, 3.4); tile(-28, -97, 7, 8, 7); tile(-18, -113, 7, 7, 10.6);
  addValve(-2, 14.4, -113, 0);
  { const m = 0xf2c838, x = -2, z = -116.4; paint(new THREE.CylinderGeometry(3.4, 2.2, 3, 12), m, x, 15.9, z + 1.2); paint(boxGeo(6.4, 8, 1.6, 0, 0.85), m, x, 19.4, z); for (const s of [-1, 1]) paint(new THREE.SphereGeometry(0.8, 8, 6), 0xe83a50, x + s * 2.6, 24, z); }   // the golden throne
  for (const [x, z, a] of [[-33.2, -86, 1.57], [-33.2, -104, 1.57], [33.2, -78, -1.57]]) { const g = new THREE.CylinderGeometry(2.6, 2.6, 4, 16); g.rotateZ(Math.PI / 2); paint(g, 0xf6f4ea, x, 15, z); const h = new THREE.CylinderGeometry(1, 1, 4.1, 10); h.rotateZ(Math.PI / 2); paint(h, 0xa8845a, x, 15, z); paint(boxGeo(0.15, 7, 3.8, 0, 0.9), 0xf6f4ea, x + (x < 0 ? 2.1 : -2.1), 11.6, z + 2.2); }
  for (const [x, z] of [[-14, -84], [18, -98], [-14, -104], [0, -90]]) lampAt(x, 28, z, 14);
  sign(0, 17, -70.4, ['THRONE ROOM', 'please flush'], 7, Math.PI);

  /* ---- Rat Nest: a little maze of walls ---- */
  boxRoom(-122, -66, -28, 28, 22, { e: [0], s: [-94] }, TX.sewer); soupFlat(new THREE.PlaneGeometry(56, 56), -94, 0);
  const wall = (x, z, w, d, h = 5.4) => block(x, 0, z, w, h, d, TX.brick, { tile: 5 });
  wall(-79, -11, 2, 34); wall(-79, 22, 2, 12); wall(-95, -2, 2, 26); wall(-103, -14, 14, 2); wall(-110, 12, 2, 14); wall(-103, 12, 12, 2, 3);
  block(-113, 0, -21, 15, 1.7, 12, TX.scrap, { tile: 5 }); block(-115, 1.7, -22, 9, 1.9, 9, TX.scrap, { tile: 5 }); addValve(-115, 3.6, -23.5, 0.6);
  for (const [x, z, s] of [[-107, -25, 1.4], [-119, -17, 1.6]]) crate(x, z, s, x < -108 ? 1.7 : 1.7); for (const [x, z] of [[-87, -24], [-71, 20], [-118, 22]]) { block(x, 0, z, 5, 1.5, 5, TX.wood, { tile: 3 }); }
  for (const [x, z] of [[-87, -10], [-105, 0], [-86, 18], [-110, -20], [-72, -18]]) lampAt(x, 20, z, 12);
  sign(-66.4, 17, 0, ['RAT NEST', 'keep out!'], 6, -Math.PI / 2);

  /* ---- Sludge Works: belts over hot sludge ---- */
  boxRoom(66, 122, -28, 28, 30, { w: [0] }, TX.tin, TX.muck); soupFlat(new THREE.PlaneGeometry(11, 56), 71.5, 0); block(77.6, 0, 0, 1.4, 1.5, 56, TX.hazard, { tile: 3 });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TX.muck })); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 7); m.position.set(100, 0.45, 0); World.group.add(m); W.hot = [78.3, 122, -28, 28];
    W.movers.push({ update: () => { if (Math.random() < 0.12 && Player.pos.x > 60) puff(rand(80, 120), 0.6, rand(-26, 26), 0xc08a3c, 2, 3); } }); }
  const belt = (x, z, w, d, y, bx, bz) => {
    const s = block(x, y - 0.8, z, w, 0.8, d, null); s.belt = { x: bx, z: bz }; paint(boxGeo(w, 0.78, d, 0, 0.6), 0x6a6e74, x, y - 0.45, z); const m = new THREE.Mesh(new THREE.PlaneGeometry(bx ? d : w, bx ? w : d).rotateX(-Math.PI / 2).rotateY(bx ? (bx > 0 ? -Math.PI / 2 : Math.PI / 2) : bz > 0 ? Math.PI : 0), mat(TX.belt)), uv = m.geometry.attributes.uv, L = bx ? w : d, C = bx ? d : w; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(C / 3), uv.getY(i) * Math.round(L / 3)); m.position.set(x, y + 0.01, z); World.group.add(m);
    for (const k of [-0.42, 0.42]) paint(boxGeo(0.7, y - 0.6, 0.7, 0), 0x55595e, x + (bx ? w * k : 0), (y - 0.6) / 2, z + (bx ? 0 : d * k)); return s;
  };
  const plat = (x, z, w, d, y) => { block(x, y - 0.7, z, w, 0.7, d, TX.hazard, { tile: 3 }); paint(new THREE.CylinderGeometry(0.7, 0.9, y - 0.7, 8), 0x6a5a48, x, (y - 0.7) / 2, z); };
  belt(86.5, 0, 13, 8, 2.8, -3.5, 0); belt(98.5, -7, 6, 17, 4, 0, 3); belt(102, -23.2, 17, 8, 6.4, 3.5, 0); plat(116, -22, 6, 9, 8); belt(116, -4, 6, 20, 9.4, 0, -4); plat(113.5, 17, 14, 13, 11.6); plat(100, 20, 4.5, 4.5, 8.4); plat(91, 20, 4.5, 4.5, 5.6); plat(83, 18, 4.5, 4.5, 3.2);
  addValve(117, 11.6, 21, Math.PI);
  for (const [x, z] of [[88, -14], [88, 12], [106, -10], [110, 10]]) lampAt(x, 28, z, 15); sign(66.4, 17, 0, ['SLUDGE WORKS', 'no swimming!'], 6, Math.PI / 2);
  for (const z of [-20, 12]) { beam([78, 24, z], [121, 24, z], 1.5, TX.rust); beam([100, 24, z], [100, 30, z], 1, TX.rust); }

  /* ---- the Deep ---- */
  roundWall(D.x, D.z, D.r, 0, D.top, [{ a: Math.PI, r: SW.pipeR, cy: SW.pipeY }, { a: -Math.PI / 2, r: SW.pipeR, cy: SW.pipeY }, { a: Math.atan2(36.5, 14), r: 7.5, cy: 10.5 }]); disc(D.x, 0, D.z, D.r, TX.sewer, D.pool); roundWall(D.x, D.z, D.pool, D.floor, 0); disc(D.x, D.floor, D.z, D.pool, TX.muck); disc(D.x, D.top, D.z, D.r, TX.sewer, 0, true);
  soupFlat(new THREE.CircleGeometry(D.r + 0.3, 56), D.x, D.z);
  for (const y of [18, 32]) { const g = new THREE.TorusGeometry(D.r - 0.1, 0.7, 5, 52); g.rotateX(Math.PI / 2); deco(g, TX.rust, D.x, y, D.z); }
  for (let i = 0; i < 7; i++) lampAt(D.x + Math.sin(i * 0.9 + 0.5) * 33, 19, D.z + Math.cos(i * 0.9 + 0.5) * 33, 15);
  for (let i = 0; i < 20; i++) { const a = srand() * 6.28; paint(boxGeo(0.8 + srand(), 8 + srand() * 10, 0.15, 0), srand() > 0.5 ? 0x6e4a18 : 0x7f8f24, D.x + Math.sin(a) * (D.r - 0.15), 24 + srand() * 12, D.z + Math.cos(a) * (D.r - 0.15), a); }
  // the floating deck
  { const g = W.deck = { x0: D.x - D.deck, x1: D.x + D.deck, z0: D.z - D.deck, z1: D.z + D.deck, y0: 0.2, y1: D.deckY }; W.solids.push(g); g.mesh = new THREE.Group(); g.mesh.position.set(D.x, D.deckY, D.z); const top = new THREE.Mesh(boxGeo(20, 1.4, 20, 5), vmat(TX.wood)); top.position.y = -0.7; g.mesh.add(top); for (const s of [-1, 1]) for (const k of [-1, 1]) { const b = new THREE.Mesh(CYL(1, 1, 5, 9), mat(TX.blue)); b.rotation.z = Math.PI / 2; b.position.set(s * 6, -1.4, k * 7.5); g.mesh.add(b); } W.group.add(g.mesh); }
  // broken pipe ledges on the way down, with bubble vents on two of them
  for (const [x, z, y] of [[17, 88, -14], [-17, 105, -22], [13, 112, -30], [-12, 89, -37]]) { block(x, y - 1, z, 15, 1, 10, TX.rust, { tile: 4 }); const g = new THREE.CylinderGeometry(1.5, 1.5, 15, 10); g.rotateZ(Math.PI / 2); deco(g, TX.tin, x, y - 1.6, z); }
  for (const [x, y, z] of [[-20, -22, 105], [-13, -37, 88]]) {
    W.vents.push({ x, y, z }); paint(new THREE.CylinderGeometry(0.6, 0.9, 0.6, 9), 0x4a4e44, x, y + 0.3, z); halo(x, y + 1, z, 5, 0xbdf6ff, 0.5);
    W.movers.push({ update: () => { if (Player.pos.z > 60 && Player.pos.y < 2 && Math.random() < 0.3) { const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.position.set(x + rand(-0.6, 0.6), y + 0.8, z + rand(-0.6, 0.6)); W.group.add(m); W.effects.push({ m, v: new V3(rand(-0.4, 0.4), 4, rand(-0.4, 0.4)), life: 1.5, gravity: 0 }); } } });
  }
  // the drain: rumbles, then blows
  { const g = new THREE.CylinderGeometry(4, 4.6, 1, 16); deco(g, TX.tin, D.x, D.floor + 0.5, D.z); for (let i = -3; i <= 3; i++) paint(boxGeo(0.3, 0.2, 7, 0), 0x14180c, D.x + i, D.floor + 1.05, D.z); W.solids.push({ x0: D.x - 4, x1: D.x + 4, z0: D.z - 4, z1: D.z + 4, y0: D.floor, y1: D.floor + 1 });
    let was = 0; W.movers.push({ update: t => { if (Player.pos.z < 60 || Player.pos.y > -4 || Game.state === 'title') return; const s = surge(t), k = t % 6; if (k > 2.6 && was <= 2.6) Sound.rumble(); was = k; const n = s > 0 ? 3 : Math.random() < 0.15 ? 1 : 0; for (let i = 0; i < n; i++) { const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * 26, m = new THREE.Mesh(bubbleGeo, bubbleMat); m.position.set(D.x + Math.sin(a) * r, Math.max(D.floor + 1, Player.pos.y - rand(4, 16)), D.z + Math.cos(a) * r); W.group.add(m); W.effects.push({ m, v: new V3(0, s > 0 ? 22 : 4, 0), life: 1, gravity: 0 }); } } }); }
  addStar(7, D.x, D.floor + 3, D.z); halo(D.x, D.floor + 3, D.z, 12, 0xffe060, 0.55);
  for (const [x, z] of [[-13, 118], [15, 76], [22, 104]]) W.feelers.push({ x: D.x + x, z, arm: new Arm(84, 1.3, 0.5) });
  sign(0, 17, 26.6, ['THE DEEP', 'BEWARE OF SQUID'], 6, Math.PI);

  /* ---- the Big Flush ---- */
  { const { pts, N: n, half, y } = FLUSH, cols = 8, pos = [], uv = [], col = [], at = (i, c) => { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), u = (c / cols * 2 - 1) * half, open = inRange(FLUSH.open, i / n); return [p.x - (b.z - a.z) / l * u, y(i / n) + (open ? 0.05 : 0.15) * u * u, p.z + (b.x - a.x) / l * u]; };
    for (let i = 0; i < n; i += 2) { const j = Math.min(n, i + 2); if (inRange(FLUSH.gaps, (i + 1) / n)) continue; for (let c = 0; c < cols; c++) { const v = [at(i, c), at(i, c + 1), at(j, c + 1), at(j, c)], t = [[c / 3, i / 7], [(c + 1) / 3, i / 7], [(c + 1) / 3, j / 7], [c / 3, j / 7]], e = c === 0 || c === cols - 1 ? 0.7 : 1; for (const k of [0, 2, 1, 0, 3, 2]) { pos.push(...v[k]); uv.push(...t[k]); col.push(e, e, e); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TX.muck, vertexColors: true, side: THREE.DoubleSide, emissive: 0x3a2208 })); m.frustumCulled = false; W.group.add(m);
    for (let i = 12; i < n - 6; i += 24) { const p = pts[i], h = y(i / n); paint(new THREE.CylinderGeometry(0.8, 1.1, h + 12, 8), 0x5a5444, p.x, (h - 12) / 2 - 0.5, p.z); if (i % 48 === 12) { const o = at(i, i % 96 === 12 ? 0 : cols); paint(boxGeo(0.25, 5, 0.25, 0), 0x3a3c36, o[0], o[1] + 2, o[2]); lampAt(o[0], o[1] + 4.6, o[2], 12); } }
    for (const [a] of FLUSH.gaps) { const i = Math.round((a - 0.035) * n); for (const c of [0, cols]) { const o = at(i, c); paint(boxGeo(0.25, 4, 0.25, 0), 0x3a3c36, o[0], o[1] + 1.5, o[2]); } const p = pts[i], q = pts[i + 2]; sign(p.x, y(i / n) + 5.4, p.z, ['JUMP!'], 4.4, Math.atan2(p.x - q.x, p.z - q.z)); }
    for (const f of [0.08, 0.13, 0.18, 0.23, 0.28, 0.34, 0.37, 0.39, 0.435, 0.48, 0.53, 0.57, 0.63, 0.66, 0.69, 0.74, 0.8, 0.85, 0.89, 0.924]) { const i = Math.round(f * n), gap = inRange(FLUSH.gaps, f), o = at(i, 4 + (gap ? 0 : Math.round(Math.sin(f * 40) * 1.6))); addCap(o[0], o[2], o[1] + (gap ? 3 : 0.8)); }
    const e = Math.round(0.985 * n), o = at(e, 4); addStar(8, o[0], o[1] + 1.4, o[2]); halo(o[0], o[1] + 1.4, o[2], 9, 0xffe060, 0.5);
    flushRoom(); }

  /* ---- caps and cans ---- */
  capLine(4.7, -31, 4.7, -41, 3, 2.3); capLine(-4.7, -51, -4.7, -61, 3, 2.3); capLine(-31, 4.7, -41, 4.7, 3, 2.3); capLine(-51, -4.7, -59, -4.7, 3, 2.3); capLine(31, -4.7, 41, -4.7, 3, 2.3); capLine(51, 4.7, 59, 4.7, 3, 2.3); capLine(4.7, 32, 4.7, 40, 3, 2.3); capLine(-4.7, 47, -4.7, 57, 3, 2.3);
  capLine(-89.3, 40, -89.3, 52, 3, 2.3); capLine(-98.7, 65, -98.7, 75, 3, 2.3); capLine(-68, 93.3, -56, 93.3, 3, 2.3);
  capRing(0, 0, 9, 6, -5); capLine(24, -84, 26, -103, 3, 6.6, 9.6); capLine(82, 0, 91, 0, 4, 3.6); capLine(96, -23, 108, -23, 3, 7.2); capLine(116, 3, 116, -11, 3, 10.2);
  capLine(14, 88, 20, 88, 3, -13); capLine(-14, 107, -20, 107, 3, -21); capLine(10, 112, 16, 112, 3, -29);
  for (const [a, h] of [[0.78, 1.7], [2.36, 2.6], [3.93, 1.7], [5.5, 2.6]]) addCan(Math.sin(a) * 19.5, Math.cos(a) * 19.5, h);
  for (const [x, z, y] of [[-29.4, -82, 3.4], [12, -112, 11.6], [-29, -99, 7], [-87, -24, 1.5], [-71, 20, 1.5], [-118, 22, 1.5], [100, 20, 8.4], [118, -24, 8], [83, 18, 3.2], [-12, 0, J.deck], [0, -11, J.deck]]) addCan(x, z, y);

  /* ---- enemies ---- */
  const A = W.enemies;
  for (const [x, z] of [[-87, -8], [-89, -14], [-85, -18], [-106, 4], [-101, 6], [-104, 0], [-108, -20], [-118, -14], [-92, 20], [-94, 50], [-92, 56], [-96, 61], [3, -44], [-3, -47], [0, -52]]) A.push(new SewerRat(x, z, 0));
  for (const [x, z, y] of [[88, 0, 2.8], [104, -23, 6.4], [111, 14, 11.6], [72, 14, 0], [72, -16, 0], [44, 3, 0], [-3, 50, 0], [-70, 98, 0], [-19.5 * 0.7, -19.5 * 0.7 + 6, 0], [17, 8, 0]]) A.push(new Poop(x, z, y));
  for (const [x, y, z] of [[-27, 3.4, -78.5], [-28, 7, -96], [-18, 10.6, -113], [28, 8.6, -103], [114, 11.6, 12.5]]) A.push(new PottyMouth(x, y, z));
  W.boss = new Squid(); A.push(W.boss); buildRace();
  floaters();
  if (stars[5]) { W.valves.forEach(v => turnValve(v, true)); W.tube.set(1); addStar(5, -10.5, J.deck + 1.7, 0); }
  flushStatics();
}
