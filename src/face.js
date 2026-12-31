/* =====================================================================
   REGGIE'S MOOD: his face is the health meter. And the golden trash can lids he is after.
   ===================================================================== */
const shapeOn = (g, c, pts, line) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.strokeStyle = line; g.stroke(); } };
const discOn = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const lineOn = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); };
const curveOn = (g, c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); };

/* ---------- the lid ---------- */
// The same picture is pressed into the metal, printed on the pause list and hung on the HUD.
function paintLid(g, S) {
  g.save(); g.scale(S / 256, S / 256); const c = g.createRadialGradient(96, 80, 10, 128, 128, 132);
  c.addColorStop(0, '#fff6b8'); c.addColorStop(0.35, '#ffd23a'); c.addColorStop(0.75, '#f0a010'); c.addColorStop(1, '#a86008'); discOn(g, c, 128, 128, 127);
  for (const [r, w] of [[121, 5], [106, 4]]) { g.lineWidth = w; g.strokeStyle = 'rgba(120,62,0,.6)'; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,250,200,.9)'; g.lineWidth = w * 0.55; g.beginPath(); g.arc(128, 128, r - w * 0.9, 0, 7); g.stroke(); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; lineOn(g, i % 2 ? 'rgba(255,248,190,.75)' : 'rgba(130,70,0,.45)', 3, [[128 + Math.cos(a) * 109, 128 + Math.sin(a) * 109], [128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118]]); }
  // the raccoon: ears, mask, eyes, nose. Nothing else
  const D = '#4a2204', L = '#fff3b0', both = f => { f(); g.save(); g.translate(256, 0); g.scale(-1, 1); f(); g.restore(); };
  g.lineWidth = 5; g.lineJoin = 'round';
  both(() => { shapeOn(g, D, [[50, 104], [54, 42], [108, 74]]); shapeOn(g, '#ffb81e', [[63, 88], [65, 60], [90, 75]]); });
  shapeOn(g, '#ffcf3c', [[62, 84], [96, 68], [160, 68], [194, 84], [212, 128], [184, 166], [128, 206], [72, 166], [44, 128]], D);
  both(() => { shapeOn(g, L, [[118, 78], [80, 86], [56, 112], [92, 98], [120, 106]]); shapeOn(g, D, [[120, 112], [92, 101], [58, 116], [45, 138], [72, 158], [104, 150], [122, 132]]); discOn(g, '#dffcff', 88, 128, 14, 13); discOn(g, '#49e6ff', 90, 129, 9.5, 10); discOn(g, '#ffffff', 86, 124, 4); });
  shapeOn(g, L, [[118, 140], [138, 140], [160, 164], [128, 196], [96, 164]]); discOn(g, D, 128, 162, 15, 11); discOn(g, '#fff', 123, 158, 4, 3); lineOn(g, D, 5, [[128, 172], [128, 180], [116, 186]]); lineOn(g, D, 5, [[128, 180], [140, 186]]);
  g.globalAlpha = 0.5; g.lineWidth = 7; g.strokeStyle = '#fffbe0'; g.beginPath(); g.arc(128, 128, 98, 3.5, 4.5); g.stroke(); g.restore();
}
TX.lid = canvasTex(256, 256, g => paintLid(g, 256), false);
TX.lidRays = canvasTex(128, 128, g => { g.translate(64, 64); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, w = i % 2 ? 0.1 : 0.17, R = i % 2 ? 48 : 63, q = g.createRadialGradient(0, 0, 14, 0, 0, R); q.addColorStop(0, 'rgba(255,240,150,.85)'); q.addColorStop(1, 'rgba(255,190,40,0)'); shapeOn(g, q, [[0, 0], [Math.cos(a - w) * R, Math.sin(a - w) * R], [Math.cos(a + w) * R, Math.sin(a + w) * R]]); } }, false);
{ const c = document.createElement('canvas'); c.width = c.height = 96; paintLid(c.getContext('2d'), 96); document.documentElement.style.setProperty('--lid', 'url(' + c.toDataURL() + ')'); }
const lidGeo = (() => { // a dented, domed lid with a rolled rim, the same on both sides
  const pos = [], uv = [], idx = [], N = 32, prof = [[0, 0.3], [0.4, 0.28], [0.7, 0.2], [0.86, 0.13], [0.94, 0.17], [1, 0.12], [1.03, 0]], R = 1.18;
  for (const s of [1, -1]) { const base = pos.length / 3; for (const [r, z] of prof) for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, dent = r > 0.8 ? 0.03 * Math.sin(a * 5 + 1) * Math.sin(a * 2) : 0; pos.push(Math.cos(a) * (r + dent) * R, Math.sin(a) * (r + dent) * R, s * z); const u = Math.min(r, 0.99); uv.push(0.5 + s * Math.cos(a) * u * 0.5, 0.5 + Math.sin(a) * u * 0.5); }
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < N; i++) { const a = base + j * (N + 1) + i, b = a + N + 1; s > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.keep = true; return g;
})();
function starMesh(got) {
  const m = new THREE.Mesh(lidGeo, new THREE.MeshPhongMaterial({ map: TX.lid, emissiveMap: TX.lid, color: got ? 0x4a80d8 : 0xffffff, emissive: got ? 0x1c4488 : 0xa89060, specular: got ? 0x88b8ff : 0xfff0b0, shininess: 45, transparent: !!got, opacity: got ? 0.62 : 1 })); m.castShadow = true;
  const add = (map, s, o, color) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(s); m.add(q); return q; };
  add(haloTex, got ? 4 : 5.6, got ? 0.3 : 0.7, got ? 0x4a90ff : 0xffb020);
  if (!got) { const r = add(TX.lidRays, 5.4, 0.75, 0xffffff), r2 = add(TX.lidRays, 4.2, 0.55, 0xffe890); m.onBeforeRender = () => { const t = Game.time; r.material.rotation = t * 0.5; r2.material.rotation = -t * 0.8; m.material.emissiveIntensity = 0.85 + 0.3 * Math.sin(t * 4); }; }
  return m;
}

/* ---------- his face ----------
   Eight moods, from cocky to nearly done for. Blue means great, red means trouble. */
const MOODS = ['#e01818', '#f03020', '#ff6a1c', '#ff9c1c', '#ffd428', '#a8dc30', '#3ecc60', '#24c0d8', '#2e8cff'];
function paintMood(g, H, o) { // o: look -1..1, ouch, wet, win, t
  const t = o.t, col = MOODS[H], F = H <= 1 && !o.ouch ? '#9aa090' : '#8c8c98', FD = '#6c6c78', M = '#26222c', W = '#f2ede2', K = '#141018', low = H <= 2;
  g.save(); g.clearRect(0, 0, 128, 128); g.beginPath(); g.roundRect(4, 4, 120, 120, 20); g.clip();
  { const q = g.createRadialGradient(64, 60, 8, 64, 64, 86); q.addColorStop(0, col); q.addColorStop(1, '#120c1c'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }
  const bob = low ? Math.sin(t * 3) * 2.4 : Math.sin(t * 2) * 0.7; g.translate(64, 70); if (o.ouch) g.translate(Math.sin(t * 60) * 4, -2); g.rotate((low ? 0.16 * Math.sin(t * 2.2) : H <= 4 ? 0.06 : -0.04) + (o.ouch ? 0.14 : 0)); g.translate(-64, -70 + bob);
  const eye = (s, f) => { g.save(); g.translate(64 + s * 20, 66); f(s); g.restore(); };
  // ears: one has seen better days
  shapeOn(g, FD, [[20, 52], [20, 14], [52, 32]]); shapeOn(g, '#e8a0a0', [[26, 42], [27, 24], [42, 33]]);
  if (H > 4) { shapeOn(g, FD, [[108, 52], [108, 14], [76, 32]]); shapeOn(g, '#e8a0a0', [[102, 42], [101, 24], [86, 33]]); } else { shapeOn(g, FD, [[108, 52], [111, 32], [101, 33], [104, 21], [94, 27], [76, 32]]); shapeOn(g, '#e8a0a0', [[102, 44], [98, 35], [87, 34]]); }
  // head, white cheeks, brow, mask, muzzle
  const puffy = o.wet && !o.ouch ? 6 : 0; shapeOn(g, W, [[10 - puffy, 74], [18, 60], [40, 104], [22, 98 + puffy]]); shapeOn(g, W, [[118 + puffy, 74], [110, 60], [88, 104], [106, 98 + puffy]]);
  shapeOn(g, F, [[22, 42], [40, 26], [88, 26], [106, 42], [112, 70], [98, 98], [64, 116], [30, 98], [16, 70]]);
  for (const s of [-1, 1]) { const x = v => 64 + s * v; shapeOn(g, W, [[x(6), 48], [x(24), 42], [x(42), 54], [x(24), 53], [x(6), 60]]); shapeOn(g, M, [[x(5), 60], [x(22), 53], [x(43), 60], [x(47), 74], [x(32), 86], [x(12), 80]]); if (puffy) discOn(g, H <= 2 ? '#8a6aa8' : '#a8a4ac', x(27), 95, 14, 12); }
  shapeOn(g, W, [[54, 76], [74, 76], [86, 92], [64, 108], [42, 92]]);
  // eyes
  const ball = (h, px, py, top = 0) => s => { discOn(g, '#fff', 0, 0, 10.5, h); discOn(g, K, px + o.look * 4.2, py, 4.6, Math.min(5.2, h)); discOn(g, '#fff', px + o.look * 4.2 - 1.6, py - 2, 1.5); if (top) { g.fillStyle = M; g.fillRect(-12, -12, 24, top); } };
  const shut = s => { lineOn(g, W, 4, [[s * 8, -6], [-s * 6, 0], [s * 8, 6]]); }, swirl = s => { discOn(g, '#fff', 0, 0, 11); g.strokeStyle = K; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.52 + t * 7 * s, r = i * 0.36; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }, cross = () => { lineOn(g, '#fff', 5, [[-7, -7], [7, 7]]); lineOn(g, '#fff', 5, [[7, -7], [-7, 7]]); };
  const shiner = s => { discOn(g, '#7a3a86', 0, 2, 16, 14); discOn(g, '#a8508a', 0, 1, 12, 9); lineOn(g, K, 3.4, [[-9, 1], [0, 3], [9, 0]]); lineOn(g, '#d890c0', 2, [[-8, 7], [0, 9], [8, 6]]); }, brow = (s, a, b) => lineOn(g, K, 5, [[64 + s * 8, a], [64 + s * 32, b]]);
  if (o.ouch) { eye(-1, shut); eye(1, shut); }
  else if (o.win) { for (const s of [-1, 1]) eye(s, () => curveOn(g, '#fff', 5, [-9, 3, 0, -13, 9, 3])); }
  else if (H >= 8) { eye(-1, ball(9, 0, 1, 7)); eye(1, ball(9, 0, 1, 10)); brow(-1, 50, 40); brow(1, 56, 50); }
  else if (H === 7) { eye(-1, ball(10, 0, 0)); eye(1, ball(10, 0, 0)); brow(-1, 51, 46); brow(1, 51, 46); }
  else if (H === 6) { eye(-1, ball(10, 0, 0, 3)); eye(1, ball(10, 0, 0, 3)); }
  else if (H === 5) { eye(-1, ball(11, 0, 1)); eye(1, ball(11, 0, 1)); brow(-1, 46, 52); brow(1, 46, 52); }
  else if (H === 4) { eye(-1, ball(12, 0, 1)); eye(1, shiner); brow(-1, 43, 51); }
  else if (H === 3) { eye(-1, ball(12, 0, 2)); eye(1, shiner); brow(-1, 42, 52); }
  else if (H === 2) { eye(-1, swirl); eye(1, shiner); }
  else if (H === 1) { eye(-1, swirl); eye(1, swirl); }
  else { eye(-1, cross); eye(1, cross); }
  // nose and mouth
  discOn(g, K, 64, 84, 8, 5.6); discOn(g, '#fff', 61, 82, 2, 1.4);
  const teeth = (x0, x1, y, h, gone) => { g.fillStyle = K; g.beginPath(); g.roundRect(x0 - 2, y - 2, x1 - x0 + 4, h + 4, 5); g.fill(); const n = 6, w = (x1 - x0) / n; for (let i = 0; i < n; i++) if (!gone.includes(i)) { g.fillStyle = i === 1 ? '#ffd428' : '#fff'; g.fillRect(x0 + i * w + 0.6, y, w - 1.2, h); } };
  if (o.ouch) teeth(46, 82, 93, 11, H <= 3 ? [2, 4] : []);
  else if (o.wet) { discOn(g, K, 64, 97, low ? 6 : 4, low ? 6 : 3); }
  else if (o.win) { g.fillStyle = K; g.beginPath(); g.moveTo(42, 90); g.quadraticCurveTo(64, 122, 86, 90); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(48, 91, 32, 5); g.fillStyle = '#ffd428'; g.fillRect(54, 91, 6, 5); }
  else if (H >= 8) { curveOn(g, K, 4, [50, 95, 70, 104, 86, 88]); g.fillStyle = '#ffd428'; g.fillRect(72, 93, 5, 6); }
  else if (H === 7) curveOn(g, K, 4, [48, 94, 64, 106, 80, 94]);
  else if (H === 6) lineOn(g, K, 4, [[53, 98], [76, 97]]);
  else if (H === 5) curveOn(g, K, 4, [51, 100, 64, 92, 78, 100]);
  else if (H === 4) teeth(50, 78, 94, 7, []);
  else if (H === 3) teeth(47, 81, 93, 10, [2]);
  else { g.fillStyle = K; g.beginPath(); g.ellipse(64, 99, 15, low && H < 2 ? 10 : 8, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(55, 91, 6, 5); if (H === 2) g.fillRect(70, 91, 5, 5); g.fillStyle = '#f07088'; g.beginPath(); g.roundRect(63, 98, 12, 18 + Math.sin(t * 5) * 1.5, 6); g.fill(); lineOn(g, '#c04864', 1.6, [[69, 101], [69, 111]]); }
  // the damage: sticking plasters, sweat, a bandage, lumps
  const plaster = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#f0b890'; g.beginPath(); g.roundRect(-11, -4, 22, 8, 4); g.fill(); g.fillStyle = '#d89468'; g.fillRect(-4, -4, 8, 8); g.restore(); };
  if (H <= 5) plaster(32, 92, 0.6); if (H <= 3) plaster(95, 96, -0.7);
  if (H <= 5 && H >= 3) { const y = 36 + (t * 14) % 16; discOn(g, '#8adcff', 103, y, 3.4, 4.6); shapeOn(g, '#8adcff', [[100.4, y - 1.5], [103, y - 9], [105.6, y - 1.5]]); }
  // the cap slides off his head as things get worse
  if (H > 2) { g.save(); g.translate(64, 30); g.rotate([0, 0, 0, 0.42, 0.28, 0.14, 0, 0, -0.06][H]); g.translate(0, H === 3 ? -3 : 0); g.fillStyle = '#1c1a22'; g.beginPath(); g.moveTo(-34, 6); g.quadraticCurveTo(-32, -24, 0, -24); g.quadraticCurveTo(32, -24, 34, 6); g.closePath(); g.fill(); g.beginPath(); g.roundRect(14, -1, 46, 9, 4); g.fill(); g.fillStyle = '#d4302a'; g.fillRect(-9, -16, 18, 11); g.fillStyle = '#fff'; g.fillRect(-5, -12, 10, 3); lineOn(g, '#3a3644', 2, [[-33, 4], [33, 4]]); g.restore(); }
  else { discOn(g, '#e08890', 48, 24, 10, 12); discOn(g, '#f8b0b0', 45, 19, 3.5, 4.5); if (H <= 1) discOn(g, '#e08890', 80, 25, 8, 9); plaster(49, 22, 0.8); for (let i = 0; i < 3; i++) lineOn(g, F, 3, [[62 + i * 5, 28], [60 + i * 7, 17 - i % 2 * 4]]); }
  if (H <= 3) { shapeOn(g, '#ece6d8', [[20, 48], [23, 39], [107, 33], [108, 42]]); lineOn(g, '#c8c0ae', 1.5, [[22, 44], [107, 38]]); }
  g.restore();
  if (low && !o.wet) for (let i = 0; i < 3; i++) { const a = t * 3.4 + i * 2.094, x = 64 + Math.cos(a) * 46, y = 22 + Math.sin(a) * 9; discOn(g, K, x, y, 3.6, 2.8); discOn(g, 'rgba(230,240,255,.85)', x - 3, y - 4, 3.6, 2, 0.6 + Math.sin(t * 40) * 0.3); discOn(g, 'rgba(230,240,255,.85)', x + 3, y - 4, 3.6, 2, -0.6); }   // the flies have noticed
  if (o.wet) for (let i = 0; i < 4; i++) { const y = 118 - (t * 26 + i * 31) % 116, x = 14 + (i * 37) % 100 + Math.sin(t * 3 + i) * 3; g.strokeStyle = 'rgba(220,250,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 3 + i % 3, 0, 7); g.stroke(); }
}
const Mood8 = {
  ouch: 0, look: 0, next: 0, key: '',
  init() { this.g = $('mood').getContext('2d'); this.pips = [...document.querySelectorAll('.pip')]; const g = $('face').getContext('2d'); g.fillStyle = '#1c1a22'; g.beginPath(); g.moveTo(8, 44); g.quadraticCurveTo(8, 12, 32, 12); g.quadraticCurveTo(54, 12, 54, 44); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.roundRect(30, 38, 32, 11, 5); g.stroke(); g.fill(); g.beginPath(); g.moveTo(8, 44); g.quadraticCurveTo(8, 12, 32, 12); g.quadraticCurveTo(54, 12, 54, 44); g.closePath(); g.fill(); g.fillStyle = '#d4302a'; g.fillRect(20, 22, 20, 13); g.fillStyle = '#fff'; g.fillRect(24, 27, 12, 3); },   // his cap counts the lives
  update(dt) {
    const H = clamp(Player.health, 0, 8), t = Game.time; this.ouch -= dt; if (t > this.next || t < this.next - 4) { this.look = this.look ? 0 : Math.random() < 0.5 ? -1 : 1; this.next = t + 0.7 + Math.random() * 1.6; }
    const wet = !!Player.under && (Player.state === 'swim' || Player.state === 'fin'), win = Game.state === 'star' || Player.state === 'cheer', hit = this.ouch > 0, key = [H, H > 2 ? this.look : 0, wet, win, hit, H <= 5 || wet || hit ? t * 14 | 0 : t * 5 | 0].join(); if (key === this.key) return; this.key = key;
    paintMood(this.g, H, { look: H > 2 ? this.look : 0, ouch: hit, wet, win, t }); this.pips.forEach((p, i) => { const on = i < H; p.style.background = on ? MOODS[H] : '#221a30'; p.style.boxShadow = on ? '0 0 1.2vh ' + MOODS[H] : 'none'; });
  }
};
