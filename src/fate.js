/* =====================================================================
   HOW IT ENDS: Reggie's death scenes, the trash can lid that shuts over the picture, and where he comes round again.
   ===================================================================== */

/* ---------- the wipe ----------
   We are down in a trash can looking up: its mouth closes in on him, the lid slams over it, and when it is thrown off again he is somewhere else.
   One picture-sized triangle, and nothing at all when it is not in use. */
const Wipe = {
  on: false, shut: false, pale: false, t: 0, phase: '', then: null, at: [0, 0],
  scene: new THREE.Scene(), cam: new THREE.Camera(),
  mat: new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { c: { value: new THREE.Vector2() }, a: { value: 1 }, r: { value: 3 }, x: { value: 3 } },
    vertexShader: 'varying vec2 p; uniform float a; void main() { p = position.xy * vec2(a, 1.0); gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 p; uniform vec2 c; uniform float r, x;
      void main() {
        float d = length(p - c); vec2 q = p - c - vec2(x, x * -0.22); float l = length(q);
        vec3 col = vec3(0.045, 0.035, 0.075) + 0.03 * smoothstep(0.5, 1.0, sin(atan(p.y - c.y, p.x - c.x) * 40.0)) / (1.0 + d); float k = step(r, d);
        float rim = smoothstep(0.0, 0.012, d - r) * smoothstep(0.075, 0.063, d - r); col = mix(col, mix(vec3(0.30, 0.33, 0.38), vec3(0.80, 0.84, 0.90), 0.5 + 0.5 * sin((d - r) * 60.0 + (p.y - c.y) * 2.0)), rim);
        if (l < 0.74) { // the underside of the lid: pressed steel, two rings, some rust
          float shade = 0.34 + 0.16 * (q.y - q.x) + 0.10 * sin(l * 9.0), ring = smoothstep(0.02, 0.0, abs(l - 0.52)) + smoothstep(0.02, 0.0, abs(l - 0.27)) + smoothstep(0.05, 0.0, abs(l - 0.71)), dark = smoothstep(0.02, 0.0, abs(l - 0.545)) + smoothstep(0.02, 0.0, abs(l - 0.295));
          float rust = smoothstep(0.62, 0.95, sin(q.x * 13.0 + 1.0) * sin(q.y * 11.0 + q.x * 5.0) + 0.25 * sin(q.x * 41.0) * sin(q.y * 37.0));
          col = mix(vec3(0.62, 0.67, 0.75) * (shade + 0.32 * ring - 0.14 * dark), vec3(0.36, 0.19, 0.10), rust * 0.55); k = 1.0;
        }
        gl_FragColor = vec4(col, k);
      }` }),
  go(then) { if (this.on) return; this.on = true; this.shut = false; this.pale = World.level === 11 && !(Game.state === 'dead' && Game.lives <= 0); this.t = 0; this.then = then;
    if (this.pale) { this.phase = 'white'; const f = $('fade'); f.style.background = '#fff'; f.style.transition = 'opacity .5s'; f.style.opacity = 1; Sound.noise(0.9, 900, 0.2); return; }      // nobody leaves the sky castle by way of a trash can: it all goes white
    this.phase = 'close'; Sound.noise(0.3, 700, 0.25); },
  open() { if (!this.on) return; this.phase = 'open'; this.t = 0; this.shut = false; Sound.noise(0.25, 1200, 0.3); Sound.tone(420, 760, 0.16, 'triangle', 0.14); },
  aim() { // the mouth of the can stays round Reggie
    const v = new V3(Player.pos.x, Player.pos.y + 0.8, Player.pos.z).project(camera), a = innerWidth / innerHeight, ok = v.z < 1 && Number.isFinite(v.x + v.y); this.at = ok ? [clamp(v.x, -0.7, 0.7) * a, clamp(v.y, -0.5, 0.5)] : [0, 0];
  },
  step(dt) {
    if (!this.on) return; this.t += dt; const t = this.t, u = this.mat.uniforms, wide = 1.3 * Math.hypot(innerWidth / innerHeight, 1) + 1;
    if (this.phase === 'white') { if (t > 0.6) this.shut = true; if (t > 0.72) { const f = this.then; this.then = null; f(); this.on = this.shut = this.pale = false; } return; }
    if (this.phase === 'close') {
      this.aim(); u.r.value = lerp(wide, 0.62, 1 - (1 - clamp(t / 0.45, 0, 1)) ** 2); u.x.value = lerp(wide + 1, 0, clamp((t - 0.38) / 0.2, 0, 1) ** 2);
      if (t > 0.58) { this.phase = 'shut'; this.shut = true; this.t = 0; Sound.crash(); Sound.tone(1900, 1500, 0.5, 'triangle', 0.12); }
    } else if (this.phase === 'shut') {
      u.x.value = Math.sin(t * 90) * 0.02 * Math.max(0, 1 - t * 6);                   // it rattles as it lands
      if (t > 0.34 && this.then) { const f = this.then; this.then = null; if (f() !== 'stay') this.phase = 'wait'; this.t = 0; }
    } else if (this.phase === 'wait') { if (t > 0.12) this.open(); }
    else { this.aim(); u.x.value = -lerp(0, wide + 1, clamp(t / 0.24, 0, 1) ** 2); u.r.value = lerp(0.62, wide, clamp((t - 0.12) / 0.45, 0, 1) ** 2); if (t > 0.57) this.on = false; }
    u.a.value = innerWidth / innerHeight; u.c.value.lerp(new THREE.Vector2(...this.at), this.phase === 'close' && t <= dt ? 1 : Math.min(1, 9 * dt));
  },
  draw() { if (!this.on || this.pale) return; renderer.autoClear = false; renderer.render(this.scene, this.cam); renderer.autoClear = true; }
};
{ const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(g, Wipe.mat); m.frustumCulled = false; Wipe.scene.add(m); }

/* ---------- far away ----------
   Fifty metres off, a rat is eight dots tall. There it is drawn as one plain piece in its own colours, and not as a body, a head, four legs and a tail. */
function farCopy(e) {
  const W = World, m = e.model, list = [], ids = []; let ok = true; const look = o => { if (!o.visible && o !== m) return; if (o.isSprite || o.isInstancedMesh || o.isLine || o.isPoints) ok = false; if (o.isMesh) { if (Array.isArray(o.material) || o.material.transparent) ok = false; list.push(o); ids.push(o.material.id); } o.children.forEach(look); }; look(m);
  if (!ok || list.length < 3 || list.length > 40) return null; const key = e.constructor.name + ids; W.farGeo = W.farGeo || new Map();
  if (!W.farGeo.has(key)) { m.updateWorldMatrix(true, true); const inv = m.matrixWorld.clone().invert();
    W.farGeo.set(key, THREE.mergeGeometries(list.map(o => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g.attributes.position.count, t = o.material, c = (t.map && t.map.image && t.map.image.getContext ? tintOf(t.map).clone() : new THREE.Color(1, 1, 1)).multiply(t.color || new THREE.Color(1, 1, 1)), own = t.vertexColors && g.attributes.color, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([c.r * (own ? own.getX(i) : 1), c.g * (own ? own.getY(i) : 1), c.b * (own ? own.getZ(i) : 1)], i * 3); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }))); }
  const f = new THREE.Mesh(W.farGeo.get(key), vmat(TX.plain)); f.visible = false; m.add(f); return f;
}
function farEnemies() {
  for (const e of World.enemies) {
    if (!e.model || !e.pos || e.far === null) continue; const d = e.pos.distanceTo(camera.position), lim = 32 * Math.max(1.2, e.h || 1.5), away = e.isFar ? d > lim * 0.9 : d > lim; if (away === !!e.isFar) continue;
    if (away && !e.far) { e.far = farCopy(e); if (!e.far) { e.far = null; continue; } } e.isFar = away; e.model.traverse(o => { if (o !== e.far) o.layers.set(away ? 5 : 0); }); e.far.visible = away;      // layer 5 is one the camera does not look at
  }
}

/* ---------- what it does to him ---------- */
const DEATHS = { ko: 2.1, flat: 2.1, drown: 2.9, freeze: 2.7, lava: 2.2, sink: 2.1, void: 1.5 };      // seconds before the lid comes down
const crossEyes = new THREE.Group(), coal = new THREE.MeshLambertMaterial({ color: 0x1b1613, emissive: 0x100300 }), deadStars = new THREE.Group();
{ const map = canvasTex(64, 64, g => { discOn(g, '#141018', 32, 32, 32); discOn(g, '#ffffff', 32, 32, 28); lineOn(g, '#141018', 10, [[18, 18], [46, 46]]); lineOn(g, '#141018', 10, [[46, 18], [18, 46]]); }, false), m = new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.115, 14), m); e.position.set(s * 0.14, 0.05, 0.415); e.rotation.y = s * 0.3; crossEyes.add(e); }
  const tongue = new THREE.Mesh(egg(0.055, 0.12, 0.03, 7, 5), mat(TX.plain, 0xf07088)); tongue.position.set(0.06, -0.24, 0.43); tongue.rotation.set(-0.25, 0, 0.2); crossEyes.add(tongue); crossEyes.visible = false; reggie.head.add(crossEyes);
  for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe040 : 0xffffff })); q.position.set(Math.cos(i * 1.571) * 0.62, 0, Math.sin(i * 1.571) * 0.62); deadStars.add(q); } deadStars.visible = false; scene.add(deadStars); }
const iceCube = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.15, 1.3), new THREE.MeshPhongMaterial({ color: 0x9fe4ff, specular: 0xffffff, shininess: 60, emissive: 0x1c5a80, transparent: true, opacity: 0.5, depthWrite: false })); iceCube.position.y = 0.95; iceCube.visible = false; reggie.root.add(iceCube);

// called for every picture: puts the crosses, the soot and the ice on him, and takes them off again
function dressDead() {
  const P = Player, D = P.state === 'dead' ? P.fate : null, out = !!D || (P.state === 'limp' && P.stateT < LIMP.wake) || P.state === 'ragdoll' || (P.state === 'getup' && Game.state === 'play' && P.tossed && P.stateT < 0.8);
  crossEyes.visible = out; reggie.head.rotation.z = out && P.state !== 'ragdoll' ? 0.3 : 0; iceCube.visible = !!D && D.kind === 'freeze'; const burnt = !!D && D.kind === 'lava' && P.stateT > 0.12;
  if (burnt !== !!dressDead.was) { if (burnt) { dressDead.was = []; reggie.root.traverse(o => { let q = o; while (q && q !== crossEyes) q = q.parent; if (o.isMesh && !q && o !== iceCube && !o.material.transparent) { dressDead.was.push([o, o.material]); o.material = coal; } }); } else { for (const [o, m] of dressDead.was) o.material = m; dressDead.was = null; } }
  const s = D ? D.squash : P.flat; reggie.root.scale.set(1.02 * (s ? 1 + s * 0.45 : 1), 1.02 * (s ? 1 - s * 0.72 : 1), 1.02 * (s ? 1 + s * 0.45 : 1)); if (D && D.kind === 'void') reggie.root.scale.multiplyScalar(Math.max(0.05, 1 - P.stateT * 0.5));
  deadStars.visible = !!D && D.down && (D.kind === 'ko' || D.kind === 'flat'); if (deadStars.visible) { reggie.head.getWorldPosition(deadStars.position); deadStars.position.y += 0.45 + Math.sin(Game.time * 5) * 0.06; deadStars.rotation.y = Game.time * 4.5; }
}
function beginDeath(fell) {
  const P = Player, w = waterAt(P.pos.x, P.pos.z), wet = w && P.pos.y < w.y - 0.3, by = P.hitBy; P.hitBy = '';
  const kind = Dev.fate || (fell === 'drown' || (!fell && wet) ? World.level === 3 ? 'freeze' : 'drown' : fell === 'lava' ? 'lava' : fell === 'void' ? 'void' : fell ? 'sink' : by ? 'flat' : 'ko');
  P.fate = { kind, down: false, squash: 0, hop: 0, y: P.pos.y, top: w ? w.y - 1.3 : 0, sea: w && wet ? w.y : null, cam: camera.position.clone() }; P.pole = P.ledge = null; P.pitch = 0; P.whipT = 0; P.jumpType = ''; P.invuln = 0; P.crouching = false; P.set('dead');
  if (kind === 'sink' && World.level === 9 && !Dev.fate) P.pos.y = P.fate.y = PF.slime + 0.2;
  if (kind === 'flat') { P.vel.set(0, 0, 0); Cam.shake = 0.3; } if (kind === 'ko') P.vel.y = Math.max(P.vel.y, 7);
  if (kind === 'drown' || kind === 'freeze' || kind === 'sink') P.vel.multiplyScalar(0.25); if (kind === 'freeze') { Sound.plink(); Sound.tone(1400, 2200, 0.3, 'triangle', 0.15); } if (kind === 'sink') Sound.gargle();
  return DEATHS[kind];
}
function stepDeath(dt) {
  const P = Player, D = P.fate, T = P.stateT += dt, K = D.kind; P.yaw = turnToward(P.yaw, Cam.yaw + Math.PI, 7 * dt);       // whatever happens, he shows us his face
  const floor = () => groundAt(P.pos.x, P.pos.y + 0.5, P.pos.z).h;
  if (K === 'ko' || K === 'flat') {
    if (!D.down || P.pos.y > floor() + 0.05) { P.vel.y -= 30 * dt; P.pos.addScaledVector(P.vel, dt); pushOut(P.pos, CFG.radius, CFG.height); const f = floor();
      if (P.vel.y < 0 && P.pos.y <= f) { P.pos.y = f; if (K === 'flat') { D.down = true; D.squash = 1; P.vel.set(0, 0, 0); } else { D.hop++; P.vel.set(P.vel.x * 0.4, D.hop < 2 ? 4.5 : 0, P.vel.z * 0.4); if (D.hop > 1 && !D.down) { D.down = true; P.vel.set(0, 0, 0); } } Sound.stomp(); puff(P.pos.x, f + 0.2, P.pos.z, 0xd8c8a8, 9, 4); } }
    if (K === 'flat' && D.down) D.squash = 0.93 + Math.exp(-T * 3) * Math.sin(T * 24) * 0.22;      // he wobbles like a dropped pancake
    if (D.down && Math.random() < dt * 2) Sound.chirp();
  } else if (K === 'drown' || K === 'freeze') {
    P.vel.multiplyScalar(Math.exp(-2 * dt)); P.pos.addScaledVector(P.vel, dt); pushOut(P.pos, CFG.radius, CFG.height); const top = K === 'freeze' ? D.top - 0.9 : D.top; P.pos.y = Math.min(P.pos.y + (K === 'freeze' ? 1.9 : 0.75) * dt, Math.max(top, D.y)) + Math.sin(T * 3) * 0.004;
    if (Math.random() < dt * (T < 0.8 ? 9 : 1.5)) bubbles(1); if (T < 0.8 && Math.random() < dt * 5) Sound.glub();
  } else if (K === 'lava') {
    const L = World.lava === undefined || Dev.fate ? D.y : World.lava;
    if (!D.down) { P.vel.y -= 34 * dt; P.pos.addScaledVector(P.vel, dt); if (P.vel.y < 0 && P.pos.y < L + 0.1) { D.down = true; P.vel.set(0, 0, 0); Sound.hiss(); Sound.splash(); puff(P.pos.x, L + 0.4, P.pos.z, 0xff8a20, 16, 6); } } else P.pos.y -= 0.75 * dt;
    if (Math.random() < dt * 26) puff(P.pos.x + rand(-0.3, 0.3), P.pos.y + 1.2, P.pos.z, Math.random() < 0.3 ? 0xff7a20 : 0x2a2628, 1, 1.6);
  } else if (K === 'sink') {
    P.pos.addScaledVector(P.vel, dt); P.pos.y = D.y - 1.15 * T; if (Math.random() < dt * 16) puff(P.pos.x + rand(-0.6, 0.6), D.y + 0.4, P.pos.z + rand(-0.6, 0.6), World.level === 9 ? 0x9cff20 : World.level === 1 ? 0x8aa04a : 0xbfeaff, 1, 2.5); if (Math.random() < dt * 4) Sound.glub();
  } else { P.vel.y = Math.max(-26, P.vel.y - 20 * dt); P.pos.addScaledVector(P.vel, dt); }
}
// his body while he is dead or out cold. Turned round the hips like every other pose
function deadPose(P, t) {
  const D = P.fate, T = P.stateT, w = Math.sin(t * 2.3), q = { bx: 0, by: 0, bz: 0, hipY: 0.72, legA: 0, legB: 0, armA: 0, armB: 0, armOut: 0.25 }, set = o => Object.assign(q, o);
  if (P.state === 'limp') { const k = smooth((T - LIMP.wake) / 0.5); return set({ bx: lerp(-0.45 + w * 0.1, 0.3, k), by: k > 0 && k < 1 ? Math.sin(T * 40) * 0.25 : 0, bz: w * 0.22 * (1 - k), hipY: lerp(0.45, 0.72, k), armA: lerp(-0.5 + w * 0.2, -0.8, k), armB: lerp(-0.25 - w * 0.25, -0.8, k), armOut: lerp(0.75, 1.1, k), legA: -0.35 + w * 0.15, legB: -0.1 - w * 0.15 }); }
  const K = D.kind, kick = T > 1.1 && T < 1.5 ? Math.sin((T - 1.1) * 40) * 0.35 : 0;
  if (K === 'ko') return D.down ? set({ bx: -1.5, hipY: 0.32, armOut: 1.45, armA: -0.2, armB: 0.1, legA: -0.25 + kick, legB: 0.05, bz: 0.06 }) : set({ bx: -T * 9, armOut: 1.7, armA: Math.sin(T * 17) * 2, armB: -Math.sin(T * 17) * 2, legA: Math.sin(T * 15), legB: -Math.sin(T * 15) });
  if (K === 'flat') return set({ bx: -1.5, hipY: 0.32, armOut: 1.55, legA: -0.1, legB: 0.1 });
  if (K === 'drown') { const k = smooth(T / 0.9); return set({ bx: -1.3 * k + w * 0.08, bz: w * 0.15, hipY: lerp(0.72, 0.45, k), armOut: lerp(1.6, 1.2, k), armA: lerp(-2.6, 0.3, k) + Math.sin(T * 14) * (1 - k), armB: lerp(-2.6, 0.5, k) - Math.sin(T * 14) * (1 - k), legA: -0.3 * k, legB: 0.1 }); }
  if (K === 'freeze') return set({ bz: Math.sin(t * 1.7) * 0.05, armA: -1.3, armB: -1.5, armOut: -0.15, legA: 0.05, legB: -0.05, by: 0 });
  if (K === 'lava') return D.down ? set({ armB: -3.05, armA: 0.3, armOut: 0.2 }) : set({ by: T * 11, armOut: 1.5, legA: -0.5, legB: 0.5 });
  if (K === 'sink') return set({ armA: -2.9 + Math.sin(t * 15) * 0.5, armB: -2.9 - Math.sin(t * 15) * 0.5, armOut: 0.5, by: Math.sin(t * 5) * 0.3 });
  return set({ bx: -T * 7, bz: Math.sin(T * 9), armOut: 1.7, armA: Math.sin(T * 13) * 2, armB: -Math.sin(T * 11) * 2, legA: Math.sin(T * 12), legB: -Math.sin(T * 12) });
}
// the lens moves in on him, except when he drops into the dark: then it stays up here and watches him go
function deathCamera(dt) {
  const P = Player, D = P.fate, a = Cam.yaw; if (D.kind === 'void') { camera.position.copy(D.cam); Cam.look.lerp(P.pos, Math.min(1, 8 * dt)); camera.lookAt(Cam.look); return; }
  const lying = D.kind === 'ko' || D.kind === 'flat' || D.kind === 'drown', up = lying ? 0.85 : 0.3, y = D.kind === 'sink' ? Math.max(P.pos.y + 1, D.y + 0.4) : P.pos.y + (lying ? 0.6 : 1.1), k = 1 - Math.exp(-3.2 * dt); Cam.look.lerp(new V3(P.pos.x, y, P.pos.z), 1 - Math.exp(-9 * dt));
  const off = new V3(-Math.sin(a) * Math.cos(up), Math.sin(up), -Math.cos(a) * Math.cos(up)), free = Math.max(2.2, rayBlocked(Cam.look, Cam.look.clone().addScaledVector(off, 5.2), true) * 5.2 - 0.4);
  camera.position.lerp(Cam.look.clone().addScaledVector(off, free), k); if (World.terrain) camera.position.y = Math.max(camera.position.y, (World.day ? terrainAt : World.terrain)(camera.position.x, camera.position.z) + 0.6); if (World.lava !== undefined) camera.position.y = Math.max(camera.position.y, World.lava + 0.8);
  { const w = waterAt(camera.position.x, camera.position.z); if (D.sea !== null) camera.position.y = Math.min(camera.position.y, D.sea - 0.6); else if (w && Math.abs(camera.position.y - w.y) < 0.35) camera.position.y = w.y + 0.35; }
  if (Cam.shake > 0) { Cam.shake -= dt; camera.position.y += rand(-1, 1) * Cam.shake * 0.5; } camera.lookAt(Cam.look); Cam.cur = camera.position.distanceTo(Cam.look);
}

/* ---------- coming round ----------
   Drowned, wherever it was, he is spat out of the reservoir's outflow: limp, until the cold water brings him back.
   With a lid from the bay, and only from there, he bursts up out of the water and lands on the bank. */
const LIMP = { wake: 2.3, end: 2.9, from: [47.6, -5.4, -200] }, RES_BANK = [4, -162.2];
function spatOut() {
  const P = Player; P.reset(new V3(...LIMP.from), -Math.PI / 2); P.under = true; P.set('limp'); P.vel.set(-4.6, 0.5, 0); Cam.yaw = Math.PI / 2 + 0.25; Cam.pitch = 0.16; Cam.idle = 0; updateCamera(0.016, true); Sound.rumble(); bubbles(4);
}
function stepLimp(dt) {
  const P = Player, I = Input; if (P.stateT > 0.9 && P.stateT < LIMP.wake && (I.pressed.jump || I.pressed.attack)) P.stateT = LIMP.wake;
  const was = P.stateT - dt < LIMP.wake; P.vel.multiplyScalar(Math.exp(-1.15 * dt)); P.pos.addScaledVector(P.vel, dt); P.pos.y = Math.min(-2.6, P.pos.y + 0.12 * dt); P.swimV = 0; if (Math.random() < dt * 1.5) bubbles(1);
  if (was && P.stateT >= LIMP.wake) { Sound.gasp(); Sound.glub(); bubbles(8); HUD.toast(Input.pad ? 'Still alive! A to swim up' : 'Still alive! SPACE to swim up', 2.5); }
  if (P.stateT > LIMP.end) { P.set('swim'); P.under = true; P.air = 0; P.strokeT = 9; P.sink = 0; P.vel.set(0, 0, 0); }
}
function leapOut() {
  const P = Player, T = 1.12, to = new V3(RES_BANK[0], terrainAt(...RES_BANK), RES_BANK[1]), y = RES.y - 0.9, z = to.z - 9.5; P.reset(new V3(to.x, y, z), 0); P.set('eject'); P.vel.set(0, (to.y - y) / T + 16 * T, 9.5 / T);
  Cam.yaw = Math.PI; Cam.pitch = 0.3; Cam.idle = 0; updateCamera(0.016, true); Sound.triple(); splash(P.pos.x, RES.y, P.pos.z, 24); splash(P.pos.x, RES.y, P.pos.z, 12);
}
