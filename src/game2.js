
/* ================= REGGIE MODEL & ANIMATION ========================== */
function part(geo, tex, x, y, z, parent) {
  const m = new THREE.Mesh(soft(geo), mat(tex)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
}
const pivot = (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const CYL = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const SPH = (r, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h);
const CONE = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);

function shoe(l, x, y, z) { // a fat skate shoe; y is the ground
  part(loft([[-0.17, 0.08, 0.07, 0.02], [-0.11, 0.125, 0.115, 0.03], [0.03, 0.14, 0.12, 0.02], [0.17, 0.155, 0.085, -0.015], [0.28, 0.13, 0.065, -0.03], [0.33, 0.06, 0.035, -0.045]], 9), TX.shoe, x, y + 0.13, z, l);
  part(loft([[-0.19, 0.08, 0.03], [-0.13, 0.14, 0.038], [0.1, 0.15, 0.038], [0.24, 0.16, 0.038], [0.33, 0.11, 0.036], [0.36, 0.05, 0.028]], 9), TX.sole, x, y + 0.038, z, l);
  part(egg(0.075, 0.035, 0.1, 7, 5), TX.sole, x, y + 0.235, z + 0.06, l).rotation.x = 0.35;
}
function makeReggie() {
  const root = new THREE.Group();
  const body = pivot(0, 0.72, 0, root);                 // flips rotate around the hips
  const torso = pivot(0, 0, 0, body);
  part(loft([[0, 0.34, 0.29], [0.05, 0.415, 0.355], [0.12, 0.4, 0.345], [0.3, 0.405, 0.345, 0.01], [0.48, 0.37, 0.3], [0.6, 0.27, 0.23], [0.68, 0.15, 0.15]], 10, 'y'), TX.shirt, 0, 0, 0, torso);
  const logo = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(0.26, 0.19, 4, 1), v = g.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, v.getX(i) ** 2 * -1.2); return g; })(), new THREE.MeshLambertMaterial({ map: signTexture(['SK8', 'TRASH'], '#181818') }));
  logo.position.set(0, 0.34, 0.357); torso.add(logo);
  part(loft([[-0.15, 0.3, 0.26], [-0.08, 0.36, 0.31], [0.05, 0.36, 0.31], [0.09, 0.3, 0.26]], 10, 'y'), TX.shorts, 0, 0, 0, body);

  const head = pivot(0, 0.86, 0, torso);
  part(loft([[-0.31, 0.12, 0.13, 0.02], [-0.24, 0.27, 0.25, 0.02], [-0.11, 0.4, 0.33, 0.01], [0.03, 0.41, 0.35], [0.17, 0.35, 0.32, -0.01], [0.28, 0.22, 0.22, -0.02], [0.33, 0.09, 0.09, -0.02]], 12, 'y'), TX.fur, 0, 0, 0, head);
  for (const s of [-1, 1]) {
    const ear = part(loft([[-0.06, 0.15, 0.07], [0.06, 0.14, 0.06], [0.19, 0.085, 0.045], [0.26, 0.025, 0.02]], 7, 'y'), TX.fur, s * 0.3, 0.25, -0.03, head); ear.rotation.z = -s * 0.42;
    const inner = part(loft([[-0.02, 0.09, 0.03], [0.07, 0.085, 0.03], [0.18, 0.03, 0.02]], 6, 'y'), TX.furDark, s * 0.3, 0.25, 0.02, head); inner.rotation.z = -s * 0.42;
    const brow = part(egg(0.17, 0.06, 0.07, 8, 5), TX.white, s * 0.18, 0.145, 0.275, head); brow.rotation.set(-0.2, s * 0.5, s * 0.16);
    const patch = part(egg(0.185, 0.105, 0.09, 9, 6), TX.furDark, s * 0.18, 0.02, 0.27, head); patch.rotation.set(0, s * 0.5, -s * 0.28);
    part(egg(0.068, 0.072, 0.04, 8, 5), TX.white, s * 0.135, 0.045, 0.35, head).rotation.y = s * 0.3;
    part(egg(0.032, 0.042, 0.02, 6, 4), TX.cap, s * 0.125, 0.045, 0.388, head);
    const lid = part(egg(0.08, 0.026, 0.045, 7, 4), TX.furDark, s * 0.14, 0.103, 0.352, head); lid.rotation.z = s * 0.3;      // half shut and up to something
    for (const [y, l, a] of [[-0.06, 0.2, 1.95], [-0.15, 0.17, 2.3]]) { const t = part(loft([[0, 0.085, 0.05], [l * 0.5, 0.065, 0.04], [l, 0.012, 0.01]], 6, 'y'), TX.white, s * 0.33, y, 0.1, head); t.rotation.z = -s * a; }
  }
  part(loft([[0.16, 0.22, 0.13, -0.11], [0.3, 0.17, 0.115, -0.115], [0.43, 0.105, 0.085, -0.105], [0.5, 0.05, 0.045, -0.095]], 9), TX.white, 0, 0, 0, head);
  part(egg(0.075, 0.058, 0.06, 8, 6), TX.cap, 0, -0.055, 0.5, head);
  part(egg(0.055, 0.01, 0.03, 7, 4), TX.cap, 0.03, -0.152, 0.45, head).rotation.set(0, 0.35, 0.25);      // the smirk
  // sideways snapback: crown plus a curved brim turned 35 degrees
  const hat = pivot(0, 0.2, -0.02, head); hat.rotation.y = 0.61;
  part(loft([[-0.02, 0.33, 0.33], [0.06, 0.35, 0.35], [0.17, 0.3, 0.3], [0.25, 0.19, 0.19], [0.285, 0.05, 0.05]], 12, 'y'), TX.cap, 0, 0, 0, hat);
  part(egg(0.035, 0.022, 0.035, 6, 4), TX.sole, 0, 0.29, 0, hat);
  part(loft([[0.2, 0.25, 0.035, 0.05], [0.36, 0.24, 0.032, 0.045], [0.5, 0.17, 0.026, 0.02], [0.56, 0.06, 0.018, 0.005]], 10), TX.cap, 0, 0, 0, hat);
  part(egg(0.095, 0.06, 0.03, 8, 5), TX.sole, 0, 0.145, 0.315, hat).rotation.x = -0.35;

  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const a = pivot(s * 0.41, 0.54, 0, torso); a.rotation.z = s * 0.25;
    part(loft([[-0.27, 0.1, 0.1], [-0.25, 0.14, 0.14], [-0.1, 0.145, 0.145], [0.02, 0.125, 0.125], [0.08, 0.06, 0.06]], 8, 'y'), TX.shirt, 0, 0, 0, a);
    part(loft([[-0.47, 0.065, 0.065], [-0.36, 0.085, 0.085], [-0.2, 0.08, 0.08]], 7, 'y'), TX.fur, 0, 0, 0, a);
    part(egg(0.105, 0.125, 0.11, 8, 6), TX.furDark, 0, -0.54, 0.01, a); part(egg(0.045, 0.07, 0.045, 6, 5), TX.furDark, -s * 0.07, -0.51, 0.08, a).rotation.x = -0.5;
    arms.push(a);
    const l = pivot(s * 0.19, -0.06, 0, body);
    part(loft([[-0.31, 0.12, 0.13], [-0.29, 0.17, 0.18], [-0.12, 0.17, 0.18], [0.05, 0.12, 0.13]], 8, 'y'), TX.shorts, 0, 0, 0, l);
    part(loft([[-0.5, 0.085, 0.09], [-0.38, 0.075, 0.08], [-0.25, 0.09, 0.09]], 7, 'y'), TX.fur, 0, 0, 0, l);
    shoe(l, 0, -0.68, 0); legs.push(l);
  }
  const tail = []; let p = body; const fat = [0.09, 0.15, 0.195, 0.215, 0.205, 0.17, 0.115, 0.02];
  for (let i = 0; i < 7; i++) {
    const seg = pivot(0, i ? 0 : 0.02, i ? -0.17 : -0.3, p), a = fat[i], b = fat[i + 1];
    part(loft([[-0.195, b * 0.94, b * 0.94], [-0.1, (a + b) / 2 * 1.06, (a + b) / 2 * 1.06], [0.01, a, a]], 9), i % 2 ? TX.furDark : TX.fur, 0, 0, 0, seg);
    tail.push(seg); p = seg;
  }
  root.scale.setScalar(1.02);
  return { root, body, torso, head, arms, legs, tail };
}
const reggie = makeReggie();
scene.add(reggie.root);
const blobTex = canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 2, 16, 16, 16); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(0.7, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }, false);
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
blob.rotation.x = -Math.PI / 2; blob.renderOrder = 2; scene.add(blob);

const aimArrow = new THREE.Group();
{ const m = new THREE.MeshBasicMaterial({ color: 0xffd428 });
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 4), m); head.rotation.x = Math.PI / 2; head.position.z = 2.2;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.9), m); shaft.position.z = 1.4;
  aimArrow.add(head, shaft); scene.add(aimArrow); }
function animateReggie(dt) {
  aimArrow.visible = Player.state === 'handstand';
  if (aimArrow.visible) { aimArrow.position.set(Player.pos.x, Player.pos.y + 0.3, Player.pos.z); aimArrow.rotation.y = Player.yaw; }
  const P = Player, R = reggie, sp = Math.hypot(P.vel.x, P.vel.z), t = Game.time;
  P.anim += dt * (4 + sp * 1.25);
  const sw = Math.sin(P.anim);
  let bx = 0, by = 0, bz = 0, hipY = 0.72, legA = 0, legB = 0, armA = 0, armB = 0, armOut = 0.25;
  if (P.state === 'ground') {
    const k = clamp(sp / CFG.run, 0, 1.3);
    legA = sw * 1.0 * k; legB = -sw * 1.0 * k; armA = -sw * 0.9 * k; armB = sw * 0.9 * k;
    bx = 0.18 * k; hipY += Math.abs(Math.cos(P.anim)) * 0.08 * k + (k < 0.05 ? Math.sin(t * 2.5) * 0.012 : 0);
    if (P.landT > 0) hipY -= P.landT * 0.9;
    if (P.crouching) { hipY = 0.5; bx = sp > 4 ? -0.5 : 0.4; legA = -1.2; legB = sp > 4 ? -1.4 : -1.2; armOut = 0.9; }
    if (P.skid > 0) { bx = -0.35; armOut = 1.2; legA = -0.6; legB = 0.3; }
  } else if (P.state === 'air' || P.state === 'wall') {
    const up = P.vel.y > 0;
    if (P.jumpType === 'long') { bx = 1.05; armA = armB = -2.7; legA = 0.5; legB = 0.9; }
    else if (P.jumpType === 'triple') { bx = clamp(P.airT / 0.7, 0, 1) * Math.PI * 2; armA = armB = -1.4; legA = legB = -1.1; }
    else if (P.jumpType === 'side') { bx = -clamp(P.airT / 0.65, 0, 1) * Math.PI * 2; by = clamp(P.airT / 0.65, 0, 1) * Math.PI * 2; armOut = 1.5; legA = legB = -0.7; }
    else if (P.jumpType === 'jet') { bx = 0.22; legA = 0.35 + Math.sin(t * 22) * 0.06; legB = 0.15; armA = armB = 0.5; armOut = 0.75; }
    else { legA = -0.9; legB = 0.3; armB = up ? -2.8 : -0.4; armOut = up ? 0.4 : 1.3; bx = 0.1; }
    if (P.state === 'wall') { bx = -0.15; armA = armB = -2.4; legA = -1; legB = -0.4; armOut = 0.6; }
  } else if (P.state === 'pound') {
    bx = P.stateT < 0.28 ? (P.stateT / 0.28) * Math.PI * 2 : 0; armA = armB = -2.6; armOut = 0.7; legA = -1.5; legB = -1.5;
  } else if (P.state === 'dive' || P.state === 'slide') {
    bx = 1.45; hipY = P.state === 'slide' ? 0.42 : 0.72; armA = armB = -2.8; legA = 0.25; legB = 0.4;
  } else if (P.state === 'rollout') {
    bx = clamp(P.stateT / 0.45, 0, 1) * Math.PI * 2; legA = legB = -1.6; armA = armB = -1.5; hipY = 0.65;
  } else if (P.state === 'hurt') { bx = -0.6; armOut = 1.6; legA = -0.6; legB = 0.4; }
  else if (P.state === 'hang') { armA = armB = -2.7; armOut = 0.3; legA = Math.sin(t * 2) * 0.12; legB = -legA; }
  else if (P.state === 'climb') { const c = clamp(P.stateT / P.climbTime, 0, 1); bx = Math.sin(c * Math.PI) * 0.8; armA = armB = lerp(-2.7, 0, c); legA = -1.4 * Math.sin(c * Math.PI); legB = 0.2; }
  else if (P.state === 'pole') { const w = Math.sin(P.climbAnim || 0); armA = -2.3 + w * 0.5; armB = -2.3 - w * 0.5; armOut = 0.05; legA = -1.25 + w * 0.3; legB = -1.25 - w * 0.3; bx = 0.05; }
  else if (P.state === 'handstand') { bx = Math.PI; armA = armB = -3.1; armOut = 0.15; legA = Math.sin(t * 3) * 0.2; legB = -legA; hipY = 0.95; }
  else if (P.state === 'eject') { bx = clamp(P.stateT / 0.75, 0, 1) * Math.PI * 2; armA = armB = -2.8; armOut = 0.7; legA = legB = -0.8; }
  else if (P.state === 'cheer') { armA = armB = -2.9; armOut = 0.7; hipY += Math.abs(Math.sin(P.stateT * 9)) * 0.18; }
  else if (P.state === 'ragdoll') { bx = -P.stateT * 9; bz = Math.sin(P.stateT * 13) * 0.9; armA = Math.sin(P.stateT * 17) * 2; armB = -armA - 1; armOut = 1.7; legA = Math.sin(P.stateT * 15) * 1.4; legB = -legA; }
  else if (P.state === 'getup') { const k = smooth((P.stateT - 0.8) / 0.6); bx = -1.5 * (1 - k); hipY = lerp(0.3, 0.72, k); armOut = lerp(1.4, 0.25, k); legA = lerp(-1.4, 0, k); legB = lerp(-1.1, 0, k); }
  else if (P.state === 'swim') {
    const fast = clamp(P.swimV / 3, 0, 1), s = clamp(P.strokeT / 0.55, 0, 1), kick = Math.sin(t * (P.swimV > 2 ? 15 : 5)) * (0.2 + fast * 0.25);
    bx = lerp(0.25, 1.42, P.under ? Math.max(0.7, fast) : fast) - P.pitch;
    if (P.strokeT < 0.55) { armA = armB = lerp(-3, -0.4, smooth(s)); armOut = 0.2 + Math.sin(s * Math.PI) * 1.6; legA = legB = Math.sin(s * Math.PI) * -0.9; }
    else { armA = armB = lerp(-0.8, -2.9, fast) + Math.sin(t * 4) * 0.12; armOut = lerp(1.1 + Math.sin(t * 3) * 0.3, 0.2, fast); legA = kick; legB = -kick; }
    bz = -Input.moveX * 0.3 * fast;
  }
  else if (P.state === 'fin') { bx = 1.35 - P.pitch; armA = armB = -2.75; armOut = 0.12; legA = Math.sin(t * 12) * 0.15; legB = -legA; bz = -Input.moveX * 0.35; }
  else if (P.state === 'flush') { hipY = 0.42; bx = -0.35 + Math.sin(t * 9) * 0.05; legA = -1.5 + Math.sin(t * 11) * 0.12; legB = -1.5 - Math.sin(t * 11) * 0.12; armA = armB = -2.5 + Math.sin(t * 8) * 0.3; armOut = 0.9; bz = -Input.moveX * 0.35; }
  else if (P.state === 'dead' || P.state === 'limp') ({ bx, by, bz, hipY, legA, legB, armA, armB, armOut } = deadPose(P, t));
  else if (P.state === 'star') { armB = -3.0; armA = 0.3; armOut = 0.45; legA = 0.1; legB = -0.1; bz = 0.06; }
  if (World.binned) { armA = armB = -1.6; armOut = 0.15; }
  if (P.whipT > 0 && P.item && P.item.kind === 'wand') { armB = -1.75; }
  else if (P.whipT > 0) { by = (1 - P.whipT / 0.42) * Math.PI * 2; armOut = 1.4; }

  R.root.position.copy(P.pos);
  R.root.rotation.set(0, P.yaw, 0);
  const q = 1 - Math.exp(-20 * dt);
  if (P.state !== 'skate') {                       // on the lid, poseSkate has him to itself
  R.body.position.y = hipY;
  const snap = P.whipT > 0 || P.jumpType === 'triple' || P.jumpType === 'side' || P.state === 'pound' || P.state === 'rollout' || P.state === 'handstand' || P.state === 'eject' || P.state === 'ragdoll' || P.state === 'getup' || (P.state === 'dead' && !P.fate.down && P.fate.kind !== 'drown');
  const k = snap ? 1 : 1 - Math.exp(-18 * dt);
  R.body.rotation.x += angDiff(bx, R.body.rotation.x) * k;
  R.body.rotation.y += angDiff(by, R.body.rotation.y) * k;
  R.body.rotation.z += (bz - R.body.rotation.z) * k;
  R.legs[0].rotation.x = lerp(R.legs[0].rotation.x, legA, q); R.legs[1].rotation.x = lerp(R.legs[1].rotation.x, legB, q);
  R.arms[0].rotation.x = lerp(R.arms[0].rotation.x, armA, q); R.arms[1].rotation.x = lerp(R.arms[1].rotation.x, armB, q);
  R.arms[0].rotation.z = lerp(R.arms[0].rotation.z, -armOut, q); R.arms[1].rotation.z = lerp(R.arms[1].rotation.z, armOut, q);
  }
  R.head.rotation.y = P.state === 'ground' && sp < 0.5 ? Math.sin(t * 0.7) * 0.3 : 0;
  R.tail.forEach((s, i) => {
    const whip = P.whipT > 0;
    s.rotation.y = whip ? Math.sin(P.whipT * 20 - i * 0.5) * 0.3 : Math.sin(t * 3 + P.anim * 0.4 - i * 0.6) * (0.08 + sp * 0.012);
    s.rotation.x = whip ? 0.02 : (i < 3 ? 0.2 : 0.13) - clamp(P.vel.y * 0.008, -0.12, 0.12);
    s.scale.setScalar(1);
  });
  R.tail[0].scale.setScalar(P.whipT > 0 ? 1.35 : 1);
  R.root.visible = !(P.invuln > 0 && P.state !== 'hurt' && Math.floor(t * 18) % 2);

  poseSkate(dt); poseRabid(dt); dressDead();
  const g = groundAt(P.pos.x, P.pos.y, P.pos.z, 0.2);
  const wet = waterAt(P.pos.x, P.pos.z); blob.visible = g.h > -Infinity && !(wet && wet.y > g.h + 0.2 && (World.level === 2 || World.level === 8));
  if (blob.visible) {
    const sl = g.s === null ? slopeAt(P.pos.x, P.pos.z) : { x: 0, z: 0 };
    blob.position.set(P.pos.x, g.h + (World.day ? 0.12 : 0.06), P.pos.z);
    blob.quaternion.setFromUnitVectors(new V3(0, 0, 1), new V3(-sl.x, 1, -sl.z).normalize());
    blob.scale.setScalar(clamp(1 - (P.pos.y - g.h) * 0.03, 0.55, 1));
  }
}

/* ================ PLATFORMING CONTROLLER ======================== */
const Player = {
  pos: new V3(), vel: new V3(), yaw: Math.PI, state: 'ground', stateT: 0, anim: 0,
  jumpType: '', airT: 0, coyote: 0, buffer: 0, chain: 0, chainT: 0, skid: 0, skidYaw: 0,
  whipT: 0, whipCd: 0, crouching: false, landT: 0, invuln: 0, wallN: null, lastWall: null,
  ground: null, health: 8, sliceBuf: 0,
  set(state) { this.state = state; this.stateT = 0; },
  reset(p, yaw) {
    this.pos.copy(p); this.vel.set(0, 0, 0); this.yaw = yaw; this.set('ground');
    Object.assign(this, { jumpType: '', airT: 0, coyote: 0, buffer: 0, chain: 0, chainT: 0, skid: 0, whipT: 0, whipCd: 0, invuln: 0, landT: 0, lastWall: null, ground: null, ledge: null, ledgeCd: 0, drift: null, pole: null, poleCd: 0, poleH: 0, poleA: 0, pitch: 0, swimV: 0, strokeT: 9, sink: 0, air: 0, under: false, slip: 0, gunk: 0, peak: p.y, softLand: true, item: null, fuel: 0, jetT: 0, over: false, rabid: 0, chugT: 0, yawnT: 0, hitBy: '', tossed: false, comet: false, flat: 0 });
  }
};
/* ---------- pole climbing ---------- */
function findPole(P) {
  for (const p of World.poles) {
    if (P.pos.y < p.y0 - 0.6 || P.pos.y > p.y1 - 0.5) continue;
    if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < p.r + 0.55) return p;
  }
  return null;
}
function grabPole(p) {
  const P = Player;
  P.pole = p; P.topped = false; P.set('pole'); P.jumpType = ''; P.vel.set(0, 0, 0); P.buffer = 0; P.chain = 0; P.chainT = 0; P.ground = null; P.lastWall = null;
  P.poleH = clamp(P.pos.y, p.y0, p.y1 - 1.3);
  P.poleA = p.n ? Math.atan2(p.n.x, p.n.z) : Math.atan2(P.pos.x - p.x, P.pos.z - p.z);
  placeOnPole(); Sound.land();
}
function placeOnPole() {
  const P = Player, p = P.pole, d = p.r + 0.3;
  P.pos.set(p.x + Math.sin(P.poleA) * d, P.poleH, p.z + Math.cos(P.poleA) * d);
  P.yaw = P.poleA + Math.PI;
}
function leavePole(vx, vy, vz, type) {
  const P = Player;
  P.vel.set(vx, vy, vz); P.set('air'); P.jumpType = type; P.airT = 0; P.coyote = 0; P.buffer = 0; P.poleCd = 0.4; P.pole = null;
}
function updatePole(dt, inX, inZ) {
  const P = Player, p = P.pole, up = Input.moveY, side = Input.moveX, top = p.y1 - 1.3;
  if (P.state === 'handstand') {
    P.pos.set(p.x, p.y1, p.z);
    if (P.stateT < 0.25) return;
    if (Math.abs(side) > 0.3 && Math.abs(up) < 0.6) P.yaw -= side * 3.2 * dt;   // spin to aim
    if (P.buffer > 0) {                                   // big backflip off the top
      leavePole(Math.sin(P.yaw) * 6, 18, Math.cos(P.yaw) * 6, 'side'); Sound.triple();
    } else if (Input.pressed.crouch && groundAt(p.x, p.y1, p.z, 0.2).s?.wire) {  // step down onto the line
      P.ground = groundAt(p.x, p.y1, p.z, 0.2).s; P.set('ground'); P.poleCd = 0.4; P.pole = null;
    } else if (up < -0.6 || Input.pressed.crouch) { P.poleH = top; P.set('pole'); }
    return;
  }
  if (P.buffer > 0) {                                     // leap off backwards
    const s = Math.sin(P.poleA), c = Math.cos(P.poleA);
    P.yaw = P.poleA; leavePole(s * 8, 12.5, c * 8, 'wallkick'); Sound.double(); return;
  }
  if (Input.pressed.crouch) { P.pos.x += Math.sin(P.poleA) * 0.25; P.pos.z += Math.cos(P.poleA) * 0.25; leavePole(0, 0, 0, ''); return; }
  if (up > 0.3) P.poleH = Math.min(top, P.poleH + 3.6 * up * dt);
  else if (up < -0.3) {
    P.poleH += 7.5 * up * dt;
    if (P.poleH <= p.y0) { P.poleH = p.y0; placeOnPole(); leavePole(0, 0, 0, ''); return; }
  }
  if (!p.n && Math.abs(side) > 0.4 && Math.abs(up) < 0.6) P.poleA += side * 2.8 * dt;
  P.climbAnim = (P.climbAnim || 0) + Math.abs(up) * dt * 11;
  placeOnPole();
  if (P.poleH >= top - 0.01 && up > 0.6) {
    if (!p.roof) { P.set('handstand'); Sound.jump(); if (p.tree && Game.where === 'hub') secretStand(p); }        // nothing up there to climb onto: balance on top
    else {                                                // pull up over the gutter
      P.ledge = { s: p.roof, n: p.n, x: p.ex, z: p.ez, floor: 0 };
      P.climbTime = 0.45; P.climbFrom = P.pos.y; P.pole = null; P.set('climb'); Sound.jump();
    }
  }
}

/* ---------- swimming ----------
   Tap jump to stroke, hold it to flutter kick. Stick up dives, down climbs, left and right turn.
   Health is air: a slice goes every 4 seconds under water and comes back at the surface. */
const SWIM = { stroke: 4, rhythm: 6.2, max: 11, kick: 5, turn: 2.4, tilt: 1.2, slice: 4, refill: 0.14, float: 0.95, leap: 14.5 };
function splash(x, y, z, n = 14) {
  Sound.splash(); puff(x, y + 0.2, z, 0xeafaff, n, 6);
  const m = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.08, z); m.renderOrder = 3; World.group.add(m); World.effects.push({ m, ring: true, life: 0.4 });
}
function bubbles(n) {
  const P = Player;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(bubbleGeo, bubbleMat); m.position.set(P.pos.x + rand(-0.4, 0.4), P.pos.y + 0.9, P.pos.z + rand(-0.4, 0.4)); World.group.add(m);
    World.effects.push({ m, v: new V3(rand(-0.5, 0.5), rand(1.5, 3), rand(-0.5, 0.5)), life: 0.9, gravity: 0 });
  }
}
const bubbleGeo = new THREE.IcosahedronGeometry(0.13, 0), bubbleMat = new THREE.MeshBasicMaterial({ color: 0xdff8ff }); bubbleGeo.userData.keep = bubbleMat.userData.keep = true;
function enterWater(w) {
  if (Game.where === 'hub') secretDip(w);
  const P = Player, fast = P.vel.y < -3;
  if (P.state !== 'ground' || fast) splash(P.pos.x, w.y, P.pos.z, fast ? 18 : 8);
  P.sink = P.state === 'pound' ? -9 : Math.max(-9, P.vel.y * 0.4); P.swimV = Math.min(7, Math.hypot(P.vel.x, P.vel.z)); P.pitch = P.sink < -3 ? -0.6 : 0;
  P.set('swim'); P.jumpType = ''; P.whipT = 0; P.crouching = false; P.ground = null; P.chain = 0; P.buffer = 0; P.strokeT = 9; P.air = 0;
}
function updateSwim(dt) {
  const P = Player, I = Input, w = waterAt(P.pos.x, P.pos.z);
  if (!w) { P.set('air'); P.jumpType = ''; P.airT = 0; return; }
  const top = w.y - SWIM.float, up = P.pos.y > top - 0.2;
  P.strokeT += dt;
  P.yaw -= I.moveX * SWIM.turn * dt; if (World.tide) World.tide(P, dt);
  P.pitch += clamp(-I.moveY * 1.15 - P.pitch, -SWIM.tilt * 2.2 * dt, SWIM.tilt * 2.2 * dt);
  if (P.buffer > 0) {
    P.buffer = 0;
    if (up && I.moveY < -0.3) {                             // leap out
      setSpeed(P, P.yaw, 5.5); jump('single', SWIM.leap); splash(P.pos.x, w.y, P.pos.z, 10); Sound.jump(); return;
    }
    P.swimV = Math.min(SWIM.max * zoom(), Math.max(P.swimV, 1.5) + (P.strokeT > 0.32 && P.strokeT < 0.85 ? SWIM.rhythm : SWIM.stroke));
    P.strokeT = 0; Sound.stroke(); if (!up) bubbles(3);
  } else if (I.jumpHeld && P.strokeT > 0.5) P.swimV += (SWIM.kick * (P.rabid > 0 ? 2.4 : 1) - P.swimV) * Math.min(1, 4 * dt);
  else P.swimV = Math.max(0, P.swimV - (4 + P.swimV * 0.35) * dt);
  if (I.pressed.attack && P.whipCd <= 0) whip();
  P.sink *= Math.exp(-3 * dt);
  const cp = Math.cos(P.pitch) * P.swimV; setSpeed(P, P.yaw, cp);
  P.vel.y = Math.sin(P.pitch) * P.swimV + P.sink + (P.swimV < 1.5 ? 0.7 : 0);
  if (w.flow) { const f = w.flow(P.pos.x, P.pos.z, P.pos.y); P.vel.x += f.x; P.vel.z += f.z; P.vel.y += f.y || 0; }
  let wall = null;
  for (let i = 0; i < 2; i++) {
    const y0 = P.pos.y; P.pos.addScaledVector(P.vel, dt / 2);
    if (w.deep && P.vel.y > 0) for (const s of World.solids) if (y0 + CFG.height <= s.y0 + 0.1 && P.pos.y + CFG.height > s.y0 && P.pos.x > s.x0 - 0.3 && P.pos.x < s.x1 + 0.3 && P.pos.z > s.z0 - 0.3 && P.pos.z < s.z1 + 0.3) P.pos.y = s.y0 - CFG.height;
    wall = pushOut(P.pos, CFG.radius, CFG.height) || wall;
    const floor = groundAt(P.pos.x, w.deep ? P.pos.y : Math.max(P.pos.y, w.y - 30), P.pos.z);
    // look for the bottom from just above, so steep banks lift him instead of swallowing him
    const bed = Math.max(floor.h, terrainAt(P.pos.x, P.pos.z)); if (P.pos.y < bed) P.pos.y = bed;
    if (P.pos.y > top) { P.pos.y = Math.max(top, bed); P.vel.y = Math.min(0, P.vel.y); }
    if (bed > w.y - 1.0) { P.pos.y = bed; P.set('ground'); P.pitch = 0; setSpeed(P, P.yaw, Math.min(P.swimV, 5)); P.vel.y = 0; return; }   // feet on the bank
  }
  if (wall) {
    P.swimV *= Math.exp(-5 * dt);
    if (up && P.ledgeCd <= 0 && (P.swimV > 0.4 || I.moveY > 0.3)) { const L = findLedge(P); if (L) { P.pitch = 0; grabLedge(L); return; } }
  }
  const vent = World.vents.some(v => Math.hypot(v.x - P.pos.x, v.z - P.pos.z) < 2.6 && P.pos.y > v.y - 1.5 && P.pos.y < v.y + 5);
  if (vent && P.under) { P.air = Math.min(0, P.air) - dt; if (P.air < -0.3) { P.air = 0; if (P.health < CFG.maxHealth) { P.health++; Sound.glub(); } } if (Math.random() < 0.3) bubbles(1); }
  else if (P.pos.y > top - 0.35) {                               // breathing
    if (P.under) { P.under = false; Sound.gasp(); splash(P.pos.x, w.y, P.pos.z, 4); }
    if (World.level !== 3) refillAir(dt); else HUD.toast('BRRR! No warming up in here.', 0.2);
  } else {
    P.under = true; P.air += dt; if (Math.random() < dt * 1.6) { bubbles(1); if (Math.random() < 0.4) Sound.glub(); }
    if (P.air >= (World.air || SWIM.slice)) { P.air = 0; P.health--; HUD.last = ''; if (P.health <= 0) Game.die('drown'); }
    P.beep = (P.beep || 0) - dt; if (P.health <= 2 && P.beep <= 0) { P.beep = 1.1; Sound.lowAir(); HUD.toast('Come up for air!', 1); }
  }
}
function refillAir(dt) {
  const P = Player; P.air = Math.min(0, P.air) - dt;
  if (P.air < -SWIM.refill) { P.air = 0; if (P.health < CFG.maxHealth) { P.health++; Sound.tone(700 + P.health * 60, 760 + P.health * 60, 0.06, 'sine', 0.08); } }
}

/* ---------- ledge grab ---------- */
// A ledge is the top edge of a block Reggie faces, within arm's reach, with room to stand on it.
function findLedge(P) {
  const f = { x: Math.sin(P.yaw), z: Math.cos(P.yaw) };
  for (const s of World.solids) {
    if (s.ramp || s.can) continue;
    const rise = s.y1 - P.pos.y;
    if (rise <= CFG.step || rise > CFG.ledge.reach) continue;
    if (s.rot || s.round) { const L = s.round ? roundLedge(P, s, f) : turnedLedge(P, s, f); if (L) return L; continue; }
    const cx = clamp(P.pos.x, s.x0, s.x1), cz = clamp(P.pos.z, s.z0, s.z1);
    const dx = P.pos.x - cx, dz = P.pos.z - cz, d = Math.hypot(dx, dz);
    if (d < 0.01 || d > CFG.radius + 0.22) continue;
    const n = Math.abs(dx) > Math.abs(dz) ? { x: Math.sign(dx), z: 0 } : { x: 0, z: Math.sign(dz) };
    if (-(f.x * n.x + f.z * n.z) < 0.6) continue;              // must be facing the wall
    const ex = n.x ? cx : clamp(cx, s.x0 + 0.25, s.x1 - 0.25), ez = n.z ? cz : clamp(cz, s.z0 + 0.25, s.z1 - 0.25);
    const top = { x: ex - n.x * 0.5, z: ez - n.z * 0.5 };      // where he ends up standing
    const blocked = World.solids.some(o => o !== s && !o.rot && !o.round && o.y0 < s.y1 + CFG.height && o.y1 > s.y1 + 0.05 &&
      (top.x - clamp(top.x, o.x0, o.x1)) ** 2 + (top.z - clamp(top.z, o.z0, o.z1)) ** 2 < 0.09);
    if (blocked) continue;
    const floor = groundAt(ex + n.x * 0.5, s.y1 - CFG.step - 0.6, ez + n.z * 0.5, 0.2).h;
    if (s.y1 - floor < 1.3) continue;                          // too low to hang from
    return { s, n, x: ex, z: ez, floor };
  }
  return null;
}
// the same for a box that stands at an angle
function turnedLedge(P, s, f) {
  const dx = P.pos.x - s.cx, dz = P.pos.z - s.cz, a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c, qa = clamp(a, -s.hw, s.hw), qb = clamp(b, s.l0, s.l1), da = a - qa, db = b - qb, d = Math.hypot(da, db);
  if (d < 0.01 || d > CFG.radius + 0.22) return null;
  const na = Math.abs(da) > Math.abs(db) ? Math.sign(da) : 0, nb = na ? 0 : Math.sign(db), n = { x: na * s.c + nb * s.s, z: -na * s.s + nb * s.c };
  if (-(f.x * n.x + f.z * n.z) < 0.6) return null;
  const ea = na ? qa : clamp(qa, 0.25 - s.hw, s.hw - 0.25), eb = nb ? qb : clamp(qb, s.l0 + 0.25, s.l1 - 0.25), x = s.cx + ea * s.c + eb * s.s, z = s.cz - ea * s.s + eb * s.c;
  if (World.solids.some(o => { if (o === s || o.y0 >= s.y1 + CFG.height || o.y1 <= s.y1 + CFG.step) return false; const q = nearOn(o, x - n.x * 0.5, z - n.z * 0.5); return Math.hypot(q.x - x + n.x * 0.5, q.z - z + n.z * 0.5) < 0.3; })) return null;
  if (s.y1 - groundAt(x + n.x * 0.5, s.y1 - CFG.step - 0.6, z + n.z * 0.5, 0.2).h < 1.3) return null;
  return { s, n, x, z, floor: -99 };
}
// and for a round one
function roundLedge(P, s, f) {
  const dx = P.pos.x - s.cx, dz = P.pos.z - s.cz, d = Math.hypot(dx, dz); if (d < s.round + 0.01 || d > s.round + CFG.radius + 0.22) return null;
  const n = { x: dx / d, z: dz / d }; if (-(f.x * n.x + f.z * n.z) < 0.6) return null; const x = s.cx + n.x * s.round, z = s.cz + n.z * s.round;
  if (World.solids.some(o => { if (o === s || o.y0 >= s.y1 + CFG.height || o.y1 <= s.y1 + CFG.step) return false; const q = nearOn(o, x - n.x * 0.5, z - n.z * 0.5); return Math.hypot(q.x - x + n.x * 0.5, q.z - z + n.z * 0.5) < 0.3; })) return null;
  if (s.y1 - groundAt(x + n.x * 0.5, s.y1 - CFG.step - 0.6, z + n.z * 0.5, 0.2).h < 1.3) return null;
  return { s, n, x, z, floor: -99 };
}
// still going up, and this jump will bring an edge within reach: keep rising instead of wall sliding
function risingToLedge(P) {
  if (P.vel.y <= 1.5) return false;
  const apex = P.pos.y + (P.vel.y ** 2 - 2.25) / (2 * CFG.gravity);
  for (let y = P.pos.y; ; y += 0.8) {
    if (findLedge({ pos: { x: P.pos.x, y: Math.min(y, apex), z: P.pos.z }, yaw: P.yaw })) return true;
    if (y >= apex) return false;
  }
}
function grabLedge(L) {
  const P = Player;
  P.ledge = L; P.set('hang'); P.jumpType = ''; P.vel.set(0, 0, 0); P.buffer = 0; P.chain = 0; P.chainT = 0; P.ground = null; P.lastWall = null;
  P.yaw = Math.atan2(-L.n.x, -L.n.z);
  placeOnLedge();
  Sound.land();
}
function placeOnLedge() {
  const P = Player, L = P.ledge;
  P.pos.set(L.x + L.n.x * 0.48, Math.max(L.floor, L.s.y1 - CFG.ledge.hang), L.z + L.n.z * 0.48);
}
function updateLedge(dt, inX, inZ) {
  const P = Player, L = P.ledge;
  if (L.s.dx) L.x += L.s.dx;                                   // ride the magnet
  if (L.s.dz) L.z += L.s.dz;
  if (L.s.spin) { const a = L.s.spin.da; L.s.spin.carry ? L.s.spin.carry(L) : swing(L, a); swing(L.n, a); P.yaw += a; Cam.yaw += a; P.drift = L.s.spin; }   // hanging off a truck
  if (P.state === 'hang') {
    placeOnLedge();
    const toward = -(inX * L.n.x + inZ * L.n.z);
    if (P.buffer > 0 || (toward > 0.6 && P.stateT > 0.3)) {
      const fast = P.buffer > 0;
      P.buffer = 0; P.climbTime = fast ? CFG.ledge.fast : CFG.ledge.slow; P.climbFrom = P.pos.y; P.set('climb');
      fast ? Sound.jump() : Sound.land();
    } else if (Input.pressed.crouch || (toward < -0.6 && P.stateT > 0.15)) {
      P.pos.x += L.n.x * 0.15; P.pos.z += L.n.z * 0.15; P.set('air'); P.airT = 0; P.coyote = 0; P.ledgeCd = 0.45; P.ledge = null;
    }
    return;
  }
  // climbing: up first, then over the edge
  const k = Math.min(1, P.stateT / P.climbTime), up = Math.min(1, k / 0.6), over = clamp((k - 0.5) / 0.5, 0, 1);
  P.pos.set(L.x + L.n.x * lerp(0.48, -0.5, over), lerp(P.climbFrom, L.s.y1, up), L.z + L.n.z * lerp(0.48, -0.5, over));
  if (k >= 1) { P.set('ground'); P.ground = L.s; P.ledge = null; P.landT = 0.1; }
}
const fwd = yaw => ({ x: Math.sin(yaw), z: Math.cos(yaw) });
function setSpeed(P, yaw, s) { const f = fwd(yaw); P.vel.x = f.x * s; P.vel.z = f.z * s; }

function jump(type, vy) {
  const P = Player;
  P.vel.y = vy * (P.rabid > 0 ? RABID.jump : 1); P.set('air'); P.jumpType = type; P.airT = 0; P.coyote = 0; P.buffer = 0; P.ground = null; P.crouching = false; P.skid = 0;
}
function groundJump(inX, inZ, mag, sp) {
  const P = Player;
  if (P.skid > 0) {                                    // side somersault
    P.yaw = P.skidYaw; setSpeed(P, P.yaw, CFG.sideFlip.speed); jump('side', CFG.sideFlip.up); P.chain = 0; Sound.triple(); return;
  }
  if (Input.crouchHeld && sp > 3.5 && mag > 0.3) {     // long jump
    setSpeed(P, P.yaw, Math.max(CFG.longJump.speed, P.rabid > 0 ? sp + 3 : 0)); jump('long', CFG.longJump.up); P.chain = 0; Sound.longJump(); return;
  }
  let n = P.chainT > 0 ? P.chain + 1 : 1;
  if (n === 3 && sp < 6) n = 1;
  if (n > 3) n = 1;
  P.chain = n; P.chainT = 0;
  jump(n === 3 ? 'triple' : n === 2 ? 'double' : 'single', CFG.jump[n - 1]);
  [null, 'jump', 'double', 'triple'][n] && Sound[[null, 'jump', 'double', 'triple'][n]]();
}
function hurtPlayer(dmg, fromX, fromZ) {
  const P = Player;
  if (P.invuln > 0 || Game.state !== 'play' || buzzing()) return false;
  if (P.sk) { if (P.whipT > 0) return false; bail('OUCH!', dmg); return true; }   // on the lid a trick shrugs it off; without one he is off
  P.health = Math.max(0, P.health - dmg); Sound.hurt(); HUD.hurt(); if (P.item) loseItem();
  const dx = P.pos.x - fromX, dz = P.pos.z - fromZ, d = Math.hypot(dx, dz) || 1;
  P.vel.set(dx / d * 7, 8, dz / d * 7); P.set('hurt'); P.invuln = 1.6; P.whipT = 0; P.ground = null; P.jumpType = '';
  if (P.health <= 0) Game.die();
  return true;
}

function updatePlayer(dt, camYaw) {
  const P = Player, I = Input; trackFall(); if (P.chugT > 0) { I.moveX = I.moveY = 0; I.pressed.jump = I.pressed.attack = I.pressed.crouch = false; P.buffer = 0; }
  P.stateT += dt; P.invuln -= dt; P.whipT -= dt; P.whipCd -= dt; P.landT = Math.max(0, P.landT - dt); P.buffer -= dt; P.skid -= dt;
  if (I.pressed.jump) P.buffer = CFG.buffer;

  // camera-relative input
  const sinY = Math.sin(camYaw), cosY = Math.cos(camYaw);
  const inX = I.moveY * sinY - I.moveX * cosY, inZ = I.moveY * cosY + I.moveX * sinY;
  const mag = Math.min(1, Math.hypot(inX, inZ));
  const inYaw = Math.atan2(inX, inZ);
  let sp = Math.hypot(P.vel.x, P.vel.z);
  const grounded = P.state === 'ground' || P.state === 'slide' || (P.state === 'rollout' && false);

  if (P.comet) { stepComet(dt); return; }
  if (P.state === 'eject' || P.state === 'ragdoll') {       // flying out of the door
    P.vel.y -= 32 * dt; P.pos.addScaledVector(P.vel, dt);
    const floor = groundAt(P.pos.x, P.pos.y + 0.5, P.pos.z).h;
    if (P.vel.y < 0 && P.pos.y <= floor) {
      P.pos.y = floor;
      if (P.state === 'ragdoll' && !P.bounced) { P.bounced = true; P.vel.set(P.vel.x * 0.4, 5, P.vel.z * 0.4); Sound.stomp(); puff(P.pos.x, P.pos.y + 0.3, P.pos.z, 0xc8b080, 10, 4); }
      else { if (P.state === 'eject') { P.set('cheer'); Sound.appear(); } else { P.set('getup'); Sound.land(); } P.vel.set(0, 0, 0); }
    }
    return;
  }
  if (P.state === 'limp') { stepLimp(dt); return; }
  if (P.state === 'cheer') { if (P.stateT > 1) P.set('ground'); return; }
  if (P.state === 'getup') { if (P.stateT > 1.5) { P.set('ground'); P.invuln = 0.5; } return; }
  P.ledgeCd -= dt;
  P.poleCd -= dt;
  if (P.state === 'swim') { updateSwim(dt); return; }
  if (P.state === 'fin') { rideFin(dt); return; }
  if (P.state === 'skate') { rideSkate(dt); return; }
  if (P.state === 'flush') { World.level === 3 ? updateSled(dt, inX, inZ) : updateFlush(dt, inX, inZ); return; }
  if (World.ride && World.ride(P)) return;
  if (P.state === 'ground' && World.slide && !P.ground && World.slide(P.pos.x, P.pos.z)) { P.set('flush'); updateFlush(dt, inX, inZ); return; }
  const water = World.waters.length ? waterAt(P.pos.x, P.pos.z) : null;
  if (water && !['hang', 'climb', 'pole', 'handstand'].includes(P.state)) {
    const deep = water.y - P.pos.y;
    if (P.state === 'ground' || P.state === 'slide' ? deep > 1.25 : deep > 0.8 && P.vel.y <= 0) { enterWater(water); return; }
    if (deep > 0 && World.level < 2) refillAir(dt);   // nobody heals standing in sewage
  }
  if (water && water.flow && (P.state === 'ground' || P.state === 'slide') && P.pos.y < water.y - 0.2) { const f = water.flow(P.pos.x, P.pos.z); P.pos.x += f.x * dt; P.pos.z += f.z * dt; }
  if (World.level === 2) sewerFeet(dt, water);
  const icy = World.icy && (P.state === 'ground' || P.state === 'slide') && World.icy(P);
  const wade = water && P.state === 'ground' ? clamp(1 - (water.y - P.pos.y) * 0.45, 0.45, 1) : 1;
  if (P.state === 'hang' || P.state === 'climb') { updateLedge(dt, inX, inZ); return; }
  if (P.state === 'pole' || P.state === 'handstand') { updatePole(dt, inX, inZ); return; }
  if (P.state === 'air' && P.poleCd <= 0) { const q = findPole(P); if (q) { grabPole(q); return; } }
  if (P.state === 'air' && P.vel.y <= 1.5 && P.ledgeCd <= 0) {
    const L = findLedge(P);
    if (L) { grabLedge(L); return; }
  }

  // carried by moving platforms
  if (grounded && P.ground && P.ground.dx) P.pos.x += P.ground.dx;
  if (grounded && P.ground && P.ground.dz) P.pos.z += P.ground.dz;
  if (grounded && P.ground && P.ground.belt) { P.pos.x += P.ground.belt.x * dt; P.pos.z += P.ground.belt.z * dt; }
  if (World.spins) rideSpin(P, grounded);
  const grip = icy || (World.level === 2 && P.slip > 0 && P.pos.y < 40) ? 0.16 : 1;

  if (P.state === 'ground') {
    P.chainT -= dt;
    P.crouching = I.crouchHeld;
    if (mag > 0.1) {
      // sharp reversal at speed -> skid (window for side somersault)
      if (sp > 5.5 && Math.abs(angDiff(inYaw, P.yaw)) > 2.4 && P.skid <= 0 && !P.crouching) { P.skid = 0.28; P.skidYaw = inYaw; }
    }
    if (P.skid > 0) {
      sp = Math.max(0, sp - 40 * dt); setSpeed(P, P.yaw, sp); P.skidYaw = mag > 0.1 ? inYaw : P.skidYaw;
      if (P.skid - dt <= 0) P.yaw = P.skidYaw;
    } else if (P.crouching) {
      if (mag > 0.1) P.yaw = turnToward(P.yaw, inYaw, 2.5 * dt);
      sp = sp > 3 ? sp - 9 * dt : Math.max(mag > 0.1 ? Math.min(sp + 10 * dt, 2.5) : 0, sp - CFG.decel * dt);
      setSpeed(P, P.yaw, sp);
    } else if (mag > 0.1) {
      P.yaw = turnToward(P.yaw, inYaw, (sp < 3 ? 25 : 11) * (grip < 1 ? 0.3 : 1) * dt);
      const target = CFG.run * zoom() * mag * wade;
      sp = sp < target ? Math.min(target, sp + CFG.accel * zoom() * grip * dt) : Math.max(target, sp - 14 * dt);
      setSpeed(P, P.yaw, sp);
    } else {
      sp = Math.max(0, sp - CFG.decel * grip * dt); setSpeed(P, P.yaw, sp);
    }
    // too steep to stand on: slide downhill
    const sl = slopeAt(P.pos.x, P.pos.z);
    if (sl.m > 0.85 && P.pos.y < World.terrain(P.pos.x, P.pos.z) + 0.2) { P.vel.x -= sl.x / sl.m * 52 * dt; P.vel.z -= sl.z / sl.m * 52 * dt; P.chain = 0; }
    if (World.cliffs) {                                    // a snowy cliff: no footing, down you go
      if (sl.m > 1.25 && P.pos.y < World.terrain(P.pos.x, P.pos.z) + 0.2) {
        P.steep = P.stateT < 0.05 ? 1 : (P.steep || 0) + dt;
        if (P.steep > 0.15) { const k = Math.min(22, Math.max(6, sp) + 40 * dt); P.vel.x = -sl.x / sl.m * k; P.vel.z = -sl.z / sl.m * k; P.yaw = turnToward(P.yaw, Math.atan2(-sl.x, -sl.z), 10 * dt); P.buffer = 0; if (Math.random() < 0.4) puff(P.pos.x, P.pos.y + 0.2, P.pos.z, World.level === 3 ? 0xffffff : 0xa89468, 1, 3); }
      } else P.steep = 0;
    }
    // a little help staying on a power line
    if (P.ground && P.ground.wire) { P.pos.x += (P.ground.px - P.pos.x) * 4 * dt; P.pos.z += (P.ground.pz - P.pos.z) * 4 * dt; }
    if (I.pressed.attack && P.whipCd <= 0) whip();
    if (P.buffer > 0) groundJump(inX, inZ, mag, Math.hypot(P.vel.x, P.vel.z));
    else P.vel.y = 0;
  } else if (P.state === 'air') {
    P.airT += dt; P.coyote -= dt;
    if (P.coyote > 0 && P.buffer > 0 && P.jumpType === '') groundJump(inX, inZ, mag, sp);
    // air steering keeps momentum
    if (mag > 0.1 && P.jumpType !== 'wallkick-lock') {
      const limit = Math.max(sp, P.jetT > 0 ? JET.run : CFG.run * 0.85, P.rabid > 0 ? CFG.run * RABID.run : 0);
      const acc = P.jumpType === 'long' ? 7 : P.jumpType === 'wallkick' && P.airT < 0.22 ? 2 : CFG.airAccel;
      P.vel.x += inX * acc * dt; P.vel.z += inZ * acc * dt;
      const ns = Math.hypot(P.vel.x, P.vel.z);
      if (ns > limit) { P.vel.x *= limit / ns; P.vel.z *= limit / ns; }
      if (P.jumpType !== 'long' && P.jumpType !== 'side') P.yaw = turnToward(P.yaw, inYaw, 7 * dt);
    }
    let g = P.vel.y > 0 ? CFG.gravity : CFG.fallGravity;
    if (P.jumpType === 'long' || P.jumpType === 'flush') g = CFG.longJump.gravity;
    else if (P.vel.y > 4 && !I.jumpHeld && (P.jumpType === 'single' || P.jumpType === 'double')) g *= 2.1;
    P.vel.y = Math.max(-CFG.maxFall, P.vel.y - g * World.grav * dt); jetPush(dt, g);
    if (I.pressed.crouch && P.airT > 0.08) { P.set('pound'); P.vel.set(0, 0, 0); P.jumpType = ''; P.whipT = 0; Sound.whip(); }
    else if (I.pressed.attack && P.jumpType !== 'dive') {
      if (mag > 0.1) P.yaw = inYaw;
      setSpeed(P, P.yaw, Math.max(sp + 3, CFG.dive.speed)); P.vel.y = Math.max(P.vel.y * 0.3, CFG.dive.up);
      P.set('dive'); P.jumpType = 'dive'; Sound.dive();
    }
  } else if (P.state === 'wall') {
    P.vel.y = Math.max(-3, P.vel.y - 12 * dt);
    if (P.buffer > 0) {
      const n = P.wallN; P.yaw = Math.atan2(n.x, n.z); setSpeed(P, P.yaw, CFG.wallKick.speed);
      P.lastWall = n; jump('wallkick', CFG.wallKick.up); Sound.double();
    } else if (P.stateT > CFG.wallKick.window) { P.set('air'); P.jumpType = 'fall'; }
  } else if (P.state === 'pound') {
    if (P.stateT < 0.3) P.vel.set(0, 0, 0);
    else P.vel.y = -30;
  } else if (P.state === 'dive') {
    P.vel.y = Math.max(-CFG.maxFall, P.vel.y - 30 * World.grav * dt);
  } else if (P.state === 'slide') {
    sp = Math.max(0, sp - 13 * dt); setSpeed(P, P.yaw, sp); P.vel.y = 0;
    if (P.buffer > 0 && P.stateT < 0.45) {               // rollout keeps speed
      P.vel.y = 8.8; setSpeed(P, P.yaw, Math.max(sp, 10)); P.set('rollout'); P.buffer = 0; P.ground = null; Sound.jump();
    } else if ((sp < 2 && P.stateT > 0.35) || P.stateT > 1.1 || (P.buffer > 0 && P.stateT >= 0.45)) { P.set('ground'); P.landT = 0.12; }
  } else if (P.state === 'rollout') {
    P.vel.y = Math.max(-CFG.maxFall, P.vel.y - CFG.gravity * World.grav * dt);
  } else if (P.state === 'hurt') {
    P.vel.y = Math.max(-CFG.maxFall, P.vel.y - CFG.gravity * World.grav * dt);
  }

  /* --- move and collide, in small sub-steps --- */
  const dist = Math.hypot(P.vel.x, P.vel.z, P.vel.y) * dt;
  const n = Math.max(1, Math.ceil(dist / 0.2)), h = dt / n;
  let wall = null;
  for (let i = 0; i < n; i++) {
    P.pos.x += P.vel.x * h; P.pos.z += P.vel.z * h;
    const w = pushOut(P.pos, CFG.radius, CFG.height); if (w) wall = w;
    if (P.state === 'ground') for (const q of World.poles) if (P.pos.y >= q.y0 - 0.5 && P.pos.y < q.y1 - 0.5) pushAway(P.pos, q, q.r + 0.3);
    const onGround = P.state === 'ground' || P.state === 'slide';
    if (onGround) {
      const g = groundAt(P.pos.x, P.pos.y, P.pos.z);
      if (g.h >= P.pos.y - 0.6) { P.pos.y = g.h; P.ground = g.s; }
      else { P.ground = null; P.set('air'); P.jumpType = ''; P.airT = 0; P.coyote = CFG.coyote; P.vel.y = 0; P.crouching = false; }
    } else {
      const prevY = P.pos.y, g = groundAt(P.pos.x, prevY, P.pos.z);
      let ny = prevY + P.vel.y * h;
      if (P.vel.y > 0) {                                  // ceilings
        for (const s of World.near ? World.near(P.pos.x, P.pos.z) : World.solids) {
          const q = nearOn(s, P.pos.x, P.pos.z), cx = q.x, cz = q.z;
          if ((P.pos.x - cx) ** 2 + (P.pos.z - cz) ** 2 > 0.09) continue;
          if (prevY + CFG.height <= s.y0 + 0.05 && ny + CFG.height > s.y0) { ny = s.y0 - CFG.height; P.vel.y = 0; }
        }
      }
      P.pos.y = ny;
      if (P.vel.y <= 0 && ny <= g.h) { P.pos.y = g.h; P.ground = g.s; land(mag); }
    }
  }

  // walls: cancel velocity into them, offer a wall kick
  if (wall) {
    const into = P.vel.x * wall.x + P.vel.z * wall.z;
    if (into < 0) {
      if (P.state === 'air' && !(P.jetT > 0) && into < -3.5 && P.airT > 0.08) {
        const ahead = P.pos.y + 0.6;
        const same = P.lastWall && P.lastWall.x * wall.x + P.lastWall.z * wall.z > 0.9;
        if (!same && !(P.ledgeCd <= 0 && (findLedge(P) || risingToLedge(P))) && groundAt(P.pos.x, ahead - CFG.step, P.pos.z).h < P.pos.y - 0.5) {
          P.wallN = wall; P.set('wall'); if (World.touch && World.touch.spin) P.drift = World.touch.spin; P.vel.set(0, Math.min(P.vel.y, 2), 0); Sound.land();
          if (P.buffer > 0) P.stateT = 0;
        }
      }
      if (P.state === 'dive') { P.vel.x = wall.x * 3; P.vel.z = wall.z * 3; P.set('hurt'); P.jumpType = ''; }
      else if (P.state !== 'wall') { P.vel.x -= wall.x * into; P.vel.z -= wall.z * into; }
    }
  }

  // hazards
  if (World.kill ? World.kill(P.pos) : P.pos.y < -5 && Game.where === 'level') Game.die(World.level === 7 || World.level === 12 ? 'void' : true);
}

/* ---------- falling too far ----------
   Counted from the last time he was on something or on his way up. Water never hurts. */
const FALL = { safe: 24, worst: 50, max: 6 };   // a triple jump off the Bruiser's arena (about 19) is a fair cartoon fall
function trackFall() {
  const P = Player, y = P.pos.y, t = Game.time, fresh = !(Math.abs(t - P.fallT) < 0.12); P.fallT = t; if (P.state === 'ground' && P.stateT > 0.1 || P.state === 'swim') P.softLand = false;   // being dropped into a level is free
  if (fresh || !['air', 'dive', 'pound', 'hurt', 'rollout'].includes(P.state) || P.jumpType === 'flush' || P.jumpType === 'burn') P.peak = y;
  else if (P.state === 'pound') { if (P.vel.y >= 0) P.peak = y; }      // a stomp stops him dead in the air and the count starts over: done late enough, it saves him from any height
  else if (P.state === 'dive') P.peak = Math.max(P.peak, y);           // a dive does not
  else if (P.vel.y >= 0 && (P.jumpType !== 'bounce' || P.airT < 0.05)) P.peak = y;   // springs count from where they threw him
}
function fallHurt() {
  const P = Player, drop = (P.peak - P.pos.y) * World.grav, soft = P.softLand; P.peak = P.pos.y; P.softLand = false; if (soft || drop < FALL.safe || Game.state !== 'play') return false;
  const n = Math.round(lerp(1, FALL.max, clamp((drop - FALL.safe) / (FALL.worst - FALL.safe), 0, 1)));
  P.health = Math.max(0, P.health - n); Sound.hurt(); Sound.pound(); HUD.hurt(); Cam.shake = 0.25 + n * 0.07; puff(P.pos.x, P.pos.y + 0.3, P.pos.z, 0xd8c8a8, 8 + n * 3, 6);
  P.vel.set(0, 0, 0); P.jumpType = ''; P.whipT = 0; P.chain = 0; P.chainT = 0; P.buffer = 0; P.crouching = false; P.set('getup'); if (n < 3) P.stateT = 0.7; P.invuln = 2; if (P.health <= 0) { P.hitBy = 'fall'; Game.die(); }
  return true;
}
function land(mag) {
  const P = Player, fall = P.vel.y;
  P.lastWall = null; if (fallHurt()) return;
  if (P.state === 'pound') {
    P.set('ground'); P.vel.set(0, 0, 0); P.landT = 0.3; P.chain = 0; P.chainT = 0;
    Sound.pound(); shockwave(P.pos); Cam.shake = 0.4;
  } else if (P.state === 'dive') {
    P.set('slide'); P.vel.y = 0; P.jumpType = ''; Sound.land();
  } else {
    if (P.state === 'air' || P.state === 'wall') { P.chainT = (P.jumpType === 'single' || P.jumpType === 'double') ? CFG.tripleWindow : 0; if (fall < -12) P.landT = 0.14; }
    if (P.jumpType === 'long' && !Input.crouchHeld && mag < 0.2) { P.vel.x *= 0.3; P.vel.z *= 0.3; }
    else if (P.jumpType === 'long' || P.jumpType === 'side') { const s = Math.hypot(P.vel.x, P.vel.z); const top = CFG.run * zoom(); if (s > top) { P.vel.x *= top / s; P.vel.z *= top / s; } }
    if (P.state === 'hurt') { P.vel.x *= 0.3; P.vel.z *= 0.3; }
    P.set('ground'); P.vel.y = 0; P.jumpType = ''; Sound.land();
  }
}

/* ================== ENEMIES & PROJECTILES ============================ */
function humanoid(shirt, legs, hat, scale) {
  const root = new THREE.Group(), body = pivot(0, 0.95, 0, root);
  part(loft([[-0.02, 0.26, 0.17], [0.06, 0.31, 0.215, 0.02], [0.22, 0.32, 0.23, 0.035], [0.45, 0.31, 0.19], [0.62, 0.33, 0.165], [0.72, 0.22, 0.13], [0.79, 0.11, 0.1]], 10, 'y'), shirt, 0, 0, 0, body);      // a bit of a gut
  const head = pivot(0, 0.95, 0, body);
  part(loft([[-0.24, 0.08, 0.08, 0.02], [-0.19, 0.14, 0.14, 0.03], [-0.08, 0.175, 0.175, 0.01], [0.06, 0.18, 0.185], [0.18, 0.17, 0.18], [0.26, 0.09, 0.1]], 10, 'y'), TX.skin, 0, 0, 0, head);
  part(egg(0.045, 0.05, 0.06, 7, 5), TX.skin, 0, -0.03, 0.195, head);
  for (const s of [-1, 1]) { part(egg(0.045, 0.045, 0.025, 7, 5), TX.white, s * 0.075, 0.035, 0.165, head); part(egg(0.02, 0.025, 0.015, 6, 4), TX.cap, s * 0.07, 0.03, 0.188, head); part(egg(0.065, 0.018, 0.025, 6, 4), TX.boot, s * 0.08, 0.085, 0.175, head).rotation.z = s * 0.3; part(egg(0.03, 0.055, 0.035, 6, 4), TX.skin, s * 0.185, 0, 0, head); }
  part(loft([[-0.42, 0.03, 0.03, 0.15], [-0.33, 0.11, 0.08, 0.13], [-0.2, 0.18, 0.15, 0.07], [-0.1, 0.195, 0.165, 0.045], [-0.03, 0.19, 0.12, 0.02]], 9, 'y'), TX.bark, 0, 0, 0, head); part(egg(0.05, 0.016, 0.02, 6, 4), TX.cap, 0, -0.13, 0.208, head);      // a bird could live in that beard
  part(loft([[0.11, 0.2, 0.21], [0.26, 0.2, 0.21, 0.01], [0.37, 0.17, 0.16, 0.02], [0.4, 0.06, 0.06, 0.02]], 10, 'y'), hat, 0, 0, 0, head); part(loft([[0.12, 0.17, 0.02, 0.14], [0.3, 0.18, 0.02, 0.14], [0.42, 0.15, 0.015, 0.125]], 8), hat, 0, 0, 0, head);      // tall foam trucker hat
  for (const q of [-1, 0, 1]) part(egg(0.05, 0.12, 0.05, 6, 4), TX.bark, q * 0.1, -0.08 - (q ? 0 : 0.06), -0.17, head);
  const arms = [], lg = [];
  for (const s of [-1, 1]) {
    const a = pivot(s * 0.4, 0.66, 0, body); part(loft([[-0.38, 0.085, 0.09], [-0.34, 0.105, 0.11], [-0.12, 0.115, 0.12], [0.02, 0.11, 0.115], [0.08, 0.05, 0.06]], 8, 'y'), shirt, 0, 0, 0, a); part(loft([[-0.58, 0.055, 0.06], [-0.45, 0.08, 0.08], [-0.34, 0.07, 0.07]], 7, 'y'), TX.skin, 0, 0, 0, a); part(egg(0.07, 0.085, 0.08, 7, 5), TX.skin, 0, -0.62, 0.01, a); arms.push(a);
    const l = pivot(s * 0.17, 0, 0, body); part(loft([[-0.82, 0.1, 0.11], [-0.78, 0.125, 0.135], [-0.42, 0.11, 0.12], [-0.1, 0.145, 0.15], [0.04, 0.12, 0.13]], 8, 'y'), legs, 0, 0, 0, l);
    part(loft([[-0.14, 0.09, 0.06], [-0.05, 0.12, 0.09, 0.01], [0.12, 0.125, 0.075, -0.01], [0.26, 0.09, 0.045, -0.03]], 8), TX.boot, 0, -0.86, 0.02, l); lg.push(l);
  }
  for (const g of [body, head, ...arms, ...lg]) bake(g);
  root.scale.setScalar(scale);
  return { root, body, head, arms, legs: lg };
}
function spawnCapDrop(p) { spillCaps(p.x, p.y + 0.8, p.z, 2); }
// throwaway meshes must give their memory back to the graphics chip, or a phone runs out and the picture dies
const puffGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25), puffMats = new Map(); puffGeo.userData.keep = true;
const puffMat = c => { let m = puffMats.get(c); if (!m) { m = new THREE.MeshBasicMaterial({ color: c }); m.userData.keep = true; puffMats.set(c, m); } return m; };
function drop(m) {
  World.group.remove(m); if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose();
  if (m.material && !m.material.userData.keep) m.material.dispose();
}
function puff(x, y, z, color = 0xfff2d0, n = 8, speed = 4) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(puffGeo, puffMat(color));
    m.position.set(x, y, z); World.group.add(m);
    World.effects.push({ m, v: new V3(rand(-1, 1) * speed, rand(0.2, 1) * speed, rand(-1, 1) * speed), life: 0.5, gravity: 10 });
  }
}
function shockwave(p) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.15, 20), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + 0.15, p.z); World.group.add(m);
  World.effects.push({ m, ring: true, life: 0.4 });
  puff(p.x, p.y + 0.2, p.z, 0xc8b080, 10, 5);
  for (const c of World.cans) if (c.live && Math.abs(c.y - p.y) < 2 && Math.hypot(c.x - p.x, c.z - p.z) < 3.4) breakCan(c);
  for (const e of World.enemies) if (!e.dead && Math.abs(e.pos.y - p.y) < 2 && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 3.6) e.hit('pound');
}

class Enemy {
  constructor(x, y, z) { this.pos = new V3(x, y, z); this.home = this.pos.clone(); this.yaw = 0; this.state = 'patrol'; this.t = 0; this.dead = false; this.anim = rand(0, 6); this.r = 0.5; this.h = 1.6; this.dieT = 0; }
  set(s) { this.state = s; this.t = 0; }
  face(x, z, dt, rate = 8) { this.yaw = turnToward(this.yaw, Math.atan2(x - this.pos.x, z - this.pos.z), rate * dt); }
  walk(speed, dt) {
    const nx = this.pos.x + Math.sin(this.yaw) * speed * dt, nz = this.pos.z + Math.cos(this.yaw) * speed * dt;
    const g = groundAt(nx, this.pos.y, nz, 0.2).h;
    if (g < this.pos.y - 0.6) return false;          // never walk off ledges
    this.pos.x = nx; this.pos.z = nz; this.pos.y = g; pushOut(this.pos, this.r, this.h); return true;
  }
  distToPlayer() { return Math.hypot(Player.pos.x - this.pos.x, Player.pos.z - this.pos.z); }
  hit() { this.kill(); }
  kill() {
    if (this.dead) return; this.dead = true; this.dieT = 0.35; Sound.stomp();
    puff(this.pos.x, this.pos.y + this.h * 0.5, this.pos.z); spawnCapDrop(this.pos);
  }
  // shared contact rules: stomp, dive, tail-whip; otherwise the enemy may hurt
  contact() {
    const P = Player, dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, d = Math.hypot(dx, dz), dy = P.pos.y - this.pos.y;
    const vertical = dy < this.h + 0.1 && dy > -CFG.height;
    if (P.whipT > 0.08 && d < 1.9 + this.r && Math.abs(dy) < 1.6) { this.hit('whip'); return; }
    if (d > this.r + CFG.radius || !vertical) return;
    if (P.state === 'pound') { this.hit('pound'); return; }
    if (P.state === 'dive' || P.state === 'slide' || P.state === 'rollout') { this.hit('dive'); return; }
    if (P.vel.y < -1 && dy > this.h * 0.45) {
      P.vel.y = Input.jumpHeld ? 15 : 10; P.set('air'); P.jumpType = 'bounce'; P.airT = 0; P.ground = null; this.hit('stomp'); return;
    }
    this.bump();
  }
  bump() {}
  shadow() {
    if (!this.blob) { this.blob = new THREE.Mesh(blob.geometry, blob.material); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 2; World.group.add(this.blob); }
    const h = groundAt(this.pos.x, this.pos.y + 0.3, this.pos.z, 0.2).h;
    this.blob.visible = this.model.visible && !this.dead && h > -Infinity; { const w = this.blob.visible && (World.level === 2 || World.level === 8) && waterAt(this.pos.x, this.pos.z); if (w && w.y > h + 0.2) this.blob.visible = false; }
    if (this.blob.visible) { this.blob.position.set(this.pos.x, h + 0.09, this.pos.z); this.blob.scale.setScalar(this.r * 1.9); }
  }
  update(dt) {
    if (this.dead && this.fling) { this.dieT -= dt; this.fling.y -= 38 * dt; this.pos.addScaledVector(this.fling, dt); this.model.position.copy(this.pos); this.model.rotation.x += dt * 13; this.model.rotation.z += dt * 7; if (this.dieT <= 0) this.model.visible = false; return; }
    if (this.dead) {
      this.dieT -= dt; this.model.scale.y = Math.max(0.05, this.model.scale.y - dt * 4); this.model.position.copy(this.pos);
      if (this.dieT <= 0) this.model.visible = false; return;
    }
    this.t += dt; this.think(dt); if (Game.state === 'play' && !rabidTouch(this)) this.contact();
    this.model.position.copy(this.pos); this.model.rotation.y = this.yaw;
  }
}

class Plinker extends Enemy {
  constructor(x, y, z, a, b) {
    super(x, y, z); this.a = a; this.b = b; this.dir = 1; this.r = 0.45; this.h = 2.15; this.target = new V3();
    const m = humanoid(TX.flannel, TX.denim, TX.lawn, 1); this.parts = m; this.model = m.root; World.group.add(m.root);
    const rifle = new THREE.Group(); part(BOX(0.1, 0.12, 0.5), TX.wood, 0, 0, -0.05, rifle); part(BOX(0.05, 0.05, 0.85), TX.tire, 0, 0.05, 0.55, rifle);
    rifle.position.set(0.22, 0.45, 0.35); m.body.add(rifle); this.rifle = rifle;
    this.line = new THREE.Mesh(BOX(0.05, 0.05, 1), new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.75 }));
    this.line.visible = false; World.group.add(this.line);
  }
  muzzle() { return new V3(this.pos.x + Math.sin(this.yaw) * 1.1, this.pos.y + 1.45, this.pos.z + Math.cos(this.yaw) * 1.1); }
  sees() {
    if (this.distToPlayer() > 22 || Math.abs(Player.pos.y - this.pos.y) > 9) return false;
    const eye = new V3(this.pos.x, this.pos.y + 1.7, this.pos.z), tgt = Player.pos.clone(); tgt.y += 0.9;
    return rayBlocked(eye, tgt) >= 1;
  }
  think(dt) {
    const p = this.parts; let aiming = this.state !== 'patrol';
    this.line.visible = false;
    if (this.state === 'patrol') {
      const tx = this.dir > 0 ? this.b : this.a; this.face(tx, this.pos.z, dt, 5);
      if (!this.walk(1.6, dt) || Math.abs(tx - this.pos.x) < 0.3) this.dir *= -1;
      if (this.sees()) { this.set('telegraph'); Sound.aim(); }
    } else if (this.state === 'telegraph') {
      this.face(Player.pos.x, Player.pos.z, dt, 10);
      if (this.t < 0.95) { this.target.copy(Player.pos); this.target.y += 0.8; }  // aim locks just before firing
      const a = this.muzzle(), end = a.clone().lerp(this.target, rayBlocked(a, this.target));
      this.line.visible = true; this.line.position.copy(a).add(end).multiplyScalar(0.5); this.line.scale.z = a.distanceTo(end); this.line.lookAt(end);
      this.line.material.color.set(this.t > 0.95 || Math.floor(this.t * 10) % 2 ? 0xff2020 : 0xffe020);
      if (this.t >= 1.2) {
        const v = this.target.clone().sub(a).normalize().multiplyScalar(26);
        const m = new THREE.Mesh(SPH(0.16, 6, 5), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); m.position.copy(a); World.group.add(m);
        World.pellets.push({ m, v, life: 2 }); Sound.plink(); puff(a.x, a.y, a.z, 0xffc040, 4, 2); this.set('attack');
      }
    } else if (this.state === 'attack') { if (this.t > 0.25) this.set('cooldown'); }
    else { this.face(Player.pos.x, Player.pos.z, dt, 4); if (this.t > 1.5) { if (this.sees()) { this.set('telegraph'); Sound.aim(); } else this.set('patrol'); } }
    const sw = this.state === 'patrol' ? Math.sin(this.anim += dt * 6) * 0.6 : 0;
    p.legs[0].rotation.x = sw; p.legs[1].rotation.x = -sw;
    p.arms[0].rotation.x = aiming ? -1.35 : -0.6; p.arms[1].rotation.x = aiming ? -1.1 : -0.3; p.arms[0].rotation.z = 0.35;
    this.rifle.position.y = aiming ? 0.62 : 0.3; this.rifle.rotation.x = this.state === 'attack' ? -0.3 : 0;
  }
  kill() { super.kill(); this.line.visible = false; }
  bump() { const P = Player; pushAway(P.pos, this.pos, this.r + CFG.radius); }
}
function pushAway(p, from, min) { const dx = p.x - from.x, dz = p.z - from.z, d = Math.hypot(dx, dz) || 1; if (d < min) { p.x = from.x + dx / d * min; p.z = from.z + dz / d * min; } }

function quadruped(fur, size, isCat) {
  const root = new THREE.Group(), body = pivot(0, 0.42, 0, root);
  const skin = isCat ? fur : TX.pink, head = pivot(0, 0.2, 0.48, body), legs = [], tail = pivot(0, 0.08, -0.4, body), eye = (x, y, z, a, b) => { const e = new THREE.Mesh(egg(a, b, 0.03, 6, 4), mat(TX.plain, isCat ? 0xc8ff40 : 0xff3020, { emissive: isCat ? 0x9ad020 : 0xe01808 })); e.position.set(x, y, z); head.add(e); return e; };
  if (isCat) {
    part(loft([[-0.45, 0.07, 0.07, 0.04], [-0.38, 0.17, 0.17, 0.02], [-0.15, 0.2, 0.19], [0.1, 0.19, 0.19, 0.01], [0.28, 0.19, 0.2, 0.03], [0.4, 0.13, 0.15, 0.09], [0.48, 0.08, 0.09, 0.13]], 9), fur, 0, 0, 0, body);
    part(egg(0.215, 0.185, 0.185, 9, 6), fur, 0, 0.02, 0, head); for (const s of [-1, 1]) { part(egg(0.075, 0.055, 0.06, 6, 4), TX.white, s * 0.05, -0.06, 0.165, head); part(loft([[-0.05, 0.085, 0.045], [0.06, 0.06, 0.03], [0.17, 0.012, 0.01]], 6, 'y'), fur, s * 0.13, 0.17, -0.01, head).rotation.z = -s * 0.2; part(loft([[-0.02, 0.05, 0.02], [0.11, 0.015, 0.01]], 6, 'y'), TX.pink, s * 0.13, 0.17, 0.025, head).rotation.z = -s * 0.2; eye(s * 0.09, 0.045, 0.16, 0.055, 0.04).rotation.z = s * 0.35; part(egg(0.012, 0.036, 0.012, 5, 4), TX.cap, s * 0.088, 0.045, 0.19, head); }
    part(egg(0.03, 0.022, 0.025, 6, 4), TX.pink, 0, -0.025, 0.215, head);
    part(loft([[0.02, 0.05, 0.05], [-0.1, 0.05, 0.05, 0.06], [-0.2, 0.048, 0.048, 0.22], [-0.24, 0.05, 0.05, 0.4], [-0.33, 0.045, 0.045, 0.54], [-0.4, 0.02, 0.02, 0.56]].reverse(), 7), fur, 0, 0, 0, tail);
  } else {
    // one mean, hunched piece from rump to shoulders
    part(loft([[-0.5, 0.09, 0.09, 0.02], [-0.36, 0.225, 0.22, 0.01], [-0.1, 0.255, 0.265, 0.05], [0.2, 0.2, 0.21, 0.07], [0.46, 0.11, 0.12, 0.15]], 8), fur, 0, 0, 0, body);
    part(loft([[-0.14, 0.11, 0.11, 0.01], [-0.02, 0.18, 0.16, 0.02], [0.14, 0.13, 0.115, -0.02], [0.37, 0.04, 0.035, -0.07]], 8), fur, 0, 0, 0, head);
    part(egg(0.045, 0.038, 0.035, 5, 4), TX.pink, 0, -0.05, 0.385, head); for (const s of [-1, 1]) { const ear = (k, tex, z) => { const m = part(new THREE.CircleGeometry(k, 8).scale(1, 1.1, 1), tex, s * 0.165, 0.19, z, head); m.rotation.y = s * 0.35 + (z < -0.02 ? 3.14159 : 0); }; ear(0.12, fur, -0.03); ear(0.12, TX.pink, -0.012); eye(s * 0.1, 0.06, 0.115, 0.045, 0.045); part(egg(0.075, 0.024, 0.035, 4, 3), TX.furDark, s * 0.1, 0.11, 0.125, head).rotation.z = s * 0.5; part(CONE(0.018, 0.1, 3), TX.white, s * 0.02, -0.14, 0.34, head).rotation.x = 3.14159; }
    part(loft([[-0.78, 0.008, 0.008, 0.1], [-0.52, 0.025, 0.025, -0.03], [-0.24, 0.042, 0.042, -0.08], [0.02, 0.06, 0.06]], 5), TX.pink, 0, 0, 0, tail);
  }
  for (const x of [-0.15, 0.15]) for (const z of [-0.28, 0.28]) { const l = pivot(x, -0.1, z, body), k = z < 0 && !isCat ? 1.35 : 1; part(loft([[-0.3, 0.042, 0.045], [-0.17, 0.045, 0.05], [-0.04, 0.065 * k, 0.085 * k], [0.08, 0.035, 0.045]], 6, 'y'), fur, 0, 0, 0, l); part(egg(0.055, 0.035, 0.085, 5, 4), skin, 0, -0.292, 0.035, l); bake(l); legs.push(l); }
  bake(body); bake(head);
  root.scale.setScalar(size);
  return { root, body, head, legs, tail };
}
class Critter extends Enemy {
  constructor(type, x, z, y = 0) {
    super(x, y, z); this.cat = type === 'cat'; this.r = 0.45; this.h = 0.9; this.speed = this.cat ? 8.4 : 7.4;
    const m = quadruped(this.cat ? TX.catO : TX.rat, this.cat ? 1.3 : 1.05, this.cat); this.parts = m; this.model = m.root; World.group.add(m.root);
    this.goal = this.home.clone(); this.vy = 0;
  }
  think(dt) {
    const d = this.distToPlayer(), near = Math.abs(Player.pos.y - this.pos.y) < 3; let moving = 0;
    if (this.state === 'patrol') {
      if (Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z) < 0.5 || this.t > 3) { this.goal.set(this.home.x + rand(-4, 4), 0, this.home.z + rand(-4, 4)); this.t = 0; }
      this.face(this.goal.x, this.goal.z, dt, 6); this.walk(2, dt); moving = 0.4;
      if (d < 11 && near) { this.set('telegraph'); Sound.hiss(); }
    } else if (this.state === 'telegraph') {
      this.face(Player.pos.x, Player.pos.z, dt, 12); if (this.t > 0.45) this.set('attack');
    } else if (this.state === 'attack') {
      this.face(Player.pos.x, Player.pos.z, dt, this.cat ? 2.6 : 3.4); if (!this.walk(this.speed, dt)) this.set('cooldown'); moving = 1.4;
      if (this.t > 1.4) this.set('cooldown');
    } else if (this.t > 0.9) this.set(d < 13 && near ? 'telegraph' : 'patrol');
    this.anim += dt * moving * 14;
    this.parts.legs.forEach((l, i) => l.rotation.x = Math.sin(this.anim + (i % 3 ? Math.PI : 0)) * moving * 0.6);
    this.parts.body.position.y = this.state === 'telegraph' ? 0.3 + Math.sin(this.t * 60) * 0.02 : 0.42;
    this.parts.tail.rotation.y = Math.sin(Game.time * 6 + this.home.x) * 0.4;
  }
  bump() { if (this.state !== 'cooldown' && hurtPlayer(1, this.pos.x, this.pos.z)) this.set('cooldown'); }
}

class Bruiser extends Enemy {
  constructor(x, y, z) {
    super(x, y, z); this.r = 0.85; this.h = 2.7; this.hp = 3; this.invuln = 0;
    const m = humanoid(TX.flannel, TX.denim, TX.furDark, 1.35); this.parts = m; this.model = m.root; World.group.add(m.root);
    m.body.scale.set(1.45, 1, 1.45); m.head.scale.set(0.75, 1, 0.75);
    part(loft([[-0.04, 0.29, 0.19], [0.06, 0.325, 0.23, 0.02], [0.2, 0.335, 0.245, 0.035], [0.26, 0.33, 0.235, 0.03]], 10, 'y'), TX.denim, 0, 0, 0, m.body); part(loft([[0.2, 0.2, 0.06, 0.2], [0.34, 0.19, 0.05, 0.19], [0.5, 0.17, 0.04, 0.165], [0.53, 0.14, 0.02, 0.16]], 8, 'y'), TX.denim, 0, 0, 0, m.body);
    for (const s of [-1, 1]) { const b = part(loft([[0.48, 0.035, 0.02, 0.185], [0.66, 0.035, 0.02, 0.15], [0.76, 0.035, 0.02, 0.06], [0.72, 0.035, 0.02, -0.12]].slice(0, 3), 5, 'y'), TX.denim, s * 0.14, 0, 0.005, m.body); part(egg(0.03, 0.03, 0.02, 5, 4), TX.cheese, s * 0.14, 0.49, 0.212, m.body); }
    this.birds = pivot(0, 2.35, 0, m.root);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: 0xffe040 })); b.position.set(Math.cos(i * 2.09) * 0.55, 0, Math.sin(i * 2.09) * 0.55); this.birds.add(b); }
  }
  think(dt) {
    const p = this.parts, on = Player.pos.y > 12.5 && Math.abs(Player.pos.x) < 13 && Math.abs(Player.pos.z) < 13;
    this.invuln -= dt; let sw = 0, lean = 0, armX = 0;
    if (this.state === 'patrol') {
      this.face(Math.sin(Game.time * 0.5) * 3, Math.cos(Game.time * 0.5) * 3, dt, 3); this.walk(1.5, dt); this.clampArena(); sw = 0.4;
      if (on && this.t > 0.6) this.set('telegraph');
    } else if (this.state === 'telegraph') {
      this.face(Player.pos.x, Player.pos.z, dt, 9); lean = -0.3; armX = -2.6; sw = 1.1;
      if (this.t > 0.95) { this.set('attack'); Sound.longJump(); }
    } else if (this.state === 'attack') {
      lean = 0.55; armX = -1.5; sw = 1.2;
      for (const c of World.cans) if (c.live && Math.abs(c.y - this.pos.y) < 1 && Math.hypot(c.x - this.pos.x, c.z - this.pos.z) < 1.8) breakCan(c);   // smashes through
      this.walk(12.5, dt);
      if (this.clampArena()) { this.set('stunned'); Sound.crash(); Cam.shake = 0.35; puff(this.pos.x, this.pos.y + 0.5, this.pos.z, 0xc8b080, 12, 5); }
      else if (this.t > 3) this.set('cooldown');   // long enough to always reach the rim
    } else if (this.state === 'stunned') {
      lean = -0.55; armX = 0.6; if (this.t > 3) this.set('cooldown');
    } else if (this.state === 'reeling') {            // just took a hit: harmless while he recovers
      lean = -0.35 + Math.sin(this.t * 14) * 0.12; armX = 0.4; if (this.t > 2) this.set(on ? 'telegraph' : 'patrol');
    } else if (this.t > 1) this.set(on ? 'telegraph' : 'patrol');
    this.anim += dt * 9;
    p.legs[0].rotation.x = Math.sin(this.anim) * sw * 0.6; p.legs[1].rotation.x = -Math.sin(this.anim) * sw * 0.6;
    p.arms[0].rotation.x = p.arms[1].rotation.x = armX; p.arms[0].rotation.z = -0.3; p.arms[1].rotation.z = 0.3;
    p.body.rotation.x = lean;
    this.birds.visible = this.state === 'stunned'; this.birds.rotation.y += dt * 6;
    this.model.visible = !(this.invuln > 0 && Math.floor(Game.time * 16) % 2);
  }
  clampArena() {
    const L = 10.5, x = clamp(this.pos.x, -L, L), z = clamp(this.pos.z, -L, L), hit = x !== this.pos.x || z !== this.pos.z;
    this.pos.x = x; this.pos.z = z; return hit;
  }
  contact() {
    const P = Player;
    const d = this.distToPlayer(), dy = P.pos.y - this.pos.y;
    if (P.whipT > 0.08 && d < 2.8 && Math.abs(dy) < 2) { this.hit('whip'); return; }
    if (d > this.r + CFG.radius || dy > this.h + 0.1 || dy < -CFG.height) return;
    // while he is dizzy, stomps and dives count too
    if (this.state === 'stunned' && this.invuln <= 0 && (P.state === 'dive' || P.state === 'slide' || P.state === 'rollout' || (P.vel.y < -1 && dy > this.h * 0.45))) {
      const dx = P.pos.x - this.pos.x, dz = P.pos.z - this.pos.z, k = Math.hypot(dx, dz) || 1; this.hit('stomp');
      P.vel.set(dx / k * 6, 11, dz / k * 6); P.set('air'); P.jumpType = 'bounce'; P.airT = 0; return;
    }
    if (P.state === 'pound') { this.hit('pound'); P.vel.set(0, 12, 0); P.set('air'); P.jumpType = 'bounce'; return; }
    if (P.vel.y < -1 && dy > this.h * 0.6) { P.vel.y = 13; P.set('air'); P.jumpType = 'bounce'; P.airT = 0; Sound.stomp(); return; }
    this.bump();
  }
  bump() {
    if (this.state === 'stunned' || this.state === 'reeling') return pushAway(Player.pos, this.pos, this.r + CFG.radius);
    if (hurtPlayer(this.state === 'attack' ? 2 : 1, this.pos.x, this.pos.z) && this.state === 'attack') this.set('cooldown');
    else pushAway(Player.pos, this.pos, this.r + CFG.radius);
  }
  hit() {
    if (this.invuln > 0) return;
    if (this.state !== 'stunned') {                 // only open while stunned
      if (this.state !== 'reeling') HUD.toast('Make him charge into the rim first!', 1.8);
      this.invuln = 0.4; Sound.land();
      if (Player.whipT > 0) { const dx = Player.pos.x - this.pos.x, dz = Player.pos.z - this.pos.z, d = Math.hypot(dx, dz) || 1; Player.vel.set(dx / d * 8, 6, dz / d * 8); Player.set('air'); Player.jumpType = 'bounce'; Player.whipT = 0; }
      return;
    }
    this.hp--; this.invuln = 2; Sound.crash(); puff(this.pos.x, this.pos.y + 1.5, this.pos.z, 0xffe060, 14, 6);
    if (this.hp <= 0) { this.kill(); World.enemyStar(3, 0, 16, 0, 'The Bruiser is down!'); }
    else { this.set('reeling'); HUD.toast('BRUISER: ' + this.hp + ' HIT' + (this.hp > 1 ? 'S' : '') + ' LEFT'); }
  }
}

// The star thief: faster than a jog, leaps the sinkhole, catchable with long jumps, dives and shortcuts.
class Thief extends Enemy {
  constructor() {
    const path = [[10, 0, -26], [18, 0.5, -26], [27, 0.5, -26], [36, 0.5, -26], [44, 0, -26], [44, 0, -42], [27, 0, -43], [10, 0, -42]];
    super(10, 0, -26); this.path = path.map(p => new V3(...p)); this.i = 1; this.from = this.path[0]; this.u = 0; this.r = 0.55; this.h = 1.1; this.tired = 0;
    const m = quadruped(TX.furDark, 1.55, true); this.parts = m; this.model = m.root; World.group.add(m.root);
    part(BOX(0.44, 0.1, 0.3), TX.sole, 0, 0.05, 0.3, m.body);
    this.loot = starMesh(false); this.loot.scale.setScalar(0.32); this.loot.position.set(0, 0.5, 0); m.body.add(this.loot);
  }
  think(dt) {
    const d = this.distToPlayer(), to = this.path[this.i], from = this.from;
    if (this.state === 'patrol') { this.face(Player.pos.x, Player.pos.z, dt); if (d < 9 && Math.abs(Player.pos.y - this.pos.y) < 4) { this.set('telegraph'); Sound.hiss(); HUD.toast('STOP, THIEF!'); } }
    else if (this.state === 'telegraph') { if (this.t > 0.6) this.set('attack'); }
    else if (this.state === 'cooldown') { this.face(Player.pos.x, Player.pos.z, dt); if (d < 9 && this.t > 0.2) this.set('attack'); else if (d > 34) this.set('patrol'); }
    else {                                            // fleeing along the route
      const len = Math.max(0.1, Math.hypot(to.x - from.x, to.z - from.z));
      this.u = Math.min(1, this.u + dt * 9.6 / len);
      this.pos.lerpVectors(from, to, this.u);
      const leap = len > 6 && from.z === -26 && to.z === -26;
      if (leap) this.pos.y += Math.sin(this.u * Math.PI) * 2.6;
      this.yaw = Math.atan2(to.x - from.x, to.z - from.z);
      if (this.u >= 1) {
        this.from = to; this.i = (this.i + 1) % this.path.length; this.u = 0;
        if (d > 15) this.set('cooldown');             // stops to taunt
      }
      this.anim += dt * 18;
    }
    const run = this.state === 'attack';
    this.parts.legs.forEach((l, i) => l.rotation.x = run ? Math.sin(this.anim + (i % 2 ? Math.PI : 0)) * 0.8 : 0);
    this.parts.tail.rotation.y = Math.sin(Game.time * 9) * 0.5; this.loot.rotation.y += dt * 4;
    this.parts.body.position.y = this.state === 'cooldown' ? 0.42 + Math.abs(Math.sin(Game.time * 7)) * 0.25 : 0.42;
  }
  contact() {
    const P = Player, d = this.distToPlayer(), dy = P.pos.y - this.pos.y;
    if ((P.whipT > 0.08 && d < 2.3 && Math.abs(dy) < 1.8) || (d < this.r + CFG.radius + 0.15 && dy < this.h + 0.4 && dy > -1.5)) this.hit();
  }
  hit() {
    if (this.dead) return;
    this.dead = true; this.dieT = 0.35; this.loot.visible = false; Sound.stomp(); puff(this.pos.x, this.pos.y + 0.6, this.pos.z, 0xffe060, 14, 5);
    const overPit = groundAt(this.pos.x, this.pos.y + 1, this.pos.z, 0.3).h === -Infinity || this.pos.y > 1;
    World.enemyStar(4, overPit ? 27 : this.pos.x, overPit ? 2 : this.pos.y + 1.4, overPit ? -26 : this.pos.z, 'You got the lid back!');
  }
}

/* =========================== TITLE =================================== */
// Chunky 3D block letters, built from cubes and drawn in their own pass over the world.
const GLYPHS = {
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'], I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], 4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010']
};
const Title = {
  scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, 1, 200), rows: new THREE.Group(), letters: [], sel: 0, t: 0, prevX: 0,
  build() {
    const lamp = new THREE.DirectionalLight(0xffffff, 1.6); lamp.position.set(-4, 8, 10);
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.5), lamp, this.rows);
    const word = (text, y, size, colors) => {
      const width = text.length * 6 - 1;
      [...text].forEach((ch, i) => {
        if (ch === ' ') return;
        const fronts = [], backs = [];
        GLYPHS[ch].forEach((row, r) => [...row].forEach((v, c) => {
          if (v !== '1') return;
          const f = new THREE.BoxGeometry(1.02, 1.02, 1.3); f.translate(c - 2, 3 - r, 0); fronts.push(f);
          const o = new THREE.BoxGeometry(1.55, 1.55, 1.1); o.translate(c - 2, 3 - r, -0.55); backs.push(o);
        }));
        const col = colors[i % colors.length];
        const side = new THREE.MeshLambertMaterial({ color: new THREE.Color(col).multiplyScalar(0.5) });
        const face = new THREE.MeshLambertMaterial({ color: col, emissive: new THREE.Color(col).multiplyScalar(0.18) });
        const letter = new THREE.Group();
        letter.add(new THREE.Mesh(THREE.mergeGeometries(fronts.map(x => x.toNonIndexed())), face));
        // BoxGeometry faces run +x, -x, +y, -y, +z, -z; only +z gets the bright colour
        const fm = letter.children[0], per = 36; fm.geometry.clearGroups();
        for (let k = 0; k < fronts.length; k++) { fm.geometry.addGroup(k * per, 24, 1); fm.geometry.addGroup(k * per + 24, 6, 0); fm.geometry.addGroup(k * per + 30, 6, 1); }
        fm.material = [face, side];
        letter.add(new THREE.Mesh(THREE.mergeGeometries(backs), new THREE.MeshBasicMaterial({ color: 0x171022 })));
        letter.position.set((i * 6 + 2 - (width - 1) / 2) * size, y, 0); letter.scale.setScalar(size);
        this.rows.add(letter); this.letters.push({ m: letter, y, size });
      });
    };
    word('REGGIE', 7.2, 1.15, [0xffd428, 0xffa91f]);
    word('RACCOON 64', -1.2, 0.72, [0xff4a38, 0xff4a38, 0xff4a38, 0xff4a38, 0xff4a38, 0xff4a38, 0xff4a38, 0xff4a38, 0x46c8ff, 0x58d858]);
  },
  render(dt) {
    this.t += dt;
    const a = innerWidth / innerHeight; this.cam.aspect = a; this.cam.updateProjectionMatrix();
    // keep the logo (about 45 x 16 units) inside the top of the screen
    const tan = Math.tan(this.cam.fov * Math.PI / 360), dist = Math.max(17 / (0.46 * 2 * tan), 48 / (2 * tan * a));
    const half = dist * tan;
    this.cam.position.set(0, 0, dist);
    this.rows.position.y = half * 0.5 - 2.8;
    this.letters.forEach((l, i) => {
      const drop = Math.max(0, 1 - (this.t * 1.6 - i * 0.07));
      l.m.position.y = l.y + drop * drop * half * 2 + Math.sin(this.t * 2.2 - i * 0.5) * 0.28;
      l.m.rotation.y = Math.sin(this.t * 1.1 - i * 0.35) * 0.22;
      l.m.rotation.x = -0.08;
    });
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(this.scene, this.cam); renderer.autoClear = true;
  },
  // menu driven by stick, d-pad or arrow keys
  row: 0, col: 0, armed: -1, prevY: 0,
  files(on) {
    $('files').style.display = on ? 'flex' : 'none'; $('title').style.display = on ? 'none' : 'flex';
    this.row = +slot || 0; this.col = 0; this.armed = -1; if (on) this.drawFiles(); if (on && [0, 1, 2].some(i => !readSlot(i))) Opener.unpack();
  },
  drawFiles() {
    for (let i = 0; i < 3; i++) {
      const s = readSlot(i);
      $('file' + i).textContent = 'FILE ' + (i + 1) + '   ' + (s ? goalsIn(s) + ' / ' + GOALS + ' lids' : 'NEW GAME');
      $('erase' + i).textContent = this.armed === i ? 'SURE?' : 'ERASE';
      $('erase' + i).style.visibility = s ? 'visible' : 'hidden';
      $('file' + i).classList.toggle('sel', this.row === i && this.col === 0);
      $('erase' + i).classList.toggle('sel', this.row === i && this.col === 1);
    }
    $('filesback').classList.toggle('sel', this.row === 3);
  },
  pick(i) { const first = !readSlot(i); Dev.leave(); useSlot(i); if (first) { Game.lives = CFG.startLives; return Opener.start(true); } Opener.buf = {}; Game.lives = CFG.startLives; Game.load('hub'); Game.start(); },
  erase(i) {                                   // needs two presses
    if (this.armed === i) { eraseSlot(i); this.armed = -1; this.col = 0; } else this.armed = i;
    this.drawFiles();
  },
  filesInput(x, y) {
    if (y && y !== this.prevY) { this.row = (this.row + (y > 0 ? 3 : 1)) % 4; this.col = 0; this.armed = -1; this.drawFiles(); }
    if (x && x !== this.prevX && this.row < 3) { this.col = x > 0 && readSlot(this.row) ? 1 : 0; this.armed = -1; this.drawFiles(); }
    if (Input.pressed.crouch || Input.pressed.pause && !Input.pressed.start) this.files(false);
    else if (Input.pressed.jump || Input.pressed.start) { if (this.row === 3) this.files(false); else this.col ? this.erase(this.row) : this.pick(this.row); }
  },
  input() {
    const y = Math.abs(Input.moveY) > 0.5 ? Math.sign(Input.moveY) : 0;
    if ($('files').style.display === 'flex') {
      const fx = Math.abs(Input.moveX) > 0.5 ? Math.sign(Input.moveX) : 0;
      this.filesInput(fx, y); this.prevX = fx; this.prevY = y; return;
    }
    this.prevY = y;
    const open = $('how').style.display === 'flex', x = Math.abs(Input.moveX) > 0.5 ? Math.sign(Input.moveX) : 0;
    if (open) { if (Input.pressed.start || Input.pressed.jump || Input.pressed.crouch || Input.pressed.pause) this.how(false); }
    else {
      if (x && x !== this.prevX) this.select(clamp(this.sel + x, 0, 3));
      if (Input.pressed.start || Input.pressed.jump) [() => this.files(true), () => this.how(true), () => Opener.start(), () => Game.quit()][this.sel]();
    }
    this.prevX = x;
  },
  select(i) { this.sel = i; ['play', 'howbtn', 'storybtn', 'quitbtn'].forEach((n, k) => $(n).classList.toggle('sel', i === k)); },
  how(on) { $('how').style.display = on ? 'flex' : 'none'; $('title').style.display = on ? 'none' : 'flex'; },
  camera() {                                   // Reggie faces the lens under the logo
    Player.yaw = 0;
    const sway = Math.sin(Game.time * 0.35) * 0.9, z = World.spawn.z;
    camera.position.set(sway, 2.1, z + 5.3); camera.lookAt(0, 1.75, z);
  }
};

const PhoneApp = window.ReggieApp;      // set when the game runs inside its own app, which is full screen already
let wasFull = false;
function goFullScreen() {
  if (PhoneApp || document.fullscreenElement) return;
  try {
    const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    if (p) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
  } catch (e) {}
}
/* =========================== CAMERA ================================== */
const Cam = { yaw: Math.PI, pitch: 0.33, dist: 9, cur: 9, look: new V3(), shake: 0, idle: 9 };
// The camera looks after itself: always at a good height, always working its way round behind him.
function easyCamera(dt, sp) {
  const P = Player, busy = P.sk || P.state === 'swim' || P.state === 'fin' || P.state === 'flush' || P.jumpType === 'flush' || World.falling, stick = Math.hypot(Input.moveX, Input.moveY) > 0.1;
  Cam.still = stick || sp > 1 ? 0 : (Cam.still || 0) + dt;
  if (!busy) Cam.pitch += (0.38 - Cam.pitch) * Math.min(1, 1.8 * dt);
  // sine: running straight at the lens leaves it be, or he would run in circles. Once he stops it comes all the way round
  const d = angDiff(P.yaw, Cam.yaw), off = busy || Cam.idle < 0.5 || P.state === 'pole' || P.state === 'handstand' || (World.boss && World.boss.awake), want = off ? 0 : sp > 2 ? Math.sin(d) * 1.05 : Cam.still > 0.5 ? clamp(d * 1.6, -1.5, 1.5) : 0;
  Cam.turn = (Cam.turn || 0) + (want - (Cam.turn || 0)) * Math.min(1, 5 * dt); if (off) Cam.turn = 0; Cam.yaw += Cam.turn * dt;
}
function updateCamera(dt, snap) {
  const P = Player;
  if (Dev.cam && Dev.camera(dt)) return;
  if (Game.state === 'finale') return finaleCamera(dt);
  if (P.state === 'dead') return deathCamera(dt);
  if (Game.state === 'unlock') return unlockCamera(dt); if (Game.state === 'ride') return Dusk.rideCamera(dt);
  if (Game.state === 'star') {
    const k = 1 - Math.exp(-3 * dt), a = P.yaw;
    const goal = new V3(P.pos.x + Math.sin(a) * 4, P.pos.y + 1.7, P.pos.z + Math.cos(a) * 4);
    camera.position.lerp(goal, k); Cam.look.lerp(new V3(P.pos.x, P.pos.y + 1.4, P.pos.z), k); camera.lookAt(Cam.look); return;
  }
  const turn = [0, 0.55, 0.75, 1, 1.35, 1.75][Opt.speed], tilt = Opt.flip ? -turn : turn; if (Opt.easy) Input.mx = Input.my = 0;
  const manual = Math.abs(Input.camX) > 0.01 || Math.abs(Input.camY) > 0.01 || Input.mx || Input.my;
  Cam.idle = manual ? 0 : Cam.idle + dt;
  Cam.yaw -= (Input.camX * 2.6 * dt + Input.mx * 0.0032) * turn;
  Cam.pitch = clamp(Cam.pitch + (Input.camY * 1.6 * dt + Input.my * 0.0026) * tilt, -0.15, Math.max(1.25, Cam.pitch - 2.5 * dt));
  Input.mx = Input.my = 0;
  // drift gently behind Reggie, never while running toward the lens
  const sp = Math.hypot(P.vel.x, P.vel.z);
  if (Opt.easy) easyCamera(dt, sp);
  else if (Cam.idle > 1.5 && sp > 3 && P.state === 'ground') {
    const d = angDiff(P.yaw, Cam.yaw);
    if (Math.abs(d) < 2.3) Cam.yaw += d * 0.7 * dt;
  }
  if ((P.state === 'swim' || P.state === 'fin') && Cam.idle > 0.7) {               // stay behind him, since the stick steers his nose
    Cam.yaw += angDiff(P.yaw, Cam.yaw) * Math.min(1, 2.6 * dt);
    Cam.pitch += ((P.under ? 0.16 - P.pitch * 0.55 : 0.3) - Cam.pitch) * Math.min(1, 2 * dt);
  }
  if (P.state === 'flush' || (P.jumpType === 'flush' && World.level === 2)) { Cam.yaw += angDiff(Math.atan2(P.vel.x, P.vel.z), Cam.yaw) * Math.min(1, 3.4 * dt); Cam.pitch += (0.36 - Cam.pitch) * Math.min(1, 2 * dt); }
  if (P.sk) skateCamera(dt);
  if (World.boss && World.boss.awake && Cam.idle > 0.8) { const b = World.boss.pos; Cam.yaw += angDiff(Math.atan2(b.x - P.pos.x, b.z - P.pos.z), Cam.yaw) * Math.min(1, 1.8 * dt); }
  if (Cam.lead && !(P.sk && P.sk.over)) { const k = Math.exp(-6 * dt); Cam.lead = Math.hypot(...Cam.lead) < 0.02 || snap ? null : [Cam.lead[0] * k, Cam.lead[1] * k]; }
  const tgt = new V3(P.pos.x + (Cam.lead ? Cam.lead[0] : 0), P.pos.y + 1.4, P.pos.z + (Cam.lead ? Cam.lead[1] : 0));
  if (snap) Cam.look.copy(tgt);
  else {
    const k = 1 - Math.exp(-14 * dt);
    Cam.look.x = lerp(Cam.look.x, tgt.x, k); Cam.look.z = lerp(Cam.look.z, tgt.z, k);
    Cam.look.y = lerp(Cam.look.y, tgt.y, 1 - Math.exp(-(P.sk && P.sk.pipe ? 14 : P.state === 'ground' ? 7 : 4.5) * dt));
    Cam.look.y = clamp(Cam.look.y, tgt.y - 2.2, tgt.y + 2.2);
  }
  const cp = Math.cos(Cam.pitch);
  const off = new V3(-Math.sin(Cam.yaw) * cp, Math.sin(Cam.pitch), -Math.cos(Cam.yaw) * cp);
  if (!P.sk) Cam.back = rabidCam(dt);
  const reach = P.state === 'limp' ? 4.6 : Cam.dist + (Cam.back || 0), want = Cam.look.clone().addScaledVector(off, reach);
  const free = Math.max(2.2, rayBlocked(Cam.look, want, true) * reach - 0.4);
  Cam.cur = snap || free < Cam.cur ? free : lerp(Cam.cur, free, 1 - Math.exp(-4 * dt));
  camera.position.copy(Cam.look).addScaledVector(off, Cam.cur);
  if (World.terrain) camera.position.y = Math.max(camera.position.y, (World.day ? terrainAt : World.terrain)(camera.position.x, camera.position.z) + 0.6);
  if (World.lava !== undefined) camera.position.y = Math.max(camera.position.y, World.lava + 0.8);
  { const w = waterAt(camera.position.x, camera.position.z); if (w && Math.abs(camera.position.y - w.y) < 0.35) camera.position.y = w.y + (P.under ? -0.35 : 0.35); }  // never split the surface
  if (Cam.shake > 0) { Cam.shake -= dt; camera.position.x += rand(-1, 1) * Cam.shake * 0.5; camera.position.y += rand(-1, 1) * Cam.shake * 0.5; }
  camera.lookAt(Cam.look);
}

/* ======================== HUD & GAME LOOP ============================ */
const $ = id => document.getElementById(id);
const HUD = {
  toastT: 0, last: '',
  init() { Mood8.init(); },
  hurt() { const d = $('dialwrap'); d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); $('flash').style.opacity = 0.55; Mood8.ouch = 0.6; },
  trick: false, trickText(msg, t) { this.toast(msg, t); this.trick = true; },
  toast(msg, t = 2.2) { this.trick = false; $('toast').textContent = msg; $('toast').style.opacity = 1; this.toastT = t; },
  update(dt) {
    Mood8.update(dt); this.toastT -= dt; if (this.toastT <= 0) $('toast').style.opacity = 0;
    $('flash').style.opacity = Math.max(0, parseFloat($('flash').style.opacity || 0) - dt * 2);
    const H = Player.health, inLevel = Game.where !== 'hub', riding = !!Player.sk, sewer = World.level === 2, snow = World.level === 3;
    $('dialwrap').style.filter = Player.under && H <= 2 && Game.time % 0.5 < 0.25 ? 'brightness(1.9)' : '';
    const key = [H, Game.lives, World.capCount, World.sliceCount, World.level, World.valves.filter(v => v.on).length, snow && World.gemCount, stars.join(), inLevel, riding, Input.pad].join('|');
    if (key === this.last) return; this.last = key;
    $('lives').textContent = 'x ' + Game.lives;
    const two = n => String(n).padStart(2, '0');
    $('caps').textContent = 'x ' + two(World.capCount);
    $('pie').textContent = snow ? World.gemCount + '/5' : sewer ? World.valves.filter(v => v.on).length + '/3' : World.sliceCount + '/8'; $('pie').previousElementSibling.textContent = snow ? '◆' : sewer ? '⊕' : World.level === 6 ? '●' : '▼'; $('pie').previousElementSibling.style.color = snow ? '#ff7ad0' : World.level === 5 ? '#ff5a18' : World.level === 6 ? '#b48cff' : '';
    $('pierow').style.display = inLevel && World.level < 7 ? '' : 'none'; $('caprow').style.display = inLevel || riding || World.capCount >= 50 ? '' : 'none';      // on the street he has to get halfway before he learns that somebody is counting
    $('starcount').textContent = 'x ' + two(stars.filter(Boolean).length);
  }
};

const Game = {
  state: 'boot', where: 'hub', time: 0, lives: CFG.startLives, t: 0, pendingStar: null, fresh: [], freshT: 0,      // fresh: gates his last lid opened, waiting for him to get home and see it
  load(where, title) {
    Dusk.before(where, title);
    const fade = $('fade'), slow = where === 'bay' || where === 'castle' || Wipe.pale; fade.style.background = slow ? '#fff' : ''; fade.style.transition = 'none'; fade.style.opacity = 1; void fade.offsetWidth; fade.style.transition = slow ? 'opacity 1.6s' : 'opacity .55s'; fade.style.opacity = 0;
    if (World) {
      const keep = new Set([...Object.values(TX), haloTex, fireTex]); scene.remove(World.group);
      World.group.traverse(o => {
        if (o.geometry && !o.geometry.userData.keep && o.geometry !== capGeo && o.geometry !== canBodyGeo && o.geometry !== blob.geometry) o.geometry.dispose();
        if (o.isInstancedMesh) o.dispose();
        for (const m of o.material ? [].concat(o.material) : []) if (m.map && !keep.has(m.map)) m.map.dispose();      // signs and other one-off pictures
      });
    }
    where === 'hub' ? buildHub() : where === 'sewer' ? buildSewer() : where === 'snow' ? buildSnow() : where === 'dump' ? buildDump() : where === 'diner' ? buildDiner() : where === 'bay' ? buildBay() : where === 'cave' ? buildCave() : where === 'cellar' ? buildCellar() : where === 'factory' ? buildFactory() : where === 'skate' ? buildPark() : where === 'castle' ? buildCastle() : where === 'van' ? buildVan() : buildLevel();
    RABID.time = where === 'factory' ? PF.buzz : BAR * 11; wandCans(where); if (Player.sk) unmount(); this.where = where; scene.add(World.group); setMood(World.day);
    World.enemyStar = (i, x, y, z, msg) => { addStar(i, x, y, z); World.stars[World.stars.length - 1].delay = 0.9; Sound.appear(); HUD.toast(msg + ' Grab the golden lid!', 3); };
    $('boss').style.display = 'none'; Player.reset(World.spawn, World.spawnYaw); Player.health = CFG.maxHealth;
    Cam.yaw = World.spawnYaw; Cam.pitch = 0.33; if (World.arrive) World.arrive(); updateCamera(0.016, true);
    this.pendingStar = null; HUD.last = ''; Dusk.after(); this.warm();
  },
  // Everything in the level is drawn once, in view or not, while the screen is still dark: a thing seen for the first time costs a moment, and this is the time for it
  warm() {
    const off = []; scene.traverse(o => { if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && o.frustumCulled) { o.frustumCulled = false; off.push(o); } });
    renderer.compile(scene, camera); renderer.render(scene, camera); for (const o of off) o.frustumCulled = true;
  },
  start() {
    goFullScreen(); Sound.init(); $('how').style.display = 'none'; $('files').style.display = 'none'; Player.yaw = World.spawnYaw; $('title').style.display = 'none'; $('hud').style.display = ''; Cam.yaw = World.spawnYaw; Cam.idle = 9; this.state = 'play'; Input.pressed = {}; lockPointer();
    HUD.toast(World.dark ? 'It is still dark. That van is still running.' : 'Something is glowing by the old rental', 4);
  },
  pause(on) {
    this.state = on ? 'pause' : 'play';
    if (on) { Menu.open(); if (document.pointerLockElement) document.exitPointerLock(); }
    else { Menu.go(''); lockPointer(); }
  },
  toTitle() {
    Menu.go(''); this.state = 'title'; this.fresh = []; this.load('hub', true);       // not by way of pause(false): that asks for the mouse, and the answer comes too late to hand it back
    $('hud').style.display = 'none'; $('toast').style.opacity = 0; $('title').style.display = 'flex'; Title.t = 0;
    if (document.pointerLockElement) document.exitPointerLock();
  },
  // Nothing to lose: everything he wins is saved as he wins it. A page may only close itself if it was opened as an app, so there is a goodbye picture for when it can not
  quit() {
    if (this.state === 'pause') { Menu.go(''); this.toTitle(); } Dev.leave(); if (slot === 'D') useSlot(0); this.state = 'off'; $('title').style.display = 'none'; $('bye').style.display = 'flex'; Input.pressed = {}; if (Sound.ctx) Sound.ctx.suspend();
    if (PhoneApp) return PhoneApp.quit(); const shut = () => { try { window.close(); } catch (e) {} }; if (document.fullscreenElement) document.exitFullscreen().then(shut, shut); else shut();
  },
  wakeUp() { $('bye').style.display = 'none'; this.toTitle(); Sound.init(); goFullScreen(); Input.pressed = {}; },
  die(fell) {
    if (this.state !== 'play') return; if (Dev.god && !Dev.fate) return Dev.rescue(fell);
    this.state = 'dead'; this.t = 0; this.lives--; Sound.die(); Player.health = 0; HUD.last = ''; this.wait = beginDeath(fell) + (this.lives <= 0 ? 0.9 : 0);
    $('big').textContent = this.lives <= 0 ? 'GAME OVER' : fell === 'drown' ? 'GLUB GLUB!' : fell === 'lava' ? 'WELL DONE!' : fell === 'void' ? World.level === 11 ? 'LOOK OUT BELOW!' : 'LIGHTS OUT!' : fell ? 'SPLOOSH!' : 'OUCH!';
    $('sub').textContent = '';
    $('banner').style.display = 'flex'; $('banner').classList.add('low');
  },
  getStar(s) {
    s.live = false; const P = Player;
    this.state = 'star'; this.t = 0; const before = starCount(); stars[s.i] = true; this.fresh = [...new Set([...this.fresh, ...newlyOpen(s.i, before)])]; this.freshT = 0; saveStars(); Sound.fanfare(); HUD.last = '';
    P.vel.set(0, 0, 0); P.set('star'); P.whipT = 0; P.jumpType = ''; P.invuln = 0;
    if (s.i === PK.lid) P.pos.set(PK.pipe.x + PK.pipe.flat + PK.pipe.R + 3, PK.pipe.R, P.pos.z);      // up on the deck, where there is room to dance
    const g = groundAt(P.pos.x, P.pos.y, P.pos.z).h; if (g > -Infinity && !World.frozen && !(World.level === 6 && P.pos.y < -1.2)) P.pos.y = World.level === 3 && P.pos.y > -2 ? Math.max(g, -0.6) : g;
    P.yaw = Math.atan2(camera.position.x - P.pos.x, camera.position.z - P.pos.z);
    this.pendingStar = s; { const b = s.m.getObjectByName('beam'); if (b) b.visible = false; }
    $('big').textContent = 'YOU GOT A LID!'; $('sub').textContent = STAR_NAMES[s.i]; $('banner').style.display = 'flex'; $('banner').classList.add('low');
  },
  endBanner() { $('banner').style.display = 'none'; $('banner').classList.remove('low'); },

  step(dt) {
    this.time += dt; if (Dev.on) Dev.guard();
    const P = Player;
    if (this.state === 'finale') { stepFinale(dt); return this.effects(dt); }
    if (!World.frozen) for (const m of World.movers) m.update(this.time);
    if (this.state === 'trip') { stepTrip(dt); return this.effects(dt); }
    if (this.state === 'ride') { Dusk.ride(dt); return this.effects(dt); }
    if (this.state === 'unlock') { stepUnlock(dt); return this.effects(dt); }
    if (this.state === 'play') {
      const old = World.stars.find(s => s.live && stars[s.i] && s.m.position.distanceTo(new V3(P.pos.x, P.pos.y + 0.9, P.pos.z)) < 2.2);
      if (old) {
        if (Input.pressed.attack) { Input.pressed.attack = false; this.getStar(old); return; }
        HUD.toast('Press ' + (Input.pad ? 'X' : 'E') + ' to leave with this lid', 0.15);
      }
      updatePlayer(dt, Cam.yaw);
      if (this.state !== 'play') return;
      for (const e of World.enemies) { if (World.awake && !World.awake(e)) { e.model.visible = false; e.shadow(); continue; } const d = e.distToPlayer(); e.model.visible = d < (e.seen ? e.seen : World.level === 2 ? 48 : World.level >= 3 ? 80 : 62) && !(e.dead && e.dieT <= 0); if (d < (e.seen || 60)) e.update(dt); e.shadow(); }
      this.cans(); updateCapPhysics(dt);
      this.collect();
      this.doorCd -= dt; tryUnlock();
      for (const d of World.gates) {
        const dist = Math.hypot(P.pos.x - d.x, P.pos.z - d.z), have = starCount();
        if (World.dark) { const L = d.lock ? d.lock.at : d; if (this.doorCd <= 0 && Math.hypot(P.pos.x - L.x, P.pos.z - L.z) < (d.lock ? d.lock.r : 3.4) && Math.abs(P.pos.y - L.y) < 7) { this.doorCd = 4; Sound.plink(); lockedToast(d.level); } }
        else if (d.lock && d.lock.shut && d.enter !== 'vend') {     // not enough lids yet
          const L = d.lock; if (this.doorCd <= 0 && Math.hypot(P.pos.x - L.at.x, P.pos.z - L.at.z) < L.r && Math.abs(P.pos.y - L.at.y) < L.r + 2) { this.doorCd = 4; Sound.plink(); lockedToast(d.level); }
        } else if (d.enter === 'walk') {                              // into the knocked-over can
          if (Math.abs(P.pos.x - d.x) < 1.4 && P.pos.z < d.z - 0.9 && P.pos.z > d.z - 4 && P.pos.y < 2) { Sound.appear(); this.load('level'); HUD.toast('Six golden lids are hiding here. Pause to see them.', 4); break; }
        } else if (d.enter === 'fridge') {                     // into the cold
          if (Math.abs(P.pos.x - d.x) < 1.5 && P.pos.z < d.z - 0.7 && P.pos.z > d.z - 4 && P.pos.y < 3) { Sound.appear(); this.load('snow'); HUD.toast('A whole snow globe in the fridge! Pause to see the six golden lids.', 4); break; }
        } else if (d.enter === 'truck') {                      // up the ramp into the garbage
          if (Math.abs(P.pos.x - d.x) < 3.4 && P.pos.z < d.z - 7.2 && P.pos.z > d.z - 12 && P.pos.y > 1 && P.pos.y < 9) { Sound.appear(); this.load('dump'); HUD.toast('Ewww. The city dump! Pause to see the six golden lids.', 4); break; }
        } else if (d.enter === 'grill') {                      // into the coals
          if (Math.hypot(P.pos.x - d.gx, P.pos.z - d.gz) < 2.9 && P.pos.y > 4.8 && P.pos.y < 6.6) { Sound.appear(); this.load('diner'); HUD.toast("Dante's Diner. Eat here, burn forever! Pause to see the six golden lids.", 4); break; }
        } else if (d.enter === 'cave') {                       // past the bars and into the dark
          const [a, b] = caveLocal(P.pos.x, P.pos.z); if (Math.abs(a) < 9 && b < -16 && b > -24 && P.pos.y < d.y + 8) { Sound.appear(); this.load('cave'); HUD.toast('The Undercroft. Light grey breaks. Pause to see the six golden lids.', 4); break; }
        } else if (d.enter === 'window') {                     // through the broken glass
          if (Math.abs(P.pos.z - d.z) < 2.4 && Math.abs(P.pos.x - CE.win.x) < 1.35 && P.pos.y < 2.2 && P.vel.x > 0.5 && ['ground', 'air', 'dive', 'slide', 'rollout'].includes(P.state)) { Sound.appear(); Sound.plink(); this.load('cellar'); HUD.toast('Something is squeaking down here. Smash the blue can!', 4); break; }
        } else if (d.enter === 'drain') {                      // ducks into the gutter
          if (P.pos.x < d.x - 0.5 && P.pos.x > d.x - 3.5 && Math.abs(P.pos.z - d.z) < 2.6 && P.pos.y < 1.5) { Sound.appear(); this.load('skate'); break; }
        } else if (d.enter === 'vend') {                       // a good whack and in through the slot
          if (slotFlip(d)) { Sound.appear(); this.load('factory'); HUD.toast('The Pop Factory! Mind the presses.', 4); break; }
        } else if (d.enter === 'drop') {                       // down the manhole
          if (dist < 1.95 && P.pos.y < -0.15) {
            const k = Math.min(1, 1.35 / (dist || 1)); P.pos.x = d.x + (P.pos.x - d.x) * k; P.pos.z = d.z + (P.pos.z - d.z) * k;
            if (P.pos.y < -3) { Sound.appear(); this.load('sewer'); HUD.toast('Down the drain! Pause to see the six golden lids.', 4); break; }
          }
        } else if (dist < d.r + 1.4 && Math.abs(P.pos.y - d.y) < 2 && this.doorCd <= 0) {
          this.doorCd = 3; Sound.land();
          HUD.toast(have < d.need ? 'Need ' + d.need + ' golden lids. You have ' + have + '.' : 'You have enough lids! This house opens in a later update.', 2.8);
        }
      }
    } else if (this.state === 'dead') {
      this.t += dt; stepDeath(dt);
      if (Dev.fate && this.t > this.wait && !Wipe.on) Wipe.go(() => { this.endBanner(); Dev.revive(); });
      if (this.t > this.wait && !Wipe.on) Wipe.go(() => { this.endBanner(); if (this.lives > 0) return this.comeRound(); this.state = 'over'; this.over = true; Sound.gameOver(); Menu.go('over'); return 'stay'; });
    } else if (this.state === 'star') {
      this.t += dt;
      const s = this.pendingStar;
      s.m.position.set(P.pos.x, P.pos.y + 2.5, P.pos.z); s.m.scale.setScalar(0.55); s.m.rotation.y += dt * 5;
      if (this.t > 3.6 && !World.level) { this.endBanner(); this.state = 'play'; World.group.remove(s.m); P.set(waterAt(P.pos.x, P.pos.z) ? 'swim' : 'air'); P.jumpType = 'fall'; HUD.toast('That one was not on any list.', 4); }      // won on the street: he is home already
      else if (this.t > 3.6 && !Wipe.on) Wipe.go(() => { const lv = World.level; this.endBanner(); this.state = 'play'; this.load('hub'); this.noFade(); this.arrive('star', lv); HUD.toast(Dusk.dawn ? 'Morning. An actual, honest to god morning. The van is still here, though.' : Dusk.hello() ? 'Lid saved! ...Was it always this dark?' : goalsIn(stars) === GOALS ? 'ALL ' + GOALS + ' LIDS! Legend.' : lv === 8 ? 'The chains are off! Blue wand cans open everywhere. And something down the road just lit up green.' : lv === 9 ? 'Factory closed. Nobody is drinking that stuff but you.' : lv === 11 ? 'Lid saved! And a fresh jetpack for the way down.' : starsIn(lv) === 6 ? 'All 6 lids in this level!' : 'Lid saved!', 4); });
    }
    stepSkate(dt, this.state === 'play');
    bossFight(dt, this.state === 'play');
    if (World.level === 1) stepRepo(dt, this.state === 'play');
    if (World.level === 2) { stepSewer(dt, this.state === 'play'); stepRace(dt, this.state === 'play'); }
    if (World.level === 3) stepSnow(dt, this.state === 'play');
    if (World.level === 4) stepDump(dt, this.state === 'play');
    if (World.level === 5 && !World.frozen) stepDiner(dt, this.state === 'play');
    if (World.level === 6) stepBay(dt, this.state === 'play');
    if (World.level === 7) stepCave(dt, this.state === 'play');
    if (World.level === 8) stepCellar();
    if (World.level === 9) stepFactory(dt, this.state === 'play');
    if (World.level === 11) stepCastle(dt, this.state === 'play');
    if (World.level === 12) stepVan(this.state === 'play');
    Dusk.step(dt, this.state === 'play');
    if (World.sinking) stepSinking(dt);
    // pellets
    for (let i = World.pellets.length - 1; i >= 0; i--) {
      const b = World.pellets[i]; b.life -= dt;
      const next = b.m.position.clone().addScaledVector(b.v, dt);
      let gone = b.life <= 0 || rayBlocked(b.m.position, next) < 1 || next.y < terrainAt(next.x, next.z);
      b.m.position.copy(next);
      const dy = next.y - P.pos.y, top = P.crouching || P.state === 'slide' ? 0.8 : 1.6;
      if (!gone && this.state === 'play' && dy > 0 && dy < top && Math.hypot(next.x - P.pos.x, next.z - P.pos.z) < 0.55) { hurtPlayer(1, next.x - b.v.x, next.z - b.v.z); gone = true; }
      if (gone) { drop(b.m); World.pellets.splice(i, 1); }
    }
    this.effects(dt);
  },
  effects(dt) {
    for (let i = World.effects.length - 1; i >= 0; i--) {
      const f = World.effects[i]; f.life -= dt;
      if (f.ring) { const s = 1 + (0.4 - f.life) * 7; f.m.scale.set(s, s, 1); f.m.material.opacity = Math.max(0, f.life * 2.5); }
      else if (f.glow) { const k = f.life / f.full; f.m.material.opacity = Math.max(0, k); f.m.scale.setScalar(f.glow * (1.25 - k * 0.6)); f.m.position.addScaledVector(f.v, dt); }
      else { f.v.y -= f.gravity * dt; f.m.position.addScaledVector(f.v, dt); f.m.scale.setScalar(Math.max(0.05, f.life * 2)); }
      if (f.life <= 0) { drop(f.m); World.effects.splice(i, 1); }
    }
  },
  doorCd: 0,
  // after a death: back on the street, by whatever way he was thrown out
  comeRound() {
    const lv = World.level || 1, how = Player.fate && Player.fate.kind, water = how === 'drown' || how === 'freeze' || lv === 6;      // the bay has no way in that he could be thrown out of, so it is always the water
    const over = this.over; this.over = false; if (over && (lv === 12 || World.dark)) Dusk.lose(); else if (World.level && lv !== 12) Dusk.carried(); const day = over && (lv === 12 || World.dark) && !stars[PD.lid]; this.state = 'play'; this.load('hub'); this.noFade(); if (day) Dusk.wake(); else if (lv === 12) Dusk.spit(how === 'void' ? 'sky' : 'died'); else if (World.dark) Dusk.passOut(); else if (water) spatOut(); else this.arrive('died', lv);
  },
  goHome() { const lv = World.level || 1; this.state = 'leave'; Wipe.go(() => { this.state = 'play'; this.load('hub'); this.noFade(); this.arrive('walk', lv); }); },
  noFade() { const f = $('fade'); if (Wipe.pale) { f.style.background = '#fff'; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity 1.4s'; f.style.opacity = 0; return; } f.style.transition = 'none'; f.style.opacity = 0; },      // the lid is over the picture already
  // put Reggie outside the level's front door: jumping out, thrown out, or just stepping out
  arrive(kind, level = 1) {
    if (kind === 'star' && level === 6) return leapOut();
    if (level === 12) return Dusk.dawn ? Dusk.wake(true) : Dusk.spit(kind === 'star' ? 'star' : '');
    if (level === 11) return skyHome(kind);
    if (level === 6) return this.washUp(RES_BANK);          // nobody ever sees where he comes out
    const d = World.gates.find(g => g.level === level), n = { x: d.n[0], z: d.n[1] }, P = Player, walk = kind === 'walk', out = walk ? 5 : level === 2 ? 0 : 0.4;
    const x = d.x + n.x * out, z = d.z + n.z * out;
    P.reset(new V3(x, walk ? Math.max(0, terrainAt(x, z)) : level === 7 ? terrainAt(x, z) + 1.5 : level === 9 ? 1.6 : 0.4, z), Math.atan2(n.x, n.z));
    if (kind === 'star') { P.set('eject'); P.vel.set(n.x * 7, level === 2 ? 15 : level === 9 ? 14 : 11.5, n.z * 7); Sound.triple(); }
    if (level === 9 && !walk) { puff(d.x, 2.8, d.z, 0x9cff20, 24, 9); Sound.noise(0.4, 5200, 0.4); }
    if (kind === 'died') { P.set('ragdoll'); P.vel.set(n.x * (level === 7 ? 15 : 10), level === 7 ? 11 : 8, n.z * (level === 7 ? 15 : 10)); P.bounced = false; P.tossed = true; Sound.hurt(); }
    Cam.yaw = Math.atan2(-n.x, -n.z); Cam.pitch = 0.3; Cam.idle = 0; updateCamera(0.016, true);
  },
  // washed up on the bank, coughing up water
  washUp(bank) {
    const P = Player; P.reset(new V3(bank[0], terrainAt(...bank), bank[1]), 0); P.set('getup'); Cam.yaw = Math.PI; Cam.pitch = 0.35; Cam.idle = 0; updateCamera(0.016, true);
    Sound.splash(); Sound.gasp(); puff(P.pos.x, P.pos.y + 0.6, P.pos.z, 0xbfeaff, 12, 4);
  },
  cans() {
    const P = Player;
    for (const c of World.cans) {
      if (!c.live) continue;
      const d = Math.hypot(P.pos.x - c.x, P.pos.z - c.z), dy = P.pos.y - c.y;
      if (d > 2.6 || dy < -1.2 || dy > 1.8) continue;
      const diving = P.state === 'dive' || P.state === 'slide' || P.state === 'rollout';
      if ((P.whipT > 0.08 && d < 2.3) || (P.rabid > 0 && d < 1.5)) breakCan(c);
      else if (diving && d < 1.35) breakCan(c);
      else if (d < 1 && dy > 0.6 && (P.state === 'pound' || P.vel.y < -1)) {
        breakCan(c); if (P.state === 'air') { P.vel.y = Input.jumpHeld ? 13 : 9; P.jumpType = 'bounce'; }
      }
    }
  },
  collect() {
    const P = Player, near = (p, r) => Math.abs(p.x - P.pos.x) < r && Math.abs(p.z - P.pos.z) < r && p.y - P.pos.y > -0.6 && p.y - P.pos.y < 2.1;
    for (const c of World.caps) if (c.live && !(c.wait > 0) && near(c.m.position, 0.9)) {
      c.live = false; c.m.visible = false; Sound.cap(); if (!c.free) World.capCount++; P.health = Math.min(CFG.maxHealth, P.health + 1);
      if (c.free) continue;                                 // endless tricks do not count toward the hundred
      if (World.capCount === 100) hundredCaps();
    }
    for (const c of World.slices) if (c.live && near(c.m.position, World.level === 6 ? 1.6 : 1.1)) {
      c.live = false; c.m.visible = false; World.sliceCount++; Sound.slice(); HUD.toast((World.level === 6 ? 'BLACK PEARL ' : World.level === 5 ? 'HELL PEPPER ' : 'PIZZA ') + World.sliceCount + '/8', 1.5);
      if (World.sliceCount === 8) World.level === 6 ? World.enemyStar(29, P.pos.x, P.pos.y + 3.2, P.pos.z, 'All 8 pearls!') : World.level === 5 ? starAtHand(20, 'All 8 peppers! Hot, hot, hot!') : World.enemyStar(World.level === 4 ? 15 : 2, P.pos.x, P.pos.y + 3.2, P.pos.z, 'Whole pie!');
    }
    for (const s of World.stars) if (s.live && !stars[s.i] && !(s.delay > 0) && s.m.position.distanceTo(new V3(P.pos.x, P.pos.y + 0.9, P.pos.z)) < 1.7) { this.getStar(s); break; }
  }
};

function spin(dt) {
  const t = Game.time;
  const px = Player.pos.x, pz = Player.pos.z;
  for (const c of World.caps) if (c.live) c.m.rotation.y += dt * 4;
  drawCaps(px, pz);
  for (const c of World.cans) if (c.live) c.g.visible = Math.abs(c.x - px) < 85 && Math.abs(c.z - pz) < 85;
  glowMat.opacity = 0.45 + Math.sin(t * 3.4) * 0.3; canMat.emissive.setScalar(0.12 + Math.sin(t * 3.4) * 0.09); glowCans(t);
  for (const c of World.slices) { c.m.rotation.y += dt * 2; }
  for (const s of World.stars) if (s.live) { s.delay -= dt; s.m.rotation.y += dt * 2.2; s.m.position.y = s.y + Math.sin(t * 2.5) * 0.2; if (Math.random() < dt * 8 && !stars[s.i]) puff(s.m.position.x + rand(-1, 1), s.m.position.y + rand(-1, 1), s.m.position.z + rand(-1, 1), 0xfff4a0, 1, 0.5); }
}

let lastT = performance.now(), acc = 0;
const fps = { n: 0, t: performance.now() };
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  if (Game.manual) return;
  let dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  fps.n++; if (now - fps.t > 500) { $('fps').textContent = Math.round(fps.n * 1000 / (now - fps.t)) + ' FPS'; fps.n = 0; fps.t = now; }
  if (Math.abs(dt - STEP) < 0.0025) dt = STEP;       // lock to the screen refresh, so no frame is skipped
  tick(dt);
}
function tick(dt) {
  pollInput();
  if (Game.state === 'boot') return Boot.step(dt); if (Game.state === 'opener') return Opener.tick(dt);
  if (Game.state === 'off') { if (Input.pressed.start || Input.pressed.jump) Game.wakeUp(); Input.pressed = {}; return; }
  if (Dev.on) Dev.take(); const rate = Game.state === 'title' ? 1 : Dev.rate();      // slow motion takes smaller steps, not fewer of them
  if (Input.pressed.fps) $('fps').style.display = $('fps').style.display === 'block' ? 'none' : 'block';
  if (Input.pressed.mute) { Sound.muted = !Sound.muted; HUD.toast(Sound.muted ? 'Sound off' : 'Sound on', 1); }
  if (Game.state === 'title') Title.input();
  else if (Input.pressed.pause && Game.state === 'play') Game.pause(true);
  else if (Game.state === 'pause' || Game.state === 'over') Menu.input(dt);

  Wipe.step(dt);
  if (Game.state !== 'pause' && Game.state !== 'over' && !Wipe.shut) {
    acc += dt;
    while (acc >= STEP) {
      if (Game.state !== 'title') { if (rate) Game.step(STEP * rate); }
      else { Game.time += STEP; for (const m of World.movers) m.update(Game.time); }
      Input.pressed = {}; acc -= STEP;
    }
    if (rate) { spin(dt * rate); animateReggie(dt * rate); }
    if (Game.state === 'title') Title.camera(); else updateCamera(dt);
    HUD.update(dt);
  } else Input.pressed = {};

  sun.position.set(Player.pos.x + (World.day ? 18 : 30), Player.pos.y + 42, Player.pos.z + (World.day ? 30 : 22)); sun.target.position.copy(Player.pos);
  Sound.music(Game.state === 'pause' && Menu.page === 'options' ? 'play' : Game.state);
  sky.position.copy(camera.position); if (World.dome) sky.position.y = World.dome.position.y; sunDisc.position.copy(camera.position).add(new V3(170, 190, -260)); moodCamera(); farEnemies();
  if (Night.isOn) { Night.step(dt); Dusk.lamp(); } if (Woozy.on) { Woozy.step(dt); Woozy.draw(); } else renderer.render(scene, camera);
  if (Game.state === 'title') Title.render(dt);
  Wipe.draw(); Dev.frame(dt);
}

