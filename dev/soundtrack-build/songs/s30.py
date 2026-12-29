from parts import *
def make():
    # The Two O'Clock Briefing: walk to the podium in time. Do not trip. Spy-film funk with a slide deck.
    s = Song('30-two-oclock', 106, target=-13.8, tail=3.5, swing=.5, warm=.16)
    R = {'studio': .25}; s.track('bass', 'fbass', lu=-1, eq=[('hp', 38), ('low', 100, 1.5), ('peak', 900, 3, 1)]); s.track('bari', 'barisax', lu=-3, pan=-.2, send=R); s.track('org', 'organ', lu=-8, pan=.25, eq=[('hp', 200), ('high', 3500, -3)], send={'plate': .2}); s.track('gtr', 'clean', lu=-6, pan=.42, eq=[('hp', 200), ('high', 3000, 4)], send=R); s.track('tw', 'clean', lu=-3, pan=-.3, eq=[('hp', 120), ('high', 2500, 3)], send={'plate': .35}); s.track('ep', 'rhodes', lu=-7, pan=-.1, send=R)
    s.track('tpt', 'tpt', lu=0, pan=.05, eq=[('hp', 180)], send={'plate': .25}, vib=10); s.track('ts', 'tptst', lu=-4, pan=.15, send={'plate': .22}); s.track('bs', 'tbnst', lu=-5, pan=-.15, send={'plate': .22}); s.track('tbn', 'tbn', lu=-6, pan=-.1, send={'plate': .22}); s.track('fl', 'flute', lu=-2, pan=-.12, send={'plate': .3}); s.track('vns', 'vns', lu=-7, pan=.2, send={'plate': .3}); s.track('vib', 'vibes', lu=-8, pan=.3, send={'plate': .3}); s.drums(-1, eq=[('low', 80, 2), ('high', 8000, 2)], send=R)
    A = 'Em7 | Em7 | A13 | A13 | Em7 | Em7 | C13 | B7#9'; B = 'Em | EmM7/D# | Em7/D | Em6/C# | Cmaj7 | Am7 | F#m7b5 | B7#9'; V = 'Em7 | Em7 | Em7 | Em7'
    i = s.chords(0, V); a2 = s.chords(i, A); b = s.chords(a2, A); a3 = s.chords(b, B); so = s.chords(a3, A); br = s.chords(so, A); b2 = s.chords(br, V); a4 = s.chords(b2, B); z = s.chords(a4, 'Em7 | Em7 | A13 | A13 | Em7 | Em7 | C13 | B7#9 | Em69')
    RF = "E2:.5' r:.25 E2:.25 G2:.25 A2:.25 r:.5 E2:.25 r:.25 D3:.5 B2:.25 A2:.25 G2:.5 | E2:.5' r:.25 E2:.25 G2:.25 A2:.25 r:.5 B2:.5 A2:.25 G2:.25 E2:.5 r:.5 | "
    RA = RF.replace('E2', 'x').replace('G2', 'y').replace('A2', 'D3').replace('D3:.5 B2:.25 D3:.25 y:.5', 'G3:.5 E3:.25 D3:.25 C3:.5').replace('B2:.5', 'E3:.5').replace('x', 'A2').replace('y', 'C3')
    RT = RF + RA + RF + "C3:.5' r:.25 C3:.25 E3:.25 G3:.25 r:.5 C3:.25 r:.25 Bb3:.5 G3:.25 E3:.25 C3:.5 | B2:.5' r:.25 B2:.25 D3:.25 D#3:.25 r:.5 F#3:.5 A3:.25 F#3:.25 D#3:.5 B2:.5"
    for a, bari in ((i, 0), (a2, 1), (a3, 1), (so, 0), (a4, 1)): s.mel('bass', a, RT, .66, lint=False); bari and s.mel('bari', a, RT, .6, tp=12 if False else 0 if False else 12, lint=False)
    s.mel('bass', 0, RF * 2, .62, lint=False); s.mel('bass', br, RF * 2, .62, lint=False); [bassline(s, 'bass', a, a + 32, ['R...R.R.5.8.R.a.'], .64) for a in (b, b2)]
    H = "r:.5 B4:.5 E5:.5 G5:.5 F#5:.75' E5:.25~ B4:1 | r:.5 D5:.5 E5:1.5^ D5:.25 B4:.25 A4:1 | r:.5 C#5:.5 E5:.5 G5:.5 F#5:.75' E5:.25~ C#5:1 | A5:1.5^ G5:.25 F#5:.25 E5:1 r:1 | r:.5 B4:.5 E5:.5 G5:.5 F#5:.75' E5:.25~ B4:1 | r:.5 D5:.5 E5:1.5^ G5:.5 A5:1 | Bb5:1.5' A5:.5~ G5:1 E5:1 | D5:1 F#5:1 A5:.5 F#5:.5 D#5:.5 B4:.5"
    s.mel('tpt', a2, H, .62, lint=True); s.mel('tpt', a4, H, .74); s.mel('fl', a4, H, .66, tp=12, lint=False); s.mel('tw', i, 'E4:1 r:.5 G4:.5 F#4:.5 E4:1.5 | r:4 | A4:1 r:.5 C#5:.5 B4:.5 A4:1.5 | r:4 | E4:1 r:.5 G4:.5 F#4:.5 E4:1.5 | r:4 | E5:1 D5:.5 C5:.5 Bb4:1 G4:1 | A4:1 F#4:1 D#4:1 B3:1', .6, lint=False)
    L = 'E5:3 F#5:.5 G5:.5 | F#5:3 D#5:1~ | E5:3 G5:.5 A5:.5 | G5:3 E5:1~ | E5:2 G5:2~ | A5:2 C6:2~ | A5:1.5 G5:.5 E5:1 C5:1 | D#5:2 F#5:2'
    multi(s, [('fl', 0, 1), ('vns', 0, .8)], b, L, .56, swell=2); multi(s, [('tpt', 0, 1), ('vns', 0, .8), ('fl', 12, .8)], b2, L, .72, swell=2); s.mel('tbn', b2, 'B3:4 | B3:4 | B3:4 | A#3:4 | G3:4 | C4:4 | A3:4 | A3:2 D#4:2'.replace('A#3', 'C#4'), .6, swell=2); [s.n('vib', a + k * 4 + h, 1.5, m, .48) for a in (b, b2) for k in range(8) for h, m in zip((1, 1.5, 2.5), sorted(up(p, 71) for p in s.ch(a + k * 4).pcs[-3:]))]
    improv(s, 'fl', a3, so - 2, .62, 71, 93, 79, dens=.85, chrom=.25, trip=.05, phrase=(2, 4)); improv(s, 'tpt', so, br - 2, .66, 66, 86, 74, dens=.75, chrom=.3, trip=.05, phrase=(2, 4))
    def stab(a, e, hits, v):
        for k, x in enumerate(np.arange(a, e, 4)):
            for h, l in hits[k % len(hits)]: c = s.ch(x + h); w = s.voice(c, 62, 79, None, 4); s.chordn('ts', x + h, l, w[1:], v, dec=.3); s.chordn('bs', x + h, l, [m - 12 for m in w[:3]], v * .95, dec=.3)
    stab(a2, b, [[], [(2.5, .25), (3.25, .4)]], .6); stab(a3, br, [[(0, .25)], [(1.75, .25), (2.5, .25), (3.25, .4)]], .6); stab(a4, z - 4, [[(0, .25), (3.5, .25)], [(1.75, .25), (2.5, .25), (3.25, .4)]], .72); stab(b2 - 4, b2, [[(0, .25), (.75, .25), (1.5, .25), (2.25, .25), (3, .25), (3.5, .25)]], .75)
    for x in np.arange(a2, z - 4, 4):
        if br <= x < b2: continue
        for h, w in ((.25, .5), (.5, .3), (.75, .7), (1.25, .5), (1.75, .7), (2.25, .5), (2.75, .7), (3.25, .5), (3.5, .3), (3.75, .7)): s.chordn('gtr', x + h, .1, s.voice(s.ch(x + h), 62, 76, None, 3), .55 * w, .003, dec=.06 if w < .6 else .1)
    pad(s, ['org'] * 4, b, a3, .42, 55, 72); pad(s, ['org'] * 4, a3, br, .4, 55, 72); pad(s, ['org'] * 4, b2, z - 4, .5, 55, 72); comp(s, 'ep', i, b, [[(0, .5, .9), (1.75, .4, .7)], [(.75, .4, .8), (2.5, .6, .9)]], .45, 55, 70, 4)
    P = {'hat': -.3, 'hatt': -.3, 'hato': -.3, 'conga': .3, 'tumba': .4, 'cowbell': .25, 'tamb': .35, 'cabasa': .35}
    K = {'kick': ['X..x..x...x.....', 'X..x..x...x..x..'], 'sn': ['....X..o.o..X...', '....X..o.o..X..o'], 'hatt': 'x-x-x-x-x-x-x-..', 'hato': '..............o.'}; CG = {'conga': '..xo..x...xo..x.', 'tumba': 'o......xo.....x.'}
    groove(s, 0, i, {'hatt': 'x-o-x-o-x-o-x-o-', 'rim': '....x.......x...'}, .5, P); groove(s, 8, i, {'kick': 'X..x..x...x.....'}, .6); groove(s, i, br, K, .64, P); groove(s, a2, br, CG, .5, P); groove(s, a3, br, {'cowbell': 'x...o...x...o...'}, .4, P)
    groove(s, br, b2 - 4, {'kick': 'X...x...X...x...', 'claps': '....x.......x...', **CG}, .55, P); groove(s, b2, z - 4, {**K, **CG, 'tamb': 'o-x-o-x-o-x-o-x-'}, .7, P)
    for q in (i, a2, b, a3, so, b2, a4): [s.d(k, q - 1 + h, .8, p) for k, h, p in (('sn', 0, 0), ('sn', .25, 0), ('tomh', .5, -.2), ('floor', .75, .2))]; s.d('crash', q, .5, .25)
    v = [52, 59, 62, 66, 71, 76]; e = z - 4; s.chordn('ts', e, .5, v[2:], .85); s.chordn('bs', e, .5, v[:3], .85); s.n('bass', e, .4, 28, .8); s.n('bari', e, .4, 40, .8); [s.d(k, e, .9) for k in ('kick', 'sn', 'crash')]; s.chordn('ep', e, 3, v, .4, .02)
    return s
