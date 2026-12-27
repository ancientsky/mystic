from parts import *
def make():
    # Origin Unknown: three chords that share a note, bowed metal, and a distance
    s = Song('12-origin', 50, rub=.03, target=-20, warm=.05, tail=10)
    T = {'church': .5}; s.track('bow', 'vibesbow', lu=-3, width=1, send=T); s.track('pno', 'piano', lu=0, send={'church': .55}, **PNO); s.track('vc', 'vcs', lu=-6, send={'church': .35}, att=.8, rel=1.6); s.track('vn', 'vns', lu=-8, send={'church': .4}, att=1., rel=1.8)
    s.track('low', 'bassarco', lu=-6, eq=[('hp', 32)], send={'church': .2}, att=.5, rel=1.2); s.track('erhu', 'erhu', lu=-3, pan=.3, eq=[('hp', 200)], send={'church': .9}); s.track('cel', 'cello', lu=-3, pan=-.25, send={'church': .6}); s.drums(-14, eq=[('lp', 900)], send={'church': .9})
    H = 'Em9 | Em9 | Cm/Eb | Cm/Eb | Abm/Eb | Abm/Eb | Em9 | Bsus4'
    a = s.chords(0, H); b = s.chords(a, 'Em9 | Cmaj7/E | Cm/Eb | Abm/Eb | Abm | Fm/Ab | Cm/G | Bsus4'); c = s.chords(b, H); z = s.chords(c, 'Em9 | Cm/Eb | Abm/Eb | Em9 | Em9')
    s.mel('pno', 0, 'r:4 | r:1 B5:3 | r:4 | r:2 G5:.5 Eb5:1.5 | r:4 | r:1 B4:.5 Ab4:.5 Eb5:2 | r:4 | r:2 F#5:2', .4)
    s.mel('pno', a, 'B4:2 G4:2 | G4:1 C5:1 E5:2 | Eb5:2 C5:1 G4:1 | B4:4 | Eb5:1 Ab5:1 B5:2 | C6:3 Ab5:1 | G5:2 Eb5:1 C5:1 | F#4:4', .5)
    s.mel('erhu', b, 'r:2 E5:2 | B4:4~ | r:2 G5:1.5 Eb5:.5~ | C5:4~ | r:1 Eb5:1 B4:2~ | Ab4:4~ | r:2 G4:1 B4:1~ | F#4:4~', .5, swell=5)
    s.mel('cel', a + 16, 'Eb4:4 | C4:3 Ab3:1 | Eb3:2 G3:2 | F#3:4', .5, swell=5); s.mel('pno', b, 'r:4 | r:3 G6:.25 E6:.75 | r:4 | r:3 G6:.25 C6:.75 | r:4 | r:3 B5:.25 Eb6:.75 | r:4 | r:4', .3)
    s.mel('pno', c, 'E4:4 | r:2 G4:2 | r:2 B4:2 | r:4 | (E3 B3 F#4):4', .36)
    p = None
    for x, d, q in s.span(0, z):
        p = s.voice(q, 48, 66, p, 3, True); up_ = 1 + .5 * np.sin(np.pi * x / z)
        s.n('low', x, d + .4, up(q.b, 28), .36 * up_); [s.n('vc', x, d + .5, m, .34 * up_) for m in p[:2]]; s.n('vn', x + .5, d + .3, p[2] + 12, .34 * up_)
        if int(x / 4) % 2 == 0: s.n('bow', x + .5, 7, up(q.pcs[int(x / 8) % len(q.pcs)], 62), .5); s.n('bow', x + 3, 5, up(q.pcs[(int(x / 8) + 1) % len(q.pcs)], 69), .4)
    for x in np.arange(a, b + 32, 4): s.d('floor', x, .42); s.d('floor', x + .42, .28)   # a pulse someone else is counting
    s.lint = [l for l in s.lint if l[0] == 'x']; return s
