# Reggie Raccoon 64

A low-poly 3D platformer in a 1996 console style.

**Play:** https://jonstrong2.github.io/reggie-raccoon/

Or download `index.html` and open it in a browser. It runs offline.

| Move | Controller | Keyboard |
|---|---|---|
| Run | Left stick | WASD / arrows |
| Camera | Right stick, LB / RB | Mouse, Q / R |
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

## Co-op

Pick **CO-OP** on the title screen. Each player presses A on their own controller, then pushes the stick (which a TV remote does not have). Player 1 is Reggie on the top half, player 2 is Roxy on the bottom. Stars, caps and lives are shared.

## Editing

The game code is in `src/`. After a change, run `python3 build.py` to rebuild `index.html`.
`vendor/three.min.js` is three.js (MIT, see `vendor/THREE-LICENSE`).
