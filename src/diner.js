/* =====================================================================
   DANTE'S DINER: a truck stop in a lake of lava.
   One round highway. By the four stops it stands; between them it has sunk, and only the
   trucks get through. Reggie rides on their roofs: whatever carries him also carries his
   jumps, so hopping from truck to truck feels like hopping on the spot.
   ===================================================================== */
TX.lava = canvasTex(128, 128, g => { speckle(g, 128, 128, '#e8480c', ['#ff6a10', '#d83808', '#ff8418'], 500, 7);
  for (let i = 0; i < 34; i++) { const x = srand() * 128, y = srand() * 128, r = 6 + srand() * 10; for (const a of [-128, 0, 128]) for (const b of [-128, 0, 128]) { g.fillStyle = '#7a1c0c'; g.beginPath(); for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283, R = r * (0.7 + 0.3 * Math.sin(k * 2.7 + i)); g.lineTo(x + a + Math.cos(q) * R, y + b + Math.sin(q) * R * 0.7); } g.fill(); g.strokeStyle = '#ffc02c'; g.lineWidth = 1.6; g.stroke(); } } });
TX.basalt = canvasTex(64, 64, g => { speckle(g, 64, 64, '#4a3434', ['#3a2828', '#5e4442', '#6c4e48', '#2c2022'], 620, 4); g.strokeStyle = '#c8501c'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { let x = srand() * 64, y = srand() * 64; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += srand() * 10 - 5, y += srand() * 10 - 5); g.stroke(); } });
TX.checks = canvasTex(32, 32, g => { g.fillStyle = '#e8dcc8'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#b02a20'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); });
TX.tar = canvasTex(64, 64, g => { speckle(g, 64, 64, '#4c464c', ['#423c42', '#585258', '#38323a'], 600, 2); g.strokeStyle = '#241e24'; for (let i = 0; i < 5; i++) { let x = srand() * 64, y = srand() * 64; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += srand() * 14 - 7, y += srand() * 14 - 7); g.stroke(); } });
const hellSky = canvasTex(64, 256, g => { const q = g.createLinearGradient(0, 0, 0, 145); q.addColorStop(0, '#14060e'); q.addColorStop(0.5, '#4a0e18'); q.addColorStop(0.8, '#a82c14'); q.addColorStop(1, '#ff8a28'); g.fillStyle = q; g.fillRect(0, 0, 64, 256); });
const neonLabel = (lines, w, h, bg, fg, glow) => canvasTex(w * 32, h * 32, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w * 32, h * 32); } g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((l, i) => { let s = h * 32 / n * 0.8; g.font = '900 ' + s + 'px Impact, sans-serif'; while (g.measureText(l).width > w * 29) { s--; g.font = '900 ' + s + 'px Impact, sans-serif'; } g.fillStyle = Array.isArray(fg) ? fg[i % fg.length] : fg; if (glow) { g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.fillText(l, w * 16, (i + 0.52) * h * 32 / n); g.shadowBlur = 0; } g.fillText(l, w * 16, (i + 0.52) * h * 32 / n); }); }, false);

/* ---------- building things: loose coloured pieces, melted into one or two meshes ---------- */
const LIT = vmat(TX.plain), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
function bit(geo, col, x, y, z, p, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, LIT); m.userData.col = col; m.position.set(x, y, z); m.rotation.set(rx, ry, rz); p.add(m); return m; }
function lit(geo, col, x, y, z, p, rx, ry, rz) { const m = bit(geo, col, x, y, z, p, rx, ry, rz); m.material = GLOW; return m; }
const nest = (x, y, z, ry = 0, p = World.group) => { const g = pivot(x, y, z, p); g.rotation.y = ry; return g; };
function melt(T) {
  T.updateWorldMatrix(true, true); const inv = T.matrixWorld.clone().invert(), by = new Map(), gone = [], c = new THREE.Color();
  T.traverse(o => { if (!o.isMesh || o.userData.live) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g.attributes.position.count; g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!g.attributes.color) { c.set(o.userData.col === undefined ? 0xffffff : o.userData.col); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); gone.push(o); });
  for (const o of gone) { o.parent.remove(o); o.geometry.dispose(); }
  for (const [m, l] of by) { T.add(new THREE.Mesh(THREE.mergeGeometries(l), m)); l.forEach(g => g.dispose()); } return T;
}
const neonBoard = (lines, w, h, bg, fg, x, y, z, p, ry = 0, glow = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: neonLabel(lines, Math.min(12, w), Math.min(12, w) * h / w, bg, fg, glow), transparent: !bg, fog: false })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };
const shine = (x, y, z, s, c, o, p) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o })); q.position.set(x, y, z); q.scale.setScalar(s); p.add(q); return q; };
const fire = (x, y, z, s, p) => { lit(CONE(0.5 * s, 1.7 * s, 7), 0xff5a10, x, y + 0.7 * s, z, p); lit(CONE(0.28 * s, 1.1 * s, 6), 0xffd840, x, y + 0.45 * s, z + 0.24 * s, p); };
const scowl = (p, y, z, s) => { for (const k of [-1, 1]) { bit(BOX(0.24 * s, 0.26 * s, 0.08 * s), 0xffffff, k * 0.2 * s, y, z, p); bit(BOX(0.1 * s, 0.13 * s, 0.06 * s), 0x141014, k * 0.16 * s, y - 0.03 * s, z + 0.05 * s, p); bit(BOX(0.36 * s, 0.1 * s, 0.12 * s), 0x141014, k * 0.21 * s, y + 0.17 * s, z + 0.05 * s, p, 0, 0, k * 0.5); } };
// a box that is there both for the eye and for the feet. T may only be turned by quarters
function slabIn(T, col, x, y, z, w, h, d, o = {}) {
  if (col !== null) (o.glow ? lit : bit)(BOX(w, h, d), col, x, y + h / 2, z, T);
  if (o.ghost) return null; const a = T.rotation.y, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), X = T.position.x + x * c + z * s, Z = T.position.z - x * s + z * c, W = c ? w : d, D = c ? d : w, Y = T.position.y + y;
  const q = { x0: X - W / 2, x1: X + W / 2, z0: Z - D / 2, z1: Z + D / 2, y0: Y, y1: Y + h, noCam: !!o.noCam, grind: col !== null && o.grind !== false }; World.solids.push(q); return q;
}

/* ---------- the lay of the land ---------- */
const DN = { R: 120, half: 13, curb: 1.2, lava: -1.2, stop: 0.42, fade: 0.24, isles: [] };   // road radius, half its width, the lava's level
const swing = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p.x; p.x = x * c + p.z * s; p.z = p.z * c - x * s; };
const quarterOff = a => Math.abs(((a / 1.5708) % 1 + 1.5) % 1 - 0.5) * 1.5708;                // how far round from the closest stop
const roadY = a => -3 * smooth((quarterOff(a) - DN.stop) / DN.fade);
const ringSpot = (a, u = 0) => ({ x: Math.sin(a) * (DN.R + u), y: roadY(a), z: Math.cos(a) * (DN.R + u) });
const isleEdge = (i, a) => i.r * (1 + 0.05 * Math.sin(a * 5 + i.x) + 0.03 * Math.sin(a * 11 + i.z));
function dinerGround(x, z) {
  const r = Math.hypot(x, z), u = Math.abs(r - DN.R), a = Math.atan2(x, z); let y = -7;
  for (const i of DN.isles) { const dx = x - i.x, dz = z - i.z, d = Math.hypot(dx, dz); if (d < i.r * 1.09 && d < isleEdge(i, Math.atan2(dx, dz))) { y = 0; break; } }
  if (Math.abs(x) < 6 && z > 40 && z < 110) y = 0;                                           // the way over to the diner
  if (u < DN.half) return roadY(a); if (u < DN.half + DN.curb) return Math.max(y, roadY(a) + (quarterOff(a) < 0.3 ? 0 : 0.4)); return y;
}
function highway() {
  const ch = new Map(), n = 288, W = DN.half, C = DN.curb;
  const put = (o, p, nx, ny, nz, u, v, c) => { o.pos.push(p[0], p[1], p[2]); o.nor.push(nx, ny, nz); o.uv.push(u, v); o.col.push(c, c, c); };
  for (let i = 0; i < n; i++) {
    const A = i / n * 6.28319, B = (i + 1) / n * 6.28319, P = (a, r, y) => [Math.sin(a) * r, roadY(a) + y, Math.cos(a) * r], L = a => a * DN.R / 8, k = i / 24 | 0;
    const strip = (tex, r0, r1, y, c) => { const o = chunkOf(ch, tex, k); for (const [a, r] of [[A, r0], [A, r1], [B, r1], [A, r0], [B, r1], [B, r0]]) put(o, P(a, r, y), 0, 1, 0, L(a), r / 8, c); };
    const face = (r, y0, y1, d) => { const o = chunkOf(ch, TX.concrete, k), q = [[A, y0], [A, y1], [B, y1], [A, y0], [B, y1], [B, y0]]; for (const [a, y] of d < 0 ? q : q.reverse()) put(o, P(a, r, y), Math.sin(a) * d, 0, Math.cos(a) * d, L(a), y / 3, 0.75); };
    strip(TX.tar, DN.R - W, DN.R + W, 0, 1); if (i % 4 < 2) strip(TX.plain, DN.R - 0.35, DN.R + 0.35, 0.05, 1);
    const h = quarterOff((A + B) / 2) < 0.3 ? 0.03 : 0.4;
    strip(TX.concrete, DN.R + W, DN.R + W + C, h, 0.85); strip(TX.concrete, DN.R - W - C, DN.R - W, h, 0.85); face(DN.R + W, 0, h, -1); face(DN.R - W, 0, h, 1); face(DN.R + W + C, -6, h, 1); face(DN.R - W - C, -6, h, -1);
  }
  groundMeshes(ch);
}
function isle(x, z, r) {
  const i = { x, z, r }; DN.isles.push(i); const N = Math.max(14, Math.min(48, r * 1.4 | 0)), o = { pos: [], nor: [], uv: [], col: [] }, put = (p, nx, ny, nz, u, v, c) => { o.pos.push(...p); o.nor.push(nx, ny, nz); o.uv.push(u, v); o.col.push(c, c, c); };
  for (let k = 0; k < N; k++) { const a = k / N * 6.28319, b = (k + 1) / N * 6.28319, P = (q, m, y) => [x + Math.sin(q) * isleEdge(i, q) * m, y, z + Math.cos(q) * isleEdge(i, q) * m];
    for (const p of [[x, -0.05, z], P(a, 1, -0.05), P(b, 1, -0.05)]) put(p, 0, 1, 0, p[0] / 8, p[2] / 8, 1);
    const w = 1 + 3 / r, s = [P(a, 1, -0.05), P(a, w, -4), P(b, w, -4), P(a, 1, -0.05), P(b, w, -4), P(b, 1, -0.05)]; s.forEach((p, j) => { const q = j === 0 || j === 1 || j === 3 ? a : b; put(p, Math.sin(q) * 0.9, 0.45, Math.cos(q) * 0.9, q * r / 8, p[1] / 6, 0.7); }); }
  const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', o.pos, 3], ['normal', o.nor, 3], ['uv', o.uv, 2], ['color', o.col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); addStatic(g, vmat(TX.basalt)); return i;
}
const deadTree = (x, z, s) => { const T = nest(x, 0, z, x); T.scale.setScalar(s); bit(CYL(0.35, 0.7, 7, 6), 0x2a1a1c, 0, 3.5, 0, T); for (const [a, h] of [[0, 5], [2, 6], [4, 4]]) { const b = nest(0, h, 0, a, T); bit(CYL(0.1, 0.28, 3.6, 5), 0x2a1a1c, 0, 1.2, 1.1, b, 0.8); } melt(T); };

/* ---------- trucks: nose along +z, a roof you can run on ---------- */
const LOADS = [
  { col: 0xb8281c, text: ['HELL-MART'], bg: '#e8dcc8', fg: '#c02418' }, { col: 0x28707a, text: ['BRIMSTONE BROS', 'MOVING CO.'], bg: '#1c4a54', fg: '#ffd060' },
  { col: 0x6a3a8a, text: ['SINNERS FREIGHT'], bg: '#38204a', fg: '#ff9050' }, { col: 0xd88a20, text: ['LUCKY 13', 'FROZEN PEAS'], bg: '#f4e6c0', fg: '#2a6a34' }, { col: 0x3a3a44, tank: true, text: ['DANGER', 'HOT SAUCE'], bg: '#b81c10', fg: '#ffe040' }];
const RIG = { col: 0x5a1018, box: 0x5a4448, boss: true, text: ['HIGHWAY TO ME'], bg: '#1c0a10', fg: '#ff5030' };
function semi(o) {
  const T = new THREE.Group(), chrome = 0xc8ccd4, wheel = (x, z, r = 1.9) => { bit(CYL(r, r, 1.3, 12), 0x2a2628, x, r, z, T, 0, 0, 1.5708); bit(CYL(r * 0.6, r * 0.6, 1.45, 8), 0xa0a0a8, x, r, z, T, 0, 0, 1.5708); for (let k = 0; k < 6; k++) { const a = k * 1.0472; bit(BOX(1.3, 0.45, 0.45), 0x7a7a84, x, r + Math.sin(a) * r, z + Math.cos(a) * r, T, -a); } };
  for (const s of [-2.9, 2.9]) for (const z of [-13.5, -9.4, 5.2, 13.6]) wheel(s, z);
  bit(BOX(5, 0.8, 30), 0x3a3236, 0, 2.7, -1, T);
  if (o.tank) { bit(CYL(3.2, 3.2, 20, 14), chrome, 0, 6, -6.6, T, 1.5708); for (const z of [-15, -6.6, 2]) bit(CYL(3.35, 3.35, 0.6, 14), 0xb02a20, 0, 6, z, T, 1.5708); for (let z = -16; z < 3; z += 2) bit(BOX(3.6, 0.35, 1), (z / 2) % 2 ? 0xf0b020 : 0x2a2420, 0, 9.18, z + 0.4, T); for (const s of [-1, 1]) neonBoard(o.text, 9, 2.4, o.bg, o.fg, s * 3.4, 6, -6.6, T, s * 1.5708, false); }
  else { bit(BOX(6.5, 6.2, 21), o.box || 0xb8bcc0, 0, 6.3, -6.8, T); for (const y of [3.3, 9.35]) bit(BOX(6.8, 0.5, 21.2), o.col, 0, y, -6.8, T); for (let z = -16.5; z < 3.5; z += 2) { bit(BOX(6.6, 0.12, 0.35), 0xc8ccd4, 0, 9.56, z, T); bit(BOX(6.62, 5.6, 0.25), 0x8a8e94, 0, 6.3, z + 1, T); } for (const s of [-1, 1]) { neonBoard(o.text, 15, 3.8, o.bg, o.fg, s * 3.36, 6.3, -6.8, T, s * 1.5708, false); for (let z = -16; z < 4; z += 4) lit(BOX(0.2, 0.35, 0.5), 0xffb030, s * 3.42, 9.35, z, T); } for (let i = 0; i < 6; i++) bit(BOX(6, 0.5, 0.14), i % 2 ? 0x2a2420 : 0xf0b020, 0, 3.8 + i * 0.95, -17.32, T); }
  bit(BOX(6, 6, 5), o.col, 0, 5.9, 7.2, T); bit(BOX(6.2, 0.5, 5.4), chrome, 0, 9.1, 7.3, T); bit(BOX(5.2, 2.2, 0.2), 0x2a3c4c, 0, 7.3, 9.75, T); for (const s of [-1, 1]) bit(BOX(0.2, 2, 2.4), 0x2a3c4c, s * 3.05, 7.3, 8, T);
  bit(BOX(4.8, 3.6, 6), o.col, 0, 4.6, 12.4, T); bit(BOX(5, 0.35, 6.2), chrome, 0, 6.45, 12.4, T); bit(BOX(4, 3.2, 0.4), 0x241c20, 0, 4.5, 15.5, T); bit(BOX(7, 1.1, 0.8), chrome, 0, 2.1, 16, T);
  for (const s of [-1, 1]) { bit(BOX(1.5, 1.2, 4.4), o.col, s * 3, 4, 13.6, T); lit(BOX(o.boss ? 1.6 : 1.1, o.boss ? 1.4 : 0.9, 0.3), o.boss ? 0xffe030 : 0xfff0a0, s * 3, 4.1, 15.95, T); bit(CYL(0.35, 0.35, 8, 8), chrome, s * 3.5, 8, 4.5, T); fire(s * 3.5, 11.9, 4.5, o.boss ? 1.8 : 0.9, T); }
  shine(0, 4.1, 16.4, 11, 0xffd870, 0.4, T);
  if (!o.boss) for (let i = -1.5; i < 2; i += 0.6) bit(BOX(0.2, 3, 0.2), chrome, i, 4.5, 15.75, T);
  else {
    for (let i = -3; i <= 3; i++) { bit(CONE(0.36, 1.3, 4), 0xfff6e0, i * 0.62, 5.5, 15.9, T, Math.PI); bit(CONE(0.36, 1.2, 4), 0xfff6e0, i * 0.62 + 0.3, 3.4, 15.9, T); bit(CONE(0.45, 1.6, 4), chrome, i * 1.25, 2, 17.5, T, 1.5708); }
    for (const s of [-1, 1]) { bit(BOX(2.2, 0.7, 0.7), 0x1c1216, s * 3, 4.95, 16, T, 0, 0, s * 0.42); for (const [dx, dy, r, l, rz] of [[1, 0.5, 0.95, 2.6, -1.1], [2.6, 2, 0.7, 2.6, -0.45], [2.9, 4, 0.42, 2.2, 0.15]]) bit(CYL(r * 0.72, r, l, 8), 0xf0e4c8, s * (2.6 + dx), 9.6 + dy, 8, T, 0, 0, s * rz); bit(CYL(0.55, 0.55, 5, 8), chrome, s * 1.5, 6.9, 12.4, T, 1.5708); }
    bit(BOX(2.6, 1.2, 3.6), 0x4a4450, 0, 6.9, 12.4, T); bit(BOX(8.6, 1.6, 1), chrome, 0, 2, 16.5, T);
  }
  return melt(T);
}
// what the feet find: the long roof with the cab on the end of it, and the hood in front
const semiBoxes = (spin, o) => [{ hw: 3.35, l0: -17.4, l1: 9.9, top: 9.6 }, { hw: 2.9, l0: 9.9, l1: o.boss ? 15.6 : 15.5, top: o.boss ? 7.4 : 6.6 }].concat([]).map(b => ({ rot: true, spin, noCam: true, ...b, y0: 0, y1: b.top, x0: 0, x1: 0, z0: 0, z1: 0, cx: 0, cz: 0, c: 1, s: 0 }));
function setSemi(t, a) { // put a truck somewhere on the ring and remember how far it turned
  t.da = angDiff(a, t.a); t.a = a; const R = DN.R + t.u; t.y = (roadY(a - 0.07) + roadY(a) + roadY(a + 0.07)) / 3; t.x = Math.sin(a) * R; t.z = Math.cos(a) * R; t.yaw = a + 1.5708; t.g.position.set(t.x, t.y, t.z); t.g.rotation.y = t.yaw;
  for (const b of t.boxes) { turnSolid(b, t.x, t.z, t.yaw); b.y0 = t.y; b.y1 = t.y + b.top; }
}
const inTruck = (t, p) => { const dx = p.x - t.x, dz = p.z - t.z, c = Math.cos(t.yaw), s = Math.sin(t.yaw); return [dx * c - dz * s, dx * s + dz * c, p.y - t.y]; };   // [across, along, up]
const RATE = 0.1, pace = p => p - 0.075 * Math.sin(4 * p);                                      // everyone slows down by the stops
function traffic(dt) {
  const W = World, F = W.flow; F.rushT -= dt;
  if (!F.rush && F.rushT <= 0 && !(W.rig && W.rig.busy())) { F.rush = 11; HUD.toast('RUSH HOUR! Everybody floor it!', 2.5); honk(0); honk(0.45); } else if (F.rush) { F.rush = Math.max(0, F.rush - dt); if (!F.rush) F.rushT = 48; }
  F.v += ((F.rush ? 1.55 : 1) - F.v) * Math.min(1, 1.5 * dt); F.p += RATE * F.v * dt;
  for (const t of W.trucks) { setSemi(t, pace(F.p + t.off)); if (t.hot) { t.hotT += dt; const q = t.hotT % 3.4, on = q > 2.1; t.burn = on; t.hot.visible = q > 1.6; t.hot.scale.set(1, on ? 1 + Math.sin(q * 40) * 0.12 : 0.25, 1); } }
  W.rig.move(dt); { const d = clamp(W.signsDown + (W.rig.busy() ? dt : -dt) * 0.5, 0, 1); if (d !== W.signsDown) { W.signsDown = d; for (const b of W.bars) { b.T.position.y = -36 * d * d; b.T.visible = d < 1; } } }   // one thing at a time: no signs while he is after you
  for (const f of W.follow) { const t = f.t; f.m.position.x = t.x + Math.sin(t.yaw) * f.l; f.m.position.z = t.z + Math.cos(t.yaw) * f.l; if (f.star) { f.star.y = t.y + f.h; lidHop(f, dt); } else f.m.position.y = t.y + f.h + Math.sin(Game.time * 2.4) * 0.15; }
}
const honk = d => { Sound.tone(233, 233, 0.38, 'sawtooth', 0.16, d); Sound.tone(294, 294, 0.38, 'sawtooth', 0.14, d); Sound.tone(117, 117, 0.38, 'square', 0.1, d); };
// carried round the bend, on the roof and in the air above it
function rideSpin(P, grounded) {
  if (grounded) P.drift = P.ground && P.ground.spin || null;
  const t = P.drift; if (!t) return; if (t.carry) t.carry(P.pos); else if (t.da) swing(P.pos, t.da); if (!t.da) return; swing(P.vel, t.da); if (P.wallN && P.state === 'wall') swing(P.wallN, t.da); P.yaw += t.da; P.skidYaw += t.da; Cam.yaw += t.da;
}
// a star that has to come along: he is on a truck
function starAtHand(i, msg) {
  const P = Player, t = P.drift || (P.ground && P.ground.spin); if (!t) return World.enemyStar(i, P.pos.x, P.pos.y + 3.2, P.pos.z, msg);
  const at = t === World.rig ? World.rig.t || nearTruck(t.a) : t; World.enemyStar(i, at.x, at.y + 12, at.z, msg); const s = World.stars[World.stars.length - 1]; World.follow.push({ t: at, m: s.m, star: s, l: clamp(inTruck(at, P.pos)[1], -13, 3), h: 11.8 }); goldBeam(s.m);
}
const nearTruck = a => World.trucks.reduce((b, t) => Math.abs(angDiff(t.a, a)) < Math.abs(angDiff(b.a, a)) ? t : b);
function goldBeam(m) { // a tall shaft of gold, so he can be seen from anywhere on the road
  const g = new THREE.CylinderGeometry(0.5, 1.1, 70, 10, 1, true), y = g.attributes.position, c = new Float32Array(y.count * 3); for (let i = 0; i < y.count; i++) { const k = y.getY(i) > 0 ? 0 : 1; c.set([k, k * 0.72, k * 0.2], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(0, 35, 0); const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); b.name = 'beam'; m.add(b);
}
// a lid that rides a truck comes along when he climbs onto another one
function lidHop(f, dt) {
  const P = Player, q = P.ground && P.ground.spin, t = f.t; if (!f.star.live) return;
  if (Game.state === 'play' && q && q !== t && World.trucks.includes(q)) { const l = inTruck(q, P.pos)[1]; f.t = q; f.l = l > -5 ? Math.max(-13, l - 8) : Math.min(3, l + 8); f.k = 0; f.from = f.m.position.clone(); Sound.appear(); HUD.toast('The lid hopped over to you!', 2); }
  if (f.k >= 0) { f.k += dt / 1.1; if (f.k >= 1) { f.k = undefined; return; } const k = smooth(f.k), m = f.m.position; m.x = lerp(f.from.x, m.x, k); m.z = lerp(f.from.z, m.z, k); f.star.y = lerp(f.from.y, f.star.y, k) + Math.sin(k * Math.PI) * 9; puff(m.x, f.star.y, m.z, 0xffd860, 1, 1.5); }
}

/* ---------- the peppers ---------- */
function pepperModel() {
  const T = new THREE.Group(), c = 0xff6a10; bit(SPH(0.72, 10, 8), c, 0, 0.25, 0, T).scale.y = 0.85; for (const a of [0, 2.1, 4.2]) bit(SPH(0.42, 8, 6), c, Math.cos(a) * 0.32, 0.3, Math.sin(a) * 0.32, T); bit(CONE(0.55, 1, 8), c, 0, -0.45, 0, T, Math.PI); bit(CYL(0.4, 0.55, 0.16, 7), 0x3f8a34, 0, 0.88, 0, T); bit(CYL(0.08, 0.12, 0.6, 6), 0x3f8a34, 0.08, 1.2, 0, T, 0, 0, -0.3);
  for (const q of [-1, 1]) bit(CONE(0.12, 0.35, 5), 0xfff0d0, q * 0.45, 0.95, 0.25, T, 0, 0, -q * 0.4); scowl(T, 0.28, 0.74, 0.8); return melt(T);
}
function pepper(x, y, z, t, l) { const m = pepperModel(); m.position.set(x, y, z); m.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshLambertMaterial({ vertexColors: true, map: TX.plain, emissive: 0x5a1800 }); } }); shine(0, 0.2, 0, 4.5, 0xff6a20, 0.5, m); World.group.add(m); World.slices.push({ m, live: true }); if (t) World.follow.push({ t, m, l, h: y }); }

/* ---------- things that burn ---------- */
function jet(x0, x1, z0, z1, y, h, cyc, on, phase) { // a row of flames: grumble, burn, rest
  const g = pivot(0, y, 0, World.group), nx = Math.max(1, Math.round((x1 - x0) / 1.4)), nz = Math.max(1, Math.round((z1 - z0) / 1.4)); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) fire(lerp(x0, x1, (i + 0.5) / nx), 0, lerp(z0, z1, (k + 0.5) / nz), h / 1.9, g); melt(g);
  World.jets.push({ g, x0, x1, z0, z1, y, h, cyc, on, t: phase * cyc });
}
function fireball(a, b, h, cyc, phase) { const m = pivot(a[0], -9, a[1], World.group); lit(SPH(0.85, 9, 7), 0xff6a14, 0, 0, 0, m); lit(SPH(0.6, 8, 6), 0xffe060, 0, 0.32, 0.25, m); melt(m); shine(0, 0, 0, 5, 0xff6a20, 0.5, m); World.balls2.push({ m, a, b, h, cyc, t: phase * cyc }); }
function burnings(dt, playing) {
  const P = Player, W = World;
  for (const j of W.jets) { j.t = (j.t + dt) % j.cyc; const rest = j.cyc - j.on, warn = j.t > rest - 0.55 && j.t < rest, on = j.t >= rest; j.g.visible = warn || on; j.g.scale.y = on ? 1 + Math.sin(j.t * 38) * 0.1 : 0.16 + Math.sin(j.t * 60) * 0.05;
    if (playing && on && P.pos.x > j.x0 - 0.3 && P.pos.x < j.x1 + 0.3 && P.pos.z > j.z0 - 0.3 && P.pos.z < j.z1 + 0.3 && P.pos.y > j.y - 0.5 && P.pos.y < j.y + j.h * 0.85) hurtPlayer(1, (j.x0 + j.x1) / 2, P.pos.z); }
  for (const b of W.balls2) { const was = b.t; b.t = (b.t + dt) % b.cyc; const k = b.t / 1.7; if (b.t < was && P.pos.distanceTo(b.m.position) < 40) Sound.noise(0.3, 700, 0.2); b.m.visible = k < 1; if (k < 1) { b.m.position.set(lerp(b.a[0], b.b[0], k), -2.5 + Math.sin(k * Math.PI) * b.h, lerp(b.a[1], b.b[1], k)); if (playing && Math.hypot(P.pos.x - b.m.position.x, P.pos.y + 0.7 - b.m.position.y, P.pos.z - b.m.position.z) < 1.5) hurtPlayer(1, b.m.position.x, b.m.position.z); } }
}
function lavaBurn() { // up he goes, clutching the seat of his shorts
  const P = Player, bank = dinerGround(P.pos.x, P.pos.z); if (P.pos.y < bank - 0.01 && P.pos.y > -6) P.pos.y = bank;   // the shore is solid rock: he comes up on it, never under it
  if (P.pos.y > DN.lava + 0.15 || bank > DN.lava || ['hang', 'climb', 'pole', 'handstand'].includes(P.state)) return;
  P.pos.y = DN.lava + 0.2; P.health = Math.max(0, P.health - 2); Sound.hurt(); Sound.noise(0.5, 1800, 0.5); HUD.hurt(); puff(P.pos.x, 0, P.pos.z, 0xff8020, 14, 8); puff(P.pos.x, 0.4, P.pos.z, 0x50484c, 8, 5);
  P.drift = null; P.ground = null; P.invuln = 0.8; P.vel.x *= 0.4; P.vel.z *= 0.4; P.vel.y = 24; P.set('air'); P.jumpType = 'burn'; P.airT = 0; P.coyote = 0; P.whipT = 0; P.chain = 0; World.hot = 1.4; if (P.health <= 0) Game.die('lava');
}

/* ---------- signs over the road: duck, hop, or change lanes ---------- */
function gantry(a, kind, lane) {
  const p = ringSpot(a), base = roadY(a) + 9.6, T = nest(p.x, 0, p.z, a + 1.5708), C = 0x6a5a5c, y = kind === 'hop' ? 0.1 : 1.05, top = kind === 'hop' ? 1.15 : 5.2, x0 = lane === undefined ? -13 : lane - 4.6, x1 = lane === undefined ? 13 : lane + 4.6;
  // on the road the other way round: +x across is towards the middle of the ring
  for (const e of [-15.2, 15.2]) bit(BOX(1, base + 14, 1), C, e, (base + 6) / 2 - 3, 0, T); bit(BOX(31, 1, 1), C, 0, base + 9, 0, T); const X0 = -x1, X1 = -x0, w = X1 - X0, m = (X0 + X1) / 2;
  for (const e of [X0 + 1, X1 - 1]) bit(BOX(0.4, 9 - y, 0.4), C, e, base + (9 + y) / 2, 0, T);
  if (kind === 'hop') { bit(CYL(0.52, 0.52, w, 10), 0xc8ccd4, m, base + 0.62, 0, T, 0, 0, 1.5708); for (let i = X0 + 1; i < X1; i += 2.4) lit(CYL(0.56, 0.56, 1, 10), 0xff7a18, i, base + 0.62, 0, T, 0, 0, 1.5708); neonBoard(['JUMP!'], 9, 3, '#1c5a34', '#ffffff', m, base + 6.6, -0.6, T, Math.PI, false); }
  else { bit(BOX(w, top - y, 0.6), kind === 'duck' ? 0x1c5a34 : 0x8a1c14, m, base + (top + y) / 2, 0, T); neonBoard(kind === 'duck' ? ['9TH CIRCLE  1 MI', 'DUCK!'] : ['WRONG', 'LANE'], w - 1, 3.6, kind === 'duck' ? '#1c5a34' : '#8a1c14', '#ffffff', m, base + (top + y) / 2, -0.4, T, Math.PI, false); if (kind === 'lane') bit(BOX(w, 1.6, 0.5), 0x8a1c14, m, base + 0.9, 0, T); }
  melt(T); World.bars.push({ T, a, kind, lo: x0, hi: x1, y0: base + (kind === 'lane' ? 0 : y), y1: base + top });
}
function barHits() {
  const P = Player; if (World.signsDown > 0.1 || P.pos.y < 4) return; const r = Math.hypot(P.pos.x, P.pos.z), u = r - DN.R; if (Math.abs(u) > 14) return; const a = Math.atan2(P.pos.x, P.pos.z);
  for (const b of World.bars) { if (Math.abs(angDiff(a, b.a)) * r > 0.7 || u < b.lo - 0.2 || u > b.hi + 0.2) continue; const tall = P.crouching || P.state === 'slide' || P.state === 'dive' ? 0.85 : 1.5; if (P.pos.y + tall < b.y0 || P.pos.y > b.y1 - 0.1) continue;
    const f = ringSpot(b.a + 0.02, u); if (hurtPlayer(1, f.x, f.z)) { Sound.crash(); Cam.shake = 0.3; HUD.toast(b.kind === 'duck' ? 'DUCK! (hold crouch)' : b.kind === 'hop' ? 'JUMP!' : 'WRONG LANE!', 1.2); } }
}

/* ---------- the locals ---------- */
const panGeo = (() => { const T = new THREE.Group(); bit(CYL(0.62, 0.5, 0.2, 12), 0x4a464c, 0, 0, 0, T); bit(BOX(0.16, 0.12, 1), 0x2a2628, 0, 0, -1, T); fire(0, 0.05, 0, 0.5, T); melt(T); const g = THREE.mergeGeometries(T.children.map(m => m.geometry)); g.userData.keep = true; return g; })();
const panMat = new THREE.MeshBasicMaterial({ vertexColors: true }); panMat.userData.keep = true;
class LineCook extends Enemy {
  constructor(x, z, a, b, y = 0) { // walks between a and b along z
    super(x, y, z); this.a = a; this.b = b; this.dir = 1; this.r = 0.75; this.h = 2.9; const T = this.model = new THREE.Group(), R = 0xd02a1c, B = this.body = pivot(0, 0, 0, T); T.scale.setScalar(0.95); this.legs = [];
    for (const q of [-1, 1]) { const l = pivot(q * 0.35, 0.8, 0, T); bit(loft([[-0.8, 0.2, 0.3, 0.1], [-0.68, 0.22, 0.34, 0.1], [-0.55, 0.15, 0.18], [-0.1, 0.24, 0.27], [0.1, 0.16, 0.2]], 8, 'y'), 0x2a2024, 0, 0, 0, l); melt(l); this.legs.push(l); bit(CONE(0.2, 0.75, 6), 0xf4e6c0, q * 0.55, 2.95, 0.1, B, 0, 0, -q * 0.4); }
    bit(loft([[-0.62, 0.17, 0.17], [-0.3, 0.13, 0.13], [0, 0.17, 0.17], [0.1, 0.1, 0.1]], 7, 'y'), R, -0.72, 1.72, 0.05, B, -0.35, 0, -0.5); bit(SPH(0.22), R, -1.05, 1.15, 0.27, B); bit(loft([[0.55, 0.45, 0.4], [0.72, 0.72, 0.6], [1.1, 0.86, 0.76, 0.05], [1.5, 0.72, 0.6], [1.85, 0.5, 0.42]], 10, 'y'), R, 0, 0, 0, B); bit(loft([[0.5, 0.5, 0.3, 0.38], [0.75, 0.6, 0.34, 0.44], [1.1, 0.64, 0.36, 0.5], [1.5, 0.42, 0.28, 0.4], [1.68, 0.3, 0.16, 0.36]], 9, 'y'), 0xf6f0e4, 0, 0, 0, B); bit(SPH(0.72, 12, 9), R, 0, 2.35, 0, B); scowl(B, 2.45, 0.66, 1); bit(BOX(0.8, 0.14, 0.12), 0x3a0c08, 0, 2.02, 0.66, B); for (const q of [-0.25, 0, 0.25]) bit(CONE(0.07, 0.16, 4), 0xffffff, q, 2.02, 0.74, B, Math.PI); bit(CYL(0.5, 0.45, 0.5, 10), 0xf6f0e4, 0, 3.05, 0, B); bit(SPH(0.62, 10, 7), 0xf6f0e4, 0, 3.45, 0, B).scale.y = 0.65; melt(B);
    const arm = this.arm = pivot(0.85, 1.7, 0.1, T); bit(loft([[-0.1, 0.16, 0.16], [0.3, 0.17, 0.17], [0.75, 0.13, 0.13], [0.98, 0.17, 0.17], [1.08, 0.1, 0.1]], 8, 'y'), R, 0.1, 0, 0, arm); bit(CYL(0.09, 0.09, 1.1, 6), 0x2a2628, 0.1, 1.2, 0.1, arm); bit(CYL(0.62, 0.5, 0.2, 12), 0x3a363c, 0.1, 2.1, 0.1, arm, 1.5708); fire(0.1, 1.95, 0.25, 0.5, arm); melt(arm); World.group.add(T);
  }
  sees() { if (this.distToPlayer() > 19 || Math.abs(Player.pos.y - this.pos.y) > 4.5) return false; return rayBlocked(new V3(this.pos.x, this.pos.y + 2, this.pos.z), new V3(Player.pos.x, Player.pos.y + 0.9, Player.pos.z)) >= 1; }
  think(dt) {
    const P = Player; let go = 0, arm = 0.3;
    if (this.state === 'patrol') { const tz = this.dir > 0 ? this.b : this.a; this.face(this.pos.x, tz, dt, 6); go = 1; if (!this.walk(2.2, dt) || Math.abs(tz - this.pos.z) < 0.4) this.dir *= -1; if (this.sees()) { this.set('telegraph'); Sound.aim(); } }
    else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 9); arm = -0.9 + Math.sin(this.t * 30) * 0.08; if (this.t > 0.85) { // over the shoulder and away
      const a = new V3(this.pos.x + Math.sin(this.yaw), this.pos.y + 1.5, this.pos.z + Math.cos(this.yaw)), v = new V3(P.pos.x + P.vel.x * 0.25, P.pos.y + 0.7, P.pos.z + P.vel.z * 0.25).sub(a).normalize().multiplyScalar(17), m = new THREE.Mesh(panGeo, panMat); m.position.copy(a); m.rotation.y = this.yaw; World.group.add(m); World.pellets.push({ m, v, life: 1.6, pan: true }); Sound.whip(); this.set('attack'); } }
    else if (this.state === 'attack') { arm = 1.5; if (this.t > 0.35) this.set('cooldown'); } else { this.face(P.pos.x, P.pos.z, dt, 5); if (this.t > 1.25) this.set(this.sees() ? 'telegraph' : 'patrol'); }
    this.arm.rotation.x += (arm - this.arm.rotation.x) * Math.min(1, 18 * dt); this.anim += dt * 9; this.legs.forEach((l, i) => { l.rotation.x = go * Math.sin(this.anim + i * Math.PI) * 0.6; }); this.body.position.y = go * Math.abs(Math.sin(this.anim)) * 0.08;
  }
  bump() { if (hurtPlayer(1, this.pos.x, this.pos.z)) this.set('cooldown'); else pushAway(Player.pos, this.pos, 1.2); }
}
class HotRod extends Enemy {
  constructor(x, z, yaw) {
    super(x, 0, z); this.r = 1.9; this.h = 2.3; this.yaw = this.rest = yaw; this.v = 0; const T = this.model = new THREE.Group(), B = this.body = pivot(0, 0, 0, T), K = 0x3a1c26; bit(BOX(3.4, 1.1, 7), K, 0, 1.3, 0, B); bit(BOX(3, 1.1, 2.6), K, 0, 2.3, -1.4, B); bit(BOX(2.8, 0.8, 0.1), 0x2a3c4c, 0, 2.3, -0.05, B); bit(BOX(1.4, 0.7, 1.8), 0xb0b4bc, 0, 2, 1.6, B);
    for (const s of [-1, 1]) { bit(CYL(1.05, 1.05, 0.9, 12), 0x1a1618, s * 1.9, 1.05, -2.2, B, 0, 0, 1.5708); bit(CYL(0.75, 0.75, 0.7, 12), 0x1a1618, s * 1.8, 0.75, 2.5, B, 0, 0, 1.5708); lit(BOX(0.9, 0.6, 0.2), 0xffe030, s, 1.75, 3.6, B, 0, 0, s * 0.3); fire(s * 1.9, 1.7, -0.4, 0.6, B); lit(BOX(0.1, 0.5, 4), 0xff7a18, s * 1.73, 1.4, 1, B); } for (let i = -3; i <= 3; i++) bit(CONE(0.2, 0.7, 4), 0xffffff, i * 0.42, 0.95, 3.6, B, Math.PI); melt(B); T.scale.setScalar(0.8); World.group.add(T);
  }
  think(dt) {
    const P = Player, d = this.distToPlayer(), near = Math.abs(P.pos.y - this.pos.y) < 2.5; let shake = 0;
    if (this.state === 'patrol') { const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z; if (Math.hypot(hx, hz) > 1.5) { this.face(this.home.x, this.home.z, dt, 2.5); if (!this.walk(6, dt)) this.yaw += 3 * dt; } else this.yaw = turnToward(this.yaw, this.rest, 2 * dt); if (d < 24 && near && this.t > 0.4) { this.set('telegraph'); Sound.tone(70, 170, 0.8, 'sawtooth', 0.18); } }
    else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 5); shake = 0.09; if (Math.random() < 0.4) puff(this.pos.x - Math.sin(this.yaw) * 3, 0.4, this.pos.z - Math.cos(this.yaw) * 3, 0x6a6068, 1, 3); if (this.t > 0.85) { this.set('attack'); this.v = 7; Sound.noise(0.7, 200, 0.6); } }
    else if (this.state === 'attack') { this.v = Math.min(18, this.v + 34 * dt); this.face(P.pos.x, P.pos.z, dt, 0.8); const x = this.pos.x, z = this.pos.z, ahead = groundAt(x + Math.sin(this.yaw) * 2.6, 0, z + Math.cos(this.yaw) * 2.6, 0.2).h; const ok = ahead > -0.7 && this.walk(this.v, dt); if (!ok || Math.hypot(this.pos.x - x, this.pos.z - z) < this.v * dt * 0.4) { Sound.crash(); this.set('cooldown'); } else if (this.t > 1.6) this.set('cooldown'); if (Math.random() < 0.6) puff(this.pos.x - Math.sin(this.yaw) * 3, 0.4, this.pos.z - Math.cos(this.yaw) * 3, 0xff8020, 1, 2); }
    else if (this.t > 1.5) this.set(d < 24 && near ? 'telegraph' : 'patrol');
    this.body.position.set(Math.sin(this.t * 70) * shake, Math.abs(Math.sin(this.t * 53)) * shake, 0); this.body.rotation.x = this.state === 'attack' ? -0.05 : 0;
  }
  bump() { if (this.state === 'attack' ? hurtPlayer(2, this.pos.x, this.pos.z) : false) { Player.vel.y = 11; this.set('cooldown'); } else pushAway(Player.pos, this.pos, this.r + CFG.radius); }
}
class GasPump extends Enemy { // stands still until you walk up to it, then the hose comes round
  constructor(x, z, yaw) {
    super(x, 0, z); this.r = 1; this.h = 5; this.yaw = yaw; const T = this.model = new THREE.Group(), B = this.body = pivot(0, 0, 0, T); bit(BOX(1.8, 3.8, 1.2), 0xc83020, 0, 1.9, 0, B); bit(BOX(1.9, 0.5, 1.3), 0xf0e4c8, 0, 3.9, 0, B); lit(SPH(0.75, 12, 9), 0xffe0a0, 0, 4.8, 0, B); bit(BOX(1.2, 0.8, 0.1), 0xf0e4c8, 0, 1.5, 0.62, B); scowl(B, 2.9, 0.64, 1.3); for (let i = -2; i <= 2; i++) bit(CONE(0.12, 0.35, 4), 0xffffff, i * 0.24, 1.75, 0.7, B, Math.PI); melt(B);
    const h = this.hose = pivot(0, 1.1, 0, T); for (let i = 0; i < 10; i++) bit(SPH(0.17, 6, 5), 0x1c181c, 0, Math.sin(i * 0.9) * 0.16, 0.9 + i * 0.4, h); bit(BOX(0.4, 0.4, 1), 0xb0b0b8, 0, 0, 5, h); melt(h); h.visible = false;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 5.4, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4020, transparent: true, opacity: 0.3, depthWrite: false })); this.ring.position.set(x, 0.1, z); this.ring.visible = false; World.group.add(this.ring); World.group.add(T);
  }
  think(dt) {
    const P = Player, d = this.distToPlayer(); this.hose.visible = this.state === 'attack'; this.ring.visible = this.state === 'telegraph' || this.state === 'attack';
    if (this.state === 'patrol') { if (d < 6.5 && P.pos.y < 3) { this.set('telegraph'); Sound.gargle(); } } else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 7); this.body.rotation.z = Math.sin(this.t * 40) * 0.05; this.ring.material.opacity = 0.15 + Math.abs(Math.sin(this.t * 14)) * 0.25; if (this.t > 0.75) { this.set('attack'); Sound.whip(); this.hose.rotation.y = 0; } }
    else if (this.state === 'attack') { this.body.rotation.z = 0; this.ring.material.opacity = 0.45; this.hose.rotation.y += 14 * dt; if (d < 5.5 && P.pos.y < 1.35) { const a = Math.atan2(P.pos.x - this.pos.x, P.pos.z - this.pos.z); if (Math.abs(angDiff(a, this.yaw + this.hose.rotation.y)) < 0.4) hurtPlayer(1, this.pos.x, this.pos.z); } if (this.t > 0.9) this.set('cooldown'); } else { this.body.rotation.x = Math.sin(this.t * 5) * 0.06; if (this.t > 1.7) { this.body.rotation.x = 0; this.set('patrol'); } }
  }
  kill() { super.kill(); this.ring.visible = this.hose.visible = false; puff(this.pos.x, 2, this.pos.z, 0xff7018, 16, 8); }
  bump() { pushAway(Player.pos, this.pos, 1.5); }
}

/* ---------- the Devil's rig ----------
   Comes up from behind, rams the truck you are on, and gets stuck on it. Then it is your turn. */
class DevilRig {
  constructor(x, z, yaw) {
    this.g = semi(RIG); World.group.add(this.g); this.u = -6; this.a = 0; this.da = 0; this.hp = 3; this.state = 'parked'; this.t0 = 0; this.t = null; this.invuln = 0; this.awake = false; this.dead = false; this.pos = new V3(); this.boxes = semiBoxes(this, RIG);
    const btn = this.btn = new THREE.Mesh(SPH(1.3, 14, 9), new THREE.MeshBasicMaterial({ color: 0xff3020 })); btn.position.set(0, 7.6, 12.4); btn.userData.live = true; this.g.add(btn); this.glow = shine(0, 8.4, 12.4, 7, 0xff4030, 0.8, this.g);
    Object.assign(this, { x, z, yaw, y: 0 }); this.g.position.set(x, 0, z); this.g.rotation.y = yaw; for (const b of this.boxes) { turnSolid(b, x, z, yaw); World.solids.push(b); }
  }
  busy() { return !this.dead && this.state !== 'parked'; }
  set(s) { this.state = s; this.t0 = 0; }
  wake() { if (this.state !== 'parked') return; this.set('join'); this.from = { x: this.x, z: this.z, yaw: this.yaw }; Sound.roar(); honk(0.1); honk(0.6); Cam.shake = 0.5; HUD.toast('He heard that. GET ON A TRUCK!', 3); this.solid(false); this.a = angDiff(Math.atan2(Player.pos.x, Player.pos.z) - 0.75, 0); }
  solid(on) { const S = World.solids; for (const b of this.boxes) { const i = S.indexOf(b); if (on && i < 0) S.push(b); else if (!on && i >= 0) S.splice(i, 1); } }
  prey() { const P = Player, t = P.drift || (P.ground && P.ground.spin) || null; return t && t !== this ? t : t === this ? this.t : null; }
  move(dt) {
    if (this.dead) return;
    this.t0 += dt; this.invuln -= dt; const s = this.state, R = DN.R + this.u, base = RATE * World.flow.v * (1 - 0.3 * Math.cos(4 * World.flow.p)), P = this.prey(), back = 64 / R, touch = 35.2 / R; this.da = 0;
    if (s === 'parked') { this.btn.scale.setScalar(1 + Math.sin(Game.time * 5) * 0.05); return; }
    if (s === 'join') { const k = smooth(this.t0 / 2.4); this.a += base * dt; const q = ringSpot(this.a, this.u), y = lerp(0, q.y, k); this.x = lerp(this.from.x, q.x, k); this.z = lerp(this.from.z, q.z, k); this.yaw = this.from.yaw + angDiff(this.a + 1.5708, this.from.yaw) * k; this.y = y + Math.sin(k * Math.PI) * 14; this.g.position.set(this.x, this.y, this.z); this.g.rotation.y = this.yaw; if (k >= 1) { this.solid(true); this.set('cruise'); } this.pos.set(this.x, this.y + 6, this.z); return; }
    let a = this.a;
    if (s === 'cruise') { // hang back until there is somebody to hit
      if (P) { this.t = P; this.set('telegraph'); } else if (this.t) a = this.chase(a, this.t.a + this.t.da - back, 0.3, dt); else a += base * dt;
    } else if (s === 'telegraph') {
      if (!P) this.set('cruise'); else { if (P !== this.t && this.t0 < 0.4) this.t = P; this.u += clamp(this.t.u - this.u, -9 * dt, 9 * dt); a = this.chase(a, this.t.a - back, 0.45, dt); if (Math.abs(angDiff(a, this.t.a - back)) > 0.03 || Math.abs(this.t.u - this.u) > 0.1) this.t0 = Math.min(this.t0, 0.4); if (this.t0 > [0, 1, 1.25, 1.6][this.hp]) { this.set('attack'); this.rel = 0.06; honk(0); Sound.noise(1, 160, 0.8); } }
    } else if (s === 'attack') {
      this.rel = Math.min([0, 0.44, 0.37, 0.3][this.hp], this.rel + 0.5 * dt); const gap = angDiff(this.t.a - touch, a) + 0; a += Math.min(this.t.da + this.rel * dt, Math.max(0, gap));
      if (gap <= this.t.da + this.rel * dt + 1e-4) { a = this.t.a - touch; this.set('stuck'); Cam.shake = 0.7; Sound.crash(); Sound.pound(); const q = ringSpot(this.t.a - 0.15, this.u); puff(q.x, this.t.y + 8, q.z, 0xffa020, 16, 9); const Q = Player; if (Q.ground && Q.ground.spin === this.t && ['ground', 'slide'].includes(Q.state)) { hurtPlayer(1, this.x, this.z); Q.drift = this.t; } HUD.toast(this.hp === 3 ? "HE'S STUCK! Jump on the red engine!" : "HE'S STUCK!", 2.2); }
    } else if (s === 'stuck' || s === 'reel') { a = this.t.a - touch; if (this.t0 > (s === 'reel' ? 1.3 : [0, 4.6, 5.4, 6.4][this.hp])) this.set('back'); }
    else if (s === 'back') { a = this.chase(a, this.t.a - back, 0.4, dt); if (Math.abs(angDiff(a, this.t.a - back)) < 0.03 || this.t0 > 2.5) this.set('cruise'); }
    setSemi(this, a); const sh = s === 'telegraph' ? 0.1 : s === 'reel' ? 0.16 : 0.03; this.g.position.x += Math.sin(Game.time * 71) * sh; this.g.position.y += Math.abs(Math.sin(Game.time * 53)) * sh;
    this.pos.set(this.x + Math.sin(this.yaw) * 12, this.y + 7, this.z + Math.cos(this.yaw) * 12); this.awake = !!P && s !== 'cruise' && s !== 'back'; const hot = this.invuln <= 0; this.btn.visible = hot || Math.floor(Game.time * 16) % 2 === 0; this.glow.material.opacity = s === 'stuck' ? 0.7 + Math.sin(Game.time * 12) * 0.3 : 0.5; this.btn.scale.setScalar(s === 'stuck' ? 1.1 + Math.sin(Game.time * 12) * 0.12 : 1);
  }
  chase(a, goal, rel, dt) { const d = angDiff(goal, a); return a + clamp(d, (-rel + 0.04) * dt, (rel + 0.1) * dt); }
  touch(dt) {
    const P = Player; if (this.dead || this.state === 'parked' || this.state === 'join') return; const [x, l, y] = inTruck(this, P.pos);
    if ((P.vel.y < 0.1 && Math.abs(x) < 2.3 && Math.abs(l - 12.4) < 2.7 && y > 6.4 && y < 9.4 && P.state !== 'hurt') || (P.rabid > 0 && bossOpen(this) && P.pos.distanceTo(this.pos) < 4.4)) { const hit = this.invuln <= 0; if (hit) this.hit(); if (this.dead) return; const s = Math.sin(this.yaw), c = Math.cos(this.yaw); P.vel.set(s * 9, 14.5, c * 9); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.whipT = 0; P.drift = this.t || this; if (hit) P.invuln = 1.2; }
  }
  hit() {
    this.hp--; this.invuln = 2.2; this.t = this.t || nearTruck(this.a);      // hit from his own roof before he had picked anybody: now he has
    Sound.stomp(); Sound.crash(); Cam.shake = 0.5; puff(this.pos.x, this.y + 8, this.pos.z, 0xff5030, 20, 8);
    if (this.hp > 0) { this.set(this.state === 'stuck' ? 'reel' : 'back'); HUD.toast("DEVIL'S RIG: " + this.hp + ' HIT' + (this.hp > 1 ? 'S' : '') + ' LEFT', 2); return; }
rigFinale(this);
  }
}
// anybody standing in the road
function runOver(t, dt) {
  const P = Player, [x, l, y] = inTruck(t, P.pos), n = t === World.rig ? 17.6 : 16.4; if (Math.abs(x) > 3.6 || l < n - 2 || l > n + 1.2 || y > 5.4 || y < -1.6 || ['hang', 'climb'].includes(P.state)) return;
  const s = Math.sign(x) || 1, c = Math.cos(t.yaw), q = Math.sin(t.yaw); if (hurtPlayer(2, t.x, t.z)) { honk(0); P.vel.set(c * s * 13 + q * 9, 13, -q * s * 13 + c * 9); } else { P.pos.x += c * s * 12 * dt; P.pos.z -= q * s * 12 * dt; }
}

/* ---------- the end of the Devil's rig ----------
   The whole world holds its breath. He goes up, he goes down, and the lid comes to you, wherever you were. */
function rigFinale(r) {
  const P = Player, W = World, s = Math.sin(r.yaw), c = Math.cos(r.yaw); r.dead = true; r.awake = false; r.solid(false); r.btn.visible = r.glow.visible = false; W.frozen = true; W.fight = 0; Game.state = 'finale';
  P.vel.set(0, 3, 0); P.set('air'); P.jumpType = 'bounce'; P.ground = P.drift = null; P.whipT = P.invuln = 0; P.pitch = 0;
  const mid = new V3(r.x + s * 3, r.y + 7, r.z + c * 3), top = new V3(P.pos.x, r.y + 15, P.pos.z);
  // the best seat in the house: from the side if possible, with no other truck or rock in the way
  const rocks = W.solids.filter(k => k.rot && !k.spin && k.y0 === -7), clear = (a, b) => { for (let i = 0; i <= 20; i++) { const p = a.clone().lerp(b, i / 20); for (const t of W.trucks) { const [x, l, y] = inTruck(t, p); if (Math.abs(x) < 5.5 && Math.abs(l) < 20 && y < 13.5) return 0; } for (const k of rocks) if (p.y < k.y1 + 1 && Math.hypot(p.x - k.cx, p.z - k.cz) < k.hw * 1.5) return 0; } return Math.max(0, rayBlocked(a, b)); }, tail = new V3(r.x - s * 13, r.y + 2.5, r.z - c * 13), nose = new V3(r.x + s * 14, r.y + 2.5, r.z + c * 14);
  let eye = null, best = -1; for (const up of [10, 18, 26]) for (let i = 0; i < 16; i++) { const a = r.yaw + i * 0.3927, q = new V3(mid.x + Math.sin(a) * 27, mid.y + up, mid.z + Math.cos(a) * 27), v = (clear(mid.clone().setY(r.y + 2.5), q) + clear(tail, q) + clear(nose, q)) * 0.6 + clear(top, q) + Math.abs(Math.sin(i * 0.3927)) * 0.5 + (Math.cos(i * 0.3927) > 0 ? 0.15 : 0) - up * 0.012; if (v > best) { best = v; eye = q; } }
  W.finale = { r, t: 0, n: 0, y0: P.pos.y, y1: Math.max(P.pos.y, r.y + 15), wreck: new V3(r.x + s * 2, r.y + 3, r.z + c * 2), eye, s, c, x: r.x, z: r.z, y: r.y, yaw: r.yaw, star: null };
  HUD.toast('ROAD KILL!', 2.4); Sound.roar();
}
const fireTex = canvasTex(64, 64, g => { for (let i = 0; i < 16; i++) { const a = i * 2.4, d = i ? 15 : 0, x = 32 + Math.sin(a) * d, y = 32 + Math.cos(a) * d, r = g.createRadialGradient(x, y, 1, x, y, 15); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.6, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } }, false);
function blast(x, y, z, size, smoke = true) { // a ball of fire with a white hot middle
  for (const [c, k, life, thick] of [[0x3a3034, 0.75, 1, 1], [0xff5a10, 1, 0.75, 1], [0xffb830, 0.72, 0.62, 1], [0xfff6d0, 0.42, 0.45, 1]]) { if (k === 0.75 && !smoke) continue; const m = shine(x, y, z, size * k, c, 1, World.group), T = m.material; T.fog = false; m.renderOrder = k === 0.75 ? 3 : 7 - k * 3; if (thick) { T.blending = THREE.NormalBlending; T.map = fireTex; } World.effects.push({ m, v: new V3(rand(-1, 1), k === 0.75 ? 9 : 2, rand(-1, 1)), life, full: life, gravity: 0, glow: size * k }); }
}
function stepFinale(dt) {
  const F = World.finale, P = Player, r = F.r; F.t += dt; P.stateT += dt; P.airT += dt; const t = F.t, g = r.g;
  P.pos.y = lerp(F.y0, F.y1, smooth(clamp(t / 1.4, 0, 1))) + Math.sin(t * 2.6) * 0.12; P.yaw = turnToward(P.yaw, Math.atan2(F.wreck.x - P.pos.x, F.wreck.z - P.pos.z), 5 * dt);
  const sink = Math.max(0, t - 0.9), shake = t < 0.9 ? 0.25 : 0.12; if (g.visible) { g.position.set(F.x + rand(-shake, shake), F.y - sink * sink * 4.4, F.z + rand(-shake, shake)); g.rotation.set(-sink * 0.2, F.yaw, sink * 0.24, 'YXZ'); if (sink > 2.2) g.visible = false; }
  F.n -= dt; if (F.n <= 0 && t < 2.6) { // bang, bang, bang
    F.n = 0.12; const l = rand(-15, 14), q = Math.atan2(F.eye.x - F.x, F.eye.z - F.z), x = F.x + F.s * l + Math.sin(q) * 4.5, z = F.z + F.c * l + Math.cos(q) * 4.5, y = Math.max(1.5, F.y - sink * sink * 3.4 + rand(5, 12)); puff(x, y, z, 0xffa020, 9, 14); puff(x, y, z, 0xffe060, 5, 9); puff(x, y, z, 0x50505a, 6, 8);
    blast(x, y, z, rand(11, 17)); Sound.crash(); if (Math.random() < 0.5) Sound.pound(); Cam.shake = 0.45;
  }
  if (!F.star && t > 2.35) { addStar(24, F.wreck.x, F.wreck.y, F.wreck.z); F.star = World.stars[World.stars.length - 1]; F.star.live = false; shine(0, 0, 0, 8, 0xffc840, 0.8, F.star.m); F.star.m.traverse(o => { o.renderOrder = 9; }); Sound.appear(); Sound.rumble(); Cam.shake = 0.6; blast(F.wreck.x, F.wreck.y + 3, F.wreck.z, 26, false); puff(F.wreck.x, F.wreck.y, F.wreck.z, 0xffe080, 24, 13); P.set('cheer'); }
  if (F.star) { const k = clamp((t - 2.35) / 2.1, 0, 1), e = smooth(k), m = F.star.m, a = k * 11, w = Math.sin(k * Math.PI) * 4.5; m.position.set(lerp(F.wreck.x, P.pos.x, e) + Math.sin(a) * w, lerp(F.wreck.y, P.pos.y + 2.5, e) + Math.sin(k * Math.PI) * 6, lerp(F.wreck.z, P.pos.z, e) + Math.cos(a) * w); m.scale.setScalar(lerp(1.7, 0.55, e)); m.rotation.y += 9 * dt; puff(m.position.x, m.position.y, m.position.z, Math.random() < 0.5 ? 0xffd860 : 0xfff4c0, 1, 1.4); if (k >= 1) { puff(P.pos.x, P.pos.y + 2.5, P.pos.z, 0xffe080, 20, 8); Game.getStar(F.star); } }
}
function finaleCamera(dt) { // out to the side for the wreck, then in close as the lid comes home
  const F = World.finale, P = Player, near = F.t > 2.75, k = 1 - Math.exp(-(near ? 3.2 : 4.5) * dt), dx = P.pos.x - F.wreck.x, dz = P.pos.z - F.wreck.z, d = Math.hypot(dx, dz) || 1, m = F.star && F.star.m.position;
  const goal = near ? new V3(P.pos.x + dx / d * 6 + dz / d * 3.5, P.pos.y + 2.4, P.pos.z + dz / d * 6 - dx / d * 3.5) : F.eye, look = near ? new V3(P.pos.x, P.pos.y + 1.5, P.pos.z).lerp(m, 0.35) : new V3((F.x + P.pos.x) / 2, F.y + 7, (F.z + P.pos.z) / 2);
  camera.position.lerp(goal, k); Cam.look.lerp(look, k * 1.3); if (Cam.shake > 0) { Cam.shake -= dt; camera.position.x += rand(-1, 1) * Cam.shake * 0.4; camera.position.y += rand(-1, 1) * Cam.shake * 0.4; } camera.lookAt(Cam.look);
}

/* ---------- one lap ---------- */
function longHaul() {
  const P = Player, W = World, t = P.drift || (P.ground && P.ground.spin) || null; if (W.lapStar) return;
  if (!t) { if (W.lap > 0.5) HUD.toast('Lap over! Stay on the trucks.', 1.6); W.lap = 0; return; }
  const q = Math.floor(W.lap / 1.5708); W.lap += t.da; const n = Math.floor(W.lap / 1.5708); if (n > q && n < 4) { HUD.toast('LONG HAUL: ' + ['', 'a quarter', 'halfway', 'one more stop'][n] + (n < 3 ? ' round' : '!'), 1.8); Sound.cap(); }
  if (W.lap >= 6.2832) { W.lapStar = true; starAtHand(21, 'A FULL LAP!'); }
}

function stepDiner(dt, playing) {
  const P = Player, W = World; burnings(dt, playing); TX.lava.offset.set(Game.time * 0.012 % 1, Math.sin(Game.time * 0.2) * 0.05); W.sparks.position.set(Math.round(P.pos.x / 60) * 60, (Game.time * 2) % 40 - 20, Math.round(P.pos.z / 60) * 60);
  for (const n of W.neon) { n.t = (n.t + dt) % n.cyc; const on = n.t < n.on, warn = n.t > n.on - 0.7, i = W.solids.indexOf(n.s); n.m.visible = on && !(warn && Math.floor(n.t * 14) % 2); if (on && i < 0 && !(P.pos.y > n.s.y0 - 1.6 && P.pos.y < n.s.y1 && Math.hypot(P.pos.x - n.x, P.pos.z - n.z) < 2.8)) W.solids.push(n.s); else if (!on && i >= 0) { W.solids.splice(i, 1); if (P.ground === n.s) { P.ground = null; P.set('air'); P.jumpType = ''; P.airT = 0; } } if (on && i < 0 && W.solids.indexOf(n.s) < 0) n.m.visible = false; }
  if (W.hot > 0) { W.hot -= dt; if (playing && Math.random() < 0.7) puff(P.pos.x, P.pos.y + 0.5, P.pos.z, Math.random() < 0.5 ? 0xff7018 : 0x50484c, 1, 1.5); if (P.state === 'ground') W.hot = Math.min(W.hot, 0.3); }
  if (!playing) return;
  lavaBurn(); if (Game.state !== 'play') return;
  for (const t of W.trucks) { if (Math.abs(t.x - P.pos.x) > 24 || Math.abs(t.z - P.pos.z) > 24) continue; runOver(t, dt); if (t.burn) { const [x, l, y] = inTruck(t, P.pos); if (Math.abs(x) < 1.8 && Math.abs(l + 14) < 1.3 && y > 8 && y < 12.2) hurtPlayer(1, t.x, t.z); } }
  if (W.rig.busy() && W.rig.state !== 'join') { W.rig.touch(dt); if (Game.state !== 'play') return; if (!W.rig.dead) runOver(W.rig, dt); } barHits(); longHaul();
  const H = W.horn; if (W.rig.state === 'parked' && P.ground === H.s) { H.m.scale.y = 0.5; W.rig.wake(); }
}

/* ---------- buildings ---------- */
const rockAt = (a, u, h = 5.2, w = 3.4) => { // a place to catch your breath beside the sunken road
  const x = Math.sin(a) * (DN.R + u), z = Math.cos(a) * (DN.R + u), g = new THREE.CylinderGeometry(w * 1.25, w * 1.9, h + 6, 8); g.rotateY(0.39); deco(g, TX.basalt, x, h / 2 - 3, z, a);
  const s = { rot: true, noCam: true, hw: w, l0: -w, l1: w, y0: -7, y1: h }; turnSolid(s, x, z, a); World.solids.push(s); for (const k of [-1, 1]) addCap(x + Math.cos(a) * k * 1.4, z - Math.sin(a) * k * 1.4, h + 0.9); return { x, z };
};
function dock(a, t) { // a loading dock beside the road: up the ramp, onto a roof
  const c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), at = (l, r) => [s * r + c * l, c * r - s * l], W = (l, r) => c ? [l, r] : [r, l];
  const [x, z] = at(t, DN.R + 14.1), [w, d] = W(16, 7.2); block(x, 0, z, w, 9, d, TX.concrete, { tile: 4 }).noCam = true; { const [px, pz] = at(t, DN.R + 10.6), [pw, pd] = W(16, 0.5); deco(boxGeo(pw, 0.5, pd, 2), TX.hazard, px, 9.02, pz); pw > pd ? ledgeLine(px - pw / 2, pz, px + pw / 2, pz, 9.27) : ledgeLine(px, pz - pd / 2, px, pz + pd / 2, 9.27); }
  const [rx, rz] = at(t, DN.R + 28.7), [rw, rd] = W(7, 22); ramp(rx, 0, rz, rw, 9, rd, s ? (s > 0 ? '-x' : '+x') : (c > 0 ? '-z' : '+z'), TX.concrete); World.solids[World.solids.length - 1].noCam = true;
  for (let i = 0; i < 6; i++) { const [cx, cz] = at(t, DN.R + 37 - i * 3.6); addCap(cx, cz, 1.4 + i * 1.47); } return { x, z };
}
function theDiner() { // walls you can go in between: tables in front, kitchen at the back
  const T = nest(0, 0, 0), C = 0xc8ccd4, RD = 0xc02418, w = (col, x0, x1, z0, z1, y0, y1, o) => slabIn(T, col, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, o), gh = { ghost: true };
  w(0x5a4a4c, -28, 28, -22, 18, -0.3, 0.28); { const g = new THREE.PlaneGeometry(54, 18).rotateX(-1.5708), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 13.5, u.getY(i) * 4.5); deco(g, TX.checks, 0, 0.31, 8); } { const g = new THREE.PlaneGeometry(54, 19).rotateX(-1.5708), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 13.5, u.getY(i) * 4.75); deco(g, TX.tile, 0, 0.31, -12); }
  w(C, -28, -3.2, 17, 18, 0, 11); w(C, 3.2, 28, 17, 18, 0, 11); w(C, -3.2, 3.2, 17, 18, 7.6, 11); w(C, -28, 28, -22, -21, 0, 11); w(C, -28, -27, -21, 17, 0, 11); w(C, 27, 28, -21, 17, 0, 11); w(0xe8ecf0, -28.7, 28.7, -22.7, 18.7, 11, 13);
  for (const s of [-1, 1]) { const bow = (r, h, col, y) => { bit(new THREE.CylinderGeometry(r, r, h, 12, 1, false, s > 0 ? 0 : Math.PI, Math.PI), col, s * 28, y, -2, T).scale.x = 0.24; }; bow(20, 11, C, 5.5); bow(20.6, 2, 0xe8ecf0, 12); bow(20.3, 0.6, RD, 3.4); w(null, s > 0 ? 28 : -32.4, s > 0 ? 32.4 : -28, -15, 11, 0, 13); }
  for (const [y, c] of [[11.4, 0xff3a6a], [12.5, 0x30e0ff]]) w(c, -28.9, 28.9, 18.6, 18.95, y, y + 0.35, { ghost: true, glow: true }); for (const y of [2.2, 3.4]) { w(RD, -28.2, -3.8, 18, 18.25, y, y + 0.5, gh); w(RD, 3.8, 28.2, 18, 18.25, y, y + 0.5, gh); }
  for (const x of [-24, -18, -12, -6.6, 6.6, 12, 18, 24]) for (const z of [18.1, 16.9]) { w(0xffc860, x - 2.2, x + 2.2, z - 0.06, z + 0.06, 4.6, 9.4, { ghost: true, glow: true }); w(0x8a1c14, x - 2.2, x + 2.2, z - 0.12, z + 0.12, 6.9, 7.2, gh); w(0x8a1c14, x - 0.15, x + 0.15, z - 0.12, z + 0.12, 4.6, 9.4, gh); }
  for (const s of [-1, 1]) w(RD, s * 4 - 0.8, s * 4 + 0.8, 18, 20.4, 0, 8.4, { noCam: true }); w(RD, -4.8, 4.8, 18, 20.4, 7.8, 9.6, { noCam: true }); neonBoard(['EAT HERE. BURN FOREVER.'], 9.2, 1.4, '#240c10', '#ffe060', 0, 8.7, 20.5, T); shine(0, 5, 21, 14, 0xff9040, 0.4, T);
  // dining room
  w(0x2a7a80, -27, -3.2, 16.6, 17, 0.3, 2.6, gh); w(0x2a7a80, 3.2, 27, 16.6, 17, 0.3, 2.6, gh); w(RD, -12, 20, 3, 4.6, 0.3, 2, {}); w(0xf0f0f0, -12.4, 20.4, 2.7, 5, 2, 2.3, {}); for (let x = -10; x <= 18; x += 4) { bit(CYL(0.12, 0.2, 1.2, 6), C, x, 0.9, 6.4, T); bit(CYL(0.6, 0.6, 0.3, 10), RD, x, 1.6, 6.4, T); }
  for (const x of [-21, -13, 13, 21]) { w(RD, x - 3.2, x - 2.2, 12.6, 16.4, 0.3, 2.7); w(RD, x + 2.2, x + 3.2, 12.6, 16.4, 0.3, 2.7); w(0xf0e4c8, x - 1.5, x + 1.5, 12.8, 16.4, 1.5, 1.75); }
  for (const x of [-16, 0, 16]) { bit(CONE(1, 0.8, 8), RD, x, 9.2, 9, T); lit(SPH(0.4), 0xffe0a0, x, 8.7, 9, T); bit(CYL(0.05, 0.05, 1.6, 4), 0x2a2628, x, 10.2, 9, T); }
  // the pass: kitchen door on the far left
  const K = 0xd8dcd8; w(K, -27, -25, -2.6, -1.6, 0.3, 11); w(K, -19.6, 27, -2.6, -1.6, 0.3, 11); w(K, -25, -19.6, -2.6, -1.6, 7, 11); neonBoard(['KITCHEN', 'STAFF ONLY'], 5, 2.2, '#240c10', ['#ff5a30', '#ffe060'], -22.3, 8.4, -1.5, T); neonBoard(['SPECIALS', 'BRIMSTONE CHILI', 'SOUL FOOD', 'DEVILED EGGS'], 10, 4.6, '#1a2a24', ['#ffe060', '#f0f0e0'], 6, 6.4, -1.5, T, 0, false);
  // kitchen: three rows of fryers, a cook between each
  for (const x of [-12, 1, 14]) { w(0x5a6068, x - 1.4, x + 1.4, -21, -2.6, 0.29, 0.36, gh); for (let z = -20; z < -3; z += 2.2) w(0x2a2628, x - 1.2, x + 1.2, z, z + 0.9, 0.36, 0.42, gh); jet(x - 1.3, x + 1.3, -21, -2.7, 0.3, 4.2, 3.1, 1.25, x * 0.1 + 0.3); }
  for (const x of [-18.5, -5.5, 7.5]) { w(0x8a9098, x - 2.4, x + 2.4, -21, -18.6, 0.3, 3.3); lit(BOX(3.4, 0.2, 1.4), 0xff7a20, x, 3.36, -19.8, T); bit(CYL(0.8, 0.7, 1, 12), 0x4a4650, x - 1, 3.9, -19.8, T); bit(BOX(4.2, 1.6, 2.6), 0x9aa0a8, x, 9, -19.8, T); }
  for (const x of [-5.5, 7.5]) w(0xb0b6bc, x - 2, x + 2, -10.8, -8.6, 0.3, 2.5); w(0xa8c8d8, 18.4, 19.4, -21, -15.2, 0.3, 11); w(0xa8c8d8, 18.4, 19.4, -8.6, -2.6, 0.3, 11); w(0xa8c8d8, 18.4, 19.4, -15.2, -8.6, 6.4, 11); neonBoard(['WALK-IN'], 5, 1.4, '#103040', '#80e0ff', 18.3, 7.6, -11.9, T, -1.5708); shine(23, 3, -12, 9, 0x80d0ff, 0.35, T); w(0x9a4a3a, 24, 26.6, -20, -4, 6.6, 7, gh); for (let z = -19; z < -4; z += 3) bit(CYL(0.5, 0.8, 2.4, 8), 0xb04a3a, 25.2, 5.2, z, T);
  // the sign, and the way up behind it. The roof is at 13
  const S = nest(0, 13, 10, 0, T); for (const s of [-13, 0, 13]) bit(BOX(0.6, 3, 0.6), 0x4a4046, s, 1.5, 0, S); neonBoard(["DANTE'S", 'DINER'], 34, 14, '#1c0a14', ['#ff4a7a', '#40e8ff'], 0, 9.4, 0.62, S); bit(BOX(35, 15, 1), 0x3a1c28, 0, 9.4, 0, S); for (const [bw, h, x, y] of [[35.6, 0.5, 0, 16.7], [35.6, 0.5, 0, 2], [0.5, 15.2, -17.6, 9.4], [0.5, 15.2, 17.6, 9.4]]) lit(BOX(bw, h, 1.3), 0xffd030, x, y, 0, S); shine(0, 9, 4, 50, 0xff3a5a, 0.3, S);
  World.solids.push({ x0: -17.8, x1: 17.8, z0: 9.3, z1: 10.7, y0: 14.8, y1: 29.95, noCam: true, grind: true }); for (const s of [-1, 1]) bit(CONE(1.6, 6, 9), 0xe03020, s * 19.4, 18, 0, S, 0, 0, -s * 0.5);
  for (const [x, y, neon] of [[-13, 15.8], [-7, 18.8], [-0.5, 21.6, 0], [6, 24.2, 0.5], [12.5, 26.6]]) { const g = nest(x, y, 7.2, 0, T), s = { x0: x - 2.4, x1: x + 2.4, z0: 5.6, z1: 8.9, y0: y, y1: y + 0.5, noCam: true };
    if (neon === undefined) { slabIn(g, 0x7a6a50, 0, 0, 0, 4.8, 0.5, 3.3, gh); for (const k of [-1.8, 1.8]) bit(BOX(0.25, 0.25, 2), 0x4a4046, k, 0.1, 2, g); World.solids.push(s); } else { lit(BOX(4.8, 0.5, 3.3), neon ? 0x40e8ff : 0xff4a7a, 0, 0.25, 0, g); g.removeFromParent(); World.group.add(g); melt(g); World.solids.push(s); World.neon.push({ m: g, s, x, z: 7.2, t: neon * 4, cyc: 4, on: 2.7 }); } }
  capLine(-10, 10, 10, 10, 5, 30.9); addStar(22, -15, 31.8, 10); for (const [x, p] of [[-9, 0], [0, 0.35], [8, 0.7]]) jet(x - 0.7, x + 0.7, 9.4, 10.6, 29.95, 2.6, 2.8, 1.1, p);
  bit(CYL(1.2, 1.4, 5, 8), 0x6a5a5c, 20, 15.5, -14, T); fire(20, 17.8, -14, 2.4, T); World.solids.push({ x0: 18.8, x1: 21.2, z0: -15.2, z1: -12.8, y0: 13, y1: 18, noCam: true }); melt(T);
  // boxes round the side, up to the roof
  for (const [x, z, h] of [[37, 4, 3], [37.5, -1.5, 6.2], [36.5, -7.5, 9.6]]) { block(x, 0, z, 4.6, h, 4.6, TX.crate, { tile: 3 }); }
}
function gasStop(x, z) { // looks towards the road, which is that way: -x
  const T = nest(x, 0, z, -1.5708), g = { ghost: true }, L = { noCam: true }; for (const a of [-10, 10]) slabIn(T, 0xe0dcd0, a, 0, 8, 1.2, 11, 1.2, L); slabIn(T, 0xe8e0d0, 0, 10.8, 8, 26, 1.6, 14, L); slabIn(T, 0xff7a20, 0, 11.1, 8, 26.4, 0.6, 14.4, { ghost: true, glow: true }); neonBoard(['HELL-ON-WHEELS GAS'], 22, 1.5, '#c02418', '#fff0c0', 0, 11.7, 15.3, T, 0, false);
  slabIn(T, null, 0, 0, -8, 22, 10, 10).grind = true; slabIn(T, 0xd8ccb8, 0, 0, -8, 22, 9, 10, g); slabIn(T, 0xc02418, 0, 9, -8, 22.4, 1, 10.4, g); for (const a of [-6, 6]) slabIn(T, 0xffc860, a, 2.4, -2.9, 6.6, 4.6, 0.3, { ghost: true, glow: true }); slabIn(T, 0x7a2018, 0, 0, -2.9, 3, 6.4, 0.3, g); melt(T);
  for (const [cx, cz, h] of [[x + 1, z + 14, 3.4], [x + 5.5, z + 14, 6.8]]) block(cx, 0, cz, 4.4, h, 4.4, TX.crate, { tile: 3 });
  const S = nest(148, 0, -24, -1.5708); bit(CYL(0.6, 0.6, 20, 8), 0x8a8288, 0, 10, 0, S); neonBoard(['GAS', '6.66'], 8, 7, '#240c10', ['#ff5a30', '#ffe060'], 0, 21, 0.6, S); bit(BOX(8.6, 7.6, 1), 0xc02418, 0, 21, 0, S); shine(0, 21, 2, 16, 0xff6a30, 0.4, S); melt(S); World.solids.push({ x0: 147.4, x1: 148.6, z0: -24.6, z1: -23.4, y0: 0, y1: 25, noCam: true, can: true });
}
function motel(x, z) {
  const T = nest(x, 0, z), g = { ghost: true }; slabIn(T, 0x9a5a50, 0, 0, -6, 46, 16.4, 12); slabIn(T, 0x4a2a30, 0, 16.4, -4.8, 48, 0.8, 14.4); slabIn(T, 0x6a4248, 0, 8, 2, 46, 0.6, 4.4, { noCam: true, grind: false });
  for (let i = -4; i <= 4; i++) for (const y of [0, 8.6]) { slabIn(T, [0x2a8a90, 0xd87a28][(i + 4) % 2], i * 5 - 1, y, 0.1, 2, 5, 0.3, g); slabIn(T, i % 3 ? 0xffa040 : 0x5a2a20, i * 5 + 1.4, y + 2.2, 0.1, 1.8, 2.4, 0.3, { ghost: true, glow: true }); }
  for (let i = -22.4; i < -0.5; i += 1.6) slabIn(T, 0xe0c8b0, i, 8.6, 4, 0.18, 1, 0.18, g); slabIn(T, 0xe0c8b0, -11.6, 9.6, 4, 22, 0.2, 0.3, g); ledgeLine(x - 22.6, z + 4, x - 0.6, z + 4, 9.8); slabIn(T, 0x6a4248, 2.5, 8, 5.6, 5.4, 0.6, 3.2, { noCam: true }); for (const i of [-22, -7, 9]) slabIn(T, 0xe0c8b0, i, 0, 4, 0.5, 8, 0.5, { noCam: true });
  const S = nest(-15, 17.2, 1, 0, T); for (const k of [-4, 4]) bit(BOX(0.6, 5, 0.6), 0x4a4046, k, 2.5, 0, S); neonBoard(['MOTEL', 'NO EXIT'], 14, 8, '#1c0a14', ['#40e8ff', '#ff4a4a'], 0, 8.6, 0.7, S); bit(BOX(14.8, 8.8, 1), 0xffb030, 0, 8.6, 0, S); shine(0, 8.6, 3, 24, 0x40c0ff, 0.3, S); melt(T);
  ramp(x + 14, 0, z + 5.7, 18, 8.6, 3, '-x', TX.wood); World.solids[World.solids.length - 1].noCam = true; addPole(x + 19, z + 3.4, 8.6, 20.4, TX.tin, 0.22);
}
function graveyard(x, z) {
  const col = [0xb03a2a, 0x3a6a8a, 0x8a7a3a, 0x5a4a6a], solid = (px, pz, yaw, hw, l0, l1, y0, y1) => { const s = { rot: true, hw, l0, l1, y0, y1 }; turnSolid(s, px, pz, yaw); World.solids.push(s); return s; };
  const dead = (px, pz, yaw, i, y = 0, cab = true) => { const T = nest(px, y, pz, yaw), c = col[i % 4]; bit(BOX(6.4, 6.6, 17), 0x8a5030, 0, 3.4, 0, T); for (let k = -8; k <= 8; k += 2) bit(BOX(6.5, 5.6, 0.3), 0x6a3a22, 0, 3.4, k, T); bit(BOX(6.6, 0.5, 17.2), c, 0, 6.85, 0, T); solid(px, pz, yaw, 3.3, -8.6, 8.6, y, y + 7.1).grind = true; if (cab) { bit(BOX(5.4, 3.6, 5), c, 0, 1.8, 11.2, T); bit(BOX(4.6, 0.3, 4), 0x2a3c4c, 0, 3.6, 11.2, T); solid(px, pz, yaw, 2.7, 8.6, 13.7, y, y + 3.75); } melt(T); };
  dead(x - 8, z - 16, 0.5, 0); dead(x - 9, z - 17, 1.3, 1, 7.1, true); dead(x + 16, z - 22, 2.2, 2); dead(x - 26, z + 2, 0.15, 3); dead(x + 4, z + 33, 1.9, 0);
  const p = [x - 9 + Math.sin(1.3) * -3, z - 17 + Math.cos(1.3) * -3]; for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 6 + i * 2, tx = x - 2 + Math.sin(a) * r, tz = z + 4 + Math.cos(a) * r; if (Math.hypot(tx - x, tz - z) > 35 || World.solids.some(s => s.y1 < 40 && tx > s.x0 - 1 && tx < s.x1 + 1 && tz > s.z0 - 1 && tz < s.z1 + 1)) continue; const T = nest(tx, 0, tz, a); bit(BOX(1.6, 2.2, 0.5), 0x7a6e70, 0, 1.1, 0, T); bit(CYL(0.8, 0.8, 0.5, 12), 0x7a6e70, 0, 2.2, 0, T, 1.5708); melt(T); World.solids.push({ x0: tx - 0.6, x1: tx + 0.6, z0: tz - 0.6, z1: tz + 0.6, y0: 0, y1: 2.6, noCam: true }); }
  return p;
}

function buildDiner() {
  seed = 4242; World = newWorld(); const W = World; DN.isles.length = 0;
  Object.assign(W, { level: 5, mood: 'diner', cell: 200, spawnYaw: Math.PI, lava: DN.lava, edge: { x0: -240, x1: 240, z0: -240, z1: 240, w: 50, cz: 0 }, spins: true, trucks: [], follow: [], jets: [], balls2: [], bars: [], neon: [], signsDown: 0, lap: 0, lapStar: false, hot: 0, flow: { p: 0.35, v: 1, rush: 0, rushT: 34 } });
  W.terrain = dinerGround; W.slope = () => ({ x: 0, z: 0, m: 0 }); W.spawn.set(0, 0, 178);
  { const g = new THREE.PlaneGeometry(900, 900).rotateX(-1.5708), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 34, u.getY(i) * 34); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TX.lava })); m.position.y = DN.lava; W.group.add(m); }
  isle(0, 0, 62); isle(0, 160, 42); isle(160, 0, 42); isle(0, -162, 44); isle(-162, 0, 44); highway();
  deco(boxGeo(11.4, 5, 54, 8), TX.tar, 0, -2.51, 83); for (const s of [-5.8, 5.8]) { deco(boxGeo(0.5, 0.35, 47, 3), TX.concrete, s, 0.15, 82); ledgeLine(s, 58.5, s, 105.5, 0.33); }
  const post = (x, z, lines, ry = 0, w = 5) => { paint(boxGeo(0.3, 3, 0.3, 0), 0x5a4038, x, 1.5, z); sign(x + Math.sin(ry) * 0.2, 3.6, z + Math.cos(ry) * 0.2, lines, w, ry); };

  /* ---- four stops ---- */
  dock(0, 17); dock(1.5708, 14); dock(3.14159, 14); const Y = dock(4.71239, 14); theDiner(); gasStop(168, -10); motel(0, -182); const top = graveyard(-168, 0);
  post(-9, 150, ["DANTE'S DINER", 'LOOK BOTH WAYS'], 0, 6); post(23, 166, ['TRUCKS', 'up the ramp, hop on'], 0, 5.5); post(143, 22, ['TRUCKS', 'next stop: motel'], 1.5708); post(-23, -146, ['TRUCKS', 'next stop: graveyard'], 3.14159); post(-146, -22, ['TRUCKS', 'next stop: start'], -1.5708); post(-12, 26, ['KITCHEN', 'far left. good luck'], 0, 5);
  for (let i = 0; i < 26; i++) { const a = srand() * 6.283, r = [46, 192, 150][i % 3] + srand() * 8, x = Math.sin(a) * r, z = Math.cos(a) * r; if (i % 3 === 0 ? z > 14 || Math.abs(x) > 30 && Math.abs(z) < 20 : quarterOff(a) > 0.1 || i % 3 === 2 && 1) continue; deadTree(x, z, 1 + srand() * 0.8); }
  /* ---- rocks beside the sunken road, and signs over it ---- */
  for (let k = 0; k < 4; k++) { const m = k * 1.5708 + 0.7854; rockAt(m - 0.24, k % 2 ? 14.6 : -14.6); rockAt(m, k % 2 ? -15.6 : 15.6); rockAt(m + 0.24, k % 2 ? 14.6 : -14.6); }
  gantry(0.7854 - 0.02, 'duck'); gantry(2.3562 - 0.02, 'hop'); gantry(3.927 - 0.09, 'lane', -6); gantry(3.927 + 0.1, 'lane', 6); gantry(5.4978 - 0.1, 'hop'); gantry(5.4978 + 0.1, 'duck');
  /* ---- the way out to the lonely island ---- */
  { const p = [[166, -49, 3.8], [174, -59, 3.6], [185, -67, 3.6], [197, -78, 7]]; for (const [x, z, r] of p) isle(x, z, r); fireball([164, -58], [178, -50], 7, 3.2, 0); fireball([186, -58], [174, -68], 7, 3.6, 0.5); capLine(166, -49, 185, -67, 3, 0.9); deadTree(200, -81, 0.9); }
  for (let i = 0; i < 3; i++) { const z = 70 + i * 13; fireball([i % 2 ? -9 : 9, z], [i % 2 ? 9 : -9, z], 5.6, 4, i * 0.33); }

  /* ---- trucks: five pairs, side by side ---- */
  const kinds = new Map(), make = o => { if (!kinds.has(o)) kinds.set(o, semi(o)); return kinds.get(o).clone(); };
  [[0, 4], [1, 3], [2, 0], [4, 1], [3, 2]].forEach((q, i) => q.forEach((k, lane) => { const o = LOADS[k], t = { u: lane ? 6 : -6, off: i * 1.25664 + lane * 0.085, a: 0, da: 0, g: make(o), hotT: i }; t.boxes = semiBoxes(t, o); if (o.tank) { t.boxes[0].top = 9.4; t.boxes[0].hw = 2.6; const f = t.hot = pivot(0, 9.4, -14, t.g); fire(0, 0, 0, 1.6, f); melt(f); } W.group.add(t.g); W.trucks.push(t); W.solids.push(...t.boxes); setSemi(t, pace(W.flow.p + t.off)); t.da = 0; }));
  W.rig = W.boss = new DevilRig(-186, 14, 2.5); let last = Game.time; W.movers.push({ update: t => { const dt = clamp(t - last, 0, 0.05); last = t; if (dt) traffic(dt); } });
  { const m = new THREE.Group(), x = Y.x, z = Y.z; m.position.set(x, 9, z); bit(CYL(2.1, 2.3, 0.5, 18), 0xf0b020, 0, 0.25, 0, m); lit(CYL(1.6, 1.6, 0.9, 18), 0xff3020, 0, 0.6, 0, m); melt(m); W.group.add(m); const s = { x0: x - 1.7, x1: x + 1.7, z0: z - 1.7, z1: z + 1.7, y0: 9, y1: 10, noCam: true }; W.solids.push(s); W.horn = { m, s }; shine(0, 2, 0, 8, 0xff4030, 0.5, m); sign(x - 5, 13.4, z, ['HONK', 'IF YOU DARE'], 5, 1.5708); sign(x - 5.1, 13.4, z, ['HONK', 'IF YOU DARE'], 5, -1.5708); paint(boxGeo(0.3, 5, 0.3, 0), 0x5a4038, x - 5.05, 11, z); }

  /* ---- peppers ---- */
  pepper(0, 11.2, 0, W.trucks[2], -6); pepper(0, 11.2, 0, W.trucks[6], 2); pepper(-22, 14.6, -14); pepper(160, 14, -10); pepper(14, 18.8, -188); pepper(top[0], 15.8, top[1]); pepper(198, 1.6, -78); pepper(17, 1.7, 0.6);
  addStar(23, 23.4, 1.9, -12);

  /* ---- locals ---- */
  const E = (...e) => W.enemies.push(...e); E(new LineCook(-5.5, -14, -17, -4, 0.28), new LineCook(8.2, -8, -17, -4, 0.28), new LineCook(-16, 32, 26, 44), new LineCook(18, 34, 26, 44), new LineCook(-2, -166, -174, -158), new LineCook(12, -179.6, -181, -179, 8.6));
  E(new HotRod(-34, 26, 2), new HotRod(30, -36, 1), new HotRod(-24, -158, 2), new HotRod(24, -152, 0), new HotRod(-150, -18, 1), new HotRod(-176, 26, 2)); for (const z of [-19, -10, -1]) E(new GasPump(160, z, -1.5708));

  /* ---- caps and cans ---- */
  capLine(0, 146, 0, 26, 12, 0.9); capRing(0, 0, 50, 18, 0.9); capLine(-22, -5, 16, -14, 7, 1.2); capLine(-22, 9, 22, 9, 6, 1.2); capLine(-20, -179.8, 20, -179.8, 9, 9.5); capRing(160, -10, 13, 10, 0.9); capRing(-168, 8, 18, 10, 0.9); capLine(-20, -188, 20, -188, 6, 18.1); capLine(-6, 7.2, 12, 7.2, 1, 23); capLine(152, -10, 168, -10, 4, 13.3);
  addCan(-14, 176); addCan(28, 146); addCan(-40, -8); addCan(182, 14); addCan(24, -170); addCan(-190, -14);

  /* ---- hell in the distance ---- */
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, r = 262 + srand() * 30, h = 26 + srand() * 48; deco(new THREE.ConeGeometry(20 + srand() * 14, h, 6), TX.basalt, Math.sin(a) * r, h / 2 - 6, Math.cos(a) * r, srand() * 3); }
  { const p = []; for (let i = 0; i < 260; i++) p.push(srand() * 300 - 150, srand() * 46 + 10, srand() * 300 - 150); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); W.sparks = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffa030, size: 3, sizeAttenuation: false, transparent: true, opacity: 0.8 })); W.sparks.frustumCulled = false; W.group.add(W.sparks); }
  flushStatics();
}

/* ---------- in the hub: somebody left the grill on ---------- */
function grillGate(x, z, yaw) {
  const T = nest(x, 0, z, yaw), R = 0xb02a20, X = Math.sin(yaw), Z = Math.cos(yaw), two = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), half = (geo, p) => { const m = bit(geo, R, 0, 0, 0, p); m.material = two; return m; };
  for (const a of [0.5, 2.6, 4.7]) bit(CYL(0.2, 0.2, 4, 7), 0xb8bcc4, Math.sin(a) * 2.3, 1.8, Math.cos(a) * 2.3, T, Math.cos(a) * -0.2, 0, Math.sin(a) * 0.2); half(new THREE.SphereGeometry(3.6, 20, 8, 0, 6.283, 1.5708, 1.3), T).position.y = 5.6; bit(new THREE.TorusGeometry(3.6, 0.22, 8, 28), 0xd0d4dc, 0, 5.6, 0, T, 1.5708);
  const lid = pivot(0, 5.7, -3.5, nest(x, 0, z, yaw)); { const m = half(new THREE.SphereGeometry(3.6, 20, 8, 0, 6.283, 0, 1.5708), lid); m.position.z = 3.6; m.scale.y = 0.8; } bit(BOX(1.8, 0.35, 0.35), 0x3a2a20, 0, 3.05, 3.6, lid); melt(lid);
  for (let i = -3; i <= 3; i++) bit(BOX(0.12, 0.12, 2 * Math.sqrt(11.5 - i * i * 0.92)), 0x3a363c, i * 0.95, 5.55, 0, T);
  for (let i = 0; i < 2; i++) { const g = BOX(4.4, 1.7 * (i + 1), 2.6), m = bit(g, 0xffffff, 0, 0.85 * (i + 1), 7.8 - i * 2.5, T); m.material = vmat(TX.crate); const s = { rot: true, noCam: true, hw: 2.2, l0: -1.3, l1: 1.3, y0: 0, y1: 1.7 * (i + 1) }; turnSolid(s, x + X * (7.8 - i * 2.5), z + Z * (7.8 - i * 2.5), yaw); World.solids.push(s); }
  melt(T); const at = (a, b) => [x + X * b + Z * a, z + Z * b - X * a], solid = (hw, l0, l1, y0, y1) => turnSolid({ rot: true, noCam: true, can: true, hw, l0, l1, y0, y1 }, x, z, yaw), px = x + X * 5 + Z * 5.4, pz = z + Z * 5 - X * 5.4, name = s => sign(px + X * 0.25, 4.2, pz + Z * 0.25, ["DANTE'S DINER", s], 6, yaw), [ex, ez] = at(5, 21), [lx, lz] = at(0, 3.6);
  const lock = gateLock(5, { at: { x: lx, y: 6.4, z: lz }, r: 5, eye: [ex, 11, ez], look: [x, 5.6, z], chunk: 0.6,
    glow() {
      const F = nest(x, 0, z, yaw); for (const [a, b, s] of [[-1.6, 0.4, 1], [0.8, -1.2, 1.3], [1.8, 1, 0.8]]) fire(a, 5.4, b, s, F); melt(F); name(starsIn(5) + ' / 6 LIDS');
      const eye = new THREE.Mesh(new THREE.CircleGeometry(3.45, 28).rotateX(-1.5708), new THREE.MeshBasicMaterial({ map: swirlTex, color: 0xff7a18 })); eye.position.set(x, 5.4, z); World.group.add(eye); World.movers.push({ update: t => { eye.rotation.y = t * 1.2; } });
      halo(x, 6.6, z, 15, 0xff6a18, 0.7); for (let i = 0; i < 6; i++) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0x8a8088, transparent: true, depthWrite: false })); World.group.add(q); World.movers.push({ update: t => { const k = (t * 0.16 + i / 6) % 1; q.position.set(x + k * 5 + Math.sin(t + i) * 0.5, 7 + k * 15, z); q.scale.setScalar(3 + k * 9); q.material.opacity = 0.42 * Math.min(1, k * 5) * (1 - k); } }); }
    },
    dim() { const g = nest(x, 0, z, yaw), arc = f => Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return f(Math.cos(a) * 3.85, 5.6 + Math.sin(a) * 3.15); }); chainPath(arc((c, h) => [0, h, c]), g); chainPath(arc((c, h) => [c, h, 0]), g); numLock(gateNeed(5), 0, 5.9, 4.3, 1.5, g); melt(g); name('NEEDS ' + lidWord(gateNeed(5))); },
    swing(k) { lid.rotation.x = -1.35 * k; }, shutBox: [solid(3, -3, 3, 5, 8.3)], openBox: [solid(3.4, -5.4, -3.7, 5, 12)] });
  paint(boxGeo(0.35, 3.4, 0.35, 0), 0x6a4526, px, 1.7, pz);
  { const s = { rot: true, noCam: true, can: true, hw: 2.4, l0: -2.4, l1: 2.4, y0: 0, y1: 5 }; turnSolid(s, x, z, yaw); World.solids.push(s); }
  World.gates.push({ level: 5, enter: 'grill', x: x + X * 11, y: 0, z: z + Z * 11, gx: x, gz: z, n: [X, Z], lock });
}
