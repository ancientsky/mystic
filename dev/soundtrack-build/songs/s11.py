from parts import *
def make():
    # Soy Milk at Dawn: upright piano, clarinet, a guitar and someone's good mood
    s = Song('11-soy-milk', 112, swing=.6, target=-15.5, tail=4)
    R = {'studio': .35}; s.track('cl', 'clarinet', lu=0, pan=.12, eq=[('hp', 150), ('high', 5000, 2)], send=R, vib=8, push=.01); s.track('vln', 'violin', lu=-2, pan=.3, eq=[('hp', 180), ('peak', 2800, -2, 1)], send={'studio': .3, 'plate': .1}); s.track('pno', 'upright', lu=-4, pan=-.2, width=.6, send=R, jit=.006)
    s.track('rh', 'upright', lu=-2.5, pan=-.1, width=.6, send=R); s.track('gtr', 'nylon', lu=-8, pan=.4, eq=[('low', 140, -3)], send=R); s.track('bass', 'bass', lu=-4.5, eq=[('hp', 38), ('peak', 300, -2, 1)], send={'studio': .1}); s.drums(-11, send=R)
    A = 'C6 | E7 | Am7 | C7 | F6 | F#dim7 | C/G | A7 | D7 | G7 | Em7 A7 | Dm7 G7 | C6 | F6 Fm6 | C/G G7 | '; B = 'Fmaj7 | Em7 | Dm7 G7 | Cmaj7 | F6 | Em7 A7 | D7 | G7sus4 G7'
    i = s.chords(0, 'C6 | A7 | Dm7 G7 | C6 G7'); a2 = s.chords(i, A + 'C6 G7'); b = s.chords(a2, A + 'C6'); a3 = s.chords(b, B); z = s.chords(a3, A + 'C6 A7 | Dm7 G7 | Em7 A7 | Dm7 G7 | C6')
    M = 'r:1 G4:.5 A4:.5~ C5:1~ E5:1~ | D5:1.5 B4:.5~ G#4:2~ | r:1 A4:.5 B4:.5~ C5:1~ E5:1~ | G5:1.5^ E5:.5~ Bb4:2~ | A4:1 C5:1~ F5:1.5~ E5:.5~ | D#5:1 C5:1~ A4:2~ | G4:.5 C5:.5~ E5:1~ G5:1.5~ E5:.5~ | C#5:2~ r:.5 A4:.5 C#5:.5~ E5:.5~ | F#5:1.5 E5:.5~ D5:1~ C5:1~ | B4:1 D5:1~ F5:1.5~ E5:.5~ | D5:1 B4:1~ C#5:1~ E5:1~ | F5:1. D5:1. B4:1. G4:1. | E5:1.5 D5:.5~ C5:1~ A4:1~ | C5:1 A4:1~ Ab4:1~ F5:1~ | E5:1 C5:1~ D5:1~ B4:1~ | '
    s.mel('rh', 0, "(E5 C6):.5' A5:.5 G5:1 E5:1 C5:1 | (C#5 A5):.5' G5:.5 E5:1 C#5:1 A4:1 | F5:.5 E5:.5 D5:1 B4:1 G4:1 | C5:1. (E5 G5 C6):1. r:2", .55)
    s.mel('cl', i, M + 'C5:3 r:1', .58, swell=1.5); s.mel('cl', a2, M + 'C5:3 r:1', .6, tp=0, swell=1.5); s.mel('vln', a2, 'E5:4 | D5:4 | C5:2 E5:2 | E5:4 | F5:3 A5:1 | A5:2 F#5:2 | E5:4 | C#5:2 E5:2 | F#5:4 | F5:3 D5:1 | G5:2 E5:2 | A5:1. F5:1. D5:1. B4:1. | G5:4 | A5:2 Ab5:2 | G5:2 F5:2 | E5:3 r:1', .42, swell=3)
    s.mel('vln', b, "A5:2 G5:1~ E5:1~ | G5:3~ r:1 | F5:1 D5:1~ B4:1~ D5:1~ | E5:3~ r:1 | A4:1 C5:1~ F5:1~ A5:1~ | G5:1 E5:1~ C#5:1~ E5:1~ | F#5:1.5 D5:.5~ A4:1~ C5:1~ | C5:2~ D5:2~", .62, swell=2)
    s.mel('rh', b, 'r:2.5 C6:.5 A5:.5 F5:.5 | r:.5 B5:.5 G5:.5 E5:.5 D5:1 r:1 | r:4 | r:1 G5:.5 B5:.5 D6:1 B5:1 | r:4 | r:4 | r:2 F#5:.5 A5:.5 C6:.5 A5:.5 | r:4', .5)
    s.mel('cl', a3, M + 'C5:1 E5:1~ G5:1~ E5:1~ | F5:1 D5:1~ B4:1~ D5:1~ | G5:1 E5:1~ C#5:1~ A4:1~ | D5:1. F5:1. B4:1. D5:1. | C5:2.5~ r:1.5', .64, swell=1.5); s.mel('vln', a3, M + 'C5:1 E5:1~ G5:1~ E5:1~ | F5:1 D5:1~ B4:1~ D5:1~ | G5:1 E5:1~ C#5:1~ A4:1~ | D5:1. F5:1. B4:1. D5:1. | C5:2.5~ r:1.5', .5, tp=12 if False else 0, gain=-2)
    prev = None
    for x in np.arange(4, z - 4, 1):   # stride
        c = s.ch(x); k = int(x) % 4; prev = s.voice(c, 53, 67, prev, 3, True) if k % 2 else prev
        if k % 2 == 0: r = up(c.b if k == 0 or s.ch(x - 1) is not c else (c.r + (c.t[2] if len(c.t) > 2 else 7)) % 12, 33); s.chordn('pno', x, .6, [r, r + 12], .5)
        else: s.chordn('pno', x, .3, prev, .46, .003)
        c = s.ch(x); g = s.voice(c, 50, 64, None, 4, True); s.chordn('gtr', x, .45 if k % 2 == 0 else .22, g, .5 if k % 2 else .4, .008)
    s.walk('bass', 4, a2, .6, two=True); s.walk('bass', a2, z - 4, .62, two=False)
    for x in np.arange(a2, z - 4, 1):
        s.brush(x, .95, .4, 2, .05); 
        if x % 2 == 1: s.d('tap', x, .36, .05); s.d('foot', x, .4, -.3)
        if x % 1 == 0 and x >= b: s.d('hat', x + .5, .25, -.25)
    s.chordn('pno', z - 4, .5, [36, 48], .6); s.chordn('pno', z - 3, .4, [55, 60, 64, 69], .5); s.mel('rh', z - 4, 'r:2 (E6 G6 C7):.5. r:1.5', .55, lint=False); s.n('bass', z - 4, 1.5, 36, .65); s.n('bass', z - 2, 1, 24, .6); s.d('tri', z - 2, .6, .3)
    s.tempo = [(0, 1), (z - 8, 1), (z - 4, .92), (z, .9)]
    return s
