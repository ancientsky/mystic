from parts import *
def make():
    # For Those Who Did Not Come Back: strings, one cello, one violin
    s = Song('14-not-back', 52, rub=.05, target=-19, warm=.05, tail=8)
    H = {'hall': .4}; s.track('cel', 'cello', lu=0, pan=-.12, eq=[('hp', 60)], send={'hall': .34}); s.track('vln', 'violin', lu=0, pan=.12, eq=[('hp', 180), ('peak', 2800, -2.5, 1)], send={'hall': .38})
    s.track('v1', 'vns', lu=-6, pan=.3, send=H, att=.25, rel=.8); s.track('v2', 'vns', lu=-8, pan=.1, send=H, att=.25, rel=.8); s.track('va', 'vas', lu=-7, pan=-.1, send=H, att=.25, rel=.8); s.track('vc', 'vcs', lu=-6, pan=-.3, send=H, att=.25, rel=.8); s.track('cb', 'bassarco', lu=-9, eq=[('hp', 32)], send=H, att=.3, rel=.8)
    A = 'Fm | Db/F | Bbm7 | C7sus4 C7 | Fm/Ab | Dbmaj7 | Bbm7 C7 | Fm'; B = 'Db | Ab/C | Bbm7 | Eb7sus4 Eb7 | Ab | Fm7 | Dbmaj7 | C7sus4 C7'
    i = s.chords(0, 'Fm | Fm'); b = s.chords(i, A); a2 = s.chords(b, B); cd = s.chords(a2, A); z = s.chords(cd, 'Dbmaj7 | Bbm7 | F5 | F5')
    s.mel('cel', i, 'C4:3 Db4:1~ | Db4:1 C4:1~ Ab3:2~ | Db4:2 F4:1~ Ab4:1~ | F4:2 E4:2~ | F4:1 G4:1~ Ab4:2~ | C5:2 Ab4:1~ F4:1~ | F4:1 Db4:1~ C4:1~ E4:1~ | F4:4~', .55, swell=4)
    s.mel('vln', b, 'F5:2 Ab5:2~ | C6:2 Bb5:1~ Ab5:1~ | F5:1 Ab5:1~ Db6:2~ | Ab5:2 G5:2~ | Eb5:1 Ab5:1~ C6:2~ | {1.1} C6:1 Eb6:1~ Ab6:2~ | {1.2} F6:3 Eb6:1~ | {1.05} F6:2 E6:2~', .62, swell=4)
    s.mel('cel', b, 'Ab3:4 | Eb4:4 | Db4:2 F4:2~ | Bb3:4 | C4:4 | Ab3:2 C4:2~ | F4:4 | G3:2 Bb3:2~', .42, swell=4)
    s.mel('vln', a2, 'C6:3 Db6:1~ | Db6:1 C6:1~ Ab5:2~ | Db6:2 F6:1~ Ab6:1~ | F6:2 E6:2~ | {.95} F6:1 Eb6:1~ C6:2~ | {.85} C6:2 Ab5:1~ F5:1~ | {.75} F5:1 Db5:1~ C5:1~ E5:1~ | {.7} F5:4~', .62, swell=4)
    s.mel('cel', a2, 'Ab3:2 C4:2 | F4:2 Db4:2~ | Bb3:4 | G3:2 Bb3:2~ | C4:4 | Ab3:4 | Db4:2 G3:2 | Ab3:4', .45, swell=4)
    s.mel('cel', cd, '{.8} C4:3 Ab3:1~ | {.7} F3:4~ | {.55} C4:4~ | r:4', .55, swell=3); s.mel('vln', cd + 4, 'r:2 F5:2 | {.8} C6:8~', .4, swell=3)
    p = None
    for x, d, c in s.span(0, z):
        k = .3 + .16 * np.sin(np.pi * min(1, x / z) ** 1.2); k *= 1.25 if b <= x < cd else 1; p = s.voice(c, 53, 72, p, 3, True) if c.q != '5' else [53, 60, 65]
        for tr, m in zip(('va', 'v2', 'v1'), p): s.n(tr, x, d + .15, m, k, swell=2)
        r = up(c.b, 36); s.n('vc', x, d + .15, r, k, swell=2); s.n('cb', x, d + .15, r - 12 if r - 12 >= 28 else r, k * .9)
    s.tempo = [(0, .9), (i, 1), (b, 1.06), (cd - 4, .95), (cd, .88), (z, .65)]
    return s
