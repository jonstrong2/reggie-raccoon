
/* =====================================================================
   LEVEL 4: THE CITY DUMP (in the back of the garbage truck)
   Five hills of junk at night. Every hill is the same recipe: a path that winds
   up at a steady grade, and the walls between its laps. One profile per compass
   direction feeds both the feet and the picture.
   ===================================================================== */
const junk = (n, kinds, base) => canvasTex(128, 128, g => {
  speckle(g, 128, 128, base, ['#2e2820', '#4a4030', '#5a4c38', '#3a3a2a'], 900, 4);
  for (let i = 0; i < n; i++) {
    const x = srand() * 128, y = srand() * 128, a = srand() * 6.283, z = 0.7 + srand() * 0.6, kind = kinds[(srand() * kinds.length) | 0], c = srand();
    for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) {
      if (x + ox < -22 || x + ox > 150 || y + oy < -22 || y + oy > 150) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.scale(z, z);
      const box = (w, h, col, hi) => { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-w / 2 + 1, -h / 2 + 2, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = hi; g.fillRect(-w / 2, -h / 2, w, 2); };
      if (kind === 'bag') { const col = c < 0.6 ? ['#1d1d24', '#4a4a58'] : c < 0.85 ? ['#a8a79c', '#d0cfc4'] : ['#2c4a78', '#5a80b8']; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(1, 3, 12, 11, 0, 0, 7); g.fill(); g.fillStyle = col[0]; g.beginPath(); g.ellipse(0, 0, 11, 10, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-3, -8); g.lineTo(-5, -15); g.lineTo(5, -15); g.lineTo(3, -8); g.fill(); g.strokeStyle = col[1]; g.lineWidth = 1.6; g.beginPath(); g.arc(-2, -1, 6, 3.4, 5); g.moveTo(3, 1); g.lineTo(6, 5); g.moveTo(-1, 3); g.lineTo(-3, 7); g.stroke(); }
      else if (kind === 'box') { box(19, 14, '#a97c46', '#d0a468'); g.fillStyle = '#e0c890'; g.fillRect(-2, -7, 4, 14); }
      else if (kind === 'can') { box(6, 11, ['#c8342a', '#3a8ad0', '#4aa848', '#e0b030'][c * 4 | 0], '#eee'); g.fillStyle = '#dfe4e6'; g.fillRect(-3, -6, 6, 2); g.fillRect(-3, 4, 6, 2); }
      else if (kind === 'tire') { g.lineWidth = 7; g.strokeStyle = '#17161a'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#4c4a54'; g.beginPath(); g.arc(0, 0, 11, 3, 5); g.stroke(); g.setLineDash([2, 3]); g.strokeStyle = '#34323a'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.stroke(); }
      else if (kind === 'metal') { box(16 + c * 8, 9, ['#8d9aa0', '#7c4a28', '#5c7a86', '#b8bcb8'][c * 4 | 0], '#cdd6da'); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-4, -4, 1, 8); g.fillRect(3, -4, 1, 8); }
      else if (kind === 'white') { box(16, 20, '#b9bcb2', '#dcdcd0'); g.fillStyle = '#5a666c'; g.beginPath(); g.arc(0, 2, 5.5, 0, 7); g.fill(); g.fillStyle = '#9cc0d0'; g.beginPath(); g.arc(-1, 1, 2.5, 0, 7); g.fill(); }
      else if (kind === 'food') { if (c < 0.4) { g.strokeStyle = '#f0ce3c'; g.lineWidth = 3; for (const q of [0.4, 1.6, 2.8]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(q) * 7, Math.sin(q) * 3, Math.cos(q) * 9, Math.sin(q) * 9); g.stroke(); } } else if (c < 0.7) { g.strokeStyle = '#f2efe2'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-9, 0); g.lineTo(7, 0); for (const q of [-5, -1, 3]) { g.moveTo(q, -4); g.lineTo(q, 4); } g.stroke(); g.fillStyle = '#f2efe2'; g.beginPath(); g.moveTo(5, -4); g.lineTo(11, 0); g.lineTo(5, 4); g.fill(); } else { g.fillStyle = '#c83020'; g.beginPath(); g.arc(0, 0, 5, 0, 5.2); g.lineTo(0, 0); g.fill(); g.fillStyle = '#fff2d0'; g.beginPath(); g.arc(3, -2, 3, 0, 7); g.fill(); } }
      g.restore();
    }
  }
});
Object.assign(TX, {
  bags: junk(80, ['bag', 'bag', 'bag', 'bag', 'can', 'food', 'box'], '#3a342a'),
  mixed: junk(100, ['bag', 'box', 'metal', 'can', 'tire', 'food', 'metal', 'white'], '#4a3f30'),
  tyres: junk(80, ['tire', 'tire', 'tire', 'tire', 'metal', 'can'], '#2c2824'),
  scrapHill: junk(90, ['white', 'white', 'metal', 'metal', 'metal', 'box'], '#54463a'),
  muck: canvasTex(64, 64, g => { speckle(g, 64, 64, '#5c5038', ['#4a4230', '#6c5e42', '#3e3a2a', '#66603c'], 620, 4); for (let i = 0; i < 16; i++) { g.fillStyle = ['#c8c4b4', '#8a3a30', '#3a6a8a', '#b89a4a', '#9aa3a6'][i % 5]; g.fillRect(srand() * 62, srand() * 62, 1 + srand() * 4, 1 + srand() * 2); } }),
  tread: canvasTex(64, 64, g => { speckle(g, 64, 64, '#8a7450', ['#7a6644', '#9a845e', '#6c5a3c'], 520, 3); for (let i = 0; i < 9; i++) { g.fillStyle = ['#d8d2c0', '#a04838', '#a8b0b4'][i % 3]; g.fillRect(srand() * 62, srand() * 62, 1 + srand() * 2, 1 + srand()); } }),
  dozer: canvasTex(32, 32, g => { speckle(g, 32, 32, '#f0a818', ['#e09a10', '#f8b830', '#c07818'], 60, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 2, 32, 2); g.fillStyle = '#8a4a18'; g.fillRect(20, 24, 5, 4); }),
  haul: canvasTex(32, 32, g => { speckle(g, 32, 32, '#3f8a4a', ['#378042', '#4a9a56', '#6a5a30'], 60, 3); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, 2, 32); g.fillRect(16, 0, 2, 32); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(2, 0, 1, 32); g.fillRect(18, 0, 1, 32); })
});
const nightSky = canvasTex(64, 256, g => { const q = g.createLinearGradient(0, 0, 0, 145); q.addColorStop(0, '#0a1030'); q.addColorStop(0.5, '#1c2a5c'); q.addColorStop(0.8, '#4a4a78'); q.addColorStop(1, '#8a6a5c'); g.fillStyle = q; g.fillRect(0, 0, 64, 256); });

/* ---------- the hills ---------- */
// R foot, rt top of the path, N laps, H height, w half the path's width, turn: compass direction the path starts at
const DUMP = { x: 0, z: -35, R: 205, pit: { x: 0, z: -190, r: 36 } };
const HEAPS = [
  { name: 'MT. TRASHMORE', x: 0, z: -62, R: 78, rt: 20, N: 2.5, H: 60, w: 4.6, tex: 'mixed', turn: 0, gaps: [[0.7, 0.725], [1.62, 1.64], [2.06, 2.13]] },
  { name: 'TIRE HILL', x: -116, z: 30, R: 52, rt: 13, N: 1.5, H: 27, w: 4.2, tex: 'tyres', turn: 0.25, gaps: [] },
  { name: 'APPLIANCE HILL', x: 118, z: 22, R: 52, rt: 14, N: 1.6, H: 27.6, w: 4.2, tex: 'scrapHill', turn: 0.75, gaps: [[0.9, 0.921]] },
  { name: 'BAG HILL', x: -122, z: -128, R: 44, rt: 13, N: 1.5, H: 22, w: 4.2, tex: 'bags', turn: 0.21, gaps: [] },
  { name: 'STINK HILL', x: 126, z: -130, R: 42, rt: 12, N: 1.4, H: 21, w: 4.2, tex: 'bags', turn: 0.79, gaps: [[0.75, 0.777]] }
];
for (const h of HEAPS) { h.R0 = h.R - h.w - 3; h.k = (h.R0 - h.rt) / h.N; h.per = h.H / h.N; h.run = h.k - 2 * h.w; }
const hR = (h, s) => h.R0 - h.k * s, hY = (h, s) => h.H * clamp(s / h.N, 0, 1);
const hWalk = (h, s) => 6.2832 * (s < h.N ? h.R0 * s - h.k * s * s / 2 : h.R0 * h.N - h.k * h.N * h.N / 2 + h.rt * (s - h.N));   // distance walked by s
const hTear = (h, s) => { let t = 0; for (const [a, b] of h.gaps) t = Math.max(t, clamp(Math.min(s - a, b - s) * 6.2832 * hR(h, s) / 1.2, 0, 1)); return t; };
function onHill(h, s, u = 0) { const a = (s + h.turn) * 6.2832, r = hR(h, s) + u; return { x: h.x + Math.sin(a) * r, y: hY(h, s), z: h.z + Math.cos(a) * r, a, out: [Math.sin(a), Math.cos(a)], up: [Math.cos(a), -Math.sin(a)] }; }
const hLap = (h, x, z) => ((Math.atan2(x - h.x, z - h.z) / 6.2832 - h.turn) % 1 + 2) % 1;
function hillSpot(h, x, y, z) { // which part of the path is this, if any
  const d = Math.hypot(x - h.x, z - h.z), f = hLap(h, x, z); let best = null;
  for (let s = f; s <= h.N; s++) { const u = d - hR(h, s), dy = Math.abs(y - hY(h, s)); if (Math.abs(u) < h.w + 1.2 && dy < 5 && (!best || dy < best.dy)) best = { s, u, dy }; }
  return best;
}
// a gap in the path is a chute that tips you out over the edge
const dipOut = (h, s, y) => { const t = h.gaps.length ? hTear(h, s) : 0; return t ? lerp(y, Math.max(0, y - 15), t) : y; }, dipIn = (h, s, y) => { const t = h.gaps.length ? hTear(h, s) : 0; return y - 2.5 * t; };
function hProfile(h, f) { // [r, y] from the foot to the middle: wall, path, wall, path ... wall, top
  const N = Math.floor(h.N - f) + 1, o0 = dipOut(h, f, hY(h, f)), seq = [[hR(h, f) + h.w + h.run * Math.min(1, hY(h, f) / h.per), 0]];
  for (let n = 0; n < N; n++) { const s = f + n, y = hY(h, s), r = hR(h, s); seq.push([r + h.w, n ? dipOut(h, s, y) : o0], [r - h.w, dipIn(h, s, y)]); }
  const s = f + N - 1; seq.push([hR(h, s) - h.w - h.run * (h.H - hY(h, s)) / h.per, h.H], [0, h.H]); return seq;
}
function hillAtSpot(h, d, f) { // the same line, without building it
  let r0 = hR(h, f) + h.w + h.run * Math.min(1, hY(h, f) / h.per), y0 = 0; if (d >= r0) return 0;
  for (let s = f; s <= h.N; s++) {
    const y = hY(h, s), r = hR(h, s), a = r + h.w, ya = dipOut(h, s, y); if (d >= a) return lerp(ya, y0, (d - a) / Math.max(1e-5, r0 - a));
    const b = r - h.w, yb = dipIn(h, s, y); if (d >= b) return lerp(yb, ya, (d - b) / (a - b)); r0 = b; y0 = yb;
  }
  const s = f + Math.floor(h.N - f), t = hR(h, s) - h.w - h.run * (h.H - hY(h, s)) / h.per; return d >= t ? lerp(h.H, y0, (d - t) / Math.max(1e-5, r0 - t)) : h.H;
}
const bankAt = (a, r) => { const q = r - DUMP.R; if (q <= 0) return 0; if (q < 7) return q * 1.7; return 11.9 + (q - 7) * (0.42 + 0.14 * Math.sin(a * 7 + 1) + 0.1 * Math.sin(a * 13)); };   // the wall of rubbish round the edge
function dumpHeight(x, z) {
  for (const h of HEAPS) { const dx = x - h.x, dz = z - h.z, d2 = dx * dx + dz * dz; if (d2 < h.R * h.R) return hillAtSpot(h, Math.sqrt(d2), hLap(h, x, z)); }
  const dx = x - DUMP.x, dz = z - DUMP.z, r = Math.hypot(dx, dz); return r > DUMP.R ? bankAt(Math.atan2(dx, dz), r) : 0;
}
const ripple = (l, a, b) => (Math.sin(l * a) + Math.sin(l * a * 0.43 + b)) / 2;
function hillMesh(h) {
  const chunks = new Map(), M = Math.round(h.R * 2.6), end = h.N % 1, cuts = new Set([0, 1, end - 1e-5, end + 1e-5]); for (let i = 1; i < M; i++) cuts.add(i / M);
  for (const [a, b] of h.gaps) { const d = 1.2 / (6.2832 * hR(h, a)); for (const s of [a, a + d, b - d, b]) cuts.add(s % 1); }
  const fs = [...cuts].sort((a, b) => a - b).filter((f, i, l) => !i || f - l[i - 1] > 5e-6);
  for (let c = 0; c < fs.length - 1; c++) {
    const f0 = fs[c], f1 = fs[c + 1]; if (f1 - f0 < 3e-5) continue; const A = hProfile(h, f0 + 1e-7), B = hProfile(h, f1 - 1e-7), n = A.length; if (B.length !== n) continue;
    for (let i = 0; i < n - 1; i++) {
      const wall = i % 2 === 0, top = i === n - 2, k0 = i >> 1, tA = hTear(h, f0 + k0), tB = hTear(h, f1 + k0), torn = !wall && !top && (tA > 0.01 || tB > 0.01), side = Math.abs(tA - tB) > 0.03, at = wall ? [0, 0.2, 0.4, 0.6, 0.8, 1] : top ? [0, 0.4, 0.75, 1] : [0, 0.12, 0.5, 0.88, 1];
      const pt = (P, f, t) => { const a = P[i], b = P[i + 1], an = (f + h.turn) * 6.2832, r = lerp(a[0], b[0], t); return { an, r, y: lerp(a[1], b[1], t), m: wall ? (b[1] - a[1]) / Math.max(0.3, a[0] - b[0]) : torn ? (b[1] - a[1]) / (a[0] - b[0]) : 0, l: hWalk(h, f + k0), x: h.x + Math.sin(an) * r, z: h.z + Math.cos(an) * r }; };
      for (let k = 0; k < at.length - 1; k++) {
        const o = chunkOf(chunks, wall || torn ? TX[h.tex] : top || k === 0 || k === 3 ? TX.muck : TX.tread, h.x + ',' + (f0 * (h.R > 60 ? 4 : 2) | 0)), a = pt(A, f0, at[k]), b = pt(A, f0, at[k + 1]), d = pt(B, f1, at[k]), e = pt(B, f1, at[k + 1]);
        for (const p of [a, d, e, a, e, b]) {
          const hs = side && torn ? (tB > tA ? 1 : -1) * -2.5 : wall ? ripple(p.l + p.y * 0.5, 0.33, 1.3) * 0.9 : 0, sn = Math.sin(p.an), cs = Math.cos(p.an), nx = p.m * sn - hs * cs, nz = p.m * cs + hs * sn, q = Math.hypot(nx, 1, nz), v = wall || torn ? 0.86 + 0.2 * ripple(p.l - p.y, 0.21, 3) : 0.95;
          o.pos.push(p.x, p.y, p.z); o.nor.push(nx / q, 1 / q, nz / q); o.col.push(v, v, v);
          if (side && !top) o.uv.push((p.r + p.l) / 13, p.y / 11); else if (wall || torn) o.uv.push(p.l / 13, (p.y - (torn ? p.r : 0)) / 11); else o.uv.push(p.x / 8, -p.z / 8);
        }
      }
    }
  }
  groundMeshes(chunks);
}
function dumpGround() {
  { const g = new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 65, u.getY(i) * 65); deco(g, TX.muck, DUMP.x, 0, DUMP.z); }
  const ch = new Map(), n = 180, P = (i, k) => { const a = i / n * 6.2832, r = DUMP.R + [0, 3.5, 7, 22, 45, 80][k]; return [DUMP.x + Math.sin(a) * r, bankAt(a, r), DUMP.z + Math.cos(a) * r, i * 6.2832 * DUMP.R / n / 13, [0, 0.6, 1.2, 2.4, 4.2, 7][k], a, k < 3 ? 1.7 : 0.45]; };
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const o = chunkOf(ch, [TX.bags, TX.mixed, TX.scrapHill, TX.mixed, TX.tyres, TX.mixed][i / 30 | 0], i / 30 | 0), a = P(i, k), b = P(i, k + 1), c = P(i + 1, k + 1), d = P(i + 1, k); for (const p of [a, c, d, a, b, c]) { const l = Math.hypot(p[6], 1), v = 0.78 + 0.12 * ripple(p[3] * 13 + p[4] * 9, 0.21, 3); o.pos.push(p[0], p[1], p[2]); o.nor.push(-Math.sin(p[5]) * p[6] / l, 1 / l, -Math.cos(p[5]) * p[6] / l); o.uv.push(p[3], p[4]); o.col.push(v, v, v); } }
  groundMeshes(ch);
}

/* ---------- things that live in it ---------- */
const dust = (x, y, z, n = 10, v = 5) => puff(x, y, z, 0xa89468, n, v);
class TrashRat extends SewerRat {                                 // under the rubbish until you come close
  constructor(x, y, z) { super(x, z, y); this.buried = true; this.model.visible = false; }
  update(dt) {
    if (this.buried) { this.model.visible = false; if (this.distToPlayer() < 12 && Math.abs(Player.pos.y - this.pos.y) < 4) { this.buried = false; this.pop = 0.45; this.set('telegraph'); Sound.hiss(); dust(this.pos.x, this.pos.y + 0.3, this.pos.z, 14, 6); } return; }
    super.update(dt); if (this.pop > 0) { this.pop -= dt; this.model.position.y += Math.sin(Math.max(0, this.pop) / 0.45 * Math.PI) * 1.8; }
  }
  shadow() { super.shadow(); if (this.buried && this.blob) this.blob.visible = false; }
}
class BagThing extends Enemy {                                    // one more trash bag. Until it isn't
  constructor(x, y, z) {
    super(x, y, z); this.r = 0.85; this.h = 1.7; this.asleep = true; this.yaw = this.home.x; const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0, 0, root); World.group.add(root);
    part(new THREE.IcosahedronGeometry(1, 1), TX.cap, 0, 0.75, 0, b).scale.set(1, 0.85, 1); part(CONE(0.3, 0.65, 5), TX.cap, 0, 1.7, 0, b).rotation.x = Math.PI; bake(b);
    const f = this.face0 = pivot(0, 0.85, 0.1, b); angryFace(f, 0.15, 0.85, 1.7); for (const s of [-1, 1]) part(CONE(0.1, 0.24, 4), TX.white, s * 0.2, -0.32, 0.93, f).rotation.x = Math.PI; bake(f); f.visible = false;
  }
  think(dt) {
    const d = this.distToPlayer(), near = Math.abs(Player.pos.y - this.pos.y) < 4;
    if (this.asleep) { if (d < 6.5 && near) { this.asleep = false; this.face0.visible = true; this.set('telegraph'); Sound.gargle(); } return; }
    if (this.state === 'telegraph') { this.face(Player.pos.x, Player.pos.z, dt, 12); this.body.scale.set(1 + Math.sin(this.t * 40) * 0.06, 1 + Math.min(0.35, this.t), 1); if (this.t > 0.5) this.set('attack'); return; }
    const k = (this.t % 0.55) / 0.55, up = Math.sin(k * Math.PI); this.body.position.y = up * 1.1; this.body.scale.set(1.12 - up * 0.2, 0.85 + up * 0.3, 1.12 - up * 0.2);
    this.face(Player.pos.x, Player.pos.z, dt, 4); if (!this.walk(d < 26 && near ? 6.8 : 0, dt)) this.yaw += 1;
    if (d > 30) { this.asleep = true; this.face0.visible = false; this.pos.copy(this.home); this.body.position.y = 0; this.body.scale.set(1, 1, 1); this.set('patrol'); }
  }
  kill() { if (this.dead) return; super.kill(); for (const c of [0xc83020, 0xf0ce3c, 0xdfe4e6, 0x4aa848]) puff(this.pos.x, this.pos.y + 1, this.pos.z, c, 4, 6); }
  bump() { if (this.asleep) return pushAway(Player.pos, this.pos, this.r + CFG.radius); if (hurtPlayer(1, this.pos.x, this.pos.z)) this.set('telegraph'); }
}
class Gull extends Enemy {                                        // circles, screams, dives. Beak in the dirt means whack it
  constructor(x, y, z, reach = 11) {
    super(x, y, z); this.reach = reach; this.r = 0.75; this.h = 1.1; this.set('fly'); this.a = rand(0, 6); this.rest = 2; const root = this.model = new THREE.Group(), b = this.body = pivot(0, 0.5, 0, root); World.group.add(root);
    part(SPH(0.5, 9, 7), TX.white, 0, 0, 0, b).scale.set(0.85, 0.8, 1.5); part(SPH(0.34, 8, 6), TX.white, 0, 0.35, 0.75, b); part(CONE(0.13, 0.55, 5), TX.carrot, 0, 0.3, 1.25, b).rotation.x = Math.PI / 2; part(BOX(0.5, 0.08, 0.6), TX.tin, 0, 0.05, -0.95, b); for (const s of [-1, 1]) { part(BOX(0.07, 0.12, 0.12), TX.cap, s * 0.24, 0.42, 0.95, b); part(BOX(0.24, 0.07, 0.1), TX.cap, s * 0.2, 0.54, 0.98, b).rotation.z = s * 0.5; } bake(b);
    this.wings = [-1, 1].map(s => { const w = pivot(s * 0.35, 0.1, 0, b); part(BOX(1.3, 0.09, 0.7), TX.white, s * 0.65, 0, 0, w); part(BOX(0.7, 0.08, 0.5), TX.tin, s * 1.6, 0, -0.08, w); return w; });
  }
  think(dt) {
    const P = Player, H = this.home, d = Math.hypot(P.pos.x - H.x, P.pos.z - H.z); let flap = 7, amp = 0.5, tilt = 0; this.rest -= dt;
    if (this.state === 'fly') {
      this.a += dt * 0.8; const tx = H.x + Math.cos(this.a) * this.reach, tz = H.z + Math.sin(this.a) * this.reach; this.face(tx, tz, dt, 4); const k = Math.min(1, 2.2 * dt); this.pos.x += (tx - this.pos.x) * k; this.pos.z += (tz - this.pos.z) * k; this.pos.y += (H.y + Math.sin(this.a * 3) * 0.7 - this.pos.y) * k;
      if (this.rest <= 0 && d < this.reach + 13 && P.pos.y < this.pos.y && P.pos.y > H.y - 16 && this.distToPlayer() < 17) { this.set('telegraph'); Sound.tone(1500, 900, 0.18, 'sawtooth', 0.14); Sound.tone(1600, 800, 0.25, 'sawtooth', 0.14, 0.2); }
    } else if (this.state === 'telegraph') { this.face(P.pos.x, P.pos.z, dt, 12); flap = 24; amp = 0.8; this.pos.y += dt * 1.5; if (this.t > 0.75) { const q = new V3(P.pos.x + P.vel.x * 0.3, P.pos.y + 0.3, P.pos.z + P.vel.z * 0.3).sub(this.pos); this.v = q.normalize().multiplyScalar(21); this.yaw = Math.atan2(q.x, q.z); this.set('attack'); } }
    else if (this.state === 'attack') { tilt = 0.9; flap = 0; amp = 0; this.pos.addScaledVector(this.v, dt); const g = groundAt(this.pos.x, this.pos.y + 1, this.pos.z, 0.2).h; if (this.pos.y <= g + 0.1) { this.pos.y = g; dust(this.pos.x, g + 0.2, this.pos.z, 8, 4); Sound.land(); this.set('stuck'); } else if (this.t > 1.6) { this.rest = 3; this.set('fly'); } }
    else if (this.state === 'stuck') { tilt = 1.5; flap = 18; amp = 0.35; if (this.t > 1.5) { this.rest = 2.4; this.set('fly'); } }
    this.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (Math.sin(Game.time * flap) * amp + (this.state === 'attack' ? 0.9 : 0.1)); }); this.body.rotation.x += (tilt - this.body.rotation.x) * Math.min(1, 14 * dt);
  }
  bump() { if (this.state === 'attack' && hurtPlayer(1, this.pos.x, this.pos.z)) { this.rest = 3; this.set('fly'); } }
}

function plowModel() { Soft.on = false; try { return plowParts(); } finally { Soft.on = true; } }      // machines keep their corners
function plowParts() {                                          // returns the machine and the bits of it that move
  const top = new THREE.Group(), root = pivot(0, 0, 0, top); const Y = TX.dozer, T = TX.tire, S = TX.tin;
  for (const s of [-1, 1]) { part(BOX(1.5, 1.7, 7), T, s * 2.6, 1.1, 0, root); for (const e of [-1, 1]) { const w = part(CYL(0.95, 0.95, 1.6, 12), T, s * 2.6, 1.05, e * 3.4, root); w.rotation.z = 1.5708; } for (const q of [-2.6, -0.9, 0.9, 2.6]) { const w = part(CYL(0.6, 0.6, 1.75, 10), S, s * 2.6, 0.95, q, root); w.rotation.z = 1.5708; } for (let q = -3; q <= 3; q++) part(BOX(1.65, 0.2, 0.35), S, s * 2.6, 2, q, root); }
  part(BOX(4.4, 1.9, 6.4), Y, 0, 2.6, -0.1, root); part(BOX(4.6, 0.5, 6.6), TX.hazard, 0, 1.75, -0.1, root); part(BOX(3.8, 2, 2.6), Y, 0, 4.2, -2, root);
  // cab with the driver in it
  part(BOX(3.8, 0.4, 3.4), Y, 0, 6.9, 0.7, root); for (const a of [-1.7, 1.7]) for (const b of [-0.8, 2.2]) part(BOX(0.3, 3.4, 0.3), Y, a, 5.2, b, root);
  const eyes = new THREE.MeshBasicMaterial({ color: 0xffe860 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(BOX(1.15, 0.8, 0.3), eyes); e.position.set(s * 1.25, 3.05, 3.15); e.rotation.z = s * 0.3; root.add(e); part(BOX(1.7, 0.35, 0.5), TX.cap, s * 1.2, 3.65, 3.2, root).rotation.z = s * 0.38; }
  const r = pivot(0, 4.6, 0.6, root); part(SPH(0.95, 9, 7), TX.rat, 0, 0, 0, r); const h = pivot(0, 1.1, 0.25, r); part(SPH(0.72, 9, 7), TX.rat, 0, 0, 0, h); const sn = part(CONE(0.42, 1, 7), TX.rat, 0, -0.12, 0.8, h); sn.rotation.x = 1.5708; part(SPH(0.16), TX.pink, 0, -0.12, 1.35, h); for (const s of [-1, 1]) part(SPH(0.4, 8, 6), TX.pink, s * 0.62, 0.55, -0.1, h); angryFace(h, 0.22, 0.58, 0.9); part(CYL(0.5, 0.5, 0.35, 8), TX.dozer, 0, 0.75, 0, h); const wh = part(new THREE.TorusGeometry(0.55, 0.1, 5, 12), TX.cap, 0, 0.1, 1.35, r); wh.rotation.x = -0.6;
  // roof hatch: the weak point
  part(CYL(1.35, 1.5, 0.35, 14), TX.hazard, 0, 7.25, 0.7, root); const btn = new THREE.Mesh(SPH(1, 14, 8), new THREE.MeshBasicMaterial({ color: 0xff3020 })); btn.position.set(0, 7.4, 0.7); btn.scale.y = 0.7; root.add(btn); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xff4030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75 })); gl.scale.setScalar(5); gl.position.set(0, 7.8, 0.7); root.add(gl);
  // plow
  const pl = pivot(0, 0, 4.6, root); part(BOX(8, 2.4, 0.5), S, 0, 1.7, 0, pl); part(BOX(8, 0.5, 1), S, 0, 0.45, 0.35, pl); part(BOX(8, 0.5, 0.9), S, 0, 3, 0.3, pl); for (let i = -3; i <= 3; i++) { const t = part(CONE(0.42, 1.2, 4), TX.white, i * 1.15, 0.6, 1.1, pl); t.rotation.x = 1.5708; } for (const s of [-1.6, 1.6]) part(BOX(0.5, 0.5, 2.4), Y, s, 1.6, -1.1, pl);
  // digging arm folded over the back like a scorpion tail
  const arm = pivot(0, 0, 0, root); const a1 = part(BOX(0.8, 5.4, 1), Y, 0, 6.6, -4.4, arm); a1.rotation.x = -0.45; const a2 = part(BOX(0.7, 4.4, 0.8), Y, 0, 10, -4, arm); a2.rotation.x = 1; part(CYL(0.6, 0.6, 1.1, 10), S, 0, 9, -5.6, arm).rotation.z = 1.5708; const bk = pivot(0, 11.1, -1.9, arm); part(BOX(2.2, 1.5, 1.5), S, 0, -0.5, 0, bk); for (const i of [-0.8, 0, 0.8]) part(CONE(0.25, 0.9, 4), TX.white, i, -1.5, 0.5, bk).rotation.x = Math.PI;
  for (const s of [-1.4, 1.4]) { part(CYL(0.22, 0.22, 2, 8), S, s, 6, -2.8, root);  }
  for (const g of [r, h, pl, bk, arm]) bake(g); bake(root); return { top, root, driver: r, arm, btn, gl };
}
/* ---------- THE RAT KING ----------
   Revs, charges, turns badly. Leave a wreck between you and him and he stalls: climb the hood, stomp the button on the roof.
   The button works while he is driving too, if you can get up there. */
class RatKing extends Enemy {
  constructor() {
    const A = DUMP.pit; super(A.x, 0, A.z - 14); this.r = 2.4; this.h = 6; this.hp = 3; this.invuln = 0; this.awake = false; this.v = 0; this.n = 0; const m = this.m = plowModel(); this.model = m.top; m.top.scale.setScalar(0.85); World.group.add(m.top);
    this.birds = pivot(0, 10, 0.6, m.top); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), new THREE.MeshBasicMaterial({ color: 0xffe040 })); b.position.set(Math.cos(i * 1.57) * 1.7, 0, Math.sin(i * 1.57) * 1.7); this.birds.add(b); }
    this.hood = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 3, noCam: true }; this.up = false; this.sweep = new THREE.Mesh(new THREE.RingGeometry(3.2, 8.4, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff4020, transparent: true, opacity: 0.28, depthWrite: false })); this.sweep.visible = false; World.group.add(this.sweep);
  }
  center() { return new V3(this.pos.x, 2.5, this.pos.z); }
  here() { const A = DUMP.pit; return Math.hypot(Player.pos.x - A.x, Player.pos.z - A.z) < A.r + 1; }
  local() { const dx = Player.pos.x - this.pos.x, dz = Player.pos.z - this.pos.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw); return [dx * c - dz * s, dx * s + dz * c]; }   // [across, ahead]
  solid(on) { const S = World.solids; if (on === this.up) return; this.up = on; if (on) { const q = Math.abs(Math.sin(this.yaw)) > 0.7, a = q ? 2.9 : 2, b = q ? 2 : 2.9; Object.assign(this.hood, { x0: this.pos.x - a, x1: this.pos.x + a, z0: this.pos.z - b, z1: this.pos.z + b }); S.push(this.hood); } else S.splice(S.indexOf(this.hood), 1); }
  speed() { return [0, 23, 20.5, 18][this.hp]; }
  think(dt) {
    const P = Player, A = DUMP.pit, s = this.state, on = this.here(); this.invuln -= dt; let shake = 0, lean = 0;
    if (on && !this.awake) { this.awake = true; this.set('intro'); Sound.roar(); HUD.toast('THE RAT KING! That is his plow.', 2.5); }
    if (!on && this.awake) { this.gone = (this.gone || 0) + dt; if (this.gone > 3) { this.awake = false; this.solid(false); this.set('patrol'); } } else this.gone = 0;
    if (s === 'patrol') { this.solid(false); this.pos.set(A.x, 0, A.z - 14); this.yaw = 0; shake = 0.02; }
    else if (s === 'intro') { this.face(P.pos.x, P.pos.z, dt, 4); shake = 0.08; if (this.t > 1.3) this.set('telegraph'); }
    else if (s === 'telegraph') { this.solid(false); this.face(P.pos.x, P.pos.z, dt, 5); shake = 0.1; lean = -0.07; if (Math.random() < 0.4) dust(this.pos.x - Math.sin(this.yaw) * 4, 0.4, this.pos.z - Math.cos(this.yaw) * 4, 1, 5); if (this.t > [0, 0.55, 0.7, 0.9][this.hp]) { this.set('attack'); this.v = 6; Sound.noise(0.9, 160, 0.8); Sound.tone(70, 190, 0.8, 'sawtooth', 0.2); } }
    else if (s === 'attack') {
      this.v = Math.min(this.speed(), this.v + 34 * dt); this.face(P.pos.x, P.pos.z, dt, 0.85); this.pos.x += Math.sin(this.yaw) * this.v * dt; this.pos.z += Math.cos(this.yaw) * this.v * dt; shake = 0.05; lean = 0.05; if (Math.random() < 0.5) dust(this.pos.x - Math.sin(this.yaw) * 4, 0.3, this.pos.z - Math.cos(this.yaw) * 4, 1, 4);
      const nx = this.pos.x + Math.sin(this.yaw) * 4.2, nz = this.pos.z + Math.cos(this.yaw) * 4.2, w = World.wrecks.find(w => Math.hypot(clamp(nx, w.x0, w.x1) - nx, clamp(nz, w.z0, w.z1) - nz) < 1.8);
      if (w) { this.pos.x -= Math.sin(this.yaw) * 1.2; this.pos.z -= Math.cos(this.yaw) * 1.2; Cam.shake = 0.6; Sound.crash(); dust(nx, 2, nz, 20, 9); puff(nx, 2, nz, 0xffa020, 10, 8); this.turnTo = Math.round(this.yaw / 1.5708) * 1.5708; this.set('stunned'); HUD.toast(this.hp === 3 ? 'STALLED! Up on the hood and stomp the button!' : 'STALLED!', 2); }
      else if (Math.hypot(this.pos.x - A.x, this.pos.z - A.z) > A.r - 4.5) { const dx = this.pos.x - A.x, dz = this.pos.z - A.z, k = (A.r - 4.5) / Math.hypot(dx, dz); this.pos.x = A.x + dx * k; this.pos.z = A.z + dz * k; if (this.t > 0.35) { Sound.land(); this.next(); } }
      else if (this.t > 3.2) this.next();
    } else if (s === 'spin') { // last hit: the digger arm goes round
      this.sweep.visible = true; this.sweep.position.set(this.pos.x, 0.15, this.pos.z); const go = this.t > 0.8; this.sweep.material.opacity = go ? 0.5 : 0.15 + Math.abs(Math.sin(this.t * 14)) * 0.25; if (go) { this.yaw += 11 * dt; if (Math.random() < 0.2) Sound.noise(0.12, 500, 0.4); const d = this.distToPlayer(); if (d > 2.6 && d < 8.4 && P.pos.y < 1.5) hurtPlayer(1, this.pos.x, this.pos.z); } if (this.t > 2) { this.sweep.visible = false; this.set('telegraph'); }
    } else if (s === 'stunned') { this.yaw = turnToward(this.yaw, this.turnTo, 9 * dt); if (this.t > 0.25) this.solid(true); lean = 0.06; if (Math.random() < 0.25) puff(this.pos.x, 3.4, this.pos.z, 0x50505a, 1, 3); if (this.t > 4.6) this.next(); }
    else if (s === 'reeling') { shake = 0.12; if (this.t > 1.5) this.next(); }
    else if (s === 'reverse') { // beep, beep, beep: back out into the open before the next go
      const dx = A.x - this.pos.x, dz = A.z - this.pos.z, d = Math.hypot(dx, dz); shake = 0.05; this.yaw = turnToward(this.yaw, Math.atan2(-dx, -dz), 6 * dt); if (d > 7) { this.pos.x += dx / d * 15 * dt; this.pos.z += dz / d * 15 * dt; } this.beep = (this.beep || 0) - dt; if (this.beep <= 0) { this.beep = 0.32; Sound.tone(1150, 1150, 0.14, 'square', 0.09); } if (d <= 7 || this.t > 2) this.set(this.hp === 1 && this.n % 2 === 0 ? 'spin' : 'telegraph');
    }
    if (s !== 'spin') this.sweep.visible = false;
    const m = this.m; m.root.position.set(Math.sin(Game.time * 71) * shake, Math.abs(Math.sin(Game.time * 53)) * shake, 0); m.root.rotation.x += (lean - m.root.rotation.x) * Math.min(1, 8 * dt); m.driver.rotation.z = Math.sin(Game.time * (s === 'stunned' ? 5 : 11)) * (s === 'stunned' ? 0.25 : 0.06); m.arm.rotation.x += ((s === 'spin' ? 0.55 : 0) - m.arm.rotation.x) * Math.min(1, 6 * dt);
    const hot = this.invuln <= 0; m.btn.visible = hot || Math.floor(Game.time * 16) % 2 === 0; m.gl.material.opacity = s === 'stunned' ? 0.75 + Math.sin(Game.time * 12) * 0.25 : 0.55; this.birds.visible = s === 'stunned'; this.birds.rotation.y += dt * 6;
  }
  next() { this.solid(false); if (!this.awake) return this.set('patrol'); this.n++; this.v = 0; const A = DUMP.pit; this.set(Math.hypot(this.pos.x - A.x, this.pos.z - A.z) > 12 ? 'reverse' : this.hp === 1 ? 'spin' : 'telegraph'); }
  contact() {
    const P = Player; if (!this.awake || this.dead) return; const [ax, az] = this.local(), y = P.pos.y, roof = 6.2, bx = this.pos.x + Math.sin(this.yaw) * 0.6, bz = this.pos.z + Math.cos(this.yaw) * 0.6, d = Math.hypot(P.pos.x - bx, P.pos.z - bz);
    if (P.vel.y < 0 && d < 2.1 && y > roof - 1.3 && y < roof + 1) { if (this.invuln <= 0) this.hit('stomp'); this.shove(9, 12); return; }
    if (Math.abs(ax) > 2.9 || az > 4.9 || az < -4 || y > 3.6) return;                                  // not touching him
    if (this.state === 'stunned' || this.state === 'reeling' || this.state === 'reverse' || this.invuln > 0) { if (!this.up) pushAway(P.pos, this.pos, 4); return; }
    if (y > 2.7 && this.state !== 'attack') return;
    if (hurtPlayer(this.state === 'attack' ? 2 : 1, this.pos.x, this.pos.z)) { P.vel.x = Math.sin(this.yaw) * 9 + Math.cos(this.yaw) * Math.sign(ax || 1) * 8; P.vel.z = Math.cos(this.yaw) * 9 - Math.sin(this.yaw) * Math.sign(ax || 1) * 8; P.vel.y = 11; } else pushAway(P.pos, this.pos, 4);
  }
  shove(v, up) { const P = Player, A = DUMP.pit; let dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z; if (Math.hypot(P.pos.x - A.x, P.pos.z - A.z) > 24) { dx = A.x - this.pos.x; dz = A.z - this.pos.z; } const k = Math.hypot(dx, dz) || 1; P.vel.set(dx / k * v, up, dz / k * v); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.whipT = 0; }
  hit(how) {
    if (how !== 'stomp') return; const y = 6.2; this.solid(false); this.hp--; this.invuln = 2; Sound.stomp(); Sound.crash(); Cam.shake = 0.5; puff(this.pos.x, y, this.pos.z, 0xff5030, 20, 8);
    if (this.hp <= 0) { this.kill(); this.awake = false; this.sweep.visible = false; for (let i = 0; i < 4; i++) puff(this.pos.x + rand(-2, 2), 2 + i, this.pos.z + rand(-2, 2), i % 2 ? 0xffa020 : 0x50505a, 14, 10); World.enemyStar(17, DUMP.pit.x, 1.6, DUMP.pit.z, 'Plow totalled!'); }
    else { this.set('reeling'); HUD.toast('RAT KING: ' + this.hp + ' HIT' + (this.hp > 1 ? 'S' : '') + ' LEFT', 2); }
  }
  shadow() {}
}
const BAGC = [0x1f1f28, 0x1f1f28, 0x26262e, 0xd8d8d2, 0x2f5088];
function trashBag(x, y, z, r) { const c = BAGC[srand() * 5 | 0]; const g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, 0.82, 1); paint(g, c, x, y + r * 0.6, z, srand() * 6); paint(new THREE.ConeGeometry(r * 0.28, r * 0.6, 5).rotateX(Math.PI), c, x, y + r * 1.6, z); }
function oldCar(x, y, z, a, tilt, tex) { const G = (w, h, d, t, ox, oy) => { const g = boxGeo(w, h, d, 5); g.translate(ox, oy, 0); g.rotateZ(tilt); deco(g, t, x, y, z, a); }; G(8, 1.6, 3.6, tex, 0, 1.2); G(4.2, 1.4, 3.2, TX.glass, 0.3, 2.6); G(4.4, 0.25, 3.4, tex, 0.3, 3.4); for (const s of [-2.5, 2.5]) for (const q of [-1.7, 1.7]) { const g = new THREE.CylinderGeometry(0.75, 0.75, 0.5, 10); g.rotateX(1.5708); g.translate(s, 0.6, q); g.rotateZ(tilt); deco(g, TX.tire, x, y, z, a); } }
function washer(x, y, z, a, tilt) { const g = boxGeo(2, 2.4, 2, 0); g.rotateX(tilt); paint(g, 0xe6eaea, x, y + 1, z, a); const d = new THREE.CylinderGeometry(0.65, 0.65, 0.15, 12); d.rotateX(1.5708); d.translate(0, 0, 1.03); d.rotateX(tilt); paint(d, 0x4a5a64, x, y + 1, z, a); }

/* ---------- moving parts ---------- */
function floodlight(x, z, h, tx, tz) {
  addPole(x, z, terrainAt(x, z), h + 0.65, TX.tin, 0.3); const a = Math.atan2(tx - x, tz - z); for (const s of [-1.5, 0, 1.5]) paint(boxGeo(1.2, 1.3, 0.5, 0), 0xfff6d0, x + Math.cos(a) * s, h, z - Math.sin(a) * s, a); halo(x, h, z, 13, 0xffe6a0, 0.6); glowPool(lerp(x, tx, 0.6), 0.25, lerp(z, tz, 0.6), 38, 38, 0xffd890, 0.28);
  const L = Math.hypot(h, 26), m = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 9, L, 16, 1, true).translate(0, -L / 2, 0), new THREE.MeshBasicMaterial({ map: beamTex, color: 0xffe8b0, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.set(x, h, z);
  m.quaternion.setFromUnitVectors(new V3(0, -1, 0), new V3(tx - x, 0, tz - z).normalize().multiplyScalar(22).add(new V3(0, -h, 0)).normalize()); World.group.add(m);
}
// a big tire lying flat. Land on it and up you go
function bouncer(x, y, z, pow, r = 1.9) {
  const m = new THREE.Group(), g = new THREE.TorusGeometry(r * 0.72, r * 0.36, 7, 16); g.rotateX(Math.PI / 2); part(g, TX.tire, 0, r * 0.36, 0, m); part(CYL(r * 0.6, r * 0.6, 0.2, 14), TX.mitten, 0, r * 0.5, 0, m); m.position.set(x, y, z); World.group.add(m);
  const s = { x0: x - r * 0.8, x1: x + r * 0.8, z0: z - r * 0.8, z1: z + r * 0.8, y0: y, y1: y + r * 0.7, noCam: true }; World.solids.push(s); World.bouncers.push({ m, s, pow, t: 1 });
}
function bouncers(dt, playing) {
  const P = Player; for (const b of World.bouncers) {
    b.t += dt; b.m.scale.y = 1 - Math.exp(-b.t * 7) * Math.cos(b.t * 26) * 0.55;
    if (playing && P.ground === b.s && ['ground', 'slide', 'pound', 'land'].includes(P.state)) { b.t = 0; P.vel.y = b.pow; P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.chain = 0; Sound.tone(140, 620, 0.3, 'triangle', 0.3); Sound.tone(90, 300, 0.25, 'square', 0.1); dust(b.m.position.x, b.m.position.y + 1, b.m.position.z, 6, 4); }
  }
}
// tires that come down the hill paths. Jump them, whack them, or land on one for a free bounce
function tireRolls(dt, playing) {
  const P = Player, W = World, R = 1;
  for (const g of W.tireGuns) {
    g.t -= dt; const q = hillSpot(g.h, P.pos.x, P.pos.y, P.pos.z); if (!playing || !q || q.s < g.s0 - 0.02 || q.s > g.s1 - 0.012 || g.t > 0) continue;
    g.t = g.every; const m = new THREE.Group(), t = new THREE.TorusGeometry(0.66, 0.34, 7, 14); part(t, TX.tire, 0, 0, 0, m); const c = part(CYL(0.42, 0.42, 0.5, 9), TX.tin, 0, 0, 0, m); c.rotation.x = Math.PI / 2; part(BOX(0.6, 0.12, 0.56), TX.white, 0, 0, 0, m); W.group.add(m); W.tires.push({ g, h: g.h, m, s: g.s1, u: rand(-2.6, 2.6), v: 8, a: 0, hop: 0 }); Sound.tone(120, 70, 0.2, 'square', 0.12);
  }
  for (let i = W.tires.length - 1; i >= 0; i--) {
    const b = W.tires[i], q = hillSpot(b.h, P.pos.x, P.pos.y, P.pos.z); b.v = Math.min(13.5, b.v + 2.2 * dt); b.s -= b.v * dt / (6.2832 * hR(b.h, b.s)); b.a += b.v * dt / R; b.hop += dt * 5; if (q && Math.abs(q.s - b.s) < 0.07) b.u += clamp(q.u - b.u, -1.8 * dt, 1.8 * dt); b.u = clamp(b.u, -b.h.w + 1, b.h.w - 1);
    const p = onHill(b.h, b.s, b.u), y = Math.max(terrainAt(p.x, p.z), p.y - 3) + Math.abs(Math.sin(b.hop)) * 0.2; b.m.position.set(p.x, y + R, p.z); b.m.rotation.set(0, Math.atan2(p.out[0], p.out[1]), 0); b.m.rotateZ(b.a);
    const dx = P.pos.x - p.x, dz = P.pos.z - p.z, along = Math.abs(dx * p.up[0] + dz * p.up[1]), side = Math.abs(dx * p.out[0] + dz * p.out[1]), dy = P.pos.y - y; let gone = b.s < b.g.s0;
    if (playing && P.whipT > 0.05 && along < 2.7 && side < 1.6 && Math.abs(dy) < 2) { gone = true; Sound.stomp(); spawnCapDrop({ x: p.x, y, z: p.z }); }
    else if (playing && along < R + 0.35 && side < 0.95 && dy > -1.4 && dy < (P.vel.y < -1 ? 2.1 : 1.6)) {
      if (P.vel.y < -1 && dy > 0.8) { P.vel.y = Input.jumpHeld ? 19 : 14; P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; Sound.tone(140, 620, 0.3, 'triangle', 0.3); }
      else if (P.state === 'pound' || P.state === 'dive') { gone = true; Sound.stomp(); } else if (hurtPlayer(1, p.x + p.up[0], p.z + p.up[1])) gone = true;
    }
    if (gone) { dust(p.x, y + 1, p.z, 14, 7); W.group.remove(b.m); b.m.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); W.tires.splice(i, 1); }
  }
}
// trash compactors over a belt that runs the wrong way
function addCrusher(x, y, z, w, cyc, phase) {
  const s = { x0: x - w / 2, x1: x + w / 2, z0: z - 3, z1: z + 3, y0: y + 6, y1: y + 18, noCam: true }, m = new THREE.Group(); part(boxGeo(w, 11, 6, 3), TX.tin, 0, 6.5, 0, m); part(boxGeo(w + 0.1, 1.2, 6.1, 3), TX.hazard, 0, 0.6, 0, m); for (let i = -1; i <= 1; i++) for (const k of [-2, 0, 2]) part(CONE(0.35, 0.5, 4), TX.white, i * w * 0.3, -0.1, k, m).rotation.x = Math.PI; for (const q of [-1, 1]) { const f = pivot(0, 3.4, 0, m); f.rotation.y = q * Math.PI / 2; angryFace(f, 0, w / 2, 3.2); bake(f); } bake(m); World.group.add(m); World.solids.push(s);
  for (const k of [-1, 1]) block(x, 0, z + k * 3.7, 1.4, y + 20, 1.2, TX.rust, { tile: 3 }).noCam = true; block(x, y + 19, z, w + 1, 2.2, 8.6, TX.rust, { tile: 3, grind: false }).noCam = true;
  World.crushers.push({ m, s, x, y, z, w, cyc, t: phase * cyc, was: 6 });
}
function crushers(dt, playing) {
  const P = Player; for (const c of World.crushers) {
    c.t = (c.t + dt) % c.cyc; const hold = c.cyc - 1.75, t = c.t; let up;                                     // open, rattle, slam, sit, lift
    if (t < hold) up = 6; else if (t < hold + 0.4) up = 6 + Math.sin(t * 90) * 0.12; else if (t < hold + 0.54) up = lerp(6, 0.1, (t - hold - 0.4) / 0.14); else if (t < hold + 1.05) up = 0.1; else up = lerp(0.1, 6, smooth((t - hold - 1.05) / 0.7));
    const near = Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 30; if (near && up === 0.1 && c.was !== 0.1) { Sound.pound(); dust(c.x, c.y + 0.3, c.z, 8, 7); if (near) Cam.shake = Math.max(Cam.shake, 0.18); }
    const falling = up < c.was - 0.01 || up === 0.1; c.was = up; c.s.y0 = c.y + up; c.s.y1 = c.y + up + 12; c.m.position.set(c.x, c.y + up, c.z);
    if (playing && falling && P.pos.y > c.y - 0.5 && P.pos.y < c.y + 3 && c.s.y0 < P.pos.y + 1.4 && Math.abs(P.pos.x - c.x) < c.w / 2 + 0.3 && Math.abs(P.pos.z - c.z) < 3.2) { P.pos.x = c.x - c.w / 2 - 0.6; P.hitBy = 'press'; if (hurtPlayer(3, c.x, c.z)) { P.vel.set(-9, 7, 0); HUD.toast('SQUASHED!', 1.4); } P.hitBy = ''; }
  }
}
// the crane's magnet: waits, swings over, waits, comes back
function magnetRide(a, b) {
  const W = World, s = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, dx: 0, dz: 0, noCam: true }, m = new THREE.Group(), len = Math.hypot(b.x - a.x, b.z - a.z), T = len / 7.5, wait = 3; part(CYL(2.7, 2.7, 0.9, 18), TX.mitten, 0, -0.45, 0, m); part(CYL(2.8, 2.8, 0.3, 18), TX.tin, 0, -0.95, 0, m); part(CYL(0.7, 0.9, 0.6, 10), TX.tin, 0, 0.2, 0, m); for (const k of [-1, 1]) part(BOX(0.14, 30, 0.14), TX.tire, k * 0.35, 15, 0, m); bake(m); W.group.add(m); W.solids.push(s); const cap = 62; let cx = a.x, cz = a.z, cy = a.y;
  // two lattice masts with a boom between them
  const ang = Math.atan2(b.x - a.x, b.z - a.z), px = Math.cos(ang) * 7, pz = -Math.sin(ang) * 7, back = 13, ends = [[a.x - Math.sin(ang) * back, a.z - Math.cos(ang) * back], [b.x + px, b.z + pz]];
  for (const [x, z] of ends) { const y0 = terrainAt(x, z); for (const i of [-1, 1]) for (const k of [-1, 1]) paint(boxGeo(0.35, cap - y0, 0.35, 0), 0xe8a020, x + i * 1.2, (cap + y0) / 2, z + k * 1.2); for (let y = y0 + 3; y < cap; y += 5) for (const r of [0, Math.PI / 2]) paint(boxGeo(2.6, 0.22, 2.6, 0), 0xc07818, x, y, z, r); W.solids.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 1.4, z1: z + 1.4, y0, y1: cap, noCam: true, can: true }); if (x === ends[1][0]) { const g = boxGeo(1, 0.8, 7.6, 0); g.rotateY(Math.atan2(-px, -pz)); paint(g, 0xe8a020, x - px / 2, cap, z - pz / 2); } }
  { const g = boxGeo(1.3, 1.3, len + back + 4, 0); g.rotateY(ang); paint(g, 0xe8a020, (a.x + b.x - Math.sin(ang) * back) / 2, cap, (a.z + b.z - Math.cos(ang) * back) / 2); }
  W.movers.push({ update: t => { const c = 2 * (T + wait), q = t % c, k = smooth(clamp(q < T + wait ? (q - wait) / T : 1 - (q - T - 2 * wait) / T, 0, 1)), x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k), y = lerp(a.y, b.y, k); s.dx = x - cx; s.dz = z - cz; cx = x; cz = z; cy = y; Object.assign(s, { x0: x - 2.5, x1: x + 2.5, z0: z - 2.5, z1: z + 2.5, y0: y - 1, y1: y }); m.position.set(x, y, z); m.scale.y = 1; } });
}
function stepDump(dt, playing) {
  const P = Player, W = World; bouncers(dt, playing); tireRolls(dt, playing); crushers(dt, playing);
  for (const f of W.floes) f(dt);
  for (const c of W.brittle) { const under = playing && P.ground === c.solid && P.state !== 'air';
    if (c.st === 'ok') { if (under) { c.st = 'crack'; c.t = c.hold; Sound.plink(); } } else if (c.st === 'crack') { c.t -= dt; c.m.position.y = c.y + Math.sin(c.t * 60) * 0.05; if (c.t <= 0) { c.st = 'gone'; c.t = c.back; W.solids.splice(W.solids.indexOf(c.solid), 1); c.m.visible = false; Sound.crash(); dust(c.x, c.y, c.z, 14, 6); if (P.ground === c.solid) P.ground = null; } }
    else { c.t -= dt; if (c.t <= 0 && Math.hypot(P.pos.x - c.x, P.pos.z - c.z) > c.w) { c.st = 'ok'; c.m.visible = true; c.m.position.y = c.y; W.solids.push(c.solid); } } }
  W.night.position.copy(camera.position);
  if (playing) { const dx = P.pos.x - DUMP.x, dz = P.pos.z - DUMP.z, d = Math.hypot(dx, dz), lim = DUMP.R + 10; if (d > lim) { P.pos.x = DUMP.x + dx / d * lim; P.pos.z = DUMP.z + dz / d * lim; } }
}

function buildDump() {
  seed = 777; World = newWorld(); const W = World, [T, TI, AP, BG, ST] = HEAPS, PIT = DUMP.pit;
  Object.assign(W, { level: 4, mood: 'dump', cell: 200, cliffs: true, spawnYaw: Math.PI, bouncers: [], tires: [], tireGuns: [], crushers: [], brittle: [], wrecks: [], floes: [] }); Player.steep = 0;
  W.terrain = dumpHeight; W.spawn.set(0, 0, 122); HEAPS.forEach(hillMesh); dumpGround();
  const at = (h, s, u) => onHill(h, s, u);

  /* ---- night ---- */
  { const N = W.night = new THREE.Group(), p = []; W.group.add(N); for (let i = 0; i < 420; i++) { const a = srand() * 6.283, e = 0.16 + srand() * 1.3, R = 370; p.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xf4f0ff, size: 2.4 * Math.min(2, renderer.getPixelRatio()), sizeAttenuation: false, fog: false, depthWrite: false })); st.frustumCulled = false; N.add(st);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xbcd0ff, transparent: true, opacity: 0.5, depthWrite: false, fog: false })); gl.position.set(-118, 168, -300); gl.scale.setScalar(160); N.add(gl);
    const d = new THREE.Mesh(new THREE.CircleGeometry(26, 28), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(64, 64, g => { speckle(g, 64, 64, '#f6f2d8', ['#eee8c8', '#fffbe8'], 60, 5); g.fillStyle = '#d8d0ac'; for (const [x, y, r] of [[20, 22, 7], [42, 36, 9], [26, 46, 5], [44, 14, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, false) })); d.position.set(-118, 168, -299); d.lookAt(0, 0, 0); N.add(d); }

  /* ---- roads and signs ---- */
  road([[0, 168], [0, 112]], 12, TX.tread); road([[0, 116], [-4, 70], [0, 10]], 11, TX.tread); road([[0, 114], [-42, 90], [-60, 52], [-60, 20], [-88, -40], [-76, -116], [-40, -176], [0, -188]], 9, TX.tread); road([[0, 114], [38, 82], [60, 48], [60, 14], [88, -40], [80, -118], [40, -178], [0, -188]], 9, TX.tread); road([[-59, 44], [-71, 32]], 7, TX.tread); road([[60, 14], [73, 21]], 7, TX.tread); road([[-76, -116], [-87, -119]], 7, TX.tread); road([[80, -118], [91, -121]], 7, TX.tread); road([[30, 90], [34, 106]], 8, TX.tread);
  const post = (x, z, lines, ry = 0, w = 5) => { paint(boxGeo(0.3, 3, 0.3, 0), 0x8a5e34, x, 1.5, z); sign(x, 3.6, z + Math.cos(ry) * 0.2, lines, w, ry); };
  post(-8, 108, ['CITY DUMP', 'PLOW PIT: ROUND THE BACK'], 0, 6); post(8, 16, [T.name, 'smells worse at the top']); post(-54, 34, [TI.name, 'bouncy'], 0.7); post(56, 26, [AP.name, 'no refunds'], -0.7); post(-70, -108, [BG.name, 'do not poke the bags'], 0.7); post(74, -108, [ST.name, 'hold your nose'], -0.7); post(28, 100, ['COMPACTOR', 'employees only. squish.'], 0.3); post(-34, -160, ['PLOW PIT', 'he saw you first'], 0.4);

  /* ---- what the hills are made of ---- */
  for (const h of HEAPS) for (let i = 0; i < h.R * 1.7; i++) {
    const f = srand(), q = hProfile(h, f), k = 2 * (srand() * (q.length / 2 - 0.01) | 0), a = q[k], b = q[k + 1]; if (!b || b[1] - a[1] < 7 || h.gaps.some(g => Math.abs(((f - g[0]) % 1 + 1.5) % 1 - 0.5) < 0.05)) continue;
    const t = 0.3 + srand() * 0.42, r = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), an = (f + h.turn) * 6.2832, x = h.x + Math.sin(an) * r, z = h.z + Math.cos(an) * r, c = srand(), X = h.tex;
    if (X === 'tyres' && c < 0.75) { const g = new THREE.TorusGeometry(1.1, 0.5, 6, 12); g.rotateX(srand() * 1.5); deco(g, TX.tire, x, y, z, srand() * 6); } else if ((X === 'scrapHill' && c < 0.22) || (X === 'mixed' && c < 0.1)) oldCar(x, y - 1, z, an, X === 'mixed' ? -0.2 : 0.2, TX.car[srand() * 4 | 0]); else if ((X === 'scrapHill' && c < 0.75) || (X === 'mixed' && c < 0.3)) washer(x, y - 0.6, z, an, -0.35); else if (c < 0.42) paint(boxGeo(1.8, 1.5, 1.6, 0), 0xb08850, x, y + 0.2, z, srand() * 6, 0.3); else trashBag(x, y - 0.7, z, 0.9 + srand() * 0.8);
  }
  const open = (x, z, r) => dumpHeight(x, z) === 0 && HEAPS.every(h => Math.hypot(x - h.x, z - h.z) > h.R + r) && Math.hypot(x - DUMP.x, z - DUMP.z) < DUMP.R - r && Math.hypot(x - PIT.x, z - PIT.z) > PIT.r + 5 && Math.abs(x) > 10 && !(x > 24 && x < 112 && z > 92 && z < 120);
  const trod = (x, z) => [[-59, 52], [-60, 20], [-88, -40], [-76, -116], [-40, -176], [60, 48], [60, 14], [88, -40], [80, -118], [40, -178], [-42, 90], [38, 82]].some(p => Math.hypot(p[0] - x, p[1] - z) < 14);
  for (let i = 0; i < 150; i++) { const x = -190 + srand() * 380, z = -235 + srand() * 400; if (!open(x, z, 4) || trod(x, z)) continue; const n = 1 + srand() * 4 | 0; for (let k = 0; k < n; k++) trashBag(x + srand() * 3, 0, z + srand() * 3, 0.6 + srand() * 0.6); }

  /* ---- the yard by the gate ---- */
  const wreck = (x, z, along, tex, up = 0) => { bigCarAt(x, up, z, along, tex); }, bigCarAt = (x, y, z, ax, tex) => { const w = ax ? 8 : 3.6, d = ax ? 3.6 : 8; oldCar(x, y, z, ax ? 0 : Math.PI / 2, 0, tex); W.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + 2 }, { x0: x - (ax ? 1.9 : 1.6), x1: x + (ax ? 2.5 : 1.6), z0: z - (ax ? 1.6 : 2.5), z1: z + (ax ? 1.6 : 1.9), y0: y + 2, y1: y + 3.5, grind: true }); };
  wreck(-26, 116, true, TX.car[0]); wreck(18, 126, false, TX.car[1]); wreck(18, 116, true, TX.car[3]); wreck(18.4, 116, true, TX.car[2], 3.5); addSlice(18.6, 8.6, 116); wreck(-20, 60, false, TX.car[2]); wreck(28, 52, true, TX.car[0]); wreck(-104, 104, true, TX.car[1]); wreck(150, 90, false, TX.car[3]);
  for (const [x, z, s] of [[-31, 120, 2.6], [-12, 92, 2], [14, 74, 2.4]]) crate(x, z, s, 0);
  floodlight(-34, 88, 24, -4, 60); floodlight(20, 92, 24, 10, 60); floodlight(-62, -22, 26, -80, 10); floodlight(64, -30, 26, 84, 0); floodlight(24, 140, 18, 0, 118); floodlight(-40, -158, 22, -12, -184); floodlight(42, -160, 22, 12, -186);

  /* ---- Mt. Trashmore ---- */
  const caps = (h, s0, s1, n, u = 0) => { for (let i = 0; i < n; i++) { const p = at(h, lerp(s0, s1, n < 2 ? 0 : i / (n - 1)), u); addCap(p.x, p.z, p.y + 0.8); } };
  const rats = (h, s, n) => { for (let i = 0; i < n; i++) { const p = at(h, s + i * 0.012, (i % 3 - 1) * 2.4); W.enemies.push(new TrashRat(p.x, p.y, p.z)); } };
  const bag = (h, s, u) => { const p = at(h, s, u); W.enemies.push(new BagThing(p.x, p.y, p.z)); }, dud = (h, s, u) => { const p = at(h, s, u); trashBag(p.x, p.y, p.z, 1); };
  const gull = (h, s, up = 9) => { const p = at(h, s, 6); W.enemies.push(new Gull(p.x, p.y + up, p.z, 8)); }, can = (h, s, u) => { const p = at(h, s, u); addCan(p.x, p.z, p.y); };
  const plank = (h, s, u, w, tex) => { const p = at(h, s, u); return loose(p.x, p.y, p.z, w, 1.2, tex); };
  const slide = (h, s, amp, rate, phase) => { const p = at(h, s), o = loose(p.x, p.y, p.z, 4.4, 1.2, TX.car[phase * 3 & 3]); let last = 0; W.movers.push({ update: t => { const k = Math.sin(t * rate + phase) * amp, d = k - last; last = k; o.s.dx = p.out[0] * d; o.s.dz = p.out[1] * d; o.s.x0 += o.s.dx; o.s.x1 += o.s.dx; o.s.z0 += o.s.dz; o.s.z1 += o.s.dz; o.m.position.x += o.s.dx; o.m.position.z += o.s.dz; } }); };
  // boxes and fridges stuck in the wall: the quick way from one lap to the next
  const steps = (h, s, tex) => { const n = Math.ceil(h.per / 3.6), up = h.per / n, r0 = hR(h, s) - h.w, y0 = hY(h, s); for (let i = 1; i <= n; i++) { const y = y0 + up * i, r = r0 - h.run * (up * (i - 0.5)) / h.per + 0.6, a = (s + h.turn) * 6.2832 + (i % 2 ? 1.9 : -1.9) / r, x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r; loose(x, y, z, 3.6, 3, tex[i % tex.length]); if (i % 2 === 0) addCap(x, z, y + 0.8); } };
  caps(T, 0.03, 0.2, 7); rats(T, 0.1, 3); bag(T, 0.2, -3); dud(T, 0.215, -3); dud(T, 0.19, 3.4); W.tireGuns.push({ h: T, s0: 0.24, s1: 0.5, every: 2.6, t: 1 }); caps(T, 0.28, 0.46, 7, 2); can(T, 0.53, -3.4); gull(T, 0.6); { const p = at(T, 0.62, 0); addSlice(p.x, p.y + 1.4, p.z); }
  slide(T, 0.7125, 3, 1.2, 0); rats(T, 0.8, 3); steps(T, 0.9, [TX.crate, TX.car[0], TX.car[3]]); caps(T, 0.82, 0.98, 6); bag(T, 1.03, 3); dud(T, 1.04, -3.4); can(T, 1.1, -3.4); W.tireGuns.push({ h: T, s0: 1.2, s1: 1.55, every: 2.3, t: 1 }); caps(T, 1.22, 1.5, 7, -2); gull(T, 1.35); gull(T, 1.58);
  { const p = at(T, 1.72, 0); addSlice(p.x, p.y + 1.4, p.z); } rats(T, 1.75, 4); bag(T, 1.86, -3); bag(T, 1.89, 3); dud(T, 1.87, 1); can(T, 1.95, -3.4); gull(T, 2.02); caps(T, 1.92, 2.04, 5);
  for (const s of [2.08, 2.11]) { const p = at(T, s, s < 2.1 ? 0.6 : -0.6), { m, s: q } = loose(p.x, p.y, p.z, 3.2, 1.2, TX.scrap); W.brittle.push({ m, solid: q, x: p.x, y: m.position.y, z: p.z, w: 3.2, st: 'ok', t: 0, hold: 0.65, back: 3 }); }
  W.tireGuns.push({ h: T, s0: 2.16, s1: 2.46, every: 1.9, t: 1 }); caps(T, 2.17, 2.45, 7); steps(T, 1.22, [TX.car[1], TX.crate]);
  { const y = T.H; block(T.x, y, T.z, 7, 1.4, 7, TX.scrapHill, { tile: 7 }); block(T.x, y + 1.4, T.z, 4.6, 1.4, 4.6, TX.crate, { tile: 2.3 }); addStar(16, T.x, y + 4.6, T.z); halo(T.x, y + 5, T.z, 12, 0xffd860, 0.5); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.3; bouncerless(T.x + Math.sin(a) * 14, y, T.z + Math.cos(a) * 14, i); } sign(T.x, y + 0.75, T.z + 3.56, ['TOP OF THE HEAP', 'king: vacant'], 2.6); for (let i = 0; i < 2; i++) W.enemies.push(new Gull(T.x + (i ? 6 : -6), y + 10, T.z, 10)); }
  function bouncerless(x, y, z, i) { i % 2 ? washer(x, y, z, i, 0) : trashBag(x, y, z, 1.3); if (i % 2) W.solids.push({ x0: x - 1.2, x1: x + 1.2, z0: z - 1.2, z1: z + 1.2, y0: y, y1: y + 2.2 }); }

  /* ---- Tire Hill: bounce up it ---- */
  { const lift = (s, u, pow) => { const p = at(TI, s, u); bouncer(p.x, p.y, p.z, pow); }; lift(0.12, -1.3, 46); lift(0.4, -1.3, 46); lift(0.72, -1.3, 42); lift(1.02, -1.3, 32); lift(1.25, -1.3, 28); }
  caps(TI, 0.04, 0.3, 6); caps(TI, 0.42, 0.9, 9, 2); caps(TI, 1.02, 1.4, 6, -2); rats(TI, 0.5, 3); W.tireGuns.push({ h: TI, s0: 0.66, s1: 1.15, every: 2.6, t: 1 }); gull(TI, 0.8); can(TI, 0.24, -3); addSlice(TI.x - 6, TI.H + 1.4, TI.z - 6); bouncer(TI.x, TI.H, TI.z, 26, 2.6); capRing(TI.x, TI.z, 1.6, 4, TI.H + 9);
  const dir = [0.737, 0.675], tower = { x: -44, z: 96, h: 34 }, A = { x: TI.x + dir[0] * 19.9, y: TI.H, z: TI.z + dir[1] * 19.9 }, B = { x: -51.8, y: tower.h, z: 88.8 }; magnetRide(A, B);
  for (let i = 0; i < 17; i++) { const y = i * 2, a = i % 4; block(tower.x, y, tower.z, 9 - (i % 2) * 0.5, 1.8, 9 - ((i + 1) % 2) * 0.5, TX.car[a], { tile: 5, ghost: true }); block(tower.x, y + 1.8, tower.z, 8.2, 0.2, 8.2, TX.rust, { tile: 4, ghost: true }); } W.solids.push({ x0: tower.x - 4.5, x1: tower.x + 4.5, z0: tower.z - 4.5, z1: tower.z + 4.5, y0: 0, y1: tower.h }); for (const k of [-4.1, 4.1]) { ledgeLine(tower.x + k, tower.z - 4.1, tower.x + k, tower.z + 4.1, tower.h); ledgeLine(tower.x - 4.1, tower.z + k, tower.x + 4.1, tower.z + k, tower.h); }
  addStar(18, tower.x, tower.h + 1.6, tower.z); halo(tower.x, tower.h + 2, tower.z, 10, 0xffd860, 0.5); W.enemies.push(new Gull(-80, 40, 62, 9), new Gull(-62, 42, 78, 8)); sign(TI.x + dir[0] * 14, TI.H + 3.2, TI.z + dir[1] * 14 + 4, ['MAGNET RIDE', 'exact change only'], 3.6, 0.9 + Math.PI); paint(boxGeo(0.25, 2.6, 0.25, 0), 0x8a5e34, TI.x + dir[0] * 14, TI.H + 1.3, TI.z + dir[1] * 14 + 4);

  /* ---- Appliance Hill, and the wire across to the mountain ---- */
  caps(AP, 0.05, 0.4, 8); rats(AP, 0.25, 2); bag(AP, 0.42, 2.6); dud(AP, 0.41, -3); can(AP, 0.5, -3); steps(AP, 0.35, [TX.plain, TX.tin, TX.crate]); { const p = at(AP, 0.62, 0); addSlice(p.x, p.y + 1.4, p.z); } gull(AP, 0.75); W.tireGuns.push({ h: AP, s0: 0.95, s1: 1.4, every: 2.4, t: 1 }); caps(AP, 1, 1.4, 7);
  { const s = 1.151, p = at(T, s, T.w - 1), d = Math.hypot(p.x - AP.x, p.z - AP.z), k = [(p.x - AP.x) / d, (p.z - AP.z) / d], q = [AP.x + k[0] * 15, AP.z + k[1] * 15]; addWire(q[0], q[1], p.x, p.z, AP.H + 0.25); for (const [x, z] of [q, [p.x, p.z]]) paint(boxGeo(0.5, 1.6, 0.5, 0), 0x8a5e34, x, AP.H - 0.6, z); capLine(lerp(q[0], p.x, 0.15), lerp(q[1], p.z, 0.15), lerp(q[0], p.x, 0.85), lerp(q[1], p.z, 0.85), 9, AP.H + 1.1); addSlice(lerp(q[0], p.x, 0.5), AP.H + 2.2, lerp(q[1], p.z, 0.5)); W.enemies.push(new Gull(lerp(q[0], p.x, 0.35), AP.H + 9, lerp(q[1], p.z, 0.35), 9)); }

  /* ---- the two at the back ---- */
  caps(BG, 0.05, 0.6, 8); for (const [s, u] of [[0.15, 2.5], [0.3, -2.5], [0.33, 2.5], [0.55, 0], [0.8, -2], [0.83, 2.4], [1.15, 0]]) bag(BG, s, u); for (const [s, u] of [[0.17, 3], [0.29, 1], [0.35, -3], [0.53, 3], [0.57, -3], [0.82, 0], [1.13, 3], [1.18, -3]]) dud(BG, s, u); addSlice(BG.x, BG.H + 1.4, BG.z); steps(BG, 0.4, [TX.crate, TX.wood]); caps(BG, 0.7, 1.3, 7);
  caps(ST, 0.05, 0.6, 8); rats(ST, 0.2, 4); W.tireGuns.push({ h: ST, s0: 0.3, s1: 0.72, every: 2.5, t: 1 }); rats(ST, 0.95, 4); caps(ST, 0.85, 1.3, 6); gull(ST, 0.6); addSlice(ST.x, ST.H + 1.4, ST.z); can(ST, 0.15, -3);

  /* ---- the compactor ---- */
  { const Z = 106, Y = 8; ramp(38, 0, Z, 14, Y, 6, '+x', TX.concrete); for (let x = 48; x < 108; x += 9) for (const k of [-2.3, 2.3]) paint(boxGeo(0.8, Y - 1, 0.8, 0), 0x6a5a48, x, (Y - 1) / 2, Z + k);
    const belt = (x0, x1, v) => { const s = block((x0 + x1) / 2, Y - 1.2, Z, x1 - x0, 1.2, 6, null); s.belt = { x: v, z: 0 }; const t = canvasTex(32, 32, g => { speckle(g, 32, 32, '#2c2a30', ['#38363e', '#242228'], 80, 2); g.fillStyle = '#e8b818'; g.beginPath(); g.moveTo(20, 6); g.lineTo(8, 16); g.lineTo(20, 26); g.lineTo(20, 21); g.lineTo(14, 16); g.lineTo(20, 11); g.fill(); }); const L = x1 - x0, m = new THREE.Mesh(new THREE.PlaneGeometry(L, 5.6).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t })); t.repeat.set(L / 3, 2); m.position.set((x0 + x1) / 2, Y + 0.02, Z); W.group.add(m); W.movers.push({ update: q => { t.offset.x = -v * q / 3 % 1; } }); deco(boxGeo(L, 1.2, 6, 3), TX.rust, (x0 + x1) / 2, Y - 0.6, Z); };
    belt(45, 96, -3); block(101.5, 0, Z, 11, Y, 8, TX.concrete, { tile: 4 }); addStar(19, 102, Y + 1.6, Z); halo(102, Y + 2, Z, 10, 0xffd860, 0.5);
    [[53, 4.4, 3.4, 0], [62, 4.4, 3.4, 0.45], [71, 5, 3.1, 0.1], [80, 5, 3.1, 0.6], [89, 5, 2.9, 0.25]].forEach(([x, w, cyc, ph]) => addCrusher(x, Y, Z, w, cyc, ph)); for (let x = 57.5; x < 95; x += 9) addCap(x, Z, Y + 0.8); }

  /* ---- the plow pit ---- */
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.52, x = PIT.x + Math.sin(a) * 23, z = PIT.z + Math.cos(a) * 23; W.wrecks.push(block(x, 0, z, 5, 4.4, 5, TX.scrapHill, { tile: 9 })); oldCar(x, 4.2, z, a, 0.05, TX.car[i % 4]); }
  for (const [a, r] of [[0, 14], [2.1, 14], [4.2, 14]]) bouncer(PIT.x + Math.sin(a) * r, 0, PIT.z + Math.cos(a) * r, 25);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, x = PIT.x + Math.sin(a) * (PIT.r + 2), z = PIT.z + Math.cos(a) * (PIT.r + 2); if (Math.abs(((a + 0.9) % 6.283) - 0.35) < 0.24 || Math.abs(((a + 0.9) % 6.283) - 1.45) < 0.24) continue; i % 3 ? trashBag(x, 0, z, 1.3) : (() => { const g = new THREE.TorusGeometry(1.1, 0.5, 6, 12); deco(g, TX.tire, x, 1.2, z, a); })(); }
  W.boss = new RatKing(); W.enemies.push(W.boss);

  /* ---- loose on the ground ---- */
  for (const [x, z] of [[-10, 50], [-60, 100], [60, 70], [-90, -30], [90, -36], [-60, -150], [64, -152], [160, -60]]) W.enemies.push(new BagThing(x, 0, z)); for (const [x, z, n] of [[-24, 82, 3], [44, 60, 3], [-86, -60, 3], [86, -76, 4], [-152, -50, 3]]) for (let i = 0; i < n; i++) W.enemies.push(new TrashRat(x + i * 1.6, 0, z + (i % 2) * 2));
  for (const [x, z] of [[-14, 124], [10, 100], [-66, 60], [66, 34], [-92, -56], [92, -62], [-52, -168], [54, -168], [-150, 90], [170, 60]]) addCan(x, z); capLine(0, 104, -3, 40, 8); capLine(-40, 90, -58, 54, 5); capLine(38, 80, 58, 50, 5);
  flushStatics();
}

/* ---------- the way in ---------- */
function truckGate(x, z) { // rear at z, nose away
  const C = starsIn(4) >= 6 ? GOLD : 0xb0ff48, H = TX.haul, B = (w, h, d, t, ox, oy, oz) => deco(boxGeo(w, h, d, 5), t, x + ox, oy, z + oz);
  for (const s of [-1, 1]) { B(0.4, 8.6, 12, H, s * 3.6, 6, -6.2); for (const q of [-1, -4.4, -7.8, -11.2]) B(0.5, 8.6, 0.5, TX.green, s * 3.75, 6, q); }
  B(7.6, 0.4, 12.6, H, 0, 10.4, -6.2); B(7.6, 0.5, 12, TX.tin, 0, 1.75, -6.2); B(7.4, 8.4, 0.4, H, 0, 6, -12); 
  B(8, 0.7, 0.9, TX.hazard, 0, 10.4, 0.2); for (const s of [-1, 1]) B(0.7, 8.6, 0.9, TX.hazard, s * 3.7, 6, 0.2); B(8.4, 0.6, 1.6, TX.hazard, 0, 1.3, 0.5);
  { const g = boxGeo(7.4, 0.4, 4.6, 5); g.rotateX(-0.95); deco(g, H, x, 12.4, z + 1.5); } // tailgate swung up
  { const g = boxGeo(5.6, 0.25, 5, 2); g.rotateX(0.27); deco(g, TX.tin, x, 0.75, z + 3.5); }       // ramp
  B(6.8, 6.4, 4.8, H, 0, 5, -15); B(6.2, 2.4, 0.3, TX.glass, 0, 6.4, -17.4); B(7, 1, 0.5, TX.tin, 0, 1.9, -17.6); for (const s of [-1, 1]) { B(0.3, 2.2, 2.4, TX.glass, s * 3.4, 6.4, -15.4); B(0.3, 1.6, 0.8, TX.tin, s * 4.1, 6.4, -17); }
  for (const s of [-1, 1]) for (const q of [-3.2, -6.6, -15]) { for (const [r, w, c] of [[1.65, 1.3, 0x26242a], [0.85, 1.4, 0xc8ccd0]]) { const g = new THREE.CylinderGeometry(r, r, w, 14); g.rotateZ(1.5708); paint(g, c, x + s * 3.3, 1.65, z + q); } }
  for (const s of [-1, 1]) { paint(boxGeo(0.7, 0.7, 0.2, 0), 0xff3020, x + s * 3.7, 2.2, z + 0.75); paint(new THREE.CylinderGeometry(0.35, 0.35, 0.6, 8), 0xffa020, x + s * 3, 11, z - 0.2); }
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 8.2), new THREE.MeshBasicMaterial({ color: 0x2c4a12 })); bk.position.set(x, 6.1, z - 3.7); World.group.add(bk);
  for (const [a, b, r] of [[-5.6, 1.5, 1.2], [-6.8, -0.4, 0.9], [5.6, 2.2, 1], [-2.6, -0.9, 0.9], [2.4, -1, 1.1]]) trashBag(x + a, Math.abs(a) < 4 ? 2 : 0.1, z + b, r);
  // a roll-up shutter at the back, chained down
  const roll = nest(x, 10.15, z + 0.35); bit(BOX(6.8, 8.3, 0.2), 0x5a6670, 0, -4.15, 0, roll); for (let i = 0; i < 9; i++) bit(BOX(6.8, 0.3, 0.34), i % 2 ? 0x77848e : 0x6a7680, 0, -0.5 - i * 0.92, 0, roll); melt(roll);
  const lock = gateLock(4, { at: { x, y: 5.8, z: z + 1.4 }, r: 6, eye: [x - 8, 8.5, z + 25], look: [x, 7.4, z], chunk: 0.65,
    glow() {
      const goo = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 8), new THREE.MeshBasicMaterial({ map: haloTex, color: C })); goo.position.set(x, 6.1, z - 3.6); World.group.add(goo);
      const eye = new THREE.Mesh(new THREE.CircleGeometry(3, 24), new THREE.MeshBasicMaterial({ map: swirlTex, color: C })); eye.position.set(x, 6, z - 3.5); World.group.add(eye); World.movers.push({ update: t => { eye.rotation.z = -t * 1.4; } });
      halo(x, 5.6, z + 0.4, 15, C, 0.5); glowPool(x, 0.25, z + 6, 14, 16, C, 0.5);
      sign(x, 14.9, z + 3.1, ['CITY DUMP', starsIn(4) + ' / 6 LIDS'], 5.4);
      for (const s of [-1, 1]) halo(x + s * 3, 11.2, z, 3.4, 0xffa020, 0.7);
    },
    dim() { const g = nest(x, 0, z + 1.05); for (const k of [-1, 1]) chainPath([[-k * 4.2, 2.4, -0.8], [-k * 4, 2.5, 0], [k * 4, 9.2, 0], [k * 4.2, 9.3, -0.8]], g); numLock(gateNeed(4), 0, 5.7, 0.5, 1.7, g); melt(g); sign(x, 14.9, z + 3.1, ['CITY DUMP', 'NEEDS ' + lidWord(gateNeed(4))], 5.4); },
    swing(k) { roll.scale.y = lerp(1, 0.05, k); },
    shutBox: [{ x0: x - 3.5, x1: x + 3.5, z0: z - 0.2, z1: z + 0.9, y0: 0, y1: 10.4, noCam: true, can: true }] });
  const S = World.solids; for (const s of [-1, 1]) S.push({ x0: x + s * 3.65 - 0.4, x1: x + s * 3.65 + 0.4, z0: z - 12.4, z1: z + 0.6, y0: 0, y1: 10.6, noCam: true, can: true });
  S.push({ x0: x - 3.8, x1: x + 3.8, z0: z - 12.4, z1: z + 1, y0: 0, y1: 2, noCam: true, can: true }, { x0: x - 4, x1: x + 4, z0: z - 12.4, z1: z + 0.6, y0: 10.2, y1: 10.65, noCam: true }, { x0: x - 3.5, x1: x + 3.5, z0: z - 18, z1: z - 12.4, y0: 0, y1: 8.2, noCam: true }, { x0: x - 2.8, x1: x + 2.8, z0: z + 1, z1: z + 6, y0: 0, y1: 2, ramp: '-z', noCam: true });
  World.gates.push({ level: 4, enter: 'truck', x, y: 0, z: z + 6, n: [0, 1], lock });
}
