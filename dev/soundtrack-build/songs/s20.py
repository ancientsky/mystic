from parts import *
def make():
    # Southern Summer: cha-cha-cha. Empty the water, scrub the ring, turn it over. Every week, on the clave.
    s = Song('20-southern-summer', 122, target=-14, tail=3.5)
    R = {'studio': .28}; s.track('pno', 'upright', lu=-3.5, pan=-.2, width=.7, eq=[('low', 160, -3), ('high', 3500, 2)], send=R); s.track('bass', 'bass', lu=-3, eq=[('hp', 38), ('peak', 90, 2, 1), ('peak', 300, -2, 1)]); s.track('tpt', 'tpt', lu=0, pan=.08, eq=[('hp', 180)], send={'plate': .22}, push=.008, vib=12); s.track('tp2', 'tpt', lu=-5, pan=.22, send={'plate': .22}); s.track('tbn', 'tbn', lu=-4, pan=-.1, send={'plate': .2}); s.track('tbs', 'tbnst', lu=-5, pan=-.12, send={'plate': .2})
    s.track('fl', 'flute', lu=-1, pan=.12, eq=[('hp', 250), ('high', 6000, 2)], send={'plate': .22}, push=.008); s.track('vns', 'vns', lu=-6, pan=.25, send={'plate': .25}); s.track('sv', 'vnspic', lu=-7, pan=.28, send={'plate': .22}); s.drums(-3, send=R)
    A = 'Gm | Cm7 | D7b9 | Gm | Gm | Cm7 | D7b9 | Gm'; B = 'Ebmaj7 | Bb | Cm7 | D7 | Ebmaj7 | Bb | Am7b5 | D7b9'
    i = s.chords(0, 'Gm | Cm7 | D7b9 | Gm'); a2 = s.chords(i, A); b = s.chords(a2, A); mo = s.chords(b, B); fl = s.chords(mo, 'Gm | Cm7 | D7b9 | Gm', 2); br = s.chords(fl, 'Gm | Cm7 | D7b9 | Gm', 2); a3 = s.chords(br, 'Gm | Gm | D7b9 | D7b9'); b2 = s.chords(a3, A); mt = s.chords(b2, B); z = s.chords(mt, 'Gm | Cm7 | D7b9 | Gm | Gm | Cm7 | D7b9 | Gm | Gm')
    M = "r:.5 D5:.5 G5:.5 A5:.5 Bb5:1' A5:.5 G5:.5 | Eb5:1.5' G5:.5 C5:1 r:1 | r:.5 F#5:.5 A5:.5 C6:.5 Bb5:.5 A5:.5 F#5:.5 A5:.5 | G5:1.5 D5:.5 r:2 | r:.5 D5:.5 G5:.5 A5:.5 Bb5:1' D6:1 | C6:1.5' Bb5:.5 G5:1 Eb5:1 | D5:.5 F#5:.5 A5:.5 C6:.5 A5:.5 F#5:.5 Eb5:.5 F#5:.5 | G5:1. r:.5 D5:.5 G5:1.' r:1"
    N = "G5:2 F5:.5 Eb5:.5 D5:1 | F5:1.5 D5:.5 Bb4:2 | Eb5:1 G5:1 Bb5:1.5 A5:.5 | F#5:3 r:1 | G5:2 F5:.5 G5:.5 Bb5:1 | D6:1.5 Bb5:.5 F5:2 | Eb5:1 G5:1 C6:1 Bb5:1 | A5:1.5 F#5:.5 D5:2"
    s.mel('tpt', i, M, .6, lint=False); s.mel('tpt', a2, M, .66); s.mel('tp2', a2, M, .5, tp=-12 + 0, lint=False); multi(s, [('tpt', 0, 1), ('vns', 0, .9)], b, N, .66, swell=1.5); s.mel('tbn', b, 'Bb3:4 | D4:4 | C4:2 Eb4:2 | D4:2 F#4:2 | Bb3:4 | D4:4 | C4:2 Eb4:2 | F#4:2 C4:2', .5, swell=2)
    improv(s, 'fl', mo, fl - 2, .62, 69, 93, 74, dens=.9, chrom=.3, trip=.05); CO = "r:.5 G4:.5 G4:.5 Bb4:1' A4:.5 G4:.5 r:.5 | r:.5 C5:.5 C5:.5 Eb5:1' D5:.5 C5:.5 r:.5 | r:.5 A4:.5 A4:.5 C5:1' Bb4:.5 A4:.5 F#4:.5 | G4:1.' r:3 |"
    s.mel('tbn', fl, CO * 2, .66, tp=-0, lint=False); s.mel('tbn', fl, CO * 2, .5, tp=-12, lint=False); improv(s, 'tpt', fl + 14, br, .64, 67, 86, 74, dens=.8, chrom=.3, trip=.1)
    [s.chordn('tbs', br + h, .3, [55, 58, 62, 67], .6) for h in (0, 1.5, 3, 4, 5.5, 7)]; [s.chordn('tbs', br + 8 + h, .3, [54, 60, 63, 69], .7) for h in (0, 1.5, 3, 4, 5.5, 6, 6.5, 7, 7.5)]
    s.mel('tpt', a3, M, .74); s.mel('tp2', a3, M, .55, tp=-12, lint=False); s.mel('fl', a3, M, .6, tp=12, lint=False); multi(s, [('tpt', 0, 1), ('vns', 12, .8), ('fl', 12, .8)], b2, N, .74, swell=1.5); s.mel('tbn', b2, 'Bb3:4 | D4:4 | C4:2 Eb4:2 | D4:2 F#4:2 | Bb3:4 | D4:4 | C4:2 Eb4:2 | F#4:2 C4:2', .58, swell=2)
    s.mel('tbn', mt, CO * 2, .68, lint=False); improv(s, 'tpt', mt + 2, mt + 28, .66, 70, 88, 79, dens=.8, chrom=.25, trip=.1); [s.chordn('tbs', z - 4 + h, .3, v, .8) for h, v in ((0, [55, 58, 62, 67]), (.5, [55, 58, 62, 67]), (1, [55, 62, 67, 70]))]; s.n('tpt', z - 3, .3, 79, .8); s.n('tpt', z - 3.5, .3, 79, .7)
    # montuno: octaves outside, chord inside, two bars, answered on the offbeats
    MT = ['XxoXoxoX', 'oXoXoXoX'.replace('o', '.', 1)]
    x = 0; k = 0; pv = None
    while x < z - 4:
        for j, on in enumerate((1, 1, 0, 1, 1, 0, 1, 1) if k % 2 == 0 else (0, 1, 1, 0, 1, 0, 1, 1)):
            if not on: continue
            t = x + j * .5; c = s.ch(t + .5 if j == 7 else t) or s.ch(t); pv = s.voice(c, 60, 74, pv, 3, True); hi = pv[-1]; w = .56 if j % 3 else .66
            if j % 2 == 0 and j: s.chordn('pno', t, .3, pv[:-1], w * .8)
            else: s.chordn('pno', t, .42, [hi - 12, hi, hi + 12] if hi < 72 else [hi - 12, hi], w)
        x += 4; k += 1
    for x in np.arange(0, z - 4, 4):   # tumbao bass: anticipates the next bar
        if br <= x < a3: continue
        c = s.ch(x); r = up(c.r, 28); f = up((c.r + c.t[2]) % 12, 31); nx = s.ch(x + 4) or c
        if x == 0: s.n('bass', 0, 1.2, r, .6)
        s.n('bass', x + 1.5, 1.2, f, .62); s.n('bass', x + 3, 1.4, up(nx.r, 28), .7)
    s.n('bass', z - 4, .4, 31, .7); s.n('bass', z - 3, .4, 31, .8)
    P = {'conga': -.2, 'conga': -.2, 'tumba': -.3, 'guiro': .35, 'guirot': .35, 'cowbell': .2, 'cabasa': .3, 'hato': .2}
    G = {'guiro': 'x...x...', 'guirot': '..xo..xo', 'conga': ['-..o-..x', '-..o-.xx'], 'bongoh': '..x.....', 'tumba': ['......xx', '...x..xx'], 'cowbell': 'x.x.x.x.'}
    groove(s, 0, br, G, .56, P); groove(s, a3, z - 4, G, .6, P); groove(s, i, br, {'clave': ['x..x..x.', '..x.x...']}, .5, {'clave': -.4}); groove(s, br, z - 4, {'clave': ['x..x..x.', '..x.x...']}, .55, {'clave': -.4}); groove(s, a2, br, {'kick': '...x...x', 'cabasa': '-o-o-o-o'}, .5, P); groove(s, a3, z - 4, {'kick': '...x...x', 'cabasa': '-o-o-o-o'}, .55, P)
    groove(s, mo, br, {'agoh': 'o...o...', 'agol': '..o...oo'}, .4, {'agoh': .4, 'agol': .4})
    for q in (i, a2, b, mo, fl, a3, b2, mt): [s.d(k, q - 1 + h, .6 + .1 * h, .15) for k, h in (('tomh', 0), ('tomh', .25), ('tomm', .5), ('floor', .75))]; s.d('crash', q, .4, .25)
    [s.d(k, z - 4 + h, .8) for h in (0, .5, 1) for k in ('kick', 'dig')]; s.d('crash', z - 3, .5, .2)
    return s
