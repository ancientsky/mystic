from parts import *
def make():
    # Contact Tracing: a bossa nova that keeps looking over its shoulder
    s = Song('04-contact', 134, target=-15.5, tail=4)
    s.track('fl', 'flute', lu=0, pan=.08, eq=[('hp', 200), ('high', 6000, 2)], send={'plate': .22}, push=.012); s.track('mut', 'harmon', lu=-1.5, pan=-.2, eq=[('hp', 200), ('high', 3000, -6), ('peak', 1500, -2.5, 1)], send={'plate': .3}, push=.012)
    s.track('vib', 'vibes', lu=-4, pan=.25, width=.7, send={'plate': .25}); s.track('gtr', 'nylon', lu=-4, pan=-.15, eq=[('low', 140, -3), ('peak', 3500, 2, 1)], send={'studio': .2})
    s.track('bass', 'bass', lu=-4.5, eq=[('hp', 35), ('peak', 300, -2, 1)]); s.track('vc', 'vcs', lu=-10, send={'chamber': .3}); s.track('vn', 'vns', lu=-11, send={'chamber': .35}); s.drums(-9, send={'studio': .25})
    A = 'Dm9 | Dm9 | Ebmaj7/D | Ebmaj7/D | Dm9 | Dm7/C | Bm7b5 | E7alt | Bbmaj7 | A7alt | Dm9 | Ab7#11 | Gm9 | A7alt | Dm69 | Dm69 |'
    B = 'Gm9 | C9 | Fmaj9 | Bbmaj7 | Em7b5 | A7b9 | Dm9 | D7b9 | Gm9 | C9 | Fmaj9 | Bbmaj7 | Em7b5 | Eb7#11 | Bbmaj7 | A7alt'
    i = s.chords(0, 'Dm9 | Dm9 | Ebmaj7/D | Ebmaj7/D | Dm9 | Dm9 | Ebmaj7/D | Ebmaj7/D'); a2 = s.chords(i, A); b = s.chords(a2, A); so = s.chords(b, B); a3 = s.chords(so, A); v = s.chords(a3, A); z = s.chords(v, 'Dm9 | Dm9 | Ebmaj7/D | Ebmaj7/D | Dm9 | Ebmaj7/D | Dm69 | Dm69')
    M = "r:.5 D5:.5 F5:.5 E5:1 D5:.5~ A4:1~ | r:1.5 A4:.5 D5:.5~ F5:1.5~ | r:.5 D5:.5 G5:.5 F5:1~ Eb5:.5~ D5:1~ | A4:3 r:1 | r:.5 D5:.5 F5:.5 E5:1 D5:.5~ F5:1~ | A5:2.5' G5:.5~ F5:1~ | E5:1.5 D5:1.5~ B4:1~ | C5:1.5 G#4:.5~ D5:2~ | r:.5 D5:.5 F5:.5~ A5:1 G5:.5~ F5:1~ | C#5:1.5 C5:1.5~ Bb4:1~ | A4:3~ D5:1 | C5:1.5 Eb5:1.5~ D5:1~ | Bb4:1.5 D5:1.5~ F5:1~ | F5:1.5 C#5:1.5~ Bb4:1~ | D5:4~ | r:4"
    s.mel('fl', i, M, .55, swell=2); s.mel('fl', a2, M, .6, swell=2); s.mel('mut', a2, 'r:4 | r:4 | r:4 | r:1 A4:.5 Bb4:.5 D5:1 r:1 | r:4 | r:4 | A4:4 | G#4:2 Bb4?:2'.replace(' Bb4?:2', ' C5:2') + ' | r:4 | r:4 | r:2 F4:.5 A4:.5 C5:1 | r:4 | D4:3 F4:1 | G4:2 F4:2 | r:1 A4:.5 D5:.5 E5:1 A4:1 | r:4', .45)
    s.mel('mut', b, "D5:1.5 F5:.5~ A5:2 | G5:1.5 E5:.5~ D5:2~ | C5:1.5 E5:.5~ G5:2 | F5:2.5 D5:1.5~ | r:.5 Bb4:.5 D5:.5~ G5:1 F5:.5~ E5:1~ | C#5:1.5 E5:1.5~ Bb4:1~ | A4:3 r:1 | C5:1.5 Eb5:.5~ F#5:2 | {1.1} G5:1.5 A5:.5~ Bb5:2' | A5:1.5 G5:.5~ E5:2~ | G5:1.5 E5:.5~ C5:2~ | D5:2.5 A5:1.5 | G5:1.5 E5:.5~ Bb4:2 | A4:1.5 Db5:1.5~ G5:1 | F5:3 D5:1~ | C#5:1.5 C5:1.5~ Bb4:1~", .6, swell=2.5)
    s.mel('fl', b + 32, 'r:4 | r:2 G5:.5 A5:.5 C6:1 | r:4 | r:2.5 F5:.5 A5:.5 C6:.5 | Bb5:4 | r:4 | D5:4 | r:4', .45, swell=2)
    improv(s, 'vib', so, a3 - 4, .58, 60, 82, 65, dens=.72, chrom=.35, trip=.05); improv(s, 'fl', a3 - 36, a3 - 2, .4, 72, 86, 77, dens=.4, chrom=.2, trip=0)
    s.mel('fl', a3, M, .6, swell=2); s.mel('mut', a3 + 32, M.split('|', 8)[8], .45, tp=-12 + 12)
    s.mel('fl', v, 'r:.5 D5:.5 F5:.5 E5:1 D5:.5~ A4:1~ | r:4 | r:.5 D5:.5 G5:.5 F5:1~ Eb5:.5~ D5:1~ | r:4 | r:.5 A5:.5 C6:.5 A5:1 F5:.5~ E5:1~ | r:4 | A4:1.5. D5:1.5 E5:1~ | A5:4~', .5, swell=2)
    G = [[(0, 1.3, .95), (1.5, 1.3, .9), (3, .9, 1.)], [(.5, .8, .8), (1.5, 1.2, 1.), (3, .45, .85), (3.5, 1.2, 1.)]]
    comp(s, 'gtr', 0, z - 8, G, .55, 50, 65, 4, strum=.006); s.chordn('gtr', z - 8, 1, s.voice(s.ch(z - 8), 50, 65), .5, .01); s.chordn('gtr', z - 4, 4, [50, 57, 60, 64, 69], .5, .05)
    comp(s, 'vib', a2, b, [[(0, 3.5, 1)], []], .4, 60, 76, 3); 
    bossabass(s, 'bass', 16, z - 8, .62); s.n('bass', z - 8, 1, 38, .6); s.n('bass', z - 4, 4, 38, .6)
    pad(s, ['vc', 'vn', 'vn'], b, so, .42, 55, 72); pad(s, ['vc', 'vn', 'vn'], a3, v, .5, 55, 74, swell=3)
    for q in range(8, 16): s.d('shd', q, .5, .35); s.d('shu', q + .5, .35, .35)
    bossa_kit(s, 16, z - 8, .55); 
    for q in (i, a2, b, so, a3): s.d('ride', q, .4, .3); s.d('tri', q - 1, .5, .4)
    for q in np.arange(b, so, 1): s.d('flatride', q, .34 if q % 2 else .26, .3); 
    for q in np.arange(a3, v, .5): s.d('flatride', q, .3 if q % 1 == 0 else .2, .3)
    s.d('rim', z - 8, .7, -.2); s.d('tri', z - 4, .5, .4)
    return s
