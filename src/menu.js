/* ========================= THE PAUSE MENU ============================ */
// One thing on the screen at a time: the main list, the lids (six to a page), the options, or how to play.
const Menu = {
  page: '', row: 0, view: 0, px: 0, py: 0, ps: 0, hold: 0,
  LISTS: {
    main: () => [['RESUME', () => Menu.close()], ['LIDS', () => Menu.go('lids')], ['OPTIONS', () => Menu.go('options')], ['HOW TO PLAY', () => Menu.go('how')],
      ...(Game.where === 'hub' ? [] : [['BACK TO THE STREET', () => { const lv = World.level || 1; Menu.close(); Game.load('hub'); Game.arrive('walk', lv); }]]), ['CHANGE FILE', () => Game.toTitle()]],
    options: () => [
      ['EASY CAMERA', 'easy', 0, 'The camera stays behind Reggie by itself. The right stick and the mouse do nothing.'],
      ['CAMERA SPEED', 'speed', 5, 'How fast the camera turns when you move it.'],
      ['FLIP CAMERA UP / DOWN', 'flip', 0, 'Swaps up and down when you tilt the camera.'],
      ['MUSIC', 'music', 10, ''], ['SOUNDS', 'sounds', 10, ''], ['BACK', () => Menu.back()]]
  },
  open() { this.go('main'); this.px = this.dir(Input.moveX); this.py = this.dir(Input.moveY); this.ps = this.dir(Input.spin); this.hold = Infinity; },   // a stick that is already held does not count
  close() { Input.pressed = {}; Game.pause(false); },
  back() { this.page === 'main' ? this.close() : this.go('main'); },
  go(page) {
    const from = this.page; this.page = page; this.row = page === 'main' ? Math.max(0, { lids: 1, options: 2, how: 3 }[from] || 0) : 0;
    $('hud').style.visibility = page ? 'hidden' : ''; $('pause').style.display = page && page !== 'how' ? 'flex' : 'none'; $('how').style.display = page === 'how' ? 'flex' : 'none'; this.draw();
  },
  draw() {
    const p = this.page, list = $('mlist'), lids = p === 'lids'; if (!p || p === 'how') return;
    $('mhead').textContent = p === 'main' ? 'PAUSED' : 'OPTIONS'; $('mhead').style.display = list.style.display = $('mnote').style.display = lids ? 'none' : ''; $('lidpage').style.display = lids ? 'flex' : 'none';
    const pad = Input.pad; $('mkeys').textContent = (lids ? World.level ? '' : (pad ? 'LB / RB' : 'Q / R') + ' next level · ' : p === 'options' ? 'Left / right to change · ' : (pad ? 'A' : 'Space') + ' choose · ') + (pad ? 'B' : 'Esc') + ' back';
    if (lids) return this.drawLids();
    const rows = this.LISTS[p](); list.className = p; list.textContent = '';
    rows.forEach(([name, act, max], i) => {
      const b = document.createElement('button'); b.className = i === this.row ? 'sel' : ''; b.append(name);
      if (typeof act === 'string') { const v = Opt[act], s = document.createElement('span'); s.className = 'val' + (max === 0 && v ? ' on' : ''); if (max) { const bar = document.createElement('i'), fill = document.createElement('u'); fill.style.width = v / max * 100 + '%'; bar.append(fill); s.append(bar, String(v)); } else s.append(v ? 'ON' : 'OFF'); b.append(s); }
      b.onclick = e => { b.blur(); this.row = i; if (max) { const r = b.querySelector('i').getBoundingClientRect(); this.change(e.clientX > r.left + r.width / 2 ? 1 : -1); } else this.choose(); }; list.append(b);
    });
    $('mnote').textContent = rows[this.row][3] || '';
  },
  drawLids() {
    const street = !World.level, l = street ? LEVEL_ORDER[this.view] : World.level, name = l === 6 && !starsIn(6) && street ? '? ? ?' : LEVEL_NAMES[l];   // the bay keeps its name to itself until he has been there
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
  choose() { const r = this.LISTS[this.page]()[this.row]; if (typeof r[1] === 'string') this.change(r[2] ? 1 : 0); else { Sound.tick(); r[1](); } },
  dir: v => Math.abs(v) > 0.5 ? Math.sign(v) : 0,
  input(dt) {
    const I = Input.pressed, x = this.dir(Input.moveX), y = this.dir(Input.moveY), s = this.dir(Input.spin), p = this.page;
    if (I.pause) return I.start ? this.close() : this.back();         // Start always goes straight back to the game, Esc goes back one page
    if (I.crouch) return this.back();
    const fresh = x !== this.px || y !== this.py; this.hold = fresh ? 0.4 : this.hold - dt; const go = fresh || this.hold <= 0; if (go && !fresh) this.hold = 0.12;
    const mx = go && x && (fresh ? x !== this.px : p === 'options') ? x : 0, my = go && (fresh ? y !== this.py : true) ? y : 0, ms = s !== this.ps ? s : 0; this.px = x; this.py = y; this.ps = s;
    if (p === 'how') { if (I.jump || I.start) this.back(); return; }
    if (p === 'lids') { if (mx || ms) this.flip(mx || ms); else if (I.jump || I.start) this.back(); return; }
    if (my) { const n = this.LISTS[p]().length; this.row = (this.row - my + n) % n; Sound.tick(); this.draw(); }
    else if (mx && p === 'options') this.change(mx);
    else if (I.jump || I.start) this.choose();
  }
};
