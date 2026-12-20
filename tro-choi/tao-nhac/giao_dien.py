# Âm thanh giao diện và kỹ năng, làm theo tư duy của Đấu Trường Chân Lý:
#  1. mỗi hành động một âm riêng, ngắn, nghe là biết việc gì vừa xảy ra (nhấc, đặt, mua, bán, làm mới, ghép sao...)
#  2. càng hiếm càng nhiều tầng âm: sao 2 = chuông lấp lánh, sao 3 = thêm kèn, hợp xướng, trống trầm
#  3. mỗi Tộc một chất liệu âm riêng (Nén = pít-tông, Hạt = nảy, Nhiệt = lửa...)
#  4. báo trước bằng âm: kỹ năng đủ Nộ thì "ting" nhẹ, mỗi kỹ năng một cao độ
#  5. phiên bản âm nhượng chỗ nhạc nền (làm ở phía game: hạ nhạc khi có âm lớn)
import numpy as np
from am import *
from hieu_ung import luot, quet, xuat

R = np.random.default_rng(77)


def ngan(x, d, mo=.05):
    """Cắt đuôi vang cho âm giao diện ngắn, mờ dần để không bị 'cụp'."""
    n = int(d * SR); x = x[:n].copy(); k = min(len(x), int(mo * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]; return x


def tao():
    out = {}

    m = Mix(.2)                                                          # nhấc quân: "pip" bay lên
    m.put(luot(320, 760, .09, 'sin', 0, 5) * .8, 0, 1); m.put(wood(.45, 2100), 0, .6)
    out['nhat'] = ngan(xuat(m, .04), 0.18)

    m = Mix(.3)                                                          # đặt quân: "bộp" xuống ô + ting nhỏ
    m.put(luot(520, 170, .11, 'sin', 0, 6), 0, 1); m.put(wood(.8, 800), 0, .7); m.put(bell(hz(91), .1, 1, 2.4), .035, .32, rv=.15)
    out['dat'] = ngan(xuat(m, .06), 0.38)

    m = Mix(.5)                                                          # chọn phép: cài vào ô, lấp lánh
    for i, n in enumerate((84, 91)): m.put(bell(hz(n), .12, 1, 3), i * .055, .7, rv=.25, pan=-.2 + i * .4)
    m.put(quet(.18, 4000, 9000, 1), 0, .3)
    out['chon-phep'] = ngan(xuat(m, .12), 0.7)

    m = Mix(.2)                                                          # rê chuột vào thẻ: tích rất khẽ
    m.put(wood(.35, 2600), 0, .6); m.put(hp(noise(.01), 5000) * np.exp(-tt(.01) * 250) * .25, 0, 1)
    out['tro'] = ngan(xuat(m, .03, .5), 0.07)

    m = Mix(.6)                                                          # ba quân bay vào nhau: xoáy hút
    m.put(quet(.5, 700, 6500, 1.3), 0, .8, rv=.1); m.put(luot(240, 1900, .5, 'sin', .02, 1.2), 0, .55, rv=.15)
    for i in range(3): m.put(wood(.5, 1500 + i * 400), .12 + i * .12, .5)
    out['ghep-bay'] = ngan(xuat(m, .1), 0.7)

    # ---- sao 2: bạc, lấp lánh, ngắn gọn ----
    m = Mix(1.9)
    for i, n in enumerate((76, 81, 84, 88, 93)): m.put(bell(hz(n), .14, 1, 3), i * .05, .62, rv=.3, pan=-.5 + i * .25); m.put(marimba(hz(n - 12), .1, .45), i * .05, .35)
    for n in (88, 91, 96): m.put(bell(hz(n), .9, 1, 2), .27, .5, rv=.4)
    m.put(quet(.5, 3500, 10500, 1.3), .24, .35, rv=.2)
    for i in range(7): m.put(bell(hz(R.integers(96, 108)), .1, 1, 3.4), .35 + i * R.uniform(.05, .09), R.uniform(.12, .22), rv=.35, pan=R.uniform(-.8, .8))
    m.put(marimba(hz(55), .5, 1), .27, .55)
    out['sao-2'] = xuat(m, .22)

    # ---- sao 3: vàng, nhiều tầng: dâng lên, nổ, kèn, hợp xướng, mưa sao ----
    m = Mix(3.6)
    m.put(luot(130, 2800, .85, 'saw', .01, .5) * .33, 0, 1); m.put(quet(.85, 300, 10000, 1.6), 0, .65)
    for i, n in enumerate((60, 64, 67, 72, 76, 79, 84, 88)): m.put(bell(hz(n), .12, 1, 3), .05 + i * .095, .5, rv=.3, pan=-.6 + i * .17)
    t3 = .9
    m.put(taiko(1.4), t3, 1); m.put(kick(1), t3, 1); m.put(cymbal(1.), t3, .9, rv=.3); m.put(luot(90, 38, .7, 'sin', 0, 3) * .7, t3, 1)
    for n in (48, 55, 60, 64, 67, 72): m.put(brass(hz(n), 1.3, 1, 1), t3 + .01, .5, rv=.3)
    for n in (64, 67, 72, 76): m.put(ooh(hz(n), 1.6, 1), t3 + .06, .36, rv=.45)
    for i, n in enumerate((84, 88, 91, 96, 100, 103)): m.put(bell(hz(n), 1.2, 1, 3), t3 + .05 + i * .06, .5, rv=.45, pan=-.7 + i * .28)
    for i in range(16): m.put(bell(hz(R.integers(91, 110)), .1, 1, 3.4), t3 + .5 + i * R.uniform(.05, .12), R.uniform(.1, .22), rv=.4, pan=R.uniform(-.9, .9))
    out['sao-3'] = xuat(m, .24)

    # ---- kỹ năng đủ Nộ: "ting" báo hiệu, mỗi kỹ năng một cao độ và một chất âm ----
    m = Mix(.5); m.put(bell(hz(76), .2, 1, 2.4), 0, .8, rv=.2); m.put(marimba(hz(64), .2, 1), 0, .4)
    out['san-sang-q'] = ngan(xuat(m, .1, .6), 0.8)
    m = Mix(.5); m.put(bell(hz(83), .2, 1, 2.4), 0, .8, rv=.2); m.put(luot(500, 1500, .12, 'sin', 0, 5) * .35, 0, 1)
    out['san-sang-w'] = ngan(xuat(m, .1, .6), 0.8)
    m = Mix(.6); m.put(bell(hz(88), .2, 1, 2.4), 0, .75, rv=.2); m.put(brass(hz(64), .18, 1, .5), 0, .4, rv=.1)
    out['san-sang-r'] = ngan(xuat(m, .1, .6), 0.8)
    m = Mix(.9)
    for i, n in enumerate((84, 88, 93)): m.put(bell(hz(n), .22, 1, 3), i * .07, .7, rv=.3, pan=-.3 + i * .3)
    m.put(quet(.3, 4000, 10000, 1), 0, .22)
    out['san-sang-e'] = ngan(xuat(m, .14, .7), 1.0)

    # ---- vào trận: hai tiếng kèn rồi chũm chọe, như vòng giao tranh của TFT ----
    m = Mix(1.5)
    m.put(brass(hz(55), .16, 1, .6), 0, .8, rv=.15); m.put(brass(hz(62), .6, 1, .8), .2, .9, rv=.2); m.put(brass(hz(67), .6, 1, .8), .2, .6, rv=.2)
    m.put(taiko(1.), .2, 1); m.put(kick(1), .2, .9); m.put(cymbal(.9), .2, .7, rv=.2)
    for i, n in enumerate((79, 84, 88)): m.put(bell(hz(n), .5, 1, 2.6), .24 + i * .05, .4, rv=.3)
    out['vao-tran'] = xuat(m, .16)

    # ---- phép theo Tộc: mỗi Tộc một chất liệu ----
    def phep(ten, f):
        m = Mix(1.4); f(m); out['phep-' + ten] = xuat(m, .16)

    def f_nen(m):       # Nén: pít-tông đập, khí xì
        m.put(luot(110, 38, .4, 'sin', 0, 3) * .9, 0, 1); m.put(kick(1), 0, .9)
        m.put(lp(noise(.5), 2600) * np.exp(-tt(.5) * 7) * .7, .04, 1); m.put(bell(hz(52), .8, 1, 5), .02, .5, rv=.3); m.put(hp(noise(.3), 5000) * np.exp(-tt(.3) * 12) * .3, .08, 1)
    phep('nen', f_nen)

    def f_hat(m):       # Hạt: nảy tưng tưng, nhanh dần
        t0 = 0; gap = .16
        for i, n in enumerate((84, 88, 84, 91, 88, 96)): m.put(marimba(hz(n), .1, 1, 1.3), t0, .8, rv=.2, pan=-.7 + i * .28); m.put(luot(260, 520, .05, 'sin', 0, 6) * .3, t0, 1); t0 += gap; gap *= .78
        m.put(bell(hz(100), .5, 1, 3), t0, .45, rv=.3)
    phep('hat', f_hat)

    def f_nhiet(m):     # Nhiệt: lửa bùng, lách tách
        m.put(quet(.7, 260, 4200, 1.7), 0, .9, rv=.12); m.put(lp(noise(.9), 1400) * np.exp(-tt(.9) * 3.5) * .5, 0, 1)
        for _ in range(26): m.put(hp(noise(.012), 2500 + R.uniform(0, 3000)) * np.exp(-tt(.012) * 200) * R.uniform(.2, .6), R.uniform(.08, .9), 1, pan=R.uniform(-.8, .8))
        m.put(brass(hz(46), .6, 1, 1.2), .05, .4, rv=.2); m.put(bell(hz(91), .4, 1, 3), .35, .35, rv=.3)
    phep('nhiet', f_nhiet)

    def f_tt(m):        # Trạng Thái: đảo pha, hai tiếng quét ngược chiều
        m.put(luot(300, 1100, .45, 'saw', .015, 1.5) * .3, 0, 1, pan=-.5, rv=.2); m.put(luot(1100, 300, .45, 'saw', .015, 1.5) * .3, 0, 1, pan=.5, rv=.2)
        for i, n in enumerate((72, 79, 84)): m.put(bell(hz(n), .5, 1, 4), .4 + i * .07, .55, rv=.4, pan=-.4 + i * .4)
        m.put(quet(.3, 8000, 1500, 1), .35, .3)
    phep('trangthai', f_tt)

    def f_mol(m):       # Mol: bong bóng nổ lụp bụp, đi lên
        t0 = 0
        for i in range(8): m.put(luot(R.uniform(250, 420) * (1 + i * .12), R.uniform(700, 1100) * (1 + i * .12), .09, 'sin', 0, 5) * .6, t0, 1, pan=R.uniform(-.7, .7), rv=.12); t0 += R.uniform(.05, .11)
        m.put(marimba(hz(79), .3, 1), t0, .5, rv=.2); m.put(bell(hz(91), .6, 1, 2.6), t0 + .04, .45, rv=.35)
    phep('mol', f_mol)

    def f_td(m):        # Vận Tốc: vút nhanh, nốt chip chạy
        m.put(quet(.28, 450, 10000, 1.5), 0, .85); m.put(luot(300, 3200, .25, 'sin', 0, 1.5) * .5, 0, 1)
        for i in range(7): m.put(chip(hz(79 + i * 2), .06, 1) * .6, .05 + i * .04, .5, rv=.15, pan=-.6 + i * .2)
        m.put(bell(hz(103), .6, 1, 3), .36, .45, rv=.35)
    phep('tocdo', f_td)

    def f_ct(m):        # Cột Áp: bơm thủy lực, nước ùng ục
        for t in (0, .22): m.put(luot(95, 42, .25, 'sin', 0, 3) * .9, t, 1); m.put(wood(.6, 500), t, .5)
        g = bp(noise(.8), 300, 1400) * (.6 + .4 * np.sin(2 * np.pi * 9 * tt(.8))) * np.exp(-tt(.8) * 3); m.put(g * .6, .05, 1, rv=.1)
        m.put(bell(hz(62), 1., 1, 4), .3, .5, rv=.35); m.put(bell(hz(74), .8, 1, 3), .36, .35, rv=.35)
    phep('cotap', f_ct)

    def f_nn(m):        # Nội Năng: tia điện, nạp rồi xả
        m.put(luot(180, 3400, .3, 'saw', 0, 1.2) * .3, 0, 1); m.put(luot(3400, 150, .45, 'saw', .03, 3) * .4, .3, 1, rv=.1)
        for _ in range(22): m.put(hp(noise(.01), 4000) * np.exp(-tt(.01) * 240) * R.uniform(.2, .7), .3 + R.uniform(0, .5), 1, pan=R.uniform(-.8, .8))
        m.put(kick(1), .3, .7); m.put(bell(hz(96), .7, 1, 4), .3, .4, rv=.3)
    phep('noinang', f_nn)
    return out
