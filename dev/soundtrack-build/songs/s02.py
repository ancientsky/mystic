from parts import *
def make():
    # Empty Platform: solo nylon guitar, melody and thumb, then a tremolo that never quite arrives
    s = Song('02-platform', 76, rub=.05, target=-18.5, warm=.05, tail=5)
    o = dict(send={'chamber': .3}, jit=.009)
    s.track('mel', 'nylon', lu=0, pan=.04, eq=[('low', 150, -2)], **o); s.track('acc', 'nylon', lu=-7, pan=-.04, eq=[('low', 130, -2)], **o); s.track('bs', 'nylon', lu=-5, **o)
    A = 'Em | Em/D | Cmaj7 | B7 | Am | D7 | Gmaj7 | B7 | Em | Em/D | Cmaj7 | F#m7b5 | Am6 | Em/B | B7 | Em'
    B = 'Am | Am/G | F#m7b5 | B7 | Em | Cmaj7 | F#m7b5 | B7 | E | E/G# | A | A/B | C#m7 | A | F#m7 B7 | E'
    i = s.chords(0, 'Em | Em'); t = s.chords(i, A); u = s.chords(t, B); w = s.chords(u, A); z = s.chords(w, 'Em | Cmaj7 | Em | Em')
    def accomp(a, z, pat, v=.4):
        prev = None
        for b, d, c in s.span(a, z):
            prev = s.voice(c, 50, 62, prev, 3, True); r = up(c.b, 40); s.n('bs', b, d, r, v * 1.35)
            if d >= 4: s.n('bs', b + 2, 2, up((c.r + 7 - (1 if 6 in c.t and 7 not in c.t else 0)) % 12, 43), v * 1.05)
            for i, p in enumerate((pat * 4)[:int(d / .5)]):
                if p is not None: s.n('acc', b + i * .5, d - i * .5, prev[p], v * (.9 + .1 * (i % 4 == 2)))
    accomp(0, i, [None, 0, 1, 2, 1, 2, 1, 0], .34); accomp(i, t, [None, 0, 1, 2, None, 0, 2, 1]); accomp(u, w, [None, 0, 2, 1, None, 1, 2, 0], .36); accomp(w, z - 4, [None, 0, 1, 2, None, None, None, None], .3)
    M1 = 'B4:3 G4:1 | A4:2 B4:2 | E5:3 D5:1 | D#5:3 r:1 | C5:2 E5:1 C5:1 | B4:1.5 A4:.5 F#4:2 | G4:1 B4:1 D5:2 | F#5:2 D#5:2 |'
    M2 = 'G5:3 E5:1 | F#5:2 E5:1 D5:1 | E5:3 B4:1 | C5:2 A4:2 | C5:1 B4:1 F#4:2 | G4:2 E4:2 | F#4:2 D#4:2 | E4:4'
    s.mel('mel', i, M1 + M2, .62)
    # tremolo: thumb, then three repeated notes, four to the beat
    T = 'E5:2 C5:2 | E5:3 D5:1 | C5:2 E5:2 | D#5:4 | G5:2 E5:2 | E5:2 D5:1 B4:1 | C5:2 A4:2 | B4:2 D#5:2 | G#5:3 F#5:1 | E5:2 B4:2 | C#5:2 E5:2 | F#5:4 | G#5:2 E5:2 | C#5:2 E5:2 | A5:2 F#5:1 D#5:1 | E5:4'
    x = t; prev = None; k = 0
    for tok in T.split():
        if tok == '|': continue
        n, d = tok.split(':'); m = midi(n)
        for q in range(int(d)):
            c = s.ch(x); 
            prev = s.voice(c, 47, 60, prev, 3, True); th = [up(c.b, 40), prev[0], prev[2], prev[1]][int(x - t) % 4]; ph = np.sin(np.pi * ((x - t) % 16) / 16)
            s.n('bs' if (x - t) % 4 == 0 else 'acc', x, 1.6, th, .44 + .1 * ph)
            for j in range(3): s.n('mel', x + .25 * (j + 1), .27 if j < 2 else .5, m, (.34 + .16 * ph) * (1.08 if j == 0 else .96), rel=.09)
            x += 1
    s.mel('mel', u, 'B4:3 G4:1 | A4:2 B4:1 D5:1 | E5:2 G5:1 E5:1 | D#5:3 F#5:1 | (C5 E5):2 A5:1 E5:1 | D5:1.5 C5:.5 A4:2 | B4:1 D5:1 F#5:2 | A5:1 F#5:1 D#5:2 |' + M2, .58)
    s.mel('mel', w, 'r:2 B4:2 | E5:3 D5:1 | B4:4', .44)
    s.chordn('mel', z - 4, 4, [midi(q) for q in ('E3', 'B3', 'E4', 'G4', 'B4', 'E5')], .4, .06); s.n('bs', z - 4, 4, 40, .5)
    s.tempo = [(0, .94), (i, 1), (t, 1.08), (u - 4, 1.0), (u, .98), (w, .92), (z - 6, .85), (z, .6)]
    return s
