# Âm thanh cho đòn tối thượng "Hóa thân: Long Áp", tổng hợp bằng công thức, không dùng mẫu có sẵn.
#   hoa-than-phim: 22,5 giây khớp từng nhịp với phim (hoa-than/nguon/phim.js, CHUONG và CHU)
#   hoa-than-xa:   tiếng rút cạn máu địch 3,5 giây rồi nổ tung (phát khi đòn giáng xuống)
import numpy as np
from am import *
from hieu_ung import luot, quet

TW = 2 * np.pi


def osc(f, kieu='saw'):
    """Dao động theo mảng tần số từng mẫu."""
    ph = np.cumsum(f) / SR
    if kieu == 'saw': return 2 * (ph % 1) - 1
    if kieu == 'sq': return np.sign(np.sin(TW * ph))
    return np.sin(TW * ph)


def duong(d, f0, f1, e=1.):
    t = tt(d); return f0 * (f1 / f0) ** ((t / d) ** e)


def riser(d, f0, f1, v=1., e=1.6, fc=3200):
    """Tiếng rít dâng cao: hai sóng răng cưa lệch nhau một chút, càng lúc càng to."""
    n = int(d * SR); f = duong(d, f0, f1, 1.3)[:n]; y = osc(f) + .6 * osc(f * 1.005) + .5 * osc(f * 2, 'sin')
    env = np.linspace(0, 1, n) ** e
    return fade(lp(y, fc) * env * v * .35, .01, .02)


def boom(d=2.6, v=1.):
    t = tt(d); f = 26 + 95 * np.exp(-t * 7); y = np.sin(TW * np.cumsum(f) / SR) * np.exp(-t * 1.5)
    y = y + lp(noise(d), 1400) * np.exp(-t * 2.6) * .7 + bp(noise(d), 2500, 10000) * np.exp(-t * 7) * .45
    y[:int(.004 * SR)] += .5
    return fade(y * v, .001, .05)


def clang(f, d=.7, v=1.):
    t = tt(d); y = sum(a * np.sin(TW * f * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 6), (2.76, .7, 9), (5.4, .5, 13), (8.93, .35, 19)))
    y = y + hp(noise(d), 3000) * np.exp(-t * 90) * .5
    return fade(y * v * .5)


def steam(d=.5, v=1.):
    t = tt(d); env = np.exp(-t * 5.5) * (1 - np.exp(-t * 90))
    return fade((hp(noise(d), 2400) * env + lp(noise(d), 700) * env * .6) * v * .8, .003, .05)


def engine(d, r0, r1, v=1., e=.8):
    """Tiếng động cơ xe: tần số dao động tăng dần, nhấp nhô theo vòng quay."""
    n = int(d * SR); t = tt(d); r = (r0 + (r1 - r0) * (t / d) ** e)[:n]; ph = np.cumsum(r) / SR
    y = (2 * (ph % 1) - 1) * .6 + np.sign(np.sin(TW * ph / 2)) * .3 + np.sin(TW * ph * 2) * .25
    y = y * (1 + .35 * np.sin(TW * ph * 2)); y = lp(y, 700 + float(r.mean()) * 7) + lp(noise(d), 350) * .25
    return fade(y * v * .55, .02, .08)


def gam(d=1.4, v=1., f0=70.):
    """Tiếng gầm của rồng: sóng răng cưa trầm, rung, đổi sắc giọng như đang há miệng."""
    n = int(d * SR); t = tt(d); f = f0 * (1 + .06 * np.sin(TW * 6 * t)) * (1 - .25 * t / d)
    y = osc(f)[:n] * (1 + .6 * np.sin(TW * 34 * t)); u, w = bp(y, 220, 700), bp(y, 700, 2000); k = (np.sin(TW * .9 * t / d * 1.0 - 1.2) + 1) / 2
    y = u * (1 - k) + w * k + bp(noise(d), 500, 3000) * .25 * np.exp(-t * 2)
    return fade(y * adsr(n, .09, .3, .75, .5, int(d * .62 * SR)) * v * .9, .004, .05)


def phat(v=1.):
    """Một phát đạn khí: tiếng laze trượt xuống kèm cú thụp."""
    y = luot(3400, 240, .16, 'saw', 0, 5) * .5; y = y + np.pad(tom(150, .7, .16), (0, max(0, len(y) - len(tom(150, .7, .16)))))[:len(y)]
    c = hp(noise(.03), 2000) * np.exp(-tt(.03) * 150) * .5; y[:len(c)] += c
    return fade(y, .001, .01) * v


def tia(d, v=1.):
    """Tia năng lượng kéo dài: bốn sóng lệch nhau, bụi nhiễu quét, nền trầm."""
    n = int(d * SR); t = tt(d); y = np.zeros(n)
    for k, f in enumerate((98, 147, 196, 294)): y += osc(f * (1 + .004 * (k - 1.5) + .01 * np.sin(TW * (5 + k) * t)))[:n] / (k + 1) ** .5
    y = lp(y, 2600) + quet(d, 600, 7000, 2.2)[:n] * .8 + np.sin(TW * 49 * t) * .9
    return fade(y * adsr(n, .04, .3, .85, .5, int((d - .5) * SR)) * v * .6, .004, .06)


def hop_chuoi(m, ds, t0, d, g, rv=.3, **kw):
    for n in ds: m.put(brass(hz(n), d, 1, 1.6), t0, g, rv=rv, **kw)


def xuat_dai(m, rms=-15., soft=1.5, duoi=2.2):
    L, R = m.ra(rv=.2)
    n = int((m.dur + duoi) * SR); x = cuoi(L[:n], R[:n], rms, .9, soft)
    k = int(.8 * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    return x


def phim():
    m = Mix(22.5, 3.0)

    # ---- 0-2,6 Trước biến thân: gió lạnh, trống tim chậm, nền trầm ----
    m.put(lp(quet(3.2, 200, 1400, 1.2), 2400), 0, .5, rv=.2)
    m.put(pad(hz(36), 3, .9), 0, .6); m.put(pad(hz(43), 3, .7), 0, .4)
    for i, tm in enumerate((.55, 1.5, 2.15)): m.put(tom(58, .55 + i * .12, .45), tm, 1., rv=.15)
    m.put(riser(.9, 160, 700, .7, 2.2), 1.75, .5)

    # ---- 2,6 Nạp: tám luồng khí ào về, chuông nhỏ khi mỗi luồng chạm vào ----
    for i in range(8):
        t0 = 2.6 + i * .17; m.put(quet(.55, 350 + i * 90, 3200, 2.6), t0, .55, pan=-.9 + i * .26, rv=.25)
        m.put(bell(hz(84 + (0, 2, 4, 5, 7, 9, 11, 12)[i]), .5, 1), t0 + .45, .28, pan=-.9 + i * .26, rv=.4)
    m.put(riser(1.95, 110, 1100, 1., 1.8), 2.55, .85)

    # ---- 4,5 Nén: cần pít-tông đấm xuống, nhịp thụp dồn dập, tiếng rít kéo căng ----
    m.put(taiko(1.), 4.5, 1., rv=.15); m.put(kick(1.), 4.5, .9); m.put(steam(.35, .8), 4.55, .5, pan=-.4)
    for i, tm in enumerate((4.95, 5.3, 5.6, 5.82, 5.98)): m.put(tom(90 + i * 22, .6 + i * .1, .3), tm, .95, rv=.1); m.put(wood(.9, 700 + i * 160), tm, .5)
    m.put(riser(1.65, 240, 2800, 1., 1.3, 5000), 4.5, .9)

    # ---- 6,2 Nổ: nổ lớn, giáp bay vào khớp từng mảnh ----
    m.put(boom(2.8, 1.), 6.2, 1.6, rv=.25); m.put(taiko(1.), 6.2, 1.); m.put(kick(1.), 6.2, 1.); m.put(cymbal(1.), 6.22, .9, rv=.3)
    for i in range(7):
        t0 = 6.42 + i * .17; m.put(clang(hz(64 + (0, 3, 7, 10, 12, 15, 19)[i] ), .6, 1.), t0, .55, pan=-.7 + i * .23, rv=.3)
        m.put(wood(1., 900 + i * 90), t0, .5, pan=-.7 + i * .23)

    # ---- 8,1 Xả: bốn ống xả phun hơi; kèn hóa thân vang lên ----
    for i, tm in enumerate((8.12, 8.4, 8.68, 8.96)): m.put(steam(.6, 1.), tm, .75, pan=-.7 + i * .47, rv=.2); m.put(kick(.6), tm, .35)
    hop_chuoi(m, (48, 55, 60, 64, 67), 8.3, 1.4, .5)
    for i, n in enumerate((84, 88, 91, 96, 100)): m.put(bell(hz(n), 1, 1, 3), 8.4 + i * .08, .5, rv=.4, pan=-.6 + i * .3)
    m.put(taiko(.9), 8.3, .8)

    # ---- 9,9 Long Xa: rồng gầm, xe nổ máy, rồ ga phóng đi ----
    m.put(gam(1.5, 1.), 9.9, 1.1, rv=.3); m.put(boom(1.4, .8), 9.95, .8)
    m.put(engine(1.2, 40, 95, 1., 1.3), 10.1, .7, rv=.1); m.put(engine(1.9, 95, 210, 1., .9), 11.3, .8, rv=.1)
    m.put(engine(3.7, 210, 230, .8, 1.), 13.1, .55, rv=.1); m.put(luot(900, 1500, .5, 'saw', .01, 2.5), 11.2, .25, pan=.4)
    m.put(quet(.9, 300, 3800, 2.), 11.8, .7, pan=-.5, rv=.2); m.put(quet(.9, 400, 4500, 2.), 12.6, .6, pan=.5, rv=.2)

    # ---- 12,2 Bắn đạn khí: loạt đạn dồn dập trên nền trống hành quân ----
    for i in range(24):
        tm = 12.3 + i * .135; m.put(phat(1.), tm, .8 - .15 * (i % 2), pan=(-.8 if i % 2 else .8) * (1 - i / 36), rv=.2)
    for tm in np.arange(12.2, 15.7, .34): m.put(kick(.9), tm, .9)
    for tm in np.arange(12.37, 15.7, .68): m.put(snare(.9), tm, .7, rv=.1)
    for i, tm in enumerate((13.1, 13.9, 14.6, 15.2)): m.put(boom(1.2, .5), tm, .8, pan=(-.5, .5)[i % 2], rv=.3)
    hop_chuoi(m, (45, 52, 57), 12.2, 3.5, .3, rv=.2)

    # ---- 15,8 Tất sát cỡ lớn: hít sức, rồi tia năng lượng xé toang ----
    m.put(riser(.75, 300, 5200, 1., 1.2, 7000), 15.25, 1.3);
    m.put(boom(3.4, 1.), 16.0, 1.9, rv=.3); m.put(taiko(1.), 16.0, 1.2); m.put(kick(1.), 16.0, 1.2); m.put(cymbal(1.), 16.02, 1.1, rv=.3)
    m.put(tia(1.9, 1.), 16.0, 1.3, rv=.2)
    for i in range(5): m.put(boom(1.5, .6), 16.3 + i * .32, .8, pan=-.6 + i * .3, rv=.3)
    m.put(lp(noise(3.), 500) * np.exp(-tt(3.) * 1.2), 17.5, .9)
    hop_chuoi(m, (36, 43, 48, 55, 60), 16.0, 2.6, .45, rv=.3)

    # ---- 20,2 Kết: kèn chiến thắng, chuông lấp lánh ----
    m.put(cymbal(1.), 20.25, 1., rv=.3); m.put(taiko(1.), 20.25, 1.1)
    for tm, ch in ((20.3, (53, 60, 65, 69)), (20.85, (55, 62, 67, 71)), (21.4, (48, 60, 64, 67, 72))): hop_chuoi(m, ch, tm, .7 if tm < 21.4 else 1.5, .6, rv=.35)
    for i, n in enumerate((84, 88, 91, 96, 100, 103, 108)): m.put(bell(hz(n), 1.2, 1, 3), 21.3 + i * .06, .55, rv=.45, pan=-.8 + i * .26)
    m.put(taiko(1.), 21.4, 1.1); m.put(cymbal(1.), 21.42, .9, rv=.4)
    return xuat_dai(m, -14.5, 1.6, 2.4)


def xa():
    """Đòn giáng xuống: máu địch cạn trong 3,5 giây, mỗi 0,2 giây một cú đánh nặng dần, cuối cùng nổ tung."""
    m = Mix(3.5, 3.0)
    m.put(riser(3.5, 90, 2600, 1., 2.2, 3800), 0, 1.)
    m.put(pad(hz(33), 3.5, 1.), 0, .7)
    for i in range(17):
        v = .35 + .65 * i / 16; m.put(tom(70 + i * 7, v, .3), i * .2, .8, pan=(-.4, .4)[i % 2], rv=.12)
        if i % 2 == 0: m.put(wood(.9, 500 + i * 70), i * .2, .35)
    m.put(quet(3.4, 400, 5000, 2.), 0, .55, rv=.2)
    m.put(boom(3., 1.), 3.5, 1.9, rv=.3); m.put(taiko(1.), 3.5, 1.2); m.put(kick(1.), 3.5, 1.2); m.put(cymbal(1.), 3.52, 1.1, rv=.35)
    for k in range(9): m.put(hp(noise(.5), 3500 + k * 300) * np.exp(-tt(.5) * (10 + k)) * .9, 3.5 + k * .018, .5, pan=-.8 + k * .2)   # mảnh vỡ
    hop_chuoi(m, (36, 43, 48, 55, 60, 64), 3.55, 1.6, .5, rv=.35)
    for i, n in enumerate((84, 88, 91, 96, 100, 103)): m.put(bell(hz(n), 1.4, 1, 3), 3.7 + i * .09, .5, rv=.5, pan=-.7 + i * .28)
    return xuat_dai(m, -13., 1.5, 2.2)


def tao():
    return {'hoa-than-phim': phim(), 'hoa-than-xa': xa()}
