"""The score: original music, E minor by night, G major by day (the hub theme is in G, 145 BPM).
Every section is a function (dur, options) -> stereo; a section stops at its end but its room rings on."""
from synth import *
SEC, LV = {}, {}
def section(lv):
    def d(f): SEC[f.__name__] = f; LV[f.__name__] = lv; return f
    return d
class Tr:
    """a track: notes that begin after `dur` are left out, notes that pass it are damped"""
    def __init__(s, dur, tail=5.0): s.dur, s.b, s.w = dur, np.zeros((N(dur + tail), 2)), {}
    def add(s, x, t, g=1.0, p=0.0, send=0.15, kind='room', ring=False):
        if t >= s.dur - 0.02 or t < -0.01: return
        x = st(x); k = N(s.dur - max(t, 0) + 0.05)
        if not ring and len(x) > k: x = fade(x[:k], 0, 0.07)
        put(s.b, x, t, g, p)
        if send: put(s.w.setdefault(kind, np.zeros_like(s.b)), x, t, g * send, p)
    def out(s):
        y = s.b.copy()
        for k, w in s.w.items(): z = verb(w, k, 1, 0)[:len(y)]; y += z
        return fade(y, 0.002, 1.0)

# ---------- instruments ----------
@lru_cache(None)
def upright(m, d, v=1.0, slide=0.0):
    n = d + 0.25; t = T(n); f = hz(m + slide * np.exp(-t / 0.035)); x = pluck(f, n, 2.6, 0.42, 900 + 1500 * v, 0.24, m, mute=d, soft=0.45)
    x = x / np.abs(x).max(); x += reso(x, 98, 3) * 0.5 + reso(x, 196, 4) * 0.35; x[:N(0.03)] += lp(noise(0.03, 3), 900) * np.exp(-T(0.03) / 0.008) * 0.8
    y = drive(eq(x, 750, 0.9, 5), 1.6) * 0.55 * v; return fade(y, 0.001, 0.05)
@lru_cache(None)
def snap(s=0):
    d = 0.16; t = T(d); y = sum(np.exp(-np.maximum(t - q, 0) / 0.011) * (t >= q) * a for q, a in ((0, 0.35), (0.009, 0.6), (0.017, 1))); w = noise(d, 50 + s); return (bp(w, 1900, 3100) * 2.6 + bp(w, 900, 1500) * 0.8 + hp(w, 4500) * 0.35) * y * 1.3
@lru_cache(None)
def brush(kind, d=0.3, s=0):
    w = noise(d, 60 + s, -1); t = T(d)
    if kind == 'tap': return bp(w, 500, 8000) * (np.exp(-t / 0.045) + 0.25 * np.exp(-t / 0.12)) * 1.6 + _p(np.sin(phase(190 + 60 * np.exp(-T(0.1) / 0.01))) * np.exp(-T(0.1) / 0.03) * 0.35, d)
    return bp(w, 1400, 9000) * np.sin(np.pi * t / d) ** 1.3 * 0.5
def _p(x, d): y = np.zeros(N(d)); k = min(len(x), len(y)); y[:k] = x[:k]; return y
@lru_cache(None)
def kick(v=1.0, hard=0.3):
    d = 0.45; t = T(d); y = np.sin(phase(50 + 130 * np.exp(-t / 0.018) + 40 * hard * np.exp(-t / 0.06))) * np.exp(-t / (0.11 + 0.05 * hard)) * 1.1 + _p(bp(noise(0.03, 7), 900, 5500) * np.exp(-T(0.03) / 0.005) * (0.4 + 2 * hard), d); return drive(y, 1.2 + hard * 1.5) * 0.8 * v
@lru_cache(None)
def snare(v=1.0, s=0, d=0.4):
    t = T(d); w = noise(d, 70 + s, 1); y = bp(w, 1200, 11000) * (np.exp(-t / 0.06) + 0.3 * np.exp(-t / 0.13)) * 1.5 + np.sin(phase(188 + 90 * np.exp(-t / 0.012))) * np.exp(-t / 0.055) * 0.8 + np.sin(phase(331 + 60 * np.exp(-t / 0.012))) * np.exp(-t / 0.035) * 0.4; return drive(y, 1.8) * 0.6 * v
@lru_cache(None)
def hat(v=1.0, op=0.0, s=0):
    d = 0.07 + op; t = T(d + 0.05); r = rs(s + 5); m = sum(np.sign(np.sin(2 * np.pi * f * t + r.uniform(0, 6))) for f in (3170, 4243, 5381, 6007, 7013, 8123)) * 0.05; return hp(m + noise(d + 0.05, 80 + s) * 0.9, 7000) * np.exp(-t / (0.018 + op * 0.35)) * v
@lru_cache(None)
def crash(v=1.0, d=2.6, s=0):
    t = T(d); w = noise(d, 90 + s, 1) * 0.8 + metal(s + 30, 700, 15000, 90, 2.2, d, 0.1) * 0.25; w = st(w) + np.stack([hp(noise(d, s + 1), 5000), hp(noise(d, s + 2), 5000)], 1) * 0.5; e = 0.4 * np.exp(-t / 0.05) + 0.6 * np.exp(-t / 0.6); return hp(w, 1300) * e[:, None] * v * 0.8
@lru_cache(None)
def tom(m, v=1.0): d = 0.6; t = T(d); f = float(hz(m)); return drive(np.sin(phase(f * (1 + 0.5 * np.exp(-t / 0.03)))) * np.exp(-t / 0.13) + _p(bp(noise(0.05, 5), 300, 4000) * np.exp(-T(0.05) / 0.01) * 1.4, d), 1.6) * 0.7 * v
@lru_cache(None)
def clap(s=0): d = 0.3; t = T(d); e = sum(np.exp(-np.maximum(t - q, 0) / b) * (t >= q) for q, b in ((0, 0.006), (0.011, 0.006), (0.021, 0.006), (0.03, 0.05))); return bp(noise(d, 110 + s), 800, 5200) * e * 1.1
def clarinet(notes, dur, v=1.0, seed=1):
    """notes: (start s, midi, length s). One breath line with scoops, breath noise, late vibrato."""
    f = np.full(N(dur), float(hz(notes[0][1]))); e = np.zeros(N(dur)); vib = np.zeros(N(dur))
    for q, m, d in notes:
        i = N(q) if q > 0 else 0; k = min(N(d), len(f) - i)
        if k <= 0: continue
        h = np.arange(k) / SR; f[i:] = hz(m); f[i:i + k] = hz(m - 0.7 * np.exp(-h / 0.03)); w = np.minimum(1, h / 0.03) * np.minimum(1, (d - h).clip(0) / 0.05) * (0.8 + 0.2 * np.sin(np.pi * h / d)); e[i:i + k] = np.maximum(e[i:i + k], w); vib[i:i + k] = np.clip((h - 0.22) / 0.2, 0, 1)
    f = lp(np.concatenate([np.full(200, f[0]), f]), 45, 1)[200:]; f *= 1 + 0.006 * vib * np.sin(2 * np.pi * 5.1 * np.arange(len(f)) / SR) + 0.001 * wander(dur, 8, seed)[:len(f)]; e = lp(e, 40, 1); ph = phase(f)
    y = sum(a * np.sin(k * ph) * e ** (1 + 0.18 * k) for k, a in ((1, 1), (2, 0.05), (3, 0.5), (4, 0.05), (5, 0.28), (6, 0.06), (7, 0.17), (8, 0.06), (9, 0.11), (11, 0.06), (13, 0.03)))
    y += bp(noise(dur, seed), 900, 6000)[:len(y)] * e * 0.1; return eq(y, 1500, 1, 3) * 0.4 * v
@lru_cache(None)
def wah(ms, d=0.1, up=True, v=1.0, lo=450, hi=2300):
    """muted guitar chop through a wah pedal"""
    n = d + 0.25; x = np.zeros(N(n))
    for i, m in enumerate(ms): p = pluck(float(hz(m)), n, 1.6, 0.2, 7000, 0.13, m + i, mute=d); k = N(0.004 * i); x[k:] += p[:len(p) - k] / np.abs(p).max()
    x = drive(x / len(ms) ** 0.6, 2.2); t = T(n); f = lo + (hi - lo) * (np.minimum(1, t / max(0.08, d)) if up else np.exp(-t / max(0.07, d * 0.6))); return fade(svf(x, f, 3.2, 'bp') * 1.3 + hp(x, 2500) * 0.12, 0.001, 0.04) * v
@lru_cache(None)
def vibes(m, d=2.2, v=1.0): t = T(d); f = float(hz(m)); return (modal([f, f * 3.98, f * 9.2], [d * 1.1, 0.5, 0.1], [1, 0.25, 0.12], d, m) * (0.78 + 0.22 * np.sin(2 * np.pi * 5.2 * t))) * v * 0.35
@lru_cache(None)
def musicbox(m, d=1.8, v=1.0): f = float(hz(m)); return (modal([f, f * 2.02, f * 5.9, f * 9.7], [1.5, 0.8, 0.25, 0.1], [1, 0.25, 0.3, 0.12], d, m) + _p(bp(noise(0.02, 3), 2500, 9000) * np.exp(-T(0.02) / 0.003) * 0.5, d)) * v * 0.35
@lru_cache(None)
def brass(m, d, v=1.0, kind='bone', fall=0.0, wahs=0, growl=0.0):
    """three players; louder = brighter. kind bone | tuba | trumpet. wahs: plunger mute moves"""
    n = d + 0.14; t = T(n); e = np.minimum(1, t / 0.035) * (0.78 + 0.22 * np.exp(-t / 0.12)) * np.clip((n - t) / 0.13, 0, 1); y = np.zeros(len(t)); r = rs(int(m * 7))
    for i in range(3): f = hz(m + 0.07 * (i - 1) - 0.8 * np.exp(-t / 0.022) - fall * np.clip((t - d * 0.55) / (d * 0.45 + 0.14), 0, 1) ** 1.5) * (1 + 0.0035 * np.clip(t / 0.3 - 0.6, 0, 1) * np.sin(2 * np.pi * 5.3 * t + i) + 0.0015 * wander(n, 9, i + int(m))); y += saw(f, r.random())
    if growl: y *= 1 - growl * (0.5 + 0.5 * np.sin(2 * np.pi * 27 * t)) ** 2
    b = {'bone': (420, 2900), 'tuba': (170, 1100), 'trumpet': (700, 5200)}[kind]; y = svf(y * e, b[0] + b[1] * v * e ** 2 * (0.6 + 0.4 * np.exp(-t / 0.09)), 0.9) * 0.4
    y = eq(y, {'bone': 560, 'tuba': 230, 'trumpet': 1250}[kind], 1.2, 5)
    if wahs: y = svf(y, 380 + 1500 * np.abs(np.sin(np.pi * wahs * t / d)) ** 1.5, 2.6, 'bp') * 2.4
    return fade(drive(y, 1.6) * 0.6 * v, 0.001, 0.03)
@lru_cache(None)
def dirty(m, d, v=1.0):
    """dirty bass: pulse through a growling filter"""
    n = d + 0.06; t = T(n); f = np.full(len(t), float(hz(m))); x = saw(f, 0, 0.5) * 0.6 + saw(f * 1.006, 0.3) * 0.6 + np.sin(phase(f)) * 0.7; y = svf(drive(x, 3), 260 + 1500 * np.exp(-t / 0.14), 2.2); return fade(drive(y, 2.5) * 0.45 * v, 0.003, 0.05)
def cab(x): return lp(lp(eq(eq(hp(x, 85), 130, 1, 3), 2600, 1.1, 6), 5200, 3), 7500, 2)
@lru_cache(None)
def power(m, d, seed=0, mute=False, v=1.0):
    """distorted power chord, one take; play two takes left and right"""
    n = d + 0.1; x = np.zeros(N(n))
    for i, q in enumerate((0, 7, 12)): p = pluck(float(hz(m + q)) * (1 + 0.0012 * (seed - 0.5)), n, 0.28 if mute else 5, 0.3 if mute else 0.12, 2500 if mute else 7000, 0.11, seed * 50 + m + i, mute=d); x += p / np.abs(p).max()
    return fade(cab(drive(hp(x, 120), 16)) * 0.35 * v, 0.001, 0.03)
@lru_cache(None)
def nylon(m, d=2.5, v=1.0): x = pluck(float(hz(m)), d, 3.0, 0.42, 2600 * (0.5 + 0.6 * v), 0.27, m * 3, soft=0.35); x /= np.abs(x).max(); x += reso(x, 104, 5) * 0.5 + reso(x, 212, 5) * 0.4; return fade(x * 0.5 * v, 0.0012, 0.3)
def harmonica(notes, dur, v=1.0):
    y = np.zeros((N(dur), 2)); f = np.full(N(dur), float(hz(notes[0][1]))); e = np.zeros(N(dur)); t = T(dur); tr = np.zeros(N(dur))
    for q, m, d, *bend in notes:
        i = N(q) if q > 0 else 0; k = min(N(d), len(f) - i)
        if k <= 0: continue
        h = np.arange(k) / SR; f[i:] = hz(m); f[i:i + k] = hz(m - (bend[0] if bend else 0.25) * np.exp(-h / 0.06)); e[i:i + k] = np.minimum(1, h / 0.05) * np.minimum(1, (d - h).clip(0) / 0.09) * (0.75 + 0.25 * np.sin(np.pi * np.minimum(1, h / d))); tr[i:i + k] = np.clip((h - 0.15) / 0.3, 0, 1)
    f = lp(np.concatenate([np.full(300, f[0]), f]), 40, 1)[300:]; w = np.sin(2 * np.pi * 5.4 * t); e = lp(e, 35, 1) * (1 + 0.28 * tr * w)
    for dt, p in ((-0.0012, -0.3), (0.0014, 0.3)): put(y, saw(f * (1 + dt + 0.0025 * tr * w), 0, 0.28), 0, 0.5, p)
    y = np.stack([svf(y[:, c], 700 + 2600 * e.clip(0, 1.2), 0.8) for c in (0, 1)], 1); y = eq(eq(hp(y, 260), 950, 1.5, 4), 2700, 2, 5); return (y + st(bp(noise(dur, 4), 1500, 7000) * 0.03)) * (e * 0.32 * v)[:, None]
@lru_cache(None)
def choir(ms, d, a=0.3, r=1.5, v=1.0, vowel='ah'):
    """many detuned voices sung through an open vowel"""
    n = d + r; t = T(n); y = np.zeros((len(t), 2)); q = rs(5)
    for m in ms:
        for i in range(5): f = hz(m + q.normal(0, 0.07)) * (1 + 0.006 * np.clip(t / 0.6, 0, 1) * np.sin(2 * np.pi * q.uniform(4.6, 5.9) * t + q.uniform(0, 6)) + 0.002 * wander(n, 4, int(q.integers(999)))); put(y, saw(f, q.random()), 0, 0.3, q.uniform(-0.9, 0.9))
    F = {'ah': ((760, 5, 1), (1180, 7, 0.7), (2750, 9, 0.35), (3500, 9, 0.2)), 'oh': ((470, 5, 1), (820, 7, 0.6), (2600, 9, 0.15), (3300, 9, 0.1))}[vowel]; y = sum(reso(y, f, w) * g for f, w, g in F) + lp(y, 500) * 0.12
    return y * (np.minimum(1, t / a) * np.clip((n - t) / r, 0, 1) ** 1.5)[:, None] * v / len(ms) ** 0.5
@lru_cache(None)
def strings(m, d, v=1.0, trem=0.0, a=0.15):
    n = d + 0.3; t = T(n); y = np.zeros((len(t), 2)); q = rs(int(m * 3))
    for i in range(6): put(y, saw(hz(m + q.normal(0, 0.05)) * (1 + 0.004 * np.sin(2 * np.pi * q.uniform(5, 6.2) * t + i)), q.random()), 0, 0.16, q.uniform(-0.8, 0.8))
    e = np.minimum(1, t / a) * np.clip((n - t) / 0.3, 0, 1)
    if trem: e = e * (0.45 + 0.55 * np.abs(np.sin(np.pi * trem * t)))
    return eq(lp(hp(y, 180), 5200), 2600, 1, 3) * e[:, None] * v
def subhit(v=1.0): t = T(1.8); return drive(np.sin(phase(34 + 70 * np.exp(-t / 0.05))) * np.exp(-t / 0.42), 1.8) * 0.8 * v

# ---------- sections ----------
def swing(s, bpm, amt=0.58): return (s // 2 * 2 + (2 * amt if s % 2 else 0)) * 15 / bpm
NB = [(0, 28, 2.6), (3, 35, 1), (6, 40, 1.2), (7, 38, 1), (10, 37, 1.6), (12, 33, 1.5), (14, 31, 0.8), (15, 30, 0.8),
      (16, 28, 2.6), (19, 28, 0.6), (22, 31, 1.2), (24, 30, 1.6), (27, 36, 1), (28, 35, 1.6), (30, 35, 1),
      (32, 28, 2.6), (35, 35, 1), (38, 40, 1.2), (39, 38, 1), (42, 37, 1.6), (44, 33, 1.5), (46, 31, 0.8), (47, 30, 0.8),
      (48, 28, 2), (51, 31, 1), (54, 33, 1.3), (56, 36, 1.6), (58, 35, 1.4), (60, 39, 1.2), (62, 35, 1.2)]
NL = [(18, 71, 1.5), (20, 73, 1), (21, 76, 3.6), (26, 73, 1), (27, 74, 1), (28, 71, 1.7), (30, 67, 3), (50, 66, 1.4), (52, 69, 1), (53, 67, 1), (54, 64, 4), (59, 62, 1), (60, 63, 1.2), (62, 66, 1.5)]
@section(-19)
def night(dur, bpm=94, lead=1):
    """sneaky trash night groove in E minor; lead 0 = without the clarinet"""
    o = Tr(dur); S = 15 / bpm; q = lambda s: swing(s, bpm); bars = int(dur / (16 * S)) + 1
    for b in range(bars):
        B = b * 16 * S
        for s in range(16):
            u = B + q(s); k = b * 16 + s
            if b and s in (0, 7, 10): o.add(kick((1, 0.55, 0.8)[(0, 7, 10).index(s)], 0.15), u, 0.75, 0, 0.05)
            if s in (4, 12): o.add(snap(b % 3), u, 0.62, -0.25, 0.35, 'plate'); o.add(snap(b % 3 + 4), u + 0.006, 0.45, 0.3, 0.35, 'plate')
            if b and s in (4, 12): o.add(brush('tap', 0.35, k % 4), u + 0.008, 0.5, 0.1, 0.2)
            if b and s in (6, 9, 15): o.add(brush('tap', 0.2, s), u, 0.13, 0.15)
            if s % 4 == 0: o.add(brush('swirl', 4 * S, s // 4), u, 0.34 if b else 0.24, -0.2 + 0.4 * (s // 4 % 2))
            o.add(hat((0.5, 0.2, 0.36, 0.24)[s % 4], 0.12 if s == 14 and b % 2 else 0, s), u, 0.28 if b else 0.14, 0.35)
        ch = ((64, 67, 71, 73), (64, 67, 71, 73), (62, 66, 69, 73), (63, 69, 73, 78))[b % 4]
        for s, d, up in ((2, 0.05, True), (3, 0.05, True), (6, 0.16, False), (11, 0.05, True), (14, 0.2, True)):
            if b or s > 8: o.add(wah(ch[:3], d, up), B + q(s), 0.3, -0.5, 0.15)
        for i, m in enumerate((52, 62, 67, 73) if b % 4 < 3 else (51, 57, 61, 66)): o.add(vibes(m, 2.4), B + 0.012 * i, 0.3, 0.45, 0.3, 'plate')
    for c in range(bars // 4 + 1):
        for s, m, d in NB: o.add(upright(m + (0 if m > 29 else 0), d * S, 1 if s % 8 == 0 else 0.85, -1.0 if m == 40 else 0), c * 64 * S + q(s), 0.95, 0, 0.06)
        if lead:
            ln = [(q(s) + c * 64 * S, m, d * S * 0.95) for s, m, d in NL if q(s) + c * 64 * S < dur]
            if ln: o.add(clarinet(ln, dur + 0.5), 0, 0.62, 0.15, 0.4, 'plate')
    return o.out()
@section(-22)
def tension(dur, note=28):
    """headlights: one hit, then a drone that opens and a pulse that creeps closer"""
    o = Tr(dur); t = T(dur + 0.3); u = np.clip(t / dur, 0, 1); o.add(subhit(), 0, 1, 0, 0.2, 'hall', True); o.add(crash(0.5, 2.6, 3), 0, 0.35, 0.2, 0.3, 'hall', True)
    for s, p in ((-1, -0.6), (1, 0.6)): d = saw(hz(note + 0.06 * s) * (1 + 0.002 * wander(dur + 0.3, 1, s + 3)), 0.3) * 0.5 + saw(hz(note + 12 + 0.05 * s + 0 * t), 0.1) * 0.35 + saw(hz(note + 19 - 0.04 * s + 0 * t), 0.6) * 0.16; o.add(drive(svf(d, 160 + 900 * u ** 1.4 + 90 * np.sin(2 * np.pi * 0.37 * t + s), 1.8), 1.6) * np.minimum(1, t / 0.08) * (0.6 + 0.4 * u), 0, 0.5, p, 0.2, 'hall')
    for m, p, g in ((71, -0.5, 1), (72, 0.5, 0.8), (77, 0.1, 0.6)): o.add(strings(m, dur, 1, 11.0, max(0.5, dur * 0.7)), 0, 0.17 * g, p, 0.5, 'hall')
    q, k = 0.45, 0
    while q < dur: o.add(upright(note if k % 4 < 3 else note + 1, 0.12, 0.8), q, 0.5 + 0.5 * q / dur, 0, 0.1); o.add(tom(38, 0.5), q, 0.35 + 0.4 * q / dur, 0, 0.3, 'hall'); q += 0.33 if k % 2 == 0 else 0.33 * (1.15 - 0.35 * q / dur); k += 1
    for i, q in enumerate(np.arange(1.1, dur, 1.7)): o.add(vibes((82, 77, 83, 76)[i % 4], 2.4), q, 0.4, (-1) ** i * 0.6, 0.8, 'hall')
    return o.out()
@section(-16.5)
def menace(dur, bpm=78):
    """Buck's theme: tuba, trombones and dirty bass stomp; a muted horn snickers"""
    o = Tr(dur); S = 30 / bpm; R = [(0, 28, 1.3), (1.5, 28, 0.45), (2, 31, 0.9), (3.5, 30, 0.4), (4, 34, 1.3), (5.5, 33, 0.45), (6, 31, 0.9), (7, 27, 0.9), (8, 28, 1.8), (10.5, 28, 0.4), (11, 35, 0.8), (12, 29, 1.4), (13.5, 28, 0.4), (14, 26, 0.8), (15, 27, 0.8)]; o.add(subhit(0.8), 0, 0.8, 0, 0.2, 'hall', True); o.add(crash(0.6, 2.6, 4), 0, 0.4, 0.3, 0.2, 'hall', True)
    for b in range(int(dur / (16 * S)) + 1):
        B = b * 16 * S
        for s, m, d in R:
            u = B + s * S; o.add(eq(dirty(m, d * S), 1500, 0.8, 5), u, 0.55); o.add(brass(m, d * S, 0.9, 'tuba'), u, 0.8, 0, 0.15); o.add(eq(brass(m + 12, d * S, 1.3, 'bone', growl=0.5), 1900, 0.8, 7), u, 0.6, -0.3, 0.25); o.add(eq(brass(m + 19, d * S, 1.2, 'bone', growl=0.4), 1900, 0.8, 7), u, 0.3, 0.35, 0.25)
        for s in (0, 1.5, 3.5, 8, 9.5, 11): o.add(kick(1, 0.6), B + s * S, 0.9)
        for s in (4, 12): o.add(snare(1, 2), B + s * S, 0.8, 0, 0.35, 'plate'); o.add(clap(), B + s * S, 0.4, 0, 0.3, 'plate'); o.add(metal(66, 420, 6000, 18, 0.35, 0.6), B + s * S, 0.3, 0.4, 0.3)
        for s in range(16): o.add(hat(0.6 if s % 2 else 0.35, 0.1 if s % 8 == 7 else 0, s), B + s * S, 0.3, 0.4)
        for s, m in ((9, 70), (9.33, 69), (9.67, 68), (10, 67)): o.add(brass(m, S * 0.27, 0.9, 'trumpet', wahs=1), B + s * S, 0.36, 0.5, 0.35)
        o.add(brass(64, S * 1.4, 0.9, 'trumpet', fall=5, wahs=2), B + 2.4 * S, 0.3, 0.5, 0.35)
    return o.out()
@section(-21)
def woozy(dur, bpm=94, hold=0.5):
    """the night groove melts: it slows to `hold` speed, sags, blurs; a music box goes on, bent"""
    t = T(dur); sp = hold + (1 - hold) * np.exp(-t / min(1.8, dur * 0.25)); sp *= 1 + 0.045 * np.sin(2 * np.pi * 0.55 * t) * np.minimum(1, t / 1.0) + 0.02 * wander(dur, 1.3, 4); src = night(min(dur, float(np.sum(sp)) / SR + 0.1), bpm); x = warp(src, sp)
    c = curve(dur, (0, 9000), (min(1.5, dur * 0.3), 1900), (min(5, dur * 0.7), 750), (dur, 420)); g = curve(dur, (0, 1), (min(4, dur * 0.6), 0.75), (dur, 0.4)); x = np.stack([svf(x[:, i], c * (1 + 0.25 * np.sin(2 * np.pi * 0.4 * t + i * 2)), 1.1) for i in (0, 1)], 1) * g[:, None]; x = chorus(x, 0.006, 0.45, 0.8)
    o = Tr(dur); o.add(x, 0, 1, 0, 0.3, 'hall'); bend = lambda y, q, i: warp(y, 1 + 0.035 * np.sin(2 * np.pi * 0.9 * (T(len(y) / SR)[:len(y)] + q)) + 0.012 * (-1) ** i); q, S = min(1.2, dur * 0.2), 0.24
    while q < dur:  # the clarinet tune, in half time, on a tired music box
        for i, (s, m, d) in enumerate(NL): u = q + (s - 18) * S * (1 + 0.006 * (s - 18)); o.add(bend(musicbox(m + 12), u, i), u, 0.42, 0.5 * np.sin(u * 1.3), 0.7, 'hall'); o.add(bend(musicbox(m + 12), u, i + 1), u + 0.31, 0.15, -0.5 * np.sin(u * 1.3), 0.7, 'hall')
        q += 64 * S * 1.15
    p = choir((52, 59, 61, 67), dur, min(2.5, dur * 0.4), 0.3, 1, 'oh'); o.add(warp(p, 1 + 0.02 * np.sin(2 * np.pi * 0.3 * T(len(p) / SR))), 0, 0.5, 0, 0.5, 'hall'); return o.out()
@section(-15)
def fight(dur, bpm=178):
    """Roxy: a short punk burst; the last two beats are stops"""
    o = Tr(dur); S = 15 / bpm; n = int(dur / S); R = [40, 40, 40, 40, 43, 0, 42, 40, 40, 40, 40, 40, 38, 0, 39, 0] + [40, 40, 40, 40, 43, 0, 45, 43, 46, 0, 45, 0, 43, 42, 38, 39]; o.add(crash(1, 2.6, 5), 0, 0.5, 0.4, 0.15, 'plate'); stop = n - 8 if n > 24 else n
    for k in range(0, stop, 2):
        m = R[(k // 2) % 32]
        if m: acc = (k // 2) % 32 not in (1, 2, 3, 9, 10, 11, 17, 18, 19); [o.add(power(m, S * (3.6 if R[(k // 2 + 1) % 32] == 0 else 1.8), z, not acc), k * S + 0.002 * z, 0.8, p, 0.12) for z, p in ((0, -0.8), (1, 0.8))]; o.add(dirty(m - 12, S * 1.8), k * S, 0.5)
        if (k // 2) % 32 == 15: o.add(crash(1, 2.0, 6), k * S + 2 * S, 0.4, -0.4, 0.15, 'plate')
    for k in range(stop):
        b = k % 16
        if b in (0, 6, 8, 10): o.add(kick(1, 0.9), k * S, 0.95, 0, 0.06)
        if b in (4, 12): o.add(snare(1, k % 3), k * S, 1.0, 0, 0.3, 'plate')
        if b % 2 == 0: o.add(hat(1, 0.16, b), k * S, 0.34, 0.35)
    if stop < n:
        for i, k in enumerate((stop, stop + 3)):
            for z, p in ((0, -0.8), (1, 0.8)): o.add(power((46, 45)[i], S * 2.2, z), k * S, 0.85, p, 0.2)
            o.add(kick(1, 0.9), k * S, 1); o.add(snare(1, 1), k * S, 0.9, 0, 0.4, 'plate'); o.add(crash(1, 1.2, 7), k * S, 0.35, 0, 0.1); o.add(dirty((34, 33)[i], S * 2.2), k * S, 0.55)
        for i in range(2): o.add(snare(0.7 + 0.3 * i, i), (n - 2 + i) * S, 0.8, 0, 0.3, 'plate')
    return o.out()
@section(-15)
def riser(dur, gap=0.13):
    """over the dominant D: climbs, quickens, then sucks in for `gap` s before the next section"""
    o = Tr(dur); d = dur - gap; t = T(d); u = t / d; e = 0.12 + 0.88 * u ** 1.7
    for i in range(4):  # endless climb
        w = (u * 1.0 + i / 4) % 1; f = hz(38 + 48 * w); o.add((saw(f, i * 0.2) + saw(f * 1.006, 0.4)) * np.sin(np.pi * w) ** 2 * e * 0.2, 0, 0.5, (-0.6, 0.6, -0.2, 0.2)[i], 0.3, 'hall')
    for m, g in ((38, 0.5), (50, 0.5), (57, 0.5), (62, 0.45), (64, 0.3), (69, 0.3), (72, 0.3)): y = strings(m, d, g, 0, 0.1)[:len(t)]; o.add(y * (e * (0.6 + 0.4 * np.sin(phase(4 + 12 * u ** 2))))[:len(y), None], 0, 0.6, 0, 0.3, 'hall')
    c = choir((62, 66, 69, 74), d, d * 0.9, 0.05, 1)[:len(t)]; o.add(c, 0, 0.8, 0, 0.4, 'hall'); n = svf(noise(d, 3), 400 + 9000 * u ** 2, 2, 'bp') * u ** 2.5; o.add(n, 0, 0.9, 0, 0.2, 'hall'); q, k = 0.0, 0
    while q < d: v = 0.25 + 0.75 * q / d; o.add(tom(38 + 7 * (q / d) ** 2, v), q, 0.8, (-1) ** k * 0.3, 0.25, 'hall'); o.add(snare(1, k % 3), q, 0.5 * (q / d) ** 2.5, 0, 0.2, 'plate'); q += max(0.055, 0.5 * (1 - q / d) ** 0.8); k += 1
    y = o.out(); k = N(d); y[k:k + N(0.03)] *= np.linspace(1, 0.15, N(0.03))[:, None]; y[k + N(0.03):] *= 0.15; return y
@section(-10)
def boom(dur, loud=1.0):
    """the hit, then a golden G major choir that shimmers, sags and crumbles into falling sparkles"""
    o = Tr(dur); o.add(subhit(1.2), 0, 1.0 * loud, 0, 0.3, 'hall', True); o.add(kick(1, 1), 0, 1.0); o.add(crash(1.2, 4, 8), 0, 0.9, -0.3, 0.3, 'hall', True); o.add(crash(1, 4, 9), 0.01, 0.7, 0.5, 0.3, 'hall', True); [o.add(tom(m, 1), 0, 0.5, p, 0.4, 'hall') for m, p in ((31, -0.3), (43, 0.3))]
    for m, k, g in ((31, 'tuba', 1), (43, 'bone', 0.8), (50, 'bone', 0.6), (55, 'bone', 0.5), (59, 'bone', 0.45), (62, 'trumpet', 0.35), (67, 'trumpet', 0.35), (74, 'trumpet', 0.25)): o.add(brass(m, min(1.5, dur), 1, k), 0, g * 0.8, (m % 5 - 2) * 0.25, 0.4, 'hall')
    t = T(dur); sag = 1 - 0.055 * np.clip((t / dur - 0.55) / 0.45, 0, 1) ** 2; e = np.minimum(1, t / 0.25) * np.clip(1 - t / dur, 0, 1) ** 1.1
    c = warp(choir((55, 62, 66, 67, 71, 74, 78, 81), dur, 0.2, 0.3, 1), sag); c = np.stack([svf(c[:, i], curve(dur, (0, 9000), (0.5 * dur, 5000), (dur, 500)), 0.7) for i in (0, 1)], 1); o.add(c * (e * (0.8 + 0.2 * np.sin(phase(np.full(len(t), 6.5)))))[:, None], 0, 1.25, 0, 0.6, 'heaven')
    r = rs(4); P = [103, 98, 95, 93, 91, 90, 86, 83, 81, 79, 78, 74, 71, 67]
    for i in range(int(dur * 11)): q = 0.25 + (dur - 0.5) * r.random() ** 1.25; z = np.clip(q / dur * 11 + r.integers(-2, 4), 0, 13); o.add(musicbox(P[int(z)], 1.6), q, 0.34 * (1 - 0.7 * q / dur) * r.uniform(0.3, 1), r.uniform(-0.95, 0.95), 0.6, 'heaven')
    return fade(o.out(), 0, 2.5)
@section(-27)
def black(dur, bpm=58, beats=4):
    """almost nothing: the ring in his ears fades, a heart slows and stops listening"""
    from sounds import heartbeat
    o = Tr(dur); t = T(dur); gap = 60 / bpm
    o.add(sum(np.sin(2 * np.pi * f * t) * a for f, a in ((3136, 1), (3143, 0.6))) * np.exp(-t / (dur * 0.22)) * 0.012, 0, 1, 0, 0.3, 'hall'); q, k = 0.15, 0
    while q < dur - 0.3 and k < beats: o.add(heartbeat(), q, 0.9 * 0.8 ** k); q += gap * 1.22 ** k; k += 1
    return o.out()
@section(-60)
def rest(dur):
    """no music, for a comic stop; the room of the section before rings on"""
    return np.zeros((N(dur), 2))
DAY = [(0, 62, 0.5), (0.5, 67, 0.5), (1, 71, 1.5), (2.5, 69, 0.5), (3, 76, 1.5), (4.5, 74, 2.5), (8, 71, 0.5), (8.5, 74, 0.5), (9, 69, 1.5), (10.5, 67, 0.5), (11, 64, 1.5), (12.5, 62, 2.5)]  # the day tune, in beats
@section(-22)
def day(dur, bpm=80):
    """one soft guitar, then the same phrase on a harmonica"""
    o = Tr(dur); S = 60 / bpm; C = [(43, 59, 62, 69), (48, 55, 64, 71), (40, 55, 62, 66), (48, 55, 62, 64), (43, 59, 62, 67), (45, 55, 60, 64), (38, 57, 60, 67), (38, 57, 60, 66)]; r = rs(2)
    for b in range(int(dur / (4 * S)) + 1):
        c = C[b % 8]
        for s, i in ((0, 0), (1, 2), (1.5, 3), (2, 1), (3, 2), (3.5, 3)): o.add(nylon(c[i], 2.8, r.uniform(0.6, 0.8) if s else 0.9), (b * 4 + s) * S + r.uniform(0, 0.012) * (s > 0), 0.55, -0.25, 0.25, 'plate')
    for c in range(int(dur / (32 * S)) + 1):
        for s, m, d in DAY: o.add(nylon(m, 2.6), (s + 32 * c) * S, 0.85, 0.05, 0.3, 'plate')
        h = [((s + 16 + 32 * c) * S, m, d * S * 0.97, 0.9 if d > 1 else 0.3) for s, m, d in DAY if (s + 16 + 32 * c) * S < dur]
        if h: o.add(harmonica(h, dur + 0.6), 0, 0.62, 0.2, 0.4, 'plate')
    return fade(o.out(), 0, 1.5)
def _hit(o, t, end, d=2.6):
    """the big last chord: G with a proud 9 (end I) or D13 that asks for the hub's G (end V)"""
    R = {'I': (31, (43, 50, 55, 59, 62, 67, 71, 74), (67, 74, 81)), 'V': (26, (42, 48, 52, 59, 62, 66, 71, 74), (66, 71, 76))}[end]; o.add(subhit(1), t, 0.9, 0, 0.2, 'hall', True); o.add(kick(1, 0.9), t, 1); o.add(snare(1, 1), t, 0.8, 0, 0.5, 'hall'); o.add(crash(1.1, 3.5, 8), t, 0.7, -0.4, 0.3, 'hall', True); o.add(crash(1, 3.5, 9), t, 0.6, 0.5, 0.3, 'hall', True)
    o.add(brass(R[0] + 0, d * 0.5, 1, 'tuba'), t, 0.9); o.add(dirty(R[0], d * 0.5), t, 0.5)
    for i, m in enumerate(R[1]): o.add(brass(m, d * 0.45, 1, 'bone' if m < 62 else 'trumpet'), t, 0.42, (i % 3 - 1) * 0.55, 0.35, 'hall')
    for z, p in ((0, -0.8), (1, 0.8)): o.add(power(R[0] + 12, d * 0.7, z), t, 0.5, p, 0.2)
    for i, m in enumerate(R[2]): o.add(vibes(m + 12, 2.4), t + 0.03 * i, 0.5, 0.3, 0.5, 'hall'); o.add(musicbox(m + 24, 1.8), t + 0.05 * i, 0.4, -0.3, 0.6, 'hall')
    o.add(choir(R[1][2:], d * 0.6, 0.05, d * 0.5, 1), t, 0.5, 0, 0.5, 'hall')
@section(-12.5)
def hero(dur, hit=None, end='I', turn=1, bars=None):
    """the day tune as a proud funk build. hit: s after the section start when the big chord lands (default dur - 3);
    end I | V; turn 1: a two beat horn and drum pick-up just before the section ends, straight into the hub's first beat"""
    o = Tr(dur, 4); H = float(hit) if hit else max(1.0, dur - 3.0); nb = bars or max(1, int(round(H / (240 / 145)))); S = H / nb / 16; C = [(31, (55, 59, 62, 66)), (28, (55, 59, 62, 64)), (36, (55, 60, 64, 67)), (38, (55, 60, 62, 66))]; C = (C * 8)[-nb:] if nb % 4 else C * (nb // 4)
    for b in range(nb):
        B = b * 16 * S; u = (b + 1) / nb; root, ch = C[b]; last = b == nb - 1
        for s in range(16):
            q = B + s * S; v = 0.55 + 0.45 * u
            bl = {0: 0, 3: 12, 4: 0, 6: 10 if root != 31 and root != 36 else 9, 7: 12, 10: 0, 11: 12, 13: 7, 14: 10 if root != 31 and root != 36 else 9}.get(s)
            if bl is not None: m = root + bl; o.add(upright(m, S * (2.4 if s in (0, 4) else 1.1), 1), q, 0.8 * v); o.add(dirty(m, S * 1.2), q, 0.34 * v)
            if s in (0, 7, 10) or (last and s % 4 == 0): o.add(kick(1, 0.7), q, 0.95 * v)
            if s in (4, 12): o.add(snare(1, s % 3), q, 0.85 * v, 0, 0.25, 'plate'); o.add(clap(s), q, 0.4 * v, 0.1, 0.3, 'plate')
            if last and s >= 8: o.add(snare(1, s % 3), q, 0.25 + 0.6 * (s - 8) / 8, 0, 0.2, 'plate'); o.add(tom(50 - (s - 8) * 1.5, 1), q, 0.35 if s % 2 else 0.5, (s - 12) / 6, 0.2)
            o.add(hat((0.8, 0.35, 0.6, 0.35)[s % 4], 0.14 if s % 8 == 6 else 0, s), q, 0.4 * v, 0.35)
            if s in (2, 3, 6, 9, 10, 14): o.add(wah(ch[1:], 0.05 if s in (2, 9) else 0.1, s % 4 != 2, 1, 600, 3000), q, 0.42, -0.55, 0.12)
        for i, m in enumerate(ch): o.add(strings(m + 12, 15.5 * S, 1, 0, 0.2), B, 0.11 * u, 0, 0.3, 'hall')
        if b: [o.add(brass(m, S * 1.3, 1, 'bone'), B + s * S, 0.3 * u, 0.5 - 0.2 * i, 0.2) for s in (6, 14) for i, m in enumerate(ch[:3])]
    M = [(-2 if nb > 1 else 0, 62, 1.8), (0, 67, 1.8), (2, 71, 4.5), (7, 69, 1), (8, 76, 4.5), (13, 74, 3), (16, 71, 2), (18, 74, 2), (20, 79, 5), (26, 78, 1.5), (28, 76, 1.8), (30, 74, 1.8)]; b0 = max(0, nb - 2) * 16
    if nb >= 4: [o.add(brass(m - 12, d * S, 0.8, 'bone'), (b0 - 32 + s) * S, 0.5, -0.1, 0.25) for s, m, d in M[:6]]
    for s, m, d in M: o.add(brass(m, d * S, 1, 'trumpet'), (b0 + s) * S, 0.5, 0.2, 0.25, 'plate'); o.add(brass(m - 12, d * S, 1, 'bone'), (b0 + s) * S, 0.45, -0.25, 0.25, 'plate'); o.add(brass(m - (5 if m in (67, 74, 79, 62) else 4 if m in (71, 76, 78) else 3), d * S, 0.9, 'trumpet'), (b0 + s) * S, 0.25, 0.5, 0.25, 'plate')
    _hit(o, H, end, np.clip((dur - H - 0.75) * 1.5, 1.2, 4.5)); E = 15 / 145
    if turn and dur - H > 1.9:  # pick-up in the hub's own tempo
        for k, m in ((8, 0), (11, 0), (14, 1)):
            q = dur - (16 - k) * E
            for i, n in enumerate((50, 54, 60, 64, 69) if m == 0 else (50, 54, 60, 63, 69)): o.add(brass(n, E * (1.2 if k < 14 else 1.6), 1, 'bone' if n < 60 else 'trumpet'), q, 0.4, (i - 2) * 0.25, 0.15)
            o.add(upright((38, 33, 30)[(k - 8) // 3], E * 2, 1), q, 0.8); o.add(kick(1, 0.7), q, 0.8)
        for k, v in ((10, 0.5), (12, 1), (13, 0.5), (14, 0.8), (15, 1)): o.add(snare(1, k % 3), dur - (16 - k) * E, 0.6 * v, 0, 0.15, 'plate')
    return o.out()
def make(name, dur, opts=None):
    import inspect
    if name not in SEC: raise SystemExit(f'unknown music section "{name}". Known: ' + ' '.join(SEC))
    f = SEC[name]; bad = set(opts or {}) - set(inspect.signature(f).parameters)
    if bad: raise SystemExit(f'music {name}: unknown option {bad}; has {inspect.signature(f)}')
    if name == 'rest': return f(dur)
    y = level(f(dur, **(opts or {})), LV[name], 0.4, 92 if name != 'boom' else 100); return y * min(1, 1.25 / max(1e-9, np.abs(y).max()))
if __name__ == '__main__':
    import inspect
    for k, f in SEC.items(): print(f'{k}{inspect.signature(f)}  {f.__doc__.strip()}')
