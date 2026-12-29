from parts import *
def make():
    # Last Scooter Home: city lights, green wave, somebody else's umbrella. A proper pop song, minus the singer.
    s = Song('21-last-scooter', 108, swing=.52, target=-13.8, tail=4.5, warm=.16)
    s.track('ep', 'fmp', lu=-4, width=1, eq=[('low', 180, -3)], send={'plate': .22}); s.track('gtr', 'clean', lu=-6, pan=-.4, eq=[('hp', 180), ('high', 3500, 3)], send={'studio': .25}); s.track('gt2', 'clean', lu=-7, pan=.42, eq=[('hp', 180), ('high', 3500, 3)], send={'plate': .25}); s.track('bass', 'fbass', lu=-1.5, eq=[('hp', 38), ('low', 100, 1.5), ('peak', 900, 2, 1)], comp=(-22, 3) if False else None)
    s.track('sax', 'alto', lu=0, pan=-.05, eq=[('hp', 140), ('peak', 3000, -1.5, 1), ('high', 6000, 2)], send={'plate': .3}, push=.01, vib=16); s.track('fl', 'flute', lu=-2, pan=.12, eq=[('hp', 250), ('high', 6000, 2)], send={'plate': .28}); strings(s, -6, .3, 'plate'); s.track('brs', 'tptst', lu=-7, pan=.2, send={'plate': .25}); s.track('brl', 'tbnst', lu=-8, pan=-.2, send={'plate': .25}); s.track('gl', 'glock', lu=-13, pan=.3, send={'plate': .3})
    s.drums(-1.5, eq=[('low', 80, 2), ('high', 8000, 2)], send={'studio': .3})
    V = 'C#m9 | F#13 | Bmaj9 | E13 | Amaj7 | G#7alt | C#m9 | B9 E9'; C = 'Amaj7 | B | G#m7 | C#m7 | F#m9 | B13 | Emaj9 | Bm7 E9'; C2 = 'Amaj7 | B | G#m7 | C#m7 | F#m9 | B13 | Emaj9 | Emaj9'; UP = 'Bbmaj7 | C | Am7 | Dm7 | Gm9 | C13 | Fmaj9 | Cm7 F9'
    i = s.chords(0, 'Amaj7 | G#7alt | C#m9 | Bm7 E9'); v2 = s.chords(i, V); c1 = s.chords(v2, V); c2 = s.chords(c1, C); d = s.chords(c2, C2); c3 = s.chords(d, 'Dmaj7 | C#m7 | Bm7 | E9 | Dmaj7 | C#m7 | Bm7 | C13'); c4 = s.chords(c3, UP); cd = s.chords(c4, UP); z = s.chords(cd, 'Bbmaj7 | A7alt | Dm9 | Cm7 F9 | Bbmaj7 | A7alt | Dm9 | Dm9')
    VM = "r:.5 E4:.5 G#4:.5 B4:.5 D#5:1 C#5:.5 B4:.5~ | A#4:1.5 G#4:.5~ F#4:1 r:1 | r:.5 F#4:.5 A#4:.5 C#5:.5 D#5:1 C#5:.5 A#4:.5~ | C#5:1.5 B4:.5~ G#4:1 r:1 | r:.5 C#5:.5 E5:.5 G#5:.5 E5:1 C#5:1 | C5:1.5 D#5:.5~ G#4:1 C5:1 | E5:1.5 D#5:.5~ B4:1 G#4:1 | A4:1 B4:.5 C#5:.5~ D5:1 E5:1"
    VM = VM.replace('A4:1 B4:.5 C#5:.5~ D5:1 E5:1', 'C#5:1 B4:.5 A4:.5~ B4:1 D5:1')
    CM = "r:.5 E5:.5 G#5:.5 E5:.5 C#6:1.5' B5:.5~ | B5:1 F#5:1.5 D#5:.5 F#5:1 | r:.5 D#5:.5 F#5:.5 D#5:.5 B5:1.5' G#5:.5~ | G#5:1 E5:3 | r:.5 E5:.5 G#5:.5 A5:.5 B5:1 A5:.5 G#5:.5~ | G#5:.5 F#5:1 D#5:1 F#5:.5 G#5:1~ | "
    s.mel('sax', i, VM, .56, tp=0, swell=1.5); s.mel('sax', v2, VM, .6, swell=1.5); s.mel('fl', v2, 'r:4 | r:2 F#5:.5 G#5:.5 A#5:1~ | r:4 | r:2 G#5:.5 B5:.5 C#6:1~ | r:4 | r:2 D#6:1 C6:1~ | r:4 | r:4', .5)
    T = [('sax', 0, 1), ('fl', 0, .8)]; multi(s, T, c1, CM + 'F#5:3 r:1 | r:4', .68, swell=1.5); multi(s, T, c2, CM + 'B5:3 r:1 | r:4', .7, swell=1.5)
    s.mel('fl', d, 'F#5:1.5 E5:.5~ C#5:2~ | E5:1.5 D#5:.5~ B4:2~ | D5:1 F#5:1~ A5:2~ | G#5:3 r:1 | F#5:1.5 E5:.5~ C#5:2~ | E5:1.5 G#5:.5~ B5:2~ | A5:1 F#5:1~ D5:1~ F#5:1~ | A5:1 G5:1~ E5:1~ C5:1~', .55, swell=2)
    for a, e in ((c3, 'G5:3 r:1 | r:4'), (c4, 'C6:3 r:1 | r:4')): [s.mel(t, a, CM + e.replace('G5', 'F#5').replace('C6', 'B5'), .74 * w, 1 + tp, swell=1.5, lint=t == 'sax') for t, tp, w in (('sax', 0, 1), ('fl', 0, .8), ('vns', 0, .7))]
    improv(s, 'sax', cd, z - 7, .62, 64, 86, 74, dens=.75, chrom=.3, trip=.06)
    comp(s, 'ep', 0, z - 4, [[(0, 1.4, 1), (1.5, 1.9, .85)], [(0, .9, .95), (1.5, .4, .7), (2.5, 1.4, .9)]], .52, 54, 71, 4); s.chordn('ep', z - 4, 4, [50, 57, 60, 64, 65], .45, .03)
    for x in np.arange(v2, z - 4, 4):   # two clean guitars, sixteenth chops left, single-note line right
        for h, w in ((.25, .5), (.75, .7), (1, .4), (1.75, .6), (2.25, .5), (2.75, .75), (3.25, .45), (3.75, .6)): c = s.ch(x + h); s.chordn('gtr', x + h, .12, s.voice(c, 62, 76, None, 3), .55 * w, .003, dec=.09)
        if x >= c1: L = tones(s.ch(x), 57, 5); [s.n('gt2', x + h, .3, L[j], .45, dec=.25) for h, j in ((0, 2), (.5, 3), (.75, 2), (1.5, 4), (2, 3), (2.75, 2), (3.5, 3))]
    bassline(s, 'bass', 0, i, 'R...............', .6); bassline(s, 'bass', i, c1, ['R..R..8.,.5.R.a.', 'R..R..8.5.,.R.57'], .62); bassline(s, 'bass', c1, d, ['R.R.8.R.R.R.8.5.', 'R.R.8.R.5.R.8.a.'], .66); bassline(s, 'bass', d, c3, ['R.....5.8.....5.'], .58); bassline(s, 'bass', c3, z - 4, ['R.R.8.R.R.R8.85.', 'R.R.8.R.5.R.8.a.'], .68); s.n('bass', z - 4, 4, 38, .65)
    sect(s, c1, d, .46, 57, 74, trs=('vcs', 'vas', 'vas'), swell=2); sect(s, d, c3, .5, 57, 74, swell=3); sect(s, c3, cd, .55, 55, 72, trs=('vcs', 'vas', 'vas'), swell=2); sect(s, cd, z, .4, 55, 74, swell=2)
    for a in (c1, c2, c3, c4):
        for q in (1, 3, 5):
            for h in (2.5, 3.25): v = s.voice(s.ch(a + q * 4 + h), 64, 80, None, 3); s.chordn('brs', a + q * 4 + h, .25, v, .62); s.chordn('brl', a + q * 4 + h, .25, [m - 12 for m in v[:2]], .55)
    for a, e in ((c1, d), (c3, cd)): [s.n('gl', x + 3 + k * .25, 1, up(s.ch(x + 3).pcs[k % 3], 84 if k < 3 else 91), .4) for x in np.arange(a + 12, e, 16) for k in range(4)]
    P = {'hat': -.3, 'hato': -.3, 'hatt': -.3, 'claps': .1, 'tamb': .35, 'cabasa': .35}
    groove(s, 0, i, {'hatt': 'x.x.x.x.', 'claps': '..x...x.'}, .5, P)
    groove(s, i, c1, {'kick': ['X.....x.X.......', 'X.....x...x.....'], 'sn': '....X.......X...', 'hatt': 'x-o-x-o-x-o-x-o-'}, .64, P); groove(s, c1, d, {'kick': 'X...X...X...X...', 'sn': '....X.......X...', 'claps': '....x.......x...', 'hatt': 'x---x---x---x---', 'hato': '..o...o...o...o.', 'cabasa': 'o-o-o-o-o-o-o-o-'}, .66, P)
    groove(s, d, c3, {'kick': 'X.......x.x.....', 'rim': '....x.......x...', 'shd': 'x-o-x-o-x-o-x-o-'}, .55, {'shd': .3}); groove(s, c3, z - 4, {'kick': 'X...X...X...X...', 'sn': ['....X.......X...', '....X.......X..o'], 'claps': '....x.......x...', 'hatt': 'x---x---x---x---', 'hato': '..o...o...o...o.', 'tamb': 'o.x.o.x.o.x.o.x.'}, .68, P)
    for q in (c1, c2, c3, c4, cd): [s.d(k, q - 1 + h, .75, p) for k, h, p in (('sn', 0, 0), ('tomh', .25, -.2), ('tomm', .5, 0), ('floor', .75, .2))]; s.d('crash', q, .5, .25)
    s.d('swell2', c3 - 2, .6); s.d('crash', z - 4, .45, .2); s.d('kick', z - 4, .8); s.d('tree', d, .35, .3)
    return s
