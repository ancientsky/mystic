from parts import *
def make():
    # Last Train Ballad: alto, piano, bass, brushes. The house lights are already up.
    s = Song('03-last-train', 57, swing=.62, rub=.012, target=-16.5, tail=5)
    s.track('sax', 'alto', lu=0, pan=.05, eq=[('hp', 120), ('peak', 3000, -2, 1), ('high', 7000, 1.5)], send={'plate': .16, 'club': .2}, push=.03, vib=20, von=.35, vrate=4.9)
    s.track('pno', 'piano', lu=-6.5, send={'club': .3}, **PNO); s.track('solo', 'piano', lu=-1.5, send={'club': .3}, push=.015, **PNO)
    s.track('bass', 'bass', lu=-5.5, eq=[('hp', 35), ('peak', 90, 1.5, 1), ('peak', 300, -2, 1)], send={'club': .1})
    s.drums(-10.5, send={'club': .25})
    A = 'Dm9 | Bm7b5 E7b9 | Am7 D7b9 | Gm9 C13 | Fmaj7 | Bbmaj7 | Em7b5 A7b9 | '
    B = 'Gm9 | C9 | Am7 | D7b9 | Gm9 | Bbm6 Eb9 | Fmaj7 E7#9 | A7alt'
    i = s.chords(0, 'Dm9 | Bbmaj7 | Em7b5 | A7b9'); a2 = s.chords(i, A + 'Dm6 A7b9'); b = s.chords(a2, A + 'Dm6'); a3 = s.chords(b, B); so = s.chords(a3, A + 'Dm6 D7b9'); a4 = s.chords(so, B); cd = s.chords(a4, A + 'B7#11 Bbmaj7'); z = s.chords(cd, 'Em7b5 A7b9 | Dm6 | Bbmaj7 | Dm69')
    s.mel('solo', 0, '{.8} r:1 A4:.5 D5:.5 E5:.5 F5:1 E5:.5 | D5:1 A4:3 | r:1 G4:.5 Bb4:.5 D5:1.5 E5:.5 | {.7} C#5:2 Bb4:1 G4:1', .5)
    H1 = 'r:1 A4:.5 D5:.5^ F5:1.5 E5:.5~ | D5:2 r:.5 B4:.5 D5:.5~ F5:.5~ | E5:1.5 C5:.5~ r:.5 A4:.5 C5:.5~ Eb5:.5~ | D5:1.5 Bb4:.5~ A4:2~ | r:.5 C5:.5 E5:.5~ G5:.5~ A5:1^ G5:.5~ E5:.5~ | F5:1 D5:3~ | r:.5 Bb4:.5 D5:.5~ G5:.5~ F5:.5 E5:.5~ C#5:1~ |'
    H2 = 'r:1 A4:.5 D5:.5^ F5:1.25 G5:.25~ F5:.25~ E5:.25~ | D5:1.5 E5:.5~ F5:.5 D5:.5~ B4:.5~ G#4:.5~ | A4:1.5 C5:.5~ E5:1 Eb5:1~ | D5:1 F5:1^ E5:.5 D5:.5~ A4:1~ | r:.5 C5:.5 E5:.5~ G5:.5~ A5:1.5^ G5:.5~ | F5:.5 E5:.5~ D5:1~ r:.5 A4:.5 D5:.5~ F5:.5~ | G5:1 Bb4:1 E5:.5 D5:.5~ C#5:.5~ E5:.5~ |'
    BR = 'r:.5 D5:.5 F5:.5~ G5:.5~ F5:1 D5:1~ | E5:2^ r:.5 G4:.5 Bb4:.5~ D5:.5~ | C5:1.5 E5:.5~ G5:2^ | F#5:1 Eb5:1~ C5:2~ | Bb4:.5 D5:.5~ F5:1~ G5:1 F5:1~ | Db5:2~ r:1 Bb4:.5 Db5:.5~ | C5:1 A4:1~ E5:1 D5:1~ | C5:1 Bb4:1~ C#5:2~'
    s.mel('sax', i, H1 + 'D5:3 r:1', .56, swell=2.5); s.mel('sax', a2, H2 + 'D5:2 r:2', .6, swell=2.5); s.mel('sax', b, BR, .68, swell=3)
    # piano takes sixteen bars, thinking aloud
    s.mel('solo', a3, 'r:.5 A4:.5 D5:.5 F5:.5 A5:1.5 G5:.5 | F5:.5 E5:.5 D5:.5 B4:.5 G#4:1 B4:.5 D5:.5 | C5:1 E5:.5 G5:.5 F#5:.5 Eb5:.5 C5:.5 A4:.5 | Bb4:1 D5:.5 F5:.5 A5:1 G5:.5 E5:.5 | F5:.333 G5:.333 A5:.334 C6:1 A5:.5 G5:.5 E5:1 | D5:1.5 C5:.5 Bb4:.5 A4:.5 F4:1 | (Bb4 G5):1 (G4 E5):1 (G4 Eb5):.5 Db5:.5 Bb4:.5 G4:.5 | A4:2 r:.5 D5:.5 F#5:.5 A5:.5', .6)
    s.mel('solo', so, '(F5 Bb5):1.5 A5:.5 G5:.5 F5:.5 D5:1 | (Bb4 E5):2 r:.5 D5:.5 E5:.5 G5:.5 | (C5 A5):1 G5:.5 E5:.5 C5:.5 B4:.5 G4:1 | C5:.5 Eb5:.5 F#5:.5 A5:.5 C6:1 Bb5:.5 A5:.5 | (D5 Bb5):1.5 A5:.5 F5:1 D5:1 | Db5:.5 F5:.5 G5:1 (Db5 Bb5):.5 G5:.5 F5:.5 Db5:.5 | C5:.5 E5:.5 A5:1 G#5:.5 G5:.5 D5:.5 B4:.5 | {.85} C5:1 Bb4:1 G4:.5 F4:.5 C#4:1', .62)
    s.mel('sax', a4, H2 + 'D#5:1 F#5:1~ F5:2~ | {.85} r:.5 Bb4:.5 D5:.5~ G5:.5~ F5:.5 E5:.5~ C#5:1~ | {.75} D5:4~ | r:1 A4:1 D5:.5~ E5:.5~ F5:1~ | {.6} E5:4~', .6, swell=2.5)
    C1 = [[(0, 1.8, .9), (2.5, 1.3, .8)], [(1, .8, .8), (2, 1.8, .9)], [(0, 2.4, .9), (3.5, .5, .7)], [(.5, 1.2, .8), (2, 1.7, .9)]]
    comp(s, 'pno', 0, i, [[(0, 3.8, .8)]], .38, strum=.018); comp(s, 'pno', i, a3, C1, .4, strum=.012); comp(s, 'pno', a3, a4, [[(0, 1.6, .7), (2.5, 1, .6)], [(0, 1.7, .7), (2, 1.6, .7)]], .34, 48, 62, 3, strum=.01); comp(s, 'pno', a4, cd + 4, C1, .4, strum=.012); comp(s, 'pno', cd + 4, z, [[(0, 3.9, .8)]], .36, strum=.03)
    s.walk('bass', 0, a3, .56, two=True); s.walk('bass', a3, a4, .58); s.walk('bass', a4, z, .54, two=True)
    ballad_kit(s, 8, z - 8, .5); [s.d('ride', x, .3, .3) for x in np.arange(b, a4, 1) if x % 1 == 0]
    s.d('ride', z - 4, .35, .3); s.tempo = [(0, .96), (i, 1), (cd, 1), (z - 8, .8), (z, .62)]
    return s
