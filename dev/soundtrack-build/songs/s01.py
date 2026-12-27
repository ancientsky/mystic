from parts import *
def make():
    # 3 A.M.: a tired rising fifth over a left hand that keeps walking the corridor
    s = Song('01-3am', 60, rub=.055, target=-18.5, warm=.05, tail=7, title='3 A.M., Command Center')
    s.track('lh', 'piano', lu=-6, send={'hall': .22}, jit=.012, **PNO); s.track('rh', 'piano', lu=0, send={'hall': .3}, jit=.009, rel=.45, **PNO); s.track('in', 'piano', lu=-9, send={'hall': .3}, jit=.014, **PNO)
    A = 'Cm9 | Abmaj7 | Eb/G | Bb | Fm9 | Cm/Eb | Ab | G7sus4 G7'
    A2 = 'Cm9 | Abmaj7 | Eb/G | Bb/D | Fm9 | Cm/Eb | G7sus4 G7 | Cm9'
    B = 'Ebmaj7 | Bb/D | Cm7 | Gm7 | Abmaj7 | Eb/G | Fm7 | G7sus4 G7'
    b = s.chords(0, 'Cm9 | Abmaj7 | Cm9 | Abmaj7'); a1 = b; b = s.chords(b, A); a2 = b; b = s.chords(b, A2); b1 = b; b = s.chords(b, B); a3 = b; b = s.chords(b, A2); cd = b; b = s.chords(b, 'Abmaj7 | Fm9 | Cm9 | Cmadd9')
    P = [0, 1, 3, 2, 1, 3, 2, 1]
    arp(s, 'lh', 0, a1, [0, 1, 3, 2, None, 3, None, None], .30); arp(s, 'lh', a1, a2, P, .34); arp(s, 'lh', a2, b1, [0, 1, 2, 3, 4, 3, 2, 1], .38)
    arp(s, 'lh', b1, a3, [0, 1, 2, 3, 4, 5, 4, 3], .46); arp(s, 'lh', a3, cd, [0, 1, 3, 2, None, 1, 3, None], .3); arp(s, 'lh', cd, b, [0, 1, None, 3, None, None, None, None], .26)
    s.mel('rh', 8, 'r:3 G4:1 | D5:4', .36)
    s.mel('rh', a1, 'G4:3 D5:1 | C5:4 | Bb4:1.5 G4:.5 Eb4:2 | F4:3 r:1 | Ab4:1 G4:1 C5:2 | Eb5:3 D5:1 | C5:1.5 Bb4:.5 C5:1 Ab4:1 | G4:4', .5)
    s.mel('rh', a2, "G4:3 D5:1 | Eb5:3 C5:1 | D5:1.5 Bb4:.5 G4:2 | F4:2 Bb4:1 D5:1 | {1.1} C5:1 Ab4:1 G5:2' | Eb5:3 D5:1 | {.9} C5:2 B4:2 | C5:4", .54)
    s.mel('rh', b1, "(Bb4 G5):2 F5:1 Eb5:1 | (Bb4 F5):3 D5:1 | (G4 Eb5):2 D5:1 C5:1 | (Bb4 D5):4 | {1.12} C5:1 Eb5:1 (Bb4 G5):2 | {1.22} (Eb5 Bb5):2 (Bb4 G5):2 | {1.15} (C5 Ab5):2 G5:1 F5:1 | {.95} (G4 D5):2 B4:2", .62)
    s.mel('rh', a3, 'G5:3 D6:1 | C6:3 Eb6:1 | D6:1.5 Bb5:.5 G5:2 | F5:2 Bb5:1 D6:1 | C6:1 Ab5:1 G6:2 | {.9} Eb6:3 D6:1 | {.8} C6:2 B5:2 | C6:4', .4)
    s.mel('rh', cd, 'r:2 G4:1 C5:1 | Bb4:2 Ab4:2 | G4:4 | (G4 D5):4', .36)
    # inner voices answer in the gaps
    s.mel('in', a1, 'r:4 | r:2 Eb4:1 G4:1 | r:4 | r:2 D4:1 Bb3:1 | r:4 | r:2 G4:2 | r:4 | r:2 F4:1 D4:1', .34)
    s.mel('in', a2, 'r:2 Eb4:2 | r:2 G4:2 | r:2 Eb4:2 | r:4 | r:2 Ab4:1 C5:1 | r:2 G4:2 | F4:2 F4:2 | Eb4:2 G4:2', .36)
    s.tempo = [(0, .92), (a1, 1), (b1, 1.06), (a3, 1.0), (cd, .94), (b - 8, .85), (b, .6)]
    return s
