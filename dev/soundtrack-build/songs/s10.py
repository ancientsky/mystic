from parts import *
def make():
    # Serotype Blues: minor blues, Harmon mute, a case file and an ashtray nobody uses any more
    s = Song('10-serotype', 102, swing=.64, target=-16, tail=5)
    s.track('tpt', 'harmon', lu=0, pan=-.05, eq=[('hp', 200), ('high', 3000, -6), ('peak', 1500, -2.5, 1)], send={'plate': .26, 'club': .2}, push=.03, vib=12, von=.4); s.track('vib', 'vibes', lu=-3.5, pan=.28, width=.7, send={'club': .3, 'plate': .12}, push=.015); s.track('pno', 'piano', lu=-7.5, pan=-.2, send={'club': .35}, **PNO)
    s.track('ten', 'tenor', lu=-2, pan=.15, send={'plate': .16, 'club': .25}, push=.03, vib=14, von=.3); s.track('bass', 'bass', lu=-3, eq=[('hp', 35), ('peak', 300, -2, 1), ('peak', 900, 1.5, 1)], send={'club': .12}); s.drums(-9.5, send={'club': .3})
    BL = 'Cm7 | Fm7 | Cm7 | C7alt | Fm9 | Fm9 | Cm7 | Cm7 | Ab7#11 | G7alt | Cm7 | Dm7b5 G7alt'
    i = s.chords(0, 'Cm7 | Cm7 | Ab7#11 | G7alt'); h2 = s.chords(i, BL); s1 = s.chords(h2, BL); s2 = s.chords(s1, BL); s3 = s.chords(s2, BL); h3 = s.chords(s3, BL); z = s.chords(h3, 'Ab7#11 | G7alt | Cm69 | Cm69')
    HD = 'r:.5 G4:.5 C5:.5 Eb5:.5 F5:.5^ Eb5:.5~ C5:1~ | Ab4:1.5> r:2.5 | r:.5 G4:.5 C5:.5 Eb5:.5 Gb5:.5^ F5:.5~ Eb5:.5~ C5:.5~ | Bb4:1.5 Ab4:.5~ E4:2~ | r:.5 Ab4:.5 C5:.5~ Eb5:.5~ G5:1.5^ F5:.5~ | Eb5:1 C5:3~ | r:.5 G4:.5 C5:.5 Eb5:.5 F5:.5^ Eb5:.5~ C5:1~ | G4:2> r:2 | r:.5 C5:.5 Eb5:.5~ Gb5:.5~ D5:2~ | Eb5:1 B4:1~ Bb4:.5~ Ab4:.5~ F4:1~ | G4:1 C5:3~ | r:4'
    s.mel('tpt', i, HD, .52, swell=2); s.mel('tpt', h2, HD, .56, swell=2); s.mel('ten', h2, 'r:4 | r:1.5 Ab3:.5 C4:.5 Eb4:.5~ C4:1~ | r:4 | r:2 Bb3:1 G#3:1 | r:4 | r:1.5 Ab3:.5 C4:.5 G4:.5~ F4:1~ | r:4 | r:1 G3:.5 Bb3:.5~ C4:.5~ Eb4:1.5~ | r:4 | r:4 | r:2 Eb3:.5 G3:.5~ Bb3:1~ | A3?:4'.replace('A3?:4', 'Ab3:2 G3:2'), .48, swell=2)
    improv(s, 'vib', s1, s2 - 2, .6, 60, 84, 67, dens=.72, chrom=.4, trip=.14)
    s.mel('ten', s2, "r:1 C4:.5 Eb4:.5~ G4:1.5^ Bb4:.5~ | Ab4:1 F4:.5~ Eb4:.5~ C4:2~ | r:.5 C4:.5 Eb4:.5~ F4:.5~ Gb4:.5^ F4:.5~ Eb4:.5~ C4:.5~ | E4:1.5 Ab4:.5~ Bb4:2~ | C5:2.5^ Bb4:.5~ Ab4:.5~ G4:.5~ | F4:1 Eb4:.5~ C4:.5~ Ab3:2~ | r:1 G3:.5 C4:.5~ Eb4:.5~ G4:.5~ Bb4:1~ | G4:2> r:2 | r:.5 Gb4:.5 Bb4:.5~ C5:.5~ D5:1~ C5:1~ | B4:.5 G4:.5~ F4:.5~ Eb4:.5~ B3:2~ | C4:1 Eb4:.5~ G4:.5~ C5:2~ | r:4", .62, swell=2)
    improv(s, 'tpt', s3, s3 + 30, .5, 60, 80, 67, dens=.5, chrom=.3, trip=.06, phrase=(2, 4)); s.mel('tpt', s3 + 32, HD.split('|', 8)[8], .52, swell=2)
    s.mel('tpt', h3, 'r:.5 C5:.5 Eb5:.5~ Gb5:.5~ D5:2~ | Eb5:1 B4:1~ F4:2~ | {.8} G4:1 D5:3~ | {.6} A4:4~', .5, swell=2)
    C = [[(1.5, .4, .9), (3.5, .9, .75)], [(1, .5, .8), (2.5, 1.2, .85)], [(0, .9, .7), (2.5, .4, .9)], [(1.5, 1.4, .85)]]
    comp(s, 'pno', i, s1, C, .4, strum=.006); comp(s, 'pno', s1, h3, C[::-1], .42, strum=.006); comp(s, 'pno', h3, z, [[(0, 3.8, .8)]], .38, strum=.03); comp(s, 'vib', h2, s1, [[(0, 3, .8)], []], .34, 60, 76, 3)
    s.walk('bass', 0, h3, .64); s.walk('bass', h3, z - 8, .6, two=True); s.n('bass', z - 8, 4, 36, .6); s.n('bass', z - 4, 4, 24, .5)
    ballad_kit(s, i, s1, .5); swing_kit(s, s1, h3 - 16, .5); ballad_kit(s, h3 - 16, z - 8, .5)
    for q in range(0, 16): s.d('foot', q, .5 if q % 2 else 0.05, -.3)
    s.d('ride', z - 8, .4, .3); s.tempo = [(0, 1), (h3, .97), (z - 8, .85), (z, .7)]
    return s
