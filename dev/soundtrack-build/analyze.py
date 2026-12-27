import sys, csv, numpy as np, soundfile as sf, soxr
from ai_edge_litert.interpreter import Interpreter
import engine as E
C = [r['display_name'] for r in csv.DictReader(open('dl/classes.csv'))]
it = Interpreter('dl/yamnet.tflite'); it.allocate_tensors(); inp = it.get_input_details()[0]; N = int(np.prod(inp['shape'])); 
for f in sys.argv[1:]:
    x, sr = sf.read(f); y = soxr.resample(x.mean(1), sr, 16000).astype(np.float32); y *= .3 / np.abs(y).max()
    P = []
    for a in range(0, len(y) - N, N * 2):
        it.set_tensor(inp['index'], y[a:a + N].reshape(inp['shape'])); it.invoke(); P.append(it.get_tensor(it.get_output_details()[0]['index']).ravel())
    p = np.mean(P, 0); top = [f'{C[i]} {p[i]:.2f}' for i in np.argsort(-p)[:14] if C[i] not in ('Music', 'Musical instrument')]
    S = np.abs(np.fft.rfft(x.mean(1))) ** 2; fr = np.fft.rfftfreq(len(x), 1 / sr); bands = [(30, 80), (80, 160), (160, 320), (320, 640), (640, 1280), (1280, 2560), (2560, 5120), (5120, 10240), (10240, 20000)]
    bb = [10 * np.log10(S[(fr >= a) & (fr < b)].sum() + 1e-12) for a, b in bands]; m = max(bb)
    st = [E.lufs(x[i:i + 3 * sr]) for i in range(0, len(x) - 3 * sr, sr)]; st = [v for v in st if np.isfinite(v) and v > -60]
    c = np.corrcoef(x[:, 0], x[:, 1])[0, 1]
    print(f"{f.split('/')[-1]}: bands {[round(b - m) for b in bb]} LRA {np.percentile(st, 95) - np.percentile(st, 10):.1f} peak {20 * np.log10(np.abs(x).max()):.1f} corr {c:.2f}\n    {', '.join(top)}")
