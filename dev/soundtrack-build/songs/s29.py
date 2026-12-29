from parts import *
def make():
    # Chain of Transmission: a permutation fugue. One voice has the tune, then hands it on. Count the contacts.
    s = Song('29-chain', 92, target=-15.5, tail=6, warm=.06)
    H = {'chamber': .22, 'church': .06}; q = [('peak', 2800, -2.5, 1)]
    s.track('v1', 'violin', lu=0, pan=-.32, eq=[('hp', 190)] + q, send=H, vib=8); s.track('v2', 'violin', lu=-1.5, pan=-.08, eq=[('hp', 180), ('high', 4000, -2)] + q, send=H, vib=8); s.track('v3', 'cello', lu=-1, pan=.2, eq=[('hp', 110), ('peak', 1200, 1.5, 1)], send=H, vib=14); s.track('v4', 'cello', lu=-1, pan=.36, eq=[('hp', 50)], send=H, vib=14)
    s.track('cb', 'bassarco', lu=-6, eq=[('hp', 32)], send={'chamber': .15}); s.track('pno', 'piano', lu=-5, send={'hall': .25}, **PNO); s.track('mar', 'marimba', lu=-7, pan=-.2, send=H); strings(s, -8, .3); s.drums(-9, send={'hall': .25})
    S_ = 'A4:1 D5:1 F5:.75 E5:.25 D5:.5 F5:.5 | E5:.75 D5:.25 C#5:.5 E5:.5 A4:.5 B4:.5 C#5:.5 A4:.5'; C1 = 'F4:1.5 E4:.5 D4:1 A4:1 | G4:1.5 F4:.5 E4:1 G4:1'
    C2 = 'D4:.25 E4:.25 F4:.25 G4:.25 A4:.5 D4:.5 r:.5 A4:.25 G4:.25 F4:.25 E4:.25 D4:.25 F4:.25 | E4:.5 A3:.5 r:.5 A4:.25 G4:.25 F4:.25 E4:.25 D4:.25 E4:.25 C#4:.5 A3:.5'; BS = 'D3:1 r:1 D3:.5 F3:.5 A3:.5 D3:.5 | A2:1 r:1 A2:.5 C#3:.5 E3:.5 G3:.5'
    MID = dict(v1=76, v2=69, v3=60, v4=46)
    def put(tr, line, at, key=0, major=False, v=.6, aug=1):
        toks = line.replace('|', '').split(); ns = []
        for t in toks:
            a, d = t.split(':'); d = float(d) * aug
            if a == 'r': ns.append((None, d)); continue
            m = midi(a); m += 1 if major and m % 12 in (5, 0, 10) else 0; ns.append((m + key, d))
        mm = np.mean([m for m, _ in ns if m]); sh = 12 * round((MID[tr] - mm) / 12); x = at
        for i, (m, d) in enumerate(ns):
            if m: s.n(tr, x, d * (.92 if d >= .5 else 1), m + sh, v * (1.12 if line is S_ and i < 3 else 1), rel=.1)
            x += d
    def unit(at, key, who, major=False, v=.6):
        nm = {0: 'D', 7: 'A', 3: 'F', 10: 'C', 5: 'G', 8: 'Bb'}[key]; s.chords(at, f"{nm}{'' if major else 'm'} | {['A','','','E','','G','','E','F','','G'][0] if 0 else NOTE[(9 + key) % 12]}7")
        for line, tr in who: put(tr, line, at, key, major, v * (1.08 if line is S_ else .74 if line is not C2 else .66))
        return at + 8
    NOTE = {9: 'A', 4: 'E', 0: 'C', 7: 'G', 2: 'D', 5: 'F'}
    def episode(at, tp, v, sw=False):
        s.chords(at, {0: 'Dm Gm | C7 Fmaj7 | Bbmaj7 Em7b5 | A7 Dm', 3: 'Fm Bbm | Eb7 Abmaj7 | Dbmaj7 Gm7b5 | C7 Fm', -4: 'Bbm Ebm | Ab7 Dbmaj7 | Gbmaj7 Cm7b5 | F7 Bbm', -5: 'Am Dm | G7 Cmaj7 | Fmaj7 Bm7b5 | E7 Am'}[tp])
        a, b = ('v2', 'v1') if sw else ('v1', 'v2'); o = 0
        s.mel(a, at, 'F5:3 D5:.5 F5:.5 | E5:3 C5:.5 E5:.5 | D5:3 Bb4:.5 D5:.5 | C#5:2 D5:2', v, tp + o, lint=False, swell=2); s.mel(b, at, 'A4:1 C5:1 Bb4:3 | '.replace(' | ', ' ') + 'G4:.5 Bb4:.5 A4:3 F4:.5 A4:.5 G4:3 E4:.5 G4:.5 F4:1', v * .85, tp, lint=False, swell=2)
        for x, d, c in s.span(at, at + 16):
            L = [up(p, 53) for p in c.pcs[:3]]; L.sort(); [s.n('v3', x + k * .25, .24, L[j], v * (.85 if k % 4 else 1), rel=.08) for k, j in enumerate((0, 1, 2, 1, 0, 2, 1, 2))]; r = up(c.b, 38); [s.n('v4', x + k * .5, .45, m, v) for k, m in enumerate((r, r + 12, r, r + 12))]
        return at + 16
    t = 0
    t = unit(t, 0, [(S_, 'v3')], v=.52); t = unit(t, 7, [(S_, 'v2'), (C1, 'v3')], v=.55); s.chords(t, 'Am A7'); put('v2', 'C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5 C#4:.5'.replace('G4', 'G4'), t, v=.5); put('v3', 'E4:1 C4:1 A3:1 G3:1', t, v=.45); t += 4
    t = unit(t, 0, [(S_, 'v1'), (C1, 'v2'), (C2, 'v3')], v=.6); t = unit(t, 7, [(S_, 'v4'), (C1, 'v1'), (C2, 'v2')], v=.62); k = episode(t, -5, .56); t = k
    t = unit(t, 3, [(S_, 'v2'), (C1, 'v1'), (BS, 'v4')], True, .6); t = unit(t, 10, [(S_, 'v1'), (C2, 'v3'), (C1, 'v2'), (BS, 'v4')], True, .64); mid = t; t = unit(t, 5, [(S_, 'v4'), (C2, 'v1'), (C1, 'v3')], False, .64); t = unit(t, 0, [(S_, 'v3'), (C2, 'v2'), (C1, 'v1'), (BS, 'v4')], False, .68); t = episode(t, 0, .64, True)
    # the second wave: heartbeat underneath, entries every two beats over a dominant pedal
    st = t; s.chords(t, 'A7sus4 | A7 | A7sus4 | A7 | Dm/A | A7 | Bbmaj7/A | A7b9'); HD = 'A4:1 D5:1 F5:.75 E5:.25 D5:.5 F5:.5 E5:2'
    for j, (tr, key) in enumerate((('v3', 0), ('v2', 7), ('v1', 0), ('v4', 7), ('v2', 0), ('v3', 7), ('v1', 5))): put(tr, HD if j != 3 else 'A4:1 D5:1 F5:1 E5:1', t + 3 * j if j < 7 else 0, key if key != 7 or j == 3 else 7, False, .5 + .035 * j)
    s.mel('v1', t + 24, 'Bb5:1 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 F5:.5 | E5:1 G5:1 Bb5:1 C#6:1', .74, lint=False); s.mel('v2', t + 24, 'D5:2 F5:2 | C#5:2 E5:1 G5:1', .66, lint=False); s.mel('v3', t + 24, 'F4:2 D4:2 | G4:2 E4:2', .62, lint=False)
    for x in np.arange(t, t + 32, .5): s.n('cb', x, .5, 33, .34 + .3 * (x - t) / 32)
    t += 32; cl = t
    for r_ in range(2):
        t = unit(t, 0, [(S_, 'v1'), (C2, 'v2'), (C1, 'v3'), (BS, 'v4')] if r_ == 0 else [(S_, 'v2'), (C2, 'v1'), (C1, 'v3'), (BS, 'v4')], False, .76); t = unit(t, 7 if r_ == 0 else 5, [(S_, 'v3'), (C2, 'v1'), (C1, 'v2'), (BS, 'v4')] if r_ == 0 else [(S_, 'v1'), (C2, 'v3'), (C1, 'v2'), (BS, 'v4')], False, .76)
    t = episode(t, 0, .78); ce = t
    s.chords(t, 'Gm A7 | Dm Bbmaj7 | Gm6 A7 | D | D'); s.mel('v1', t, 'Bb5:1.5 A5:.5 G5:1 E5:1 | F5:1 A5:1 D6:2 | Bb5:1 G5:1 E5:1 C#5:1 | D5:4~ | {.8} F#5:4', .74, lint=False, swell=2); s.mel('v2', t, 'D5:2 C#5:2 | D5:2 F5:2 | D5:2 C#5:1 G4:1 | A4:4 | A4:4', .66, lint=False); s.mel('v3', t, 'G4:2 G4:2 | A4:2 D4:2 | G4:2 E4:2 | F#4:8', .62, lint=False); s.mel('v4', t, 'G2:2 A2:2 | D3:2 Bb2:2 | G2:2 A2:2 | D2:8', .7, lint=False)
    z = t + 20
    for x, d, c in s.span(cl, ce): r = up(c.b, 26); s.chordn('pno', x, d, [r, r + 12], .55); [s.n('mar', x + k * .25, .5, tones(c, 50, 6)[[0, 2, 3, 1, 4, 3, 2, 4][k % 8]], .5 * (1.2 if k % 4 == 0 else .8)) for k in range(int(d * 4))]; s.n('cb', x, d, up(c.b, 28), .66)
    pad(s, ['vcs', 'vas', 'vns'], cl, ce, .42, 53, 72, swell=2); pad(s, ['vcs', 'vas', 'vns'], ce, z, .5, 50, 69, swell=2); s.chordn('pno', ce + 12, 8, [26, 38, 45, 50, 54, 57], .5, .03)
    groove(s, st, cl, {'kick': 'x-......' * 1}, .55); groove(s, st + 16, cl, {'floor': 'x..x..x.'}, .45); [s.d('floor', cl - 2 + k * .25, .35 + .06 * k) for k in range(8)]
    groove(s, cl, ce, {'kick': ['X.....x.X.......', 'X.....x...x..x..'], 'rim': '....X.......X...', 'cabasa': 'o-x-o-x-o-x-o-x-', 'floor': ['................', '............x.xx']}, .58, {'cabasa': .3}); s.d('swell4', cl - 4, .6); s.d('crash', cl, .45, .2); s.d('crash', cl + 32, .4, -.2); s.d('bd', ce + 12, .7); s.d('gong', ce + 12, .3)
    s.tempo = [(0, .97), (st, 1.02), (cl, 1.06), (ce, 1.04), (ce + 10, .82), (z, .6)]
    return s
