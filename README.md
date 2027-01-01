# Reggie Raccoon 64

A low-poly 3D platformer in a 1996 console style.

**Play:** https://jonstrong2.github.io/reggie-raccoon/

Or download `index.html` and open it in a browser. It runs offline.

**Android app:** https://jonstrong2.github.io/reggie-raccoon/Reggie.apk. Full screen, always fetches the newest version by itself, and plays offline once it has one. Source in `android/`.

**Windows app:** https://jonstrong2.github.io/reggie-raccoon/Reggie.exe. The same thing for Windows 10 and 11. F11 switches between full screen and a window. Source in `windows/`.

| Move | Controller | Keyboard |
|---|---|---|
| Run | Left stick | WASD / arrows |
| Camera | Right stick, LB / RB | Mouse, Q / R |
| Pause: lids, options, easy camera | Start | Esc / P |
| Jump (chain 3 while running) | A | Space |
| Tail whip, dive in air | X | E / left click |
| Long jump (while running) | hold B or LT, then A | Shift + Space |
| Ground pound (in air) | B or LT | Shift / C |
| Side somersault | reverse direction, then jump | |
| Wall kick | jump into a wall, jump again | |
| Ledge grab | jump at a ledge, then push in or jump to climb; pull back or crouch to drop | |
| Climb poles, trees, pipes | jump into one, stick up / down; jump leaps off | |
| Handstand flip | keep pushing up at an open pole top, then jump | |
| Trash cans | smash with any attack or a stomp | |
| Swim | tap jump to stroke, hold to kick; stick up dives, down climbs | |
| Whip spat balls back | tail whip just before they hit | |
| Frame-rate counter | Select / View | F |
| Rollout | jump as your dive lands | |

## Levels

Six golden trash can lids each: five goals, plus a bonus one for 100 bottlecaps in a single visit. Walk into the gate in the hub to enter.

- **Trailer park** (the trash can): open from the start
- **Snow globe** (the fridge in the garage): needs 3 lids
- **City dump** (the garbage truck in the cul-de-sac): needs 6 lids
- **Dante's Diner** (the smoking grill in the backyard: hop up the crates and jump in): needs 20 lids. Ride the truck roofs around a lake of lava
- **The Undercroft** (the cave in the thickest trees, back corner past the reservoir): needs 15 lids. Three floors of maze round a bottomless hole. Light grey breaks: whip the walls, stomp the floors
- **Sewer** (the manhole): needs 11 lids
- **Mama's Basement** (a broken window round the back of the run-down rental): a small level with one lid, all about the magic wand. Open from the start
- **The Pop Factory** (the tipped-over pop machine down the road, by the barrier): a small level with one lid, all about RABID POP!. Opens once Mama's Basement is beaten
- **Night Grind** (the glowing storm drain down the road): a skatepark and the town around it, all made for the lid board. One lid so far, high above the giant halfpipe

The back door by the pool (25 lids) is for the next set of levels and does not open yet.
All these numbers sit in one line, `GATES`, at the top of `src/gates.js`.

## Editing

The game code is in `src/`. After a change, run `python3 build.py` to rebuild `index.html`.
`vendor/three.min.js` is three.js (MIT, see `vendor/THREE-LICENSE`).
