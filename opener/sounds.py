"""All effects. Each makes its sound so that sample 0 is the cue time. Options are the keyword arguments."""
import sys, inspect
from synth import *
FX, LV = {}, {}
def fx(lv):
    def d(f): FX[f.__name__] = f; LV[f.__name__] = lv; return f
    return d
def _add(y, x, t, g=1.0):
    i = N(t) if t > 0 else 0; k = min(len(x), len(y) - i)
    if k > 0: y[i:i + k] += x[:k] * g
def _thump(f0, f1, dur, tau=0.03, dec=None): t = T(dur); return np.sin(phase(f1 + (f0 - f1) * np.exp(-t / tau))) * np.exp(-t / (dec or dur / 5))
def _tick(dur, lo, hi, seed): t = T(dur * 6); return bp(noise(dur * 6, seed), lo, hi) * np.exp(-t / dur)

# ---------- trash cans ----------
def _can(seed, hard=1.0, dur=0.7, base=210): return metal(77, base, 5200, 46, 0.55, dur, -0.35 - 0.4 * (1 - hard)) * (0.5 + 0.5 * hard) + _pad(_tick(0.006, 900, 7000, seed) * 2.2 * hard, dur) + _pad(_thump(190, 105, 0.16, 0.02, 0.035) * 0.9, dur)
def _pad(x, dur): y = np.zeros(N(dur)); k = min(len(y), len(x)); y[:k] = x[:k]; return y
@fx(-21)
def can_rattle(dur=0.9, hard=0.7, seed=1):
    r = rs(seed); y = np.zeros((N(dur + 0.6), 2)); t = 0.0
    while t < dur:
        a = (0.35 + 0.65 * r.random()) * (1 if t == 0 else 0.35 + 0.65 * np.sin(np.pi * min(1, t / dur)) ** 0.6)
        put(y, _can(int(r.integers(1e6)), hard * a, 0.5, 210 * r.uniform(0.96, 1.05)), t, a, r.uniform(-0.25, 0.25)); put(y, metal(91, 610, 8200, 26, 0.16, 0.25, 0.1), t + 0.014, a * 0.5, r.uniform(-0.3, 0.3))
        t += r.choice([0.055, 0.075, 0.11, 0.16]) * r.uniform(0.85, 1.2)
    return verb(y, 'street', 0.16)
def _lid(seed, f=520, dur=1.4, t60=1.3): return modal(np.array([1, 1.52, 2.31, 2.94, 3.87, 5.21, 6.6, 8.4]) * f, t60 * np.array([1, 0.9, 0.7, 0.6, 0.42, 0.3, 0.2, 0.12]), [1, 0.8, 0.7, 0.5, 0.5, 0.35, 0.3, 0.2], dur, seed)
@fx(-17)
def can_lid_pop(land=0.62, seed=2):
    y = np.zeros((N(land + 2.2), 2)); put(y, _can(seed, 1, 0.5), 0, 0.8); put(y, _lid(seed, 560, 0.8, 0.6), 0, 0.55)
    w = T(land); put(y, bp(noise(land, 5), 900, 5000) * np.abs(np.sin(2 * np.pi * (7 + 5 * w / land) * w)) ** 2 * 0.25, 0.03, 1, 0.3)
    put(y, _lid(seed + 1, 470, 1.2, 0.9) + _pad(_tick(0.005, 1200, 8000, 3) * 2, 1.2), land, 0.8, 0.45)
    t, gap, a = land + 0.15, 0.13, 0.5  # the lid spins down on the pavement
    for i in range(22):
        put(y, _lid(i + 9, 470 * (1 + 0.012 * i), 0.25, 0.25) + _pad(_tick(0.003, 1500, 8000, i) * 1.5, 0.25), t, a, 0.45 + 0.08 * (-1) ** i); t += gap; gap = max(0.026, gap * 0.86); a *= 0.9
    return verb(y, 'street', 0.16)
@fx(-22)
def junk_toss(what='mixed', seed=3):
    r = rs(seed); y = np.zeros((N(1.9), 2)); d = 0.45; put(y, svf(noise(0.3, seed), curve(0.3, (0, 500), (0.12, 2400), (0.3, 700)), 1.3, 'bp') * curve(0.3, (0, 0.3), (0.05, 1), (0.3, 0)), 0, 1.2)
    t = d + 0.1
    for i in range(5):
        k = {'can': 0, 'bottle': 1, 'bag': 2}.get(what, i % 3); p = r.uniform(-0.6, 0.6); a = r.uniform(0.5, 1)
        if k == 0:
            for j, q in enumerate((0, 0.14, 0.23, 0.29)): put(y, metal(300 + i, 900, 7000, 16, 0.22, 0.3, -0.2) + _pad(_tick(0.003, 1500, 9000, j) * 1.5, 0.3), t + q, a * 0.7 ** j, p)
        elif k == 1:
            for j, q in enumerate((0, 0.17, 0.27, 0.33, 0.37)): put(y, modal([1480, 3050, 4390, 6900], [0.35, 0.25, 0.15, 0.08], [1, 0.6, 0.5, 0.3], 0.5, j), t + q, a * 0.5 * 0.7 ** j, p)
        else: put(y, bp(noise(0.25, i), 700, 6000) * (rs(i).random(N(0.25)) > 0.93).astype(float) * curve(0.25, (0, 2), (0.25, 0)) * 3 + _pad(_thump(170, 80, 0.12), 0.25), t, a, p)
        t += r.uniform(0.07, 0.2)
    return verb(y, 'street', 0.15)
@fx(-19)
def pop_up(pitch=1.0, seed=4):
    d = 0.42; f = pitch * (230 + 620 * (1 - np.exp(-T(d) / 0.06))) * (1 + 0.16 * np.exp(-T(d) / 0.12) * np.sin(2 * np.pi * 17 * T(d)))
    y = (np.sin(phase(f)) + 0.35 * np.sin(2 * phase(f)) + 0.15 * np.sin(3 * phase(f))) * np.exp(-T(d) / 0.1) * 0.9
    y = _pad(y, 1.0); _add(y, _can(seed, 0.6, 0.5), 0.0, 0.5); _add(y, bp(noise(0.2, 8), 400, 3000) * curve(0.2, (0, 1), (0.2, 0)), 0, 0.5); return verb(y, 'street', 0.14)
@fx(-15)
def kick_can(seed=5):
    """the chained magic can inside the van: metal plus a golden ring"""
    d = 1.5; y = _can(seed, 1, d, 165) * 1.1 + _pad(_thump(130, 62, 0.3, 0.02, 0.06) * 1.6, d)
    b = modal(hz([67, 74, 79, 83, 86]), [1.5, 1.3, 1.1, 0.8, 0.6], [0.3, 0.3, 0.25, 0.2, 0.12], d, seed); return verb(drive(y, 1.6) * 0.7 + b * curve(d, (0, 0.2), (0.05, 1), (d, 0)) * 0.8, 'van', 0.35)
@fx(-20)
def chains(dur=0.9, seed=6):
    r = rs(seed); y = np.zeros((N(dur + 0.5), 2)); t = 0.0
    while t < dur:
        f = r.uniform(1500, 3800); put(y, modal(f * np.array([1, 1.47, 2.13, 2.9]), [0.12, 0.09, 0.06, 0.04], [1, 0.8, 0.6, 0.4], 0.2, int(r.integers(1e6))) + _pad(_tick(0.002, 2000, 9000, int(t * 1e4)), 0.2) * 2, t, (1 - 0.75 * t / dur) * r.uniform(0.3, 1), r.uniform(-0.5, 0.5)); t += r.exponential(0.022) + 0.006
    return verb(y, 'van', 0.3)
@fx(-16)
def throw_thud(seed=7):
    d = 1.5; y = metal(41, 74, 2600, 40, 0.8, d, -0.5) * 1.2 + _pad(_thump(120, 48, 0.4, 0.03, 0.09) * 1.6, d) + _pad(_tick(0.012, 300, 4500, seed) * 1.4, d)
    wob = 1 + 0.35 * np.sin(2 * np.pi * 9 * T(d)) * np.exp(-T(d) / 0.4); y *= wob; _add(y, metal(42, 210, 5000, 25, 0.25, 0.4), 0.13, 0.4); return verb(drive(y, 1.5) * 0.8, 'van', 0.35)

# ---------- the van ----------
@njit(cache=True)
def _fire(rpm, r, cyl):
    y = np.zeros(len(rpm)); ph = 0.0; k = 0; a = 1.0
    for i in range(len(rpm)):
        ph += rpm[i] / 60 * cyl / 2 / 44100
        if ph >= 1: ph -= 1; k += 1; a = (0.55 + 0.45 * ((k * 5) % cyl) / cyl) * r[k % len(r)]; y[i] += a
    return y
def _engine(rpm, seed=0, load=0.5):
    """old V8 van: uneven firing pulses through an exhaust pipe, plus valve clatter and belt whine"""
    d = len(rpm) / SR; r = rs(seed); p = _fire(rpm, r.uniform(0.6, 1.3, 997), 8); t = T(0.03); k = np.exp(-t / 0.0035) - np.exp(-t / 0.0009)
    x = sg.oaconvolve(p, k)[:len(rpm)] * 1.5; n = noise(d, seed + 1)[:len(rpm)]; gate = sg.oaconvolve(p, np.exp(-T(0.02) / 0.004))[:len(rpm)]
    x = x + n * gate * (0.35 + load); b = reso(x, 68, 2) * 2.2 + reso(x, 142, 3) * 2 + reso(x, 305, 3) * 1.3 + reso(x, 690, 2.5) * (0.5 + load) + x * 0.1 * (0.5 + load)
    y = drive(b * 1.6, 1.5 + 2.5 * load) * 0.7; cl = _fire(rpm, r.uniform(0.2, 1.3, 991), 4); y += sg.oaconvolve(cl, metal(8, 1900, 7000, 14, 0.03, 0.05))[:len(rpm)] * 0.22
    return hp(y, 48) + np.sin(phase(rpm / 60 * 11)) * 0.012
@fx(-24)
def engine_idle(dur=6.0, rpm=640, a=0.25, r=0.5, seed=8):
    y = _engine(rpm * (1 + 0.05 * wander(dur, 2.5, seed)), seed, 0.25); return fade(chorus(y, 0.002, 0.3, 0.35), min(a, dur / 3), min(r, dur / 3))
@fx(-18)
def engine_rev(dur=1.3, top=3600, seed=9):
    y = _engine(curve(dur, (0, 900), (0.3 * dur, top), (0.5 * dur, top * 0.9), (dur, 800)) * (1 + 0.02 * wander(dur, 9, seed)), seed, 0.8) * curve(dur, (0, 0.7), (0.25 * dur, 1), (dur, 0.3)); return verb(fade(y, 0.004, 0.15), 'street', 0.16)
def _squeal(f, seed, rough=1.0):
    d = len(f) / SR; y = np.zeros(len(f))
    for i, (m, a) in enumerate(((1, 1), (1.013, 0.7), (2.02, 0.5), (3.01, 0.3), (1.49, 0.25))): y += a * np.sin(phase(f * m * (1 + 0.006 * rough * wander(d, 40, seed + i) + 0.01 * wander(d, 7, seed + 9 + i))) + i)
    return y * (0.6 + 0.4 * wander(d, 30, seed + 20) * rough)
@fx(-16)
def brakes(dur=1.7, seed=10):
    """worn old brakes: two squeals that fall, a stutter, then the springs say eek"""
    f = curve(dur, (0, 1750), (0.15, 2150), (0.6 * dur, 1950), (dur, 1250)); e = curve(dur, (0, 0.45), (0.12, 1), (0.75 * dur, 0.9), (dur, 0))
    a = _squeal(f, seed) * e * 0.3; b = _squeal(f * 0.632, seed + 50) * e * 0.28 * (0.5 + 0.5 * np.sign(np.sin(phase(curve(dur, (0, 46), (dur, 15))))) * 0.6)
    n = svf(noise(dur, 4, -2), curve(dur, (0, 1800), (dur, 300)), 0.9) * curve(dur, (0, 0.9), (0.7 * dur, 1), (dur, 0)) * 0.9; y = np.zeros((N(dur + 1.3), 2))
    put(y, lp(a, 6500) + n, 0, 1, -0.15); put(y, lp(b, 6000), 0, 1, 0.2); put(y, _thump(95, 42, 0.45, 0.05, 0.1), dur - 0.06, 0.9)
    for q, c, g in ((0.1, 1.0, 1), (0.42, 0.86, 0.55)): h = T(0.24); put(y, _squeal(c * (620 + 260 * np.sin(np.pi * h / 0.24)), 77, 0.5) * np.sin(np.pi * h / 0.24) * 0.22, dur + q, g)
    return verb(y, 'street', 0.2)
@fx(-14)
def peel_out(dur=3.6, pan_from=-0.1, pan_to=0.9, seed=11):
    """tyres scream, engine climbs two gears and goes away round the corner"""
    rp = curve(dur, (0, 1400), (0.35, 4300), (1.15, 4800), (1.25, 3000), (2.2, 4700), (2.3, 3200), (max(2.5, dur), 4400)) * (1 - 0.06 * np.clip(T(dur) / dur, 0, 1)); g = curve(dur, (0, 1), (0.45 * dur, 0.8), (dur, 0.0)) ** 1.5
    e = _engine(rp, seed, 0.9) * g; q = min(1.5, dur * 0.55); s = _squeal(curve(q, (0, 760), (0.1, 1150), (0.6 * q, 1020), (q, 820)), 31, 2) * curve(q, (0, 0.8), (0.05, 1), (0.7 * q, 0.7), (q, 0)) * 0.34
    y = e * 0.8; _add(y, lp(s, 5500) + bp(noise(q, 5), 500, 5000) * curve(q, (0, 0.8), (q, 0)), 0, 0.9); y = svf(y, curve(dur, (0, 12000), (0.4 * dur, 9000), (dur, 900)), 0.7); return verb(pan(y, curve(dur, (0, pan_from), (dur, pan_to))), 'street', 0.28)
@fx(-17)
def van_door(close=False, seed=12):
    y = np.zeros(N(1.5)); q = 0.0
    if not close:
        _add(y, _tick(0.004, 800, 6000, 1) * 2 + metal(5, 900, 5000, 12, 0.08, len(_tick(0.004, 800, 6000, 1)) / SR), 0); h = T(0.55); _add(y, lp(_squeal(430 + 300 * h / 0.55 + 90 * np.sin(2 * np.pi * 5 * h), 21, 2.5), 4500) * np.sin(np.pi * h / 0.55) ** 0.6 * 0.3, 0.08); q = 0.62
    _add(y, _thump(150, 55, 0.35, 0.02, 0.07) * 1.5 + _pad(metal(6, 130, 3200, 30, 0.35, 0.35) + _pad(_tick(0.008, 400, 5000, 2), 0.35) * 1.5, 0.35), q); _add(y, metal(7, 480, 6000, 18, 0.12, 0.2), q + 0.05, 0.7); return verb(y, 'street', 0.18)
@fx(-17)
def doors_flap(dur=2.6, pan_from=0.0, pan_to=0.9, seed=13):
    r = rs(seed); y = np.zeros((N(dur + 0.4), 2)); t = 0.0
    while t < dur:
        u = t / dur; put(y, metal(6, 150 * r.uniform(0.94, 1.08), 3500, 24, 0.22, 0.35) + _pad(_tick(0.006, 500, 6000, int(t * 999)), 0.35) * 1.4 + _pad(_thump(140, 70, 0.1), 0.35), t, (1 - u) ** 1.3 * r.uniform(0.6, 1), pan_from + (pan_to - pan_from) * u)
        h = T(0.1); put(y, _squeal(700 + 300 * h * 10, int(t * 99), 1) * np.sin(np.pi * h / 0.1) * 0.12, t + 0.08, 1 - u, pan_from + (pan_to - pan_from) * u); t += r.uniform(0.13, 0.27)
    return verb(y, 'street', 0.25)

# ---------- Buck and his gun ----------
@fx(-19)
def boots(surface='street', steps=1, gap=0.75, far=0.0, seed=14):
    """surface street | metal | dirt; steps; gap; far 0..1"""
    y = np.zeros((N(steps * gap + 0.9), 2)); r = rs(seed)
    for i in range(steps):
        d = 0.5; v = r.uniform(0.92, 1.08); x = _pad(_thump(115 * v, 46, 0.3, 0.025, 0.07) * 1.7, d) + _pad(_tick(0.007, 250, 2600, seed + i) * 1.6, d)
        g = bp(noise(0.16, seed + i + 50), 1100, 6500) * (rs(seed + i).random(N(0.16)) > 0.96) * 5 * curve(0.16, (0, 0.2), (0.05, 1), (0.16, 0)); _add(x, g, 0.05, 0.8 if surface != 'metal' else 0)
        if surface == 'metal': x += metal(60, 95, 2400, 28, 0.5, d) * 0.9
        if surface == 'dirt': x = lp(x, 1200)
        _add(x, _thump(150, 70, 0.1, 0.02, 0.03) + _pad(_tick(0.004, 400, 4000, i), 0.1), 0.11, 0.45)  # heel, then toe
        for q in (0.19, 0.215): _add(x, modal([4100, 6230, 8800], [0.06, 0.05, 0.03], [1, 0.7, 0.4], 0.1, i), q, 0.05)  # a jingling buckle
        put(y, x, i * gap, 1, 0.12 * (-1) ** i)
    return verb(lp(y, 9000 * (1 - far) + 900 * far), 'street' if surface != 'metal' else 'van', 0.16 + 0.3 * far)
@fx(-18)
def rifle_cock(seed=15):
    y = np.zeros(N(0.8))
    for q, lo, a, k in ((0, 850, 0.8, 1), (0.055, 1300, 0.5, 2), (0.23, 620, 1, 3), (0.262, 1900, 0.5, 4)): _add(y, metal(k, lo, 7500, 18, 0.07, 0.14, -0.1) + _pad(_tick(0.003, 900, 9000, k) * 2.4, 0.14) + _pad(_thump(260, 130, 0.05), 0.14) * 0.7, q, a)
    _add(y, bp(noise(0.13, 6), 1800, 5200) * curve(0.13, (0, 0.2), (0.13, 1)), 0.1, 0.35); return verb(y, 'street', 0.2)
@fx(-17)
def thwip(pan_from=0.5, pan_to=-0.3, seed=16):
    d = 0.3; t = T(d); y = bp(noise(d, seed), 250, 9000) * np.exp(-t / 0.014) * 2.4 + _pad(_thump(520, 120, 0.1, 0.012, 0.025), d) * 1.1
    y += svf(noise(d, seed + 1), 900 + 5200 * np.exp(-t / 0.05), 2.5, 'bp') * np.exp(-((t - 0.05) / 0.045) ** 2) * 2.2 + np.sin(phase(1500 + 1500 * np.exp(-t / 0.03))) * np.exp(-t / 0.04) * 0.12; return verb(pan(y, curve(d, (0, pan_from), (0.14, pan_to))), 'street', 0.2)
@fx(-16)
def dart_hit(seed=17):
    """wooden comic thunk and a ruler twang"""
    d = 0.9; t = T(d); y = _pad(_thump(420, 165, 0.14, 0.014, 0.035) * 1.5, d) + _pad(modal([410, 905, 1560], [0.07, 0.05, 0.03], [1, 0.7, 0.4], 0.1), d) + _pad(_tick(0.003, 800, 7000, 1), d)
    f = 148 * (1 + 0.5 * np.exp(-t / 0.16)); w = saw(f, 0, 0.3) * (0.55 + 0.45 * np.sin(phase(17 + 16 * t))) * np.exp(-t / 0.2) * np.minimum(1, t / 0.01); return verb(y + svf(w, 500 + 2600 * np.exp(-t / 0.15), 2, 'lp') * 0.5, 'room', 0.15)
@fx(-17)
def body_fall(size=1.0, seed=18):
    y = np.zeros(N(1.1))
    for q, a, k in ((0, 1, 1), (0.13, 0.65, 2), (0.3, 0.3, 3)): _add(y, _thump(150 / size, 52 / size ** 0.5, 0.35, 0.022, 0.06) * 1.6 + _pad(lp(_tick(0.025, 120, 1700, k), 1500) * 1.7, 0.35), q, a)
    _add(y, bp(noise(0.4, 4), 900, 5000) * (rs(3).random(N(0.4)) > 0.975) * curve(0.4, (0, 4), (0.4, 0)), 0.02, 0.5); return verb(y, 'street', 0.15)
@fx(-20)
def heartbeat(beats=1, bpm=66, slow=1.0, seed=19):
    """beats, bpm, slow: every gap is this much longer than the last"""
    gap = 60 / bpm; ts = [0.0]
    for _ in range(beats - 1): ts.append(ts[-1] + gap); gap *= slow
    y = np.zeros(N(ts[-1] + 1.0))
    for i, t in enumerate(ts):
        for q, a, f in ((0, 1, 62), (0.2 * min(1.3, slow ** i), 0.7, 74)): _add(y, drive(_thump(f * 2.1, f, 0.32, 0.018, 0.07), 1.8) + _pad(lp(_tick(0.01, 80, 500, i), 420) * 0.9, 0.32), t + q, a)
    return verb(y, 'room', 0.2)
@fx(-20)
def grab(seed=20):
    y = _pad(bp(noise(0.35, seed), 500, 4200) * curve(0.35, (0, 1), (0.04, 0.9), (0.13, 0.25), (0.2, 0.6), (0.35, 0)) * (0.65 + 0.35 * np.sign(wander(0.35, 90, 2))), 0.7); _add(y, _thump(240, 95, 0.16, 0.02, 0.035) + _pad(_tick(0.006, 300, 3000, 3) * 2, 0.16), 0, 1.1); return verb(y, 'room', 0.14)
@fx(-14)
def claw(slashes=3, gap=0.115, seed=21):
    y = np.zeros((N(slashes * gap + 0.8), 2))
    for i in range(slashes):
        d = 0.2; t = T(d); f = (5200 + 700 * i) * np.exp(-t / 0.13); x = (svf(noise(d, seed + i), f, 3, 'bp') * 2.6 + svf(noise(d, seed + i + 9), f * 1.7, 5, 'bp') * 1.3) * np.minimum(1, t / 0.006) * np.exp(-t / 0.05)
        rip = noise(d, i + 5) * (np.sin(phase(np.linspace(260, 120, len(t)))) > 0.2) * np.exp(-((t - 0.05) / 0.03) ** 2) * 0.9; x += bp(rip, 700, 5200) + modal([3900 + 300 * i, 6100, 8350], [0.18, 0.13, 0.1], [0.12, 0.1, 0.06], d); put(y, x, i * gap, 0.85 + 0.15 * i, (-0.5, 0.5, 0)[i % 3])
    return verb(y, 'street', 0.18)

# ---------- magic ----------
@fx(-17)
def can_glow(dur=4.0, seed=22):
    """rising golden hum that swells to its end"""
    t = T(dur); u = t / dur; f = 98 * 2 ** (u ** 1.6 * 2); y = np.zeros((len(t), 2))
    for i, m in enumerate((1, 1.5, 2, 2.5, 3, 4)):
        for s in (-1, 1): put(y, np.sin(phase(f * m * (1 + s * 0.004)) + i) * (0.35 if i else 0.6) / (1 + i * 0.4) * np.clip(u * 5 - i * 0.5, 0, 1), 0, 1, 0.6 * s * (i % 2 * 2 - 1))
    y *= (0.75 + 0.25 * np.sin(phase(3 + 13 * u ** 2)))[:, None]; r = rs(seed)
    put(y, svf(noise(dur, 1), 500 + 7000 * u ** 2, 1.5, 'bp') * u ** 2, 0, 0.8)
    for _ in range(int(dur * 14)): q = dur * r.random() ** 0.55; put(y, modal(hz(r.choice([86, 88, 91, 93, 95, 98, 100])) * np.array([1, 2.76]), [0.35, 0.12], [1, 0.3], 0.4), q, 0.22 * q / dur, r.uniform(-0.9, 0.9))
    return fade(y * ((0.06 + 0.94 * u ** 1.5)[:, None]), 0.03, 0.03)
@fx(-7)
def explosion(magic=0.6, dur=5.0, seed=23):
    """crack, punch, roar, rolling tail, falling debris and a golden ring (magic 0..1)"""
    t = T(dur); y = np.zeros((len(t), 2)); cr = noise(0.25, 1) * np.exp(-T(0.25) / 0.02) * 5; put(y, drive(cr, 2), 0, 0.55)
    put(y, drive(_thump(210, 30, 1.6, 0.075, 0.38) * 2.2, 1.7), 0, 1.05)
    for c, p in ((2, -0.8), (3, 0.8), (4, 0)):
        b = noise(dur, c, -3.5) * (np.exp(-t / 0.35) * 1.2 + 0.45 * np.exp(-t / 1.2)) * np.minimum(1, t / 0.004) * (1 + 0.35 * wander(dur, 14, c)); put(y, drive(svf(b, 200 + 7500 * np.exp(-t / 0.28) + 600 * np.exp(-t / 1.5), 0.7) * 3, 1.6), 0, 0.55, p)
    r = rs(seed)
    for _ in range(46): q = 0.35 + 3 * r.random() ** 1.4; put(y, (metal(int(r.integers(999)), r.uniform(500, 2200), 8000, 10, 0.15, 0.25) if r.random() < 0.5 else _tick(0.006, 500, 5000, int(r.integers(999))) * 2), q, 0.28 * r.random() * np.exp(-q / 2.5), r.uniform(-1, 1))
    for i, m in enumerate((55, 62, 67, 71, 74, 79, 83, 86, 91)): put(y, modal(hz(m) * np.array([1, 2.003, 2.76]), [3.2, 1.8, 0.8], [1, 0.3, 0.2], dur) * np.minimum(1, t / 0.05), 0, 0.085 * magic, (-1) ** i * 0.7)
    return fade(verb(y, 'hall', 0.28), 0, 1.2)
@fx(-16)
def lids_whoosh(count=16, dur=3.0, seed=24):
    """golden lids streak over the sky from the middle to both sides, spinning"""
    r = rs(seed); y = np.zeros((N(dur + 1), 2))
    for i in range(count):
        d = r.uniform(0.5, 0.95); t = T(d); q = 0 if i == 0 else (dur - 0.5) * ((i + r.uniform(-0.4, 0.4)) / count) ** 1.25; w = np.exp(-((t / d - 0.4) / 0.22) ** 2) if i else np.exp(-t / d * 4) * np.minimum(1, t / 0.008)
        dop = 1.35 - 0.7 / (1 + np.exp(-(t / d - 0.4) * 14)); f = hz(r.choice([74, 79, 81, 83, 86, 91])) * dop; spin = 0.5 + 0.5 * np.sin(phase(np.full(len(t), r.uniform(16, 30))))
        x = svf(noise(d, i + 40), r.uniform(900, 2600) * dop, 2.2, 'bp') * 1.7 + (np.sin(phase(f)) + 0.5 * np.sin(phase(f * 2.31))) * spin * 0.2; s = r.choice([-1, 1]); put(y, x * w, q, r.uniform(0.5, 1), 0 + s * curve(d, (0, -0.25), (d, 1)))
    return verb(y, 'hall', 0.2)
@fx(-21)
def lid_ping(note=86, seed=25):
    """note: midi number; the chords are in G (79 83 86 91 ...)"""
    d = 1.8; f = float(hz(note)); y = modal(f * np.array([1, 1.003, 2.0, 2.76, 4.1, 5.4]), [1.6, 1.5, 0.8, 0.5, 0.25, 0.15], [1, 0.7, 0.35, 0.4, 0.25, 0.2], d, seed) + _pad(_tick(0.002, 3000, 12000, 1), d); return verb(y, 'hall', 0.3)
@fx(-22)
def glint(seed=26):
    y = np.zeros((N(1.8), 2))
    for i, m in enumerate((91, 95, 98, 103, 107, 110)): put(y, modal(hz(m) * np.array([1, 2.01, 2.76]), [1.1, 0.5, 0.25], [1, 0.25, 0.2], 1.3, i), i * 0.032, 0.5 + 0.1 * i, -0.5 + 0.2 * i)
    return verb(y + st(_pad(hp(noise(0.7, 2), 7000) * np.exp(-T(0.7) / 0.15) * 0.3, 1.8)), 'hall', 0.35)
@fx(-22)
def whoosh(dur=0.55, lo=350, hi=2600, pan_from=-0.6, pan_to=0.6, seed=27):
    t = T(dur) / dur; return verb(pan(svf(noise(dur, seed), lo + (hi - lo) * np.sin(np.pi * t) ** 2, 1.4, 'bp') * np.sin(np.pi * t ** 0.8) ** 1.5 * 2, curve(dur, (0, pan_from), (dur, pan_to))), 'street', 0.12)

# ---------- morning ----------
@fx(-20)
def dart_pull(seed=28):
    y = np.zeros(N(0.9)); h = T(0.28); _add(y, _squeal(380 + 520 * (h / 0.28) ** 2, 3, 0.7) * (h / 0.28) ** 1.2 * 0.2, 0); p = T(0.12); _add(y, np.sin(phase(340 + 900 * p / 0.12)) * np.exp(-p / 0.03) * 1.8 + _pad(_tick(0.004, 600, 6000, 3) * 1.8, 0.12), 0.28); _add(y, modal([920, 1850], [0.12, 0.06], [0.5, 0.2], 0.2), 0.31, 0.4); return verb(y, 'room', 0.14)
@fx(-23)
def cap_turn(seed=29):
    y = np.zeros(N(0.7)); d = 0.24; _add(y, bp(noise(d, seed), 700, 5500) * (0.5 + 0.5 * np.sign(np.sin(phase(curve(d, (0, 70), (d, 150)))))) * curve(d, (0, 0.5), (0.1, 1), (d, 0.2)), 0); _add(y, _thump(330, 140, 0.1, 0.015, 0.02) * 1.5 + _pad(_tick(0.004, 700, 7000, 3) * 2.4, 0.1), d); return verb(y, 'street', 0.12)
def _bird(kind, r):
    if kind == 0: n = r.integers(3, 6); f0 = r.uniform(3200, 4200); return [(i * 0.13, 0.085, f0 * 1.25, f0 * 0.9, 0) for i in range(n)]
    if kind == 1: f0 = r.uniform(2300, 2900); return [(0, 0.28, f0 * 1.2, f0 * 1.17, 0), (0.36, 0.34, f0, f0 * 0.98, 0), (0.74, 0.12, f0, f0 * 1.05, 0)]
    if kind == 2: f0 = r.uniform(4200, 5200); return [(0, 0.55, f0, f0 * 0.93, 26)]
    f0 = r.uniform(2700, 3600); return [(i * 0.1 + 0.02 * r.random(), 0.07, f0 * r.uniform(0.8, 1.4), f0 * r.uniform(0.8, 1.4), 0) for i in range(r.integers(5, 9))]
@fx(-25)
def birds(dur=8.0, busy=1.0, seed=30):
    r = rs(seed); y = np.zeros((N(dur + 1.5), 2)); t = 0.0; k = 0
    while t < dur:
        p = r.uniform(-0.9, 0.9); far = r.uniform(0.25, 1) if t else 1; kind = k % 4 if k < 4 else r.integers(0, 4); k += 1
        for q, d, a, b, tr in _bird(kind, r):
            h = T(d); f = a + (b - a) * h / d + (380 * np.sin(2 * np.pi * tr * h) if tr else 110 * np.sin(np.pi * h / d)); put(y, (np.sin(phase(f)) + 0.12 * np.sin(2 * phase(f))) * np.sin(np.pi * h / d) ** 0.7, t + q, far * 0.5, p)
        t += r.exponential(0.75 / busy) + 0.35
    return fade(verb(lp(y, 9000), 'far', 0.28), 0, 0.8)
@fx(-32)
def crickets(dur=12.0, seed=31):
    r = rs(seed); n = N(dur); y = np.zeros((n, 2)); t = T(dur)
    for i in range(6):
        f, rate, off = r.uniform(3900, 4900), r.uniform(1.5, 2.3), r.random(); ph = (t * rate + off + 0.02 * wander(dur, 1, i)) % 1; pulse = (ph < 0.42) * np.maximum(0, np.sin(2 * np.pi * ph / 0.42 * 3.5)) ** 1.5; put(y, np.sin(2 * np.pi * f * t) * pulse, 0, r.uniform(0.15, 1), r.uniform(-1, 1))
    put(y, np.sin(2 * np.pi * 5600 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) * (0.55 + 0.45 * wander(dur, 0.6, 9)), 0, 0.16, 0.3); return fade(verb(y, 'street', 0.2, tail=False), 0.4, 1.2)
@fx(-33)
def night_bed(dur=12.0, seed=32):
    t = T(dur); y = np.zeros((len(t), 2))
    for s, p in ((1, -0.9), (2, 0.9)): w = noise(dur, s, -4); put(y, svf(w, 320 + 160 * wander(dur, 0.35, s), 0.7) * (0.75 + 0.25 * wander(dur, 0.4, s + 5)), 0, 2.6, p)
    b = sum(np.sin(2 * np.pi * 120 * k * t + k) / k ** 0.8 for k in range(1, 14)) * (0.8 + 0.2 * np.sign(wander(dur, 6, 3) - 0.75)); put(y, bp(b, 300, 1800) * 0.035, 0, 1, 0.5); return fade(y, 0.5, 1.2)  # the street lamp buzzes
@fx(-32)
def day_bed(dur=12.0, seed=33):
    y = np.zeros((N(dur), 2))
    for s, p in ((1, -0.9), (2, 0.9)): w = noise(dur, s + 9, -3); put(y, svf(w, 700 + 350 * wander(dur, 0.4, s), 0.6) * (0.7 + 0.3 * wander(dur, 0.5, s + 5)), 0, 2, p); put(y, hp(noise(dur, s + 30), 3500) * np.clip(wander(dur, 0.7, s + 11), 0, 1) ** 2, 0, 0.1, p * 0.6)
    b = birds(dur, 0.7, seed)[:len(y)]; y += lp(b, 4200) * 0.16; return fade(y, 0.3, 1.5)
def make(name, opts=None):
    if name not in FX: raise SystemExit(f'unknown effect "{name}". Known: ' + ' '.join(FX))
    f = FX[name]; bad = set(opts or {}) - set(inspect.signature(f).parameters)
    if bad: raise SystemExit(f'effect {name}: unknown option {bad}; has {inspect.signature(f)}')
    return level(st(f(**(opts or {}))), LV[name])
if __name__ == '__main__':
    for k, f in FX.items(): print(f'{k}{inspect.signature(f)}' + (f'  {f.__doc__.strip()}' if f.__doc__ else ''))
