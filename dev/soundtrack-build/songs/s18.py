from parts import *
def make():
    # 04:12. Twelve notes against four beats: the marimba is the machine, the bass is the person still awake.
    s = Song('18-0412', 126, target=-14.5, tail=6)
    s.track('mar', 'marimba', lu=-3, pan=-.18, width=.8, send={'chamber': .2}); s.track('mar2', 'marimba', lu=-6, pan=.3, width=.7, send={'chamber': .25}); s.track('bass', 'bass', lu=-3, eq=[('hp', 35), ('peak', 90, 2, 1), ('peak', 300, -2, 1)]); s.track('pno', 'piano', lu=-5, send={'hall': .3}, **PNO)
    s.track('tpt', 'harmon', lu=-1, pan=.05, eq=[('hp', 200), ('high', 4500, -2)], send={'plate': .3, 'hall': .12}, push=.015); s.track('trem', 'vatrem', lu=-9, pan=-.2, send={'hall': .3}); s.track('sc', 'vcspic', lu=-5, pan=-.25, send={'chamber': .2}); s.track('sa', 'vaspic', lu=-7, pan=.25, send={'chamber': .2}); strings(s, -6); s.track('cb', 'bassarco', lu=-6, eq=[('hp', 32)], send={'hall': .12}); s.drums(-5, eq=[('low', 80, 2)], send={'studio': .25})
    A = 'Cm | Cm | Abmaj7 | Abmaj7 | Fm | Fm | Dm7b5 | G7b9'; B = 'Abmaj7 | Bb | Gm | Cm | Abmaj7 | Bb | Dm7b5 | G7b9'
    i = s.chords(0, 'Cm | Cm | Cm | Cm'); a1 = s.chords(i, A); a2 = s.chords(a1, A); b = s.chords(a2, B); br = s.chords(b, 'Cm | Dbmaj7 | Cm | Dbmaj7 | Fm | Dm7b5 | G7b9 | G7b9'); a3 = s.chords(br, A); b2 = s.chords(a3, B); cd = s.chords(b2, B); z = s.chords(cd, 'Cm | Cm | Abmaj7 | Dbmaj7 | Cm | Cm')
    PT = [0, 2, 4, 1, 3, 2, 4, 3, 1, 2, 3, 1]
    def mar(tr, a, e, v, lo, k=0):
        for x, d, c in s.span(a, e):
            L = tones(c, lo, 6); [s.n(tr, x + j / 3, .5, L[PT[(j + k) % 12]], v * (1.25 if j % 3 == 0 else .8 if j % 3 == 1 else .9)) for j in range(int(d * 3))]
    mar('mar', 0, z - 8, .5, 48); mar('mar2', a2, b, .46, 60, 5); mar('mar2', a3, cd, .5, 60, 5)
    H1 = 'r:1 G4:1 C5:1.5 D5:.5~ | Eb5:3 D5:1~ | C5:1 Eb5:1~ G5:1.5 F5:.5~ | Eb5:3 r:1 | r:1 F4:1 Ab4:1.5 C5:.5~ | F5:2 Eb5:1~ C5:1~ | D5:1.5 C5:.5~ Ab4:2~ | B4:3 r:1'
    HB = "C5:1.5 Eb5:.5~ G5:2^ | F5:1.5 D5:.5~ Bb4:2~ | D5:1.5 F5:.5~ Bb5:2^ | G5:3 r:1 | C5:1.5 Eb5:.5~ Ab5:2^ | G5:1 F5:1~ D5:2~ | F5:1 Ab5:1~ F5:1~ D5:1~ | B4:2 D5:1~ F5:1~"
    s.mel('tpt', a1, H1, .55, swell=2); s.mel('tpt', a2, HB, .62, swell=2)
    s.mel('pno', br - 32, 'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4', .4)
    for k, x in enumerate(np.arange(b, br, 4)):   # break: pulse only, clock ticks, one low piano note each bar
        r = up(s.ch(x).b, 24); s.chordn('pno', x, 4, [r, r + 12], .5 + .03 * k); s.chordn('pno', x + 2, 1.8, [m + 12 for m in s.voice(s.ch(x), 60, 74, None, 3)], .34)
    s.mel('tpt', a3 - 32 + 32, 'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4', .4); s.mel('tpt', br, H1, .66, swell=2); multi(s, [('tpt', 0, 1), ('vns', 0, .95)], a3, HB, .72, swell=2); multi(s, [('vns', 12, 1), ('tpt', 0, .95), ('vcs', -12, .8)], b2, HB, .78, swell=2)
    s.mel('tpt', cd, '{.7} r:1 G4:1 C5:1.5 D5:.5~ | Eb5:4~ | r:1 C5:1 Eb5:1~ G5:1~ | F5:4~ | {.5} G4:8', .6, swell=2)
    bassline(s, 'bass', i, a1, ['R...5...'], .55); bassline(s, 'bass', a1, b, ['R..R5.8.', 'R..R5.7a'], .62); bassline(s, 'bass', br, cd, ['R..R5.8.', 'R.8R5.7a'], .68); bassline(s, 'bass', cd, z - 8, 'R...5...', .5); s.n('bass', z - 8, 6, 36, .5)
    for a, e, v in ((a2, b, .5), (a3, cd, .62)):
        for x, d, c in s.span(a, e):
            r = up(c.b, 43); f = up((c.r + c.t[2]) % 12, 55); [s.n('sc', x + k * .5, .35, r, v * (1.2 if k in (0, 3, 6) else .75)) for k in range(int(d * 2))]; [s.n('sa', x + k, .3, f, v * .8) for k in (1.5, 3, 3.5)]; s.n('cb', x, d, up(c.b, 28), v * .8)
    pad(s, ['trem', 'trem', 'trem'], i, a1, .3, 55, 70, swell=4); pad(s, ['trem'] * 3, b, br, .4, 58, 74, swell=5); sect(s, a1, a2, .34, 50, 67, swell=2); sect(s, a2, b, .45, 50, 67, trs=('vcs', 'vas', 'vas'), swell=2); sect(s, br, a3, .42, 50, 67, swell=2); pad(s, ['vas', 'vas', 'vas'], a3, cd, .55, 52, 69, swell=2); sect(s, cd, z, .32, 48, 65)
    groove(s, 0, z - 8, {'clave': '-.-.-.-.'}, .55, {'clave': .4}); K = {'kick': ['X..x..x.', 'X..x.x..'], 'rim': ['..x...x.', '..x...xo']}
    groove(s, i, a1, {'kick': 'x...x...'}, .6); groove(s, a1, a2, {**K, 'shd': 'xoXoxoXo'}, .6, {'shd': .3, 'rim': -.15}); groove(s, a2, b, {**K, 'hat': 'xoxoxoxo', 'tamb': '..o...o.'}, .62, {'hat': -.3}); groove(s, b, br, {'kick': 'x.......', 'bd': 'X.......'}, .5)
    groove(s, br, a3, {**K, 'shd': 'xoXoxoXo'}, .64, {'shd': .3}); groove(s, a3, cd, {**K, 'dig': '..X...X.', 'hat': 'xxxxxxxx', 'floor': ['....x...', '....x.xx'], 'tamb': '..x...x.'}, .6, {'hat': -.3}); groove(s, cd, z - 8, {'kick': 'x...x...'}, .5)
    s.d('swell4', a2 - 4, .5); s.d('swell4', br - 4, .7); s.d('swell2', a3 - 2, .7); s.d('crash', a3, .5, .2); s.d('crash', b2, .55, -.2); s.d('gong', cd, .35)
    s.tempo = [(0, 1), (z - 8, 1), (z, .8)]
    return s
