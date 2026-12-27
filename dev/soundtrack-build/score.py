"""Score layer: text notation, harmony, tempo, performance. Every piece in songs/ is written with this."""
import re, zlib, sys, os, json
import numpy as np
import engine as E
SR = 48000
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):
    m = re.fullmatch(r'([A-G])([#b]*)(-?\d)', s); assert m, 'bad note ' + s
    return PC[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)
#            tones            colour tones (in order of preference)
Q = {'': ([0, 4, 7], [2, 9]), '6': ([0, 4, 7, 9], [2]), '69': ([0, 4, 7, 9], [2]), 'maj7': ([0, 4, 7, 11], [2, 9]), 'maj9': ([0, 4, 7, 11], [2]), 'maj7#11': ([0, 4, 7, 11], [6, 2]), 'add9': ([0, 4, 7], [2]),
 '7': ([0, 4, 7, 10], [2, 9]), '9': ([0, 4, 7, 10], [2]), '13': ([0, 4, 7, 10], [9, 2]), '7b9': ([0, 4, 7, 10], [1, 8]), '7#9': ([0, 4, 7, 10], [3]), '7b13': ([0, 4, 7, 10], [8, 1]), '7alt': ([0, 4, 10], [3, 8]), '7#5': ([0, 4, 8, 10], [2]), '7#11': ([0, 4, 7, 10], [6, 2]), '7sus4': ([0, 5, 7, 10], [2]), 'sus4': ([0, 5, 7], [2]), 'sus2': ([0, 2, 7], []),
 'm': ([0, 3, 7], [2]), 'm6': ([0, 3, 7, 9], [2]), 'm69': ([0, 3, 7, 9], [2]), 'm7': ([0, 3, 7, 10], [2, 5]), 'm9': ([0, 3, 7, 10], [2]), 'm11': ([0, 3, 7, 10], [5, 2]), 'mM7': ([0, 3, 7, 11], [2]), 'madd9': ([0, 3, 7], [2]), 'm7b5': ([0, 3, 6, 10], [5]), 'dim7': ([0, 3, 6, 9], [2]), 'dim': ([0, 3, 6], []), 'aug': ([0, 4, 8], [2]), '5': ([0, 7], [])}
class Ch:
    def __init__(s, t):
        m = re.fullmatch(r'([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?', t); assert m and m[2] in Q, 'bad chord ' + t
        s.name = t; s.r = (PC[m[1][0]] + m[1].count('#') - m[1].count('b')) % 12; s.q = m[2]; s.t, s.c = Q[m[2]]; s.b = s.r if not m[3] else (PC[m[3][0]] + m[3].count('#') - m[3].count('b')) % 12
        s.pcs = [(s.r + i) % 12 for i in s.t]; s.third = s.t[1]; s.sev = next((i for i in s.t if i in (9, 10, 11)), None)
    def ok(s, p):
        i = (p - s.r) % 12
        if i in s.t or i in s.c or p % 12 == s.b: return True
        minor = 3 in s.t and 4 not in s.t; dom = 4 in s.t and 10 in s.t
        return i in ((2, 5) if minor else (1, 2, 3, 6, 8, 9) if dom else (2, 6, 9, 11) if 4 in s.t else (2, 4, 9))
def near(pc, m): return m + ((pc - m + 6) % 12) - 6
def up(pc, lo): return lo + (pc - lo) % 12

class Song:
    def __init__(s, id, bpm, meter=4, swing=.5, seed=None, rub=0, title=None, target=-15., warm=.12, tail=4.5, tempo=None, human=1.):
        s.id, s.bpm, s.meter, s.swing, s.rub, s.target, s.warm, s.tail, s.human = id, bpm, meter, swing, rub, target, warm, tail, human
        s.r = np.random.default_rng(seed if seed is not None else zlib.crc32(id.encode())); s.tr = {}; s.ev = []; s.dr = []; s.st = []; s.h = []; s.tempo = tempo or []; s.end = 0; s.lint = []; s._T = None
    # --- time
    def _build(s):
        n = int((s.end + 64) * 24); b = np.arange(n) / 24; q = np.ones(n)
        pts = s.tempo
        if pts: q = np.interp(b, [p[0] for p in pts], [p[1] for p in pts])
        if s.rub:
            ph = (b % (s.meter * 4)) / (s.meter * 4); q *= 1 + s.rub * np.sin(np.pi * ph) - s.rub * 1.6 * np.clip((ph - .9) / .1, 0, 1)
            bar = (b % s.meter) / s.meter; q *= 1 + s.rub * .35 * np.sin(2 * np.pi * bar)
            k = s.r.normal(0, s.rub * .3, n // 48 + 2); q *= 1 + np.interp(b, np.arange(len(k)) * 2, k)
        s._b = b; s._T = np.concatenate([[0], np.cumsum(60 / (s.bpm * q) / 24)[:-1]]) + .35
    def T(s, b):
        if s._T is None: s._build()
        f = b % 1; w = s.swing
        if w != .5: b = b - f + (f / .5 * w if f < .5 else w + (f - .5) / .5 * (1 - w))
        return float(np.interp(b, s._b, s._T))
    def rit(s, at, to, f=.7): s.tempo += [(at, s.tempo[-1][1] if s.tempo else 1.), (to, (s.tempo[-1][1] if s.tempo else 1.) * f)]
    # --- harmony
    def chords(s, at, text, reps=1):
        for _ in range(reps):
            for bar in text.replace('\n', ' ').split('|'):
                cs = bar.split()
                if not cs: continue
                if cs == ['%']: s.h.append((at, s.meter, s.h[-1][2])); at += s.meter; continue
                d = s.meter / len(cs) if ':' not in bar else None
                for c in cs:
                    n, _, l = c.partition(':'); l = float(l) if l else d; s.h.append((at, l, Ch(n))); at += l
        return at
    def ch(s, b):
        for a, d, c in s.h:
            if a - 1e-6 <= b < a + d - 1e-6: return c
    def span(s, a, z): return [(x, min(d, z - x), c) for x, d, c in s.h if a - 1e-6 <= x < z - 1e-6]
    # --- parts
    def track(s, name, inst, lu=-6., pan=0., eq=(), send=None, width=1., comp=None, push=0., jit=.007, vj=.05, gate=1., **o): s.tr[name] = dict(inst=inst, lu=lu, pan=pan, eq=list(eq), send=send or {}, width=width, comp=comp, push=push, jit=jit, vj=vj, gate=gate, o=o)
    def n(s, tr, b, d, m, v=.6, **o): s.ev.append((tr, b, d, m, v, o)); s.end = max(s.end, b + d)
    def chordn(s, tr, b, d, ms, v=.5, strum=0., **o):
        for i, m in enumerate(ms): s.n(tr, b, d, m, v * (1.06 if i == len(ms) - 1 else .95), dt=i * strum, **o)
    def mel(s, tr, at, text, v=.6, tp=0, leg=False, lint=True, **o):
        """note:beats; suffix ' = accent, . = short, ~ = slur from previous, ^ = scoop, > = fall, ( ) chord, {.7} level, | checked bar line"""
        b0 = at; prev = None; lvl = v; base = o
        for tok in re.findall(r'\{[^}]*\}|\||\([^)]*\)\S*|\S+', text):
            if tok == '|':
                x = (b0 - at) / s.meter
                if abs(x - round(x)) > 1e-3: raise ValueError(f'{s.id}/{tr}: bar line at beat {b0 - at:.3f} near "{text[max(0, text.find(tok)):][:30]}" bar {x + 1:.2f}')
                continue
            if tok[0] == '{': lvl = v * float(tok[1:-1]); continue
            m = re.fullmatch(r"(\([^)]*\)|r|[A-G][#b]*-?\d):(\d*\.?\d+(?:/\d+)?)(['.~^>]*)", tok)
            if not m: raise ValueError(f'{s.id}/{tr}: bad token {tok}')
            num = m[2].split('/'); d = float(num[0]) / (float(num[1]) if len(num) > 1 else 1); f = m[3]
            if m[1] == 'r': b0 += d; prev = None; continue
            ms = [midi(x) + tp for x in (m[1][1:-1].split() if m[1][0] == '(' else [m[1]])]
            o = dict(base); vv = lvl * (1.2 if "'" in f else 1)
            top = ms[-1]
            if (leg or '~' in f) and prev is not None and '.' not in f and prev != top: o['leg'] = prev
            if '^' in f: o['scoop'] = 90
            if '>' in f: o['fall'] = 200
            vv *= 1 + .006 * np.clip(top - 69, -14, 14)
            for x in ms: s.n(tr, b0, d * (.45 if '.' in f else 1), x, vv, lg=leg, **o)
            if lint and d * 60 / s.bpm >= .5: s.lint.append((tr, b0, d, top))
            prev = top; b0 += d
        return b0
    def d(s, k, b, v=.5, pan=0., gain=0., **o): s.dr.append((k, b, v, pan, gain, o)); s.end = max(s.end, b + .5)
    def brush(s, b, d, v=.5, layer=2, pan=0., shape=.4): s.st.append((b, d, v, layer, pan, shape))
    def drums(s, lu=-9., eq=(), send=None): s.dcfg = dict(lu=lu, eq=list(eq), send=send or {})
    # --- voicing
    def voice(s, c, lo=50, hi=68, prev=None, n=4, root=False):
        """Close rootless (or rooted) voicing that moves least from the previous one."""
        g = [c.third] + ([c.sev] if c.sev is not None else [])
        rest = [i for i in (c.c[:1] + [t for t in c.t if t not in g and t != 0] + c.c[1:] + [0])]
        if root or c.sev is None: rest = [0] + [i for i in rest if i != 0]
        pcs = (g + [i for i in rest if i not in g])[:n]; pcs = sorted({(c.r + i) % 12 for i in pcs}); best = None
        for st in range(len(pcs)):
            for base in range(lo, lo + 12):
                if base % 12 != pcs[st]: continue
                v = [base]
                for k in range(1, len(pcs)): v.append(up(pcs[(st + k) % len(pcs)], v[-1] + 1))
                if v[-1] > hi + 4: continue
                sc = (sum(abs(a - b) for a, b in zip(v, prev)) if prev and len(prev) == len(v) else abs(np.mean(v) - (lo + hi) / 2) * 2) + (4 if len(v) > 1 and v[1] - v[0] == 1 else 0) + (6 if len(v) > 1 and v[-1] - v[-2] == 1 else 0) + max(0, v[-1] - hi) * 2
                if best is None or sc < best[0]: best = (sc, v)
        return best[1]
    def walk(s, tr, a, z, v=.62, lo=28, hi=50, two=False):
        """Walking bass: root, chord or scale step, chord tone, chromatic or dominant approach."""
        r = s.r; sp = s.span(a, z); p = None
        for i, (b, d, c) in enumerate(sp):
            nx = sp[i + 1][2].b if i + 1 < len(sp) else c.b; root = near(c.b, p if p else (lo + hi) // 2 - 3)
            while root < lo: root += 12
            while root > hi: root -= 12
            tgt = near(nx, root); tgt += 12 if tgt < lo else -12 if tgt > hi else 0
            k = int(round(d)); line = [root]
            if two: 
                if k >= 4: line = [root, None, up((c.r + (c.t[2] if len(c.t) > 2 else 7)) % 12, lo) if r.random() < .75 else root, None]
                elif k == 3: line = [root, None, None]
            else:
                tones = sorted({up(q, lo) + 12 * o for q in c.pcs for o in (0, 1) if up(q, lo) + 12 * o <= hi + 2})
                for j in range(1, k):
                    if j == k - 1: line.append(tgt + (r.choice([-1, 1, 1, -1, 7 if tgt + 7 <= hi else -5]) if tgt != root or k > 2 else r.choice([-1, 1])))
                    else:
                        want = line[-1] + (tgt - root) / k * 1.0 + r.choice([3, 4, -3, 5]) ; q = [t for t in tones if t != line[-1]]; line.append(min(q, key=lambda t: abs(t - want)))
            for j, m in enumerate(line):
                if m is None: continue
                L = 2 if two and k >= 4 else (k if two else 1); s.n(tr, b + j, L * .96, int(m), v * (1 if j % 2 == 0 else .94) + r.normal(0, .02))
                if not two and j == k - 1 and r.random() < .12: s.n(tr, b + j + .5, .4, int(m), v * .6)
            p = line[-1] if line[-1] is not None else line[0]
    # --- performance
    def perform(s, stems=False):
        for tr, b, d, top in s.lint:
            c = s.ch(b)
            if c and not c.ok(top): print(f'  lint {s.id} bar {int(b // s.meter) + 1} beat {b % s.meter + 1:.2f}: {["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"][top % 12]}{top // 12 - 1} ({d} beats) over {c.name}')
        N = int((s.T(s.end) + s.tail) * SR); mix = np.zeros((N, 2)); buses = {}; info = {}
        ev = sorted(s.ev, key=lambda e: e[1])
        def add(name, x, cfg):
            if cfg['eq']: x = E.eq(x, cfg['eq'])
            if cfg.get('comp'): x = E.comp(x, *cfg['comp'])
            try: l = E.lufs(x)
            except Exception: l = -99
            if l < -90 or not np.isfinite(l): return
            x = x * E.db(-20 + cfg['lu'] - l); info[name] = (cfg['lu'], round(20 * np.log10(np.abs(x).max()), 1))
            if stems: s.stems[name] = x.astype(np.float32)
            nonlocal mix; mix += x
            for k, g in cfg['send'].items(): buses[k] = buses.get(k, 0) + x * g
        s.stems = {}
        for name, c in s.tr.items():
            x = np.zeros((N, 2)); I = E.inst(c['inst']); wander = 0
            for tr, b, d, m, v, o in ev:
                if tr != name: continue
                o = {**c['o'], **o}; dt = o.pop('dt', 0); lg = o.pop('lg', False); t = s.T(b); e = s.T(b + d); wander = .8 * wander + s.r.normal(0, c['jit'] * .5) * s.human
                L = max(.04, (e - t) * (1 if lg else c['gate'])) + (.05 if lg else 0)
                if c['inst'] in ('cello', 'erhu'): o.setdefault('von', .1)
                a = (max(0, t + c['push'] + dt + wander + s.r.normal(0, c['jit'] * .6) * s.human), L, m, v * (1 + s.r.normal(0, c['vj'])))
                I.note(x, *a, o)
                if c['inst'] == 'cello': E.inst('vcs').note(x, *a, {**o, 'gain': o.get('gain', 0) - 6, 'vib': 0})   # a little wood and air behind the soloist
            add(name, E.pan(E.width(x, c['width']), c['pan']), c)
        if s.dr or s.st:
            x = np.zeros((N, 2)); c = getattr(s, 'dcfg', dict(lu=-9, eq=[], send={}))
            for k, b, v, p, g, o in sorted(s.dr, key=lambda e: e[1]): E.hit(x, k, s.T(b) + s.r.normal(0, .004) * s.human, v * (1 + s.r.normal(0, .07)), p, g, **o)
            for b, d, v, l, p, sh in s.st: t = s.T(b); E.stir(x, t, s.T(b + d) - t, v * (1 + s.r.normal(0, .06)), l, p, sh)
            add('drums', x, c)
        if getattr(s, 'vinyl', 0) or getattr(s, 'rain', 0):
            r = s.r
            if getattr(s, 'vinyl', 0):
                x = E.eq(r.standard_normal((N, 2)), [('hp', 900), ('lp', 5000)]) * .0011
                k = r.integers(0, N - 60, int(N / SR * 9)); a = .035 * r.random(len(k)) ** 3
                for i, g in zip(k, a): x[i:i + 40] += (r.standard_normal((40, 1)) * g * np.exp(-np.arange(40) / 9)[:, None])
                mix += x * s.vinyl
            else:  # rain: a wash, and drops on sheet metal
                t = np.arange(N) / SR; w = (.55 + .45 * np.cos(2 * np.pi * t / (N / SR)))[:, None]; x = E.eq(r.standard_normal((N, 2)), [('hp', 700), ('lp', 6500)]) * .0045 * w; mix += x * s.rain
                for i in r.integers(0, N - 3000, int(N / SR * 7)):
                    n = 2400; q = np.arange(n) / SR; f = r.uniform(700, 2600); p = r.random(); y = np.sin(2 * np.pi * f * q) * np.exp(-q * r.uniform(120, 260)) * .02 * r.random() ** 2 * w[i, 0]; mix[i:i + n] += np.stack([y * (1 - p), y * p], 1) * s.rain
        for k, y in buses.items(): 
            w = E.oaconvolve(E.eq(y, [('hp', 160)]), E.ir(k), axes=0)[:N]; mix += w
        fade = np.ones(N); f = int(min(2.5, s.tail * .6) * SR); fade[-f:] = np.cos(np.linspace(0, np.pi / 2, f)) ** 2
        out = E.master(mix * fade[:, None], s.target, warm=s.warm); s.info = info; return out
