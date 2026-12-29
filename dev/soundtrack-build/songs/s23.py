from parts import *
def make():
    # An Umbrella Outside the ER: nobody came to pick it up, so the night guard dried it and folded it.
    s = Song('23-umbrella', 66, target=-15.8, tail=7, rub=.02, warm=.08)
    H = {'hall': .3}; s.track('pno', 'piano', lu=-3.5, send=H, **PNO); s.track('pm', 'piano', lu=-1, send=H, **PNO); s.track('vc', 'cello', lu=0, pan=-.06, send={'hall': .32}, vib=24, von=.3); s.track('vln', 'violin', lu=-1, pan=.14, eq=[('hp', 180), ('peak', 2800, -2, 1)], send={'hall': .32}); s.track('ob', 'oboe', lu=-5, pan=.2, send=H, vib=8); s.track('gtr', 'nylon', lu=-8, pan=.3, send=H); strings(s, -4, .32); s.track('cb', 'bassarco', lu=-7, eq=[('hp', 32)], send={'hall': .15}); s.track('gl', 'glock', lu=-15, pan=.3, send=H); s.drums(-11, send={'hall': .3})
    V = 'Bb | F/A | Gm7 | Dm7/F | Ebmaj7 | Bb/D | Cm7 | F7sus4 F'; C = 'Ebmaj7 | F | Dm7 | Gm7 | Cm7 | F | Bb | Bb'; C3 = 'Fmaj7 | G | Em7 | Am7 | Dm7 | G | Em7 | A7b9 | Fmaj7 | G | Em7 | Am7 | Dm7 | Gsus4 G | C | C'
    i = s.chords(0, 'Bb | Bb | Ebmaj7 | Ebmaj7'); v2 = s.chords(i, V); c1 = s.chords(v2, V); br = s.chords(c1, C); c3 = s.chords(br, 'Gm | Dm/F | Ebmaj7 | Gsus4 G'); cd = s.chords(c3, C3); z = s.chords(cd, 'C | G/B | Am7 | Fmaj7 | C | C')
    M = 'D5:1.5 C5:.5 Bb4:1 F4:1 | A4:1.5 Bb4:.5 C5:2 | Bb4:1 D5:1 F5:1.5 D5:.5 | C5:1 A4:3 | G4:1 Bb4:1 D5:1.5 C5:.5 | D5:1 Bb4:3 | Eb5:1.5 D5:.5 C5:1 Bb4:1 | C5:2 A4:2'
    N = 'G5:2 F5:1 Eb5:1 | F5:1.5 C5:.5~ A4:2~ | F5:2 D5:1 C5:1 | D5:1.5 Bb4:.5~ G4:2~ | Eb5:1 F5:1 G5:1 Bb5:1 | A5:1.5 G5:.5~ F5:1~ C5:1~ | D5:4 | r:4'
    s.mel('pm', i, M, .46); s.mel('vc', v2, M, .55, tp=-12, swell=2.5); s.mel('ob', v2 + 12, 'r:2 F5:1 E5?:1 | G5:3 r:1 | r:4 | r:2 G5:2 | F5:4'.replace('E5?:1', 'D5:1~'), .4, swell=2)
    s.mel('vln', c1, N, .6, swell=2.5); s.mel('vc', c1, 'Bb3:2 G3:2 | A3:2 C4:2~ | D4:2 F4:2~ | Bb3:4 | G3:2 Eb4:2~ | C4:2 F3:2 | F4:1 D4:1~ Bb3:2~ | r:4', .5, swell=2)
    s.mel('pm', br, 'r:1 D5:1 G5:1 Bb5:1 | A5:3 F5:1 | G5:2 D5:1 Eb5:1 | D5:2 B4:1 D5:1', .5)
    K = "A5:2 G5:1 F5:1 | G5:1.5 D5:.5~ B4:2~ | G5:2 E5:1 D5:1 | E5:1.5 C5:.5~ A4:2~ | F5:1 G5:1 A5:1 C6:1 | B5:1.5 A5:.5~ G5:1~ D5:1~ | G5:2 B5:2~ | Bb5:2 A5:1~ G5:1~ | A5:1.5 C6:.5~ E6:1~ C6:1~ | D6:1.5 B5:.5~ G5:2~ | B5:2 G5:1~ E5:1~ | C6:2 A5:2~ | F5:1 G5:1~ A5:1~ F5:1~ | D5:2 B4:1~ D5:1~ | C5:4~ | r:4"
    s.mel('vns', c3, K, .74, swell=2.5); s.mel('vln', c3, K, .66, swell=2.5, lint=False); s.mel('vc', c3, K, .66, tp=-12, swell=2.5, lint=False)
    s.mel('pm', cd - 4, 'r:4 | E5:1.5 D5:.5 C5:1 G4:1 | B4:1.5 C5:.5 D5:2 | C5:1 E5:1 G5:1.5 E5:.5 | {.9} C5:1 A4:3 | {.8} G4:1 C5:1 E5:2 | (C4 E4 G4 D5):4', .42); s.mel('vc', cd + 8, 'A3:4 | F3:2 A3:2~ | {.8} G3:4 | r:4', .42, swell=2)
    arp(s, 'pno', 0, v2, [0, 1, 2, 3, 4, 3, 2, 3], .4, 34); arp(s, 'pno', v2, c1, [0, 1, 2, 3, 4, 3, 2, 1], .42, 34); arp(s, 'pno', c1, br, [0, 1, 2, 3, 4, 5, 4, 3], .5, 34); arp(s, 'pno', br, c3, [0, None, 2, None, 3, None, 2, None], .4, 34); arp(s, 'pno', c3, cd, [0, 1, 2, 3, 4, 2, 3, 1, 0, 2, 3, 4, 5, 4, 3, 2], .54, 31, .25); arp(s, 'pno', cd, z - 4, [0, 1, 2, 3, 4, 3, 2, 3], .36, 36); s.chordn('pno', z - 4, 4, [36, 48, 55], .34, .05)
    arp(s, 'gtr', v2, br, [None, 2, 3, 4, None, 3, 4, 2], .42, 45); arp(s, 'gtr', c3, cd, [None, 2, 3, 4, None, 3, 4, 2], .5, 45)
    sect(s, v2 + 16, c1, .38, 53, 70, swell=3); sect(s, c1, br, .48, 53, 70, swell=3); sect(s, br, c3, .4, 55, 72, swell=4); pad(s, ['vcs', 'vas', 'vas'], c3, cd, .6, 50, 69, swell=3); sect(s, cd, z, .34, 50, 67, swell=3)
    for x, d, c in s.span(c1, cd): s.n('cb', x, d, up(c.b, 28), .5 if x < c3 else .66)
    groove(s, c1, br, {'kick': 'x.....o.', 'rim': '....x...', 'shd': 'o-o-o-o-'}, .5, {'shd': .3}); groove(s, c3, cd - 4, {'kick': ['X.....xo', 'X..x..x.'], 'dig': '....X...', 'ride': 'x.o.x.o.', 'floor': ['........', '......oo']}, .56, {'ride': .3}); s.d('swell4', c1 - 4, .45); s.d('swell4', c3 - 4, .75); s.d('crash', c3, .6, .2); s.d('crash', c3 + 32, .55, -.2); s.d('swell2', c3 + 30, .5)
    for x in np.arange(c3, cd, 8): [s.n('gl', x + h, 1.5, up(s.ch(x + h).pcs[j], 84), .4) for h, j in ((0, 2), (1, 1), (2, 0))]
    s.rain = .55; s.tempo = [(0, .92), (i, .97), (c1, 1.03), (br, .96), (c3, 1.08), (cd - 4, 1.0), (cd, .92), (z - 6, .82), (z, .6)]
    return s
