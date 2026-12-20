# Kiểm nhạc nền bằng số đo: chỗ nối, hợp âm từng đoạn, cân bằng dải tần, độ to khi chồng lớp.
import os, sys, numpy as np, soundfile as sf
from do_to import SR, lufs, dinh, tuc_thoi
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio', 'bgm'); X = {}
HA = {'Dm': (2, 5, 9), 'Bb': (10, 2, 5), 'F': (5, 9, 0), 'C': (0, 4, 7), 'Gm': (7, 10, 2), 'A': (9, 1, 4)}
V1 = 'Dm Bb F C Gm Dm Bb A'.split(); DAI = [(20, 60), (60, 250), (250, 1000), (1000, 4000), (4000, 16000)]
for f in sorted(os.listdir(D)):
    if not f.endswith('.wav'): continue
    x, r = sf.read(f'{D}/{f}', always_2d=True); X[f[:-4]] = x; assert r == SR
    dx = np.abs(np.diff(x, axis=0)).max(1); noi = np.abs(x[0] - x[-1]).max(); quanh = np.abs(np.diff(np.concatenate([x[-2400:], x[:2400]]), axis=0)).max(1)
    P = np.abs(np.fft.rfft(x.mean(1))) ** 2; fr = np.fft.rfftfreq(len(x), 1 / SR); tong = P.sum(); dai = [10 * np.log10(P[(fr >= a) & (fr < b)].sum() / tong + 1e-9) for a, b in DAI]
    dung = ''
    n = len(x) // 16 if 'carousel' not in f and 'study' not in f else len(x) // 16; seg = []
    for i in range(16):
        s = x[i * n:(i + 1) * n].mean(1); Q = np.abs(np.fft.rfft(s * np.hanning(n))) ** 2; q = np.fft.rfftfreq(n, 1 / SR); k = (q > 70) & (q < 1500); c = np.zeros(12); np.add.at(c, np.round(12 * np.log2(q[k] / 440) + 69).astype(int) % 12, Q[k] ** .5)
        c /= c.sum(); best = max(HA, key=lambda h: sum(c[j] for j in HA[h]) + .3 * c[HA[h][0]]); seg.append(best)
    if 'carousel' in f: muon = ['F', 'Dm', 'Bb', 'C'] * 4
    elif 'study' in f: muon = ['Bb', 'F', 'Gm', 'Dm'] * 4
    else: muon = V1 * 2
    gio = [lufs(x[i:i + SR * 4]) for i in range(0, len(x) - SR * 4, SR * 4)]
    print(f'{f[:-4]:27s} nối {noi:.4f} (bước quanh đó lớn nhất {quanh.max():.4f}) | dải dB {" ".join(f"{v:5.1f}" for v in dai)} | hợp âm khớp {sum(a == b for a, b in zip(seg, muon))}/16 | to theo thời gian {min(gio):.1f}..{max(gio):.1f} | trái-phải {10*np.log10((x[:,0]**2).mean()/(x[:,1]**2).mean()):+.1f}')
a = lambda t: X['bgm_battle_stem_' + t]; g = {'planning': .35, 'combat': .45, 'overtime': .35, 'boss': .38}
for L in (['planning'], ['planning', 'combat'], ['planning', 'combat', 'overtime'], ['planning', 'combat', 'boss'], ['planning', 'combat', 'boss', 'overtime']): y = sum(a(t) * g[t] for t in L); print(' + '.join(L), f'{lufs(y):.1f} LUFS, đỉnh {dinh(y):.1f}')
