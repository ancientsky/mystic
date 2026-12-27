from parts import *
def make():
    # Mosquito Swing: Hot-club quintet against a single Aedes
    s = Song('07-mosquito', 206, swing=.6, target=-15, tail=2.5)
    R = {'studio': .35}; s.track('vln', 'violin', lu=0, pan=.18, eq=[('hp', 180), ('peak', 2600, -2, 1), ('high', 7000, 2)], send={'studio': .3, 'plate': .06}, jit=.006, att=.015, skip=.035); s.track('g1', 'arch', lu=-1.5, pan=-.12, eq=[('hp', 130), ('peak', 2500, 2.5, 1), ('high', 6000, 2)], send=R, jit=.005)
    s.track('g2', 'arch', lu=-6, pan=-.5, eq=[('hp', 120), ('high', 5000, 2)], send=R, jit=.004); s.track('g3', 'arch', lu=-7.5, pan=.5, eq=[('hp', 140), ('high', 5000, 1)], send=R, jit=.006); s.track('bass', 'bass', lu=-5, eq=[('hp', 40), ('peak', 250, -2, 1)], send={'studio': .12}, jit=.004); s.track('cl', 'clarinet', lu=-3, pan=.3, send=R, jit=.006); s.drums(-10, send=R)
    A1 = 'Dm6 | Dm6 | Gm6 | Gm6 | E7 | A7 | Dm6 | Bb7 A7 | '; A2 = 'Dm6 | Dm6 | Gm6 | Gm6 | E7 | A7 | Dm6 | Dm6 | '; B = 'D7 | D7 | Gm6 | Gm6 | C7 | C7 | F6 | A7 | '; F = A1 + A2 + B + A2
    i = s.chords(0, 'Dm6 | Dm6 | E7 A7 | Dm6'); c2 = s.chords(i, F); c3 = s.chords(c2, F); c4 = s.chords(c3, B + A2 + A1 + A2); e = s.chords(c4, 'E7 | A7 | Dm6 | Dm6 | E7 | A7 | Dm6 | Dm6 | Dm6 | Dm6 | Dm6')
    H = "r:.5 A4:.5 D5:.5 F5:.5 A5:1' G#5:.5 A5:.5 | B5:.5 A5:.5 F5:.5 D5:.5 B4:1.5 r:.5 | r:.5 G4:.5 Bb4:.5 D5:.5 G5:1' F#5:.5 G5:.5 | Bb5:.5 A5:.5 G5:.5 E5:.5 D5:1.5 r:.5 | E5:.5 G#5:.5 B5:.5 D6:.5 C6:.5 B5:.5 G#5:.5 E5:.5 | C#5:.5 E5:.5 G5:.5 Bb5:.5 A5:.5 G5:.5 E5:.5 C#5:.5 | D5:1' F5:.5 A5:1' F5:.5 D5:1 |"
    h1 = H + "Bb5:.5 F5:.5 D5:.5 Bb4:.5 A4:.5 C#5:.5 E5:.5 G5:.5 |"; h2 = H + "D5:1.5. r:2.5 |"
    b = "F#5:1.5' A5:.5 C6:1 A5:1 | F#5:1 Eb5:1 D5:2 | r:.5 D5:.5 G5:.5 Bb5:.5 D6:1' Bb5:1 | G5:3 r:1 | E5:1.5' G5:.5 Bb5:1 G5:1 | E5:1 Db5:1 C5:2 | r:.5 C5:.5 F5:.5 A5:.5 C6:1' A5:1 | G5:.5 E5:.5 C#5:.5 A4:.5 G4:.5 Bb4:.5 C#5:.5 E5:.5 |"
    s.mel('g1', 8, "D5:.5 C#5:.5 D5:.5 E5:.5 F5:.5 E5:.5 G5:.5 E5:.5 | A5:1' r:1 (A4 D5):.5' r:1.5", .6)
    s.mel('vln', i, h1 + h2 + b + h2, .62); s.mel('g1', i + 32, h2 + b + h2, .55, tp=-12); 
    improv(s, 'g1', c2, c3 - 2, .66, 57, 86, 69, dens=.94, chrom=.5, trip=.13, phrase=(3, 5), dec=.8)
    improv(s, 'vln', c3, c3 + 62, .62, 62, 88, 74, dens=.78, chrom=.4, trip=.1, vib=0); s.mel('cl', c2 + 64, 'F#4:4 | A4:4 | Bb4:4 | G4:4 | E4:4 | G4:4 | A4:4 | G4:4', .4, swell=3)
    s.mel('vln', c3 + 64, h1 + h2, .68); s.mel('cl', c3 + 64, h1 + h2, .55, tp=-12); s.mel('g1', c3 + 64, h1 + h2, .55, tp=-12)
    T = "E5:.5 G#5:.5 B5:.5 D6:.5 C6:.5 B5:.5 G#5:.5 E5:.5 | C#5:.5 E5:.5 G5:.5 Bb5:.5 A5:.5 G5:.5 E5:.5 C#5:.5 | D5:1' F5:.5 A5:1' F5:.5 D5:1 | r:4 |"
    s.mel('vln', c4, T + T + "D5:.5.' r:3.5", .7); s.mel('g1', c4, T + T + "(D4 A4 D5):.5.' r:3.5", .62, tp=0)
    pompe(s, 'g2', i, c4 + 32, .62); pompe(s, 'g3', i + 128, c4 + 32, .55, 50, 67, up_=False); s.chordn('g2', c4 + 32, .4, [50, 57, 62, 65, 71], .8, .01)
    pompe(s, 'g2', 0, i, .5); s.walk('bass', 0, i + 64, .62, two=True); s.walk('bass', i + 64, c4 + 32, .66); s.n('bass', c4 + 32, .8, 38, .8)
    for q in np.arange(i, c4 + 32, 1):
        if q % 2 == 1: s.d('tap', q, .32, .1)
        s.brush(q, .9, .35, 3, .05)
    # the last survivor circles the microphone, and then
    y = c4 + 36; q = 0; r = s.r
    while q < 5.4: s.n('vln', y + q, .16, 98 + int(round(2 * np.sin(q * 2.2))) + (1 if int(q * 8) % 2 else 0), .2 + .1 * np.sin(np.pi * q / 5.4), att=.01, skip=.05); q += .125
    s.d('dig', y + 6, 1, 0, 5); s.d('rim', y + 6, .9, 0, 2); s.d('tap', y + 6, 1, 0, 3)
    s.lint = [l for l in s.lint if l[0] != 'cl']; return s
