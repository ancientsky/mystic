#!/usr/bin/env python3
"""Builds assets/audio/*.mp3 and src/audio/manifest.js from two CC0 1.0 libraries.

  git clone --filter=blob:none https://github.com/sgossner/VSCO-2-CE a
  git clone --filter=blob:none https://github.com/sgossner/VCSL b
  python3 build-samples.py <folder holding a/ and b/> <repository root>

Needs numpy, scipy, soundfile and ffmpeg (libmp3lame). Each instrument becomes one
mono 32 kHz sprite: a sync tick, then its zones. Pitch is measured, not trusted from
the file name; sustained zones get a baked, cross-faded loop.
"""
import glob, json, os, re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfiltfilt

SRC, ROOT = sys.argv[1], sys.argv[2]
SR, TICK, FIRST, GAP = 32000, 0.1, 0.3, 0.14
PC = dict(zip(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], range(12)))
S, V, B = 'a/Strings/', 'a/VSCO 1 Percussion/', 'b/'
K = B + 'Idiophones/Struck Idiophones/'
M = B + 'Membranophones/Struck Membranophones/'
# name: (glob, include regex, midi lo, hi, spacing, seconds, kind)   kind: loop | hit
PITCHED = {
    'vn_p': (S + 'Violin Section/susVib/*.wav', '_v1', 55, 88, 3.5, 3.6, 'loop'),
    'vn_f': (S + 'Violin Section/susVib/*.wav', '_v2', 55, 88, 3.5, 3.6, 'loop'),
    'va': (S + 'Viola Section/susvib/*.wav', '_v1', 48, 77, 4.5, 3.6, 'loop'),
    'va_f': (S + 'Viola Section/susvib/*.wav', '_v2', 48, 77, 5, 3.2, 'loop'),
    'vc_p': (S + 'Cello Section/susvib/*.wav', '_v1', 36, 70, 4.5, 3.8, 'loop'),
    'vc_f': (S + 'Cello Section/susvib/*.wav', '_v3', 36, 70, 4.5, 3.6, 'loop'),
    'cb': (S + 'Solo Contrabass/SusVib/*.wav', '_v1', 26, 55, 4.5, 4.0, 'loop'),
    'vn_spic': (S + 'Violin Section/Spic/*.wav', '_v2_rr[12]', 55, 84, 4.5, 0.55, 'hit'),
    'va_spic': (S + 'Viola Section/spic/*.wav', '_v2_rr1', 48, 72, 5, 0.55, 'hit'),
    'vc_spic': (S + 'Cello Section/spic/*.wav', '_v2_RR[12]', 36, 65, 4.5, 0.6, 'hit'),
    'cb_spic': (S + 'Solo Contrabass/Spic/*.wav', '_v1_rr1', 26, 48, 5, 0.8, 'hit'),
    'vn_pizz': (S + 'Violin Section/Pizz/*.wav', '_v2_rr1', 55, 84, 5, 0.9, 'hit'),
    'vc_pizz': (S + 'Cello Section/pizzT/*.wav', '_v2_RR1', 36, 62, 5, 1.3, 'hit'),
    'vn_trem': (S + 'Violin Section/Trem/*.wav', '_v1', 55, 88, 5, 3.0, 'loop'),
    'vc_trem': (S + 'Cello Section/trem/*.wav', '_v[12]', 36, 64, 6, 3.0, 'loop'),
    'violin': (S + 'Solo Violin/Arco Vib/*.wav', '_p\\.', 55, 88, 3.5, 4.2, 'loop'),
    'violin_f': (S + 'Solo Violin/Arco Vib/*.wav', '_f\\.', 55, 88, 5, 3.6, 'loop'),
    'harp': (S + 'Harp/*.wav', '', 28, 96, 5.5, 3.0, 'hit'),
    'horn_p': ('a/Brass/F Horn/sus/*.wav', '_v1', 36, 77, 3.4, 3.6, 'loop'),
    'horn_f': ('a/Brass/F Horn/sus/*.wav', '_v3', 36, 77, 3.4, 3.4, 'loop'),
    'trumpet': ('a/Brass/Trumpet/sus/*.wav', '_v1', 55, 84, 5, 3.0, 'loop'),
    'trumpet_f': ('a/Brass/Trumpet/sus/*.wav', '_v3', 55, 84, 5, 3.0, 'loop'),
    'trombone': ('a/Brass/Tenor Trombone/sus/*.wav', '_v1', 34, 67, 5, 3.4, 'loop'),
    'trombone_f': ('a/Brass/Tenor Trombone/sus/*.wav', '_v[23]', 34, 67, 5, 3.4, 'loop'),
    'tuba': ('a/Brass/Tuba/sus/*.wav', '_v2', 26, 53, 5.5, 3.2, 'loop'),
    'flute': ('a/Woodwinds/Flute/susvib/*.wav', '', 60, 91, 4.5, 3.6, 'loop'),
    'oboe': ('a/Woodwinds/Oboe/Vib/*.wav', '_v1', 58, 86, 5, 3.4, 'loop'),
    'clarinet': ('a/Woodwinds/Clarinet/susLong/*.wav', '_v2', 50, 86, 5, 3.6, 'loop'),
    'bassoon': ('a/Woodwinds/Bassoon/vib/*.wav', '_v2', 34, 67, 5.5, 3.2, 'loop'),
    'piano': (B + 'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*.wav', '_vl2', 26, 100, 5, 5.0, 'hit'),
    'piano_f': (B + 'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*.wav', '_vl4', 26, 96, 7, 4.2, 'hit'),
    'parlour': (B + 'Chordophones/Zithers/Upright Piano, Knight/Sustains/*.wav', '_vl1_rr1', 36, 92, 6.5, 3.0, 'hit'),
    'reed': (B + 'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/*.wav', '', 48, 91, 5, 2.6, 'loop'),
    'mute_tpt': ('a/Brass/Trumpet/harmonM-sus/*.wav', '_v1', 55, 84, 5.5, 2.8, 'loop'),
    'fm': (B + 'Electrophones/TX81Z/FM Piano/*.wav', '_vl2', 36, 96, 8, 2.4, 'hit'),
    'bamboo': (B + 'Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib/*.wav', '', 60, 91, 4.5, 3.4, 'loop'),
    'pluck': (B + 'Chordophones/Composite Chordophones/Folk Harp/*.wav', 'Normal.*_v2', 36, 86, 7, 2.6, 'hit'),
    'vibes_bow': (K + 'Vibraphone/Bowed/*.wav', '', 45, 92, 6, 5.0, 'hit'),
    'glass': (B + 'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav', '', 40, 100, 3, 4.0, 'loop'),
    'glock': ('a/Percussion/Glock/*.wav', '', 60, 110, 6, 2.0, 'hit'),
    'chime': (K + 'Hand Chimes/*.wav', '', 40, 100, 7, 3.0, 'hit'),
    'bell': (K + 'Tubular Bells 1/*.wav', '_(p|pp)_', 40, 90, 6, 4.5, 'hit'),
    'timp': (M + 'Timpani 1/Hit/*.wav', '_v[45]_rr1', 30, 62, 3, 2.4, 'hit'),
    'timp_roll': (M + 'Timpani 1/Roll/*.wav', '_v[45]_', 30, 62, 3, 3.6, 'loop'),
}
# Unpitched: ordered list of (key, file glob, seconds)
RT = M + 'Snare Drum, Rope Tension/'
HITS = [
    ('bass1', M + 'Bass Drum 1/*hit_v5_rr1*', 2.6), ('bass2', M + 'Bass Drum 1/*hit_v7_rr1*', 3.0), ('bass3', M + 'Bass Drum 1/*hit_v3_rr2*', 2.2),
    ('frame1', M + 'Frame Drum/HDrumL_Hit_v3_rr1*', 1.6), ('frame2', M + 'Frame Drum/HDrumL_Hit_v2_rr2*', 1.4), ('frame3', M + 'Frame Drum/HDrumL_HitMuted_v3_rr1*', 0.7),
    ('giant1', V + 'drums/other/ethnic/giant/hand/*hit_ff_1*', 1.6), ('giant2', V + 'drums/other/ethnic/giant/hand/*hit_f_2*', 1.4), ('giant3', V + 'drums/other/ethnic/giant/mallet/*', 1.8),
    ('field1', V + 'drums/snare/drum3_marching/snare3_f_1*', 0.6), ('field2', V + 'drums/snare/drum3_marching/snare3_p_1*', 0.5), ('field3', V + 'drums/snare/drum3_marching/snare3_pp_1*', 0.5), ('field4', V + 'drums/snare/drum3_marching/snare3_p_3*', 0.5),
    ('click', V + 'drums/snare/drum3_marching/snare3_click_1*', 0.3),
    ('swell', V + 'varMetal/Cymbals/susp/*roll*', 5.0), ('scrape', V + 'varMetal/Cymbals/susp/susp_FX_scrape_1*', 2.5), ('cymbal', V + 'varMetal/Cymbals/susp/susp_hit_hardmall_mf*', 4.0),
    ('gong', K + 'Gong 1/gong_mf*', 6.0), ('gong_soft', K + 'Gong 1/gong_p*', 6.0), ('gong_scrape', K + 'Gong 1/gong_scrape*', 4.0),
    ('anvil', K + 'Anvil/*Hit1_v2*', 1.6), ('wood', K + 'Woodblock/*', 0.4),
]


def load(path, channel=None):
    x, sr = sf.read(path, always_2d=True)
    # One microphone, not a sum: spaced pairs comb-filter when folded to mono.
    lv = (x ** 2).mean(0)
    x = x[:, int(np.argmax(lv))]
    g = np.gcd(sr, SR)
    return resample_poly(x, SR // g, sr // g)


def note_of(path):
    base = os.path.basename(path)
    m = re.findall(r'(?<![A-Za-z])([A-G]#?)(-?\d)(?!\d)', base)
    return PC[m[-1][0]] + 12 * (int(m[-1][1]) + 1) if m else None


def pitch(x, hint, lo, hi, octaves=range(-3, 4)):
    """Fractional MIDI pitch: best harmonic comb near the hinted pitch class, any octave in range."""
    seg = x[int(0.35 * SR):int(0.35 * SR) + SR] if len(x) > 1.4 * SR else x[int(0.06 * SR):]
    n = 1 << 17
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n)) ** 0.5
    def at(f):
        i = f * n / SR
        return spec[int(i)] * (1 - i % 1) + spec[int(i) + 1] * (i % 1) if i < len(spec) - 2 else 0
    best = (-1, hint)
    for octv in octaves:
        base = hint + 12 * octv
        if not lo - 3 <= base <= hi + 3:
            continue
        for c in np.arange(-0.7, 0.71, 0.02):
            f = 440 * 2 ** ((base + c - 69) / 12)
            on = sum(at(f * k) / k ** 0.5 for k in range(1, 9))
            off = sum(at(f * (k - 0.5)) / k ** 0.5 for k in range(1, 9))
            s = on - 1.0 * off
            if s > best[0]:
                best = (s, base + c)
    return round(float(best[1]), 2)


def trim(x):
    env = np.sqrt(np.convolve(x ** 2, np.ones(160) / 160, 'same'))
    i = int(np.argmax(env > env.max() * 0.03))
    return x[max(0, i - 120):]


def make_loop(x, seconds):
    """Attack plus body, ending in a copy of the loop head so [ls, le] repeats without a seam."""
    n = min(int(seconds * SR), len(x) - 1)
    xf = int(0.32 * SR)
    best = None
    env = np.sqrt(np.convolve(x ** 2, np.ones(3200) / 3200, 'same'))
    for le in range(int(n * 0.72), n - int(0.06 * SR), 400):
        for ls in range(int(0.5 * SR), le - int(1.1 * SR), 400):
            if ls < xf:
                continue
            a, b = x[ls - 1600:ls], x[le - 1600:le]
            c = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
            score = c - 0.8 * abs(np.log(env[ls] / (env[le] + 1e-9))) + 0.1 * (le - ls) / SR
            if best is None or score > best[0]:
                best = (score, ls, le, c)
    if best is None:
        return x[:n], 0, 0
    _, ls, le, c = best
    y = x[:le].copy()
    r = np.linspace(0, 1, xf)
    head = x[ls - xf:ls]
    c = max(0.0, c)
    fi, fo = np.sin(r * np.pi / 2), np.cos(r * np.pi / 2)
    norm = np.sqrt(fi ** 2 + fo ** 2 + 2 * c * fi * fo)  # constant level whatever the correlation
    y[le - xf:le] = (y[le - xf:le] * fo + head * fi) / norm
    return np.concatenate([y, x[ls:ls + int(0.07 * SR)]]), ls / SR, le / SR


def sprite(name, zones):
    out = np.zeros(int(FIRST * SR))
    out[int(TICK * SR):int(TICK * SR) + 4] = [0.9, -0.9, 0.9, -0.9]
    meta = []
    for z in zones:
        at = len(out) / SR
        meta.append([z['m'], round(at, 5), round(len(z['x']) / SR, 4), round(z['ls'], 5), round(z['le'], 5)])
        out = np.concatenate([out, z['x'], np.zeros(int(GAP * SR))])
    out = np.clip(out, -0.99, 0.99)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, out, SR, subtype='PCM_16')
        dst = f'{ROOT}/assets/audio/{name}.mp3'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', t.name, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', '4', dst], check=True)
    print(f'{name:11s} {len(zones):2d} zones {len(out) / SR:6.1f} s {os.path.getsize(dst) / 1024:6.0f} KB', [z['m'] for z in zones])
    return {'dur': round(len(out) / SR, 2), 'zones': meta}


def find(pattern):
    return sorted(glob.glob(os.path.join(SRC, glob.escape(pattern).replace('[*]', '*').replace('[[]', '['))))


manifest, only = {}, sys.argv[3:]
for name, (pat, inc, lo, hi, step, secs, kind) in PITCHED.items():
    if only and name not in only:
        continue
    cand = []
    for f in find(pat):
        if not re.search(inc, os.path.basename(f)):
            continue
        hint = note_of(f)
        x = trim(load(f))
        if hint is None:  # timpani: pitch by measurement alone
            hint = max(range(12), key=lambda p: 0) + 36
            seg = np.abs(np.fft.rfft(x[int(.15 * SR):int(1.4 * SR)] * np.hanning(int(1.4 * SR) - int(.15 * SR)), 1 << 17))
            fr = np.fft.rfftfreq(1 << 17, 1 / SR)
            w = (fr > 55) & (fr < 230)
            m = round(69.0 + 12 * np.log2(fr[w][np.argmax(seg[w])] / 440).item(), 2)
        else:
            m = pitch(x, hint, lo, hi)
        cand.append([m, f, x, hint])
    if cand and cand[0][3] is not None and name[:4] != 'timp':
        # A library names octaves consistently: take the majority reading, then re-measure cents.
        votes = [round((c[0] - c[3]) / 12) for c in cand]
        octv = max(set(votes), key=votes.count)
        odd = [(os.path.basename(c[1]), v) for c, v in zip(cand, votes) if v != octv]
        if odd:
            print('   ', name, 'octave', octv, 'overrides', odd[:9])
        for c in cand:
            c[0] = pitch(c[2], c[3], -99, 199, [octv])
    cand.sort(key=lambda c: c[0])
    zones, last = [], None
    for m, f, x, _ in cand:
        rr = last is not None and abs(m - last) < 0.8 and re.search(r'rr\[12\]', inc, re.I) and sum(abs(z['m'] - m) < 0.8 for z in zones) < 2
        if not lo - 1 <= m <= hi + 1 or (last is not None and m - last < step - 0.8 and not rr):
            continue
        f0 = 440 * 2 ** ((m - 69) / 12)
        x = sosfiltfilt(butter(2, max(20, f0 * 0.6), 'high', fs=SR, output='sos'), x)
        ls = le = 0
        if kind == 'loop':
            x, ls, le = make_loop(x, secs)
            x = x / np.sqrt(np.mean(x[int(0.4 * SR):] ** 2)) * 0.12
            pk = np.abs(x).max()
            if pk > 0.95:
                x = x * 0.95 / pk
        else:
            x = x[:int(secs * SR)].copy()
            fade = min(len(x) // 2, int(0.35 * SR))
            x[-fade:] *= np.linspace(1, 0, fade) ** 2
            x = x / np.abs(x).max() * 0.8
        zones.append({'m': m, 'x': x, 'ls': ls, 'le': le})
        last = m
    if not zones:
        print('!! nothing for', name)
        continue
    manifest[name] = sprite(name, zones)

if not only or 'perc' in only:
    zones, keys = [], []
    for key, pat, secs in HITS:
        files = find(pat)
        if not files:
            print('!! missing', key, pat)
            continue
        x = trim(load(files[0]))[:int(secs * SR)]
        fade = min(len(x) // 2, int(0.4 * SR))
        x[-fade:] *= np.linspace(1, 0, fade) ** 2
        zones.append({'m': len(keys), 'x': x / np.abs(x).max() * 0.85, 'ls': 0, 'le': 0})
        keys.append(key)
        print('   ', key, os.path.basename(files[0]), round(len(x) / SR, 2))
    manifest['perc'] = {**sprite('perc', zones), 'keys': keys}

# Short or breathy notes on which the automatic detector is a few cents off, corrected by spectrum.
RETUNE = {'vn_pizz': {62.08: 61.81, 69.18: 69.03}, 'flute': {81.12: 80.89, 88.04: 87.97}}
for name, fix in RETUNE.items():
    for z in manifest.get(name, {}).get('zones', []):
        z[0] = fix.get(z[0], z[0])

path = f'{ROOT}/src/audio/manifest.js'
if only and os.path.exists(path):
    old = json.loads(open(path).read().split('MANIFEST = ')[1].split(';\n')[0])
    manifest = {**old, **manifest}
with open(path, 'w') as fh:
    fh.write('// Generated by dev/audio-build/build-samples.py. Do not edit.\n'
             '// zones: [midi pitch, start s, length s, loop start s, loop end s] (loop times relative to the zone; 0,0 = one-shot)\n'
             f'export const TICK = {TICK};\nexport const MANIFEST = ' + json.dumps(manifest, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
print('total', round(sum(m['dur'] for m in manifest.values())), 's')
