"""Toolkit: oscillators, strings, modal metal, filters, rooms. Everything is computed, no samples."""
import numpy as np, scipy.signal as sg
from functools import lru_cache
from numba import njit
SR = 44100
def N(s): return max(1, int(round(s * SR)))
def T(s): return np.arange(N(s)) / SR
def hz(m): return 440.0 * 2 ** ((np.asarray(m, float) - 69) / 12)
def db(d): return 10 ** (d / 20)
def rs(seed): return np.random.default_rng(seed)
def curve(dur, *pts):
    """piecewise line through (t, v) points; t < 0 counts from the end"""
    p = sorted((a if a >= 0 else dur + a, v) for a, v in pts)
    return np.interp(T(dur), [a for a, _ in p], [v for _, v in p])
def fade(x, a=0.0, r=0.0):
    x = np.array(x, float)
    for s, rev in ((a, 0), (r, 1)):
        k = min(len(x), int(s * SR))
        if k:
            w = 0.5 - 0.5 * np.cos(np.pi * np.arange(k) / k)
            if x.ndim > 1: w = w[:, None]
            if rev: x[-k:] *= w[::-1]
            else: x[:k] *= w
    return x
def _sos(kind, f, o): return sg.butter(o, np.clip(np.atleast_1d(f) / (SR / 2), 1e-4, 0.98) if kind == 'bandpass' else np.clip(f / (SR / 2), 1e-4, 0.98), kind, output='sos')
def lp(x, f, o=2): return sg.sosfilt(_sos('lowpass', f, o), x, axis=0)
def hp(x, f, o=2): return sg.sosfilt(_sos('highpass', f, o), x, axis=0)
def bp(x, a, b, o=2): return sg.sosfilt(_sos('bandpass', np.array([a, b]), o), x, axis=0)
def eq(x, f, q, g):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / q; c = -2 * np.cos(w)
    b = np.array([1 + al * A, c, 1 - al * A]); a = np.array([1 + al / A, c, 1 - al / A])
    return sg.lfilter(b / a[0], a / a[0], x, axis=0)
def reso(x, f, q):
    w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / q; a = np.array([1 + al, -2 * np.cos(w), 1 - al])
    return sg.lfilter(np.array([al, 0, -al]) / a[0], a / a[0], x, axis=0)
def noise(dur, seed=0, tilt=0.0):
    """white noise, tilt in dB per octave round 1 kHz"""
    n = N(dur); x = rs(seed).standard_normal(n)
    if tilt:
        X = np.fft.rfft(x); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 20); X *= (f / 1000) ** (tilt / 6.02); x = np.fft.irfft(X, n); x /= x.std()
    return x * 0.3
def wander(dur, rate, seed=0):
    """smooth random curve about -1..1, changing about `rate` times per second"""
    k = int(dur * rate) + 5; p = rs(seed).uniform(-1, 1, k)
    from scipy.interpolate import CubicSpline
    return CubicSpline(np.arange(k) / rate, p)(T(dur))
def phase(f, dur=None):
    f = np.broadcast_to(f, (N(dur),)) if dur else np.asarray(f, float)
    return 2 * np.pi * np.cumsum(f) / SR
@njit(cache=True)
def _svf(x, fc, q, mode):
    y = np.empty_like(x); a = b = 0.0
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], 19000.0) / 44100.0); k = 1 / q; a1 = 1 / (1 + g * (g + k)); a2 = g * a1
        v3 = x[i] - b; v1 = a1 * a + a2 * v3; v2 = b + a2 * a + g * a2 * v3; a = 2 * v1 - a; b = 2 * v2 - b
        y[i] = v2 if mode == 0 else (v1 * k if mode == 1 else x[i] - k * v1 - v2)
    return y
def svf(x, fc, q=0.8, mode='lp'): return _svf(np.ascontiguousarray(x, float), np.broadcast_to(np.asarray(fc, float), x.shape).copy(), float(q), {'lp': 0, 'bp': 1, 'hp': 2}[mode])
@njit(cache=True)
def _saw(f, ph, w):
    y = np.empty_like(f)
    for i in range(len(f)):
        d = f[i] / 44100.0; ph += d
        if ph >= 1: ph -= 1
        v = 2 * ph - 1
        if ph < d: t = ph / d; v -= t + t - t * t - 1
        elif ph > 1 - d: t = (ph - 1) / d; v -= t * t + t + t + 1
        if w > 0:
            p = (ph + w) % 1.0; u = 2 * p - 1
            if p < d: t = p / d; u -= t + t - t * t - 1
            elif p > 1 - d: t = (p - 1) / d; u -= t * t + t + t + 1
            v = v - u
        y[i] = v
    return y
def saw(f, ph=0.0, w=0.0): return _saw(np.ascontiguousarray(f, float), ph, w)  # w > 0: pulse of that width
@njit(cache=True)
def _ks(exc, f, g, s):
    n = len(exc); y = np.zeros(n); pr = 0.0
    for i in range(n):
        d = 44100.0 / f[i] - s; k = int(d); u = d - k; j = i - k; r = 0.0
        if j - 2 >= 0:  # four point Lagrange read
            a, b, c, e = y[j + 1] if j + 1 < i else 0.0, y[j], y[j - 1], y[j - 2]
            r = a * (-u * (u - 1) * (u - 2) / 6) + b * ((u + 1) * (u - 1) * (u - 2) / 2) + c * (-(u + 1) * u * (u - 2) / 2) + e * ((u + 1) * u * (u - 1) / 6)
        y[i] = exc[i] + g[i] * ((1 - s) * r + s * pr); pr = r
    return y
def pluck(f, dur, t60=3.0, damp=0.3, bright=4000, pos=0.18, seed=0, mute=None, soft=0.0):
    """plucked string. f number or array; mute: t60 after that many seconds -> 0.06"""
    n = N(dur); f = np.broadcast_to(np.asarray(f, float), (n,)).copy(); L = int(SR / f[0])
    e = np.zeros(n); k = min(L, n); b = rs(seed).uniform(-1, 1, k); b -= b.mean(); e[:k] = b
    tri = np.interp(np.arange(k) / L, [0, pos, 1], [0, 1, 0]); e[:k] = e[:k] * (1 - soft) + (tri - tri.mean()) * 2 * soft
    c = max(1, int(pos * L)); e2 = e.copy(); e2[c:] -= e[:-c] * 0.9; e = lp(e2, bright, 1)
    t = np.full(n, float(t60))
    if mute is not None: t[N(mute):] = 0.07
    return _ks(e, f, 10 ** (-3 / (f * t)), float(damp))
def modal(fs, t60, amp, dur, seed=0):
    t = T(dur); y = np.zeros(len(t)); r = rs(seed)
    for f, d, a in zip(fs, t60, amp):
        if f < 19000: k = min(len(t), N(d * 1.3)); y[:k] += a * np.exp(-6.9 * t[:k] / d) * np.sin(2 * np.pi * f * t[:k] + r.uniform(0, 6.28))
    return y
def metal(seed, lo, hi, k, t60, dur, tilt=-0.5, bend=0.0):
    """sheet metal: k inharmonic modes between lo and hi, high ones die sooner"""
    r = rs(seed); f = np.sort(lo * (hi / lo) ** r.uniform(0, 1, k)); f[0] = lo
    return modal(f, t60 * (lo / f) ** 0.45 * r.uniform(0.5, 1.4, k), (f / lo) ** tilt * r.uniform(0.3, 1, k), dur, seed + 1) / np.sqrt(k) * 2
def drive(x, g=3.0, bias=0.0):
    u = sg.resample_poly(x, 4, 1, axis=0) * g; y = np.tanh(u + bias) - np.tanh(bias)
    return sg.resample_poly(y, 1, 4, axis=0)[:len(x)]
def st(x): return np.repeat(np.asarray(x, float)[:, None], 2, 1) if np.ndim(x) == 1 else np.asarray(x, float)
def pan(x, p=0.0):
    """equal power; p number or array -1..1; a stereo sound is balanced"""
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4; l, r = np.cos(a) * 1.41421, np.sin(a) * 1.41421
    x = st(x); return np.stack([x[:, 0] * np.minimum(l, 1.19), x[:, 1] * np.minimum(r, 1.19)], 1)
def put(bus, x, t, g=1.0, p=0.0):
    """add x to a stereo bus at t seconds"""
    i = int(round(t * SR)); y = pan(x, p) * g
    if i < 0: y = y[-i:]; i = 0
    k = min(len(y), len(bus) - i)
    if k > 0: bus[i:i + k] += y[:k]
def warp(x, speed):
    """play x with a changing speed (array over the output)"""
    p = np.cumsum(speed); q = np.arange(len(x)); x = st(x); return np.stack([np.interp(p, q, x[:, c], right=0) for c in (0, 1)], 1)
def chorus(x, depth=0.004, rate=0.7, mix=0.5, base=0.012):
    x = st(x); n = len(x); t = np.arange(n) / SR; o = []
    for c in (0, 1):
        d = (base + depth * np.sin(2 * np.pi * rate * t + c * 2.1)) * SR; o.append(np.interp(np.arange(n) - d, np.arange(n), x[:, c], left=0))
    return x * (1 - mix * 0.4) + np.stack(o, 1) * mix
@lru_cache(None)
def room(kind):
    """synthetic impulse responses"""
    P = {'room': (0.45, 0.006, 7000, 200, 1), 'plate': (1.5, 0.012, 9000, 250, 2), 'hall': (3.0, 0.025, 6500, 150, 3), 'heaven': (6.0, 0.03, 9000, 250, 4), 'street': (1.1, 0.045, 3800, 200, 5), 'van': (0.35, 0.002, 5200, 180, 6), 'far': (1.9, 0.05, 2600, 200, 7)}
    d, pre, hi, lo, seed = P[kind]; n = N(d * 1.1); t = np.arange(n) / SR; o = []
    for c in (0, 1):
        r = rs(seed * 10 + c); w = r.standard_normal(n); y = np.zeros(n)
        for a, b, m in ((lo, 700, 1.15), (700, 2500, 1.0), (2500, hi, 0.55)): y += bp(w, a, b) * np.exp(-6.9 * t / (d * m))
        y *= np.minimum(1, t / (0.004 + d * 0.01))
        y = np.concatenate([np.zeros(N(pre)), y]); y /= np.sqrt((y ** 2).sum())
        e = np.zeros(len(y))
        for _ in range(7 if kind != 'street' else 0): e[int(r.uniform(0.003, 0.05 + pre) * SR)] += r.choice([-1, 1]) * r.uniform(0.05, 0.2)
        if kind in ('street', 'far'):
            for q, g in ((0.083 + c * 0.011, 0.55), (0.171 - c * 0.013, 0.3), (0.262 + c * 0.017, 0.15)): k = int(q * SR); e[k:k + 60] += g * 0.25 * np.hanning(60) / 4
        if kind == 'van': y = sum(reso(y, f, 14) * 2.2 for f in (231, 388, 527, 811, 1290)) + y * 0.4
        o.append(y + e)
    return np.stack(o, 1)
def verb(x, kind='room', wet=0.2, dry=1.0, tail=True):
    """adds the room; the sound gets longer by the tail"""
    x = st(x); h = room(kind); w = np.stack([sg.oaconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1); w *= wet; w[:len(x)] += x * dry
    return w if tail else w[:len(x)]
def _k(x): return sg.sosfilt(np.array([[1.5308412300498355, -2.6509799951536985, 1.1690790799210682, 1, -1.6636551132560204, 0.7125954280732254], [1, -2, 1, 1, -1.9891696736297957, 0.9891990357870394]]), x, axis=0)
def kpow(x, win=0.1, hop=0.05):
    """K weighted power per frame (stereo sum)"""
    p = (_k(st(x)) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(p)]); w = min(N(win), len(p)); i = np.arange(0, max(1, len(p) - w + 1), N(hop)); return (c[i + w] - c[i]) / w
def L(p): return -0.691 + 10 * np.log10(np.maximum(p, 1e-12))
def lufs(x):
    p = kpow(x, 0.4, 0.1); p = p[L(p) > -70]
    if not len(p): return -99.0
    p = p[L(p) > L(p.mean()) - 10]; return float(L(p.mean()))
def level(x, target, win=0.2, q=100):
    """scale so that the loudest moment (K weighted, `win` s) is `target` LUFS"""
    return x * db(target - L(np.percentile(kpow(x, win, 0.025), q)))
