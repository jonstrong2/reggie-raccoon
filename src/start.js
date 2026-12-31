
/* ---------- everything is loaded: go ---------- */
HUD.init();
Title.build(); Title.select(0);
document.addEventListener('fullscreenchange', () => { $('full').style.display = document.fullscreenElement ? 'none' : ''; resize(); });
if (!document.documentElement.requestFullscreen) $('full').style.display = 'none';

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
addEventListener('pointerdown', () => Sound.init());
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && Game.state === 'play' && !Input.pad && Game.hadLock) Game.pause(true); Game.hadLock = !!document.pointerLockElement; });
$('full').addEventListener('click', e => { e.currentTarget.blur(); goFullScreen(); });
$('howbtn').addEventListener('click', e => { e.currentTarget.blur(); Title.how(true); });
$('howback').addEventListener('click', e => { e.currentTarget.blur(); Game.state === 'pause' ? Menu.back() : Title.how(false); });
window.RR = { Game, Player, Input, Cam, renderer, tick, get World() { return World; }, stars };
requestAnimationFrame(frame);
