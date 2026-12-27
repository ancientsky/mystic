from parts import *
def make():
    # The Curve: one note a bar, then two, then four. You can hear why people did not worry at first.
    s = Song('13-curve', 112, target=-15, warm=.08, tail=7)
    H = {'hall': .22}; s.track('p1', 'piano', lu=-1, send=H, **PNO); s.track('p2', 'piano', lu=-5, pan=.25, send=H, **PNO); s.track('p3', 'piano', lu=-5, send=H, **PNO); s.track('vns', 'vns', lu=-2, pan=.2, send={'hall': .3}); s.track('vas', 'vas', lu=-6, pan=-.1, send={'hall': .3}); s.track('vcs', 'vcs', lu=-5, pan=-.25, send={'hall': .25})
    s.track('sv', 'vnspic', lu=-5, pan=.35, send={'hall': .25}); s.track('sa', 'vaspic', lu=-7, pan=-.3, send={'hall': .25}); s.track('sc', 'vcspic', lu=-5, pan=-.1, send={'hall': .22}); s.track('cb', 'bassarco', lu=-6, eq=[('hp', 32)], send={'hall': .15}); s.track('vln', 'violin', lu=-3, pan=.05, eq=[('hp', 180), ('peak', 2800, -2, 1)], send={'hall': .3}); s.drums(-10, send={'hall': .35})
    H4 = 'F#m7 | Dmaj7 | A | E/G# | F#m7 | Dmaj7 | Bm7 | C#m7'; at = [0]
    for _ in range(6): at.append(s.chords(at[-1], H4))
    at.append(s.chords(at[-1], 'F#m7 | Dmaj7 | A | E/G# | F#m7 | Dmaj7 | Bm7 | C#7sus4 C#7')); at.append(s.chords(at[-1], H4)); at.append(s.chords(at[-1], H4)); z = s.chords(at[-1], 'F#m7 | Dmaj7 | A | F#5 | F#5')
    P16 = [0, 2, 1, 3, 2, 4, 1, 3, 0, 2, 4, 3, 1, 2, 3, 4]
    def fig(tr, a, e, n, v, lo=57):
        for x, d, c in s.span(a, e):
            L = tones(c, lo, 6); q = int(n * d / 4)
            for k in range(q): s.n(tr, x + k * 4 / n, 4 / n if n >= 8 else d - k * 4 / n, L[P16[(k * 16 // n) % 16] if n > 2 else [3, 1][k % 2]], v * (1.15 if k % max(1, n // 4) == 0 else .92))
    ph = [1, 2, 4, 8, 16, 16, 16, 4, 1]; V = [.42, .42, .44, .48, .5, .58, .66, .46, .36]
    for j, (n, v) in enumerate(zip(ph, V)): fig('p1', at[j], at[j + 1], n, v)
    for a, e, v in ((at[2], at[3], .4), (at[3], at[4], .46), (at[4], at[5], .52), (at[5], at[6], .6), (at[6], at[7], .7), (at[7], at[8], .42)):
        for x, d, c in s.span(a, e): r = up(c.b, 30); s.chordn('p3', x, d, [r, r + 12] if a != at[2] else [r + 12], v)
    fig('p2', at[4], at[7], 8, .5, 69); fig('sv', at[5], at[7], 8, .56, 66); fig('sv', at[6], at[7], 16, .6, 66)
    for a, e, v in ((at[4], at[5], .5), (at[5], at[6], .6), (at[6], at[7], .72)):
        for x, d, c in s.span(a, e):
            r = up(c.b, 36); [s.n('sc', x + k * .5, .4, r + (12 if k % 4 == 3 else 0), v * (1.15 if k % 3 == 0 else .85)) for k in range(int(d * 2))]
            if a >= at[5]: f = up((c.r + 7) % 12, 55); [s.n('sa', x + k * .5 + .25, .3, f, v * .8) for k in range(int(d * 2))]
            s.n('cb', x, d + .1, up(c.b, 28), v * .85)
    pad(s, ['vcs', 'vas', 'vas'], at[3], at[4], .36, 50, 67, swell=2); pad(s, ['vcs', 'vas', 'vas'], at[4], at[7], .52, 50, 69, swell=2); pad(s, ['vcs', 'vas', 'vas'], at[7], z - 8, .34, 50, 67)
    M = 'C#5:4 | D5:2 F#5:2 | E5:3 C#5:1 | B4:4 | A4:2 C#5:2 | F#5:3 E5:1 | D5:2 F#5:2 | G#5:4'
    M2 = 'C#6:4 | A5:2 F#5:2 | E5:2 A5:2 | B5:3 G#5:1 | A5:2 C#6:2 | F#6:3 E6:1 | D6:2 B5:2 | {1.1} F#6:2 E#6:2'
    s.mel('vns', at[4], M, .52, swell=2); s.mel('vns', at[5], M, .6, tp=12, swell=2); s.mel('vns', at[6], M2, .76, swell=2); s.mel('vcs', at[6], M2, .6, tp=-24, swell=2)
    s.mel('vln', at[7], 'C#5:4 | D5:2 F#5:2 | E5:3 C#5:1 | B4:4 | A4:2 C#5:2 | F#5:3 E5:1 | D5:2 B4:2 | G#4:4', .5, swell=4)
    for x in np.arange(at[4], at[7], 1):
        w = .35 + .4 * (x - at[4]) / (at[7] - at[4]); s.d('floor', x, w * (1.15 if x % 4 == 0 else .7))
        if x >= at[5] and x % 2 == 1: s.d('floor', x + .5, w * .7); 
        if x >= at[6]: s.d('kick', x, w); s.d('shd', x + .5, .5, .3); s.d('shu', x + .75, .4, .3); s.d('shd', x, .4, .3); s.d('shu', x + .25, .35, .3)
    s.d('crash', at[6], .55, .2); s.d('crash', at[7], .7, -.1); s.d('floor', at[7], .9); s.chordn('p3', at[7], 8, [30, 42], .7)
    s.mel('p1', at[-1], 'r:4 | r:4 | r:4 | (F#2 C#3 G#4 C#5):8', .36, lint=False)
    s.tempo = [(0, .96), (at[3], 1), (at[6], 1.05), (at[7] - 2, 1.03), (at[7] + 2, .95), (at[8], .9), (z - 8, .75), (z, .6)]
    return s
