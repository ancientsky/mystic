from parts import *
def make():
    # Mist over Baguio: a waltz in the manner of the kundiman, which starts in the minor and is let into the major.
    s = Song('24-baguio-mist', 92, meter=3, target=-17, tail=6, rub=.04, warm=.08)
    C = {'chamber': .3}; s.track('mel', 'nylon', lu=0, pan=.06, eq=[('low', 150, -2)], send=C, jit=.009); s.track('acc', 'nylon', lu=-5, pan=-.28, eq=[('low', 140, -2)], send=C, jit=.009); s.track('steel', 'steel', lu=-10, pan=.35, eq=[('hp', 160)], send=C); s.track('vln', 'violin', lu=0, pan=.14, eq=[('hp', 180), ('peak', 2800, -2.5, 1)], send={'chamber': .2, 'hall': .15}); s.track('fl', 'flute', lu=-3, pan=-.1, send={'hall': .3}); s.track('vc', 'cello', lu=-5, pan=-.1, send=C); strings(s, -9, .35); s.track('bs', 'bass', lu=-7, eq=[('hp', 35)], send={'chamber': .15}); s.drums(-18, send={'hall': .4})
    A = 'Dm | Dm/C | Bbmaj7 | A7 | Gm | Dm/F | E7 | A7 | Dm | D7/F# | Gm | Em7b5 | Dm/A | Bbmaj7 A7:1 | Dm | A7'.replace('Bbmaj7 A7:1', 'Bbmaj7:2 A7:1'); B = 'D | D/C# | Bm | F#m | G | D/F# | E7 | A7 | D | D7 | G | Gm | D/A | A7 | D | D'
    i = s.chords(0, 'Dm | Bbmaj7 | Gm | A7'); b = s.chords(i, A); a2 = s.chords(b, B); b2 = s.chords(a2, A); cd = s.chords(b2, B); z = s.chords(cd, 'G | Gm | D | D | D | D')
    M = 'A4:1 D5:1 F5:1 | E5:1.5 D5:.5 A4:1 | Bb4:1 D5:1 F5:1 | E5:2 C#5:1 | D5:1 G5:1 F5:.5 D5:.5 | F5:1.5 E5:.5 D5:1 | B4:1 E5:1 G#4:1 | A4:2 r:1 | A4:1 D5:1 F5:1 | A5:1.5 F#5:.5 C5:1 | Bb4:1 D5:1 G5:1 | Bb5:1.5 A5:.5 G5:1 | F5:1 E5:.5 D5:.5 A4:1 | Bb4:1 D5:1 C#5:1 | D5:3 | E5:1 G5:1 E5:1'
    N = 'F#5:2 E5:.5 D5:.5 | C#5:1 F#5:1 A5:1 | B5:2 A5:.5~ F#5:.5~ | A5:2 C#5:1 | D5:1 G5:1 B5:1 | A5:1.5 F#5:.5~ D5:1 | E5:1 G#5:1 B5:1 | A5:2 E5:1 | F#5:2 E5:.5 D5:.5 | C5:1 F#5:1 A5:1 | B5:1 D6:1 B5:1 | Bb5:1.5 A5:.5~ G5:1 | F#5:1 A5:1 D5:1 | E5:1 G5:1 C#5:1 | D5:3~ | '
    s.mel('mel', i, M, .58); s.mel('vln', b, N + 'r:3', .58, swell=2.5); s.mel('mel', a2, M, .5, lint=False); s.mel('fl', a2, M.rsplit('|', 1)[0] + '| r:3', .52, swell=2); s.mel('vln', a2 + 24, 'F4:3 | A4:2 F#4:1~ | G4:3 | Bb4:3 | A4:3 | F4:2 G4:1~ | F4:3 | G4:2 C#5:1~', .42, swell=2)
    s.mel('vln', b2, N + 'r:3', .66, swell=2.5); s.mel('fl', b2, N + 'r:3', .5, swell=2.5, lint=False); s.mel('vc', b2, 'D4:3 | C#4:3 | B3:3 | A3:2 F#3:1~ | G3:3 | A3:3 | B3:2 G#3:1~ | A3:3 | D4:3 | C4:3 | B3:3 | Bb3:3 | A3:3 | G3:3 | F#3:3~ | D3:3', .5, swell=2)
    s.mel('mel', cd, 'B4:1 D5:1 G5:1 | Bb4:1 D5:1 G5:1 | F#5:3 | A4:1 D5:1 E5:1 | {.85} F#5:3 | (D4 A4 D5 F#5):3', .46); s.mel('vln', cd, 'B5:3 | Bb5:3~ | A5:6~', .4, swell=2)
    def wz(a, e, v):
        pv = None; k = 0
        for x in np.arange(a, e, 3):
            c = s.ch(x); r = up(c.b, 40); s.n('acc', x, 2.6, r, v * 1.25); s.n('bs', x, 2.4, up(c.b, 28), v * 1.15) if a >= b else 0
            for h in (1, 2): c = s.ch(x + h); pv = s.voice(c, 50, 64, pv, 3, True); s.chordn('acc', x + h, .9, pv, v * (.9 if h == 1 else .8), .012)
            if k % 4 == 3: s.n('acc', x + 2.5, .5, up(s.ch(x + 3).b, 40) + 2 if s.ch(x + 3) else r, v * .7)
            k += 1
    wz(0, b, .46); wz(b, z - 3, .5); arp(s, 'steel', b, a2, [None, 2, 3, 4, 3, 2], .45, 45); arp(s, 'steel', b2, cd, [None, 2, 3, 4, 3, 2], .5, 45); s.chordn('acc', z - 3, 3, [38, 45, 50, 54], .4, .04)
    sect(s, b + 24, a2, .36, 55, 72, swell=2.5); sect(s, a2 + 24, b2, .34, 53, 69, swell=2.5); sect(s, b2, cd, .5, 55, 73, swell=2.5); sect(s, cd, z, .34, 55, 72, swell=2)
    for q in (b, b2, cd): s.d('tree', q - 2, .4, .3)
    groove(s, b2, cd, {'tri': 'x.....', 'cajons': '..-.-.'}, .45, {'tri': .35})
    s.tempo = [(0, .92), (i, 1), (b, 1.08), (a2, 1.0), (b2, 1.12), (cd, 1.0), (z - 6, .85), (z, .6)]
    return s
