from parts import *
def make():
    # County Line: two hours between houses, and the case form is still on the passenger seat.
    s = Song('26-county-line', 96, target=-15.8, tail=6, swing=.53, rub=.008)
    R = {'chamber': .22}; s.track('gtr', 'steel', lu=-1.5, pan=-.2, eq=[('low', 140, -2)], send=R, jit=.008); s.track('gt2', 'steel', lu=-6, pan=.38, eq=[('hp', 150)], send=R, jit=.01); s.track('harm', 'harmo', lu=0, pan=.08, eq=[('hp', 250), ('peak', 2600, -3, 1), ('high', 5000, -3)], send={'plate': .25, 'chamber': .1}, vib=10); s.track('fid', 'violin', lu=0, pan=-.06, eq=[('hp', 190), ('peak', 2800, -2.5, 1)], send={'chamber': .28}, vib=12); s.track('ban', 'banjo', lu=-7, pan=.3, eq=[('hp', 180), ('high', 4000, -2)], send=R); s.track('bass', 'bass', lu=-4, eq=[('hp', 35), ('peak', 300, -2, 1)], send={'studio': .1}); s.track('vc', 'cello', lu=-5, pan=-.25, send=R); s.drums(-10, send=R)
    A = 'G | G | C | G | G | Em | C | D | G | G/B | C | Am | G/D | D | G | G'; B = 'C | G/B | Am | G | C | G/B | Dsus4 | D | Em | C | G | D/F# | C | D | G | G'
    i = s.chords(0, 'G | Cadd9 | G | D'); a2 = s.chords(i, A); b = s.chords(a2, A); a3 = s.chords(b, B); b2 = s.chords(a3, A); cd = s.chords(b2, B); z = s.chords(cd, 'C | G/B | C | D | G | G | G')
    M = "D5:1.5 B4:.5~ G4:2 | r:.5 A4:.5 B4:.5 D5:.5 E5:1 D5:1~ | E5:1.5 G5:.5~ E5:1~ C5:1 | D5:3 r:1 | D5:1.5 B4:.5~ G4:2 | r:.5 G4:.5 A4:.5 B4:.5 D5:1 B4:1~ | C5:1 E5:1~ G5:1.5 E5:.5~ | D5:3 r:1 | D5:1 G5:1.5~ F#5:.5 D5:1 | B4:1 D5:1.5~ E5:.5 D5:1 | E5:1.5 D5:.5~ C5:1 G4:1 | A4:1 C5:1~ E5:2~ | D5:1 B4:1~ G4:1 B4:1~ | A4:1.5 B4:.5 A4:1 F#4:1 | G4:3 r:1 | r:4"
    N = "E5:1 G5:2~ E5:1 | D5:1 G5:2~ B4:1 | C5:1 E5:1.5~ D5:.5 C5:1 | B4:3 r:1 | E5:1 G5:1.5~ A5:.5 G5:1 | B5:1.5 A5:.5~ G5:1 D5:1 | A5:3 G5:1~ | F#5:3 r:1 | G5:1.5 F#5:.5~ E5:1 B4:1 | C5:1 E5:1~ G5:2~ | B5:1.5 A5:.5~ G5:1 D5:1 | A5:1.5 G5:.5~ F#5:1 D5:1 | E5:1 G5:1~ C5:1 E5:1~ | D5:1 F#5:1~ A5:1 F#5:1~ | G5:3 r:1 | r:4"
    s.mel('harm', i, M, .55, swell=1.5); s.mel('fid', a2, M, .58, swell=2, lint=False); s.mel('harm', a2 + 32, 'B4:4 | G4:4 | C5:4 | E4:4 | G4:4 | F#4:4 | G4:3 r:1 | r:4', .4, swell=2); s.mel('fid', b, N, .62, swell=2); s.mel('vc', b, 'G3:4 | B3:4 | A3:4 | D4:4 | G3:4 | B3:4 | D4:4 | A3:4 | B3:4 | E4:4 | D4:4 | A3:4 | G3:4 | A3:4 | B3:4 | G3:4', .45, swell=2)
    s.mel('harm', a3, M, .62, swell=1.5, lint=False); s.mel('fid', a3 + 14, 'r:1 B4:.5 D5:.5', .4); s.mel('fid', a3 + 16, 'G5:2 D5:2~ | E5:4~ | C5:2 E5:2~ | F#5:4', .4, swell=2)
    s.mel('fid', b2, N, .7, swell=2, lint=False); s.mel('harm', b2, N, .56, swell=2, lint=False); s.mel('vc', b2, 'G3:4 | B3:4 | A3:4 | D4:4 | G3:4 | B3:4 | D4:4 | A3:4 | B3:4 | E4:4 | D4:4 | A3:4 | G3:4 | A3:4 | B3:4 | G3:4', .52, swell=2)
    s.mel('harm', cd, 'E5:1.5 D5:.5~ C5:1 G4:1 | B4:3 r:1 | E5:1 D5:1~ C5:2~ | A4:2 F#4:2~ | {.8} G4:8 | r:4', .48, swell=2)
    # Travis picking: thumb alternates, fingers syncopate
    def travis(tr, a, e, v, lo=40):
        for x, d, c in s.span(a, e):
            L = tones(c, lo, 7); r = L[0]; f = up((c.r + c.t[2]) % 12, r + 3); th = [r, L[2] if L[2] < 62 else L[1], f if f < 57 else r, L[2] if L[2] < 62 else L[1]]
            for k in range(int(d)): s.n(tr, x + k, .95, th[k % 4], v * (1.1 if k % 2 == 0 else .85), dec=1.4)
            for h, j in ((0, 5), (.5, 4), (1.5, 5), (2.5, 3), (3, 4), (3.5, 5)):
                if h < d: s.n(tr, x + h, 1.2, L[min(j, 6)], v * (1.05 if h in (0, 2.5) else .85))
    travis('gtr', 0, z - 8, .5); s.chordn('gtr', z - 8, 8, [43, 47, 50, 55, 59, 67], .46, .035)
    for x in np.arange(b, z - 8, 2):   # second guitar strums high; banjo rolls in the last verse
        if x < cd: v = s.voice(s.ch(x), 55, 72, None, 4, True); s.chordn('gt2', x + 1, .8, v, .42, .008, dec=.35); s.chordn('gt2', x + 1.5, .3, v[::-1][:3], .28, .006, dec=.15)
    for x, d, c in s.span(a3, cd): L = tones(c, 50, 6); [s.n('ban', x + k * .5, .5, L[[1, 3, 4, 2, 5, 3, 4, 2][k % 8]], .5 * (1.15 if k % 3 == 0 else .85)) for k in range(int(d * 2))]
    bassline(s, 'bass', a2, cd, ['R...f...', 'R...f.a.'], .55); bassline(s, 'bass', cd, z - 8, 'R.......', .5); s.n('bass', z - 8, 6, 31, .5)
    groove(s, b, a3, {'cajon': 'x...o...', 'cabasa': 'o-x-o-x-'}, .45, {'cabasa': .3}); groove(s, a3, cd, {'cajon': 'X..ox.o.', 'cajons': '..x...x.', 'cabasa': 'o-x-o-x-', 'tamb': '..-...-.'}, .52, {'cabasa': .3, 'tamb': -.3})
    s.tempo = [(0, .95), (i, 1), (b, 1.03), (b2, 1.05), (cd, .98), (z - 10, .9), (z, .65)]
    return s
