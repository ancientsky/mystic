from parts import *
def make():
    # All Clear: the bossa from track four, let outside
    s = Song('15-all-clear', 164, target=-15, tail=4)
    s.track('fl', 'flute', lu=0, pan=.1, eq=[('hp', 200), ('high', 6000, 2)], send={'plate': .2}, push=.008); s.track('sax', 'alto', lu=-1, pan=-.12, eq=[('hp', 120), ('peak', 3000, -2, 1)], send={'plate': .18}, push=.012, vib=14)
    s.track('vib', 'vibes', lu=-5, pan=.3, width=.7, send={'plate': .2}); s.track('gtr', 'nylon', lu=-4, pan=-.25, eq=[('low', 140, -3), ('peak', 3500, 2, 1)], send={'studio': .25}); s.track('pno', 'piano', lu=-8, pan=.2, send={'studio': .3}, **PNO); s.track('bass', 'bass', lu=-4.5, eq=[('hp', 38), ('peak', 300, -2, 1)]); s.drums(-8, send={'studio': .3})
    A = 'Gmaj9 | Em9 | Am9 | D13 | Bm7 | E7b9 | Am9 | D13 | Gmaj9 | G13 | Cmaj9 | Cm6 | Bm7 E7b9 | Am9 D13 | '; B = 'Ebmaj9 | Cm9 | Fm9 | Bb13 | Ebmaj9 | Cm9 | Am7b5 | D7b9'
    i = s.chords(0, 'Gmaj9 | Em9 | Am9 | D13'); a2 = s.chords(i, A + 'Gmaj9 | D13'); b = s.chords(a2, A + 'Gmaj9 | Gmaj9'); so = s.chords(b, B, 2); a3 = s.chords(so, A + 'Gmaj9 | D13'); z = s.chords(a3, A + 'Bm7 | E7b9 | Am9 | D13 | Gmaj9 | Cm6 | Gmaj9 | Gmaj9')
    M = "r:.5 D5:.5 E5:.5 G5:.5 B5:1' A5:.5 G5:.5~ | G5:1.5 F#5:.5~ E5:1 r:1 | r:.5 C5:.5 E5:.5 G5:.5 B5:1' A5:.5 G5:.5~ | F#5:1.5 E5:.5~ B4:1.5 r:.5 | r:.5 D5:.5 F#5:.5 A5:.5 F#5:1 D5:1 | F5:1.5 E5:.5~ G#5:1 B5:1 | C6:1.5' B5:.5~ A5:1 G5:1 | F#5:2.5 E5:.5 D5:1 | r:.5 D5:.5 G5:.5 A5:.5 B5:1' D6:1 | B5:1.5 A5:.5~ F5:2 | r:.5 E5:.5 G5:.5 B5:.5 D6:1' B5:1 | A5:1.5 G5:.5~ Eb5:2 | D5:1. F#5:1. F5:.5 E5:.5 G#5:1. | A5:1 G5:.5 E5:.5 F#5:1 E5:1 | "
    s.mel('fl', i, M + 'G5:3 r:1 | r:4', .58, swell=1.5); s.mel('sax', a2, M + 'G5:3 r:1 | r:4', .62, tp=-12, swell=1.5); s.mel('vib', a2, 'r:2 D5:1 B4:1 | r:4 | r:2 E5:1 C5:1 | r:4 | r:2 D5:1 A4:1 | r:4 | r:2 E5:1 B4:1 | r:4 | r:2 B4:1 F#5:1 | r:4 | r:2 G5:1 E5:1 | r:4 | r:4 | r:4 | r:.5 G5:.5 B5:.5 D6:.5 B5:1 G5:1 | r:4', .5)
    BM = "G5:1.5' F5:.5~ D5:2 | Eb5:1.5 D5:.5~ G4:2 | Ab4:.5 C5:.5 Eb5:.5 G5:.5 F5:1 Eb5:1 | D5:2.5 C5:1.5 | G5:1.5' F5:.5~ Bb5:2 | Eb5:1.5 D5:.5~ C5:2 | C5:.5 Eb5:.5 G5:.5 A5:.5 G5:1 Eb5:1 | F#5:2 A5:2"
    s.mel('fl', b, BM, .6, swell=2); s.mel('sax', b + 32, BM, .62, tp=-12, swell=2); s.mel('fl', b + 32, 'Bb5:4 | G5:4 | Ab5:4 | F5:4 | D6:4 | Bb5:4 | A5:4 | C6:4', .45, swell=3)
    improv(s, 'vib', so, so + 32, .62, 62, 86, 71, dens=.82, chrom=.3, trip=.05); improv(s, 'sax', so + 32, a3 - 3, .6, 57, 78, 67, dens=.75, chrom=.35, trip=.06)
    s.mel('fl', a3, M, .66, swell=1.5); s.mel('sax', a3, M, .56, tp=-12, swell=1.5)
    E_ = a3 + 14 * 4; TG = 'r:.5 D5:.5 F#5:.5 A5:.5 F#5:1 D5:1 | F5:1.5 E5:.5~ G#5:1 B5:1 | C6:1.5 B5:.5~ A5:1 G5:1 | F#5:2 E5:2 | r:.5 D5:.5 E5:.5 G5:.5 B5:1 A5:.5 G5:.5 | G5:1.5 Eb5:2.5 | D5:1. G5:.5 r:.5 B5:1. r:1'
    s.mel('fl', E_, TG, .62, swell=1.5); s.mel('sax', E_, TG, .5, tp=-12, swell=1.5)
    G = [[(0, .9, .9), (1.5, .9, .95), (3, .45, .85), (3.5, .9, 1.)], [(1, .45, .8), (2, .9, .9), (3.5, .9, 1.)]]
    comp(s, 'gtr', 0, z - 4, G, .58, 51, 66, 4, strum=.005); comp(s, 'pno', a2, z - 4, [[(1.5, .3, .9), (3, .3, .8)], [(.5, .3, .8), (2, .3, .9), (3.5, .6, .9)]], .46, 60, 76, 3)
    bossabass(s, 'bass', 0, z - 4, .64); bossa_kit(s, i, z - 4, .58)
    for x in np.arange(i, z - 4, 4):
        for h, k, w in ((0, 'tumba', .5), (1.5, 'conga', .45), (2.5, 'conga', .5), (3, 'tumba', .45), (3.5, 'tumba', .4)): s.d(k, x + h, w, .4)
    for x in np.arange(b, z - 4, .5): s.d('flatride', x, .34 if x % 1 == 0 else .22, .3)
    for q in (a2, b, b + 32, so, a3): s.d('splash', q, .4, -.2); s.d('trimute', q - .5, .5, .4)
    for x in np.arange(a3, z - 4, .5): s.d('trimute' if x % 1 == 0 else 'tri', x, .3 if x % 1 == 0 else .22, .45, length=None if x % 1 == 0 else .25)
    s.chordn('gtr', z - 4, 4, [43, 50, 55, 59, 62, 66], .55, .03); s.n('bass', z - 4, 3, 31, .6); s.n('vib', z - 4, 4, 81, .5); s.d('tri', z - 4, .5, .4)
    s.tempo = [(0, 1), (z - 8, 1), (z - 4, .85), (z, .8)]
    return s
