"""Accompaniment idioms shared by the pieces: broken chords, comping, strumming, brushes."""
from score import *
def tones(c, lo, k=7):
    """Ladder of open tones over a bass: bass, fifth, octave or seventh, tenth, twelfth ..."""
    b = up(c.b, lo); q = c.t; f = up((c.r + (q[2] if len(q) > 2 else 7)) % 12, b + 3); o = [b, f]
    pool = sorted({(c.r + i) % 12 for i in q + c.c[:1]} - {c.b if c.b != c.r and False else -1}); p = f
    while len(o) < k:
        nx = [up(x, p + 3) for x in pool]; p = min(nx); o.append(p)
    return o
def arp(s, tr, a, z, pat, v=.42, lo=34, step=.5, hold=True, acc=.1, **o):
    """pat: ladder indices or None, one per step, repeated through each chord. Rings to the end of the chord."""
    for b, d, c in s.span(a, z):
        L = tones(c, lo); n = int(round(d / step))
        for i in range(n):
            p = pat[i % len(pat)] if pat else None
            if p is None: continue
            x = b + i * step; s.n(tr, x, (b + d - x) + .04 if hold else step, L[p], v * (1 + acc if i == 0 else 1 - .04 * (i % 2)), **o)
def comp(s, tr, a, z, hits, v=.42, lo=52, hi=68, n=4, strum=.004, gate=None, root=False, prev=None, **o):
    """hits: per bar cycle of [(beat, length, level)]. Voice-led."""
    bar = 0; x = a
    while x < z - 1e-6:
        for (h, l, w) in hits[bar % len(hits)]:
            t = x + h
            if t >= z: continue
            c = s.ch(t + (.5 if h % 1 >= .5 and s.ch(t + .5) else 0)) or s.ch(t) # an anticipation belongs to the next chord
            prev = s.voice(c, lo, hi, prev, n, root); s.chordn(tr, t, l, prev, v * w, strum, **o)
        x += s.meter; bar += 1
    return prev
def pad(s, trs, a, z, v=.4, lo=55, hi=74, ov=.12, swell=0, **o):
    """Sustained voice-led strings: trs lowest to highest, one voice each."""
    prev = None
    for b, d, c in s.span(a, z):
        prev = s.voice(c, lo, hi, prev, len(trs), len(trs) > 3 and c.sev is None)
        for tr, m in zip(trs, prev): s.n(tr, b, d + ov, m, v, swell=swell, **o)
def bossabass(s, tr, a, z, v=.6, lo=28, busy=.25):
    for b, d, c in s.span(a, z):
        r = up(c.b, lo); f = up((c.r + (c.t[2] if len(c.t) > 2 else 7)) % 12, lo); f = f if f != r else r + 7
        for i in range(max(1, int(d // 4))):
            x = b + 4 * i; s.n(tr, x, 1.4, r, v); s.n(tr, x + 1.5, .45, r if s.r.random() < .5 else f, v * .78)
            if d >= 4: s.n(tr, x + 2, 1.4, f, v * .95); s.n(tr, x + 3.5, .45, f if s.r.random() < .6 else r, v * .75)
def ballad_kit(s, a, z, v=.5, ride=False):
    x = a
    while x < z - 1e-6:
        for k in range(s.meter):
            s.brush(x + k, 1.02, v * (.9 if k % 2 else 1), 1 + (k % 2), -.1 if k % 2 else .12, .35 if k % 2 else .5)
            if k % 2: s.d('foot', x + k, v * .7, -.3); s.d('tap', x + k, v * .42, .05)
        if s.r.random() < .35: s.d('tap', x + s.meter - .5, v * .3, .05)
        if ride:
            for h, w in ((0, 1), (1, .8), (1.5, .55), (2, .95), (3, .8), (3.5, .55)):
                if h < s.meter: s.d('ride', x + h, v * w * .8, .3)
        x += s.meter
def swing_kit(s, a, z, v=.5):
    x = a
    while x < z - 1e-6:
        for h, w in ((0, .9), (1, 1), (1.5, .6), (2, .9), (3, 1), (3.5, .6)): s.d('ride', x + h, v * w, .28)
        for h in (1, 3): s.d('foot', x + h, v * .9, -.3)
        for h in range(4): s.brush(x + h, .95, v * .55, 3, 0, .4)
        for h in (0, 2): s.d('kick', x + h, v * .28)
        if s.r.random() < .5: s.d('tap', x + s.r.choice([1.5, 2.5, 3.5]), v * .6, .05)
        x += 4
def bossa_kit(s, a, z, v=.5, rim=True, kick=True, dens=1.):
    x = a; bar = 0
    while x < z - 1e-6:
        for i in range(8): s.d('shd' if i % 2 == 0 else 'shu', x + i * .5, v * (1. if i % 4 == 2 else .8 if i % 2 == 0 else .6), .35)
        if rim:
            for h in ((0, 1.5, 3), (1, 2.5))[bar % 2]: s.d('rim', x + h, v * .95, -.22)
        if kick:
            for h, w in ((0, .7), (1.5, .4), (2, .75), (3.5, .42)): s.d('kick', x + h, v * w)
        for h in (1, 3): s.d('foot', x + h, v * .55, -.3)
        x += 4; bar += 1
BOSSA = [[(0, 1.1, 1), (1.5, .9, .9), (3, .8, 1)], [(.5, .8, .85), (1.5, 1.1, .95), (3, .4, .85), (3.5, 1.2, .95)]]
def pompe(s, tr, a, z, v=.62, lo=45, hi=62, soft=1., up_=True):
    """La pompe: long-ish 1 and 3 low on the neck, dry 2 and 4, a light up-stroke before the beat."""
    prev = None; x = a
    while x < z - 1e-6:
        for k in range(4):
            c = s.ch(x + k); prev = s.voice(c, lo, hi, prev, 4, True); r = up(c.b if k % 4 == 0 else (c.r + (c.t[2] if len(c.t) > 2 else 7)) % 12, 40)
            if k % 2 == 0: s.chordn(tr, x + k, .42, [r] + prev[:2], v * .72 * soft, .007, dec=.32)
            else: s.chordn(tr, x + k, .2, prev, v * 1.08 * soft, .006, dec=.14)
            if up_ and k % 2 == 1: s.chordn(tr, x + k + .66, .1, prev[::-1][:3], v * .38 * soft, .005, dec=.07)
        x += 4
def run(s, stems=False):
    import time; t = time.time(); x = s.perform(stems); E.sf.write(f'out/{s.id}.wav', x.astype(np.float32), SR, subtype='PCM_24'); print(f"{s.id}: {len(x) / SR:.0f} s, {E.lufs(x):.1f} LUFS, {time.time() - t:.0f} s", s.info)
def improv(s, tr, a, z, v=.6, lo=60, hi=84, start=None, dens=.85, chrom=.45, trip=.12, phrase=(3, 5), **o):
    """A soloist's line: chord tones on the beat, scale and chromatic steps between, breathing every few bars."""
    r = s.r; p = start or (lo + hi) // 2; way = 1; x = a; stop = a + s.meter * r.integers(*phrase) - r.choice([1, 1.5, 2]); prev = None
    tones_ = lambda c: [m for m in range(lo, hi + 1) if (m - c.r) % 12 in c.t + (c.c[:1] if r.random() < .4 else [])]
    def tgt(b, p, way):
        c = s.ch(b) or s.h[-1][2]; T = tones_(c); q = [m for m in T if 1 <= (m - p) * way <= 5]
        return (min(q, key=lambda m: abs(abs(m - p) - r.choice([2, 3, 3, 4]))), way) if q else (min([m for m in T if m != p], key=lambda m: abs(m - p + way * 3)), -way)
    while x < z - .01:
        if r.random() < .16 or p > hi - 3: way = -1 if p > (lo + hi) / 2 else 1
        if p < lo + 3: way = 1
        t, way = tgt(x, p, way); arc = 1 + .18 * np.sin(np.pi * ((x - a) % (4 * s.meter)) / (4 * s.meter))
        if x >= stop - .01:
            L = r.choice([1, 1.5]); s.n(tr, x, L, t, v * arc * 1.08, vib=o.get('vib', 14)); gap = r.choice([1, 1.5, 2]); x = np.ceil((x + L + gap - .5) * 1) + (.5 if r.random() < .5 else 0); stop = x + s.meter * r.integers(*phrase) - r.choice([1, 1.5, 2]); p = t; prev = None; continue
        u, w2 = tgt(x + 1, t, way); k = {}
        if x % 1: s.n(tr, x, .5, t, v * arc * .9, **o); x += .5; p = t; continue
        if r.random() < trip:
            m1, _ = tgt(x, t, way); m2, _ = tgt(x, m1, way); 
            for i, m in enumerate((t, m1, m2)): s.n(tr, x + i / 3 * (1 if s.swing == .5 else 1.0), .33, m, v * arc * (1 - .06 * i), **o)
            p = m2
        elif r.random() > dens: s.n(tr, x, .9, t, v * arc * 1.05, **o); p = t
        else:
            off = u - np.sign(u - t) if r.random() < chrom and abs(u - t) > 1 else (u + 1 if r.random() < .4 else (t + u) // 2); off = off if off != t else u + 1
            s.n(tr, x, .5, t, v * arc, **o); s.n(tr, x + .5, .48, int(off), v * arc * (1.08 if r.random() < .3 else .84), **o); p = u - np.sign(u - t)
        x += 1
def ban(s, at, text, v=.6, tp=0, low=True, **o):
    """Bandoneon: two dry reeds an octave apart."""
    e = s.mel('ban', at, text, v, tp, **o)
    s.mel('ban8', at, text, v * .92, tp + 12, lint=False, **o); return e
def banset(s, lu=0, send=None, pan=-.12):
    q = [('peak', 700, 3, 1.1), ('peak', 2400, -2.5, 1), ('high', 5000, -5), ('hp', 110)]
    s.track('ban', 'acc', lu=lu - 1, pan=pan, eq=q, send=send, jit=.006); s.track('ban8', 'acc', lu=lu - 8, pan=pan + .1, eq=q, send=send, jit=.006)
PNO = dict(width=.55, eq=[('high', 3800, 3), ('low', 120, -1.5)])
# --- second album
LV = {'X': 1., 'x': .78, 'o': .56, '-': .34}
def groove(s, a, z, pats, v=.6, pan=None, **kw):
    """pats: {drum: [bar, bar, ...]}; each bar a string of equal steps, X x o - loud to soft, . silent."""
    for k, bars in pats.items():
        bars = [bars] if isinstance(bars, str) else bars; x = a; i = 0
        while x < z - 1e-6:
            q = bars[i % len(bars)]; st = s.meter / len(q)
            for j, c in enumerate(q):
                if c in LV and x + j * st < z: s.d(k, x + j * st, v * LV[c], (pan or {}).get(k, 0), **kw)
            x += s.meter; i += 1
def bassline(s, tr, a, z, bars, v=.6, lo=28, **o):
    """bars: strings of equal steps. R root, 3 5 7 8 chord degrees, f fifth below, a approach to the next chord, . hold, , rest."""
    bars = [bars] if isinstance(bars, str) else bars; x = a; i = 0
    while x < z - 1e-6:
        q = bars[i % len(bars)]; st = s.meter / len(q); j = 0
        while j < len(q):
            c = q[j]; k = j + 1
            while k < len(q) and q[k] == '.': k += 1
            if c not in '.,' and x + j * st < z:
                h = s.ch(x + j * st); r = up(h.b, lo); fi = up((h.r + (h.t[2] if len(h.t) > 2 else 7)) % 12, r + 1) - r; th = up((h.r + h.t[1]) % 12, r + 1) - r; sv = up((h.r + (h.sev or 9)) % 12, r + 1) - r
                if c == 'a': nx = s.ch(x + k * st) or h; m = near(nx.b, r); m = m - 1 if m >= r else m + 1
                else: m = {'R': r, '8': r + 12, '5': r + fi, 'f': r + fi - 12, '3': r + th, '7': r + sv}[c]
                if m < lo - 3: m += 12
                s.n(tr, x + j * st, (k - j) * st * .96, m, v * (1.08 if j == 0 else .92), **o)
            j = k
        x += s.meter; i += 1
def multi(s, trs, at, text, v=.6, **o):
    for i, (tr, tp, w) in enumerate(trs): e = s.mel(tr, at, text, v * w, tp, lint=i == 0, **o)
    return e
def q8(text, d=.5): return ' '.join(t if t == '|' or ':' in t else f'{t}:{d}' if t[-1] not in "'.~" else f'{t[:-1]}:{d}{t[-1]}' for t in text.split())
def sect(s, a, z, v, lo=50, hi=72, trs=('vcs', 'vas', 'vns'), **o): pad(s, list(trs), a, z, v, lo, hi, **o)
def strings(s, lu=-5, hall=.3, room='hall'):
    s.track('vns', 'vns', lu=lu + 1.5, pan=.22, send={room: hall}); s.track('vas', 'vas', lu=lu - 2, pan=-.1, send={room: hall}); s.track('vcs', 'vcs', lu=lu - 1, pan=-.25, send={room: hall})
