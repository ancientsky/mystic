from parts import *
def make():
    # The Quarantine Reel: nobody may leave the ship, so somebody fetched a fiddle.
    s = Song('27-quarantine-reel', 208, target=-14, tail=3.5, swing=.53)
    R = {'studio': .28}; s.track('fid', 'violin', lu=0, pan=-.1, eq=[('hp', 190), ('peak', 2800, -2.5, 1)], send={'studio': .22, 'chamber': .1}, vib=0, jit=.005); s.track('fl', 'flute', lu=0, pan=.14, eq=[('hp', 250), ('high', 5000, 2)], send={'chamber': .22}, vib=0, jit=.005); s.track('box', 'acc', lu=-5, pan=.28, eq=[('hp', 200), ('peak', 2400, -2, 1)], send=R, jit=.006); s.track('gtr', 'steel', lu=-3, pan=-.32, eq=[('low', 140, -2), ('high', 3500, 2)], send=R); s.track('bass', 'bass', lu=-5, eq=[('hp', 38)]); s.track('vc', 'cello', lu=-6, pan=-.15, send=R); s.drums(-5, send=R)
    A = 'Em | Em | D | D | Em | Em | G D | Em'; B = 'G | D | Em | C D | G | D | C D | Em'; C = 'D | G | A | D | Bm | G | A | D'; D_ = 'D | D | G | A | Bm | G | Em A | D'
    ra = q8("E5 B4 G4 B4 E5 F#5 G5 E5 | F#5 E5 D5 B4 G4 B4 E5 B4 | D5 A4 F#4 A4 D5 E5 F#5 D5 | A5 F#5 E5 D5 F#5:1' A4 B4 | E5 B4 G4 B4 E5 F#5 G5 A5 | B5 A5 G5 F#5 G5 F#5 E5 B4 | D5 B4 G4 B4 A4 F#4 D4 F#4 | G4 E4 F#4 G4 E4:1' B4 D5").replace("'.", "'")
    rb = q8("B5 G5 D5 G5 B5 C6 B5 G5 | A5 F#5 D5 F#5 A5 B5 A5 F#5 | G5 E5 B4 E5 G5 A5 G5 E5 | C5 E5 G5 E5 D5 F#5 A5 F#5 | B5 G5 D5 G5 B5 C6 D6 B5 | A5 F#5 D5 F#5 A5 B5 A5 F#5 | G5 E5 C5 E5 F#5 D5 A4 F#4 | G4 E4 F#4 G4 E4:1' B4 D5")
    rc = q8("A4 D5 F#5 D5 A5 F#5 D5 F#5 | G5 F#5 G5 A5 B5 A5 G5 F#5 | E5 A4 C#5 E5 A5 G5 E5 C#5 | D5 F#5 A5 F#5 D5:1' A4 C#5 | D5 F#5 B5 A5 F#5 D5 B4 D5 | G5 B5 A5 G5 F#5 G5 E5 D5 | C#5 E5 A5 G5 E5 C#5 A4 C#5 | D5 F#5 E5 C#5 D5:1' E5 F#5")
    rd = q8("A5 F#5 D5 F#5 A5 B5 A5 F#5 | D6 A5 F#5 A5 D5 F#5 A5 F#5 | B5 G5 D5 G5 B5 C#6 D6 B5 | A5 E5 C#5 E5 A5 G5 F#5 E5 | F#5 B4 D5 F#5 B5 A5 F#5 D5 | G5 B5 D6 B5 A5 G5 F#5 G5 | E5 G5 B5 G5 E5 C#5 A4 C#5 | D5 F#5 E5 C#5 D5:1' E5 F#5")
    end = lambda t, n: t.rsplit(' ', 3)[0] + f" {n}:1.' r:1"
    i = s.chords(0, 'Em | Em | Em | Em'); t = i; S = []
    for q in (A, A, B, B, A, A, B, B, C, C, D_, D_, C, C, D_, D_): S.append(t); t = s.chords(t, q)
    z = s.chords(t, 'D | A | D | D')
    fin = lambda a: a
    P = [(ra, ('fl',)), (ra, ('fl',)), (rb, ('fl',)), (rb, ('fl', 'fid')), (ra, ('fid', 'fl')), (ra, ('fid', 'fl')), (rb, ('fid', 'fl')), (rb, ('fid', 'fl')), (rc, ('fid',)), (rc, ('fid', 'box')), (rd, ('fid', 'fl')), (rd, ('fid', 'fl', 'box')), (rc, ('fid', 'fl', 'box')), (rc, ('fid', 'fl', 'box')), (rd, ('fid', 'fl', 'box')), (rd, ('fid', 'fl', 'box'))]
    for k, (a, (txt, who)) in enumerate(zip(S, P)):
        if k == 7: txt = txt.rsplit(' ', 3)[0] + " E4:1' r:.5 A4:.5" if False else txt.replace("E4:1' B4:.5 D5:.5", "E4:.5 G4:.5 A4:.5 C#5:.5") if k == 7 else txt
        for w in who: s.mel(w, a, txt, (.56 if k < 4 else .64 if k < 12 else .72) * (1 if w == who[0] else .85), lint=False, rel=.06)
    s.mel('fid', t, "D5:.5 F#5:.5 A5:.5 D6:.5 A5:.5 F#5:.5 D5:.5 F#5:.5 | E5:.5 C#5:.5 A4:.5 C#5:.5 E5:.5 G5:.5 F#5:.5 E5:.5 | D5:1.' (D5 A5):1.' (D5 F#5):2'", .74); s.mel('fl', t, "D5:.5 F#5:.5 A5:.5 D6:.5 A5:.5 F#5:.5 D5:.5 F#5:.5 | E5:.5 C#5:.5 A4:.5 C#5:.5 E5:.5 G5:.5 F#5:.5 E5:.5 | D5:1.' A5:1.' D6:2'", .7)
    pad(s, ['box', 'box', 'box'], S[2], S[9], .42, 55, 70); s.n('vc', 0, 16.2, 40, .5, swell=4); [s.n('vc', x, d, up(c.b, 38), .5) for x, d, c in s.span(S[4], t)]
    e = t + 8; pv = None
    for x in np.arange(S[1], e, 2):   # boom-chuck
        c = s.ch(x); r = up(c.b if x % 4 == 0 else (c.r + 7) % 12, 40); v = .5 if x < S[4] else .6; s.n('gtr', x, .8, r, v * 1.2, dec=.5); pv = s.voice(c, 52, 68, pv, 4, True); s.chordn('gtr', x + 1, .6, pv, v, .007, dec=.22)
        if x >= S[4]: s.chordn('gtr', x + 1.5, .3, pv[::-1][:3], v * .6, .005, dec=.12)
    bassline(s, 'bass', S[2], e, ['R...f...'], .58); [s.chordn('gtr', e + h, .7, [38, 45, 50, 57, 62, 66], .7, .008, dec=.4) for h in (0, 1)]; s.chordn('gtr', e + 2, 3, [38, 45, 50, 57, 62, 66], .72, .012); s.n('bass', e, .8, 38, .7); s.n('bass', e + 2, 2.5, 38, .7)
    BD = {'frame': ['X..x..x.', 'X..x.xx.'], 'frames': ['.oo.oo.o', '.oo.o..o']}
    groove(s, 0, S[2], {'frame': 'x..o..o.'}, .5); groove(s, S[2], S[4], BD, .5); groove(s, S[4], e, BD, .62); groove(s, S[4], e, {'tambs': '..o...o.'}, .45, {'tambs': .35}); groove(s, S[8], e, {'bd': 'X.......', 'claps': '..x...x.'}, .5, {'claps': .15}); groove(s, S[12], e, {'cajons': '..x...xo', 'tamb': '.-x-.-x-'}, .5, {'tamb': .35})
    [s.d('claps', x + h, .5, p) for x in np.arange(S[12], e, 4) for h, p in ((1.02, -.3), (3.02, .4))]; [s.d(k, e + h, .8) for h in (0, 1, 2) for k in ('frame', 'bd')]
    s.tempo = [(0, .97), (S[4], 1), (S[8], 1.03), (S[12], 1.06), (z, 1.06)]
    return s
