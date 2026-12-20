# Nhạc nền (Phase 2): mọi bản cùng Rê thứ, 118 BPM, 4/4, cùng vòng hòa âm và cùng một câu nhạc chủ đề.
# Dựng: python -X utf8 tao-nhac/nhac_nen.py [tên bản ...]  -> assets/audio/bgm/*.wav + midi/*.mid
import os, struct, sys, time
import numpy as np, soundfile as sf
import dan_nhac as dn
from dan_nhac import Ban, N, SR, gay, ha_hat, nhac_cu, pad, tram
from do_to import dinh, lufs
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'audio', 'bgm')
S = 'Strings/'; B = 'Brass/'; W = 'Woodwinds/'; P = 'Percussion/'
vl = lambda: nhac_cu(S + 'Violin Section/susVib'); va = lambda: nhac_cu(S + 'Viola Section/susvib'); vc = lambda: nhac_cu(S + 'Cello Section/susvib'); cb = lambda: nhac_cu(S + 'Solo Contrabass/SusVib')
vls = lambda: nhac_cu(S + 'Violin Section/Spic'); vas = lambda: nhac_cu(S + 'Viola Section/spic'); vcs = lambda: nhac_cu(S + 'Cello Section/spic'); cbs = lambda: nhac_cu(S + 'Solo Contrabass/Spic')
vlp = lambda: nhac_cu(S + 'Violin Section/Pizz'); vap = lambda: nhac_cu(S + 'Viola Section/pizz'); vcp = lambda: nhac_cu(S + 'Cello Section/pizzT'); cbp = lambda: nhac_cu(S + 'Solo Contrabass/Pizz')
harp = lambda: nhac_cu(S + 'Harp'); horn = lambda: nhac_cu(B + 'F Horn/sus'); horns = lambda: nhac_cu(B + 'F Horn/stac'); tbn = lambda: nhac_cu(B + 'Tenor Trombone/sus'); tbns = lambda: nhac_cu(B + 'Tenor Trombone/stac')
tuba = lambda: nhac_cu(B + 'Tuba/sus'); tubas = lambda: nhac_cu(B + 'Tuba/stac'); trp = lambda: nhac_cu(B + 'Trumpet/sus'); trps = lambda: nhac_cu(B + 'Trumpet/stac'); flu = lambda: nhac_cu(W + 'Flute/susvib'); flus = lambda: nhac_cu(W + 'Flute/stac'); cla = lambda: nhac_cu(W + 'Clarinet/susLong')
mar = lambda: nhac_cu(P + 'Marimba'); glo = lambda: nhac_cu(P + 'Glock')
# vòng hòa âm: mỗi hợp âm 2 ô nhịp (8 phách). trầm; hợp âm dàn 4 bè dẫn giọng êm
VONG = [('Dm', 'D2', 'D3 A3 D4 F4'), ('Bb', 'Bb1', 'D3 Bb3 D4 F4'), ('F', 'F2', 'C3 A3 C4 F4'), ('C', 'C2', 'C3 G3 C4 E4'), ('Gm', 'G1', 'D3 G3 Bb3 D4'), ('Dm', 'D2', 'D3 A3 D4 F4'), ('Bb', 'Bb1', 'F3 Bb3 D4 F4'), ('A', 'A1', 'E3 A3 C#4 E4')]
BAC = {'Dm': 'D4 F4 A4 D5', 'Bb': 'D4 F4 Bb4 D5', 'F': 'C4 F4 A4 C5', 'C': 'C4 E4 G4 C5', 'Gm': 'D4 G4 Bb4 D5', 'A': 'C#4 E4 A4 C#5'}
# câu chủ đề 16 ô: (phách, nốt, độ dài)
CHU_DE = [(0, 'D4', 3), (3, 'A4', 1), (4, 'A4', 2), (6, 'G4', 1), (7, 'F4', 1), (8, 'F4', 3), (11, 'D4', 1), (12, 'F4', 2), (14, 'G4', 1), (15, 'A4', 1),
          (16, 'A4', 3), (19, 'C5', 1), (20, 'C5', 2), (22, 'A4', 2), (24, 'G4', 3), (27, 'E4', 1), (28, 'G4', 4), (32, 'Bb4', 3), (35, 'A4', 1), (36, 'G4', 2), (38, 'A4', 1), (39, 'Bb4', 1),
          (40, 'A4', 3), (43, 'F4', 1), (44, 'D4', 4), (48, 'D4', 2), (50, 'F4', 2), (52, 'Bb4', 3), (55, 'A4', 1), (56, 'A4', 2), (58, 'G4', 1), (59, 'E4', 1), (60, 'C#5', 2), (62, 'E4', 2)]
def am(o): return [(i, *VONG[i % 8], i * 8) for i in range(o // 2)]   # (thứ tự, tên, trầm, dàn, phách đầu)
nt = lambda s: [N(x) for x in s.split()]

def planning():                                            # chuẩn bị: dây rải nhẹ + pad + bass trầm, không trống
    b = Ban(32, hat=11); b.duong('pad', -25, 0, .2, 1100); b.duong('tram', -24, 0, .05, 400); b.duong('cb', -25, .25, .3); b.duong('vc', -22, .3, .4); b.duong('va', -23, .1, .4); b.duong('vl', -24, -.3, .45); b.duong('harp', -25.5, -.35, .5, do_tram=120); b.duong('cl', -24.5, -.1, .55); b.duong('pizz', -29, .2, .35)
    for i, t, tr, d, p in am(32):
        D = nt(d); hai = i >= 8
        for m in D[1:]: b.cong('pad', p, pad(m, 7.6 * b.ph), 1)
        b.cong('pad', p, pad(N(tr) + 12, 7.6 * b.ph), .8); b.cong('tram', p, tram(N(tr), 7.8 * b.ph), 1); b.not_('cb', cb(), p, tr, 7.7, .5, .25, .7)
        b.not_('vc', vc(), p, D[0], 7.7, .5, .35, .8); b.not_('va', va(), p, D[1], 7.7, .45, .4, .8); b.not_('va', va(), p, D[2], 7.7, .42, .4, .8)
        b.not_('vl', vl(), p, D[3], 7.7, .4 if hai else .32, .5, .9)
        R = nt(BAC[t]); dk = [0, 1, 2, 3, 2, 1] if not hai else [0, 2, 1, 3, 2, 1, 3, 2]
        for k in range(8):
            if not hai and k in (3, 7): continue
            b.not_('harp', harp(), p + k, R[dk[k % len(dk)]] + (0 if k % 4 else -12), 1.8, .55 if k % 4 == 0 else .4, .003, 1.2)
        if hai:
            for k in (1.5, 3.5, 5.5, 6.5): b.not_('pizz', vap(), p + k, R[int(k) % 3], .5, .4, .002, .3)
    for ph, m, dai in CHU_DE: b.not_('cl', cla(), 64 + ph, N(m), dai * .96, .55, .07, .25)
    return b

def combat():                                              # giao tranh: cùng hòa âm, thêm trống trận, dây ngắt, kèn đồng, synth arpeggio
    b = Ban(32, hat=12)
    b.duong('taiko', -20, 0, .28); b.duong('tom', -24, .25, .3); b.duong('snare', -29, -.15, .25, do_tram=150); b.duong('timp', -26, .1, .3); b.duong('cym', -33, -.2, .3, do_tram=300); b.duong('vcs', -23.5, .3, .22); b.duong('vas', -25.5, .05, .25); b.duong('vls', -27, -.35, .3)
    b.duong('horn', -21.5, -.25, .4); b.duong('tbn', -24.5, .3, .35); b.duong('trp', -27, .15, .4); b.duong('tuba', -26.5, .1, .25); b.duong('arp', -27.5, 0, .3, do_tram=220); b.duong('sub', -24.5, 0, .02)
    BD = 'Percussion/BDrumNewhit_v7*'; BM = 'Percussion/BDrumNewhit_v5*'; TM = 'VSCO 1 Percussion/drums/tenor/tenor_lower/*'
    for i, t, tr, d, p in am(32):
        D = nt(d); R = nt(BAC[t]); g = N(tr); hai = i >= 8
        for o in (0, 1):                                   # từng ô nhịp
            q = p + o * 4; cuoi = (i * 2 + o) % 8 == 7
            for k, v in ((0, 1), (1.5, .62), (2.5, .75), (3.5, .5)) if not o else ((0, .9), (1, .5), (1.5, .62), (2.5, .8), (3, .55)): b.go('taiko', BD if v > .7 else BM, q + k, v)
            for k, v in ((.75, .4), (1.25, .45), (2, .7), (2.25, .4), (3.25, .5), (3.75, .55)): b.go('tom', TM, q + k, v * (1.15 if hai else 1), 0, .5)
            b.go('snare', 'Percussion/Snare2-HitSN_v5*', q + 1, .6); b.go('snare', 'Percussion/Snare2-HitSN_v7*', q + 3, .8)
            if hai: [b.go('snare', 'Percussion/Snare2-HitSN_v3*', q + k, .3) for k in (.5, 1.75, 2.25, 2.75)]
            if cuoi:
                for k in range(8): b.go('tom', TM, q + 2 + k / 4, .4 + .08 * k, 3 - k * .6, .5); b.go('snare', 'Percussion/Snare2-HitSN_v5*', q + 2 + k / 4, .2 + .08 * k)
            for k in range(8):                             # dây ngắt: nốt móc đơn, nhấn lệch 3-3-2
                nh = k in (0, 3, 6); b.not_('vcs', vcs(), q + k / 2, (g + 12 if k not in (3, 6) else g + 19) + (12 if g < N('C2') else 0), .4, .95 if nh else .6, .002, .12)
                b.not_('vas', vas(), q + k / 2, R[(k * 2 + o) % 3], .4, .85 if nh else .5, .002, .12)
                b.cong('sub', q + k / 2, tram(g, .42 * b.ph), .95 if nh else .55)
            for k in range(16):
                b.cong('arp', q + k / 4, gay(R[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + (12 if hai else 0), .26, .55 + .35 * (k % 4 == 0) + .1 * (k % 3 == 0), 1500 + 1500 * (i % 4) / 3 + (700 if hai else 0)), 1)
                if hai and k % 4 != 1: b.not_('vls', vls(), q + k / 4, R[(k // 2) % 4], .2, .8 if k % 4 == 0 else .5, .002, .1)
        b.go('timp', 'Percussion/Timpani/Timpani2_Hit_v3*', p, .8, (g - N('D2') + 6) % 12 - 6)
        b.not_('tuba', tuba(), p, g + (12 if g < N('A1') else 0), 3.4, .75, .03, .3); b.not_('tuba', tuba(), p + 4, g + (12 if g < N('A1') else 0), 3.2, .65, .03, .3)
        for k, dai in ((0, 1.2), (3, .8), (4, 1.2), (6.5, 1)):
            for m in D[1:3]: b.not_('tbn', tbn(), p + k, m - (12 if m > N('C4') else 0), dai, .85 if k in (0, 4) else .65, .012, .15)
        if i % 4 == 0: b.go('cym', 'Percussion/cymbal-crash1_mf*', p, .9)
        if i % 8 == 7: b.go('cym', 'Percussion/susCymb1-cresc-Median*', p + 3.5, .9)
    for ph, m, dai in CHU_DE: b.not_('horn', horn(), ph, N(m) - 12, dai * .94, .85, .02, .18)          # lần 1: horn trầm hùng
    for ph, m, dai in CHU_DE: b.not_('horn', horn(), 64 + ph, N(m) - 12, dai * .94, .95, .015, .18); b.not_('trp', trp(), 64 + ph, N(m), dai * .9, .8, .015, .15)
    return b

def overtime():                                            # 10 giây cuối: hi-hat dồn, tích tắc, synth căng; vẫn 118 BPM để khớp lớp dưới
    b = Ban(32, hat=13); b.duong('hat', -27, .2, .06); b.duong('shk', -33, -.35, .1); b.duong('tic', -26.5, -.1, .22); b.duong('xung', -23.5, 0, .15); b.duong('trem', -24, -.25, .35); b.duong('snr', -30, .1, .25, do_tram=150); b.duong('tim', -25, 0, .25); r = b.r
    for i, t, tr, d, p in am(32):
        g = N(tr); R = nt(BAC[t]); tru = N('D3') if t in ('Dm', 'Bb', 'Gm') else {'F': N('C3'), 'C': N('C3'), 'A': N('A2')}[t]   # nốt trụ phải thuộc hợp âm
        for k in range(32):
            b.cong('hat', p + k / 4, ha_hat(r, .03 if k % 4 != 2 else .11, [1, .42, .72, .5][k % 4]), 1, .002)
            if k % 2 == 0: b.go('shk', "VSCO 1 Percussion/varWood/Camo's Shaker/*", p + k / 4, .7 if k % 4 else 1)
            b.cong('xung', p + k / 4, gay(tru if k % 4 else tru - 12, .2, .95 if k % 4 == 0 else .6, 700 + 1500 * ((i % 4) * 32 + k) / 128), 1, 0)
        for k in range(16): b.go('tic', 'Percussion/Claves1_Hit_v2*', p + k / 2, 1 if k % 2 == 0 else .55, 0 if k % 2 == 0 else -5, .12)
        for k in range(16):
            if k % 4 != 3: b.not_('trem', vls(), p + k / 2, R[3], .3, .5 + .03 * k, .002, .12); b.not_('trem', vas(), p + k / 2 + .25, R[2], .3, .5 + .03 * k, .002, .12)
        for k in (0, 1, 2, 3, 4, 5, 6, 6.5, 7, 7.5): b.go('tim', 'Percussion/Timpani/Timpani2_Hit_v3*', p + k, .5 + .06 * k, 0, 1.)
        if i % 4 == 3: [b.go('snr', 'Percussion/Snare2-HitSN_v5*', p + 4 + k / 4, .2 + .05 * k) for k in range(16)]
    return b

def boss():                                                # lớp Trùm Bình Áp: kèn trầm, cồng, chuông ống, hợp âm tối
    b = Ban(32, hat=14); b.duong('tubas', -21, 0, .25); b.duong('tbns', -23, .25, .3); b.duong('gong', -29, 0, .3); b.duong('timp', -24, .1, .3); b.duong('cbs', -22.5, .3, .2); b.duong('chuong', -28, -.3, .5); b.duong('day', -25, -.2, .45); b.duong('gam', -24, 0, .1, 600); b.duong('horn', -23.5, -.2, .4); b.duong('taiko', -22, 0, .3)
    for i, t, tr, d, p in am(32):
        g = N(tr); lo = g + (12 if g < N('A1') else 0); D = nt(d); hai = i >= 8
        for q in (p, p + 4):
            for k, n, v in ((0, 0, 1), (.75, 0, .7), (1.5, 1, .9), (2, 0, .8), (3, 0, .75), (3.5, -2 if t != 'A' else 1, .7)): b.not_('tubas', tubas(), q + k, lo + n, .5, v, .003, .15); b.not_('tbns', tbns(), q + k, lo + 12 + n, .5, v, .003, .15); b.not_('cbs', cbs(), q + k, lo + n, .5, v, .002, .15)
            for k, v in ((0, 1), (1.5, .8), (3.5, .6)): b.go('taiko', 'Percussion/BDrumNewhit_v7*', q + k, v, -3)
        b.cong('gam', p, pad(lo, 7.7 * b.ph, 1, 500)); b.cong('gam', p, pad(lo + 7, 7.7 * b.ph, .6, 400))
        for m in D[2:]: b.not_('day', va(), p, m - 12 if m - 12 >= N('C3') else m, 7.6, .8, .3, .6)
        if t in ('Dm', 'A'): b.not_('day', vl(), p + 4, N('Eb4') if t == 'Dm' else N('Bb3'), 3.6, .7, .5, .4)   # nốt nghịch cho cảm giác đe dọa
        if i % 4 == 0: b.go('gong', 'Percussion/gongHit_mf*', p, 1)
        for k, v in ((0, 1), (4, .8), (7, .6), (7.5, .7)): b.go('timp', 'Percussion/Timpani/Timpani1_Hit_v3*', p + k, v)
        b.cong('chuong', p, _chuong(N(d.split()[2]) + 12, 3.2), 1)
        if hai: [b.not_('horn', horn(), p + k, N('D3') + n, dai, .95, .02, .2) for k, n, dai in (((0, 0, 1.5), (1.5, 1, .5), (2, 0, 2), (4, 3, 1.5), (5.5, 1, .5), (6, 0, 2)) if t in ('Dm', 'Bb') else ((0, D[2] - 12 - N('D3'), 3.6), (4, D[1] - N('D3') - (12 if D[1] > N('A3') else 0), 3.6)))]
    return b
def _chuong(m, giay):                                      # chuông ống
    t = np.arange(int(giay * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); y = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * k) for h, a, k in ((1, .5, 1.1), (2, 1, 1.4), (2.99, .5, 2.2), (4.02, .4, 3), (5.43, .2, 5))); y *= np.minimum(1, t / .002) * np.minimum(1, (giay - t) / .3); return np.repeat((y * .2)[:, None], 2, 1).astype('float32')

def lobby():                                               # sảnh: thư giãn, sâu, rất ít trống
    b = Ban(32, hat=15); b.duong('pad', -25, 0, .25, 1000); b.duong('cb', -25.5, .2, .3); b.duong('vc', -23, .3, .45); b.duong('va', -24, .1, .45); b.duong('vl', -24.5, -.3, .5); b.duong('harp', -22.5, -.25, .5, do_tram=90); b.duong('horn', -23.5, .2, .7, 2600); b.duong('flu', -24.5, -.1, .6); b.duong('glo', -33, .35, .6); b.duong('nhip', -31, 0, .4)
    for i, t, tr, d, p in am(32):
        D = nt(d); R = nt(BAC[t]); hai = i >= 8
        for m in D: b.cong('pad', p, pad(m, 7.6 * b.ph, 1, 800))
        b.not_('cb', cb(), p, tr, 7.7, .5, .3, .9); b.not_('vc', vc(), p, D[0], 7.7, .5, .5, 1.); b.not_('va', va(), p, D[1], 7.7, .45, .6, 1.); b.not_('va', va(), p, D[2], 3.9, .4, .6, .8); b.not_('va', va(), p + 4, D[2] + (2 if t in ('Bb', 'F') else 0), 3.8, .4, .4, .8)
        if hai: b.not_('vl', vl(), p, D[3], 7.6, .45, .7, 1.)
        for k, n, v in ((0, R[0] - 12, .65), (1, R[1], .42), (2, R[2], .48), (3.5, R[3], .5), (5, R[2], .42), (6, R[1], .4), (7, R[2], .36)): b.not_('harp', harp(), p + k, n, 3, v, .003, 1.6)
        if i % 2 == 0: b.go('nhip', 'Percussion/BDrumNewhit_v3*', p, .9); b.go('nhip', 'Percussion/BDrumNewhit_v3*', p + 5.5, .5)
        if i % 4 == 3: [b.not_('glo', glo(), p + 4 + k * .5, R[k % 4] + 24, 2, .5 - .05 * k, .002, 1.2) for k in range(4)]
    for ph, m, dai in CHU_DE:
        b.not_('horn', horn(), ph, N(m) - 12, dai * .98, .45, .08, .35)
        b.not_('flu', flu(), 64 + ph, N(m) + 12, dai * .97, .6, .05, .3)
    return b

def carousel():                                            # vui, nhún nhảy: gảy dây + sáo + marimba, 16 ô, Fa trưởng thân thiện của Rê thứ
    b = Ban(16, hat=16); b.duong('vcp', -22.5, .3, .25); b.duong('vap', -24, -.1, .25); b.duong('vlp', -25, -.35, .3); b.duong('cbp', -22.5, .15, .2); b.duong('mar', -23, .35, .25); b.duong('flu', -22.5, -.15, .4); b.duong('cla', -25, .2, .4); b.duong('go', -27.5, -.25, .2); b.duong('tam', -33, .3, .2); b.duong('trong', -27, 0, .2); b.duong('glo', -31, -.3, .5); sw = .08
    V = [('F', 'F2', 'C4 F4 A4 C5'), ('Dm', 'D2', 'D4 F4 A4 D5'), ('Bb', 'Bb1', 'D4 F4 Bb4 D5'), ('C', 'C2', 'E4 G4 C5 E5')] * 4
    GD = [(0, 'A5', .5), (.5, 'C6', .5), (1.5, 'A5', .5), (2, 'G5', .5), (3, 'F5', .8), (4, 'F5', .5), (4.5, 'A5', .5), (5.5, 'F5', .5), (6, 'E5', .5), (7, 'D5', .8), (8, 'D5', .5), (8.5, 'F5', .5), (9.5, 'G5', .5), (10, 'A5', .5), (10.5, 'Bb5', .5), (11, 'A5', .8), (12, 'G5', 1), (13.5, 'E5', .5), (14, 'G5', .5), (14.5, 'A5', .5), (15, 'G5', .8)]
    for i, (t, tr, d) in enumerate(V):
        p = i * 4; R = nt(d); g = N(tr)
        for k, n in ((0, 0), (1.5, 7), (2, 12), (3, 7)): b.not_('cbp', cbp(), p + k, g + n - (12 if g + n > N('C3') else 0), .6, .9 if k == 0 else .7, .002, .3); b.not_('vcp', vcp(), p + k, g + n + 12, .5, .75, .002, .25)
        for k in (1, 3):
            for m in R[:3]: b.not_('vap', vap(), p + k, m, .4, .75, .002, .25)
        for k in range(8): b.not_('mar', mar(), p + k / 2 + (sw if k % 2 else 0), R[[0, 2, 1, 3, 2, 1, 3, 2][k]], .5, .8 if k in (0, 3, 6) else .5, .002, .4)
        b.go('trong', 'Percussion/BDrumNewhit_v3*', p, .9); b.go('trong', 'Percussion/BDrumNewhit_v3*', p + 2.5, .6)
        for k in (1, 3): b.go('go', 'VSCO 1 Percussion/varWood/log_drum/*', p + k, .8, 0, .4)
        b.go('go', 'Percussion/Claves1_Hit_v1*', p + 3.5 + sw, .5, 0, .15)
        for k in range(8): b.go('tam', "VSCO 1 Percussion/varWood/Camo's Shaker/*", p + k / 2 + (sw if k % 2 else 0), .9 if k % 2 else .5)
    for lap in range(4):
        for ph, m, dai in GD:
            if lap in (0, 2, 3): b.not_('flu', flus() if dai < .8 else flu(), lap * 16 + ph + (sw if ph % 1 else 0), N(m), dai, .8, .004, .15)
            if lap in (1, 3): b.not_('vlp', vlp(), lap * 16 + ph + (sw if ph % 1 else 0), N(m) - 12, .5, .85, .002, .25)
            if lap == 2 and ph % 1 == 0: b.not_('cla', cla(), lap * 16 + ph, N(m) - 15 if N(m) % 12 in (9, 5, 0) else N(m) - 16, dai, .6, .02, .15)
        b.not_('glo', glo(), lap * 16 + 15.5, N('C7'), 1, .6, .002, 1.)
    return b

def study():                                               # giải đề: rất êm, không giai điệu nổi, để đọc đề
    b = Ban(32, hat=17); b.duong('pad', -22, 0, .3, 700); b.duong('vc', -26, .2, .5, 1800); b.duong('va', -27, -.2, .5, 1800); b.duong('harp', -24, -.15, .55, 3200, 110); b.duong('mar', -28, .3, .5, 1800); b.duong('tram', -28, 0, .1, 300)
    V = [('Bb', 'Bb1', 'F3 A3 C4 D4'), ('F', 'F2', 'F3 A3 C4 E4'), ('Gm', 'G1', 'F3 Bb3 C4 D4'), ('Dm', 'D2', 'F3 A3 C4 E4')] * 4
    for i, (t, tr, d) in enumerate(V):
        p = i * 8; D = nt(d)
        for m in D: b.cong('pad', p, pad(m, 7.8 * b.ph, 1, 600))
        b.cong('tram', p, tram(N(tr) + (12 if N(tr) < N('A1') else 0), 7.6 * b.ph, 1, 200)); b.not_('vc', vc(), p, D[0] - 12, 7.8, .35, .9, 1.2); b.not_('va', va(), p, D[1], 7.8, .32, 1., 1.2)
        for k, j in ((0, 0), (2, 2), (4, 3), (6, 1)) if i % 2 == 0 else ((0, 1), (3, 3), (6, 2)): b.not_('harp', harp(), p + k, D[j] + (12 if i % 4 > 1 and k else 0), 4, .38, .004, 2.)
        if i % 4 == 1: b.not_('mar', mar(), p + 5, D[2] + 12, 2, .4, .003, 1.); b.not_('mar', mar(), p + 6, D[3] + 12, 2, .35, .003, 1.)
    return b

BAI = {'bgm_lobby_main': lobby, 'bgm_carousel_loop': carousel, 'bgm_battle_stem_planning': planning, 'bgm_battle_stem_combat': combat, 'bgm_battle_stem_overtime': overtime, 'bgm_battle_stem_boss': boss, 'bgm_study_loop': study}
SANG = {'bgm_lobby_main': 5, 'bgm_carousel_loop': 2, 'bgm_battle_stem_planning': 5, 'bgm_battle_stem_combat': 6, 'bgm_battle_stem_overtime': -2, 'bgm_battle_stem_boss': 4, 'bgm_study_loop': 3}   # dB tăng vùng trên 3 kHz
def midi(b, p):                                            # tệp .mid để mở lại bằng REAPER hay phần mềm khác
    vl_ = lambda n: bytes([n & 127]) if n < 128 else bytes([(n >> 7) | 128, n & 127]) if n < 16384 else bytes([(n >> 14) | 128, (n >> 7) & 127 | 128, n & 127])
    T = [b'\x00\xff\x51\x03' + struct.pack('>I', round(6e7 / b.bpm))[1:] + b'\x00\xff\x58\x04\x04\x02\x18\x08\x00\xff\x59\x02\xff\x01\x00\xff\x2f\x00']
    for i, t in enumerate(dict.fromkeys(x[0] for x in b.midi)):
        ev = []; k = i % 15; k += k >= 9
        for _, ph, m, dai, v in (x for x in b.midi if x[0] == t): a = round(ph * 480); ev += [(a, 1, m, min(127, int(v * 110))), (a + max(1, round(dai * 480)), 0, m, 0)]
        o = b'\x00\xff\x03' + bytes([len(t)]) + t.encode(); tr = 0
        for a, bat, m, v in sorted(ev): o += vl_(a - tr) + bytes([(0x90 if bat else 0x80) | k, int(m), v]); tr = a
        T.append(o + b'\x00\xff\x2f\x00')
    open(p, 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 1, len(T), 480) + b''.join(b'MTrk' + struct.pack('>I', len(t)) + t for t in T))
if __name__ == '__main__':
    os.makedirs(RA + '/midi', exist_ok=True)
    for k in sys.argv[1:] or BAI:
        t = time.time(); b = BAI[k](); x = b.tron(-17, SANG[k]); sf.write(f'{RA}/{k}.wav', x, SR, subtype='PCM_16'); midi(b, f'{RA}/midi/{k}.mid')
        print(f'{k:28s}{len(x)} mẫu {len(x) / SR:.3f}s  {lufs(x):.1f} LUFS  đỉnh {dinh(x):.1f}  nối {np.abs(x[0] - x[-1]).max():.4f}  ({time.time() - t:.0f}s)', flush=True)
