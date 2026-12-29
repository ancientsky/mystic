from parts import *
def make():
    # Snow Lantern Inn: the corridor is longer at night. Someone has already warmed the slippers.
    s = Song('22-snow-lantern', 60, target=-17.5, tail=8, rub=.03, warm=.08)
    s.track('zit', 'tranh', lu=-2, pan=-.22, eq=[('low', 200, -2)], send={'chamber': .3, 'hall': .15}); s.track('z2', 'tranh', lu=-7, pan=.3, send={'chamber': .35, 'hall': .2}); s.track('rec', 'rec', lu=-1, pan=.1, eq=[('hp', 200)], send={'hall': .45}, vib=22, von=.5, vrate=4.6); s.track('pno', 'piano', lu=-5, send={'hall': .35}, **PNO); s.track('harp', 'harp', lu=-9, pan=.2, send={'hall': .3})
    s.track('bow', 'vibesbow', lu=-11, pan=.3, send={'hall': .5}); strings(s, -8, .45); s.track('vc', 'cello', lu=-2.5, pan=-.08, send={'hall': .35}, vib=20, von=.4); s.drums(-14, send={'hall': .5})
    A = 'Am | Fmaj7 | Dm6 | Em | Am | Fmaj7 | Bm7b5 | Em'; B = 'Cmaj7 | G/B | Fmaj7 | C/E | Dm9 | Am/C | Bm7b5 | E7sus4 E'
    i = s.chords(0, 'Am | Am | Fmaj7 | Fmaj7'); a2 = s.chords(i, A); b = s.chords(a2, A); a3 = s.chords(b, B); cd = s.chords(a3, A); z = s.chords(cd, 'Am | Fmaj7 | Am | Am')
    # in-sen colour: A B C E F
    Z = 'E5:.5 F5:.5 E5:1 C5:.5 B4:.5 A4:1 | r:.5 A4:.5 C5:.5 E5:.5 F5:1 E5:1 | r:.5 B4:.5 D5:.5 F5:.5 E5:1 D5:.5 B4:.5 | E5:1 B4:3 | A5:.75 F5:.25 E5:1 C5:.5 B4:.5 A4:1 | r:.5 A4:.5 C5:.5 E5:.5 A5:2 | F5:.5 E5:.5 D5:.5 B4:.5 A4:1 F4:1 | E4:1 B4:1 E5:2'
    s.mel('zit', 0, 'E5:3 F5:.5 E5:.5 | r:4 | C5:2 E5:1 F5:1 | E5:4', .5, lint=False); s.mel('zit', i, Z, .55); s.mel('zit', a3, Z, .58); s.mel('z2', a3, Z, .4, tp=12, lint=False)
    R = "E5:3 F5:.5~ E5:.5~ | C5:1.5 B4:.5~ A4:2~ | B4:1 D5:2~ E5:.5~ D5:.5~ | B4:4 | A5:2.5 F5:.5~ E5:1~ | C5:1 E5:1~ A5:2~ | F5:1.5 E5:.5~ D5:1~ B4:1~ | E5:4"
    s.mel('rec', a2, R, .55, swell=3); s.mel('vc', b, 'E4:2 G4:1~ B4:1~ | D5:3 B4:1~ | A4:1.5 C5:.5~ E5:2~ | G4:3 E4:1~ | F4:2 A4:1~ E5:1~ | C5:2 A4:2~ | D5:1 F5:1~ D5:1~ B4:1~ | A4:2 G#4:2~', .58, swell=3); s.mel('rec', b + 16, 'r:2 A5:2 | G5:2 E5:2~ | F5:1 A5:1~ B4?:2 | E5:4'.replace('B4?:2', 'D5:2~'), .42, swell=3)
    s.mel('rec', a3, R, .5, swell=3); s.mel('rec', cd, 'r:1 E5:3 | C5:1 E5:1~ A5:2~ | {.8} E5:4~ | r:4', .45, swell=3); s.mel('zit', cd, 'r:4 | r:4 | E5:.5 F5:.5 E5:1 C5:.5 B4:.5 A4:1 | (A3 E4 A4):4', .42, lint=False)
    for x in (12, i + 28, a2 + 12, a2 + 28, a3 - 4, a3 + 12, a3 + 28, cd + 4): [s.n('z2', x + 2 + k * .125, 2, m, .5 - .025 * k) for k, m in enumerate((88, 86, 83, 81, 79, 76, 74, 71, 69) if s.ch(x + 2).name[:2] in ('Em', 'Bm') else (88, 83, 81, 76, 74, 71, 69) if s.ch(x + 2).name[0] == 'E' else (88, 84, 83, 81, 77, 76, 72, 71, 69))]
    for x, d, c in s.span(0, z): L = tones(c, 33, 6); s.chordn('pno', x, d, [L[0], L[1]], .36); d >= 4 and [s.n('pno', x + h, d - h, L[j], .32) for h, j in ((1, 2), (1.5, 3), (2.5, 4), (3, 3))]
    arp(s, 'harp', b, a3, [0, 1, 2, 3, 4, 5, 4, 3], .4, 45); arp(s, 'harp', a3, cd, [None, None, 2, 3, 4, 5, 4, None], .36, 45)
    sect(s, a2, b, .36, 52, 69, swell=3); sect(s, b, a3, .44, 52, 71, swell=3); sect(s, a3, cd, .38, 52, 69, swell=3); sect(s, cd, z, .3, 48, 65, swell=3)
    for x in np.arange(0, z - 4, 8): s.n('bow', x, 7.5, max((76, 79, 74, 71, 72, 69), key=lambda m: sum((m - s.ch(x + h).r) % 12 in s.ch(x + h).t for h in (0, 4, 6))), .5)
    for q, v in ((i, .35), (b, .4), (a3, .45), (cd, .35)): s.d('bd', q, v); s.d('gong', q, v * .5)
    for q in (4, a2 - 4, a3 - 4, z - 8): s.d('tree', q + 2, .3, .3)
    for q in np.arange(a2, cd, 8): s.d('trimute', q + 3, .25, .4)
    s.tempo = [(0, .92), (i, 1), (b, 1.08), (a3, 1.02), (cd, .94), (z - 6, .85), (z, .6)]
    return s
