from parts import *
def make():
    # One Bed Apart: slow tango, bandoneon against muted strings
    s = Song('06-one-bed', 66, rub=.03, target=-17, tail=6)
    H = {'chamber': .3, 'hall': .08}; banset(s, 0, H, 0.); s.track('vln', 'violin', lu=-2, pan=.2, eq=[('hp', 180), ('peak', 2800, -2, 1)], send={'hall': .25}); s.track('vc', 'cello', lu=-4, pan=-.2, send={'hall': .25})
    s.track('v1', 'vns', lu=-10, pan=.2, send={'hall': .3}); s.track('v2', 'vas', lu=-10, pan=-.1, send={'hall': .3}); s.track('gtr', 'nylon', lu=-6, pan=-.3, send={'chamber': .3}); s.track('bass', 'bass', lu=-5, eq=[('hp', 35)], send={'chamber': .1})
    A = 'Gm | Gm/F | Ebmaj7 | D7b9 | '; b0 = s.chords(0, 'Gm | Ebmaj7 | Am7b5 | D7b9'); b1 = s.chords(b0, A + 'Cm7 | F7 | Bbmaj7 | D7b9'); b2 = s.chords(b1, A + 'Cm7 | Am7b5 D7b9 | Gm | G7b9'); b3 = s.chords(b2, 'Cm9 | F13 | Bbmaj7 | Ebmaj7 | Am7b5 | D7b9 | Gm9 | D7b9'); b4 = s.chords(b3, A + 'Cm7 | Am7b5 D7b9 | Gm | Gm'); z = s.chords(b4, 'Cm9 | Gm/D | Ebmaj7 D7b9 | Gm')
    a = 'D5:3 Eb5:.5~ D5:.5~ | Bb4:2.5 A4:.5~ G4:1~ | G4:1 Bb4:1~ D5:1~ G5:1~ | F#5:3 r:1 | '
    ban(s, b0, a + 'Eb5:3 D5:.5~ C5:.5~ | A4:1 C5:1~ Eb5:2~ | D5:2.5 C5:.5~ Bb4:1~ | A4:1 C5:1~ F#4:2~', .52, swell=5, att=.05)
    ban(s, b1, a + '{1.12} G5:3 F5:.5~ Eb5:.5~ | Eb5:1 C5:1~ F#5:1~ A5:1~ | {.95} G5:4~ | r:2 F5:1 D5:1~', .58, swell=5, att=.05)
    s.mel('vln', b2, 'Eb5:1.5 D5:.5~ G5:2 | F5:1 Eb5:1~ D5:2~ | r:.5 D5:.5 F5:.5 A5:.5~ C6:1.5 A5:.5~ | Bb5:3 G5:1~ | Eb5:1 G5:1~ C6:2 | A5:1.5 F#5:.5~ Eb5:2~ | D5:2 Bb5:2 | A5:3 r:1', .62, swell=3)
    ban(s, b2, 'G4:4 | A4:4 | F4:2 D4:2 | G4:4 | G4:2 Eb4:2 | F#4:4 | Bb4:2 D5:2 | (F#4 C5):3 r:1', .4, swell=4, att=.08)
    ban(s, b3, a + '{1.15} G5:3 F5:.5~ Eb5:.5~ | Eb5:1 C5:1~ F#5:1~ A5:1~ | Bb5:4~ | G5:3 r:1', .62, swell=5, att=.05); s.mel('vln', b3, a + 'G5:3 F5:.5~ Eb5:.5~ | Eb5:1 C5:1~ F#5:1~ A5:1~ | Bb5:2 A5:1~ F5:1~ | G5:3 r:1', .55, tp=12, swell=3)
    s.mel('vc', b1, 'G2:2 D3:2 | F2:4 | G3:2 Bb3:2 | C4:2 A3:2 | C4:2 Eb4:2 | C4:2 A3:2 | Bb3:2 D4:1 Bb3:1 | B3:4', .45, swell=3); s.mel('vc', b3, 'Bb3:4 | D4:4 | Bb3:2 G3:2 | A3:4 | G3:2 C4:2 | C4:2 A3:2 | D4:4 | Bb3:4', .5, swell=3)
    ban(s, b4, 'Eb5:2 D5:1~ C5:1~ | {.85} Bb4:4~ | {.75} G4:2 F#4:2~ | {.65} G4:4~', .5, swell=3, att=.06)
    pad(s, ['v2', 'v2', 'v1'], b1, b2, .4, 52, 67); pad(s, ['v2', 'v2', 'v1'], b2, z, .46, 55, 72, swell=2)
    p = None
    for x, d, c in s.span(0, z - 4):   # habanera under everything
        p = s.voice(c, 50, 64, p, 3, True); r = up(c.b, 31); f = up((c.r + (6 if c.q == 'm7b5' else 7)) % 12, 35)
        s.n('bass', x, 1.45, r, .56); s.n('bass', x + 1.5, .5, f, .42)
        if d >= 4: s.n('bass', x + 2, 1, f, .5); s.n('bass', x + 3, .9, r, .46)
        for h, q in ((0, None), (.5, 0), (1, 1), (1.5, 2), (2, None), (2.5, 1), (3, 2), (3.5, 1)):
            if h < d: s.n('gtr', x + h, min(1.6, d - h), r + 12 if q is None else p[q], .42 if q is None else .34)
    s.chordn('gtr', z - 4, 4, [43, 50, 55, 58, 62, 67], .4, .07); s.n('bass', z - 4, 4, 31, .5)
    s.tempo = [(0, .92), (b0, 1), (b2, 1.05), (b3, 1), (b4, .95), (z - 6, .8), (z, .6)]
    return s
