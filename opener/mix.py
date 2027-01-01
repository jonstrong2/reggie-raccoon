"""python mix.py cue.json outdir [--wav] [--voice DIR]  ->  music.mp3 + sounds.mp3, same length, start together.
Cue sheet: {"length": s, "fx": [[t, name, gain, pan, {options}]], "voice": [[t, id, gain, pan, treatment, {"dur": s}]], "music": [[t, section, {options}]]}
Options any effect takes besides its own: lp / hp (Hz), fade_in, fade_out (s), speed (1 = normal), cut (s, stop after), room ("street", "van", "hall" ...) + wet."""
import sys, json, os, hashlib, tempfile, subprocess, time
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from synth import *
import sounds, score, soundfile
GEN = ('lp', 'hp', 'fade_in', 'fade_out', 'speed', 'cut', 'room', 'wet'); DUCK = 9.0; VOICE = -16.0; TARGET = -16.0; CEIL = db(-1.6)
CACHE = os.environ.get('OPENER_CACHE', os.path.join(tempfile.gettempdir(), 'reggie-opener-cache'))
SRC = hashlib.md5(b''.join(open(os.path.join(HERE, f), 'rb').read() for f in ('synth.py', 'sounds.py', 'score.py'))).hexdigest()
def job(a):
    kind, name, dur, o = a; p = os.path.join(CACHE, hashlib.md5((SRC + json.dumps(a, sort_keys=True)).encode()).hexdigest() + '.npy')
    if os.path.exists(p): return np.load(p).astype(float)
    if kind == 'music': y = score.make(name, dur, o)
    else:
        g = {k: o[k] for k in o if k in GEN}; y = sounds.make(name, {k: o[k] for k in o if k not in GEN})
        if 'speed' in g: y = warp(y, np.full(N(len(y) / SR / g['speed']), float(g['speed'])))
        if 'cut' in g: y = fade(y[:N(g['cut'])], 0, 0.05)
        if 'lp' in g: y = lp(y, g['lp'])
        if 'hp' in g: y = hp(y, g['hp'])
        if 'room' in g: y = verb(y, g['room'], g.get('wet', 0.3))
        y = fade(y, g.get('fade_in', 0), g.get('fade_out', 0))
    os.makedirs(CACHE, exist_ok=True); np.save(p + f'.{os.getpid()}.npy', y.astype(np.float32)); os.replace(p + f'.{os.getpid()}.npy', p); return y
def placeholder(dur):
    t = T(dur); f = 150 * (1 + 0.12 * wander(dur, 3, 1)); x = saw(f) * np.maximum(0, np.sin(2 * np.pi * 2.3 * t + 0.3)) ** 0.4; return fade(reso(x, 600, 3) + reso(x, 1300, 5) * 0.6, 0.01, 0.05)
def load_voice(d, i, dur):
    p = os.path.join(d, i + '.wav')
    if not os.path.exists(p): print(f'  voice {i}: no file, placeholder tone'); return placeholder(dur or 2.0), True
    x, r = soundfile.read(p, always_2d=True); x = x.mean(1)
    if r != SR: from math import gcd; k = gcd(r, SR); x = sg.resample_poly(x, SR // k, r // k)
    a = np.abs(x); on = np.nonzero(a > a.max() * 0.02)[0]; c = max(0, on[0] - N(0.006)); x = x[c:on[-1] + N(0.06)]
    if c > 0.01 * SR: print(f'  voice {i}: {c / SR:.3f} s of silence cut from its start')
    return fade(hp(x, 70), 0.004, 0.03), False  # starts exactly at the cue
def treat(x, kind):
    x = x / (np.abs(x).max() + 1e-9); x = level(x, VOICE, 0.4, 80)
    if kind in (None, '', 'none'): return verb(x, 'room', 0.05)
    if kind == 'yell': y = verb(drive(eq(x, 2400, 1, 2) * 1.0, 1.3) / 1.3, 'street', 0.26)
    elif kind == 'van': z = hp(x, 180); y = verb(eq(eq(z, 520, 3, 4), 1500, 3, 3), 'van', 0.55)
    elif kind == 'far': d = len(x) / SR; y = verb(svf(x, curve(d, (0, 4200), (d, 1700)), 0.7) * curve(d, (0, 1), (d, 0.45)), 'far', 0.6, 0.8)
    elif kind == 'woozy':
        x = np.concatenate([x, np.zeros(N(0.3))]); d = len(x) / SR; t = T(d)[:len(x)]; w = warp(x, 1 + 0.045 * np.sin(2 * np.pi * 1.1 * t)); w2 = warp(x, 0.985 + 0.05 * np.sin(2 * np.pi * 0.8 * t + 2))
        z = np.stack([svf(w[:, 0], 2100 + 700 * np.sin(2 * np.pi * 0.6 * t), 1.0), svf(w[:, 1] * 0.75 + w2[:, 1] * 0.5, 2100 + 700 * np.sin(2 * np.pi * 0.6 * t + 1.5), 1.0)], 1); y = np.zeros((len(z) + N(1.2), 2)); put(y, z, 0)
        for i, (q, g) in enumerate(((0.23, 0.36), (0.46, 0.2), (0.69, 0.1))): put(y, lp(z, 1300 - 250 * i), q, g, (-0.6, 0.6, -0.3)[i])
        y = verb(y, 'hall', 0.12)
    else: raise SystemExit(f'unknown voice treatment "{kind}". Known: none woozy far yell van')
    return level(y, VOICE, 0.4, 80)
def smooth(g, hop, up=0.25, down=0.06, look=0.08):
    """gain curve in dB per hop: goes down fast and a little early, comes back slowly"""
    k = int(look / hop); g = np.array([g[i:i + k + 1].min() for i in range(len(g))]); y = g.copy()
    for i in range(1, len(g)): c = np.exp(-hop / (down if g[i] < y[i - 1] else up)); y[i] = g[i] + (y[i - 1] - g[i]) * c
    return y
def mp3(x, p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', '-map_metadata', '-1', p], input=x.astype('<f4').tobytes(), capture_output=True)
    if r.returncode: raise SystemExit(r.stderr.decode())
def render(cue, vdir, say=print):
    n = N(cue['length']); music, fxb, vox = (np.zeros((n, 2)) for _ in range(3)); ms = sorted(cue.get('music', []), key=lambda m: m[0]); J = []
    for i, m in enumerate(ms):
        o = dict(m[2]) if len(m) > 2 else {}; g = o.pop('gain', 1.0); e = ms[i + 1][0] if i + 1 < len(ms) else cue['length']
        J.append((('music', m[1], round(e - m[0], 4), o), m[0], g, 0.0, music))
    for c in cue.get('fx', []): c = list(c) + [1.0, 0.0, {}][len(c) - 2:]; J.append((('fx', c[1], 0, c[4] or {}), c[0], c[2], c[3], fxb))
    with ProcessPoolExecutor(min(3, os.cpu_count())) as ex:
        for (a, t, g, p, bus), y in zip(J, ex.map(job, [j[0] for j in J])): put(bus, y, t, g, p)
    duck = np.zeros(n); spans = []
    for c in cue.get('voice', []):
        c = list(c) + [1.0, 0.0, 'none', {}][len(c) - 2:]; x, _ = load_voice(vdir, c[1], (c[5] or {}).get('dur')); d = len(x) / SR; put(vox, treat(x, c[4]), c[0], c[2], c[3]); spans.append((c[0], min(c[0] + d + (0.25 if c[4] == 'woozy' else 0.02), cue['length']), c[1]))
    hop = 0.02; k = int(cue['length'] / hop) + 1; gm, gf = np.zeros(k), np.zeros(k)
    def quiet(bus, want, most, a, b, v):  # as deep as needed, no deeper
        s = bus[N(a) if a else 0:N(b)]; l = L(np.convolve(np.pad(kpow(np.pad(s, ((N(0.1), N(0.1)), (0, 0))), 0.2, hop), 4, 'edge'), np.ones(9) / 9, 'valid')); return np.clip(v - want - l, -most, 0)
    for a, b, i in spans:
        v = lufs(vox[int(a * SR):N(b)])
        for bus, g, want, most in ((music, gm, DUCK, 16), (fxb, gf, 7, 10)): q = quiet(bus, want, most, a, b, v); j = int(a / hop); m = min(len(q), k - j); g[j:j + m] = np.minimum(g[j:j + m], q[:m])
    tt = np.arange(n) / SR; G = lambda g: db(np.interp(tt, np.arange(k) * hop, smooth(g, hop)))[:, None]; music *= G(gm); fxb *= G(gf); snd = fxb + vox
    f = 1 - np.clip((tt - cue['length'] + 0.06) / 0.05, 0, 1); music *= f[:, None]; snd *= f[:, None]; gain = 1.0
    for _ in range(4):  # one shared limiter: the two files are added in the browser and must not clip together
        gain *= db(TARGET - lufs((music + snd) * gain)) if _ == 0 else db(TARGET - lufs((music + snd) * gain * lim[:, None]))
        u = np.maximum(np.abs(sg.resample_poly(music + snd, 2, 1, axis=0)).max(1).reshape(-1, 2).max(1)[:n], np.maximum(np.abs(music).max(1), np.abs(snd).max(1))) * gain
        from scipy.ndimage import minimum_filter1d, uniform_filter1d
        w = N(0.004) | 1; lim = np.minimum(1, CEIL / np.maximum(u, 1e-9)); lim = minimum_filter1d(lim, 2 * w + 1); r = np.log(lim); h = np.exp(-1 / (0.12 * SR)); r = _rel(r, h); lim = np.exp(uniform_filter1d(r, w))
    return music * gain * lim[:, None], snd * gain * lim[:, None], {'spans': spans, 'limit_db': 20 * np.log10(lim.min()), 'gain_db': 20 * np.log10(gain), 'vox': vox * gain * lim[:, None], 'fx': fxb * gain * lim[:, None]}
@njit(cache=True)
def _rel(r, h):
    y = r.copy()
    for i in range(1, len(r)): y[i] = min(r[i], y[i - 1] * h)
    return y
def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; vd = os.environ.get('OPENER_VOICE') or next((d for d in (os.path.join(HERE, '../../voice'), os.path.join(HERE, '../../voice/opener/voice'), os.path.join(HERE, 'voice')) if os.path.exists(os.path.join(d, 'r1.wav'))), os.path.join(HERE, 'voice'))
    if '--voice' in sys.argv: vd = sys.argv[sys.argv.index('--voice') + 1]; a.remove(vd)
    t0 = time.time(); cue = json.load(open(a[0])); out = a[1]; os.makedirs(out, exist_ok=True); m, s, i = render(cue, vd)
    for n, x in (('music', m), ('sounds', s)): mp3(x, os.path.join(out, n + '.mp3'))
    if '--wav' in sys.argv: soundfile.write(os.path.join(out, 'sum.wav'), (m + s).astype(np.float32), SR, subtype='FLOAT'); np.savez(os.path.join(out, 'stems.npz'), m=m.astype('f4'), s=s.astype('f4'), vox=i['vox'].astype('f4'), fx=i['fx'].astype('f4'))
    print(f"{len(m) / SR:.3f} s, sum {lufs(m + s):.1f} LUFS, peak {20 * np.log10(np.abs(m + s).max()):.1f} dBFS, limiter at most {i['limit_db']:.1f} dB, voices from {os.path.normpath(vd)}")
    w = sorted(i['spans'])
    for (q, b, v), (q2, _, v2) in zip(w, w[1:]):
        if b > q2 + 0.05: print(f'  WARNING: {v} ends at {b:.2f}, after {v2} starts at {q2:.2f}')
    for q, b, v in i['spans']: z = slice(int(q * SR), N(b)); print(f"  {v}: {q:6.2f}-{b:6.2f}  voice {lufs(i['vox'][z]):6.1f}  music {lufs(m[z]) - lufs(i['vox'][z]):+6.1f} LU  effects {lufs(i['fx'][z]) - lufs(i['vox'][z]):+6.1f} LU")
    print(f'rendered in {time.time() - t0:.1f} s:', *(f"{n}.mp3 {os.path.getsize(os.path.join(out, n + '.mp3')) // 1024} KB" for n in ('music', 'sounds')))
if __name__ == '__main__': main()
