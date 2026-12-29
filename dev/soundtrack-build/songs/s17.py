from parts import *
def make():
    # Bed Seven: five beats to the bar, so nobody can quite march to it. Bassoon asks, vibraphone declines to answer.
    s = Song('17-bed-seven', 104, meter=5, target=-16, tail=6, rub=.008)
    H = {'chamber': .3}; s.track('harp', 'harp', lu=-5, pan=-.3, send=H); s.track('bsn', 'bsn', lu=-1, pan=.08, eq=[('hp', 70)], send=H, vib=6); s.track('cl', 'clarinet', lu=-2, pan=-.12, send=H); s.track('vln', 'violin', lu=-1.5, pan=.15, eq=[('hp', 180), ('peak', 2800, -2, 1)], send={'hall': .3})
    s.track('vib', 'vibes', lu=-7, pan=.32, width=.7, send={'hall': .35}); s.track('bow', 'vibesbow', lu=-11, pan=.2, send={'hall': .5}); s.track('piz', 'vcpizz', lu=-5, pan=-.08, send=H); s.track('gl', 'glock', lu=-13, pan=.35, send={'hall': .4}); strings(s, -6); s.drums(-12, send={'hall': .3})
    A = 'Dm | Dm | Bbmaj7 | Bbmaj7 | Gm | Em7b5 | A7b9 | Dm'; B = 'F | C/E | Ebmaj7 | Bb/D | Gm | Dm/F | Em7b5 | A7b9'
    i = s.chords(0, 'Dm | Dm | Bbmaj7 | A7b9'); a2 = s.chords(i, A); b = s.chords(a2, A); br = s.chords(b, B); a3 = s.chords(br, 'Dm | Bbmaj7 | Gm | A7b9'); b2 = s.chords(a3, A); cd = s.chords(b2, B); z = s.chords(cd, 'Dm | Bbmaj7 | Gm | Em7b5 A7b9:2 | Dm | Dm'.replace('Em7b5 A7b9:2', 'Em7b5:3 A7b9:2'))
    M = "A4:1.5 D5:1~ C5:.5~ Bb4:1~ A4:1~ | F4:3 r:2 | D4:1.5 F4:1~ A4:.5~ C5:1~ Bb4:1~ | A4:4 r:1 | G4:1.5 Bb4:1~ D5:.5~ F5:1~ E5:1~ | D5:2 Bb4:1~ G4:2~ | C#5:1.5 E5:1~ Bb4:.5~ A4:1~ G4:1~ | "
    N = "C5:3 A4:1~ F4:1~ | E5:3 D5:1~ C5:1~ | G5:3 F5:1~ D5:1~ | F5:3 Bb4:2~ | D5:3 Bb4:1~ G4:1~ | F5:2 E5:1~ D5:2~ | Bb4:2 D5:1~ G5:2~ | C#5:3 E5:2~"
    s.mel('bsn', i, M + 'F4:3 D4:2~', .6, tp=-12, swell=2); s.mel('cl', a2, M + 'F4:3 A4:2~', .55, swell=2); s.mel('bsn', a2, 'D4:5 | A3:5 | Bb3:3 F4:2~ | D4:5 | Bb3:5 | G3:3 Bb3:2~ | A3:3 C#4:2~ | D4:5', .45, swell=2)
    s.mel('vln', b, N, .6, swell=3); s.mel('bsn', b, 'r:3 C4:1 A3:1~ | r:3 G3:1 E3:1~ | r:3 Bb3:1 G3:1~ | r:3 D4:1 Bb3:1~ | r:3 Bb3:1 D4:1~ | r:3 A3:1 F3:1~ | r:3 G3:1 Bb3:1~ | A3:5', .5)
    s.mel('vib', br, 'r:.5 A5:.5 D6:1 A5:.5 F5:.5 E5:2 | r:.5 F5:.5 A5:1 D6:.5 A5:.5 F5:2 | r:.5 D5:.5 G5:1 Bb5:.5 G5:.5 D5:2 | r:.5 E5:.5 G5:1 Bb5:.5 C#6:.5 A5:2', .5)
    multi(s, [('vln', 0, 1), ('bsn', -12, .85), ('cl', 0, .6)], a3, M + 'F4:3 A4:2~', .68, swell=2); multi(s, [('vln', 0, 1), ('vns', 0, .8), ('vcs', -24, .8)], b2, N, .74, swell=3)
    s.mel('bsn', cd, 'A3:1.5 D4:1~ C4:.5~ Bb3:1~ A3:1~ | F3:5 | D4:1.5 Bb3:1~ G3:.5~ F3:2~ | G3:3 E3:2~ | D3:5 | r:5', .5, swell=2)
    P = [0, 2, 3, 4, 3, 2, 1, 3, 4, 3]; arp(s, 'harp', 0, z - 10, P, .46, 38); arp(s, 'harp', z - 10, z - 5, P, .38, 38); s.chordn('harp', z - 5, 5, [38, 45, 53, 57, 62, 69], .42, .07)
    for x, d, c in s.span(i, z - 5):
        r = up(c.b, 38); s.n('piz', x, 1.2, r, .6); 
        if d == 5: s.n('piz', x + 1.5, 1, r + 12 if r < 44 else r, .42); s.n('piz', x + 3, 1, up((c.r + (c.t[2])) % 12, 43), .52); s.n('piz', x + 4, .8, up((c.r + c.t[2]) % 12, 43), .4)
    sect(s, a2, b, .38, 50, 67, swell=2); sect(s, b, br, .5, 52, 69, trs=('vcs', 'vas', 'vas'), swell=3); sect(s, a3, cd, .5, 50, 67, trs=('vcs', 'vas', 'vas'), swell=3); sect(s, br, a3, .32, 60, 74, swell=2); sect(s, cd, z, .32, 50, 65, swell=2)
    for x in np.arange(i, z - 5, 10): s.n('bow', x, 9, 81 if s.ch(x).name in ('Dm', 'F') else 79, .5)
    for x in np.arange(b, z - 10, 5):
        if x < br or x >= a3: [s.n('gl', x + h, 1.5, m + 12, .4) for h, m in ((0, tones(s.ch(x), 62, 4)[2]), (3, tones(s.ch(x), 62, 4)[1]))]
    groove(s, b, br, {'bd': 'x.........', 'frames': '...o..x.o.'}, .5); groove(s, a3, cd, {'bd': 'X.....x...', 'frames': '...x..o.xo', 'tamb': '......o...'}, .56); s.d('swell2', b - 2, .5); s.d('swell4', a3 - 4, .6); s.d('swell2', b2 - 2, .6); s.d('gong', cd, .3)
    s.tempo = [(0, .96), (i, 1), (b, 1.02), (br, .97), (a3, 1.03), (cd, 1), (z - 10, .85), (z, .6)]
    return s
