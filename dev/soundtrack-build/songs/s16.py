from parts import *
def make():
    # Off Shift: track one, eight hours later, in the major
    s = Song('16-off-shift', 66, rub=.03, target=-16.5, tail=7)
    H = {'hall': .2, 'chamber': .1}; s.track('rh', 'piano', lu=0, send=H, rel=.4, **PNO); s.track('lh', 'piano', lu=-6, send=H, **PNO); s.track('sax', 'alto', lu=1, pan=.06, eq=[('hp', 120), ('peak', 3000, -2, 1)], send={'plate': .2, 'hall': .1}, vib=18, von=.35, vrate=4.9, push=.02); s.track('bass', 'bass', lu=-6, eq=[('hp', 35), ('peak', 300, -2, 1)])
    s.track('v1', 'vns', lu=-6, pan=.25, send={'hall': .3}); s.track('v2', 'vns', lu=-9, pan=.1, send={'hall': .3}); s.track('va', 'vas', lu=-9, pan=-.1, send={'hall': .3}); s.track('vc', 'vcs', lu=-8, pan=-.25, send={'hall': .3}); s.track('gtr', 'nylon', lu=-9, pan=-.3, send={'chamber': .3}); s.drums(-13, send={'studio': .3})
    A1 = 'Ebmaj9 | Cm7 | Abmaj7 | Bb7sus4 | Gm7 | Cm7 | Fm9 | Bb13 | '; A2 = 'Ebmaj9 | G7/B | Cm7 | Abm6 | Eb/Bb | Cm7 F9 | Fm7 Bb13 | Ebadd9 | '; B = 'Cm9 | F9 | Dm7b5 | G7b9 | Cm7 | Bbm7 Eb7b9 | Abmaj7 | Bb7sus4 | '
    i = s.chords(0, 'Ebmaj9 | Abmaj7'); a2 = s.chords(i, A1 + A2); b = a2; a3 = s.chords(b, B); cd = s.chords(a3, A1 + A2); z = s.chords(cd, 'Abm6 | Ebmaj9 | Abm6 | Ebadd9')
    M1 = 'Bb4:3 F5:1 | Eb5:4 | C5:1.5 Eb5:.5~ G5:2~ | F5:3 r:1 | Bb4:1 D5:1~ F5:2~ | Eb5:3 D5:1~ | C5:1.5 Eb5:.5~ Ab5:1~ G5:1~ | G5:2 D5:2~ | '
    M2 = 'Bb4:3 F5:1 | G5:3 F5:1~ | Eb5:1.5 D5:.5~ C5:2~ | B4:2 Eb5:2~ | G5:2 Bb5:2~ | Bb5:1 G5:1~ A5:1~ G5:1~ | Ab5:1 F5:1~ G5:1~ D5:1~ | Eb5:4~'
    s.mel('rh', i, M1 + M2, .52); s.mel('sax', b, 'G5:3 Eb5:1~ | A4:1 C5:1~ G5:2~ | F5:3 D5:1~ | B4:1 D5:1~ Ab5:2~ | G5:2 Eb5:1~ C5:1~ | Db5:1 F5:1~ E5:1~ Db5:1~ | C5:1 Eb5:1~ G5:2~ | F5:2 Eb5:2~', .6, swell=3)
    s.mel('sax', a3, M1, .64, swell=3); s.mel('v1', a3 + 32, M2, .66, swell=3, tp=0); s.mel('v2', a3 + 32, M2, .6, tp=12, swell=3, lint=False); s.mel('sax', a3 + 32, 'r:2 G4:1 Bb4:1~ | B4:4~ | r:2 G4:1 Eb5:1~ | F5:4~ | Eb5:3~ D5:1~ | C5:2~ C5:1 A4:1~ | C5:2 Bb4:2 | {.8} G4:4~', .52, swell=3)
    s.mel('rh', a3, 'r:2 Bb5:1 D6:1 | r:2 G5:1 Bb5:1 | r:2 C6:1 G5:1 | r:4 | r:2 D6:1 Bb5:1 | r:2 G5:1 Bb5:1 | r:4 | r:2 C6:1 G5:1', .42)
    s.mel('rh', cd, '{.9} B4:2 Eb5:2 | {.8} Bb4:3 F5:1 | {.7} Eb5:4 | {.55} (G4 Bb4 F5):4', .5)
    arp(s, 'lh', 0, i, [0, 1, 3, 2, None, 3, None, None], .3); arp(s, 'lh', i, b, [0, 1, 3, 2, 4, 3, 2, 1], .36); arp(s, 'lh', b, cd, [0, 1, 2, 3, 4, 3, 2, 3], .42); arp(s, 'lh', cd, z, [0, 1, 3, None, None, None, None, None], .28)
    pad(s, ['vc', 'va', 'va', 'v2'], b, a3, .36, 50, 69, swell=2); pad(s, ['vc', 'va', 'va'], a3, z, .48, 50, 67, swell=2)
    for x, d, c in s.span(b, z): s.n('bass', x, min(d, 2.4), up(c.b, 27), .52); d >= 4 and s.n('bass', x + 2.5, 1.4, up((c.r + (c.t[2] if len(c.t) > 3 else 7)) % 12, 29), .42)
    comp(s, 'gtr', a3, cd, [[(0, 1.9, 1), (2, 1.9, .8)]], .4, 52, 67, 4, strum=.03)
    ballad_kit(s, b, cd, .45); s.d('ride', b, .3, .3); s.d('ride', a3, .4, .3)
    s.tempo = [(0, .92), (i, 1), (b, 1.04), (a3 + 32, 1.03), (cd, .9), (z, .55)]
    return s
