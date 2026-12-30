
/* ============================ CO-OP ==================================
   Two of everything that belongs to a player. The game works on whichever set is current: useP(i) switches.
   Stars, caps and lives are shared. Loaded before game2.js, so nothing here may run at load time.
   ===================================================================== */
function makeRoxy() {
  const root = new THREE.Group(), body = pivot(0, 0.72, 0, root), torso = pivot(0, 0, 0, body);
  const fishnet = canvasTex(64, 64, g => { g.fillStyle = '#8c8c94'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#111116'; g.lineWidth = 2; for (let i = -64; i < 128; i += 11) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.moveTo(i, 64); g.lineTo(i + 64, 0); g.stroke(); } });
  const pink = cloth('#f0609c', '#d84c86'), black = cloth('#1d1b22', '#2b2833'), hair = cloth('#5a2e22', '#6e3b2a'), rose = cloth('#ff7ab4', '#e8629c');
  { // one smooth shirt: a turned profile that closes at the back, pushed gently forward at the chest
    const g = new THREE.LatheGeometry([[0.285, 0.02], [0.255, 0.16], [0.27, 0.27], [0.3, 0.38], [0.305, 0.46], [0.29, 0.55], [0.2, 0.63], [0.001, 0.66]].map(v => new THREE.Vector2(...v)), 40, Math.PI), q = g.attributes.position;
    for (let i = 0; i < q.count; i++) { const y = q.getY(i), z = q.getZ(i); if (z > 0) q.setZ(i, z * (1 + 0.3 * Math.exp(-(((y - 0.4) / 0.09) ** 2)))); }
    g.computeVertexNormals();
    const n = g.attributes.normal, P = 8;
    for (let j = 0; j < P; j++) { const k = 40 * P + j, x = n.getX(j) + n.getX(k), y = n.getY(j) + n.getY(k), z = n.getZ(j) + n.getZ(k), l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(k, x / l, y / l, z / l); }
    part(g, pink, 0, 0, 0, torso);
  }
  part(CYL(0.295, 0.295, 0.07, 12), black, 0, 0.03, 0, body);
  part(CYL(0.3, 0.47, 0.34, 14), black, 0, -0.14, 0, body);
  const head = pivot(0, 0.86, 0, torso);
  part(SPH(0.34, 14, 10), TX.fur, 0, 0, 0, head).scale.set(1.08, 0.95, 1);
  for (const s of [-1, 1]) {
    const ear = part(CONE(0.14, 0.3, 4), TX.fur, s * 0.31, 0.35, 0.02, head); ear.rotation.z = -s * 0.45;
    const inner = part(CONE(0.07, 0.18, 4), rose, s * 0.31, 0.34, 0.09, head); inner.rotation.z = -s * 0.45;
    const patch = part(BOX(0.24, 0.16, 0.1), TX.furDark, s * 0.16, 0.035, 0.29, head); patch.rotation.z = -s * 0.28; patch.rotation.y = s * 0.3;
    part(BOX(0.095, 0.1, 0.04), TX.white, s * 0.13, 0.055, 0.35, head);
    part(BOX(0.05, 0.065, 0.04), TX.cap, s * 0.122, 0.048, 0.37, head);
    part(BOX(0.12, 0.022, 0.035), TX.cap, s * 0.14, 0.118, 0.372, head).rotation.z = -s * 0.08;
    part(BOX(0.06, 0.02, 0.035), TX.cap, s * 0.215, 0.135, 0.36, head).rotation.z = s * 0.6;
    const tuft = part(CONE(0.08, 0.18, 4), TX.white, s * 0.34, -0.13, 0.12, head); tuft.rotation.z = s * -2.2;
  }
  const muzzle = part(CONE(0.16, 0.28, 8), TX.white, 0, -0.11, 0.36, head); muzzle.rotation.x = Math.PI / 2;
  part(SPH(0.06, 6, 4), TX.cap, 0, -0.1, 0.51, head);
  part(BOX(0.09, 0.028, 0.03), rose, 0, -0.205, 0.36, head);
  // hair: a fitted cap with a side-parted hairline, then tapering waved locks
  const hairMat = mat(hair).clone(); hairMat.side = THREE.DoubleSide;
  const strands = (pos, idx) => { const g = new THREE.BufferGeometry(), uv = []; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); for (let i = 0; i < pos.length; i += 3) uv.push(Math.atan2(pos[i], pos[i + 2]) * 0.8, pos[i + 1] * 1.5); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); head.add(new THREE.Mesh(g, hairMat)); };
  { const U = 40, V = 10, pos = [], idx = [], sm = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));
    for (let i = 0; i <= U; i++) { const th = -Math.PI + i / U * Math.PI * 2, f = sm(0.55, 1.35, Math.abs(th)), front = 0.93 + 0.14 * sm(-0.9, 0.9, th) - 0.14 * Math.exp(-(((th + 0.3) / 0.22) ** 2)), end = front + (2.2 - front) * f;
      for (let j = 0; j <= V; j++) { const ph = 0.001 + end * j / V, puff = 1 + 0.015 * Math.sin(j / V * Math.PI); pos.push(Math.sin(ph) * Math.sin(th) * 0.378 * puff, Math.cos(ph) * 0.34 * puff + 0.012, Math.sin(ph) * Math.cos(th) * 0.36 * puff - 0.006); } }
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    strands(pos, idx); }
  const lock = (pts, w, t) => {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0] * 0.93, p[1] < 0 ? p[1] * 0.76 : p[1] * 0.95, p[2] * 0.94))), N = 14, R = 7, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const k = i / N, p = c.getPoint(k), d = c.getTangent(k), out = new V3(p.x, 0, p.z + 0.02).normalize(), side = new V3().crossVectors(d, out).normalize(), nor = new V3().crossVectors(side, d).normalize(), sc = (Math.sin(Math.PI * (0.16 + 0.84 * k)) ** 0.6 || 0) + 0.02;
      for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2, q = p.clone().addScaledVector(side, Math.cos(a) * w * sc * 0.78).addScaledVector(nor, Math.sin(a) * t * sc * 0.78); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    strands(pos, idx);
  };
  for (const [x, len, z] of [[-0.27, 0.74, -0.2], [-0.15, 0.84, -0.3], [0, 0.88, -0.34], [0.15, 0.83, -0.3], [0.27, 0.73, -0.2]])
    lock([[x * 0.7, 0.16, z * 0.85], [x * 1.12, -0.1, z - 0.07], [x * 1.05, -0.34, z - 0.04], [x * 1.22, -len + 0.14, z - 0.07], [x * 1.05, -len + 0.06, z - 0.01]], 0.13, 0.055);
  for (const s of [-1, 1]) {
    lock([[s * 0.29, 0.21, 0.13], [s * 0.405, 0.02, 0.09], [s * 0.385, -0.2, 0.09], [s * 0.45, -0.4, 0.05], [s * 0.36, -0.54, 0.1]], 0.085, 0.045);
    lock([[s * 0.32, 0.17, -0.02], [s * 0.42, -0.08, -0.08], [s * 0.4, -0.32, -0.07], [s * 0.47, -0.52, -0.1], [s * 0.38, -0.62, -0.05]], 0.1, 0.05);
  }
  lock([[-0.1, 0.355, 0.13], [0.04, 0.3, 0.29], [0.2, 0.23, 0.3], [0.33, 0.1, 0.22], [0.39, -0.05, 0.15]], 0.085, 0.035);
  lock([[-0.1, 0.35, 0.16], [-0.24, 0.27, 0.27], [-0.33, 0.16, 0.22], [-0.39, 0.0, 0.16]], 0.065, 0.032);
  const bow = pivot(0.24, 0.32, 0.12, head); bow.rotation.z = -0.4; bow.scale.setScalar(0.7);
  for (const s of [-1, 1]) { const b = part(CONE(0.1, 0.17, 10), rose, s * 0.09, 0, 0, bow); b.rotation.z = s * Math.PI / 2; b.scale.z = 0.5; }
  part(SPH(0.045, 8, 6), pink, 0, 0, 0.02, bow);
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const a = pivot(s * 0.37, 0.53, 0, torso); a.rotation.z = s * 0.3;
    part(SPH(0.12, 8, 6), pink, 0, -0.03, 0, a);
    part(CYL(0.09, 0.1, 0.18), pink, 0, -0.11, 0, a);
    part(CYL(0.065, 0.055, 0.34), TX.fur, 0, -0.34, 0, a);
    part(SPH(0.095, 6, 5), TX.furDark, 0, -0.53, 0, a);
    arms.push(a);
    const l = pivot(s * 0.16, -0.06, 0, body);
    part(CYL(0.11, 0.07, 0.5, 10), fishnet, 0, -0.3, 0, l);
    part(BOX(0.19, 0.09, 0.3), pink, 0, -0.6, 0.13, l).rotation.x = 0.08;
    part(BOX(0.19, 0.11, 0.16), pink, 0, -0.55, -0.02, l).rotation.x = 0.55;
    part(CYL(0.045, 0.028, 0.15, 6), pink, 0, -0.595, -0.1, l);
    legs.push(l);
  }
  const tail = []; let q = body;
  for (let i = 0; i < 7; i++) { const seg = pivot(0, i ? 0 : 0.02, i ? -0.17 : -0.32, q), r = [0.1, 0.14, 0.18, 0.19, 0.17, 0.14, 0.1][i]; part(CYL(r, r * 0.92, 0.2), i % 2 ? TX.furDark : TX.fur, 0, 0, -0.09, seg).rotation.x = Math.PI / 2; tail.push(seg); q = seg; }
  root.scale.setScalar(1.02);
  return { root, body, torso, head, arms, legs, tail };
}

const padsNow = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
const padDown = (p, i) => !!p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4);

const Coop = {
  on: false, cur: 0, ps: [], pads: [null, null], ready: [false, false], wait: {}, open: false, prev: {}, starBy: 0,
  names: ['Reggie', 'Roxy'],
  ids() { return this.on ? [0, 1] : [0]; },
  init() {
    if (this.ps.length) return;
    this.ps = [{ P: Player, I: Input, C: Cam, cam: camera, model: reggie, blob, arrow: aimArrow }];
    const model = makeRoxy(), shade = new THREE.Mesh(blob.geometry, blob.material), arrow = aimArrow.clone();
    shade.rotation.x = -Math.PI / 2; shade.renderOrder = 2; arrow.visible = false;
    this.ps.push({ P: Object.assign({}, Player, { pos: new V3(), vel: new V3(), safe: new V3() }), I: { keys: {}, pressed: {}, mx: 0, my: 0, pad: true, prevPad: [] }, C: Object.assign({}, Cam, { look: new V3() }), cam: camera.clone(), model, blob: shade, arrow });
    Player.safe = new V3();
    for (const o of [model.root, shade, arrow]) { o.visible = false; scene.add(o); }
  },
  set(on) {
    this.init(); this.on = window.coopOn = on; useP(0);
    const q = this.ps[1]; q.model.root.visible = q.blob.visible = q.arrow.visible = false;
    if (!on) { Input.pad = false; $('flash').style.top = 0; $('flash').style.height = ''; $('wet2').style.opacity = 0; }
    document.body.classList.toggle('coop', on); HUD.last = ''; Mood.under = null; resize();
  },
  each(fn) { // for every raccoon still standing
    if (!this.on) return void (Player.state !== 'down' && fn(0));
    const was = this.cur;
    for (const i of this.ids()) { useP(i); if (Player.state !== 'down') fn(i); }
    useP(was);
  },
  all(fn) { const was = this.cur; for (const i of this.ids()) { useP(i); fn(i); } useP(was); },
  any(fn) { let yes = false; this.each(i => { if (!yes && fn(i)) yes = true; }); return yes; },
  nearest(pos) { if (!this.on) return Math.hypot(Player.pos.x - pos.x, Player.pos.z - pos.z); return Math.min(...this.ps.map(q => Math.hypot(q.P.pos.x - pos.x, q.P.pos.z - pos.z))); },
  // an enemy goes for whoever is closest; a boss prefers whoever is in its arena
  aim(e) {
    if (!this.on) return;
    let best = 0, score = Infinity;
    for (const i of this.ids()) { useP(i); const s = Player.state === 'down' ? Infinity : Player.pos.distanceTo(e.pos) - (e.wants && e.wants() ? 10000 : 0); if (s < score) { score = s; best = i; } }
    useP(best);
  },
  // lost a heart's worth of raccoon: wait a moment, then pop back up beside your partner
  knockOut() {
    const P = Player; Sound.die(); P.set('down'); P.down = 2.5; P.vel.set(0, 0, 0); P.health = 0; P.whipT = 0; HUD.last = '';
    HUD.toast(this.names[this.cur] + ' is down! Back in a moment.', 2.4);
  },
  downTick(dt) {
    const P = Player, mate = this.ps[1 - this.cur].P; P.down -= dt;
    if (P.down > 0) return;
    P.reset(mate.safe, mate.yaw); P.safe.copy(mate.safe); P.health = CFG.maxHealth; P.invuln = 2; P.air = 0; P.under = false; HUD.last = '';
    Cam.yaw = mate.yaw; updateCamera(0.016, true); Sound.appear(); puff(P.pos.x, P.pos.y + 1, P.pos.z, 0xfff4a0, 14, 4);
  },
  // remember the last solid spot, for bringing the partner back
  mark() {
    const P = Player; if (!this.on || P.state !== 'ground' || (P.ground && (P.ground.dx || P.ground.wire)) || (World.hot && P.pos.y < 0.5 && inRect(P.pos.x, P.pos.z, World.hot))) return;
    P.safe.copy(P.pos);
  },

  /* ---------- the join screen ---------- */
  lobby(show) {
    this.open = show; this.pads = [null, null]; this.ready = [false, false]; this.wait = {}; this.prev = {};
    for (const p of padsNow()) this.prev[p.index] = [0, 1, 9].map(b => padDown(p, b));   // whatever is held now doesn't count
    $('coop').style.display = show ? 'flex' : 'none'; $('title').style.display = show ? 'none' : 'flex';
    if (show) this.drawLobby();
  },
  drawLobby() {
    const pads = padsNow(), next = this.pads.indexOf(null), waiting = Object.keys(this.wait).length > 0;
    for (const i of [0, 1]) {
      const ok = this.ready[i], mid = i === next && waiting;
      $('card' + i).classList.toggle('on', ok); $('join' + i).textContent = ok ? '✔' : mid ? '↻' : 'A';
      $('say' + i).textContent = ok ? 'Ready!' : mid ? 'Now push your stick' : i !== next ? 'Player 1 goes first' : 'Press A on your controller';
    }
    const ready = this.ready[0] && this.ready[1];
    $('coopgo').disabled = !ready; $('coopgo').classList.toggle('sel', ready);
    // name what the browser can see, so a controller that isn't showing up is obvious
    const list = pads.map(p => String(p.id).replace(/\s*\(.*\)/, '').slice(0, 34) + ' [' + p.buttons.length + '/' + p.axes.length + ']').join('  ·  ');
    $('padinfo').textContent = pads.length ? 'Detected: ' + list : 'No controllers detected yet. Press any button to wake one up.';
  },
  // joining takes a button and then a stick, so a TV remote can never take a player's place
  lobbyInput() {
    const pads = padsNow(); let go = false;
    for (const p of pads) {
      const held = [0, 1, 9].map(b => padDown(p, b)), was = this.prev[p.index] || [false, false, false], [a, b, start] = held.map((v, i) => v && !was[i]);
      this.prev[p.index] = held;
      const mine = this.pads.indexOf(p.index), base = this.wait[p.index];
      if (b) { if (mine >= 0) { this.pads[mine] = null; this.ready[mine] = false; } else if (base) delete this.wait[p.index]; else return this.lobby(false); continue; }
      if (mine >= 0) { if (a || start) go = true; }
      else if (base) {
        const free = this.pads.indexOf(null);
        if (free >= 0 && p.axes.some((v, k) => Math.abs(v - base[k]) > 0.6)) { this.pads[free] = p.index; this.ready[free] = true; delete this.wait[p.index]; Sound.cap(); }
      } else if (a && this.pads.includes(null)) { this.wait[p.index] = [...p.axes]; Sound.init(); Sound.plink(); }
    }
    for (const i of [0, 1]) if (this.pads[i] !== null && !pads.some(p => p.index === this.pads[i])) { this.pads[i] = null; this.ready[i] = false; }
    if (go) this.go(); else this.drawLobby();
    if (Input.pressed.pause && !Input.pressed.start) this.lobby(false);   // Esc on a keyboard
  },
  go() {
    if (!this.ready[0] || !this.ready[1]) return;
    this.open = false; $('coop').style.display = 'none'; this.set(true);
    for (const i of [0, 1]) { const p = padsNow().find(q => q.index === this.pads[i]), I = this.ps[i].I; I.keys = {}; I.pressed = {}; I.prevPad = p ? p.buttons.map((q, b) => padDown(p, b)) : []; I.pad = true; }
    Title.files(true);
  },
  // a controller dropped out mid-game: pause, and let any spare one take its place with A
  watch() {
    if (!this.on || Game.state === 'title') return;
    const pads = padsNow(), gone = this.pads.findIndex(i => !pads.some(p => p.index === i));
    if (gone < 0) return;
    if (Game.state === 'play') Game.pause(true);
    HUD.toast('Player ' + (gone + 1) + ': controller lost. Press A to rejoin.', 0.5);
    const p = pads.find(p => !this.pads.includes(p.index) && padDown(p, 0));
    if (p) { this.pads[gone] = p.index; this.ps[gone].I.prevPad = p.buttons.map((q, b) => padDown(p, b)); }
  },

  render() { // top half is player 1, bottom half player 2
    const w = innerWidth, h = innerHeight, half = Math.floor(h / 2); let under = false;
    renderer.setScissorTest(true);
    for (const i of [0, 1]) {
      useP(i); const y = i ? 0 : h - half;
      renderer.setViewport(0, y, w, half); renderer.setScissor(0, y, w, half);
      camera.aspect = w / half; camera.fov = 48; camera.updateProjectionMatrix();
      sky.position.copy(camera.position); sunDisc.position.copy(camera.position).add(new V3(170, 190, -260)); Mood.under = null; moodCamera();
      if (!i) under = Mood.under;
      renderer.render(scene, camera);
    }
    useP(0); Mood.under = under;
    renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  }
};
function useP(i) {
  const q = Coop.ps[i]; if (!q) return;
  Coop.cur = i; Player = q.P; Input = q.I; Cam = q.C; camera = q.cam; reggie = q.model; blob = q.blob; aimArrow = q.arrow;
}
