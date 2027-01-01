/* ================= ROUND SHAPES FOR LIVING THINGS ====================
   loft(): one smooth skin stretched over a row of ovals, so a body is a single piece with no corners.
   soft(): takes the hard edges off the plain boxes, tubes and spikes that part() is given. Machines switch it off. */
const Soft = { on: true };
// rings: [along, half width, half height, shift up, shift sideways]. axis 'z' runs back to front, 'y' runs bottom to top (half height is then front to back, and the shift goes forward)
function loft(rings, n = 8, axis = 'z') {
  const pos = [], uv = [], ix = [], R = rings.length, z = axis === 'z', a0 = rings[0][0], len = rings[R - 1][0] - a0 || 1;
  const put = (along, x, h, u) => { z ? pos.push(x, h, along) : pos.push(x, along, h); uv.push(u, (along - a0) / len); };
  for (const [at, w, h, up = 0, side = 0] of rings) for (let i = 0; i < n; i++) { const t = i / n * 6.28319 + 3.14159 / n; put(at, Math.cos(t) * w + side, Math.sin(t) * h + up, 1 - Math.abs(i / n * 2 - 1)); }
  const tri = (a, b, c) => z ? ix.push(a, b, c) : ix.push(a, c, b);
  for (let r = 0; r < R - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; tri(a, b, a + n); tri(b, b + n, a + n); }
  for (const [r, flip] of [[0, 1], [R - 1, 0]]) { const q = rings[r], c = pos.length / 3; put(q[0], q[4] || 0, q[3] || 0, 0.5); for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; flip ? tri(c, b, a) : tri(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(len < 0 ? ix.reverse() : ix); g.computeVertexNormals(); return g;
}
const egg = (a, b, c, n = 10, m = 7) => new THREE.SphereGeometry(1, n, m).scale(a, b, c);      // a squashed ball, by its three half sizes
function soft(g) {
  const p = g.parameters, v = g.attributes.position; if (!Soft.on || !p) return g;
  if (g.type === 'BoxGeometry') {
    const a = p.width / 2, b = p.height / 2, c = p.depth / 2; if (Math.max(a, b, c) > 1.5 || Math.min(a, b, c) < 0.012 || p.widthSegments > 1 || Math.abs(v.getX(0) - a) + Math.abs(v.getY(0) - b) + Math.abs(v.getZ(0) - c) > 1e-4) return g;      // already turned or moved: leave it
    const q = new THREE.BoxGeometry(p.width, p.height, p.depth, 2, 2, 2), s = q.attributes.position, m = q.attributes.normal, E = 3, f = (t, k) => Math.sign(t) * Math.abs(t) ** (E - 1) / k;
    for (let i = 0; i < s.count; i++) { let x = s.getX(i) / a, y = s.getY(i) / b, z = s.getZ(i) / c; const k = (Math.abs(x) ** E + Math.abs(y) ** E + Math.abs(z) ** E) ** (-1 / E) * 1.05; x *= k; y *= k; z *= k; s.setXYZ(i, x * a, y * b, z * c); const u = f(x, a), w = f(y, b), t = f(z, c), l = Math.hypot(u, w, t) || 1; m.setXYZ(i, u / l, w / l, t / l); }
    g.dispose(); return q;
  }
  if (g.type === 'CylinderGeometry' && !p.openEnded && p.radialSegments >= 5 && p.radialSegments <= 10 && p.height < 3 && Math.abs(v.getY(0) - p.height / 2) < 1e-4) {
    const h = p.height / 2, A = p.radiusTop, B = p.radiusBottom, a = Math.min(A * 0.4, h * 0.45), b = Math.min(B * 0.4, h * 0.45); g.dispose(); return loft([[-h, B * 0.6, B * 0.6], [-h + b, B, B], [h - a, A, A], [h, A * 0.6, A * 0.6]], Math.max(8, p.radialSegments), 'y');
  }
  return g;
}
