"""Offline sampler and mixer. Notes in seconds in, 48 kHz stereo out. See README.md."""
import glob, os, re, zlib
import numpy as np, soundfile as sf
from numba import njit
from scipy.signal import butter, oaconvolve
import bank
SR = 48000; CB = 64
db = lambda d: 10 ** (d / 20)

@njit(cache=True)
def _sos(sos, x):
    y = np.empty_like(x); n, c = x.shape
    for h in range(c):
        z = np.zeros((len(sos), 2))
        for i in range(n):
            v = x[i, h]
            for k in range(len(sos)):
                q = sos[k]; w = q[0] * v + z[k, 0]; z[k, 0] = q[1] * v - q[4] * w + z[k, 1]; z[k, 1] = q[2] * v - q[5] * w; v = w
            y[i, h] = v
    return y
def sosfilt(sos, x, axis=0):
    x = np.ascontiguousarray(x, np.float64); return _sos(np.asarray(sos, np.float64), x[:, None])[:, 0] if x.ndim == 1 else _sos(np.asarray(sos, np.float64), x)
@njit(cache=True, fastmath=True)
def _play(out, at, x, pos, ratio, pit, amp, n, ls, le, bright):
    ch = x.shape[1]; L = x.shape[0]; v = 0.0; lp0 = 0.0; lp1 = 0.0
    k = 1 - np.exp(-2 * np.pi * 1800 / 48000)
    for i in range(n):
        c = i // 64; f = (i % 64) / 64
        r = ratio * (pit[c] + (pit[c + 1] - pit[c]) * f)
        a = amp[c] + (amp[c + 1] - amp[c]) * f
        j = int(pos)
        if j >= L - 3: break
        t = pos - j; j0 = j - 1 if j > 0 else 0
        o = at + i
        for h in range(2):
            q = h if ch > 1 else 0
            if ch == 1 and h == 1: out[o, 1] += v * a; break
            y0 = x[j0, q]; y1 = x[j, q]; y2 = x[j + 1, q]; y3 = x[j + 2, q]
            v = y1 + .5 * t * (y2 - y0 + t * (2 * y0 - 5 * y1 + 4 * y2 - y3 + t * (3 * (y1 - y2) + y3 - y0)))
            if bright < .999:
                if h == 0: lp0 += k * (v - lp0); v = lp0 + bright * (v - lp0)
                else: lp1 += k * (v - lp1); v = lp1 + bright * (v - lp1)
            out[o, h] += v * a
        pos += r
        if le > 0 and pos >= le: pos -= le - ls

def bake_loop(x, need=None):
    """Cross-faded loop inside the sustained body. Returns (x', ls, le)."""
    m = x.mean(1); n = len(m); w = int(.05 * SR)
    e = np.sqrt(np.convolve(m ** 2, np.ones(4800) / 4800, 'same')); pk = e[int(.2 * SR):].max() if n > SR else e.max()
    ok = np.where(e > pk * .35)[0]; end = min(n - 100, ok[-1] if len(ok) else n)
    end = int(end * .94); xf = int(.18 * SR); best = None
    if end < int(1.1 * SR): return x, 0, 0
    for le in range(int(end * .8), end, 960):
        b = m[le - w:le]; nb = np.linalg.norm(b)
        for ls in range(max(xf + 10, int(end * .25)), le - int(.55 * SR), 240):
            a = m[ls - w:ls]; c = float(a @ b) / (np.linalg.norm(a) * nb + 1e-9)
            s = c - .5 * abs(np.log((e[ls] + 1e-9) / (e[le] + 1e-9))) + .05 * (le - ls) / SR
            if best is None or s > best[0]: best = (s, ls, le, max(0, c))
    if best is None: return x, 0, 0
    _, ls, le, c = best; y = x[:le + 4].copy(); r = np.linspace(0, 1, xf)[:, None]; fi, fo = np.sin(r * np.pi / 2), np.cos(r * np.pi / 2)
    y[le - xf:le] = ((y[le - xf:le] * fo + x[ls - xf:ls] * fi) / np.sqrt(1 + 2 * c * fi * fo)).astype(np.float32); y[le:le + 4] = x[ls:ls + 4]
    return y, ls, le

# name: attack, release, dynamic range dB, tilt dB/octave above C4, brightness floor, vibrato cents
CFG = {
 'piano': dict(rel=.22, rng=30, tilt=-1.2, lo=21, hi=108), 'upright': dict(rel=.2, rng=26, tilt=-1),
 'nylon': dict(rel=.14, rng=24, tilt=-.5, br=.45), 'arch': dict(rel=.07, rng=24, tilt=0, br=.8), 'bass': dict(rel=.09, rng=20, tilt=0, br=.8),
 'bassarco': dict(att=.06, rel=.25, rng=20), 'alto': dict(att=.02, rel=.1, rng=20, vib=16, br=.45), 'tenor': dict(att=.02, rel=.1, rng=20, br=.45),
 'violin': dict(att=.03, rel=.16, rng=20, br=.7), 'vlnspic': dict(rel=.1, rng=20), 'vlnpizz': dict(rel=.2, rng=20),
 'erhu': dict(att=.03, rel=.13, rng=18, vib=25, br=.85), 'vibes': dict(rel=.4, rng=22, tilt=-.8, br=.7), 'vibesbow': dict(att=.4, rel=1.2, rng=14),
 'harmon': dict(att=.015, rel=.12, rng=18, vib=9, br=.6), 'flute': dict(att=.03, rel=.12, rng=18, br=.6), 'clarinet': dict(att=.03, rel=.12, rng=18, vib=5, br=.55),
 'vns': dict(att=.09, rel=.45, rng=20, br=.6), 'vas': dict(att=.09, rel=.45, rng=20, br=.6), 'vcs': dict(att=.09, rel=.45, rng=20, br=.6),
 'cello': dict(att=.04, rel=.22, rng=20, vib=24, br=.6), 'vnspic': dict(rel=.12, rng=20), 'vaspic': dict(rel=.12, rng=20), 'vcspic': dict(rel=.12, rng=20), 'vnpizz': dict(rel=.3, rng=20),
 'tranh': dict(rel=.3, rng=20, br=.6), 'acc': dict(att=.022, rel=.07, rng=20, br=.35), 'rhodes': dict(rel=.15, rng=22, br=.35), 'jazzgtr': dict(rel=.1, rng=22, br=.5),
 'horn': dict(att=.035, rel=.16, rng=20, br=.5), 'hornst': dict(rel=.12, rng=20, br=.6), 'tbn': dict(att=.03, rel=.12, rng=20, br=.5), 'tbnst': dict(rel=.1, rng=20, br=.6), 'tpt': dict(att=.02, rel=.1, rng=20, br=.55), 'tptst': dict(rel=.08, rng=20, br=.7),
 'tuba': dict(att=.03, rel=.12, rng=18, br=.7), 'tubast': dict(rel=.1, rng=18, br=.8), 'bsn': dict(att=.03, rel=.1, rng=18, br=.7), 'bsnst': dict(rel=.08, rng=18), 'oboe': dict(att=.025, rel=.1, rng=16, br=.7), 'flst': dict(rel=.08, rng=18), 'clst': dict(rel=.08, rng=18),
 'harp': dict(rel=.6, rng=22, tilt=-.6), 'marimba': dict(rel=.4, rng=22, tilt=-.4), 'glock': dict(rel=.9, rng=22, tilt=-1.5), 'xylo': dict(rel=.3, rng=20, tilt=-1), 'bells': dict(rel=1.4, rng=20), 'fmp': dict(rel=.16, rng=22, tilt=-.6, br=.5),
 'harmo': dict(att=.03, rel=.09, rng=16, br=.7), 'ocar': dict(att=.03, rel=.1, rng=12), 'rec': dict(att=.03, rel=.1, rng=12), 'kalimba': dict(rel=.5, rng=20), 'hchd': dict(rel=.12, rng=8), 'vapizz': dict(rel=.3, rng=20), 'vcpizz': dict(rel=.3, rng=20),
 'vatrem': dict(att=.12, rel=.4, rng=20, br=.6), 'vlntrem': dict(att=.06, rel=.25, rng=20, br=.7), 'fbass': dict(rel=.06, rng=16, br=.55), 'clean': dict(rel=.08, rng=20, br=.6), 'steel': dict(rel=.12, rng=22, br=.5), 'organ': dict(att=.008, rel=.05, rng=10), 'choir': dict(att=.18, rel=.6, rng=16, br=.6),
 'banjo': dict(rel=.1, rng=20, br=.7), 'barisax': dict(att=.02, rel=.1, rng=20, br=.5),
}
SUS = {'bassarco', 'alto', 'tenor', 'violin', 'erhu', 'harmon', 'flute', 'clarinet', 'vns', 'vas', 'vcs', 'cello', 'acc', 'horn', 'tbn', 'tpt', 'tuba', 'bsn', 'oboe', 'harmo', 'ocar', 'rec', 'vatrem', 'vlntrem', 'organ', 'choir', 'barisax'}

class Inst:
    def __init__(s, name):
        s.name = name; s.c = dict(att=.0, rel=.15, rng=22, tilt=0, br=1, vib=0); s.c.update(CFG[name])
        Z = [z for z in bank.get(name) if z['g'] > 2e-4]; s.by = {}
        for z in Z:
            h = z['h'] + 12 * z['oct'] if 'h' in z else round(z['m'])
            m = z['m']
            if name in ('piano', 'upright'): m = h
            elif abs(m - h) > .3 and name not in ('bass',): m = h
            if name in ('tenor', 'tranh', 'vlnpizz') or (name in ('flst', 'glock', 'xylo', 'harp', 'vapizz', 'vcpizz') and h >= 72):
                q = z['x'].mean(1)[2400:45000]; X = np.abs(np.fft.rfft(q * np.hanning(len(q)), 1 << 19)); f = np.fft.rfftfreq(1 << 19, 1 / SR); f0 = 440 * 2 ** ((h - 69) / 12); w = (f > f0 * .955) & (f < f0 * 1.045); m = h + 12 * np.log2(f[w][np.argmax(X[w])] / f0)
            z['mm'] = m; z['on'] = (0, 0)
            if name in SUS:
                y = bank.kw(z['x'].mean(1)[:2 * SR]) ** 2; e = np.sqrt(np.convolve(y, np.ones(960) / 960, 'same')); pk = np.percentile(e, 90); z['on'] = (float(np.argmax(e > pk * .35)) / SR, float(np.argmax(e > pk * .7)) / SR)
            s.by.setdefault(z['l'], []).append(z)
        if name == 'harmon': s.by.pop(3, None)   # the loud layer honks
        s.layers = sorted(s.by); s.rr = {}; s.loops = {}
        if name == 'tenor':  # keep the plain register
            for l in s.layers: s.by[l] = [z for z in s.by[l] if z['mm'] < 77]
    def pick(s, m, v):
        L = s.layers; l = L[min(len(L) - 1, int(max(0, v) ** .9 * len(L)))]; Z = s.by[l]
        d = min(abs(z['mm'] - m) for z in Z); c = [z for z in Z if abs(z['mm'] - m) < d + .4]
        k = (l, round(m)); i = s.rr[k] = (s.rr.get(k, zlib.crc32(repr(k).encode()) % 7) + 1); return c[i % len(c)]
    def looped(s, z):
        if id(z) not in s.loops:
            if z.get('le'):
                x = z['x'].copy(); ls, le = int(z['ls']), int(z['le']); xf = min(int(.03 * SR), ls - 2, (le - ls) // 2); r = np.linspace(0, 1, xf)[:, None]
                x[le - xf:le] = (x[le - xf:le] * (1 - r) + x[ls - xf:ls] * r).astype(np.float32); s.loops[id(z)] = (x, ls, le)
            else: s.loops[id(z)] = bake_loop(z['x'])
        return s.loops[id(z)]
    def note(s, out, t, d, m, v, o={}):
        """o: leg (previous midi), vib, vrate, swell, fall (cents), scoop, att, rel, skip, dec (seconds to -8.7 dB), gain dB, br"""
        c = s.c; v = float(np.clip(v, .02, 1)); z = s.pick(m, v); x = z['x']; ls = le = 0
        att, rel = o.get('att', c['att']), o.get('rel', c['rel']); ratio = 2 ** ((m - z['mm']) / 12); pos = 0.0
        leg = o.get('leg'); skip = o.get('skip', 0)
        if leg is not None: skip = max(skip, .07); att = max(att, .045)
        if s.name in SUS:
            q = np.clip((.5 - d) / .3, 0, 1); a, b = z['on']; k = min((1 - q) * max(0, a - .03) + q * max(0, b - .015), .3 * len(x) / SR)
            if k > skip: skip = k; att = max(att, .016)
            if (d + rel + skip) * ratio * SR > len(x) * .8 or z.get('le'): x, ls, le = s.looped(z)
        elif skip == 0: pass
        pos = skip * SR; n = int((d + rel) * SR); at = int(t * SR)
        if at < 0 or at >= len(out): return
        n = min(n, len(out) - at - 1); K = n // CB + 3; tt = np.arange(K) * CB / SR
        A = np.ones(K)
        if att > .003: A *= np.sin(np.clip(tt / att, 0, 1) * np.pi / 2) ** (1 if leg is None else 1.4)
        if rel > 0: A *= np.where(tt > d, np.exp(-(tt - d) / (rel / 4.6)), 1); A *= np.clip((d + rel - tt) / .012, 0, 1)
        if o.get('swell'): q = np.clip(tt / max(d, .05), 0, 1); w = o['swell']; pk = o.get('peak', .55); A *= db(np.where(q < pk, w * (q / pk - 1), w * .8 * -(q - pk) / (1 - pk)))
        if o.get('dec'): A *= np.exp(-tt / o['dec'])
        P = np.zeros(K); vib = o.get('vib', c['vib'])
        if vib and d > .28:
            on = np.clip((tt - o.get('von', .22)) / .35, 0, 1) ** 1.5; ph = np.cumsum(np.full(K, CB / SR) * o.get('vrate', 5.3) * (1 + .06 * np.sin(tt * 1.7 + at % 7)))
            P += vib / 100 * on * np.sin(2 * np.pi * ph); A *= 1 + .05 * on * np.sin(2 * np.pi * ph - .6) * min(1, vib / 14)
        if leg is not None: P += np.clip(leg - m, -o.get('gl', 1.2), o.get('gl', 1.2)) * np.exp(-tt / o.get('glt', .028))
        if o.get('scoop'): P -= o['scoop'] / 100 * np.exp(-tt / .055)
        if o.get('fall'): P -= o['fall'] / 100 * np.clip((tt - d * .55) / max(.05, d * .45 + rel), 0, 1) ** 1.6
        lvl = db(-18 + c['rng'] * (v - 1) + c['tilt'] * (m - 60) / 12 + o.get('gain', 0)) / z['g']
        br = o.get('br', min(1.0, c['br'] + (1 - c['br']) * v * 1.25))
        _play(out, at, x, pos, ratio, 2 ** (P / 12), (A * lvl).astype(np.float64), n, float(ls), float(le), float(br))

_inst = {}
def inst(n):
    if n not in _inst: _inst[n] = Inst(n)
    return _inst[n]

S = bank.SMP + '/'; V = S + 'vdrums/Samples/'; W = S + 'swirly/Samples/'; I = S + 'b/Idiophones/Struck Idiophones/'; M = S + 'b/Membranophones/Struck Membranophones/'
DR = {  # name: (glob, include, gain dB at v = 1, max seconds)
 'kick': (V + 'oh/kick/*snoff*', '', -10, 1.2), 'rim': (V + 'mid/snareoff/*crossstick*', '', -12, .8), 'flatride': (V + 'oh/flatride/*ride_v*', '', -14, 5), 'ride': (W + 'ride/*', '', -12, 5),
 'tap': (W + 'snare_main/*_top.wav', '', -9, 1.1), 'dig': (W + 'snare_dig/*_top.wav', '', -11, 1.1), 'foot': (W + 'hat_foot/*', '', -14, 1), 'hat': (W + 'hat_closed/*', '', -13, 1), 'hathalf': (W + 'hat_half/*', '', -14, 2), 'crash': (W + 'crash/*', '', -10, 6), 'splash': (W + 'splash/*', '', -14, 4),
 'floor': (W + 'tom_floor/*', '', -9, 2.5), 'shd': (I + 'Shaker, Small/*HighFaster_Down*', '', -16, .5), 'shu': (I + 'Shaker, Small/*HighFaster_Up*', '', -17, .5), 'clave': (I + 'Claves/Claves1_Hit*', '', -14, .6), 'tri': (I + 'Triangles/Triangle3_Hit_*', '', -20, 4), 'trimute': (I + 'Triangles/Triangle3_HitM*', '', -20, 1),
 'bongoh': (M + 'Bongos/BongoH_Hit1*', '', -13, 1), 'bongol': (M + 'Bongos/BongoL_Hit1*', '', -13, 1.2), 'tumba': (M + 'Conga/Tumba_HitN*', '', -11, 1.5), 'conga': (M + 'Conga/Conga_HitN*', '', -11, 1.5), 'wood': (I + 'Woodblock/*', '', -15, .6),
 'cajon': (I + 'Cajon/Cajon_hit1*', '', -11, 1), 'cajons': (I + 'Cajon/Cajon_hit3*', '', -13, .8),
 'sn': (M + 'Snare Drum, Modern 1/*HitSN*', '', -10, 1), 'snrope': (M + 'Snare Drum, Rope Tension/Low/*', '', -11, 1), 'hato': (W + 'hat_open/*', '', -14, 1.6), 'hatt': (W + 'hat_tight/*', '', -14, .6), 'cowbell': (I + 'Cowbells/Cowbell1_Muted*', '', -17, .6), 'cabasa': (I + 'Cabasa/*Rub*', '', -17, .5),
 'guiro': (I + 'Guiro/Guiro_Med*', '', -17, .8), 'guirot': (I + 'Guiro/Guiro_Hit*', '', -18, .4), 'tamb': (I + 'Tambourine 1/*Hit*', '', -17, .7), 'tambs': (I + 'Tambourine 1/*Shake*', '', -19, .5), 'claps': (I + 'Claps/Clap_*', '', -13, .7), 'djembe': (W + 'djembe/*', '', -11, 1.2), 'frame': (M + 'Frame Drum/HDrumL_Hit_*', '', -9, 1.5), 'frames': (M + 'Frame Drum/HDrumS_Hit_*', '', -12, 1),
 'bd': (M + 'Bass Drum 2/bassdrum_hit_*', '', -7, 3.5), 'gong': (I + 'Gong 1/gong_[pmf]*', '', -12, 9), 'swell2': (I + 'Suspended Cymbal 1/*cresc_2s*', '', -14, 4), 'swell4': (I + 'Suspended Cymbal 1/*cresc_4s*', '', -14, 6.5), 'sleigh': (I + 'Sleigh Bells/Sleighbells*', '', -18, .8), 'tree': (I + 'Mark Trees/Legacy/*Desc*', '', -20, 5), 'slap': (I + 'Slapstick/*', '', -14, .8),
 'tomh': (W + 'tom_mhi/*', '', -10, 2), 'tomm': (W + 'tom_xmed/*', '', -10, 2), 'tumbas': (M + 'Conga/Conga_*lap*', '', -13, .8), 'agoh': (I + 'Agogo Bells/Agogo_High*', '', -17, .7), 'agol': (I + 'Agogo Bells/Agogo_Low*', '', -17, .7),
}
_dr = {}; DYN = {'pp': 1, 'p': 2, 'mp': 3, 'mf': 4, 'f': 5, 'ff': 6, 'fff': 7}
def drum(k):
    if k not in _dr:
        g, inc, lvl, secs = DR[k]; L = {}
        F = sorted(glob.glob(g))
        if not F: raise SystemExit('no files for ' + k)
        for f in F:
            b = os.path.basename(f); q = re.search(r'_vl?(\d+)', b); y = re.search(r'_(p{1,2}|m[pf]|f{1,3})_', b)
            L.setdefault(int(q.group(1)) if q else DYN[y.group(1)] if y else 1, []).append(f)
        _dr[k] = (lvl, secs, sorted(L), L, {})
    return _dr[k]
_drs = {}; _drr = {}
def hit(out, k, t, v, pan=0., gain=0., length=None):
    lvl, secs, ks, L, _ = drum(k); v = float(np.clip(v, .03, 1)); l = ks[min(len(ks) - 1, int(v * len(ks)))]; i = _drr[k, l] = _drr.get((k, l), 0) + 1; f = L[l][i % len(L[l])]
    if f not in _drs: x = bank.trim(bank.load(f), .001)[:int(secs * SR)]; e = min(len(x), 2000); x[-e:] *= np.linspace(1, 0, e)[:, None].astype(np.float32); _drs[f] = (x, np.sqrt((bank.kw(x.mean(1)[:int(.15 * SR)]) ** 2).mean()) + 1e-5)
    x, g = _drs[f]; at = int(t * SR)
    if at < 0: return
    n = min(len(x), len(out) - at)
    if length: n = min(n, int(length * SR))
    if n <= 0: return
    a = db(lvl + 26 * (v - 1) + gain) / g * .35; y = x[:n] * a
    if length: e = min(n, 1500); y[-e:] *= np.linspace(1, 0, e)[:, None].astype(np.float32)
    p = (pan + 1) * np.pi / 4
    out[at:at + n, 0] += y[:, 0] * np.cos(p) * 1.414; out[at:at + n, 1] += y[:, -1] * np.sin(p) * 1.414
_st = {}
def stir(out, t, d, v, layer=2, pan=0., shape=.4):
    """One brush sweep: a slice of a recorded stirring loop under a swelling envelope."""
    if layer not in _st: _st[layer] = [bank.load(f)[:, 0] for f in sorted(glob.glob(W + f'snare_stir/stir_dl{layer}_rr?.wav'))]
    r = _st[layer]; i = zlib.crc32(b'%d' % int(t * 1000)); x = r[i % len(r)]; n = int(d * SR); a = (i // 7) % max(1, len(x) - n - 10); at = int(t * SR); n = min(n, len(out) - at)
    if n < 10 or at < 0: return
    q = np.arange(n) / n; e = np.where(q < shape, (q / shape) ** 1.3, ((1 - q) / (1 - shape)) ** 1.1); y = x[a:a + n] * e * db(-24 + 20 * (v - 1)) / (np.sqrt((x ** 2).mean()) + 1e-6)
    p = (pan + 1) * np.pi / 4; out[at:at + n, 0] += y * np.cos(p) * 1.414; out[at:at + n, 1] += y * np.sin(p) * 1.414

# ---------- mixing ----------
def biq(kind, f, g=0, q=.707):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / (2 * q)
    if kind == 'peak': b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    else:
        r = 2 * np.sqrt(A) * al; k = 1 if kind == 'low' else -1
        b = [A * ((A + 1) - k * (A - 1) * c + r), k * 2 * A * ((A - 1) - k * (A + 1) * c), A * ((A + 1) - k * (A - 1) * c - r)]
        a = [(A + 1) + k * (A - 1) * c + r, k * -2 * ((A - 1) + k * (A + 1) * c), (A + 1) + k * (A - 1) * c - r]
    return np.array([[*(np.array(b) / a[0]), 1, a[1] / a[0], a[2] / a[0]]])
def eq(x, bands):
    for b in bands:
        if b[0] == 'hp': x = sosfilt(butter(2, b[1], 'high', fs=SR, output='sos'), x, 0)
        elif b[0] == 'lp': x = sosfilt(butter(2, b[1], 'low', fs=SR, output='sos'), x, 0)
        else: x = sosfilt(biq(*b), x, 0)
    return x
_ir = {}
ROOMS = {  # t60 low, mid, high; predelay ms; early spread ms; early level; density build ms
 'club': (.75, .7, .4, 6, 28, .9, 5), 'studio': (.45, .4, .28, 3, 18, 1, 3), 'chamber': (1.5, 1.35, .75, 14, 45, .7, 15), 'hall': (2.9, 2.5, 1.2, 26, 80, .5, 35), 'plate': (1.9, 1.9, 1.3, 10, 6, .3, 2), 'church': (5.2, 4.4, 1.7, 40, 110, .35, 60), 'tunnel': (3.6, 3.0, 1.0, 30, 70, .6, 20)}
def ir(kind):
    if kind in _ir: return _ir[kind]
    tl, tm, th, pre, es, el, bl = ROOMS[kind]; r = np.random.default_rng(zlib.crc32(kind.encode())); n = int((max(tl, tm) * 1.15 + .1) * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for c in range(2):
        for (lo, hi, t60, g) in ((90, 350, tl, .8), (350, 1500, tm, 1), (1500, 5000, (tm + th) / 2, .8), (5000, 11000, th, .42)):
            w = sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), r.standard_normal(n)); w /= np.sqrt((w ** 2).mean()); y[:, c] += w * g * 10 ** (-3 * t / t60) * np.sqrt(np.clip(hi - lo, 0, 4000) / 1500)
    y *= (1 - np.exp(-t / (bl / 1000)))[:, None]; y /= np.sqrt((y ** 2).sum(0))
    e = np.zeros((n, 2))
    for c in range(2):
        for k in range(14): p = int((.0015 + es / 1000 * r.random() ** .8) * SR); e[p, c] += (r.random() * .8 + .2) * (1 if r.random() < .5 else -1) * np.exp(-p / SR / (es / 1500))
    e = sosfilt(butter(1, 7000, fs=SR, output='sos'), e, 0); e /= np.sqrt((e ** 2).sum(0)); o = y + e * el
    o = np.concatenate([np.zeros((int(pre / 1000 * SR), 2)), o]); _ir[kind] = o / np.sqrt((o ** 2).sum(0)); return _ir[kind]
def width(x, w): m = x.mean(1, keepdims=True); return m + (x - m) * w
def pan(x, p):
    if p == 0: return x
    a = (p + 1) * np.pi / 4; return x * np.array([np.cos(a), np.sin(a)]) * 1.414
@njit(cache=True)
def _comp(x, thr, ratio, att, rel):
    e = 0.0; g = np.empty(len(x)); ca = np.exp(-1 / (att * 48000)); cr = np.exp(-1 / (rel * 48000)); gr = 0.0
    for i in range(len(x)):
        p = x[i, 0] ** 2 + x[i, 1] ** 2; e = p + (e - p) * .9985; l = 10 * np.log10(e / 2 + 1e-12); o = l - thr
        want = 0.0 if o < -3 else (o * (1 - 1 / ratio) if o > 3 else (o + 3) ** 2 / 12 * (1 - 1 / ratio))
        c = ca if want > gr else cr; gr = want + (gr - want) * c; g[i] = 10 ** (-gr / 20)
    return g
def comp(x, thr=-20, ratio=2, att=.02, rel=.2): return x * _comp(x, thr, ratio, att, rel)[:, None]
@njit(cache=True)
def _lim(pk, ceil, look, rel):
    n = len(pk); g = np.ones(n); cur = 1.0; r = np.exp(-1 / (rel * 48000))
    mn = np.ones(n)
    for i in range(n):  # minimum over the look-ahead window
        w = ceil / pk[i] if pk[i] > ceil else 1.0
        if w < 1:
            for j in range(max(0, i - look), i + 1):
                f = 1 - (1 - w) * (1 - (i - j) / look)
                if f < mn[j]: mn[j] = f
    for i in range(n):
        cur = min(mn[i], 1 - (1 - cur) * r); g[i] = cur
    return g
KW = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585], [1, -2, 1, 1, -1.99004745483398, .99007225036621]])
def lufs(x):
    y = sosfilt(KW, x) ** 2; h = 4800; n = len(y) // h; b = y[:n * h].reshape(n, h, -1).mean(1).sum(1)
    if n < 4: return -99.
    m = (b[:-3] + b[1:-2] + b[2:-1] + b[3:]) / 4; m = m[m > 10 ** ((-70 + .691) / 10)]
    if not len(m): return -99.
    m = m[m > m.mean() * .1]; return float(-.691 + 10 * np.log10(m.mean()))
def master(x, target=-15.0, ceil=-1.0, glue=True, warm=.12):
    x = eq(x, [('hp', 26)])
    x *= db(-18 - lufs(x))
    if glue: x = comp(x, -15, 1.7, .03, .25)
    if warm: x = (1 - warm) * x + warm * np.tanh(x * 2.2) / 2.0
    for _ in range(2):
        y = x * db(target - lufs(x)); from scipy.signal import resample_poly
        up = np.abs(resample_poly(y, 4, 1, axis=0)).max(1); pk = up[:len(up) // 4 * 4].reshape(-1, 4).max(1); pk = np.pad(pk, (0, max(0, len(y) - len(pk))))[:len(y)]
        x = y * _lim(pk, db(ceil), 192, .12)[:, None]
    return x
