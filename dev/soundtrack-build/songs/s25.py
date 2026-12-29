from parts import *
def make():
    # Kopi, Less Sugar: jazz waltz for a corner table. Three beats, two of them spent stirring.
    s = Song('25-kopi', 158, meter=3, swing=.62, target=-15.5, tail=5)
    s.track('vib', 'vibes', lu=0, pan=.18, width=.7, send={'club': .3}, push=.01); s.track('cl', 'clarinet', lu=-1, pan=-.12, send={'club': .3}, push=.015); s.track('pno', 'piano', lu=-6, pan=-.1, send={'club': .3}, **PNO); s.track('solo', 'piano', lu=-1.5, pan=-.05, send={'club': .3}, push=.01, **PNO); s.track('bass', 'bass', lu=-3.5, eq=[('hp', 35), ('peak', 90, 1.5, 1), ('peak', 300, -2, 1)], send={'club': .1}); s.drums(-8.5, send={'club': .3})
    A = 'Fmaj9 | Dm9 | Gm9 | C13 | Am7 | D7b9 | Gm9 | C13 | Fmaj9 | F13 | Bbmaj7 | Bbm6 | Am7 | D7b9 | Gm9:1.5 C13:1.5 | '; B = 'Bbmaj7 | Bbm6 | Am7 | D7b9 | Gm9 | Em7b5 | A7b9 | Dm9 | Bm7b5 | Bbm6 | Am7 | Abmaj7 | Gm9 | Gm9 | C7sus4 | C7b9'
    i = s.chords(0, 'Fmaj9 | Dm9 | Gm9 | C13', 2); a2 = s.chords(i, A + 'Fmaj9'); b = s.chords(a2, A + 'Fmaj9'); so = s.chords(b, B); s2 = s.chords(so, A + 'Fmaj9'); a3 = s.chords(s2, A + 'C13'); cd = s.chords(a3, A + 'D7b9'); z = s.chords(cd, 'Gm9 | C13 | Am7 | D7b9 | Gm9 | C7b9 | Fmaj9 | Ebmaj9 | Dbmaj9 | Gbmaj7#11 | Fmaj9 | Fmaj9')
    M = "A5:1.5 G5:.5~ E5:1 | F5:1 C5:2~ | r:.5 Bb4:.5 D5:.5 F5:.5 A5:.5 G5:.5 | E5:1.5 D5:1.5~ | G5:1.5 E5:.5~ C5:1 | Eb5:1 F#5:2~ | r:.5 G5:.5 A5:.5 Bb5:.5 D6:.5 Bb5:.5 | A5:3 | A5:1.5 G5:.5~ E5:1 | Eb5:1 D5:2~ | r:.5 D5:.5 F5:.5 A5:.5 C6:.5 A5:.5 | G5:1.5 F5:1.5~ | E5:1 G5:1 C6:1 | Bb5:.5 A5:.5 F#5:1 Eb5:1 | D5:1.5 E5:1.5 | "
    s.mel('vib', i, M + 'F5:3', .58); s.mel('vib', a2, M + 'F5:3', .6); s.mel('cl', a2, 'A4:3 | F4:3 | D4:3 | E4:3 | G4:3 | F#4:3 | Bb4:3 | E4:3 | C5:3 | A4:3 | F4:3 | Db5:3 | C5:3 | A4:3 | Bb4:3 | A4:3', .45, swell=2)
    s.mel('cl', b, 'D5:3~ | Db5:2 F5:1~ | E5:2 C5:1~ | A4:3 | Bb4:1 D5:1~ F5:1~ | G5:2 E5:1~ | C#5:2 E5:1~ | F5:3 | D5:1 F5:1~ A5:1~ | G5:2 F5:1~ | E5:1 G5:1~ C5:1~ | Eb5:3 | D5:3~ | Bb4:1 D5:1~ G5:1~ | F5:3 | E5:2 Db5:1~', .6, swell=2.5); s.mel('vib', b, 'r:3 | r:1 G5:1 Db6:1 | r:3 | r:1 F#5:1 C6:1 | r:3 | r:1 G5:1 D6:1 | r:3 | r:1 A5:1 F5:1 | r:3 | r:1 Bb5:1 Db6:1 | r:3 | r:1 G5:1 C6:1 | r:3 | r:3 | r:1 Bb5:1 G5:1 | r:3', .42)
    improv(s, 'vib', so, s2 - 2, .62, 65, 88, 77, dens=.85, chrom=.35, trip=.1); improv(s, 'solo', s2, a3 - 2, .58, 67, 91, 74, dens=.85, chrom=.4, trip=.12)
    s.mel('vib', a3, M + 'F#5:3', .64); s.mel('cl', a3, M + 'F#5:3', .5, tp=-12, swell=1.5)
    T = 'r:.5 G5:.5 A5:.5 Bb5:.5 D6:.5 Bb5:.5 | A5:3 | r:.5 E5:.5 G5:.5 A5:.5 C6:.5 A5:.5 | F#5:3 | D5:1.5 G5:1.5 | E5:1.5 Db5:1.5 | C5:3 | r:.5 Bb4:.5 D5:.5 F5:.5 G5:1 | r:.5 Ab4:.5 C5:.5 Eb5:.5 F5:1 | r:.5 Bb4:.5 Db5:.5 F5:.5 C6:1 | A5:3~ | r:3'
    s.mel('vib', cd, T, .58); s.mel('cl', cd, T, .45, tp=-12, swell=1.5, lint=False)
    C1 = [[(0, 1.3, .9), (1.5, .4, .8)], [(1, .5, .8), (2.5, .5, .9)], [(0, 2, .9)], [(.5, .4, .7), (1.5, 1.2, .9)]]; comp(s, 'pno', 0, s2, C1, .42, 52, 68, 4, strum=.006); comp(s, 'pno', s2, a3, [[(0, 1.2, .8)], [(1.5, 1, .8)]], .34, 48, 62, 3); comp(s, 'pno', a3, z - 6, C1, .46, 52, 68, 4, strum=.006); s.chordn('pno', z - 6, 6, [41, 52, 57, 60, 67], .42, .04)
    # bass: in one, then walking for the solos
    for x, d, c in s.span(0, z - 6):
        if so <= x < a3 and d == 3: continue
        r = up(c.b, 28); s.n('bass', x, min(d, 1.9) * .96, r, .6)
        if d == 3 and s.r.random() < .75: s.n('bass', x + 2, .9, up((c.r + c.t[2]) % 12, 31), .5)
    s.walk('bass', so, a3, .6); s.n('bass', z - 6, 5, 29, .6)
    for x in np.arange(6, z - 6, 3):
        v = .5 if x < so else .6
        for h, w in ((0, .95), (1, .75), (1.5, .55), (2, .7)): s.d('ride' if x >= b else 'flatride', x + h, v * w * .9, .3)
        for k in range(3): s.brush(x + k, .98, v * .6, 2, .05 * (k - 1), .4)
        s.d('foot', x + 1, v * .7, -.3); s.d('kick', x, v * .4)
        if s.r.random() < .5: s.d('tap', x + s.r.choice([1.5, 2, 2.5]), v * .55, .05)
    for q in (i, b, so, s2, a3): s.d('splash', q, .3, -.2)
    s.d('ride', z - 6, .4, .3); s.tempo = [(0, 1), (cd + 15, 1), (z - 6, .82), (z, .6)]
    return s
