/* ========================= THE PAUSE MENU ============================ */
// One thing on the screen at a time: the main list, the lids (six to a page), the options, or how to play.
const Menu = {
  sure: false, page: '', row: 0, view: 0, px: 0, py: 0, ps: 0, hold: 0,
  LISTS: {
    main: () => [['RESUME', () => Menu.close()], ['LIDS', () => Menu.go('lids')], ['OPTIONS', () => Menu.go('options')], ['HOW TO PLAY', () => Menu.go('how')], ...(Dev.on ? [['DEVELOPER MODE', () => Menu.go('dev')]] : []),
      ...(Game.where === 'hub' ? [] : [['BACK TO THE STREET', () => { Menu.close(); Game.goHome(); }]]), ['TITLE SCREEN', () => Game.toTitle()], [Menu.sure ? 'SURE? PRESS AGAIN' : 'QUIT GAME', () => { if (Menu.sure) return Game.quit(); Menu.sure = true; Menu.draw(); }, 0, Menu.sure ? 'Your lids are saved.' + (World.level ? ' You start this level over next time.' : '') : '']],
    over: () => [['CONTINUE', () => { Menu.go(''); Game.lives = CFG.startLives; Game.comeRound(); lockPointer(); Wipe.open(); }], ['TITLE SCREEN', () => { Game.lives = CFG.startLives; if (Game.over) { Game.over = false; if (World.level === 12 || World.dark) Dusk.lose(); } Game.toTitle(); Wipe.open(); }]],
    options: () => [
      ['EASY CAMERA', 'easy', 0, 'The camera stays behind Reggie by itself. The right stick and the mouse do nothing.'],
      ['CAMERA SPEED', 'speed', 5, 'How fast the camera turns when you move it.'],
      ['FLIP CAMERA UP / DOWN', 'flip', 0, 'Swaps up and down when you tilt the camera.'],
      ['MUSIC', 'music', 10, ''], ['SOUNDS', 'sounds', 10, ''], ['BACK', () => Menu.back()]]
  },
  open() { this.go('main'); this.px = this.dir(Input.moveX); this.py = this.dir(Input.moveY); this.ps = this.dir(Input.spin); this.hold = Infinity; },   // a stick that is already held does not count
  close() { Input.pressed = {}; Game.pause(false); if (Dev.on) Dev.settle(); },
  back() { if (this.page === 'over') return; this.page === 'dev' ? Dev.row = 0 : 0; this.page.startsWith('dev') && this.page !== 'dev' ? this.go({ devlid: 'devlevel', devflip: 'devpick', devpick: 'devset' }[this.page] || 'dev') : this.page === 'main' || this.page === 'dev' ? this.close() : this.go('main'); },
  go(page) {
    const from = this.page; this.page = page; this.sure = false; this.row = page === 'main' ? Math.max(0, { lids: 1, options: 2, how: 3 }[from] || 0) : page === 'dev' && from.startsWith('dev') ? Dev.row || 0 : 0;
    $('hud').style.visibility = page ? 'hidden' : ''; $('pause').style.display = page && page !== 'how' ? 'flex' : 'none'; $('how').style.display = page === 'how' ? 'flex' : 'none'; this.draw();
  },
  draw() {
    const p = this.page, list = $('mlist'), lids = p === 'lids'; if (!p || p === 'how') return;
    $('pause').classList.toggle('over', p === 'over'); $('mhead').textContent = p === 'main' ? 'PAUSED' : p === 'over' ? 'GAME OVER' : p === 'dev' ? 'DEVELOPER MODE' : p === 'devlid' || p === 'devflip' ? LEVEL_NAMES[Dev.level] : { devset: 'SET LIDS', devpick: 'ONE LID AT A TIME', devlevel: 'GO TO LEVEL', devitem: 'GIVE ITEM', devdeath: 'PLAY A DEATH' }[p] || 'OPTIONS'; $('mhead').style.display = list.style.display = $('mnote').style.display = lids ? 'none' : ''; $('lidpage').style.display = lids ? 'flex' : 'none';
    const pad = Input.pad; $('mkeys').textContent = (lids ? World.level ? '' : (pad ? 'LB / RB' : 'Q / R') + ' next level · ' : p === 'options' ? 'Left / right to change · ' : (pad ? 'A' : 'Space') + ' choose · ') + (p === 'over' ? '' : (pad ? 'B' : 'Esc') + ' back');
    if (lids) return this.drawLids();
    const rows = this.LISTS[p](), dev = p.startsWith('dev'); if (dev && Input.pad) $('mkeys').textContent = 'A choose · B back · both sticks back to the game'; list.className = dev ? 'dev' : p; list.textContent = ''; const cut = dev ? devCut() : 0, cols = dev ? [0, 1].map(() => document.createElement('div')) : 0; if (dev) { list.append(cols[0]); if (cut < rows.length) list.append(cols[1]); }
    rows.forEach(([name, act, max, , val, lit], i) => {
      const b = document.createElement('button'); b.className = i === this.row ? 'sel' : ''; b.append(name);
      if (typeof act === 'string') { const v = Opt[act], s = document.createElement('span'); s.className = 'val' + (max === 0 && v ? ' on' : ''); if (max) { const bar = document.createElement('i'), fill = document.createElement('u'); fill.style.width = v / max * 100 + '%'; bar.append(fill); s.append(bar, String(v)); } else s.append(v ? 'ON' : 'OFF'); b.append(s); }
      if (val) { const s = document.createElement('span'); s.className = 'val' + (lit ? ' on' : ''); s.append(val); b.append(s); }
      b.onclick = e => { b.blur(); this.row = i; if (max) { const r = b.querySelector('i').getBoundingClientRect(); this.change(e.clientX > r.left + r.width / 2 ? 1 : -1); } else this.choose(); }; (dev ? cols[i < cut ? 0 : 1] : list).append(b);
    });
    $('mnote').textContent = p === 'over' ? 'Your golden lids are safe.' : rows[this.row][3] || '';
  },
  drawLids() {
    const street = !World.level, l = street ? LEVEL_ORDER[this.view] : World.level, name = HUSH_LEVELS.includes(l) && !starsIn(l) && street ? '? ? ?' : LEVEL_NAMES[l];   // some places keep their names to themselves until he has won a lid there
    $('lidname').textContent = name; $('lidcount').textContent = street && !gateOpen(l) ? l === 9 ? 'CHAINED UP' : 'OPENS AT ' + lidWord(gateNeed(l)) : starsIn(l) + ' / ' + LEVEL_LIDS[l].length; $('lidprev').style.visibility = $('lidnext').style.visibility = street ? '' : 'hidden';
    $('starlist').innerHTML = LEVEL_LIDS[l].map(i => `<li class="${stars[i] ? 'got' : ''}"><i class="lid"></i><div><b>${STAR_NAMES[i]}</b><span>${STAR_HINTS[i]}</span></div></li>`).join('');
    $('dots').innerHTML = street ? LEVEL_ORDER.map((_, i) => `<i class="${i === this.view ? 'on' : ''}"></i>`).join('') : '';
    $('lidtotal').textContent = `ALL LIDS ${goalsIn(stars)} / ${GOALS}`; $('lidsecret').textContent = `SECRET LIDS ${SECRET_LIDS.filter(i => stars[i]).length} / ${SECRET_LIDS.length}`;
  },
  flip(d) { if (World.level) return; this.view = (this.view + d + LEVEL_ORDER.length) % LEVEL_ORDER.length; Sound.tick(); this.draw(); },
  change(d) {
    const [, key, max] = this.LISTS.options()[this.row]; if (typeof key !== 'string') return;
    const v = max ? clamp(Opt[key] + d, key === 'speed' ? 1 : 0, max) : d === 0 ? !Opt[key] : d > 0; if (v === Opt[key]) return;
    Opt[key] = v; if (max === 10) Sound.muted = false; if (key === 'easy') Cam.idle = 9; saveOpt(); Sound.mix(); Sound.tick(); this.draw();
  },
  choose() { if (this.page === 'dev') Dev.row = this.row; const r = this.LISTS[this.page]()[this.row]; if (typeof r[1] === 'string') this.change(r[2] ? 1 : 0); else { Sound.tick(); r[1](); } },
  dir: v => Math.abs(v) > 0.5 ? Math.sign(v) : 0,
  input(dt) {
    const I = Input.pressed, x = this.dir(Input.moveX), y = this.dir(Input.moveY), s = this.dir(Input.spin), p = this.page;
    if (p === 'over' && I.pause && !I.start) return;
    if (I.pause && p !== 'over') return I.start ? this.close() : this.back();         // Start always goes straight back to the game, Esc goes back one page
    if (I.crouch) return this.back();
    const fresh = x !== this.px || y !== this.py; this.hold = fresh ? 0.4 : this.hold - dt; const go = fresh || this.hold <= 0; if (go && !fresh) this.hold = 0.12;
    const mx = go && x && (fresh ? x !== this.px : p === 'options') ? x : 0, my = go && (fresh ? y !== this.py : true) ? y : 0, ms = s !== this.ps ? s : 0; this.px = x; this.py = y; this.ps = s;
    if (p === 'how') { if (I.jump || I.start) this.back(); return; }
    if (p === 'lids') { if (mx || ms) this.flip(mx || ms); else if (I.jump || I.start) this.back(); return; }
    if (p.startsWith('dev') && (my || mx)) { // two columns
      const n = this.LISTS[p]().length, c = devCut(), R = this.row >= c, a = R ? c : 0, z = R ? n : c; if (my) this.row = a + (this.row - a - my + z - a) % (z - a); else if (c < n && mx > 0 !== R) this.row = R ? Math.min(c - 1, this.row - c) : Math.min(n - 1, this.row + c); Sound.tick(); return this.draw();
    }
    if (my) { const n = this.LISTS[p]().length; this.row = (this.row - my + n) % n; this.sure = false; Sound.tick(); this.draw(); }
    else if (mx && p === 'options') this.change(mx);
    else if (I.jump || I.start) this.choose();
  }
};
