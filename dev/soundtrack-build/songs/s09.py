from parts import *
def make():
    # Rain on a Tin Roof: a waltz with drops in it
    s = Song('09-tin-roof', 122, meter=3, rub=.035, target=-17, tail=6)
    H = {'chamber': .3}; s.track('rh', 'piano', lu=-1, send=H, **PNO); s.track('lh', 'piano', lu=-6, send=H, **PNO); s.track('cl', 'clarinet', lu=0, pan=.18, eq=[('hp', 140)], send={'chamber': .35}, vib=6); s.track('vc', 'cello', lu=-3, pan=-.18, send={'chamber': .35})
    s.track('piz', 'vlnpizz', lu=-13, pan=.35, send={'plate': .5}); s.track('glk', 'vibes', lu=-12, pan=-.35, width=.6, send={'plate': .4}); s.track('v1', 'vns', lu=-11, pan=.1, send={'hall': .35}); s.track('bass', 'bass', lu=-8, eq=[('hp', 35)], send={'chamber': .15})
    A = 'Fmaj7 | Am7 | Dm7 | Bbmaj7 | Gm7 | C7 | Am7 | D7b9 | Gm7 | Bbm6 | F/A | Abdim7 | Gm7 | C7sus4 | '; B = 'Dm | A7/C# | Dm7/C | Bm7b5 | Bbmaj7 | F/A | Gm7 | A7 | Dm | G7 | Cmaj7 | Fmaj7 | Bbmaj7 | Gm7 | C7sus4 | C7b9'
    i = s.chords(0, 'Fmaj7 | Bbmaj7 | Fmaj7 | Bbmaj7'); a2 = s.chords(i, A + 'Fmaj7 | C7'); b = s.chords(a2, A + 'Fmaj7 | A7'); a3 = s.chords(b, B); cd = s.chords(a3, A + 'Fmaj7 | Bbm6'); z = s.chords(cd, 'Fmaj7 | Bbm6 | Fmaj7 | Bbm6 | Gm7 | C7sus4 | F6 | F6')
    M = 'A4:2 C5:1 | E5:3 | D5:1.5 E5:.5 F5:1 | D5:3 | Bb4:2 D5:1 | G5:2 E5:1 | C5:2 E5:1 | F#5:2 Eb5:1 | D5:3 | Db5:2 F5:1 | C5:2 A4:1 | B4:2 D5:1 | Bb4:2 A4:1 | G4:2 F4:1 |'
    s.mel('rh', i, M + 'A4:3 | r:3', .52); s.mel('cl', a2, M.replace('C5:2 A4:1 | B4:2 D5:1', 'C5:1 F5:1 A5:1 | B5:2 F5:1') + 'A4:3 | r:3', .55, leg=True, swell=2.5)
    s.mel('vc', a2, 'r:3 | r:2 E3:1 | F3:3 | A3:2 F3:1 | G3:3 | Bb3:2 G3:1 | E3:3 | C4:3 | Bb3:3 | G3:3 | A3:2 C4:1 | D4:3 | Bb3:2 G3:1 | F3:3 | E3:3 | C#4:3', .48, leg=True, swell=3)
    BM = 'F4:2 E4:1 | E4:2 C#4:1 | D4:2 A3:1 | D4:1 F4:1 A4:1 | A4:2 F4:1 | C4:3 | Bb3:1 D4:1 F4:1 | E4:3 | F4:2 D4:1 | B3:1 D4:1 F4:1 | E4:2 G4:1 | A4:3 | F4:2 D4:1 | Bb3:2 D4:1 | C4:2 F4:1 | E4:1 Db4:1 Bb3:1'
    s.mel('vc', b, BM, .62, leg=True, swell=3); s.mel('rh', b, 'r:1 A5:1 D6:1 | r:1 A5:1 G5:1 | r:1 A5:1 F5:1 | r:3 | r:1 D6:1 A5:1 | r:1 A5:1 C6:1 | r:3 | r:1 C#6:1 G5:1 | r:1 A5:1 D6:1 | r:1 F6:1 B5:1 | r:1 B5:1 G5:1 | r:1 C6:1 E6:1 | r:1 D6:1 A5:1 | r:1 F5:1 Bb5:1 | r:3 | r:3', .38)
    s.mel('cl', b + 24, 'A4:3 | G4:3 | G4:3 | C5:2 E5:1 | D5:3 | D5:2 Bb4:1 | F4:3 | r:3', .4, leg=True, swell=3)
    s.mel('rh', a3, M + 'A4:2 C5:1 | Db5:3', .6, tp=12); s.mel('cl', a3, M + 'A4:2 C5:1 | Db5:3', .58, leg=True, swell=2.5); s.mel('vc', a3, 'F3:3 | G3:3 | A3:2 F3:1 | F3:3 | G3:2 Bb3:1 | E4:3 | E4:2 C4:1 | A3:3 | Bb3:3 | G3:2 Bb3:1 | C4:3 | F3:3 | Bb3:2 D4:1 | F3:2 G3:1 | E3:3 | F3:3', .55, leg=True, swell=3)
    s.mel('rh', cd, 'A5:3 | G5:2 F5:1 | C5:3 | Db5:2 F5:1 | D5:2 Bb4:1 | G4:3 | {.8} A4:3 | (A4 D5 A5):3', .4)
    for x, d, c in s.span(0, z):
        L = tones(c, 34, 5); v = .3 if x < a2 or x >= cd else .38; s.n('lh', x, 3, L[0], v * 1.2); s.n('lh', x + 1, 2, L[2], v); s.n('lh', x + 2, 1, L[3], v * .95)
        if a2 <= x < cd: s.n('bass', x, 2.6, up(c.b, 28), .5)
    pad(s, ['v1', 'v1', 'v1'], b, cd, .42, 58, 76, swell=2)
    r = s.r; x = 0
    while x < z - 3:   # drops: pizzicato and vibes, chord tones only, thinning and thickening like a shower
        w = .5 + .5 * np.sin(x / 34); c = s.ch(x)
        if r.random() < .25 + .35 * w: s.n('piz' if r.random() < .6 else 'glk', x + r.choice([0, .5, .25, .75]), 1, up(int(r.choice(c.pcs)), 76 if r.random() < .6 else 70), .25 + .25 * r.random())
        x += 1
    s.rain = .9; s.tempo = [(0, .93), (i, .98), (b, 1.04), (a3, 1.02), (cd, .95), (z - 8, .85), (z, .6)]
    return s
