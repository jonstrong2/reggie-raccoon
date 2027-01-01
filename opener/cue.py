"""Works out when everything in the opening happens, from how long each line really takes.
   python cue.py voices.json  ->  cue.json for the sound (mix.py) and cue-game.json for the picture (packed in by build.py)"""
import json, sys, pathlib
H = pathlib.Path(__file__).parent; V = json.loads(pathlib.Path(sys.argv[1]).read_text()); d = lambda i: V[i]['seconds']
m = {}; voice = []; fx = []; music = []
def say(i, t, gain=1, pan=0, how='none'): voice.append([round(t, 3), i, gain, pan, how, {}]); m[i] = t; return t + d(i)
def f(t, name, gain=1, pan=0, **o): fx.append([round(t, 3), name, gain, pan, o])
def M(name, t): m[name] = t; return t

# 1. the street at night, down from the moon
music.append([0, 'night']); f(0.3, 'can_rattle', .5, -.1, dur=.4, hard=.5)
M('rattle1', 2.6); f(2.6, 'can_rattle', .8, -.1, dur=.6); M('rattle2', 3.9); f(3.9, 'can_rattle', 1, -.1, dur=.8); M('junk', 4.5); f(4.5, 'junk_toss', 1, -.1)
# 2. Reggie
t = M('close', 5.5); M('pop', t + .5); f(t + .45, 'can_lid_pop', 1, -.1); f(t + .5, 'pop_up', 1, -.1); t = say('r1', t + 1.0, 1, -.1)
# 3. Roxy helps herself
M('roxpop', t + .12); f(t + .12, 'pop_up', .9, .25, pitch=1.25, seed=9); M('snatch', t + .6); f(t + .6, 'grab', .9, .15); t = say('x1', t + .85, 1, .15)
# 4. headlights
t = M('lights', t + .55); music.append([t, 'tension']); f(t, 'brakes', 1, .3, dur=1.5); f(t, 'whoosh', .9, 0, dur=.9); M('stop', t + 1.5); t = say('r2', t + 2.0, 1, -.1, 'yell')
# 5. Buck
t = M('buck', t + .35); music.append([t, 'menace']); f(t + .1, 'van_door', .9, .3)
for i, k in enumerate([.95, 1.75, 2.5]): M('step%d' % (i + 1), t + k); f(t + k, 'boots', .9 + .1 * i, .2 - .1 * i, seed=i + 1)
t = say('b1', t + 3.0, 1, 0, 'yell'); M('cock', t + .3); f(t + .3, 'rifle_cock', 1, .1)
# 6. thwip
t = M('run', t + .95); music.append([t, 'rest']); f(t, 'junk_toss', .5, 0, seed=3); M('shot1', t + .75); f(t + .75, 'thwip'); M('hit1', t + .9); f(t + .9, 'dart_hit'); t = say('r3', t + 1.25, 1.25)
music.append([t + .3, 'woozy']); t = M('wooz', t + .3); t = say('r4', t + .35, 1, 0, 'woozy'); M('fall', t + .15); f(t + .5, 'body_fall')
# 7. one for her
t = M('rox', t + .95); M('shot2', t + .45); f(t + .45, 'thwip', 1, 0, seed=5); M('hit2', t + .6); f(t + .6, 'dart_hit', 1, .1, speed=1.12); M('pull2', t + 1.5); f(t + 1.5, 'dart_pull', .8, .1); M('claws', t + 2.0); say('xg_growl', t + 2.0, 1, .1); f(t + 2.0, 'rifle_cock', .5, 0, seed=7)
# 8. his eyes
t = M('eyes', t + 2.9); f(t, 'heartbeat', .9, 0, beats=10, bpm=62)
for i, k in enumerate([.3, 1.05, 1.8]): M('near%d' % (i + 1), t + k); f(t + k, 'boots', .8 + .15 * i, .15 - .05 * i, far=.45 - .15 * i, seed=i + 4)
say('bg_chuckle', t + .8, .9, .1, 'woozy'); t = say('b2', t + 2.5, 1, 0, 'woozy'); M('blink', t + .2)
# 9. he comes round for a moment: she is not done
t = M('eyes2', t + 1.1); f(t - .1, 'grab', 1, .1); t = say('x2', t + .35, 1.25, 0, 'woozy'); t = M('claw', t + .15); music.append([t, 'fight']); f(t, 'claw'); t = say('b3', t + .55, 1.25, .1, 'yell')
# 10. into the van
M('throw', t + .05); f(t + .05, 'whoosh', 1.2); M('thud', t + .6); f(t + .6, 'throw_thud', 1, .1); f(t + .75, 'chains', 1, .1); t = M('glow', t + .8); music.append([t, 'riser']); f(t, 'can_glow', 1, .1, dur=0)
t = say('x3', t + .35, 1.25, .1, 'none'); M('kick1', t + .3); say('xg_grunt', t + .25, .9, .1); f(t + .3, 'kick_can', .9, .1); M('kick2', t + .75); f(t + .75, 'kick_can', 1.1, .1, seed=8); t = say('b4', t + .95, 1.25, -.1, 'yell'); M('kick3', t + .1); f(t + .1, 'kick_can', 1.2, .1, seed=9)
# 11. boom
M('fire', t - .15); t = M('boom', t + .6); music.append([t, 'boom']); f(t, 'explosion'); f(t + .6, 'lids_whoosh'); M('peel', t + 2.6); f(t + 2.0, 'engine_rev', .8, .1); f(t + 2.6, 'peel_out', .9, .1, dur=3.2); f(t + 3.0, 'doors_flap', .8, .1, dur=2.6)
f(t + 3.4, 'lid_ping', .7, -.5, note=91); f(t + 4.2, 'lid_ping', .5, .6, note=86)
M('eyes3', t + 4.4); t = M('shut', t + 7.2)
next(x for x in fx if x[1] == 'can_glow')[4]['dur'] = round(m['boom'] - m['glow'], 3)
# 12. nothing
music.append([t, 'black']); f(t, 'heartbeat', .7, 0, beats=3, bpm=46); night = t
# 13. day
t = M('day', t + 2.6); music.append([t, 'day']); f(t - .9, 'birds', 1, 0, dur=14); say('rg_groan', t + .9, .8); t = say('r5', t + 1.9); M('pluck', t + .35); f(t + .35, 'dart_pull')
# 14. the bow
t = M('look', t + 1.5); t = say('r6', t + .5, 1, 0, 'yell'); M('wide', t - .75)
# 15. here we go
t = M('bow', t + .9); M('pick', t + .7); M('glint', t + 1.9); f(t + 1.9 + 1.35, 'glint', 1, .4); music.append([t + 2.2, 'hero', {}]); hero = t + 2.2
t = say('r7', t + 4.7); M('cap', t + .25); f(t + .25, 'cap_turn'); t = M('logo', max(t + 3.0, hero + 5.4)); music[-1][2]['hit'] = round(t - hero, 3); f(t, 'glint', .8, 0, seed=4)
length = t + 4.5
fx += [[0, 'night_bed', 1, 0, {'dur': round(night + .3, 2)}], [0, 'crickets', 1, 0, {'dur': round(m['lights'] + .4, 2)}], [m['stop'] - 1.5, 'engine_idle', 1, .25, {'dur': round(m['peel'] - m['stop'] + 1.5, 2), 'r': .1}], [round(m['day'] - 1.2, 3), 'day_bed', 1, 0, {'dur': round(length - m['day'] + 1.2, 2)}]]
fx = sorted(x for x in fx if x[2]); music = [[round(x[0], 3), *x[1:]] for x in music]
(H / 'cue.json').write_text(json.dumps({'length': round(length, 2), 'music': music, 'voice': voice, 'fx': fx}, indent=1))
(H / 'cue-game.json').write_text(json.dumps({'length': round(length, 2), 'at': {k: round(v, 3) for k, v in m.items()}, 'voice': {i: {'t': round(t, 3), 'd': round(d(i), 3), 'say': V[i]['text'], 'env': ''.join('0123456789'[min(9, int(x * 9.99))] for x in V[i]['env'])} for t, i, *_ in voice}}, separators=(',', ':')))
print('length %.1f  boom %.1f  day %.1f  logo %.1f' % (length, m['boom'], m['day'], m['logo']))
