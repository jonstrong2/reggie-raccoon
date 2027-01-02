/* =====================================================================
   THE NIGHT IT HAPPENED: night on Reggie's street, the can that blows up, and what a dart does to your eyes.
   Night borrows the daytime hub and gives it back untouched. Nothing here costs anything until it is switched on.
   ===================================================================== */
let nightSeed = 99;
const nightRnd = (a = 0, b = 1) => a + (b - a) * ((nightSeed = (nightSeed * 16807) % 2147483647) / 2147483647);
const nightClamp = (t, a, b) => { const q = clamp((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
const nightMat = (uniforms, vertexShader, fragmentShader, more) => new THREE.ShaderMaterial(Object.assign({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, more));
const nightGeo = (o, index) => { const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.Float32BufferAttribute(o[k][1], o[k][0])); if (index) g.setIndex(index); return g; };
const nightMesh = (geo, m, order = 0) => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = order; return q; };

// Any number of soft lights that always face the camera, in one draw. shape 0: a round glow, 1: a star with long thin points, 2: the flat streak in a lens that looks into headlights
function glowQuads(n, pull = 0.8) {
  const P = [], C = [], I = [], K = [], ix = []; for (let i = 0; i < n; i++) { for (const c of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(0, 0, 0); C.push(...c); I.push(0, 0, 0); K.push(0, 0, 0); } const a = i * 4; ix.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const g = nightGeo({ position: [3, P], corner: [2, C], info: [3, I], tint: [3, K] }, ix), m = nightMesh(g, nightMat({ uT: { value: 0 }, uK: { value: 1 }, uPull: { value: pull } },
    `attribute vec2 corner; attribute vec3 info, tint; varying vec2 q; varying vec3 c; varying float s; uniform float uT, uPull;
     void main() { q = corner; s = info.y; c = tint * (1.0 + 0.07 * sin(uT * 9.0 + info.z * 7.0) * sin(uT * 3.1 + info.z)); vec4 v = viewMatrix * vec4(position, 1.0); float L = length(v.xyz), k = max(0.12, 1.0 - max(uPull, info.x * 0.55 * step(12.0, info.x)) / max(1.0, L)); v.xyz *= k; v.xy += corner * info.x * k; gl_Position = projectionMatrix * v; }`,
    `varying vec2 q; varying vec3 c; varying float s; uniform float uK;
     void main() { float d = length(q), a = max(0.0, 1.0 - d); float soft = a * a * (0.45 + 0.55 * a) + 0.9 * smoothstep(0.16, 0.0, d); vec2 w = abs(q); float ray = max(0.0, 1.0 - w.x) * smoothstep(0.05, 0.0, w.y) * max(0.0, 1.0 - w.x) + pow(max(0.0, 1.0 - w.y), 2.0) * smoothstep(0.05, 0.0, w.x); vec2 e = abs(vec2(q.x + q.y, q.x - q.y)) * 0.707; ray += 0.5 * (pow(max(0.0, 1.0 - e.x * 2.0), 2.0) * smoothstep(0.035, 0.0, e.y) + pow(max(0.0, 1.0 - e.y * 2.0), 2.0) * smoothstep(0.035, 0.0, e.x));
       float bar = pow(max(0.0, 1.0 - w.x), 2.2) * (exp(-w.y * w.y * 2600.0) + 0.25 * exp(-w.y * w.y * 260.0)); gl_FragColor = vec4(c * (s < 0.5 ? soft : s < 1.5 ? ray + a * a * a * 0.5 + smoothstep(0.12, 0.0, d) : bar) * uK, 1.0); }`), 20);
  m.put = (i, x, y, z, size, r, gr, b, shape = 0, ph = i) => { const A = g.attributes; for (let k = i * 4; k < i * 4 + 4; k++) { A.position.setXYZ(k, x, y, z); A.info.setXYZ(k, size, shape, ph); A.tint.setXYZ(k, r, gr, b); } };
  m.send = () => { for (const k of ['position', 'info', 'tint']) g.attributes[k].needsUpdate = true; };
  return m;
}
// A cone of light you can see: brightest at the lamp and through its middle, gone before it touches anything. It hangs down from the origin, one unit long and one wide at the foot
const shaftGeo = (top, foot = 1) => { const P = [], N = [], V = [], ix = [], n = 28; for (let i = 0; i <= n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a); P.push(c * top, 0, s * top, c * foot, -1, s * foot); N.push(c, 0, s, c, 0, s); V.push(0, 1); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } return nightGeo({ position: [3, P], normal: [3, N], along: [1, V] }, ix); };
const shaftMat = (color, k, fall = 1.4) => nightMat({ uC: { value: new THREE.Color(color) }, uK: { value: k }, uF: { value: fall }, uT: { value: 0 } },
  `attribute float along; varying float a; varying vec3 n, v, w; void main() { a = along; vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; n = mat3(modelMatrix) * normal; v = cameraPosition - p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
  `varying float a; varying vec3 n, v, w; uniform vec3 uC; uniform float uK, uF, uT;
   void main() { float e = abs(dot(normalize(n), normalize(v))); e = smoothstep(0.02, 0.95, e); float dust = 0.82 + 0.18 * sin(w.x * 0.9 + uT * 0.5) * sin(w.y * 0.7 - uT * 0.4 + w.z * 0.8); gl_FragColor = vec4(uC * uK * e * dust * pow(1.0 - a, uF), 1.0); }`, { side: THREE.DoubleSide });
const DOWN = new V3(0, -1, 0);
const aimShaft = (m, from, to, r, long = 1) => { const d = to.clone().sub(from), L = d.length() * long; m.position.copy(from); m.quaternion.setFromUnitVectors(DOWN, d.normalize()); m.scale.set(r, L, r); };

/* ---------- the night ---------- */
const Night = {
  isOn: false, t: 0, S: null, moonDir: new V3(0.66, 0.36, -0.66).normalize(), kLight: 0, kFlash: 0, kDim: 0, kBlast: 0, from: new V3(), to: new V3(0, 0, 1), blast: new V3(), blastC: new THREE.Color(0xffc860),
  LAMPS: [[19.4, 15.9, 122], [-19.4, 15.9, 66], [47.4, 15.9, -30]], PORCH: [[-84, 9.6, 9], [0, 11, -63.5], [88, 9.6, -1], [-10, 9, 158]],
  build() {                                                       // once, the first time it is needed
    if (this.g) return; nightSeed = 99; const g = this.g = new THREE.Group(), G = this.sky = new THREE.Group(), L = this.lights = new THREE.Group();
    // sky: a painted dome, stars that twinkle, a moon with a face full of holes, and thin clouds it shines through
    const dome = nightMesh(new THREE.SphereGeometry(430, 20, 14), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: canvasTex(512, 256, c => {
      const q = c.createLinearGradient(0, 0, 0, 134); q.addColorStop(0, '#060820'); q.addColorStop(0.35, '#0e1340'); q.addColorStop(0.68, '#232463'); q.addColorStop(0.88, '#413a86'); q.addColorStop(1, '#5d4b93'); c.fillStyle = q; c.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 150; i++) { const x = nightRnd(0, 512), y = 58 + 34 * Math.sin(x / 512 * 6.283 + 1) + nightRnd(-16, 16), r = nightRnd(8, 30), e = c.createRadialGradient(x, y, 0, x, y, r); e.addColorStop(0, i % 3 ? 'rgba(120,110,230,.055)' : 'rgba(210,130,220,.05)'); e.addColorStop(1, 'rgba(90,90,200,0)'); c.fillStyle = e; for (const o of [-512, 0, 512]) { c.save(); c.translate(o, 0); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); } }
    }, false) }), -100); G.add(dome);
    { const P = [], I = [], n = 560; for (let i = 0; i < n; i++) { const a = nightRnd(0, 6.283), y = nightRnd(0.02, 1) ** 1.15, r = Math.sqrt(1 - y * y), big = nightRnd() ** 6; P.push(Math.cos(a) * r * 410, y * 410, Math.sin(a) * r * 410); I.push(1 + big * 2.2, nightRnd(0, 50), nightRnd()); }
      const s = new THREE.Points(nightGeo({ position: [3, P], info: [3, I] }), nightMat({ uT: { value: 0 }, uK: { value: 1 }, uPx: { value: 1 } },
        'attribute vec3 info; varying vec3 c; varying float s; uniform float uT, uPx; void main() { s = info.x; c = mix(vec3(0.75, 0.84, 1.0), vec3(1.0, 0.85, 0.68), step(0.78, info.z)) * (0.55 + 0.25 * s) * (0.72 + 0.28 * sin(uT * (1.0 + info.z * 3.0) + info.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = s * uPx * 1.25; }',
        'varying vec3 c; varying float s; uniform float uK; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float a = s > 1.6 ? max(0.0, 1.0 - (q.x + q.y)) + 0.4 * step(max(q.x, q.y), 0.4) : 1.0; gl_FragColor = vec4(c * a * uK, 1.0); }')); s.frustumCulled = false; s.renderOrder = -99; this.stars = s; G.add(s); }
    const face = (w, h, tex, order, more) => { const m = nightMesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(Object.assign({ map: tex, transparent: true, depthWrite: false, fog: false }, more)), order); m.position.copy(this.moonDir).multiplyScalar(400); m.lookAt(0, 0, 0); G.add(m); return m; };
    face(330, 330, haloTex, -98, { blending: THREE.AdditiveBlending, color: 0x5260c0, opacity: 0.75 });
    this.moon = face(66, 66, canvasTex(128, 128, c => {
      const q = c.createRadialGradient(52, 48, 6, 64, 64, 62); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.55, '#f6efd2'); q.addColorStop(0.9, '#d6cfc8'); q.addColorStop(1, '#a9a6c4'); discOn(c, q, 64, 64, 60);
      c.save(); c.beginPath(); c.arc(64, 64, 60, 0, 7); c.clip(); for (const [x, y, r] of [[40, 38, 13], [78, 30, 8], [88, 66, 17], [50, 82, 10], [30, 68, 6], [70, 100, 9], [60, 56, 5], [100, 96, 7], [98, 38, 4], [22, 50, 4], [46, 106, 5]]) { discOn(c, 'rgba(158,150,172,.55)', x, y, r, r * 0.94); discOn(c, 'rgba(206,198,200,.8)', x + r * 0.16, y + r * 0.16, r * 0.76); c.strokeStyle = 'rgba(255,253,240,.75)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r, 0.1, 1.7); c.stroke(); } c.restore();
    }, false), -97);
    { const tex = canvasTex(256, 64, c => { const puffs = []; for (let i = 0; i < 46; i++) { const u = nightRnd(-1, 1); puffs.push([128 + u * 104, 36 + nightRnd(-7, 7) * (1 - u * u), nightRnd(7, 22) * (1.05 - Math.abs(u)) + 3]); } for (const [dy, col] of [[-3, '196,208,255'], [1.5, '52,54,118']]) for (const [x, y, r] of puffs) { const e = c.createRadialGradient(x, y + dy, 0, x, y + dy, r); e.addColorStop(0, 'rgba(' + col + ',' + (dy < 0 ? 0.3 : 0.34) + ')'); e.addColorStop(1, 'rgba(' + col + ',0)'); c.save(); c.translate(0, (y + dy) * 0.55); c.scale(1, 0.45); c.fillStyle = e; c.fillRect(x - r, y + dy - r, r * 2, r * 2); c.restore(); } }, false), parts = [];
      const az = Math.atan2(this.moonDir.x, this.moonDir.z), el = Math.asin(this.moonDir.y); for (const [a, e, w] of [[-0.13, -0.045, 190], [0.2, 0.075, 150], [0.42, -0.1, 230], [-0.55, 0.12, 210], [-0.95, -0.06, 240], [1.1, 0.06, 220], [1.9, -0.02, 260], [2.9, 0.1, 240], [-2, 0.05, 250], [-1.45, 0.2, 180]]) { const q = new THREE.PlaneGeometry(w, w * 0.2), A = az + a, E = el + e, d = new V3(Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)).multiplyScalar(385), M = new THREE.Matrix4().lookAt(new V3(), d, new V3(0, 1, 0)); q.applyMatrix4(M).translate(d.x, d.y, d.z); parts.push(q); }
      this.clouds = nightMesh(THREE.mergeGeometries(parts), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }), -96); G.add(this.clouds); }
    g.add(G);
    // street lamps and porch lights: glow, pools on the ground, and a cone you can see
    const [A, B, C] = this.LAMPS, glows = this.glows = glowQuads(14); let n = 0; const warm = (x, y, z, s, k) => glows.put(n++, x, y, z, s, 1 * k, 0.72 * k, 0.36 * k);
    for (const [x, y, z] of this.LAMPS) { warm(x, y - 0.3, z, 4.6, 0.8); warm(x, y - 0.3, z, 1.5, 1); } for (const [x, y, z] of this.PORCH) if (z < 100) warm(x, y, z, 5, 0.55); glows.send(); g.add(glows);
    const bulbs = this.LAMPS.map(([x, y, z]) => new THREE.BoxGeometry(2.1, 0.34, 1.1).translate(x, y - 0.14, z)); this.bulbs = nightMesh(THREE.mergeGeometries(bulbs), new THREE.MeshBasicMaterial({ color: 0xfff0c0, fog: false })); g.add(this.bulbs);
    { const pool = (x, z, w, d, y, k) => { const q = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z); q.setAttribute('color', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [k, k * 0.62, k * 0.26]), 3)); return q; };
      this.pools = nightMesh(THREE.mergeGeometries([pool(-18.6, 66, 30, 30, 0.3, 0.5), pool(47, -30, 30, 30, 0.3, 0.5), pool(-78, 9, 26, 34, 0.25, 0.34), pool(0, -56, 36, 26, 0.25, 0.34), pool(82, -1, 26, 32, 0.25, 0.34), pool(66, 40, 46, 24, 0.3, 0.2)]), new THREE.MeshBasicMaterial({ map: haloTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 }), 5); g.add(this.pools); }
    const cones = []; this.stage = new V3(15.8, 0, 113.6); for (const [i, [x, y, z]] of this.LAMPS.entries()) { const m = new THREE.Object3D(); aimShaft(m, new V3(x, y - 0.25, z), i ? new V3(x + Math.sign(-x) * 0.01, 0, z + 0.01) : this.stage, i ? 8.5 : 9.6, 1); m.updateMatrix(); const q = shaftGeo(0.09); q.applyMatrix4(m.matrix); cones.push(q); }
    this.cones = nightMesh(THREE.mergeGeometries(cones), shaftMat(0xffc25a, 0.34, 1.15), 15); g.add(this.cones);
    { const P = [], C = [], ix = []; for (const z of [110, 114.5]) for (const [x, zz, w, h, a, k] of [[18.5, z - 0.1, 2.1, 2, 0, 0.8], [19.7, z - 1.1, 1.7, 3.2, -0.82, 0.6]]) { const o = P.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + u * w * Math.cos(a) + v * h * Math.sin(a), 0.19, zz - u * w * Math.sin(a) + v * h * Math.cos(a)); C.push(u, v, k); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
      this.shadows = nightMesh(nightGeo({ position: [3, P], spot: [3, C] }, ix), nightMat({}, 'attribute vec3 spot; varying vec3 s; void main() { s = spot; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', 'varying vec3 s; void main() { gl_FragColor = vec4(0.05, 0.03, 0.10, s.z * smoothstep(1.0, 0.3, length(s.xy))); }', { blending: THREE.NormalBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }), 2); g.add(this.shadows); }
    // moths round the lamp, fireflies over the lawns
    { const P = [], I = []; for (let i = 0; i < 16; i++) { P.push(A[0], A[1] - 1.1, A[2]); I.push(i * 1.7, 0.6 + nightRnd() * 1.6, 0); } for (let i = 0; i < 34; i++) { const u = i % 2; P.push(u ? nightRnd(26, 62) : nightRnd(-60, -24), nightRnd(0.8, 3.6), nightRnd(70, 140)); I.push(nightRnd(0, 90), nightRnd(1, 3), 1); }
      const m = this.bugs = new THREE.Points(nightGeo({ position: [3, P], info: [3, I] }), nightMat({ uT: { value: 0 }, uK: { value: 1 }, uPx: { value: 1 } },
        `attribute vec3 info; varying vec3 c; uniform float uT, uPx; void main() { float t = uT, p = info.x; vec3 q = position; if (info.z < 0.5) { float w = t * (2.0 + info.y) + p; q += vec3(sin(w) * 1.3 + sin(t * 7.0 + p * 3.0) * 0.35, sin(t * 3.3 + p * 2.0) * 0.9 - 0.3, cos(w * 1.13) * 1.3 + cos(t * 8.0 + p) * 0.35) * info.y * 0.8; c = vec3(1.0, 0.9, 0.66) * (0.55 + 0.45 * sin(t * 30.0 + p * 9.0)); } else { q += vec3(sin(t * 0.5 + p) * 2.4, sin(t * 0.8 + p * 2.0) * 0.8, cos(t * 0.4 + p) * 2.4); c = vec3(0.72, 1.0, 0.3) * pow(max(0.0, sin(t * 0.9 + p * 5.0)), 6.0) * 1.3; }
         vec4 v = viewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp((info.z < 0.5 ? 46.0 : 110.0) / -v.z, 1.3, 9.0) * uPx; }`,
        'varying vec3 c; uniform float uK; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(c * smoothstep(1.0, 0.1, d) * uK, 1.0); }')); m.frustumCulled = false; m.renderOrder = 21; g.add(m); }
    // headlights: two shafts and two flares, and one real light between them
    this.beams = [0, 1].map(() => { const m = nightMesh(shaftGeo(0.045), shaftMat(0xdfeaff, 0, 1.1), 16); g.add(m); return m; }); this.flares = glowQuads(4, 1.2); g.add(this.flares);
    // three real lights, always three, so the materials are only ever built once more
    const spot = (c, a, p) => { const s = new THREE.SpotLight(c, 0, 0, a, p, 0); L.add(s, s.target); return s; }; this.lampLight = spot(0xffcf78, 0.5, 0.85); this.lampLight.position.set(7.5, 16.5, 120.5); this.lampLight.target.position.copy(this.stage); this.headLight = spot(0xe2ecff, 0.3, 0.9); this.glow = new THREE.PointLight(0xffc860, 0, 260, 1); L.add(this.glow); g.add(L);
    this.winTex = canvasTex(64, 64, c => { const r = c.createRadialGradient(32, 40, 4, 32, 32, 44); r.addColorStop(0, '#ffffff'); r.addColorStop(1, '#a8a8a8'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); c.fillStyle = 'rgba(110,80,70,.5)'; for (const s of [0, 1]) { c.save(); if (s) { c.translate(64, 0); c.scale(-1, 1); } c.beginPath(); c.moveTo(0, 0); c.lineTo(17, 0); c.quadraticCurveTo(12, 34, 0, 50); c.fill(); c.restore(); } c.fillStyle = '#3c3a40'; c.fillRect(30, 0, 4, 64); c.fillRect(0, 30, 64, 4); c.strokeStyle = '#3c3a40'; c.lineWidth = 5; c.strokeRect(0, 0, 64, 64); }, false);
    this.winMat = nightMat({ map: { value: this.winTex }, uT: { value: 0 }, uK: { value: 1 }, uFog: { value: new THREE.Color() }, uN: { value: new THREE.Vector2(60, 400) }, uW: { value: new THREE.Vector4(0, 0, -1, 0) } },
      'attribute vec3 tint; varying vec2 u; varying vec3 c, w; varying float d; uniform float uT; void main() { u = uv; c = tint; if (tint.b > tint.r && tint.g > 0.2) c *= 0.75 + 0.35 * sin(uT * 5.3) * sin(uT * 8.7 + 1.0) * sin(uT * 2.1); w = position; vec4 v = modelViewMatrix * vec4(position, 1.0); d = -v.z; gl_Position = projectionMatrix * v; }',
      `varying vec2 u; varying vec3 c, w; varying float d; uniform sampler2D map; uniform vec3 uFog; uniform vec2 uN; uniform vec4 uW; uniform float uK;
       void main() { vec3 t = texture2D(map, u).rgb; float r = distance(w.xz, uW.xy), k = uW.w * (exp(-pow((r - uW.z) / 9.0, 2.0)) * 1.6 + 0.75 * smoothstep(0.0, 14.0, uW.z - r)); vec3 m = mix(vec3(0.12, 1.0, 0.45), vec3(0.62, 0.2, 1.0), 0.5 + 0.5 * sin(r * 0.11 + w.y * 0.25 - uW.z * 0.05)); vec3 q = t * (c * uK + m * k); gl_FragColor = vec4(mix(q, uFog, smoothstep(uN.x, uN.y, d) * 0.6), 1.0);
         #include <colorspace_fragment>
       }`, { transparent: false, depthWrite: true, blending: THREE.NormalBlending });
  },
  hide(o) { const H = this.S.layers; if (!H.has(o)) H.set(o, o.layers.mask); o.layers.mask = 0; },      // the game may show and hide its things as it likes: the camera does not see this layer
  on(play = false) { // play: he walks about in it, so what he can break, catch or win has to be seen
    if (this.isOn) return; this.build(); this.isOn = true; this.play = play; this.shadows.visible = !play; const keep = new Set(play && World.capMesh ? [World.capMesh] : []); if (play) for (const q of [...World.cans, ...World.stars]) for (const k in q) if (q[k] && q[k].isObject3D) q[k].traverse(o => keep.add(o)); this.t = 0; this.kLight = this.kFlash = this.kDim = this.kBlast = 0;
    const own = Object.prototype.hasOwnProperty.call(scene, 'onBeforeRender'), S = this.S = { world: World, layers: new Map(), colors: new Map(), hemi: [hemi.color.clone(), hemi.groundColor.clone(), hemi.intensity], sun: [sun.color.clone(), sun.intensity, sun.position.clone(), sun.target.position.clone()], fog: [scene.fog.color.clone(), scene.fog.near, scene.fog.far], mood: [Mood.fog.clone(), Mood.near, Mood.far], back: scene.background, before: own ? scene.onBeforeRender : null };
    this.hide(sky); this.hide(sunDisc);
    const panes = [], flatPlane = o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.isMeshBasicMaterial;
    for (const o of World.group.children) if (o.isGroup && o.children.length === 2 && o.children.every(flatPlane)) o.traverse(q => this.hide(q));      // birds and butterflies are asleep
    if (!play) for (const c of World.cans) for (const k in c) if (c[k] && c[k].isObject3D) c[k].traverse(q => this.hide(q)); if (!play) for (const s of World.stars) s.m.traverse(q => this.hide(q));
    World.group.traverse(o => {
      if (keep.has(o)) return; if (o.isSprite) return this.hide(o); if (!o.isMesh) return; const list = [].concat(o.material);
      if (list[0].map === TX.window) { panes.push(o); return this.hide(o); } if (list[0].blending === THREE.AdditiveBlending || list[0].map === beamTex) return this.hide(o);
      for (const m of list) if (m.isMeshBasicMaterial && !S.colors.has(m)) { S.colors.set(m, m.color.clone()); m.color.multiply(new THREE.Color(0.2, 0.22, 0.42)); }      // what is painted without light would shine at night
    });
    // the same window panes, lit from inside: warm lamps, a television or two, and some already asleep
    const P = [], U = [], T = []; let k = 0; nightSeed = 1234; for (const o of panes) { const a = o.geometry.attributes; for (let i = 0; i < a.position.count; i++) { if (i % 36 === 0) { const r = nightRnd(); k = r < 0.6 ? [1, 0.5 + nightRnd() * 0.12, 0.13 + nightRnd() * 0.1].map(v => v * nightRnd(0.75, 1.15)) : r < 0.72 ? [0.2, 0.42, 1] : [0.018, 0.028, 0.085]; } P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); U.push(a.uv.getX(i), a.uv.getY(i)); T.push(...k); } }
    this.panes = nightMesh(nightGeo({ position: [3, P], uv: [2, U], tint: [3, T] }), this.winMat); this.g.add(this.panes);
    if (World.capMesh && !play) this.hide(World.capMesh); scene.add(this.g); scene.background = null; Mood.fog.set(0x2b2a66); Mood.near = 55; Mood.far = 430;
    scene.onBeforeRender = (...a) => { if (S.before) S.before(...a); this.follow(a[2] || camera); };
    Burst.build(); this.step(0); this.follow(camera); renderer.compile(scene, camera); renderer.compile(Burst.g, camera, scene); Woozy.warm();
  },
  off() {
    if (!this.isOn) return; this.isOn = false; const S = this.S; this.S = null; Burst.stop();
    for (const [o, m] of S.layers) o.layers.mask = m; for (const [m, c] of S.colors) m.color.copy(c);
    if (S.before) scene.onBeforeRender = S.before; else delete scene.onBeforeRender;
    scene.remove(this.g); this.g.remove(this.panes); this.panes.geometry.dispose(); this.panes = null;
    if (World !== S.world) { setMood(World.day); return; }      // another level has been loaded meanwhile, with a mood of its own
    hemi.color.copy(S.hemi[0]); hemi.groundColor.copy(S.hemi[1]); hemi.intensity = S.hemi[2]; sun.color.copy(S.sun[0]); sun.intensity = S.sun[1]; sun.position.copy(S.sun[2]); sun.target.position.copy(S.sun[3]);
    scene.fog.color.copy(S.fog[0]); scene.fog.near = S.fog[1]; scene.fog.far = S.fog[2]; Mood.fog.copy(S.mood[0]); Mood.near = S.mood[1]; Mood.far = S.mood[2]; scene.background = S.back; renderer.compile(Burst.g, camera, scene);      // so that the lid that glints by day comes without a hitch
  },
  free() { // after the whole opening: hand everything back to the graphics card. It is built again if it is ever wanted
    this.off(); Burst.stop(); Woozy.on = false; Woozy.free(); const shared = [haloTex, TX.lid]; for (const g of [this.g, Burst.g, Woozy.scene]) if (g) g.traverse(o => { if (o.dispose) o.dispose(); if (o.geometry && o.geometry !== lidGeo) o.geometry.dispose(); if (o.material) { for (const t of [o.material.map, o.material.uniforms && o.material.uniforms.map && o.material.uniforms.map.value]) if (t && !shared.includes(t)) t.dispose(); o.material.dispose(); } }); if (this.winMat) { this.winMat.dispose(); this.winTex.dispose(); } this.g = this.winMat = this.glow = Burst.g = Burst.draped = Woozy.scene = Woozy.mat = null;
  },
  follow(cam) { // the last word before every picture: the moon is far away, and it is the moon that shines
    this.sky.position.setFromMatrixPosition(cam.matrixWorld); this.sky.updateMatrixWorld(true); sun.target.position.set(10, 0, 112); sun.position.copy(this.moonDir).multiplyScalar(60).add(sun.target.position); sun.updateMatrixWorld(true); sun.target.updateMatrixWorld(true);
  },
  headlights(k, from, to) { this.kLight = k; if (from) this.from.copy(from); if (to) this.to.copy(to); },
  flash(k) { this.kFlash = k; }, dim(k) { this.kDim = k; },
  step(dt) {
    if (!this.isOn) return; this.t += dt; const t = this.t, d = 1 - this.kDim, f = Math.max(this.kFlash, this.kBlast), px = renderer.domElement.height / 360;
    if (World.capMesh && !this.play) this.hide(World.capMesh);
    const hum = 0.96 + 0.04 * Math.sin(t * 13) * Math.sin(t * 4.1) - (Math.sin(t * 0.83) > 0.992 ? 0.35 : 0);      // an old lamp
    hemi.color.set(0x8480ff).lerp(FLASHC, f * 0.8); hemi.groundColor.set(0x3a3070).lerp(FLASHG, f * 0.8); hemi.intensity = (0.8 + 2.6 * f) * d; sun.color.set(0xa4b0ff); sun.intensity = 1.55 * d;
    this.lampLight.intensity = 4 * hum * d; this.glows.material.uniforms.uK.value = this.cones.material.uniforms.uK.value = 0; this.glows.material.uniforms.uK.value = hum * d; this.cones.material.uniforms.uK.value = 0.34 * hum * d; this.pools.material.opacity = d; this.bulbs.material.color.setRGB(hum * d, 0.87 * hum * d, 0.58 * hum * d);
    for (const m of [this.glows, this.cones, this.bugs, this.stars, this.flares]) m.material.uniforms.uT.value = t; this.bugs.material.uniforms.uK.value = this.stars.material.uniforms.uK.value = d; this.bugs.material.uniforms.uPx.value = this.stars.material.uniforms.uPx.value = px;
    for (const m of this.sky.children) if (m.material.isMeshBasicMaterial) m.material.color.setScalar(d).multiply(m === this.sky.children[2] ? new THREE.Color(0x5260c0) : new THREE.Color(1, 1, 1)); this.clouds.rotation.y = t * 0.0035;
    this.sky.visible = !Mood.under; if (Mood.under) { scene.fog.color.set(0x0c2038); scene.background = scene.fog.color; } else scene.fog.color.copy(Mood.fog).multiplyScalar(d).lerp(new THREE.Color(0xffc060), f * 0.55); if (!Mood.under) { scene.fog.near = Mood.near; scene.fog.far = Mood.far; }
    const w = this.winMat.uniforms; w.uT.value = t; w.uK.value = d; w.uFog.value.copy(scene.fog.color); w.uN.value.set(Mood.near, Mood.far);
    // headlights
    const k = this.kLight * d, A = this.from, B = this.to, dir = B.clone().sub(A), L = Math.max(1, dir.length()), side = new V3(-dir.z, 0, dir.x).normalize().multiplyScalar(1.9); this.headLight.intensity = 9 * k; this.headLight.position.copy(A); this.headLight.target.position.copy(B);
    this.beams.forEach((m, i) => { m.visible = k > 0.001; if (!m.visible) return; const s = i ? 1 : -1, a = A.clone().addScaledVector(side, s), b = B.clone().addScaledVector(side, s); aimShaft(m, a, b, L * 0.2, 1.05); m.material.uniforms.uK.value = 0.5 * k; m.material.uniforms.uT.value = t; });
    this.flares.visible = k > 0.001; if (this.flares.visible) { dir.normalize(); for (const i of [0, 1]) { const a = A.clone().addScaledVector(side, i ? 1 : -1).addScaledVector(dir, 0.3), look = camera.position.clone().sub(a).normalize().dot(dir), q = Math.max(0, look), z = 1 + 2.2 * q * q * q; this.flares.put(i * 2, a.x, a.y, a.z, 2.6 * z, k, 1.05 * k, 1.2 * k); this.flares.put(i * 2 + 1, a.x, a.y, a.z, 7 * z * (0.25 + q), 0.5 * k * q, 0.65 * k * q, k * q, 2); } this.flares.send(); }
    this.glow.position.copy(this.blast); this.glow.color.copy(this.blastC);
  }
};
const FLASHC = new THREE.Color(0xfff0c0), FLASHG = new THREE.Color(0xffb050);

/* ---------- the can goes off ---------- */
const Burst = {
  on: false, t: 0, BOOM: 0.75, N: 46, W: 9, J: 16, at: new V3(), g: null, star: null,
  GATES: [[-62, 3, 34], [45, 4, -120], [95, 5, 31], [26, 6, -22], [-113, 20, 9], [0, 22, -72], [95, 18, 8], [-18, 1, 70], [103, 9, 40]],      // where the wisps go to ground: houses and the doors behind which the trouble starts
  build() {
    if (this.g) return; nightSeed = 777; const g = this.g = new THREE.Group(), T = this.T = { value: 0 }, { N, W, J } = this, n = N + W; g.visible = false; scene.add(g);
    this.fly = []; for (let i = 0; i < N; i++) { const low = i < 9, a = low ? (i % 2 ? 1 : -1) * 1.5708 + nightRnd(-0.5, 0.5) + (i % 3 ? 0 : 0.3) : i * 2.39996 + nightRnd(-0.2, 0.2), h = low ? nightRnd(26, 48) : nightRnd(44, 104), up = low ? nightRnd(5, 15) : nightRnd(20, 66); this.fly.push({ vx: Math.cos(a) * h, vz: Math.sin(a) * h, vy: up, d: nightRnd(0, low ? 0.12 : 0.5), s: nightRnd(0.8, 1.5), sp: nightRnd(5, 14), ax: new V3(nightRnd(-1, 1), nightRnd(-1, 1), nightRnd(-1, 1)).normalize(), w: nightRnd(0, 6.28), g: low ? 26 : 10 }); }
    const lm = new THREE.MeshPhongMaterial({ map: TX.lid, emissiveMap: TX.lid, emissive: 0xffd890, emissiveIntensity: 1, specular: 0xfff0b0, shininess: 45, fog: false }); this.lids = new THREE.InstancedMesh(lidGeo, lm, N); this.lids.frustumCulled = false; g.add(this.lids);
    // one ribbon mesh for all tails
    { const P = new Array(n * J * 2 * 3).fill(0), V = [], ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < J; j++) { V.push(-1, 1); if (j < J - 1) { const a = (i * J + j) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } this.tails = nightMesh(nightGeo({ position: [3, P], across: [1, V], tint: [3, P] }, ix), nightMat({}, 'attribute float across; attribute vec3 tint; varying float a; varying vec3 c; void main() { a = across; c = tint; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', 'varying float a; varying vec3 c; void main() { float e = 1.0 - abs(a); gl_FragColor = vec4(c * (e * e * 1.2 + smoothstep(0.55, 1.0, e) * 0.6), 1.0); }', { side: THREE.DoubleSide }), 22); g.add(this.tails); }
    this.glows = glowQuads(n + 3, 1.5); g.add(this.glows);
    // seams: blades of light out of the cracks, one after the other
    { const P = [], V = [], ix = [], I = []; for (let i = 0; i < 22; i++) { const a = i * 2.39996, y = nightRnd(-0.05, 0.95), r = Math.sqrt(1 - Math.min(1, y * y)), d = new V3(Math.cos(a) * r, y, Math.sin(a) * r), s = new V3(-d.z, nightRnd(-0.6, 0.6), d.x).normalize(), L = nightRnd(9, 24), w = L * nightRnd(0.035, 0.085), t0 = nightRnd(0, 0.5) * (i / 22 + 0.4); for (const [l, q] of [[0.3, 0], [L, -w], [L, w]]) { P.push(d.x * l + s.x * q, d.y * l + s.y * q, d.z * l + s.z * q); V.push(l / L, q / w); I.push(t0, i * 1.3); } ix.push(i * 3, i * 3 + 1, i * 3 + 2); }
      this.seams = nightMesh(nightGeo({ position: [3, P], uw: [2, V], info: [2, I] }, ix), nightMat({ uT: T }, 'attribute vec2 uw, info; varying vec2 u; varying float k; uniform float uT; void main() { u = uw; k = smoothstep(info.x, info.x + 0.14, uT) * (1.0 - smoothstep(0.85, 1.25, uT)) * (0.75 + 0.25 * sin(uT * 40.0 + info.y * 5.0)); float a = uT * 0.5 + info.y * 0.02, c = cos(a), s = sin(a); vec3 p = position * (0.25 + 0.75 * k); p.xz = mat2(c, s, -s, c) * p.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', 'varying vec2 u; varying float k; void main() { float e = 1.0 - abs(u.y); gl_FragColor = vec4(vec3(1.0, 0.8, 0.36) * k * pow(1.0 - u.x, 1.3) * (0.35 + e), 1.0); }', { side: THREE.DoubleSide }), 23); g.add(this.seams); }
    // the ring over the street with the slow magic behind it
    this.ring = nightMesh(new THREE.CircleGeometry(1, 3), nightMat({ uT: T }, 'varying vec2 p; void main() { p = position.xz; vec4 v = modelViewMatrix * vec4(position, 1.0); float L = length(v.xyz); v.xyz *= 1.0 - min(3.0, L * 0.12) / L; gl_Position = projectionMatrix * v; }',
      `varying vec2 p; uniform float uT; void main() { float t = uT - 0.75, r = length(p), R = 150.0 * (1.0 - exp(-t * 1.5)), a = atan(p.y, p.x), h = step(0.0, t); float ring = exp(-pow((r - R) / (1.6 + t * 2.0), 2.0)) * exp(-t * 1.1); float back = smoothstep(0.0, R + 0.1, r) * step(r, R) * exp(-t * 2.2);
        float S = t * 46.0, m = 0.0; vec3 mg = vec3(0.0); for (int i = 0; i < 3; i++) { float f = float(i), q = r + sin(a * (5.0 + f * 2.0) + t * 2.0 + f * 2.0) * 4.0 + sin(a * 11.0 - t * 3.0) * 1.6 - (S - f * 17.0 - 6.0); float b = exp(-q * q / 22.0) * step(0.0, S - f * 17.0); mg += mix(vec3(0.1, 0.95, 0.45), vec3(0.6, 0.18, 1.0), mod(f, 2.0)) * b; }
        gl_FragColor = vec4((vec3(1.0, 0.78, 0.36) * (ring * 1.5 + back * 0.55) + mg * 0.46 * smoothstep(5.0, 24.0, r) * (1.0 - smoothstep(2.6, 4.2, t)) ) * h, 1.0); }`, { polygonOffset: true, polygonOffsetFactor: -6 }), 6); g.add(this.ring);
    // pillar: an inner white core and two skins of gold
    { const parts = [0.5, 1.15, 2.1].map((r, i) => { const q = new THREE.CylinderGeometry(r * 2.2, r * 1.4, 1, 20, 1, true).translate(0, 0.5, 0); q.setAttribute('skin', new THREE.Float32BufferAttribute(new Array(q.attributes.position.count).fill(i), 1)); return q; }); this.pillar = nightMesh(THREE.mergeGeometries(parts), nightMat({ uT: T }, 'attribute float skin; varying vec3 n, v; varying float y, s; uniform float uT; void main() { float t = uT - 0.75, g = 1.0 - exp(-max(0.0, t) * 7.0), w = (0.3 + 1.9 * exp(-max(0.0, t - 0.1) * 2.4)) * smoothstep(3.0, 1.6, t); y = position.y; s = skin; vec4 p = modelMatrix * vec4(position.x * w, position.y * 320.0 * g, position.z * w, 1.0); n = mat3(modelMatrix) * normal; v = cameraPosition - p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', 'varying vec3 n, v; varying float y, s; uniform float uT; void main() { float t = uT - 0.75; vec3 h = normalize(vec3(v.x, 0.0, v.z)); float e = abs(dot(normalize(vec3(n.x, 0.0, n.z)), h)), f = 0.75 + 0.25 * sin(y * 160.0 - uT * 42.0 + s * 2.0); vec3 c = s < 0.5 ? vec3(1.0, 0.97, 0.8) : s < 1.5 ? vec3(1.0, 0.72, 0.26) : vec3(0.85, 0.36, 0.1); gl_FragColor = vec4(c * e * e * f * (1.0 - y * 0.85) * step(0.0, t) * 0.62 * smoothstep(3.0, 1.7, t), 1.0); }', { side: THREE.DoubleSide }), 21); g.add(this.pillar); }
    // curtains of green and violet that roll out over the roofs
    { const P = [], V = [], ix = [], n2 = 96; for (let c = 0; c < 3; c++) for (let i = 0; i <= n2; i++) { const a = i / n2 * 6.28319; P.push(a, 0, c, a, 1, c); V.push(0, 1); if (i < n2) { const k = (c * (n2 + 1) + i) * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
      this.veil = nightMesh(nightGeo({ position: [3, P] }, ix), nightMat({ uT: T }, 'varying vec3 w; varying float y, a, c, r; uniform float uT; void main() { float t = uT - 0.75; c = position.z; a = position.x; y = position.y; r = max(0.0, t * 46.0 - 6.0 - c * 17.0); float q = r + sin(a * (5.0 + c * 2.0) + t * 2.0 + c * 2.0) * 4.0 * smoothstep(4.0, 40.0, r) + sin(a * 11.0 - t * 3.0) * 1.6 * smoothstep(10.0, 60.0, r), h = (15.0 + 9.0 * sin(a * 6.0 + t * 1.5 + c)) * smoothstep(0.0, 24.0, r); vec4 P = modelMatrix * vec4(cos(a) * q, y * h, sin(a) * q, 1.0); w = P.xyz; gl_Position = projectionMatrix * viewMatrix * P; }', 'varying vec3 w; varying float y, a, c, r; uniform float uT; void main() { float t = uT - 0.75; vec3 m = mix(vec3(0.1, 1.0, 0.5), vec3(0.65, 0.2, 1.0), clamp(y * 0.9 + 0.5 * sin(a * 3.0 + c * 2.0), 0.0, 1.0)); vec3 V = cameraPosition - w; float e = abs(dot(normalize(cross(dFdx(w), dFdy(w))), normalize(V))) * smoothstep(4.0, 22.0, length(V)); float ray = 0.62 + 0.38 * sin(a * 90.0 + sin(a * 23.0) * 4.0 + t * 3.0); gl_FragColor = vec4(m * ray * smoothstep(0.03, 0.5, e) * pow(1.0 - y, 1.7) * smoothstep(0.0, 0.06, y) * smoothstep(10.0, 48.0, r) * 0.55 * (1.0 - smoothstep(2.4, 4.0, t)), 1.0); }', { side: THREE.DoubleSide }), 18); g.add(this.veil); }
    // sparks, thrown up and raining down. The card does the sums
    { const P = [], I = [], q = 620; for (let i = 0; i < q; i++) { const a = nightRnd(0, 6.283), h = nightRnd() ** 0.7 * 30; P.push(Math.cos(a) * h, nightRnd(10, 44), Math.sin(a) * h); I.push(nightRnd(0, 0.5), nightRnd(), nightRnd(0.7, 2)); }
      this.sparks = new THREE.Points(nightGeo({ position: [3, P], info: [3, I] }), nightMat({ uT: T, uPx: { value: 1 } }, 'attribute vec3 info; varying vec3 c; uniform float uT, uPx; void main() { float t = max(0.0, uT - 0.75 - info.x), d = (1.0 - exp(-t * 1.5)) / 1.5; vec3 p = vec3(position.x * d, 0.8 + position.y * d - 5.5 * t * t * 0.6, position.z * d); p.x += sin(t * 3.0 + info.y * 20.0) * 0.3; if (p.y < 0.2) p.y = 0.2; float k = step(0.001, t) * (1.0 - smoothstep(2.4 + info.y * 1.6, 3.2 + info.y * 1.8, t)); c = mix(vec3(1.0, 0.72, 0.2), mix(vec3(0.4, 1.0, 0.6), vec3(0.8, 0.5, 1.0), step(0.9, info.y)), step(0.82, info.y)) * k * (0.55 + 0.45 * sin(uT * 22.0 + info.y * 60.0)) * 1.3; vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(info.z * 62.0 / -v.z, 1.2, 9.0) * uPx; }', 'varying vec3 c; void main() { vec2 q = abs(gl_PointCoord - 0.5) * 2.0; float a = max(0.0, 1.0 - (q.x + q.y)) * 1.4 + 0.35 * max(0.0, 1.0 - length(q)); gl_FragColor = vec4(c * a, 1.0); }')); this.sparks.frustumCulled = false; this.sparks.renderOrder = 24; g.add(this.sparks); }
    this.world = [this.seams, this.ring, this.pillar, this.veil, this.sparks];      // these stand where the can stood
  },
  // where lid i is t seconds after the bang. Worked out fresh each time, so tails are exact and a cut can land anywhere
  spot(i, t, out) {
    const f = this.fly[i], A = this.at; t = Math.max(0, t - f.d); let y = 1 + f.vy * t - f.g / 2 * t * t, k = 1;
    if (i < 9) { let a = 0, v = f.vy, h = 1; for (let b = 0; b < 3; b++) { const T = (v + Math.sqrt(v * v + 2 * f.g * Math.max(0, h - 0.5))) / f.g; if (t < a + T || b === 2) { const u = t - a; y = Math.max(0.5, h + v * u - f.g / 2 * u * u); break; } a += T; v = (f.g * T - v) * 0.62 + 3; h = 0.5; } } else k = (1 - Math.exp(-t * 0.35)) / 0.35 / Math.max(t, 0.001);
    const w = Math.sin(t * 5 + f.w) * Math.min(1, t) * (i < 9 ? 0.3 : 1.6), q = Math.hypot(f.vx, f.vz); return out.set(A.x + f.vx * t * k - f.vz / q * w, Math.max(0.5, A.y + y - 1 + (i < 9 ? 0 : Math.cos(t * 5 + f.w) * Math.min(1, t) * 1.2)), A.z + f.vz * t * k + f.vx / q * w);
  },
  wisp(i, t, out) { const e = this.GATES[i], A = this.at, q = clamp((t - 0.35 - i * 0.07) / 2.1, 0, 1), s = q * q * (3 - 2 * q), a = s * 9 + i, r = Math.sin(q * Math.PI) * 7; return out.set(lerp(A.x, e[0], s) + Math.cos(a) * r, lerp(A.y + 1, e[1], s) + Math.sin(q * Math.PI) * (22 + i * 2) + Math.sin(a * 1.3) * r * 0.5, lerp(A.z, e[2], s) + Math.sin(a) * r); },
  drape(at) { // the ring lies on the land, over every rise
    const key = at.x + ',' + at.z; if (this.draped === key) return; this.draped = key; const P = [0, at.y, 0], ix = [], R = 30, S = 56; P[1] = Math.max(0, terrainAt(at.x, at.z)) + 0.4; for (let j = 1; j <= R; j++) for (let i = 0; i < S; i++) { const r = 215 * (j / R) ** 1.25, a = i / S * 6.28319, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, Math.max(-0.4, terrainAt(at.x + x, at.z + z)) + 0.4, z); const k = 1 + (j - 1) * S + i, n = 1 + (j - 1) * S + (i + 1) % S; if (j === 1) ix.push(0, n, k); else ix.push(k - S, n, k, k - S, n - S, n); }
    this.ring.geometry.dispose(); this.ring.geometry = nightGeo({ position: [3, P] }, ix); this.ring.material.side = THREE.DoubleSide;
  },
  fire(at) { this.build(); this.drape(at); if (this.g.parent !== scene) scene.add(this.g); this.at.copy(at); this.t = 0; this.on = true; this.star = null; this.g.visible = true; for (const m of this.world) { m.visible = true; m.position.copy(at); } this.ring.position.y = 0; this.veil.position.y = 0; this.lids.visible = this.tails.visible = this.glows.visible = true; this.step(0); },
  glint(at) { this.build(); if (this.g.parent !== scene) scene.add(this.g); this.on = true; this.star = at.clone(); this.t = 0; this.g.visible = true; for (const m of this.world) m.visible = false; this.lids.visible = this.tails.visible = this.glows.visible = true; this.step(0); },
  stop() { this.on = false; if (this.g) { this.g.visible = false; scene.remove(this.g); } Night.kBlast = 0; if (Night.glow) Night.glow.intensity = 0; Night.winMat && (Night.winMat.uniforms.uW.value.w = 0); },
  tail(i, pos, span, w, r, g, b) { // P0 is the head, the rest trails off behind it
    const A = this.tails.geometry.attributes, p = A.position.array, c = A.tint.array, J = this.J, X = BX; for (let j = 0; j < J; j++) pos(j / (J - 1) * span, X[j]);
    for (let j = 0; j < J; j++) { BD.copy(X[Math.max(0, j - 1)]).sub(X[Math.min(J - 1, j + 1)]); BV.copy(camera.position).sub(X[j]); const L = BV.length(); BD.cross(BV); const q = BD.length(); const f = 1 - j / (J - 1), W = q > 1e-4 ? Math.max(w, L * 0.0045) * (0.35 + 0.65 * f) / q : 0, o = (i * J + j) * 6, k = Math.pow(f, 1.3); for (const s of [0, 1]) { const S = s ? W : -W; p[o + s * 3] = X[j].x + BD.x * S; p[o + s * 3 + 1] = X[j].y + BD.y * S; p[o + s * 3 + 2] = X[j].z + BD.z * S; c[o + s * 3] = r * k; c[o + s * 3 + 1] = g * k; c[o + s * 3 + 2] = b * k; } }
  },
  send() { for (const k of ['position', 'tint']) this.tails.geometry.attributes[k].needsUpdate = true; this.lids.instanceMatrix.needsUpdate = true; this.glows.send(); },
  step(dt) {
    if (!this.on) return; this.t += dt; const t = this.t, { N, W } = this; this.T.value = t; this.sparks.material.uniforms.uPx.value = renderer.domElement.height / 360; this.glows.material.uniforms.uT.value = t; if (this.star) return this.twinkle(t);
    const b = t - this.BOOM; if (b > 6) return this.stop();
    for (let i = 0; i < N; i++) { const f = this.fly[i], live = b - f.d > 0, k = live ? 1 - nightClamp(b, 3.6, 5.2) : 0; this.spot(i, b, BP); BM.makeRotationAxis(f.ax, f.sp * b + f.w); const far = Math.max(1, camera.position.distanceTo(BP) / 50) ** 0.62, z = live ? f.s * far * (1 - 0.6 * nightClamp(b, 4.4, 5.6)) : 0; BM.scale(BV.set(z, z, z)).setPosition(BP); this.lids.setMatrixAt(i, BM); this.glows.put(i, BP.x, BP.y, BP.z, 3.1 * f.s * far * (live ? 1 : 0), 0.95 * k, 0.55 * k, 0.14 * k, i % 4 ? 0 : 1); this.tail(i, (s, o) => this.spot(i, b - s, o), Math.min(0.6, 0.2 + b * 0.2), 0.5 * f.s, k, 0.62 * k, 0.17 * k); }
    for (let i = 0; i < W; i++) { const e = (b - 0.35 - i * 0.07) / 2.1, k = e > 0 ? 1 - nightClamp(e, 1, 1.5) : 0, gr = i % 2, c = gr ? [0.25, 1, 0.5] : [0.72, 0.32, 1]; this.wisp(i, b, BP); this.glows.put(N + i, BP.x, BP.y, BP.z, k ? 2.6 + 9 * nightClamp(e, 0.96, 1.2) : 0, c[0] * k, c[1] * k, c[2] * k); this.tail(N + i, (s, o) => this.wisp(i, b - s, o), 0.55, 0.55, c[0] * k, c[1] * k, c[2] * k); }
    // the heart of it: a glow that swells in the can, then everything white and gold
    const A = this.at, pre = nightClamp(t, 0, this.BOOM) * (b < 0 ? 1 : 0), hot = b >= 0 ? Math.exp(-b * 3.4) : 0, after = b >= 0 ? Math.exp(-b * 1.1) : 0, Q = N + W; this.glows.put(Q, A.x, A.y + 1, A.z, 3 + 8 * pre + 95 * hot + 14 * after, pre + 1.5 * hot + 0.5 * after, 0.72 * pre + 1.2 * hot + 0.3 * after, 0.3 * pre + 0.72 * hot + 0.1 * after); this.glows.put(Q + 1, A.x, A.y + 1, A.z, 2 + 14 * pre + 130 * hot, 0.8 * (pre + 1.4 * hot), 0.7 * (pre + 1.3 * hot), 0.4 * (pre + 1.2 * hot), 1); this.glows.put(Q + 2, 0, 0, 0, 0, 0, 0, 0); this.send();
    if (Night.isOn) { Night.kBlast = b < 0 ? 0 : Math.exp(-b * 2.6); Night.blast.set(A.x, A.y + 5 + 8 * after, A.z); const m = nightClamp(b, 0.5, 1.4); Night.blastC.set(0xffc860).lerp(BC.setHSL(0.36 + 0.4 * (0.5 + 0.5 * Math.sin(b * 2.4)), 0.85, 0.6), m); Night.glow.color.copy(Night.blastC); Night.glow.position.copy(Night.blast); Night.glow.intensity = b < 0 ? 26 * pre * (0.8 + 0.2 * Math.sin(t * 60)) : 190 * hot + 62 * Math.exp(-b * 0.8) * (1 - nightClamp(b, 3, 5)); Night.winMat.uniforms.uW.value.set(A.x, A.z, b * 46 - 6, b < 0 ? 0 : 1 - nightClamp(b, 3.4, 5.4)); }
  },
  twinkle(t) { // one lid a long way off, falling
    if (t > 2.6) return this.stop(); const A = this.star, F = 1.35, { N, W } = this, fall = (s, o) => { const q = clamp((t - s) / F, 0, 1); return o.set(A.x - 26 * (1 - q), A.y + 30 * (1 - q * q), A.z); }, k = nightClamp(t, 0, 0.15) * (1 - nightClamp(t, F, F + 0.25)), L = camera.position.distanceTo(A) / 200;
    BM.makeScale(0, 0, 0); for (let i = 1; i < N; i++) this.lids.setMatrixAt(i, BM); for (let i = 0; i < N + W + 3; i++) this.glows.put(i, 0, 0, 0, 0, 0, 0, 0); for (let i = 1; i < N + W; i++) this.tail(i, (s, o) => o.set(0, 0, 0), 0, 0, 0, 0, 0);
    fall(0, BP); const z = 2 * L * (1 - nightClamp(t, F, F + 0.3)); BM.makeRotationAxis(BV.set(0.4, 1, 0.2).normalize(), t * 11).scale(new V3(z, z, z)).setPosition(BP); this.lids.setMatrixAt(0, BM); this.tail(0, fall, 0.5, 1.5 * L, k, 0.85 * k, 0.45 * k);
    const s = Math.max(0, 1 - Math.abs(t - F - 0.12) / 0.55), s2 = Math.max(0, 1 - Math.abs(t - F - 0.85) / 0.22) * 0.6; this.glows.put(0, BP.x, BP.y, BP.z, 7 * L * k, 0.9 * k, 0.7 * k, 0.3 * k); this.glows.put(1, BP.x, BP.y, BP.z, 46 * L * (s * s + s2), 1.2 * s + s2, 1.1 * s + s2, 0.8 * s + s2, 1); this.send();
  }
};
const BX = Array.from({ length: Burst.J }, () => new V3()), BD = new V3(), BV = new V3(), BP = new V3(), BM = new THREE.Matrix4(), BC = new THREE.Color();

/* ---------- through his eyes ----------
   The picture is drawn as always and then copied off the screen, so no material has to be made a second time and it looks the same dot for dot. */
const Woozy = {
  k: 0, lids: 0, blur: 0, double: 0, on: false, t: 0, tex: null, wink: -1, winkT: 0.3, next: 2, auto: true,
  scene: null, cam: null, mat: null,
  build() {
    if (this.scene) return; this.scene = new THREE.Scene(); this.cam = new THREE.Camera();
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: null }, uT: { value: 0 }, k: { value: 0 }, lid: { value: 0 }, blur: { value: 0 }, dbl: { value: 0 }, beat: { value: 0 }, a: { value: 1.78 } },
      vertexShader: 'varying vec2 u; void main() { u = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float uT, k, lid, blur, dbl, beat, a;
        float hash(float x) { return fract(sin(x * 127.1) * 43758.5); }
        vec3 soft(vec2 p, float r) { vec3 c = texture2D(map, p).rgb * 2.0; if (r < 0.0006) return c * 0.5; vec2 s = vec2(r / a, r); c += texture2D(map, p + s * vec2(0.92, 0.38)).rgb + texture2D(map, p + s * vec2(0.38, -0.92)).rgb + texture2D(map, p + s * vec2(-0.92, -0.38)).rgb + texture2D(map, p + s * vec2(-0.38, 0.92)).rgb; s *= 0.52; c += texture2D(map, p + s * vec2(0.3, 0.95)).rgb + texture2D(map, p + s * vec2(0.95, -0.3)).rgb + texture2D(map, p + s * vec2(-0.3, -0.95)).rgb + texture2D(map, p + s * vec2(-0.95, 0.3)).rgb; return c * 0.1; }
        void main() {
          vec2 q = (u - 0.5) * vec2(a, 1.0); float r2 = dot(q, q), ro = k * 0.055 * sin(uT * 0.83), c = cos(ro), s = sin(ro); q = mat2(c, s, -s, c) * q;
          q *= 1.0 - k * (0.05 + 0.035 * sin(uT * 1.1) + 0.02 * beat) - k * 0.16 * r2 * sin(uT * 0.7 + 1.0);
          q += k * 0.014 * vec2(sin(q.y * 7.0 + uT * 1.7) + 0.5 * sin(q.y * 15.0 - uT * 2.3), sin(q.x * 6.0 - uT * 1.3)) + k * 0.016 * vec2(sin(uT * 0.9), cos(uT * 0.7));
          vec2 p = q / vec2(a, 1.0) + 0.5, d = dbl * vec2(0.034 + 0.016 * sin(uT * 1.27), 0.013 * sin(uT * 0.9 + 0.6)); float R = blur * 0.017 * (0.8 + 0.2 * sin(uT * 2.1)) + k * r2 * 0.012;
          vec3 A = soft(p - d, R), B = dbl > 0.001 ? soft(p + d, R) : A, o = mix(A, B, 0.34); o = mix(o, max(A, B), 0.16);      // one of the two stays the real one

          vec2 e = q / (length(q) + 0.001) / vec2(a, 1.0) * k * (0.006 + 0.04 * r2); vec3 w = (texture2D(map, p - e).rgb + texture2D(map, p - e * 2.2).rgb + texture2D(map, p - e * 3.6).rgb) / 3.0;
          o = mix(o, vec3(max(o.r, w.r * 1.08), o.g * 0.93, max(o.b, w.b * 0.9)), 0.6 * k); float l = dot(o, vec3(0.3, 0.55, 0.15)); o = mix(o, vec3(l) * vec3(1.3, 0.86, 1.1) + vec3(0.05, 0.0, 0.03), 0.34 * k); o = mix(o, o * o * (3.0 - 2.0 * o), 0.35 * k) * (1.0 + 0.45 * k); o += k * vec3(0.17, 0.02, 0.10) * smoothstep(0.05, 0.8, r2) * (0.6 + 0.9 * beat);
          o *= mix(1.0, 1.0 - 0.9 * smoothstep(0.50 - 0.07 * beat, 1.10, sqrt(r2) + 0.02 * sin(atan(q.y, q.x) * 3.0 + uT)), k * 0.96); o *= 1.0 + 0.10 * beat * k;
          // eyelids: dark, soft, curved like a ball, a fringe of fur along the edge
          if (lid > 0.001) { vec2 z = vec2((u.x - 0.5) * 2.0, (u.y - 0.5) * 2.0); float x = z.x + 0.05 * sin(uT * 0.4), g = (u.x + 0.5) * 74.0, f = fract(g), id = floor(g), tuft = (1.0 - abs(f - 0.5 + 0.35 * (hash(id) - 0.5)) * 2.0) * (0.35 + 0.65 * hash(id + 3.0)), g2 = (u.x + 0.5) * 131.0, tuft2 = (1.0 - abs(fract(g2) - 0.5) * 2.0) * hash(floor(g2) + 9.0);
            float up = mix(1.42, -0.20, lid) - 0.34 * x * x * (1.0 - 0.55 * lid), lo = mix(-1.36, -0.16, lid) + 0.26 * x * x * (1.0 - 0.6 * lid), fr = 0.055 * tuft + 0.03 * tuft2;
            float hu = z.y - up + fr, hl = lo + fr * 0.7 - z.y, m = max(hu, hl), v = smoothstep(-0.035, 0.03, m), sh = smoothstep(-0.34, 0.02, max(z.y - up, lo - z.y)); o *= 1.0 - 0.55 * sh * sh * min(1.0, lid * 3.0);
            vec3 skin = mix(vec3(0.085, 0.06, 0.085), vec3(0.016, 0.01, 0.02), smoothstep(0.0, 0.30, m)) * (1.0 + 0.5 * (tuft - 0.5) * smoothstep(0.12, 0.0, m)) * (1.0 - smoothstep(0.9, 1.0, lid) ); o = mix(o, skin, v); o *= 1.0 - smoothstep(0.94, 1.0, lid); }
          gl_FragColor = vec4(o, 1.0);
        }` });
    const m = nightMesh(nightGeo({ position: [3, [-1, -1, 0, 3, -1, 0, -1, 3, 0]] }), this.mat); this.scene.add(m);
  },
  warm() { this.build(); renderer.compile(this.scene, this.cam); },
  blink(long = 0.3) { if (this.wink < 0) { this.wink = 0; this.winkT = long; } },
  free() { if (this.tex) { this.tex.dispose(); this.tex = null; if (this.mat) this.mat.uniforms.map.value = null; } },
  step(dt) {
    if (!this.on) { this.free(); return; } this.build(); this.t += dt; const t = this.t, u = this.mat.uniforms, p = t % 1.15, lub = Math.exp(-p * 9) + 0.7 * Math.exp(-Math.abs(p - 0.3) * 13) * (p > 0.3 ? 1 : 0.2);
    if (this.auto && this.k > 0.05) { this.next -= dt; if (this.next <= 0) { this.blink(0.24 + 0.3 * this.k); this.next = 1.5 + 1.7 * (0.5 + 0.5 * Math.sin(t * 12.3)); } } let w = 0; if (this.wink >= 0) { this.wink += dt; const q = this.wink / this.winkT; w = q >= 1 ? 0 : Math.sin(Math.PI * Math.min(1, q)) ** 0.7; if (q >= 1) this.wink = -1; }
    u.uT.value = t; u.k.value = this.k; u.blur.value = this.blur; u.dbl.value = this.double; u.beat.value = lub; const sag = this.k * 0.02 * Math.sin(t * 1.6) * (this.lids > 0.02 && this.lids < 0.95 ? 1 : 0); u.lid.value = clamp(Math.max(this.lids + sag, w * 0.97), 0, 1);
  },
  draw() {
    renderer.render(scene, camera); if (!this.on) return; this.build(); const w = renderer.domElement.width, h = renderer.domElement.height;
    if (!this.tex || this.tex.image.width !== w || this.tex.image.height !== h) { this.free(); this.tex = new THREE.FramebufferTexture(w, h); this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.generateMipmaps = false; this.mat.uniforms.map.value = this.tex; }
    renderer.copyFramebufferToTexture(this.tex); this.mat.uniforms.a.value = w / h; const clear = renderer.autoClear; renderer.autoClear = false; renderer.render(this.scene, this.cam); renderer.autoClear = clear;
  }
};
