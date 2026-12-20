# Bộ tổng hợp nhạc cụ kiểu hoạt hình (marimba, ukulele, chuông, chip, sáo, kèn, trống...).
# Mọi âm thanh sinh bằng công thức, không dùng mẫu thu sẵn của ai nên không có vấn đề bản quyền.
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
RNG = np.random.default_rng(2026)


def hz(m): return 440.0 * 2.0 ** ((m - 69) / 12.0)
def tt(d): return np.arange(max(1, int(d * SR))) / SR


def lp(x, fc, o=2): return sosfilt(butter(o, min(fc, SR * .45) / (SR / 2), 'low', output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, max(20, fc) / (SR / 2), 'high', output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo / (SR / 2), min(hi, SR * .45) / (SR / 2)], 'band', output='sos'), x)


def noise(d): return RNG.uniform(-1, 1, max(1, int(d * SR)))


def adsr(n, a=.005, d=.1, s=.7, r=.05, gate=None):
    """Đường bao: gate là số mẫu còn giữ phím, sau đó nhả."""
    gate = n if gate is None else min(gate, n)
    e = np.ones(n)
    na, nd = max(1, int(a * SR)), max(1, int(d * SR))
    e[:na] = np.linspace(0, 1, na)
    seg = e[na:na + nd]; e[na:na + nd] = 1 - (1 - s) * np.linspace(0, 1, len(seg)) if len(seg) else seg
    e[na + nd:gate] = s
    nr = max(1, min(int(r * SR), n - gate))
    if gate < n: e[gate:gate + nr] = s * np.linspace(1, 0, nr); e[gate + nr:] = 0
    return e


def fade(x, a=.002, r=.006):
    na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x


# ---------------------------------------------------------------- nhạc cụ giai điệu
def marimba(f, d, v=1., sang=1.):
    L = min(2.6, max(.6, d + .5 + 240 / f)); t = tt(L)
    k = 3.0 + f / 260
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * k) + .38 * sang * np.sin(2 * np.pi * f * 3.97 * t) * np.exp(-t * k * 4.2) + .12 * sang * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t * k * 9)
    y[:int(.003 * SR)] += hp(noise(.003), 2000)[:int(.003 * SR)] * .3
    return fade(y * v * .8)


def xylo(f, d, v=1.):
    L = min(1.2, .35 + 120 / f); t = tt(L); k = 9 + f / 120
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * k) + .5 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * k * 2.4) + .2 * np.sin(2 * np.pi * f * 6.3 * t) * np.exp(-t * k * 4)
    return fade(y * v * .7)


def bell(f, d, v=1., idx=3.2):
    L = min(2.4, .8 + 500 / f); t = tt(L)
    mod = np.sin(2 * np.pi * f * 3.5 * t) * idx * np.exp(-t * 7)
    y = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 2.6) + .25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 5)
    return fade(y * v * .6)


def pluck(f, d, v=1., pos=.18, dull=1.):
    """Dây gảy (ukulele, đàn luýt): các họa âm tắt dần, họa âm cao tắt nhanh hơn."""
    L = min(2.2, max(.7, d + .4)); t = tt(L); y = np.zeros_like(t)
    for h in range(1, 12):
        if f * h > 9000: break
        y += np.sin(2 * np.pi * f * h * t + h) * (abs(np.sin(np.pi * h * pos)) / h ** 1.1) * np.exp(-t * (2.2 + .9 * h * h * dull * (f / 330) ** .5))
    y[:int(.004 * SR)] += hp(noise(.004), 1500)[:int(.004 * SR)] * .25
    return fade(y * v * 1.4)


def bass(f, d, v=1.):
    n = int((d + .12) * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + .12 * np.exp(-t * 45))) / SR
    y = np.sin(ph) + .5 * np.sin(2 * ph) * np.exp(-t * 9) + .22 * np.sin(3 * ph) * np.exp(-t * 14)
    e = adsr(n, .004, .14, .45, .06, int(d * SR))
    return fade(lp(y * e, 1400) * v * .9)


def tuba(f, d, v=1.):
    n = int((d + .1) * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * f * t; saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    y = lp(saw, 520, 3) * .7 + np.sin(ph) * .6
    return fade(y * adsr(n, .02, .08, .8, .06, int(d * SR)) * v * .8)


def lead(f, d, v=1., duty=.25, vib=.012):
    n = int((d + .08) * SR); t = np.arange(n) / SR
    fr = f * (1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .15) / .2, 0, 1))
    ph = np.cumsum(fr) / SR
    y = np.where((ph % 1) < duty, 1., -1.)
    y = lp(y, 4800) * .5
    return fade(y * adsr(n, .006, .05, .75, .05, int(d * SR)) * v * .8)


def flute(f, d, v=1.):
    n = int((d + .1) * SR); t = np.arange(n) / SR
    fr = f * (1 + .008 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .12) / .25, 0, 1))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) + .16 * np.sin(2 * ph) + .05 * np.sin(3 * ph) + bp(RNG.uniform(-1, 1, n), f * .9, f * 3) * .06
    return fade(y * adsr(n, .035, .06, .85, .07, int(d * SR)) * v * .7)


def brass(f, d, v=1., wah=1.):
    n = int((d + .12) * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * f * t; saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    a, b = lp(saw, 700, 2), lp(saw, 3600, 2)
    m = np.clip(t / (.08 * wah), 0, 1) ** 1.5
    y = a * (1 - m) + b * m
    return fade(y * adsr(n, .015, .07, .8, .08, int(d * SR)) * v * .6)


def pad(f, d, v=1.):
    n = int((d + .5) * SR); t = np.arange(n) / SR; y = 0
    for dt in (-.006, 0, .006):
        ph = 2 * np.pi * f * (1 + dt) * t; y = y + (2 * ((ph / (2 * np.pi)) % 1) - 1)
    y = lp(y, 1300) / 3
    return fade(y * adsr(n, .35, .2, .8, .45, int(d * SR)) * v * .5, .05, .05)


def ooh(f, d, v=1.):
    """Giọng 'ooh' mô phỏng bằng bộ lọc formant."""
    n = int((d + .3) * SR); t = np.arange(n) / SR
    fr = f * (1 + .006 * np.sin(2 * np.pi * 5.2 * t)); ph = np.cumsum(fr) / SR
    saw = 2 * (ph % 1) - 1
    y = bp(saw, 300, 520) * 1.0 + bp(saw, 700, 1000) * .45
    return fade(y * adsr(n, .15, .1, .8, .25, int(d * SR)) * v * .9, .02, .05)


def chip(f, d, v=1.):                                  # xung vuông ngắn, kiểu bíp bíp
    return lead(f, d, v, duty=.5, vib=0)


INST = dict(marimba=marimba, xylo=xylo, bell=bell, pluck=pluck, bass=bass, tuba=tuba, lead=lead, flute=flute, brass=brass, pad=pad, ooh=ooh, chip=chip)


# ---------------------------------------------------------------- trống
def kick(v=1.):
    t = tt(.35); ph = 2 * np.pi * np.cumsum(46 + 130 * np.exp(-t * 28)) / SR
    y = np.sin(ph) * np.exp(-t * 11); y[:int(.002 * SR)] += .4
    return fade(lp(y, 2500) * v * 1.1)


def snare(v=1.):
    t = tt(.28); y = bp(noise(.28), 1400, 7500) * np.exp(-t * 16) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .6
    return fade(y * v * .9)


def hat(v=1., open_=False):
    d = .3 if open_ else .06; t = tt(d); return fade(hp(noise(d), 7000) * np.exp(-t * (11 if open_ else 70)) * v * .55)


def clap(v=1.):
    y = np.zeros(int(.3 * SR)); t = tt(.3)
    for o in (0, .011, .022): i = int(o * SR); y[i:i + 300] += bp(noise(.012), 900, 3800)[:300] * 1.2
    y += bp(noise(.3), 900, 3200) * np.exp(-t * 18) * .6
    return fade(y * v * .8)


def tom(f=110, v=1., d=.35):
    t = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-t * 30))) / SR
    return fade((np.sin(ph) * np.exp(-t * 9) + hp(noise(d), 1500) * np.exp(-t * 80) * .2) * v)


def taiko(v=1.):
    t = tt(.8); ph = 2 * np.pi * np.cumsum(62 * (1 + .45 * np.exp(-t * 14))) / SR
    return fade((np.sin(ph) * np.exp(-t * 4.5) + lp(noise(.8), 600) * np.exp(-t * 50) * .5) * v)


def wood(v=1., f=1050):
    t = tt(.09); return fade(np.sin(2 * np.pi * f * t) * np.exp(-t * 60) * v * .7)


def cowbell(v=1.):
    t = tt(.3); y = np.sign(np.sin(2 * np.pi * 560 * t)) + np.sign(np.sin(2 * np.pi * 845 * t)); return fade(bp(y, 500, 3500) * np.exp(-t * 14) * v * .35)


def shaker(v=1.):
    t = tt(.09); return fade(bp(noise(.09), 5000, 11000) * np.sin(np.pi * np.clip(t / .09, 0, 1)) * v * .4)


def tamb(v=1.):
    t = tt(.2); return fade(hp(noise(.2), 6000) * np.exp(-t * 20) * (1 + .5 * np.sin(2 * np.pi * 80 * t)) * v * .5)


def bongo(f=330, v=1.):
    t = tt(.2); ph = 2 * np.pi * np.cumsum(f * (1 + .25 * np.exp(-t * 60))) / SR
    return fade((np.sin(ph) * np.exp(-t * 22) + bp(noise(.2), 1800, 5000) * np.exp(-t * 90) * .3) * v)


def cymbal(v=1.):
    t = tt(1.6); return fade(hp(noise(1.6), 5500) * np.exp(-t * 3.2) * v * .5, .001, .2)


DRUM = dict(k=kick, s=snare, h=hat, c=clap, w=wood, b=cowbell, m=shaker, t=tamb, y=cymbal, o=lambda v=1.: hat(v, True), d=taiko)


# ---------------------------------------------------------------- bàn trộn
class Mix:
    """Hai kênh trái phải cộng với đường gửi riêng cho vang (reverb) và vọng (delay)."""

    def __init__(self, dur, tail=3.0):
        self.n = int((dur + tail) * SR); self.dur = dur
        self.L = np.zeros(self.n); self.R = np.zeros(self.n); self.rv = np.zeros(self.n); self.dl = np.zeros(self.n)

    def put(self, x, t, g=1., pan=0., rv=0., dl=0.):
        i = int(t * SR)
        if i >= self.n or i < 0: return
        x = x[:self.n - i]; m = len(x); a = (pan + 1) * np.pi / 4
        self.L[i:i + m] += x * g * np.cos(a); self.R[i:i + m] += x * g * np.sin(a)
        if rv: self.rv[i:i + m] += x * g * rv
        if dl: self.dl[i:i + m] += x * g * dl

    def ra(self, rv=.22, delay=(0.0, 0.0), phan=.5):
        L, R = self.L.copy(), self.R.copy()
        if rv:
            ir_n = int(1.5 * SR); ti = np.arange(ir_n) / SR
            irl = lp(noise(1.5), 5500) * np.exp(-ti * 3.4); irr = lp(noise(1.5), 5500) * np.exp(-ti * 3.4)
            pre = int(.012 * SR); irl[:pre] = 0; irr[:pre] = 0
            irl /= np.abs(irl).sum() ** .5 * 6; irr /= np.abs(irr).sum() ** .5 * 6
            L += fftconvolve(self.rv, irl)[:self.n] * rv * 6; R += fftconvolve(self.rv, irr)[:self.n] * rv * 6
        if delay[0]:                                   # vọng ping-pong
            for k, (sec, g) in enumerate(((delay[0], .5), (delay[0] * 2, .25), (delay[0] * 3, .12))):
                i = int(sec * SR); src = self.dl[:self.n - i]
                (R if k % 2 == 0 else L)[i:] += src * g * phan
        return L, R


def cuoi(L, R, rms_db=-17., dinh=.89, soft=1.35):
    """Chuẩn hóa âm lượng, nén mềm bằng tanh để không bị vỡ tiếng."""
    x = np.stack([L, R], 1)
    r = np.sqrt(np.mean(x ** 2)) + 1e-9; x = x * (10 ** (rms_db / 20) / r)
    x = np.tanh(x * soft) / np.tanh(soft)
    x = x * (dinh / (np.abs(x).max() + 1e-9))
    return x.astype(np.float32)
