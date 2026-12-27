from parts import *
def make():
    # After the Night Market: erhu over a lazy beat, electric piano and a zither left out on the counter
    s = Song('08-night-market', 78, swing=.585, target=-15.5, tail=5, warm=.22)
    s.track('erhu', 'erhu', lu=0, pan=.05, eq=[('hp', 200), ('high', 3000, 3)], send={'plate': .24, 'chamber': .1}, push=.025, vib=26, von=.1, vrate=5.6)
    s.track('ep', 'rhodes', lu=-4.5, width=1, eq=[('low', 150, -3), ('high', 4000, -3)], send={'studio': .3}, push=.018); s.track('ep2', 'rhodes', lu=-9, pan=.3, eq=[('hp', 300)], send={'plate': .35})
    s.track('bass', 'bass', lu=-3.5, eq=[('hp', 32), ('low', 90, 2), ('lp', 2500)]); s.track('tr', 'tranh', lu=-6, pan=-.3, send={'plate': .3}); s.track('vib', 'vibes', lu=-8, pan=.35, width=.6, send={'plate': .3}); s.drums(-5, eq=[('high', 6000, -4), ('low', 80, 2)], send={'studio': .2})
    A = 'Cmaj9 | B7alt | Em9 | Dm9 G13 | Cmaj9 | Bm7 Em7 | Am9 | D13 | '; A2 = 'Cmaj9 | B7alt | Em9 | Dm9 G13 | Cmaj9 | Bm7 E7alt | Am9 D13 | Gmaj9 | '; B = 'Fmaj7 | C/E | Dm9 | Cmaj7 | F#m7b5 | B7alt | Em9 | A13'
    i = s.chords(0, 'Cmaj9 | B7alt | Em9 | Em9'); a2 = s.chords(i, A); b = s.chords(a2, A2); a3 = s.chords(b, B); so = s.chords(a3, A2); a4 = s.chords(so, A); z = s.chords(a4, 'Cmaj9 | B7alt | Em9 | Em9')
    H1 = 'r:1 B4:.5 D5:.5~ E5:1.5~ D5:.5~ | D5:1 B4:.5~ A4:.5~ G4:2~ | r:.5 G4:.5 A4:.5~ B4:.5~ D5:1.5~ E5:.5~ | F5:1 E5:.5~ D5:.5~ B4:1~ A4:1~ | G4:.5 B4:.5~ E5:1.5~ G5:.5~ E5:.5~ D5:.5~ | F#5:1.5 D5:.5~ B4:2~ | C5:1 B4:.5~ A4:.5~ G4:2~ | A4:3~ r:1 |'
    H2 = 'r:.5 G4:.5 B4:.5~ D5:.5~ E5:1~ G5:1~ | G5:1 D5:1.5~ D#5:.5~ B4:1~ | r:.5 B4:.5 E5:.5~ F#5:.5~ G5:1.5~ B5?:.5 | A5:1 F5:1~ E5:1~ B4:1~ | D5:.5 E5:.5~ G5:1.5~ E5:.5~ D5:.5~ B4:.5~ | D5:1 F#5:1~ G#5:1~ G5:1~ | E5:1.5 C5:.5~ B4:1~ A4:1~ | B4:3~ r:1 |'.replace('B5?:.5', 'A5:.5')
    s.mel('erhu', i, H1, .55, swell=2); s.mel('erhu', a2, H2, .6, swell=2.5)
    s.mel('erhu', b, 'A4:1.5 C5:.5~ E5:2~ | G5:1.5 E5:.5~ C5:2~ | D5:1 F5:1~ A5:1.5^ F5:.5~ | E5:3 r:1 | A4:1 C5:1~ E5:1~ F#5:1~ | D5:1.5 A4:.5~ G4:2~ | B4:1 D5:1~ G5:1.5^ F#5:.5~ | F#5:2 C#5:2~', .66, swell=3)
    s.mel('vib', a3, 'r:4 | r:4 | r:4 | r:4', .4); improv(s, 'ep2', a3, so - 3, .55, 67, 88, 76, dens=.6, chrom=.25, trip=.12, phrase=(2, 4)); s.mel('erhu', so - 4, 'r:2 B4:.5 D5:.5~ G5:1~', .5, swell=2)
    s.mel('erhu', so, H1.rsplit('|', 2)[0] + '| {.9} A4:2~ F#4:2~', .62, swell=2.5); s.mel('erhu', a4, '{.8} r:1 B4:.5 D5:.5~ E5:2~ | D5:1 B4:1~ G4:2~ | {.65} B4:4~ | r:4', .5, swell=2)
    C = [[(0, 2.4, 1), (2.5, 1.3, .75)], [(0, 1.8, .9), (1.5, .4, .6), (2, 1.9, .8)]]; comp(s, 'ep', 0, z - 4, C, .5, 52, 69, 4, strum=.008); s.chordn('ep', z - 4, 4, [52, 59, 62, 66, 67], .42, .04)
    for x, d, c in s.span(i, z - 4):
        r = up(c.b, 28); f = up((c.r + (c.t[2] if len(c.t) > 3 else 7)) % 12, 31); s.n('bass', x, 1.3, r, .66)
        if d >= 4: s.n('bass', x + 1.5, .5, r, .5); s.n('bass', x + 2.5, .9, f, .58); s.n('bass', x + 3.5, .45, r + 12 if r < 38 else f, .45)
        else: s.n('bass', x + 1.5, .45, f, .5)
    s.n('bass', z - 4, 4, 28, .55)
    # zither: falling figures at the ends of phrases, two dynamics
    for q in (12, a2 - 4, b - 4, b + 12, a3 - 4, so - 4, a4 - 4, z - 4): [s.n('tr', q + (2 if q != z - 4 else 0) + k * .125, 1.5, m, .5 - .02 * k) for k, m in enumerate((83, 79, 76, 74, 71, 67, 64))]
    for x in np.arange(b, a3, 2): c = s.ch(x); L = tones(c, 52, 6); [s.n('tr', x + k * .5, 1.2, L[2 + k], .4) for k in range(3)]
    x = i; k = 0
    while x < z - 4:
        for h, w in ((0, .85), (2.5, .7)) if k % 2 == 0 else ((0, .8), (1.5, .45), (2.5, .72)): s.d('kick', x + h, w)
        for h in (1, 3): s.d('rim', x + h + .02, .6, .08); s.d('tap', x + h + .02, .72, 0)
        for h in range(8): s.d('hat', x + h * .5, (.5 if h % 2 == 0 else .3) * (1 + .15 * (h == 6)), -.25)
        if k % 4 == 3: s.d('tap', x + 3.5, .35, .05); s.d('hathalf', x + 3.5, .35, -.25)
        if k % 8 == 0: s.d('ride', x, .35, .3)
        x += 4; k += 1
    s.vinyl = .8; s.tempo = [(0, .98), (i, 1), (z - 6, .97), (z, .8)]
    return s
