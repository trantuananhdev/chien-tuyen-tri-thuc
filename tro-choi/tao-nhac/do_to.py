# Đo độ to theo chuẩn ITU-R BS.1770 (LUFS), đỉnh thật (dBTP, lấy mẫu dày 4 lần), và bộ chặn đỉnh. Tất cả ở 48 kHz.
import numpy as np
from scipy.signal import lfilter, resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 48000
_K1 = ([1.53512485958697, -2.69169618940638, 1.19839281085285], [1., -1.69065929318241, .73248077421585])
_K2 = ([1., -2., 1.], [1., -1.99004745483398, .99007225036621])
db = lambda v: 20 * np.log10(max(1e-9, v))
def _khoi(x, cua, buoc):
    y = lfilter(*_K2, lfilter(*_K1, x, axis=0), axis=0); p = np.r_[0, np.cumsum((y ** 2).sum(1))]; n, b = int(cua * SR), int(buoc * SR)
    if len(x) < n: return np.array([p[-1] / n])           # âm ngắn hơn cửa sổ: coi phần còn lại là im lặng
    i = np.arange(0, len(x) - n + 1, b); return (p[i + n] - p[i]) / n
_l = lambda e: -.691 + 10 * np.log10(np.maximum(e, 1e-12))
def lufs(x):                                              # tích hợp, có cổng
    e = _khoi(x, .4, .1); e = e[_l(e) > -70]
    if not len(e): return -99.
    e2 = e[_l(e) > _l(e.mean()) - 10]; return float(_l(e2.mean()))
def tuc_thoi(x): return float(_l(_khoi(np.r_[x, np.zeros((int(.4 * SR), 2))], .4, .02).max()))   # mức tức thời lớn nhất (cửa sổ 400 ms)
def dinh(x): return db(float(np.abs(resample_poly(x, 4, 1, axis=0)).max()))
def chan(x, tran=-1.2, vong=False):                       # chặn đỉnh nhìn trước 4 ms; vong: giữ nguyên chỗ nối vòng lặp
    if vong: n = len(x); return chan(np.concatenate([x[-SR:], x, x[:SR]]), tran)[SR:SR + n]
    t = 10 ** (tran / 20); m = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:len(x) * 4].reshape(-1, 4).max(1)
    g = np.minimum(1, t / np.maximum(m, 1e-9)); w = int(.008 * SR) | 1
    return x * uniform_filter1d(minimum_filter1d(g, w), w // 2 | 1)[:, None]
def dat_lufs(x, muc, tran=-1.2, vong=False, do=lufs):
    for _ in range(6):
        x = x * 10 ** ((muc - do(x)) / 20); y = chan(x, tran, vong)
        if abs(do(y) - muc) < .15: break
        x = y
    return y
