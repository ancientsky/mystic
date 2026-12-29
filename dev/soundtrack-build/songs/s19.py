from parts import *
def make():
    # First Flight Out: the sky is still dark, the sample box has the window seat.
    s = Song('19-first-flight', 88, target=-14.5, tail=6, warm=.1)
    H = {'hall': .28}; s.track('pno', 'piano', lu=-3.5, send={'hall': .2}, **PNO); s.track('pm', 'piano', lu=-1.5, send={'hall': .25}, **PNO); strings(s, -3.5); s.track('horn', 'horn', lu=-1.5, pan=-.18, send={'hall': .4}); s.track('ob', 'oboe', lu=-3.5, pan=.12, eq=[('high', 3500, -2)], send=H, vib=8); s.track('gl', 'glock', lu=-13, pan=.3, send=H); s.track('harp', 'harp', lu=-9, pan=.35, send=H)
    s.track('cb', 'bassarco', lu=-6, eq=[('hp', 32)], send={'hall': .12}); s.track('sv', 'vnspic', lu=-7, pan=.3, send={'hall': .22}); s.track('sc', 'vcspic', lu=-6, pan=-.2, send={'hall': .22}); s.track('tbn', 'tbn', lu=-6, pan=.2, send=H); s.drums(-7, send={'hall': .28})
    A = 'D | A/C# | Bm7 | Gmaj7 | D/F# | Gmaj7 | Em7 | Asus4 A'; B = 'G | A | F#m7 | Bm7 | G | A | D | D'; E_ = 'E | B/D# | C#m7 | Amaj7 | E/G# | Amaj7 | F#m7 | Bsus4 B'; EB = 'A | B | G#m7 | C#m7 | A | B | E | E'
    i = s.chords(0, 'D | D | Gmaj7 | Gmaj7'); a2 = s.chords(i, A); b = s.chords(a2, A); a3 = s.chords(b, B); u = s.chords(a3, 'Em7 | F#m7 | Gmaj7 | Bsus4 B'); e1 = s.chords(u, E_); e2 = s.chords(e1, EB); z = s.chords(e2, 'A | B | C#m7 | A | E/G# | F#m7 Bsus4 | E | E')
    M = 'F#5:1.5 E5:.5~ D5:1~ A4:1~ | C#5:1.5 D5:.5~ E5:2~ | D5:1.5 C#5:.5~ B4:1~ F#4:1~ | A4:1 B4:3~ | F#5:1.5 E5:.5~ D5:1~ A5:1~ | B5:1.5 A5:.5~ F#5:2~ | G5:1 F#5:.5~ E5:.5~ D5:1~ B4:1~ | '
    N = 'B4:1 D5:1~ G5:1.5~ F#5:.5~ | E5:1 C#5:1~ A4:2~ | A5:1.5 G5:.5~ F#5:1~ C#5:1~ | D5:3 r:1 | B4:1 D5:1~ G5:1.5~ A5:.5~ | B5:1.5 A5:.5~ E5:1~ C#5:1~ | D5:4~ | r:4'
    s.mel('pm', i, M + 'D5:2 C#5:2', .5); s.mel('ob', a2, M + 'E5:2 C#5:2~', .55, swell=2); s.mel('horn', b, N, .55, tp=-12, swell=2.5); s.mel('ob', b + 16, 'G5:2 F#5:2~ | E5:4~ | F#5:4~ | A5:2 G5:2~', .4, swell=2) if False else s.mel('ob', b + 24, 'F#5:4 | A5:2 D6:2~', .42, swell=2)
    T = [('vns', 0, 1), ('horn', -12, .95), ('pm', 0, .7)]; multi(s, T, u, M + 'E5:2 C#5:2~', .74, swell=2) if False else [s.mel(t, u, M + 'E5:2 C#5:2~', .74 * w, tp + 2, swell=2, lint=t == 'vns') for t, tp, w in T]
    [s.mel(t, e1, N, .8 * w, tp + 2, swell=2, lint=t == 'vns') for t, tp, w in [('vns', 12, 1), ('horn', -12, 1), ('tbn', -12, .7)]]
    s.mel('vns', e2, 'C#5:1 E5:1~ A5:1.5~ G#5:.5~ | F#5:1 D#5:1~ B4:2~ | E5:2 G#5:2~ | C#5:4~ | G#4:2 B4:2~ | A4:2 F#4:2~ | {.8} E4:8~', .5, swell=2); s.mel('pm', e2 + 16, 'G#5:1.5 F#5:.5 E5:1 B4:1 | A5:1.5 G#5:.5 F#5:2 | {.8} E5:4 | (E4 B4 G#5):4', .42)
    arp(s, 'pno', 0, i, [0, 2, 3, 4, 3, 2, 3, 2], .4, 38); arp(s, 'pno', i, a3, [0, 2, 3, 4, 3, 2, 3, 1], .42, 38); arp(s, 'pno', a3, e2, [0, 2, 3, 4, 5, 4, 3, 2], .54, 38); arp(s, 'pno', e2, z - 8, [0, 2, 3, 4, 3, 2, 3, 1], .38, 38); s.chordn('pno', z - 8, 8, [40, 47, 56, 64], .36, .05)
    arp(s, 'harp', b, a3, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 3, 4, 5, 4, 3], .45, 45, .25); arp(s, 'harp', u, e2, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 3, 4, 5, 4, 3], .5, 45, .25)
    sect(s, 8, i, .3, 57, 74, swell=2); sect(s, i, a2, .3, 54, 70, swell=2); sect(s, a2, b, .4, 54, 70, swell=2); sect(s, b, a3, .46, 54, 72, swell=2); sect(s, a3, u, .56, 57, 76, swell=5, peak=.95); pad(s, ['vcs', 'vas', 'vas'], u, e2, .6, 50, 68, swell=2); pad(s, ['vcs', 'vas', 'vas'], e2, z, .34, 50, 68, swell=2)
    for x, d, c in s.span(a2, z): s.n('cb', x, d + .05, up(c.b, 28), .5 if x < b else .6 if x < u else .72 if x < e2 else .42)
    for a, e, v in ((b, a3, .42), (a3, u, .52), (u, e2, .6)):
        for x, d, c in s.span(a, e): L = tones(c, 55, 5); [s.n('sv', x + k * .5, .3, L[[4, 3, 2, 3][k % 4]], v * (1.15 if k % 4 == 0 else .85)) for k in range(int(d * 2))]; r = up(c.b, 38); [s.n('sc', x + k * .5, .35, r, v * (1.2 if k in (0, 3, 6) else .7)) for k in range(int(d * 2))]
    for x in np.arange(u, e2, 4): c = s.ch(x); [s.n('gl', x + h, 1.5, up(s.ch(x + h).pcs[j], 84), .42) for h, j in ((0, 2), (1.5, 1), (3, 2))]
    for x, d, c in s.span(u, e2): s.chordn('tbn', x, d, s.voice(c, 47, 60, None, 3), .42) if x < e1 else None
    groove(s, b, a3, {'bd': 'x.......', 'shd': '--------'}, .45, {'shd': .3}); groove(s, a3, u, {'floor': 'x.x.x.x.', 'bd': 'x...x...'}, .5); [s.d('floor', u - 2 + k * .25, .3 + .07 * k) for k in range(8)]
    groove(s, u, e2, {'bd': ['X.....x.', 'X..x..x.'], 'floor': 'x..x..x.', 'sn': '..x...x.', 'tamb': '..o...o.', 'hat': 'o-o-o-o-'}, .5, {'hat': -.3}); s.d('swell4', b - 4, .5); s.d('swell4', u - 4, .75); s.d('crash', u, .6, .2); s.d('swell2', e1 - 2, .6); s.d('crash', e1, .6, -.2); s.d('swell4', e2 - 4, .5); s.d('crash', e2, .45, .2); s.d('tree', z - 8, .4, .2)
    s.tempo = [(0, .94), (i, .97), (b, 1), (u, 1.04), (e2, 1.0), (z - 10, .88), (z, .6)]
    return s
