"""Instrument bank: reads the recorded libraries, measures pitch and level, caches 48 kHz arrays."""
import glob, os, re, struct, sys, pickle
import numpy as np, soundfile as sf, soxr
SR = 48000
SMP = os.environ.get('OST_SAMPLES', os.path.expanduser('~/samples'))
SF2 = '/usr/share/sounds/sf2/MuseScore_General_Full.sf2'
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cache')
PC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}

def note_of(base, first=False):
    m = re.findall(r'(?:^|(?<=[_\s\-]))([A-Ga-g])([#b]?)(-?\d)(?![0-9])', base)
    if not m: return None
    n, acc, o = m[0] if first else m[-1]
    return PC[n.lower()] + {'#': 1, 'b': -1, '': 0}[acc] + 12 * (int(o) + 1)

def yin(x, hint, span=2.0, choose=None):
    """f0 (midi) near hint +- span semitones by normalised autocorrelation on a body segment."""
    a = int(.25 * SR); L = int(.5 * SR)
    if len(x) < a + L: a = int(.04 * SR); L = min(L, len(x) - a)
    s = x[a:a + L] * np.hanning(L)
    if np.abs(s).max() < 1e-5: return None, 0
    N = 1 << int(np.ceil(np.log2(2 * L)))
    ac = np.fft.irfft(np.abs(np.fft.rfft(s, N)) ** 2)[:L // 2]
    w = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(L), N)) ** 2)[:L // 2]
    ac = ac / (w / w[0] + 1e-9) / ac[0]
    lo = SR / (440 * 2 ** ((hint + span - 69) / 12)); hi = SR / (440 * 2 ** ((hint - span - 69) / 12))
    # use a multiple of the period for better cents resolution
    best = (-9, None)
    k = max(1, int(1200 / hi)); i0, i1 = int(lo * k), int(hi * k) + 2
    if i1 >= len(ac): return None, 0
    grid = np.arange(-span, span, .01); per = SR / (440 * 2 ** ((hint + grid - 69) / 12))
    sc = np.zeros(len(grid))
    for j in (1, k, 2 * k):
        if hi * j + 2 < len(ac): sc += np.interp(per * j, np.arange(len(ac)), ac)
    i = int(np.argmax(sc)); return hint + grid[i], sc[i]

def kw(x):  # crude loudness weighting
    y = np.empty_like(x); y[0] = x[0]; y[1:] = x[1:] - .6 * x[:-1]
    return y * .6 + x * .4

def level(x):
    """loudest 80 ms (in the first 1.2 s), weighted"""
    m = x.mean(1) if x.ndim > 1 else x
    y = kw(m[:int(1.2 * SR)]) ** 2; n = int(.08 * SR)
    if len(y) < n: return float(np.sqrt(y.mean() + 1e-12))
    c = np.cumsum(np.concatenate([[0], y])); return float(np.sqrt((c[n:] - c[:-n]).max() / n + 1e-12))

def load(path):
    x, sr = sf.read(path, always_2d=True, dtype='float32')
    if sr != SR: x = soxr.resample(x, sr, SR, 'HQ').astype(np.float32)
    return x

def trim(x, pre=.002, thr=.02):
    m = np.abs(x).max(1); w = 48
    e = np.convolve(m, np.ones(w) / w, 'same'); i = int(np.argmax(e > e.max() * thr)); i = max(0, i - int(pre * SR))
    return x[i:]

_sf2 = {}
def sf2_samples():
    if _sf2: return _sf2
    f = open(SF2, 'rb'); size = os.path.getsize(SF2); ch = {}
    f.seek(12)
    def walk(end):
        while f.tell() < end:
            i = f.read(4); n = struct.unpack('<I', f.read(4))[0]; p = f.tell()
            if i == b'LIST': f.read(4); walk(p + n)
            else: ch[i.decode()] = (p, n)
            f.seek(p + n + (n & 1))
    walk(size); f.seek(ch['shdr'][0]); sh = f.read(ch['shdr'][1])
    for i in range(0, len(sh) - 46, 46):
        n, a, b, ls, le, sr, k, c, l, t = struct.unpack('<20sIIIIIBbHH', sh[i:i + 46])
        f.seek(ch['smpl'][0] + a * 2); x = None
        _sf2[n.split(b'\0')[0].decode('latin1')] = (ch['smpl'][0], a, b, ls, le, sr, k, c)
    return _sf2

def sf2_get(name):
    base, a, b, ls, le, sr, k, c = sf2_samples()[name]
    with open(SF2, 'rb') as f: f.seek(base + a * 2); x = np.frombuffer(f.read((b - a) * 2), '<i2').astype(np.float32) / 32768
    r = SR / sr; y = soxr.resample(x, sr, SR, 'HQ').astype(np.float32)
    return y[:, None], k - c / 100, (ls - a) * r, (le - a) * r

S = SMP + '/'; K = S + 'b/Idiophones/Struck Idiophones/'
# name: glob, include-regex, layer-fn, max seconds, mono?, sustained?
def lay(rx, table=None): return lambda b: (lambda m: 0 if not m else (table[m.group(1)] if table else int(m.group(1))))(re.search(rx, b))
SPEC = {
 'piano': (S + 'salamander/Samples/*.flac', r'^[A-G]#?\dv(3|5|7|9|11|13|15)\.', lay(r'v(\d+)\.'), 14, False, False),
 'upright': (S + 'b/Chordophones/Zithers/Upright Piano, Knight/Sustains/*.wav', '', lay(r'_vl?(\d)'), 9, False, False),
 'nylon': (S + 'nylon/samples/*.flac', '', lambda b: 1, 6, True, False),
 'arch': (S + 'shiny/Samples/acoustic/*_1.wav', r'_vl\d', lay(r'_vl(\d)'), 5, True, False),
 'bass': (S + 'meatbass/Samples/pizz/*.wav', r'^[a-g]b?\d_vl', lay(r'_vl(\d)'), 5, True, False),
 'bassarco': (S + 'meatbass/Samples/arco/*.wav', r'_vl[1-4]', lay(r'_vl(\d)'), 7, True, True),
 'alto': (S + 'weresax/Samples/alto/*_cnd.wav', r'_[pf]_', lay(r'_([pf])_', {'p': 1, 'f': 2}), 8, True, True),
 'tenor': (S + 'b/Aerophones/Reed Aerophones/Tenor Saxophone/*/*.wav', '', lambda b: 1, 6, True, True),
 'violin': (S + 'a/Strings/Solo Violin/Arco Vib/*.wav', '', lay(r'_([pf])\.', {'p': 1, 'f': 2}), 9, True, True),
 'vlnspic': (S + 'a/Strings/Solo Violin/spic/*.wav', '', lambda b: 1, 2, True, False),
 'vlnpizz': (S + 'a/Strings/Solo Violin/Pizz/*.wav', '', lambda b: 1, 2, True, False),
 'erhu': (S + 'erhu/Samples/sus/*.wav', '', lambda b: 1, 9, True, True),
 'vibes': (K + 'Vibraphone/Soft Mallets/*.wav', '', lay(r'_v(\d)_'), 9, False, False),
 'vibesbow': (K + 'Vibraphone/Bowed/*.wav', '', lambda b: 1, 12, False, False),
 'harmon': (S + 'a/Brass/Trumpet/harmonM-sus/*.wav', '', lay(r'_v(\d)_'), 8, True, True),
 'flute': (S + 'a/Woodwinds/Flute/susvib/*.wav', '', lay(r'_v(\d)_'), 8, True, True),
 'clarinet': (S + 'a/Woodwinds/Clarinet/susLong/*.wav', '', lay(r'_v(\d)_'), 8, True, True),
 'vns': (S + 'a/Strings/Violin Section/susVib/*.wav', '', lay(r'_v(\d)'), 9, False, True),
 'vas': (S + 'a/Strings/Viola Section/susvib/*.wav', '', lay(r'_v(\d)'), 9, False, True),
 'vcs': (S + 'a/Strings/Cello Section/susvib/*.wav', '', lay(r'_v(\d)'), 9, False, True),
 'cello': (S + 'bcello/Samples/sus/*.wav', '', lay(r'_vl?(\d)'), 9, True, True),
 'vnspic': (S + 'a/Strings/Violin Section/Spic/*.wav', '', lay(r'_v(\d)'), 2, False, False),
 'vaspic': (S + 'a/Strings/Viola Section/spic/*.wav', '', lay(r'_v(\d)'), 2, False, False),
 'vcspic': (S + 'a/Strings/Cello Section/spic/*.wav', '', lay(r'_v(\d)'), 2, False, False),
 'vnpizz': (S + 'a/Strings/Violin Section/Pizz/*.wav', '', lay(r'_v(\d)'), 3, False, False),
 'tranh': (S + 'b/Chordophones/Zithers/Dan Tranh/Normal/*.wav', '', lay(r'_(mf|f|ff)_', {'mf': 1, 'f': 2, 'ff': 3}), 6, False, False),
 # second album
 'horn': (S + 'a/Brass/F Horn/sus/*.wav', '', lay(r'_v(\d)'), 9, True, True), 'hornst': (S + 'a/Brass/F Horn/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False),
 'tbn': (S + 'a/Brass/Tenor Trombone/sus/*.wav', '', lay(r'_v(\d)'), 9, True, True), 'tbnst': (S + 'a/Brass/Tenor Trombone/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False),
 'tpt': (S + 'a/Brass/Trumpet/susvib/*.wav', '', lay(r'_v(\d)'), 9, True, True), 'tptst': (S + 'a/Brass/Trumpet/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False),
 'tuba': (S + 'a/Brass/Tuba/sus/*.wav', '', lay(r'_v(\d)'), 9, True, True), 'tubast': (S + 'a/Brass/Tuba/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False),
 'bsn': (S + 'a/Woodwinds/Bassoon/vib/*.wav', '', lay(r'_v(\d)'), 9, True, True), 'bsnst': (S + 'a/Woodwinds/Bassoon/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False),
 'oboe': (S + 'a/Woodwinds/Oboe/Vib/*.wav', '', lay(r'_v(\d)'), 9, True, True), 'flst': (S + 'a/Woodwinds/Flute/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False), 'clst': (S + 'a/Woodwinds/Clarinet/stac/*.wav', '', lay(r'_v(\d)'), 2, True, False),
 'harp': (S + 'b/Chordophones/Composite Chordophones/Concert Harp/*.wav', '', lay(r'_(p|mp|mf|f)\d', {'p': 1, 'mp': 1, 'mf': 1, 'f': 2}), 7, False, False),
 'marimba': (K + 'Marimba/*.wav', '', lay(r'_(soft|med|loud)_', {'soft': 1, 'med': 2, 'loud': 3}), 4, False, False), 'glock': (K + 'Glockenspiel/*.wav', '', lay(r'_(soft|medium|loud)_', {'soft': 1, 'medium': 2, 'loud': 3}), 5, False, False),
 'xylo': (K + 'Xylophone/Medium Mallets/*.wav', '', lambda b: 1, 2, False, False), 'bells': (K + 'Tubular Bells 1/*.wav', '', lambda b: 1, 9, False, False),
 'fmp': (S + 'b/Electrophones/TX81Z/FM Piano/*.wav', '', lay(r'_vl(\d)'), 7, False, False), 'harmo': (S + 'b/Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib/*.wav', '', lambda b: 1, 9, True, True),
 'ocar': (S + 'b/Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib/*.wav', '', lambda b: 1, 9, True, True), 'rec': (S + 'b/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*.wav', '', lambda b: 1, 9, True, True),
 'kalimba': (S + 'b/Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav', '', lay(r'_vl(\d)'), 5, False, False), 'hchd': (S + 'b/Chordophones/Zithers/Harpsichord, French/Sustains/*.wav', '', lambda b: 1, 6, False, False),
 'vapizz': (S + 'a/Strings/Viola Section/pizz/*.wav', '', lay(r'_v(\d)'), 3, False, False), 'vcpizz': (S + 'a/Strings/Cello Section/pizzT/*.wav', '', lay(r'_v(\d)'), 3, False, False), 'vatrem': (S + 'a/Strings/Viola Section/trem/*.wav', '', lay(r'_v(\d)'), 9, False, True), 'vlntrem': (S + 'a/Strings/Solo Violin/Trem/*.wav', '', lay(r'_v(\d)'), 9, True, True),
}
NAMED_OCTAVE = {'piano', 'nylon', 'harp'}
SF = {'acc': 'Accordion ', 'rhodes': 'Rhodes ', 'jazzgtr': 'Jazz Guitar ', 'fbass': 'Finger Bass ', 'clean': 'Clean F', 'steel': 'Steel ', 'organ': 'Rock Organ ', 'choir': 'Ahh Choir ', 'banjo': 'Banjo ', 'barisax': 'Sax-Baritone '}
SFLOOP = {'acc', 'organ', 'choir', 'barisax'}

def build(name):
    from concurrent.futures import ThreadPoolExecutor
    if name in SF:
        pre = SF[name]
        Z = []
        for n in sf2_samples():
            if n.startswith(pre) and not n.endswith('-R') and 'Gtr' not in n:
                x, m, ls, le = sf2_get(n)
                p, _ = yin(x[:, 0], m, .7); 
                Z.append(dict(m=float(p if p is not None and name in ('acc', 'jazzgtr') else m), l=1, x=x, g=level(x), f=n, ls=ls if name in SFLOOP else 0, le=le if name in SFLOOP else 0))
        return Z
    pat, inc, lf, secs, mono, sus = SPEC[name]
    files = [f for f in sorted(glob.glob(pat)) if re.search(inc, os.path.basename(f))]
    def one(f):
        b = os.path.basename(f); h = note_of(b.split('_')[1] if name == 'harp' else os.path.splitext(b)[0] if name != 'piano' else re.sub(r'v\d+.*', '', b))
        if h is None: return None
        x = trim(load(f))[:int(secs * SR)]
        if mono and x.shape[1] > 1: x = x[:, [int(np.argmax((x ** 2).mean(0)))]]
        n = min(len(x), int(.02 * SR)); x[-n:] *= np.linspace(1, 0, n)[:, None].astype(np.float32)
        mm = x[:, 0] if mono else x.mean(1)
        c = []
        for o in ((0,) if name in NAMED_OCTAVE else (-2, -1, 0, 1, 2)):
            if 20 < h + 12 * o < 110:
                p, s = yin(mm, h + 12 * o, .8)
                if p is not None: c.append((s, o, p))
        return dict(f=b, h=h, l=lf(b), x=x.astype(np.float32), g=level(x), c=c, ls=0, le=0)
    with ThreadPoolExecutor(4) as ex: Z = [z for z in ex.map(one, files) if z]
    # octave by majority: highest octave whose score is within .12 of best
    votes = []
    for z in Z:
        if z['c']:
            b = max(s for s, _, _ in z['c']); votes.append(max(o for s, o, _ in z['c'] if s > b - .12 * 3))
    o = max(set(votes), key=votes.count) if votes else 0
    for z in Z:
        p = [q for s, oo, q in z['c'] if oo == o]; z['oct'] = o
        z['m'] = float(p[0]) if p and abs(p[0] - z['h'] - 12 * o) < .7 else z['h'] + 12.0 * o
        del z['c']
    return Z

_mem = {}
def get(name):
    if name in _mem: return _mem[name]
    p = f'{CACHE}/{name}.pkl'
    if os.path.exists(p): Z = pickle.load(open(p, 'rb'))
    else: Z = build(name); pickle.dump(Z, open(p, 'wb'), 4)
    _mem[name] = Z; return Z

if __name__ == '__main__':
    for n in sys.argv[1:] or list(SPEC) + ['acc', 'rhodes', 'jazzgtr']:
        Z = get(n)
        if not Z: print(n, 'EMPTY'); continue
        ms = sorted(set(round(z['m']) for z in Z)); d = [z['m'] - round(z['m']) for z in Z]
        print(f"{n:9s} n={len(Z):3d} oct={Z[0].get('oct')} range {ms[0]}-{ms[-1]} layers {sorted(set(z['l'] for z in Z))} cents max {max(map(abs,d))*100:.0f} dur {min(len(z['x']) for z in Z)/SR:.1f}-{max(len(z['x']) for z in Z)/SR:.1f} lev {20*np.log10(min(z['g'] for z in Z)):.0f}..{20*np.log10(max(z['g'] for z in Z)):.0f} {ms}")
