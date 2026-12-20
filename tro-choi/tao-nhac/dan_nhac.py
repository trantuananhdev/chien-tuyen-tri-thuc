# Dàn nhạc: chơi nốt bằng mẫu thu thật VSCO 2 CE (CC0) trong nhac-goc/vsco, cộng vài tiếng synth tự tổng hợp.
import functools, glob, math, os, re
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from do_to import SR, lufs
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nhac-goc', 'vsco')
LOP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def N(s):                                                  # 'D4' -> 62 (C4 = đô giữa)
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', s); return LOP[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
def loc(x, fc, kieu='low', o=2): return sosfilt(butter(o, np.asarray(fc) / (SR / 2), kieu, output='sos'), x, axis=0)
def doc(p):
    x, r = sf.read(p, dtype='float32', always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if r != SR: g = math.gcd(SR, r); x = resample_poly(x, SR // g, r // g, axis=0).astype('float32')
    m = np.abs(x).max(1); k = np.nonzero(m > m.max() * .012)[0]; a = max(0, k[0] - 96); x = x[a:].copy(); x[:96] *= np.linspace(0, 1, 96)[:, None]; return x
def cao_do(x):                                             # ước lượng nốt bằng tự tương quan, chỉ dùng để dò quãng tám
    y = x[int(.12 * SR):int(.7 * SR)].mean(1); y = y - y.mean()
    if len(y) < 4000: return None
    f = np.fft.rfft(y * np.hanning(len(y)), len(y) * 2); a = np.fft.irfft(np.abs(f) ** 2); a = a[:len(y)] / (a[0] + 1e-9); lo, hi = SR // 2200, SR // 28; i = lo + int(np.argmax(a[lo:hi] > .9 * a[lo:hi].max())); j = i
    while j + 1 < hi and a[j + 1] > a[j]: j += 1
    return 69 + 12 * math.log2(SR / j / 440)
@functools.lru_cache(None)
def nhac_cu(thu_muc, mau='.'):
    P = [p for p in sorted(glob.glob(glob.escape(os.path.join(GOC, *thu_muc.split('/'))) + '/*.wav')) if re.search(mau, os.path.basename(p))]
    T = []; lech = []
    for p in P:
        m = [k for k in re.findall(r'_([A-G]#?)(\d)(?=[_.])', os.path.basename(p))]
        if not m: continue
        n = N(m[-1][0] + m[-1][1]) if len(m) == 1 else N(m[0][0] + m[0][1]); x = doc(p); T.append([n, x]); c = cao_do(x)
        if c is not None and abs((c - n + 6) % 12 - 6) < .7: lech.append(round((c - n) / 12) * 12)
    q = max(set(lech), key=lech.count) if lech else 0      # cả bộ lệch quãng tám theo cùng một kiểu đặt tên
    o = {}
    for n, x in T: o.setdefault(n + q, []).append(x / (np.sqrt((x[:SR] ** 2).mean()) + 1e-6) * .1)
    if not o: raise SystemExit('Thiếu mẫu: ' + thu_muc)
    return dict(nc=o, ten=thu_muc, q=q, phieu=(lech.count(q), len(T)))
@functools.lru_cache(None)
def mau(p_glob):                                           # bộ gõ: danh sách mẫu theo tên
    L = [doc(p) for p in sorted(glob.glob(os.path.join(GOC, p_glob)))]
    if not L: raise SystemExit('Thiếu mẫu: ' + p_glob)
    return [x / np.abs(x).max() * .5 for x in L]
def doi_cao(x, nua):                                       # đổi cao độ bằng đổi tốc độ đọc
    if abs(nua) < .01: return x
    r = 2 ** (nua / 12); i = np.arange(0, len(x) - 2, r); k = i.astype(int); f = (i - k)[:, None].astype('float32'); return x[k] * (1 - f) + x[k + 1] * f
class Ban:
    """Một bản nhạc: các đường tiếng riêng, mỗi đường được cân độ to theo số đo rồi mới trộn."""
    def __init__(s, o, bpm=118, hat=7):
        s.o, s.bpm, s.ph = o, bpm, 60 / bpm; s.n = round(o * 4 * 60 / bpm * SR); s.du = 5 * SR; s.d = {}; s.r = np.random.default_rng(hat); s.midi = []
    def duong(s, ten, to, pan=0., vang=.25, cat=None, do_tram=None):   # to: LUFS mong muốn của riêng đường này
        s.d[ten] = dict(x=np.zeros((s.n + s.du, 2), 'float32'), to=to, pan=pan, vang=vang, cat=cat, hp=do_tram, k=0); return ten
    def cong(s, ten, phach, x, v=1., lech=.004):           # phach: vị trí tính bằng phách
        i = int(phach * s.ph * SR + (abs(s.r.normal(0, lech)) if lech else 0) * SR); D = s.d[ten]['x']; k = min(len(x), len(D) - i)
        if k > 0: D[i:i + k] += x[:k] * v
    def not_(s, ten, nc, phach, m, dai, v=.8, vao=.01, nha=.25, luot=True):
        m = N(m) if isinstance(m, str) else m; K = nc['nc']; g = min(K, key=lambda k: (abs(k - m), k > m)); L = K[g]; D = s.d[ten]; D['k'] += 1
        x = doi_cao(L[D['k'] % len(L)], m - g); n = min(len(x), int((dai * s.ph + nha) * SR)); x = x[:n].copy(); a = int(vao * SR); r = min(n, int(nha * SR))
        if a > 1: x[:a] *= np.sin(np.linspace(0, np.pi / 2, min(a, n)))[:n, None] if a <= n else 1
        if r: x[-r:] *= (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None]
        if v < .6: x = loc(x, 1500 + 9000 * v)             # chơi nhẹ thì tiếng tối đi
        s.cong(ten, phach, x.astype('float32'), v * 10 ** (s.r.normal(0, .5) / 20)); s.midi.append((ten, phach, m, dai, v))
    def go(s, ten, g, phach, v=1., cao=0, dai=None):
        L = mau(g); D = s.d[ten]; D['k'] += 1; x = doi_cao(L[D['k'] % len(L)], cao + s.r.normal(0, .15))
        if dai: n = min(len(x), int(dai * SR)); x = x[:n].copy(); r = n // 2; x[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.5
        s.cong(ten, phach, x, v, .003)
    def tron(s, muc=-17., sang=0.):
        vg = _vang(); n = s.n + s.du; L = np.zeros((n, 2)); send = np.zeros((n, 2)); bc = []
        for t, d in s.d.items():
            x = d['x'].astype('float64')
            if d['hp']: x = loc(x, d['hp'], 'high')
            if d['cat']: x = loc(x, d['cat'])
            vg_lap = x[:s.n].copy(); vg_lap[:s.du] += x[s.n:]; l = lufs(vg_lap)
            if l < -90: continue
            x = x * 10 ** ((d['to'] - l) / 20); th = (d['pan'] + 1) * np.pi / 4; gl, gr = np.cos(th) * 1.414, np.sin(th) * 1.414
            x = x * [min(gl, 1.25), min(gr, 1.25)]; L += x; send += x * d['vang']; bc.append((t, round(l, 1)))
        send = loc(send, 180, 'high'); L += np.stack([fftconvolve(send[:, i], vg[:, i])[:n] for i in (0, 1)], 1)
        if sang: L += (10 ** (sang / 20) - 1) * loc(L, 3000, 'high', 1)
        y = L[:s.n].copy(); y[:s.du] += L[s.n:]           # đuôi vang cuộn lên đầu: lặp không nghe chỗ nối
        y = y - y.mean(0); e = np.sqrt((y ** 2).mean(0)); y = y * (e.mean() / e); from do_to import dat_lufs; return dat_lufs(np.tanh(y * 1.1) / 1.1 if np.abs(y).max() > .9 else y, muc, vong=True)
@functools.lru_cache(None)
def _vang(giay=2.4):                                       # phòng hòa nhạc: tiếng vang sớm + đuôi tối dần
    r = np.random.default_rng(5); n = int(giay * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for c in (0, 1):
        w = r.normal(0, 1, n); a = loc(w, 5200) * np.exp(-t * 4.2); b = loc(w, 1500) * np.exp(-t * 2.3); y = a * .6 + b; y[:int(.018 * SR)] = 0
        for k in range(9): y[int((.012 + .009 * k + r.uniform(0, .006)) * SR)] += 14 * (.8 ** k) * r.choice([-1, 1])
        o[:, c] = y
    o[-SR // 4:] *= np.linspace(1, 0, SR // 4)[:, None]; return o / np.sqrt((o ** 2).sum(0)) * .9
# ---------------- synth ----------------
def cua(f, n, pha=0.):                                     # sóng răng cưa không răng cưa số (PolyBLEP)
    dt = f / SR; p = (np.arange(n) * dt + pha) % 1; y = 2 * p - 1; a = p < dt; t = p[a] / dt; y[a] -= t + t - t * t - 1; b = p > 1 - dt; t = (p[b] - 1) / dt; y[b] -= t * t + t + t + 1; return y
def pad(m, giay, v=1., cat=900):
    n = int((giay + 1.6) * SR); o = np.zeros((n, 2))
    for i, c in enumerate((-9, -4, 3, 8)): o[:, i % 2] += cua(hz(m + c / 100), n, i * .23)
    o[:, 0] += .4 * o[:, 1]; t = np.arange(n) / SR; e = np.minimum(1, t / .9) * np.where(t > giay, np.cos(np.clip((t - giay) / 1.6, 0, 1) * np.pi / 2) ** 2, 1); return (loc(o, cat, o=4) * e[:, None] * v * .2).astype('float32')
def gay(m, giay=.28, v=1., cat=2600):                      # synth arpeggio: ngắt gọn, sáng rồi tối nhanh
    n = int(giay * SR); t = np.arange(n) / SR; y = cua(hz(m), n) + cua(hz(m + .07), n, .4) + .5 * cua(hz(m - 12), n, .1); s1, s2 = loc(y, cat), loc(y, 500); e = np.exp(-t * 22)
    y = (s1 * e + s2 * (1 - e)) * np.exp(-t * 11); y[-240:] *= np.linspace(1, 0, 240); return np.repeat((y * v * .3)[:, None], 2, 1).astype('float32')
def tram(m, giay, v=1., cat=420):
    n = int((giay + .05) * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * hz(m) * t) + .6 * loc(cua(hz(m), n), cat); e = np.minimum(1, t / .006) * np.minimum(1, (giay + .05 - t) / .05) * (.65 + .35 * np.exp(-t * 6)); return np.repeat((y * e * v * .3)[:, None], 2, 1).astype('float32')
def ha_hat(r, giay=.05, v=1.):
    n = int(max(.12, giay * 3) * SR); t = np.arange(n) / SR; y = loc(r.uniform(-1, 1, (n, 2)), [6500, 14000], 'band') * np.exp(-t / giay * 1.6)[:, None]; return (y * v).astype('float32')
