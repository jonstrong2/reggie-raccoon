
/* ---------- everything is loaded: go ---------- */
HUD.init();
Title.build(); Title.select(0);
document.addEventListener('fullscreenchange', () => { wasFull = true; $('full').style.display = document.fullscreenElement ? 'none' : ''; resize(); });
if (PhoneApp || !document.documentElement.requestFullscreen) $('full').style.display = 'none';

Game.load('hub');
$('play').addEventListener('click', e => { e.currentTarget.blur(); Title.files(true); });
for (let i = 0; i < 3; i++) {
  $('file' + i).addEventListener('click', e => { e.currentTarget.blur(); Title.pick(i); });
  $('erase' + i).addEventListener('click', e => { e.currentTarget.blur(); Title.row = i; Title.col = 1; Title.erase(i); });
}
$('filesback').addEventListener('click', e => { e.currentTarget.blur(); Title.files(false); });
$('lidprev').addEventListener('click', e => { e.currentTarget.blur(); Menu.flip(-1); });
$('lidnext').addEventListener('click', e => { e.currentTarget.blur(); Menu.flip(1); });
$('lidback').addEventListener('click', e => { e.currentTarget.blur(); Menu.back(); });
/* Loading and the first press. A browser keeps every page silent until somebody touches it, so nothing starts until then: the theme song is unpacked
   and waiting, and that first press starts the picture and the music together. */
const Boot = {
  t: 0, ready: false, ask: 0, silent: false,
  step(dt) {
    this.t += dt; if (Sound.ctx) Sound.unpack('hub'); const songs = !Sound.ctx || Opener.load() || this.t > 12;
    if (!this.ready && songs && this.t > 0.4) { renderer.render(scene, camera); this.ready = true; bootBar(1); $('boot').classList.add('ready'); $('bootmsg').textContent = matchMedia('(pointer: coarse)').matches ? 'TAP TO PLAY' : 'PRESS ANYTHING TO PLAY'; }
    const P = Input.pressed, hit = P.jump || P.start || P.attack; Input.pressed = {}; if (this.ready && hit) { if (this.silent) return this.go(); Sound.init(); this.ask = 0.5; }
    if (this.ask > 0) { this.ask -= dt; if (!Sound.ctx || Sound.ctx.state === 'running') this.go(); else if (this.ask <= 0) { this.silent = true; $('bootmsg').textContent = 'TAP THE SCREEN OR PRESS A KEY FOR SOUND'; $('bootnote').textContent = 'or press the button again to play without it for now'; } }      // some browsers do not count a controller as a touch
  },
  go() { if (Game.state !== 'boot' || !this.ready) return; Sound.init(); goFullScreen(); $('boot').style.display = 'none'; Input.pressed = {}; if (!Opener.seen()) return Opener.start(); $('title').style.display = 'flex'; Title.t = 0; Game.state = 'title'; }
};
// The very first touch fills the screen, loaded or not. Whoever leaves it after that meant to
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (!wasFull) goFullScreen(); });
window.ReggieBack = () => { if (Game.state === 'boot' || Game.state === 'off') return PhoneApp.quit(); if (Game.state === 'opener') return Opener.nudge(); if (Game.state === 'title' && $('how').style.display !== 'flex' && $('files').style.display !== 'flex') return Game.quit(); Input.pressed.pause = true; };      // the phone's back button
$('boot').addEventListener('click', () => Boot.go()); addEventListener('keydown', () => Boot.go());
for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, () => { if (Sound.ctx && Sound.ctx.state !== 'running') Sound.init(); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && Game.state === 'play' && !Input.pad && Game.hadLock) Game.pause(true); Game.hadLock = !!document.pointerLockElement; });
$('full').addEventListener('click', e => { e.currentTarget.blur(); goFullScreen(); });
$('howbtn').addEventListener('click', e => { e.currentTarget.blur(); Title.how(true); });
$('storybtn').addEventListener('click', e => { e.currentTarget.blur(); Opener.start(); });
$('quitbtn').addEventListener('click', e => { e.currentTarget.blur(); Game.quit(); });
$('byeback').addEventListener('click', e => { e.currentTarget.blur(); Game.wakeUp(); });
$('howback').addEventListener('click', e => { e.currentTarget.blur(); Game.state === 'pause' ? Menu.back() : Title.how(false); });
window.RR = { Game, Player, Input, Cam, renderer, tick, get World() { return World; }, stars };
bootBar(0.9); Sound.init(); requestAnimationFrame(frame);
