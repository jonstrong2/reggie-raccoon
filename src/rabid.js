/* ===================== RABID POP! ====================================
   Energy for animals. One can, one second to drink it, and then fifteen seconds of nothing being able to stop him. */
const RABID = { time: 15, chug: 1.45, run: 1.6, jump: 1.36 };
const buzzing = () => Player.rabid > 0 || Player.chugT > 0, zoom = () => Player.rabid > 0 ? RABID.run : 1;

/* ---------- the can ---------- */
function threeTails(g, x, y, r, dark, light) { // our own warning sign: three ringed tails around a dot
  g.save(); g.translate(x, y); g.fillStyle = dark; g.beginPath(); g.arc(0, 0, r * 1.12, 0, 7); g.fill(); g.fillStyle = light; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * 2.0944); g.beginPath(); g.moveTo(-r * 0.1, -r * 0.26); g.bezierCurveTo(-r * 0.5, -r * 0.5, -r * 0.42, -r * 0.95, r * 0.12, -r * 0.93); g.bezierCurveTo(r * 0.5, -r * 0.8, r * 0.4, -r * 0.45, r * 0.12, -r * 0.26); g.closePath(); g.fillStyle = dark; g.fill(); g.clip(); g.fillStyle = light; for (const q of [0.4, 0.62]) g.fillRect(-r, -r * (q + 0.07), r * 2, r * 0.08); g.restore(); }
  g.fillStyle = dark; g.beginPath(); g.arc(0, 0, r * 0.15, 0, 7); g.fill(); g.restore();
}
TX.rabid = canvasTex(512, 256, (g, w, h) => {
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d8ff50'); q.addColorStop(0.55, '#96f018'); q.addColorStop(1, '#5cc010'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4a1880'; g.fillRect(0, 0, w, 13); g.fillRect(0, h - 13, w, 13);
  for (const x of [128, 384]) { threeTails(g, x, 72, 46, '#4a1880', '#f0ffb0'); g.save(); g.translate(x, 158); g.rotate(-0.1); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 62px Arial Black, Arial'; g.lineWidth = 14; g.strokeStyle = '#4a1880'; g.strokeText('RABID', 0, 16, 220); g.fillStyle = '#fff'; g.fillText('RABID', 0, 16, 220); g.font = '900 46px Arial Black, Arial'; g.strokeText('POP!', 22, 60); g.fillStyle = '#ff8a1c'; g.fillText('POP!', 22, 60); g.restore(); }
}, false);
function popModel() {
  const g = new THREE.Group(), put = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); return o; };
  put(CYL(0.15, 0.15, 0.4, 16), new THREE.MeshPhongMaterial({ map: TX.rabid, emissiveMap: TX.rabid, emissive: 0x707070, specular: 0xffffff, shininess: 50 }), 0); put(CYL(0.12, 0.15, 0.045, 16), flat(0xd4d8e0), 0.222); put(CYL(0.15, 0.12, 0.04, 16), flat(0xb8bcc8), -0.22); const tab = put(BOX(0.05, 0.015, 0.1), flat(0x9a9ea8), 0.25); tab.position.z = 0.02; return g;
}

/* ---------- what it does to him ---------- */
const buzzLook = (() => {
  const add = (parent, m) => { m.visible = false; parent.add(m); return m; }, glow = (c, s, o) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(s); return q; };
  const can = add(reggie.arms[1], popModel()), aura = add(reggie.root, glow(0x6cff18, 3.1, 0.55)), foam = add(reggie.head, new THREE.Group()), eyes = add(reggie.head, new THREE.Group()); can.position.set(0, -0.7, 0); can.scale.setScalar(1.35); aura.position.y = 1.3;
  const white = new THREE.MeshLambertMaterial({ color: 0xf4ffe0, emissive: 0x506040 }); for (const [x, y, z, r] of [[0, -0.24, 0.47, 0.09], [-0.1, -0.21, 0.42, 0.075], [0.1, -0.22, 0.42, 0.08], [0.05, -0.32, 0.43, 0.06], [-0.06, -0.33, 0.41, 0.055]]) { const m = new THREE.Mesh(SPH(r, 7, 5), white); m.position.set(x, y, z); foam.add(m); }
  for (const s of [-1, 1]) { const m = new THREE.Mesh(BOX(0.1, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0xc8ff40 })), q = glow(0x8cff20, 0.5, 0.9); m.position.set(s * 0.13, 0.06, 0.365); q.position.set(s * 0.13, 0.06, 0.42); eyes.add(m, q); }
  return { can, aura, foam, eyes, spun: 0, on: false };
})();
const pawGeo = (() => { const g = new THREE.CircleGeometry(0.3, 8).rotateX(-Math.PI / 2); g.userData.keep = true; return g; })();
const slime = () => puffMat([0x9cff20, 0xd8ff60, 0x5cd010][Math.random() * 3 | 0]);

function chug(it) {
  const P = Player; P.sip = it; P.chugT = RABID.chug; P.rabid = 0; P.yawnT = 0; P.whipT = 0; P.crouching = false;
  Sound.noise(0.09, 5200, 0.6); Sound.noise(0.5, 6800, 0.3, 0.06); for (let i = 0; i < 3; i++) Sound.tone(170, 330, 0.12, 'sine', 0.35, 0.34 + i * 0.2);
}
function burp() {
  const P = Player; P.rabid = RABID.time; Cam.shake = 0.35; shockwave(P.pos); Sound.tone(150, 62, 0.75, 'sawtooth', 0.34); Sound.tone(96, 48, 0.8, 'square', 0.2, 0.03); Sound.noise(0.7, 190, 0.6); Sound.triple();
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(puffGeo, slime()), a = i * 0.2417; m.position.set(P.pos.x + Math.sin(a) * 1.3, P.pos.y + 1, P.pos.z + Math.cos(a) * 1.3); World.group.add(m); World.effects.push({ m, v: new V3(Math.sin(a) * 10, rand(0, 4), Math.cos(a) * 10), life: 0.55, gravity: 6 }); }
  for (const e of World.enemies) if (!e.dead && e.model.visible && !sturdy(e) && e.distToPlayer() < 5 && Math.abs(e.pos.y - P.pos.y) < 3) flatten(e);
  HUD.toast('RABID POP! Energy for animals!', 2.6);
}
function stepRabid(dt, playing) {
  const P = Player; let pace = 1; if (P.rabid > 0) pace = P.rabid > 2.5 ? 1.2 : lerp(0.86, 1.2, P.rabid / 2.5);
  if (playing || pace === 1) Sound.setPace(Sound.pace + clamp(pace - Sound.pace, -0.5 * dt, 0.5 * dt));
  if (playing && P.chugT > 0) {
    const was = P.chugT; P.chugT -= dt; const at = s => RABID.chug - was < s && RABID.chug - P.chugT >= s; if (P.state === 'ground') P.yaw = turnToward(P.yaw, Cam.yaw + Math.PI, 14 * dt);     // so you can watch him do it
    if (P.chugT > 0.5 && P.chugT < 1.15 && Math.random() < dt * 30) { const m = new THREE.Mesh(puffGeo, slime()), s = Math.sin(P.yaw), c = Math.cos(P.yaw), k = rand(-0.22, 0.22); m.scale.setScalar(0.4); m.position.set(P.pos.x + s * 0.5 + c * k, P.pos.y + 1.3, P.pos.z + c * 0.5 - s * k); World.group.add(m); World.effects.push({ m, v: new V3(c * k * 3, 0.5, -s * k * 3), life: 0.24, gravity: 9 }); }
    if (at(1.08)) { Sound.crash(); Sound.plink(); Cam.shake = 0.15; puff(P.pos.x, P.pos.y + 2, P.pos.z, 0x9cff20, 12, 5); }
    if (P.chugT <= 0) { P.chugT = 0; burp(); }
  } else if (playing && P.rabid > 0) {
    P.rabid -= dt; P.gooT = (P.gooT || 0) - dt; const v = Math.hypot(P.vel.x, P.vel.y, P.vel.z);
    if (P.gooT <= 0 && v > 3) { P.gooT = 0.022; const m = new THREE.Mesh(puffGeo, slime()); m.position.set(P.pos.x + rand(-0.25, 0.25), P.pos.y + rand(0.3, 1.3), P.pos.z + rand(-0.25, 0.25)); World.group.add(m); World.effects.push({ m, v: new V3(0, 0.8, 0), life: 0.75, gravity: 0 });
      P.steps = (P.steps || 0) + 1; if (P.state === 'ground' && P.steps % 7 === 0) { const s = P.steps % 2 ? 0.2 : -0.2, q = new THREE.Mesh(pawGeo, slime()); q.position.set(P.pos.x + Math.cos(P.yaw) * s, P.pos.y + 0.04, P.pos.z - Math.sin(P.yaw) * s); World.group.add(q); World.effects.push({ m: q, v: new V3(), life: 1.1, gravity: 0 }); } }
    if (P.rabid <= 0) { P.rabid = 0; P.yawnT = 1.3; Sound.tone(330, 120, 1.1, 'sine', 0.3); Sound.tone(168, 62, 1.1, 'triangle', 0.2); Sound.noise(0.9, 420, 0.2); HUD.toast('*yaaaawn*', 1.3); }
  }
  if (P.yawnT > 0) P.yawnT -= dt;
  const full = P.rabid > 0 ? Math.ceil(P.rabid / RABID.time * 50) * 2 : 0; if (full !== buzzLook.full) { buzzLook.full = full; $('buzz').style.display = full ? 'flex' : 'none'; $('buzzbar').style.width = full + '%'; }
}
function rabidCam(dt) { const P = Player, want = P.chugT > 0 && P.state === 'ground' ? -3.4 : P.rabid > 0 ? 2.8 : 0, b = Cam.back || 0; return Math.abs(want - b) < 0.01 ? want : lerp(b, want, 1 - Math.exp(-5 * dt)); }
function poseRabid(dt) {
  const P = Player, R = reggie, L = buzzLook, c = P.chugT > 0 ? RABID.chug - P.chugT : -1, on = P.rabid > 0 && (P.rabid > 3 || Math.floor(P.rabid * 9) % 2 === 0);
  L.can.visible = c >= 0 && c < 1.2; L.aura.visible = L.foam.visible = L.eyes.visible = on; if (on) { L.aura.material.opacity = 0.42 + Math.sin(Game.time * 14) * 0.14; L.foam.scale.setScalar(1 + Math.sin(Game.time * 19) * 0.12); }
  if (c >= 0) { // crack, gulp gulp gulp, crush it on his forehead, burp
    const up = smooth(c / 0.25), gulp = c > 0.3 && c < 0.95 ? Math.abs(Math.sin((c - 0.3) * 14.5)) : 0, bash = c > 0.95 ? smooth((c - 0.95) / 0.13) : 0, out = c > 1.2 ? smooth((c - 1.2) / 0.12) : 0, a = R.arms[1], tilt = up * (1 - bash);
    a.rotation.x = lerp(lerp(-0.2, -2.15, up), -2.75, bash) * (1 - out) - out * 0.5; a.rotation.z = lerp(0.3, -0.55, up) * (1 - out) + out * 1.2; R.arms[0].rotation.x = out * -0.5; R.arms[0].rotation.z = -0.5 - out * 0.7;
    R.head.rotation.x = -0.5 * tilt - gulp * 0.12 + bash * (1 - out) * 0.35 + out * 0.15; R.head.rotation.y = 0; R.body.rotation.x = -0.22 * tilt + out * 0.3; L.can.rotation.x = 1.5 * tilt; L.can.scale.set(1.35 + bash * 0.35, 1.35 - bash, 1.35 + bash * 0.35); L.head = true;
  } else if (P.yawnT > 0 && P.state === 'ground' && Input.moveX === 0 && Input.moveY === 0) { const k = Math.sin(clamp(P.yawnT / 1.3, 0, 1) * Math.PI); R.arms[0].rotation.x = R.arms[1].rotation.x = -2.7 * k; R.arms[0].rotation.z = -0.9 * k; R.arms[1].rotation.z = 0.9 * k; R.head.rotation.x = -0.45 * k; L.head = true; }
  else if (L.head) { L.head = false; if (!P.sk) R.head.rotation.x = 0; }
  if (P.rabid > 0 && !P.sk) { L.spun += dt * 24; R.tail[0].rotation.set(0.1, 0, L.spun); R.tail[1].rotation.x = 0.75; L.tail = true; } else if (L.tail) { L.tail = false; R.tail[0].rotation.z = 0; }
}

/* ---------- on everybody else ---------- */
function flatten(e) { // sends them over the horizon
  const P = Player, dx = e.pos.x - P.pos.x, dz = e.pos.z - P.pos.z, d = Math.hypot(dx, dz) || 1; e.hit('pound'); if (!e.dead) return;
  e.fling = new V3(dx / d * 9 + P.vel.x * 0.7, 15, dz / d * 9 + P.vel.z * 0.7); e.dieT = 1; Sound.noise(0.12, 260, 0.6);
}
function rabidTouch(e) {
  const P = Player; if (!(P.rabid > 0) || e.dead) return false; const dy = P.pos.y - e.pos.y;
  if (sturdy(e)) {
    if (e instanceof Thief || !bossOpen(e)) return false; const q = bossSpot(e); if (Math.hypot(P.pos.x - q.x, P.pos.z - q.z) > bossSpot.r + 1.2 || dy > e.h + 1 || dy < -3) return false;
    strikeBoss(e); const dx = P.pos.x - q.x, dz = P.pos.z - q.z, k = Math.hypot(dx, dz) || 1; P.vel.set(dx / k * 9, 11, dz / k * 9); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; P.whipT = 0; return true;
  }
  if (e.distToPlayer() > e.r + CFG.radius + 0.7 || dy > e.h + 0.4 || dy < -CFG.height - 0.2) return false; flatten(e); return true;
}

/* ---------- bosses ----------
   The drink and the wand both hurt a boss, but only in the moment he has left himself open, and only one hit's worth. */
function bossOpen(e) {
  if (e === World.shark) return e.state === 'stuck' && !e.bop; if (e.dead || e.invuln > 0 || e instanceof Thief) return false;
  return e === World.rig ? e.state === 'stuck' : e instanceof Squid ? e.state === 'flop' && e.t > 0.25 : e.state === 'stunned';
}
function bossSpot(e) { // the middle of him, and how big he is there
  if (e === World.shark) { bossSpot.r = 3; return new V3(e.pos.x + Math.sin(e.yaw) * 3, e.pos.y, e.pos.z + Math.cos(e.yaw) * 3); } if (e === World.rig) { bossSpot.r = 2.6; return e.pos.clone(); }
  bossSpot.r = e instanceof RatKing ? 3.8 : e instanceof Squid ? 3.3 : e.r; return new V3(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z);
}
function strikeBoss(e) { if (e === World.shark) e.bop = true; else e.hit('stomp'); }
