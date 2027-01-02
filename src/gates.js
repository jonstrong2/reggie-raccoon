/* =========================== GATES ===================================
   How many golden lids each way in asks for. This one line is the whole flow of the game: change a number here and the lock, the sign, the menu and the unlocking scene all follow.
   Level numbers: 2 sewer, 3 snow globe, 4 dump, 5 diner, 7 Undercroft. Anything not listed is free. The pop machine (9) wants Mama beaten instead. */
const GATES = { 3: 3, 4: 6, 2: 11, 7: 15, 5: 21, house: 25 };
const gateNeed = l => GATES[l] || 0;
const gateOpen = l => Dev.on ? true : l === 9 ? !!stars[CE.lid] : l === 12 ? !!stars[PD.lid] || Dusk.due() : starCount() >= gateNeed(l);
const NIGHT_SHUT = ['Shut. Everything is shut.', 'Nobody is home. Anywhere.', 'Not at this hour. That van is still running, though.'];
const lidWord = n => n + (n === 1 ? ' LID' : ' LIDS');
// which locks come off because of the lid he just picked up
function newlyOpen(i, before) { const now = starCount(), l = Object.keys(GATES).filter(k => k !== 'house' && GATES[k] > before && GATES[k] <= now).map(Number); return i === CE.lid && now > before ? [9, ...l] : l; }

/* A way in with a lock on it. Everything between shut and open is here, so a lock can come off while he watches.
   glow(): all that only shows when open.  dim(): all that only shows when shut (the chains, the lock).  swing(k): moves the door, 0 shut to 1 open.
   shutBox / openBox: solids for each.  at: what breaks.  eye, look: where the camera watches from. */
function gateLock(level, o) {
  const W = World, can = gateOpen(level) && !W.dark, shut = !can || Game.fresh.includes(level), made = f => { if (!f) return []; const n = W.group.children.length; f(); return W.group.children.slice(n); };
  const glow = can ? made(o.glow) : [], dim = shut ? made(o.dim) : [], L = { level, shut, dim, at: o.at, r: o.r || 4, eye: o.eye, look: o.look, hex: o.hex || [0xb8c0ca, 0xf0b428], chunk: o.chunk || 0.5, t: 0 };
  const boxes = (l, on) => { for (const s of l || []) on ? W.solids.push(s) : wallOff(s); };
  L.show = open => { glow.forEach(m => { m.visible = open; }); dim.forEach(m => { m.visible = !open; }); }; L.swing = o.swing || (() => {});
  L.open = () => { L.shut = false; boxes(o.shutBox, false); boxes(o.openBox, true); L.show(true); if (o.opened) o.opened(); };
  L.show(!shut); L.swing(shut ? 0 : 1); if (shut) boxes(o.shutBox, true); else { boxes(o.openBox, true); if (o.opened) o.opened(); }
  (W.locks = W.locks || {})[level] = L; return L;
}
function lockedToast(l) { if (World.dark) return HUD.toast(NIGHT_SHUT[Math.floor(Math.random() * NIGHT_SHUT.length)], 2.8); const n = starCount(); HUD.toast('Locked tight. ' + gateNeed(l) + ' golden lids opens it. You have ' + n + '.', 2.8); }

/* ---------- lock parts ---------- */
function chainPath(pts, p) { // heavy links along a line of points
  const link = new THREE.TorusGeometry(0.34, 0.1, 4, 7), up = new V3(1, 0, 0), q = new THREE.Quaternion(), turn = new THREE.Quaternion(); let n = 0;
  for (let e = 0; e + 1 < pts.length; e++) { const a = new V3(...pts[e]), b = new V3(...pts[e + 1]), d = b.clone().sub(a), k = Math.max(1, Math.round(d.length() / 0.56)); d.normalize(); q.setFromUnitVectors(up, d);
    for (let i = 0; i < k; i++) { const u = new V3(...pts[e]).lerp(b, (i + 0.5) / k), m = bit(link.clone(), 0xb8c0ca, u.x, u.y, u.z, p); m.quaternion.copy(q).multiply(turn.setFromAxisAngle(up, n++ % 2 ? 1.57 : 0)); m.scale.set(1.15, 0.75, 1); } }
  link.dispose();
}
function numLock(need, x, y, z, size, p) { // a fat brass padlock with the number on its face
  const g = pivot(x, y, z, p); g.scale.setScalar(size); bit(BOX(2, 1.8, 0.6), 0xf0b428, 0, 0, 0, g); for (const s of [-1, 1]) bit(BOX(2.1, 0.16, 0.7), 0xb87c10, 0, s * 0.85, 0, g); bit(new THREE.TorusGeometry(0.62, 0.17, 6, 14, Math.PI), 0xb8c0ca, 0, 0.9, 0, g);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.5), new THREE.MeshBasicMaterial({ map: canvasTex(128, 108, c => { c.fillStyle = '#ffce48'; c.fillRect(0, 0, 128, 108); c.textAlign = 'center'; c.fillStyle = '#2a1606'; c.font = '900 74px Arial'; c.fillText(String(need), 64, 66); c.font = '900 27px Arial'; c.fillText(need === 1 ? 'LID' : 'LIDS', 64, 97); }, false) })); f.position.z = 0.32; f.userData.live = true; g.add(f); melt(g); return g;
}
function shards(L) { // what is left of the lock, all over the place
  const { x, y, z } = L.at; for (let i = 0; i < 26; i++) { const s = L.chunk * rand(0.5, 1.1), m = new THREE.Mesh(i % 3 ? new THREE.DodecahedronGeometry(s, 0) : new THREE.BoxGeometry(s * 1.6, s, s * 0.6), new THREE.MeshLambertMaterial({ color: L.hex[i % L.hex.length] })), a = rand(0, 6.28), v = rand(4, 13);
    m.position.set(x + rand(-1, 1) * L.r * 0.4, y + rand(-1, 1) * L.r * 0.3, z + rand(-1, 1) * L.r * 0.4); m.rotation.set(a, a * 2, 0); World.group.add(m); World.effects.push({ m, v: new V3(Math.cos(a) * v, rand(5, 15), Math.sin(a) * v), life: rand(0.55, 1), gravity: 26 }); }
  puff(x, y, z, 0xffe9a0, 18, 11); puff(x, y, z, 0xffffff, 10, 7);
}

/* ---------- home with enough lids: cut to the lock, and watch it go ---------- */
const UNLOCK = { rattle: 0.7, bang: 1.55, swing: 0.9, end: 4.3 };
function blink() { const f = $('fade'); f.style.background = ''; f.style.transition = 'none'; f.style.opacity = 1; void f.offsetWidth; f.style.transition = 'opacity .4s'; f.style.opacity = 0; }
function tryUnlock() { // once he has landed and had a second to enjoy it
  const P = Player; if (!Game.fresh.length || World.level || World.dark || Game.state !== 'play') return; if (P.state !== 'ground' || P.sk) { Game.freshT = 0; return; } Game.freshT += STEP; if (Game.freshT < 0.9) return;
  const L = World.locks[Game.fresh[0]]; L.t = 0; L.n = 0; World.unlocking = L; Game.state = 'unlock'; P.vel.set(0, 0, 0); HUD.toastT = 0; blink(); Cam.shake = 0;
}
function stepUnlock(dt) {
  const L = World.unlocking, U = UNLOCK, was = L.t; L.t += dt; const hit = k => was < k && L.t >= k;
  if (L.t > 0.5 && (Input.pressed.jump || Input.pressed.start || Input.pressed.pause)) { if (L.shut) L.open(); L.swing(1); L.t = U.end; }
  if (L.t > U.rattle && L.t < U.bang) { const a = (L.t - U.rattle) / (U.bang - U.rattle) * 0.2; L.dim.forEach(m => { if (m.isGroup) { if (!m.userData.home) m.userData.home = m.position.clone(); m.position.copy(m.userData.home).add(new V3(rand(-a, a), rand(-a, a) * 0.5, rand(-a, a))); } }); L.n -= dt; if (L.n <= 0) { L.n = 0.16; Sound.plink(); Sound.noise(0.12, 3000, 0.3); puff(L.at.x, L.at.y, L.at.z, 0xffe9a0, 2, 5); } }
  if (hit(U.bang) && L.shut) { L.open(); L.swing(0); shards(L); Sound.crash(); Sound.pound(); Cam.shake = 0.5; }
  if (L.t > U.bang && L.t < U.end) L.swing(smooth(clamp((L.t - U.bang - 0.1) / U.swing, 0, 1)));
  if (hit(U.bang + 0.45) && L.t < U.end) { Sound.appear(); $('big').textContent = LEVEL_NAMES[L.level]; $('sub').textContent = 'is open!'; $('banner').style.display = 'flex'; $('banner').classList.add('low'); }
  if (L.t >= U.end) { L.swing(1); Game.endBanner(); Game.fresh.shift(); Game.freshT = 0.5; World.unlocking = null; Game.state = 'play'; blink(); updateCamera(0.016, true); }
}
function unlockCamera(dt) {
  const L = World.unlocking, k = smooth(clamp(L.t / UNLOCK.end, 0, 1)) * 0.16, s = Cam.shake > 0 ? Cam.shake * 0.5 : 0; if (Cam.shake > 0) Cam.shake -= dt;
  camera.position.set(lerp(L.eye[0], L.look[0], k) + rand(-s, s), lerp(L.eye[1], L.look[1], k) + rand(-s, s), lerp(L.eye[2], L.look[2], k)); Cam.look.set(...L.look); camera.lookAt(Cam.look);
}
