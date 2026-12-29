from parts import *
def make():
    # We Kept the Lights On: everybody from both records comes back for the last one.
    s = Song('32-lights-on', 78, target=-13.8, tail=8, warm=.12)
    H = {'hall': .28}; s.track('pno', 'piano', lu=-3.5, send={'hall': .2}, **PNO); s.track('pm', 'piano', lu=-1.5, send=H, **PNO); strings(s, -2.5, .3); s.track('horn', 'horn', lu=-2, pan=-.18, send={'hall': .38}); s.track('tpt', 'tpt', lu=-3.5, pan=.12, eq=[('hp', 180), ('high', 4000, -2)], send={'hall': .35}); s.track('tbn', 'tbn', lu=-6, pan=.2, send=H); s.track('tuba', 'tuba', lu=-7, send=H); s.track('ch', 'choir', lu=-3.5, width=1.2, eq=[('hp', 160)], send={'church': .22, 'hall': .2}); s.track('vc', 'cello', lu=-1.5, pan=-.1, send=H); s.track('sax', 'alto', lu=-2, pan=.1, eq=[('hp', 140), ('peak', 3000, -2, 1)], send={'plate': .3}, vib=16)
    s.track('gtr', 'clean', lu=-7, pan=.4, eq=[('hp', 150)], send={'hall': .3}); s.track('ac', 'steel', lu=-9, pan=-.4, eq=[('hp', 180)], send={'studio': .25}); s.track('bass', 'fbass', lu=-4, eq=[('hp', 35)]); s.track('cb', 'bassarco', lu=-6, eq=[('hp', 32)], send={'hall': .12}); s.track('gl', 'glock', lu=-13, pan=.3, send=H); s.track('bl', 'bells', lu=-11, pan=-.25, send={'hall': .35}); s.track('sv', 'vnspic', lu=-7, pan=.3, send={'hall': .22}); s.drums(-3, eq=[('low', 70, 2)], send={'hall': .22})
    V = 'C | G/B | Am7 | Fmaj7 | C/E | F | Dm7 | Gsus4 G'; C = 'F | G | Em7 | Am7 | F | G | C | C'; CH = 'C | G | Am | F | C/E | F | Dm7 G | C'; D = 'D | A | Bm | G | D/F# | G | Em7 A | D'
    i = s.chords(0, 'C | C | Fmaj7 | Fmaj7'); v2 = s.chords(i, V); p = s.chords(v2, V); c1 = s.chords(p, C); br = s.chords(c1, CH + ' | ' + CH); up_ = s.chords(br, 'Am | F | C/G | G | Am | F | Dm7 | Asus4 A'); c2 = s.chords(up_, D + ' | ' + D); cd = s.chords(c2, 'G | A | Bm7 | G | D/F# | Em7 Asus4'); z = s.chords(cd, 'D | D | Gmaj7 | D')
    M = 'r:.5 E4:.5 G4:.5 C5:.5 D5:1 C5:1 | B4:1.5 C5:.5 D5:2 | r:.5 E4:.5 A4:.5 C5:.5 E5:1 D5:1 | C5:1.5 B4:.5 A4:2 | r:.5 G4:.5 C5:.5 D5:.5 E5:1 G5:1 | F5:1.5 E5:.5 C5:2 | D5:1 F5:1 E5:.5 D5:.5 C5:1 | D5:3 r:1'
    N = 'A4:1 C5:1~ F5:1.5~ E5:.5~ | D5:1 B4:1~ G4:2~ | G4:1 B4:1~ E5:1.5~ D5:.5~ | C5:3 r:1 | A4:1 C5:1~ F5:1~ A5:1~ | G5:1.5 F5:.5~ D5:2~ | E5:4~ | r:4'
    # the chorus: five notes anyone can hum
    K = "G5:1.5 E5:.5~ C5:1~ D5:1~ | D5:1.5 B4:.5~ G4:2~ | E5:1.5 C5:.5~ A4:1~ B4:1~ | C5:3 r:1 | G5:1.5 E5:.5~ C5:1~ G5:1~ | A5:1.5 G5:.5~ F5:1~ E5:1~ | D5:1 E5:.5~ F5:.5~ E5:1~ D5:1~ | C5:3 r:1"
    s.mel('pm', i, M, .46); s.mel('vc', v2, M, .54, tp=-12, swell=2.5, lint=False); s.mel('pm', v2, 'r:4 | r:2 G5:1 D5:1 | r:4 | r:2 E5:1 C5:1 | r:4 | r:2 A5:1 F5:1 | r:4 | r:4', .4); s.mel('horn', p, N, .54, tp=-12, swell=2.5, lint=False); s.mel('sax', p, N, .56, swell=2)
    def cho(a, tp, parts, v): [s.mel(t, a, K, v * w, tp + o, swell=2, lint=t == parts[0][0] and tp == 0) for t, o, w in parts]
    cho(c1, 0, [('vns', 0, 1), ('horn', -12, .9), ('pm', 0, .7)], .62); cho(c1 + 32, 0, [('vns', 0, 1), ('horn', -12, 1), ('sax', 0, .8), ('pm', 0, .75)], .68)
    s.mel('pm', br, 'E5:1.5 C5:.5 A4:2 | A4:1 C5:1 F5:2 | E5:1.5 D5:.5 C5:2 | D5:3 r:1 | E5:1.5 C5:.5 A4:1 E5:1 | F5:1 A5:1 C6:2 | A5:1.5 G5:.5 F5:1 D5:1 | E5:1 D5:1 E5:1 C#5:1', .46); s.mel('sax', br + 16, 'r:2 E5:1 G5:1~ | A5:3 F5:1~ | D5:2 F5:1~ A5:1~ | A5:2 G5:1~ E5:1~', .5, swell=2)
    cho(up_, 2, [('vns', 0, 1), ('tpt', 0, .9), ('horn', -12, 1), ('ch', 0, .8), ('pm', 0, .7)], .74); cho(up_ + 32, 2, [('vns', 12, 1), ('tpt', 0, 1), ('horn', -12, 1), ('ch', 0, .9), ('sax', 0, .8), ('pm', 0, .7)], .82)
    s.mel('vns', up_ + 32, 'F#5:4~ | E5:4~ | D5:4~ | B4:2 D5:2~ | A5:4 | B5:2 G5:2~ | G5:2 E5:2~ | F#5:4', .6, swell=2, lint=False)
    s.mel('horn', c2, 'B3:1 D4:1 G4:1.5 F#4:.5 | E4:1 C#4:1 A3:2 | D4:1 F#4:1 A4:2 | B4:3 A4:1 | A4:4 | G4:2 E4:2', .56, swell=2, lint=False); s.mel('vns', c2, 'B5:4 | A5:4~ | F#5:4~ | G5:4 | A5:4 | G5:2 E5:2~', .56, swell=2)
    s.mel('pm', cd - 4, 'r:4 | A5:1.5 F#5:.5 D5:1 E5:1 | {.9} D5:4 | {.8} r:1 A4:1 D5:1 F#5:1 | (D4 F#4 A4 D5):4', .4, lint=False); s.mel('vc', cd, 'F#3:4 | A3:4 | B3:4 | {.8} A3:4', .42, swell=2)
    arp(s, 'pno', 0, v2, [0, 2, 3, 2, 4, 3, 2, 3], .38, 36); arp(s, 'pno', v2, c1, [0, 2, 3, 2, 4, 3, 2, 3], .44, 36)
    for a, e, v in ((c1, br, .56), (up_, c2, .66)):
        for x, d, c in s.span(a, e): r = up(c.b, 29); s.chordn('pno', x, d, [r, r + 12], v); w = s.voice(c, 57, 71, None, 3, True); [s.chordn('pno', x + h, .5, w, v * (.95 if h % 1 == 0 else .72)) for h in np.arange(0, d, .5)]
    arp(s, 'pno', br, up_, [0, None, 2, 3, None, 3, 4, None], .42, 36); arp(s, 'pno', c2, cd, [0, 2, 3, 2, 4, 3, 2, 3], .46, 36); arp(s, 'pno', cd, z - 4, [0, 2, 3, 2, 4, 3, 2, None], .34, 38); s.chordn('pno', z - 4, 4, [38, 45, 54], .34, .05)
    arp(s, 'gtr', v2, br, [0, 2, 3, 4, 3, 4, 2, 3], .45, 45); arp(s, 'gtr', br, cd, [0, 2, 3, 4, 3, 4, 2, 3], .5, 45)
    for a, e in ((c1, br), (up_, c2)):
        for x in np.arange(a, e, 1): w = s.voice(s.ch(x), 52, 69, None, 4, True); s.chordn('ac', x, .5, w, .5, .008, dec=.35); s.chordn('ac', x + .5, .25, w[::-1], .34, .006, dec=.15); s.chordn('ac', x + .75, .25, w[1:], .3, .005, dec=.12)
    sect(s, i + 16, v2, .3, 53, 69, swell=2); sect(s, v2, p, .38, 53, 69, swell=2); sect(s, p, c1, .46, 55, 72, swell=3); pad(s, ['vcs', 'vas', 'vas'], c1, br, .52, 52, 69, swell=2); sect(s, br, up_, .42, 55, 74, swell=3); pad(s, ['vcs', 'vas', 'vas'], up_, c2, .64, 52, 70, swell=2); pad(s, ['vcs', 'vas', 'vas'], c2, cd, .5, 52, 69, swell=2); sect(s, cd, z, .32, 50, 67, swell=2)
    pad(s, ['ch'] * 3, c1 + 32, br, .42, 57, 74, swell=2); pad(s, ['ch'] * 3, br, up_, .46, 57, 74, swell=3); pad(s, ['ch'] * 3, up_, c2, .5, 55, 71, swell=1); pad(s, ['ch'] * 3, c2, z, .4, 55, 71, swell=2); pad(s, ['tbn', 'tbn'], up_, c2, .55, 50, 62)
    for x, d, c in s.span(up_, c2): s.n('tuba', x, d * .95, up(c.b, 34), .55); s.n('cb', x, d, up(c.b, 28), .6)
    for x, d, c in s.span(up_ - 16, c2): L = tones(c, 55, 5); [s.n('sv', x + k * .5, .3, L[[4, 3, 2, 3][k % 4]], .55 * (1.15 if k % 4 == 0 else .85)) for k in range(int(d * 2))]
    bassline(s, 'bass', p, c1, 'R...R.5.', .5); bassline(s, 'bass', c1, br, ['R..R..R.', 'R..R..5a'], .6); bassline(s, 'bass', br, up_, 'R.......', .5); bassline(s, 'bass', up_, c2, ['R..RR.R.', 'R..RR.5a'], .68); bassline(s, 'bass', c2, cd, 'R.....5.', .55); s.n('bass', cd, 7, 38, .45)
    for a in (c1 + 32, up_, up_ + 32): [s.n('gl', a + 4 * k + h, 1.5, up(s.ch(a + 4 * k + h).pcs[j], 84), .42) for k in range(8) for h, j in ((0, 2), (1, 1), (2, 2), (3, 0))]
    [s.n('bl', a, 3.5, m, .55) for a, m in ((c1, 72), (up_, 74), (up_ + 16, 74 - 5), (up_ + 32, 74), (c2, 67), (cd, 74))]
    P = {'hat': -.3, 'hato': -.3, 'ride': .3, 'tamb': .35, 'claps': .15, 'cabasa': .3}
    groove(s, v2 + 16, p, {'cabasa': '-o-o-o-o'}, .4, P); groove(s, p, c1, {'kick': 'x.....o.', 'rim': '....x...', 'cabasa': '-o-o-o-o'}, .5, P); groove(s, c1, br, {'kick': ['X..o..x.', 'X..o.xx.'], 'sn': '..X...X.', 'hat': 'xoxoxoxo'}, .6, P); groove(s, c1 + 32, br, {'tamb': 'o.x.o.x.'}, .5, P)
    groove(s, br, up_ - 8, {'kick': 'x.......', 'floor': ['........', '....o.oo']}, .5); groove(s, br + 16, up_, {'claps': '..x...x.', 'kick': 'x...x...'}, .5, P); [s.d(k, up_ - 4 + h * .25, .35 + .035 * h, p) for h in range(16) for k, p in (('floor', .2), ('sn', 0))]
    groove(s, up_, c2, {'kick': ['X..x..x.', 'X..x.xx.'], 'sn': '..X...X.', 'claps': '..x...x.', 'ride': 'x.x.x.x.', 'hat': '-o-o-o-o', 'tamb': 'o-x-o-x-', 'floor': ['........', '......xx']}, .68, P); groove(s, c2, cd - 4, {'kick': 'x.....o.', 'floor': '..o...o.', 'ride': 'o.o.o.o.'}, .5, P)
    for q in (p, c1, c1 + 32, up_, up_ + 32, c2): s.d('crash', q, .6 if q != p else .35, .2); s.d('swell2', q - 2, .5)
    s.d('swell4', up_ - 4, .8); s.d('bd', up_, .9); s.d('gong', up_, .35); [s.d(k, q - .5 + h, .8, p_) for q in (c1 + 32, up_ + 32, c2) for k, h, p_ in (('tomh', 0, -.2), ('floor', .25, .2))]; s.d('tree', cd - 1, .4, .2)
    s.tempo = [(0, .94), (i, .97), (c1, 1.02), (br, .98), (up_ - 1, 1.02), (up_, 1.06), (c2, 1.0), (cd - 2, .9), (z - 4, .8), (z, .6)]
    return s
