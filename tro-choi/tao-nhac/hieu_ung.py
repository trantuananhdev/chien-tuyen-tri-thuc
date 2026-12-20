# 16 hiệu ứng âm thanh kiểu hoạt hình, tổng hợp bằng công thức.
import numpy as np
from am import *


def luot(f0, f1, d, kieu='sin', vib=0., e=3.):
    """Âm trượt tần số theo hàm mũ (tiếng boing, vèo, laze)."""
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) * (1 + vib * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) if kieu == 'sin' else (2 * ((ph / (2 * np.pi)) % 1) - 1)
    return fade(y * np.exp(-t * e / d) * (1 - np.exp(-t * 400)))


def quet(d, f0, f1, q=3.):
    """Tiếng xoẹt: nhiễu có tần số lọc quét từ f0 đến f1."""
    n = int(d * SR); y = np.zeros(n); seg = int(.015 * SR); x = noise(d)
    for i in range(0, n - seg, seg):
        c = f0 * (f1 / f0) ** (i / n); y[i:i + seg] = bp(x[max(0, i - seg):i + seg], c * .7, c * 1.5)[-seg:] if i else 0
    return fade(y * np.sin(np.pi * np.linspace(0, 1, n)) ** .6 * q)


def mot(d, pan=0.): return Mix(d, 1.2), pan


def xuat(m, rv=.12, dinh=.85):
    L, R = m.ra(rv=rv); x = np.stack([L, R], 1); x = np.tanh(x * 1.1) / np.tanh(1.1)
    x = x[:int((m.dur + .9) * SR)]
    # cắt phần lặng ở cuối
    e = np.abs(x).max(1); idx = np.where(e > .004)[0]; x = x[:idx[-1] + 1] if len(idx) else x
    return (x * (dinh / (np.abs(x).max() + 1e-9))).astype(np.float32)


def tao():
    out = {}

    m = Mix(.9)                                                          # đúng: ba nốt chuông đi lên
    for i, n in enumerate((84, 88, 91)): m.put(bell(hz(n), .2, 1), i * .085, .9, rv=.25); m.put(marimba(hz(n - 12), .1, .8), i * .085, .5)
    out['dung'] = xuat(m)

    m = Mix(.7)                                                          # sai: "bonk" rồi kèn xìu xuống
    m.put(xylo(hz(52), .1, 1), 0, .9); m.put(brass(hz(58), .16, .9, 2), .06, .6, rv=.1); m.put(brass(hz(54), .3, .9, 3.5), .26, .6, rv=.1)
    m.put(luot(260, 120, .35, 'saw', .02, 3) * .25, .26, 1)
    out['sai'] = xuat(m)

    m = Mix(.2)                                                          # bấm nút: bong bóng nhỏ
    m.put(luot(380, 900, .07, 'sin', 0, 6) * .8, 0, 1); m.put(wood(.8, 1500), .002, .5)
    out['bam'] = xuat(m, .05)

    m = Mix(.8)                                                          # mua: đồng xu "keng"
    m.put(bell(hz(95), .2, 1, 2.2), 0, .8, rv=.2); m.put(bell(hz(100), .3, 1, 2.2), .075, .9, rv=.25)
    m.put(hp(noise(.05), 6000) * np.exp(-tt(.05) * 60) * .4, 0, 1)
    out['mua'] = xuat(m)

    m = Mix(.6)                                                          # làm mới: xoẹt bài
    m.put(quet(.28, 500, 5500), 0, .9); m.put(wood(.6, 1900), .12, .5); m.put(wood(.6, 2300), .2, .5)
    out['lam-moi'] = xuat(m, .06)

    m = Mix(1.7)                                                         # ghép sao: lấp lánh đi lên, rồi hợp âm
    for i, n in enumerate((72, 76, 79, 84, 88, 91)): m.put(bell(hz(n), .15, 1, 3), i * .065, .7, rv=.3, pan=-.4 + i * .16); m.put(marimba(hz(n - 12), .1, .5), i * .065, .4)
    for n in (84, 88, 91, 96): m.put(bell(hz(n), .8, 1, 2), .46, .6, rv=.35)
    m.put(marimba(hz(60), .5, 1), .46, .6); m.put(quet(.4, 3000, 9000, 1.2), .4, .3)
    out['ghep-sao'] = xuat(m, .18)

    m = Mix(1.2)                                                         # bán: xu rơi lanh canh
    r = np.random.default_rng(5); t0 = 0
    for i in range(9): m.put(bell(hz(r.integers(86, 99)), .1, 1, 2.4), t0, .55, rv=.2, pan=r.uniform(-.6, .6)); t0 += r.uniform(.045, .085)
    out['ban'] = xuat(m)

    m = Mix(1.0)                                                         # tung phép: vèo + chuông lấp lánh
    m.put(luot(260, 2200, .34, 'sin', .02, 1.2), 0, .6, rv=.2); m.put(quet(.3, 1500, 8000, 1.), .04, .4)
    for i, n in enumerate((79, 84, 88)): m.put(bell(hz(n), .3, 1, 3), .3 + i * .06, .7, rv=.35, pan=-.3 + i * .3)
    out['phep'] = xuat(m, .18)

    m = Mix(1.9)                                                         # tất sát: bụp lớn + tia laze + chũm chọe
    m.put(taiko(1.2), 0, 1); m.put(kick(1), 0, 1)
    m.put(luot(2400, 160, .55, 'saw', 0, 5) * .5, 0, 1, rv=.2); m.put(lp(noise(.6), 2500) * np.exp(-tt(.6) * 7) * .8, 0, 1)
    m.put(cymbal(.9), .02, .7, rv=.2); m.put(brass(hz(48), .5, 1, 1), .02, .6)
    out['tat-sat'] = xuat(m, .16)

    m = Mix(3.8)                                                         # hóa thân: dâng lên, bùng nổ
    m.put(luot(110, 3200, 1.7, 'saw', .01, .6) * .35, 0, 1)
    m.put(quet(1.7, 300, 9000, 1.4), 0, .6)
    notes = (60, 64, 67, 72, 76, 79, 84, 88); t0 = 0; gap = .27
    for n in notes: m.put(chip(hz(n), .12, 1) * .8, t0, .7, rv=.2, pan=np.sin(t0 * 5) * .5); t0 += gap; gap *= .82
    m.put(taiko(1.4), 1.75, 1); m.put(kick(1), 1.75, 1); m.put(cymbal(1.), 1.75, .9, rv=.25)
    for n in (48, 55, 60, 64, 67, 72): m.put(brass(hz(n), 1.1, 1, 1), 1.76, .5, rv=.3)
    for i, n in enumerate((84, 88, 91, 96, 100)): m.put(bell(hz(n), 1, 1, 3), 1.8 + i * .05, .5, rv=.4, pan=-.6 + i * .3)
    out['hoa-than'] = xuat(m, .22)

    m = Mix(.3)                                                          # đánh: "bốp" hoạt hình
    m.put(luot(420, 110, .11, 'sin', 0, 5), 0, 1); m.put(wood(.9, 700), 0, .6); m.put(hp(noise(.02), 1500) * np.exp(-tt(.02) * 120), 0, .5)
    out['danh'] = xuat(m, .04)

    m = Mix(.5)                                                          # quân chết: "bwoop" + phụt khói
    m.put(luot(620, 150, .32, 'sin', .03, 3), 0, .9); m.put(lp(noise(.25), 1800) * np.exp(-tt(.25) * 14) * .6, .05, 1)
    out['quan-chet'] = xuat(m, .05)

    m = Mix(1.8)                                                         # Trùm gầm: gầm gừ của quái vật hoạt hình
    t = tt(1.5); f = 58 * (1 - .18 * (t / 1.5)) * (1 + .02 * np.sin(2 * np.pi * 6 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1; am = .6 + .4 * np.sin(2 * np.pi * 24 * t)
    g = lp(saw * am, 700, 2) * .8 + bp(noise(1.5), 200, 900) * .25
    g += brass(hz(34), 1.2, 1, 1)[:len(t)] * .4 if False else 0
    g = g * np.sin(np.pi * np.clip(t / 1.5, 0, 1)) ** .5 * (1 - np.exp(-t * 20))
    m.put(fade(g, .01, .05), 0, 1, rv=.12)
    m.put(quet(.9, 900, 250, 1.), .05, .4)
    out['trum-gam'] = xuat(m, .1)

    m = Mix(1.9)                                                         # Trùm đổi thế: rầm rầm + tiếng sắt
    m.put(taiko(1.3), 0, 1); m.put(cymbal(1), 0, .6, rv=.2)
    m.put(bell(hz(43), 1.5, 1, 6), .02, .7, rv=.3); m.put(bell(hz(46), 1.5, 1, 6), .02, .5, rv=.3)
    m.put(luot(150, 900, .6, 'saw', .02, 1) * .3, .3, 1); m.put(brass(hz(41), .8, 1, 1), .5, .6, rv=.2)
    out['trum-doi-the'] = xuat(m, .16)

    m = Mix(1.2)                                                         # hất tung: gió cuốn lên + tiếng "vút"
    m.put(quet(.7, 300, 5200, 1.6), 0, .8, rv=.15); m.put(luot(220, 1500, .5, 'sin', .03, 1.6), .05, .45, rv=.2)
    m.put(bell(hz(91), .5, 1, 2.5), .45, .35, rv=.3); m.put(kick(1), 0, .35)
    out['hat-tung'] = xuat(m, .14)

    m = Mix(1.2)                                                         # pháo dồn sức: ù ù dâng cao
    m.put(luot(120, 1400, .9, 'saw', .015, .5) * .4, 0, 1, rv=.1); m.put(luot(240, 2800, .9, 'sin', .02, .4), 0, .5)
    m.put(quet(.9, 400, 6000, 1.1), 0, .35)
    out['phao-nap'] = xuat(m, .1)

    m = Mix(2.2)                                                         # pháo bắn: tia năng lượng rền vang
    m.put(taiko(1.2), 0, 1); m.put(kick(1), 0, 1); m.put(luot(2600, 180, .9, 'saw', 0, 3) * .5, 0, .9, rv=.2)
    m.put(lp(noise(1.2), 2200) * np.exp(-tt(1.2) * 3.5) * .8, 0, .8); m.put(cymbal(1), .02, .6, rv=.2)
    for i, n in enumerate((60, 67, 72, 79)): m.put(brass(hz(n), 1., 1, .8), .03, .35, rv=.3)
    out['phao-ban'] = xuat(m, .18)

    m = Mix(.15)                                                         # đồng hồ tích tắc
    m.put(wood(1., 1500), 0, 1); m.put(hp(noise(.01), 3000) * np.exp(-tt(.01) * 200) * .4, 0, 1)
    out['dong-ho'] = xuat(m, .03)

    m = Mix(1.9)                                                         # lên hạng: kèn nhỏ
    for i, (n, d) in enumerate(((67, .14), (72, .14), (76, .14), (79, .55))): m.put(brass(hz(n), d, 1, .5), i * .15, .8, rv=.2)
    for i, n in enumerate((91, 96, 100, 103)): m.put(bell(hz(n), .4, 1, 2.5), .4 + i * .05, .5, rv=.3)
    m.put(cymbal(.8), .45, .5, rv=.2)
    out['len-hang'] = xuat(m, .18)
    return out
