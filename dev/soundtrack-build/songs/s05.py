from parts import *
def make():
    # Cordon Tango: nuevo tango for bandoneon, violin, piano, bass and archtop
    s = Song('05-cordon', 126, target=-15, tail=4)
    H = {'chamber': .22}; banset(s, 0, H); s.track('vln', 'violin', lu=-1, pan=.22, eq=[('hp', 180), ('peak', 2800, -2, 1), ('high', 7000, 2)], send={'chamber': .28}, jit=.006)
    s.track('pno', 'piano', lu=-4, send=H, jit=.004, **PNO); s.track('bass', 'bass', lu=-4.5, eq=[('hp', 35)], send={'chamber': .08}, jit=.004); s.track('arco', 'bassarco', lu=-8, eq=[('hp', 38)], send=H); s.track('gtr', 'arch', lu=-9, pan=-.35, eq=[('hp', 160)], send=H)
    s.track('vc', 'cello', lu=-7, pan=.1, send={'chamber': .3}); s.drums(-13, send=H)
    A = 'Am | Am/G | D/F# | Fmaj7 | Bm7b5 | E7b9 | Am | E7b9'; D = 'Dm | Dm/C | G/B | Bbmaj7 | Em7b5 | A7b9 | Dm | A7b9'
    L = 'Fmaj7 | E7/G# | Am | Gm6 C7 | Fmaj7 | Bm7b5 E7b9 | Am9 | A7b9 | Dm9 | G13 | Cmaj7 | Fmaj7 | Bm7b5 | E7b9 | Am9 | E7b9'
    i = s.chords(0, 'Am | Am/G | F#m7b5 | E7b9'); a2 = s.chords(i, A); a3 = s.chords(a2, A); d = s.chords(a3, D); b = s.chords(d, 'Bm7b5 | E7b9'); r = s.chords(b, L); r2 = s.chords(r, 'Am | Am/G | D/F# | Fmaj7'); c = s.chords(r2, A, 2); z = s.chords(c, 'Am | Fmaj7 | Bm7b5 E7b9 | Am')
    TH = "A4:.5' B4:.5 C5:.5 E5:.5' D#5:.5 E5:.5 C5:.5' A4:.5 | G4:.5' A4:.5 B4:.5 E5:.5' D5:.5 B4:.5 C5:1' | F#4:.5' A4:.5 D5:.5 F#5:.5' E5:.5 D5:.5 A4:.5' F#4:.5 | F4:.5' A4:.5 C5:.5 E5:1.5' D5:.5. C5:.5. | B4:.5' C5:.5 D5:.5 F5:.5' E5:.5 D5:.5 F5:.5' A5:.5 | G#5:1.5' F5:.5 E5:.5 D5:.5 B4:.5 G#4:.5 | A4:.5' E5:.5 D#5:.5 E5:.5' C5:.5 B4:.5 A4:1' |"
    T1 = TH + "r:1 E4:.5. G#4:.5. B4:.5' D5:.5 F5:.5 E5:.5"; T2 = TH + "r:.5 E5:.5' D#5:.5 E5:.5' F5:.5 E5:.5 G#5:1'"
    CT = "(C5 E5):1.5. (C5 E5):1.5. (B4 E5):1. | (B4 D5):1.5. (B4 D5):1.5. (A4 C5):1. | (A4 D5):1.5. (A4 D5):1.5. (F#4 C5):1. | (A4 C5):1.5. (A4 E5):1.5. (A4 E5):1. | (A4 D5):1.5. (B4 F5):1.5. (B4 F5):1. | (G#4 D5):1.5. (B4 E5):1.5. (D5 G#5):1. | (C5 E5):1.5. (C5 E5):1.5. (A4 C5):1. | (G#4 D5):1.5. (B4 F5):1.5. (B4 E5):1."
    M = dict(att=.012, dec=.9, rel=.05)
    def rhythm(a, z, v=.62, full=True):
        """3-3-2 in the left hand and bass, marcato chords above."""
        prev = None
        for x, dd, cc in s.span(a, z):
            prev = s.voice(cc, 57, 72, prev, 3, True); lo = up(cc.b, 28); fi = up((cc.r + (6 if cc.q == 'm7b5' else 7)) % 12, 33)
            for h, w in ((0, 1.1), (1.5, .95), (3, 1.)):
                if h >= dd: continue
                m = lo if h != 1.5 else fi; s.n('bass', x + h, .8, m, v * w); s.chordn('pno', x + h, .32, [up(m % 12, 33), up(m % 12, 33) + 12], v * w * .95)
                if full: s.chordn('pno', x + h, .28, prev, v * w * .8); s.chordn('gtr', x + h, .2, prev, v * w * .7, .005, dec=.1)
            if full and dd >= 4: s.chordn('pno', x + 2.5, .2, prev, v * .5); s.chordn('gtr', x + 2, .14, prev, v * .5, .005, dec=.07); s.chordn('gtr', x + 3.5, .14, prev, v * .45, .005, dec=.07)
            for h in (0, 1.5, 3): s.d('cajons', x + h, v * .6, .1)
    rhythm(0, i, .6, False); s.mel('vln', 8, "r:1 E5:1' D#5:1' E5:1' | F5:.5' E5:.5 D5:.5 B4:.5' G#4:.5 B4:.5 E5:1'", .55, lint=False)
    rhythm(i, a2, .6); ban(s, i, T1, .62, **M)
    rhythm(a2, a3, .66); s.mel('vln', a2, T2, .66, tp=12, att=.012, skip=.03); ban(s, a2, CT, .6, **M)
    rhythm(a3, d, .7); s.mel('vln', a3, T1, .7, tp=5, att=.012, skip=.03); ban(s, a3, T1, .68, tp=5, **M); s.mel('vc', a3, 'D3:4 | C3:4 | B2:4 | Bb2:4 | G2:4 | A2:4 | D3:4 | A2:4', .5)
    rhythm(d, b, .7); ban(s, d, "F5:.5' E5:.5 D5:.5 C5:.5' B4:.5 A4:.5 F4:.5' D4:.5 | (E4 G#4 D5):3 r:1", .7, **M); s.mel('vln', d, "A5:4 | G#5:3 r:1", .55)
    # the slow street
    S = 'C5:1.5 E5:.5~ A5:2 | G#5:3 r:.5 E5:.5 | C6:1.5 B5:.5~ A5:1 E5:1~ | G5:1.5 Bb5:.5~ A5:1 G5:1~ | A5:2 r:.5 E5:.5 F5:.5~ G5:.5~ | F5:1.5 D5:.5~ E5:1 G#5:1~ | B5:3 A5:1~ | G5:1 Bb5:1 A5:1~ C#5:1~ |'
    S2 = 'F5:3 E5:1~ | D5:1 E5:1~ F5:1~ A5:1 | G5:3 E5:1~ | A5:2 E5:2~ | D5:1.5 F5:.5~ A5:2 | G#5:2 B5:2 | A5:3 r:1 | r:2 E5:1 G#5:1~'
    ban(s, b, S, .55, tp=-12, swell=5, att=.05); s.mel('vln', b + 32, S2, .62, swell=3); ban(s, b + 32, 'A4:4 | B4:2 A4:2 | B4:2 G4:2 | C5:4 | A4:2 F4:2 | D5:2 G#4:2 | C5:3 r:1 | r:4', .45, tp=-12, swell=4, att=.06)
    arp(s, 'pno', b, r, [0, 1, 2, 3, 4, 3, 2, 3], .4, 33); pad(s, ['vc'], b, r, .4, 48, 60)
    for x, dd, cc in s.span(b, r): s.n('bass', x, dd * .95, up(cc.b, 28), .5); s.n('arco', x, dd, up(cc.b, 28), .35)
    # back to the barrier
    rhythm(r, r2, .55, False); [s.d('cajon', r + q, .3 + q * .02) for q in np.arange(0, 16, .5)]; s.mel('vln', r, "r:4 | r:4 | r:2 A5:.5' G#5:.5 A5:1 | C6:.5' B5:.5 A5:.5 G#5:.5' A5:.5 B5:.5 E5:1", .55, lint=False)
    rhythm(r2, c, .72); ban(s, r2, T2 + ' | ' + T1, .72, **M); s.mel('vln', r2, CT.replace('4', '9').replace('5', '6').replace('9', '5').split('|')[0] if False else 'E6:1.5. E6:1.5. E6:1. | D6:1.5. D6:1.5. C6:1. | D6:1.5. D6:1.5. A5:1. | C6:1.5. E6:1.5. E6:1. | D6:1.5. D6:1.5. F6:1. | E6:4 | C6:1.5. C6:1.5. A5:1. | B5:1.5. D6:1.5. E6:1.', .62, lint=False)
    s.mel('vln', r2 + 32, T1, .74, tp=12, att=.012, skip=.03); s.mel('vc', r2 + 32, 'A2:4 | G2:4 | F#2:4 | F2:4 | B2:4 | E2:4 | A2:4 | E2:4', .6)
    rhythm(c, z - 4, .74); ban(s, c, "A4:.5' C5:.5 E5:.5 A5:.5' G#5:.5 A5:.5 E5:1' | F5:.5' E5:.5 C5:.5 A4:.5' G#4:.5 A4:.5 C5:1' | D5:.5' F5:.5 A5:.5 G#5:.5' F5:.5 E5:.5 D5:.5 B4:.5", .74, **M); s.mel('vln', c, "A5:.5' C6:.5 E6:.5 A6:.5' G#6:.5 A6:.5 E6:1' | F6:.5' E6:.5 C6:.5 A5:.5' G#5:.5 A5:.5 C6:1' | D6:1.5' F6:.5 E6:1' G#6:1'", .72, att=.012, skip=.03)
    e = z - 4
    for q, w in ((0, .85), (1, .55)): s.chordn('pno', e + q, .35, [33, 45, 57, 60, 64, 69] if q == 0 else [33, 45], w); s.n('bass', e + q, .5, 33, w); ban(s, e + q, '(A4 C5 E5):.4' if q == 0 else 'A3:.3', w, **M)
    s.mel('vln', e, "A5:.4'", .8)
    s.tempo = [(0, 1), (d + 2, 1), (d + 8, .78), (b, .56), (b + 32, .58), (r - 6, .55), (r - .01, .42), (r, .97), (r2, 1.03), (c, 1.05), (z, 1.05)]
    return s
