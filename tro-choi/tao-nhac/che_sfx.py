# Phase 3: chế SFX từ bản thô Mirli (nhac-goc/sfx) + nhạc cụ thật VSCO 2, đúng tông Rê của nhạc nền.
# python -X utf8 tao-nhac/che_sfx.py [tên ...]  -> assets/audio/sfx/<nhóm>/sfx_*.wav ; bản thay thế để nghe chọn: nhac-goc/bien-the/
import glob, os, sys
import numpy as np, soundfile as sf
from math import gcd
from scipy.signal import fftconvolve, resample_poly
import dan_nhac as dn, nhac_nen as nn
from dan_nhac import N, SR, doi_cao, loc, mau, pad, _vang
from do_to import chan, db, dinh, tuc_thoi
G0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RA = G0 + '/assets/audio/sfx'; BT = G0 + '/nhac-goc/bien-the'; CU = G0 + '/public/am-thanh'
def doc48(p):
    x, r = sf.read(p, always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if r != SR: g = gcd(SR, r); x = resample_poly(x, SR // g, r // g, axis=0)
    return x
def tho(ten, ban=1, dai=1., tu_dinh=False, duoi=.3, lui=40, bo=0.):       # cắt bản thô: bỏ khoảng lặng đầu, lấy `dai` giây, tắt dần
    p = f'{G0}/nhac-goc/sfx/{ten}_{ban}.wav'; x = doc48(p if os.path.exists(p) else f'{G0}/nhac-goc/sfx/{ten}_1.wav'); m = np.abs(x).max(1)
    e = np.maximum.reduceat(m, np.arange(0, len(m), 48)); dd = e.max()
    i = int(np.argmax(e)) if tu_dinh else 0
    if tu_dinh:
        while i > 0 and e[i - 1] > dd * .04 and int(np.argmax(e)) - i < lui: i -= 1     # lùi về lúc bắt đầu cú gõ mạnh nhất
    else: i = int(np.nonzero(e > dd * .05)[0][0])
    x = x[max(0, i * 48 - 24) + int(bo * SR):][:int(dai * SR)].copy(); r = min(len(x), int(dai * duoi * SR)); x[-r:] *= (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None]; x[:24] *= np.linspace(0, 1, 24)[:, None]; return x
def not_(nc, m, dai=1., nha=.3, ban=0):
    m = N(m) if isinstance(m, str) else m; K = nc()['nc']; g = min(K, key=lambda k: abs(k - m)); x = doi_cao(K[g][ban % len(K[g])], m - g); x = x[:int((dai + nha) * SR)].astype(float).copy(); r = min(len(x), int(nha * SR)); x[-r:] *= (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None]; return x
def go(g, k=0, cao=0, dai=2.): x = doi_cao(mau(g)[k % len(mau(g))], cao)[:int(dai * SR)].astype(float).copy(); r = len(x) // 3; x[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.5; return x
BD, CR, TI = 'Percussion/BDrumNewhit_v7*', 'Percussion/cymbal-crash1_mf*', 'Percussion/Timpani/Timpani2_Hit_v3*'
glo, harp, mar, horn, trp, tbn, horns, trps = nn.glo, nn.harp, nn.mar, nn.horn, nn.trp, nn.tbn, nn.horns, nn.trps
def tron(giay, L, vang=.12):                               # L: (giây, tiếng, dB). Mỗi tiếng đưa về cùng độ to rồi mới cộng dB
    o = np.zeros((int((giay + .02) * SR), 2))
    for t, x, d in L:
        i = int(t * SR); y = x * 10 ** ((-20 - tuc_thoi(x) + d) / 20); k = min(len(y), len(o) - i)
        if k > 0: o[i:i + k] += y[:k]
    if vang: s = loc(o, 250, 'high'); v = _vang(1.3); o += vang * np.stack([fftconvolve(s[:, c], v[:, c])[:len(o)] for c in (0, 1)], 1)
    r = int(min(.35, giay * .3) * SR); o[-r:] *= (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None]; return o
def day(nc, nt, buoc, tu=0., dai=1., d=0., giam=0.): return [(tu + i * buoc, not_(nc, n, dai, .5, i), d - giam * i) for i, n in enumerate(nt.split())]
def khop(nc, nt, t, dai, d): return [(t, not_(nc, n, dai, .25, i), d) for i, n in enumerate(nt.split())]
# mỗi công thức nhận b = số thứ tự bản thô
CT = {
 'ui/sfx_ui_click': lambda b: loc(tron(.10, [(0, tho('ui_click', b, .05, True), 0), (0, not_(mar, 'D6', .04, .05), -7)], 0), 8000),
 'ui/sfx_ui_hover': lambda b: loc(tron(.06, [(0, tho('ui_hover', b, .05, True), 0)], 0), 5000),
 'ui/sfx_ui_buy_unit': lambda b: tron(.6, [(0, loc(tho('ui_buy_unit', b, .5), 9000), -2)] + day(glo, 'A6 D7', .07, .02, .4, -3)),
 'ui/sfx_ui_sell_unit': lambda b: tron(.7, [(0, loc(tho('ui_sell_unit', b, .6), 9000), 0)] + day(glo, 'D7 A6 F6', .075, .02, .4, -5)),
 'ui/sfx_ui_reroll': lambda b: tron(.45, [(0, tho('ui_reroll', b, .34, True, lui=170), 0)] + day(harp, 'D5 F5 G5 A5 C6 D6', .028, 0, .25, -6)),
 'ui/sfx_ui_level_up_xp': lambda b: tron(1.2, [(0, tho('ui_level_up_xp', b, 1.1), -3)] + day(harp, 'F4 A4 C5 F5 A5', .06, 0, .8, 0) + khop(horns, 'F3 C4 F4', .30, .4, -1) + [(.3, not_(glo, 'F6', .6), -5)]),
 'gameplay/sfx_gp_unit_pickup': lambda b: tron(.15, [(0, tho('gp_unit_pickup', b, .1, True), -2), (0, not_(mar, 'A5', .05, .08), 0)], .05),
 'gameplay/sfx_gp_unit_drop': lambda b: tron(.3, [(0, tho('gp_unit_drop', b, .22, True), 0), (0, not_(mar, 'D4', .1, .15), -3), (0, go('Percussion/BDrumNewhit_v3*', 0, 5, .25), -4)], .06),
 'gameplay/sfx_gp_merge_charge': lambda b: tron(.56, [(0, (lambda x: x[::-1] * np.linspace(.15, 1, len(x))[:, None])(tho('cbt_magic_swell', b, .54)), -3)] + day(harp, 'D4 F4 A4 C5 D5 F5 A5', .07, 0, .3, -4, -1), .08),
 'gameplay/sfx_gp_merge_2star': lambda b: tron(1.5, [(0, tho('gp_merge_2star', b, 1.4), -4), (0, go(TI, 0, 0, .9), -5)] + day(glo, 'D6 A6 D7', .075, 0, .9, -2) + khop(harp, 'D4 F4 A4 D5', 0, 1.2, -4) + khop(horns, 'D3 A3', 0, .5, -5), .2),
 'gameplay/sfx_gp_merge_3star': lambda b: tron(3.0, [(0, tho('gp_merge_3star', b, 2.8), 0), (0, go(BD, 0, -2, 1.6), 0), (0, go(TI, 0, 0, 1.6), -1), (.0, go(CR, 0, 0, 2.6), -4), (.35, tho('cbt_magic_swell', b, 1.9), -8)] + khop(tbn, 'D3 A3 D4', 0, 1.5, -1) + khop(trp, 'F#4 A4 D5', .02, 1.6, 0) + khop(horn, 'D3 A3', 0, 1.7, -2) + day(glo, 'D6 F#6 A6 D7 F#7 A7', .085, .25, 1.1, -5) + day(harp, 'D4 F#4 A4 D5 F#5 A5 D6', .05, 0, 1.6, -4), .28),
 'gameplay/sfx_gp_item_combine': lambda b: tron(.9, [(0, tho('gp_item_combine', b, .8), 0)] + day(glo, 'A6 D7', .06, .08, .6, -5) + [(.08, not_(harp, 'D5', .6), -5)]),
 'gameplay/sfx_gp_countdown_tick': lambda b: tron(.1, [(0, tho('gp_countdown_tick', b, .06, True), 0), (0, go('Percussion/Claves1_Hit_v2*', 0, -4, .08), -5)], 0),
 'gameplay/sfx_gp_round_start': lambda b: tron(1.5, [(0, tho('gp_round_start', b, 1.3), -3), (0, go(BD, 0, -2, 1.2), 0), (.255, go(BD, 1, -2, 1.), -3), (.38, go(BD, 0, -2, 1.), 0)] + khop(horn, 'D3 A3', 0, .22, -2) + khop(horn, 'A3 D4', .38, .75, 0) + khop(tbn, 'D3 F3', .38, .75, -4), .22),
 'gameplay/sfx_gp_answer_correct': lambda b: tron(.7, day(glo, 'D6 A6', .07, 0, .5, 0) + day(mar, 'D5 A5', .07, 0, .3, -3) + [(0, tho('gp_answer_correct', b, .5), -12)], .14),
 'gameplay/sfx_gp_answer_wrong': lambda b: loc(tron(.6, day(mar, 'F3 D3', .13, 0, .25, 0) + [(0, tho('gp_answer_wrong', b, .55), -6)], .08), 2600),
 'combat/sfx_cbt_hit_melee': lambda b: tron(.2, [(0, tho('cbt_hit_melee', b, .18, True), 0), (0, go('VSCO 1 Percussion/drums/tenor/tenor_lower/*', b, 2, .16), -5)], .03),
 'combat/sfx_cbt_hit_magic': lambda b: tron(.6, [(0, tho('cbt_hit_magic', b, .5), 0), (0, not_(glo, ['A6', 'D7', 'F6'][(b - 1) % 3], .25), -9)], .1),
 'combat/sfx_cbt_unit_death': lambda b: tron(.8, [(0, tho('cbt_unit_death', b, .7), 0)] + day(mar, 'A3 F3 D3', .08, 0, .2, -5, 1), .12),
 'combat/sfx_cbt_skill_ready': lambda b: tron(.7, [(0, tho('cbt_skill_ready', b, .55), -9)] + day(glo, 'A6 D7', .06, 0, .5, -2), .14),
 'combat/sfx_cbt_skill_whirlwind': lambda b: tron(1.9, [(0, tho('cbt_skill_whirlwind', b, 1.8, duoi=.5, bo=1.), 0), (.0, go(TI, 0, 0, 1.2), -6)] + day(harp, 'D4 F4 G4 A4 C5 D5 F5 G5 A5 C6', .05, .05, .5, -8), .12),
 'combat/sfx_cbt_skill_cannon': lambda b: tron(2.2, [(0, tho('cbt_skill_cannon', b, 2.1), 0), (0, go(BD, 0, -3, 1.6), -2), (0, go(CR, 0, -3, 1.8), -9)], .12),
 'combat/sfx_cbt_skill_execute': lambda b: tron(1.8, [(0, tho('cbt_skill_execute', b, 1.7), 0), (0, go(TI, 0, 0, 1.2), -4), (0, go(CR, 0, 0, 1.5), -8)] + khop(tbn, 'D3 F3 A3', 0, .5, -5), .18),
 'combat/sfx_cbt_round_win': lambda b: tron(2.6, khop(trps, 'D4 F#4 A4', 0, .16, 0) + khop(trps, 'D4 F#4 A4', .17, .12, -2) + khop(trp, 'F#4 A4 D5', .34, 1.5, 0) + khop(horn, 'D3 A3 D4', .34, 1.5, -2) + khop(tbn, 'D3 A3', .34, 1.4, -3) + [(0, go(TI, 0, 0, .4), -3), (.34, go(TI, 0, 0, 1.6), -2), (.34, go(CR, 0, 0, 2.), -7)] + day(glo, 'D6 F#6 A6 D7', .07, .4, .8, -6), .25),
 'combat/sfx_cbt_round_lose': lambda b: tron(2.8, day(nn.cla, 'A4 F4 D4', .34, 0, .5, 0) + day(nn.vcp, 'D3 A2 D2', .34, 0, .5, -2) + khop(nn.vc, 'D3 F3', .68, 1.5, -2) + [(.68, go(TI, 0, 0, 1.4), -8)], .28),
 'combat/sfx_cbt_victory': lambda b: tron(5.0, sum([khop(trps, n, t, .14, -1) for t, n in ((0, 'D4 A4'), (.17, 'D4 A4'), (.34, 'D4 A4'))], []) + khop(trp, 'F4 Bb4 D5', .51, .62, 0) + khop(tbn, 'Bb2 F3', .51, .62, -2) + khop(trp, 'G4 C5 E5', 1.19, .62, 0) + khop(tbn, 'C3 G3', 1.19, .62, -2) + khop(trp, 'A4 D5 F#5', 1.87, 2.4, 1) + khop(horn, 'D3 A3 D4 F#3', 1.87, 2.4, -1) + khop(tbn, 'D3 A3', 1.87, 2.3, -1) + khop(nn.vl, 'A4 D5 F#5', 1.87, 2.3, -3) + [(t, go(TI, 0, c, 1.), -3) for t, c in ((0, 0), (.17, 0), (.34, 0), (.51, -4), (1.19, -2), (1.87, 0))] + [(1.87, go(BD, 0, -2, 1.6), -1), (1.87, go(CR, 0, 0, 2.8), -5)] + day(glo, 'D6 F#6 A6 D7 F#7 A7', .09, 2., 1.2, -7), .3),
 'combat/sfx_cbt_defeat': lambda b: tron(5.0, khop(nn.vc, 'D3 F3 A3', 0, 1.25, 0) + khop(nn.vc, 'Bb2 F3 D3', 1.25, 1.25, 0) + khop(nn.vc, 'A2 E3 C#3', 2.5, 2., 0) + day(nn.cla, 'A4 F4 E4', 1.25, 0, 1.1, -2) + khop(horn, 'D3', 0, 1.2, -6) + [(0, go(TI, 0, 0, 1.6), -5), (2.5, go(TI, 0, -5, 2.), -5)], .32),
}
CHON = {'ui_reroll': 2}                                                 # bản được chọn làm bản chính sau khi nghe thử, vd {'ui_click': 2}
MUC = {'ui_click': -12, 'ui_hover': -12}                    # mặc định -10 LUFS; quá ngắn thì dừng ở trần đỉnh
def chuan(x, muc=-10., tran=-1.2, nen=4.):                  # chỉ cho bộ chặn đỉnh làm việc tối đa `nen` dB để không bẹp tiếng
    x = x - x.mean(0) if len(x) > 9600 else x; g = min(muc - tuc_thoi(x), tran + nen - dinh(x)); x = x * 10 ** (g / 20); x = chan(x, tran)
    m = np.abs(x).max(1); k = np.nonzero(m > m.max() * .01)[0]; x = x[max(0, k[0] - 24):].copy(); x[:24] *= np.linspace(0, 1, 24)[:, None]; n = min(len(x), 240); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x
def giu():                                                 # âm cũ giữ lại: chỉ đưa về đúng chuẩn và độ to
    co = {f[5:-4] for f in os.listdir(CU) if f.startswith('phep-')}; o = {f'combat/sfx_cbt_spell_{k}': f'phep-{k}' for k in sorted(co)}
    o.update({'combat/sfx_cbt_boss_roar': 'trum-gam', 'combat/sfx_cbt_boss_phase': 'trum-doi-the', 'combat/sfx_cbt_ultimate_film': 'hoa-than-phim', 'combat/sfx_cbt_ultimate_drain': 'hoa-than-xa', 'combat/sfx_cbt_skill_cannon_charge': 'phao-nap'}); return o
NHIEU = {'combat/sfx_cbt_hit_melee', 'combat/sfx_cbt_hit_magic', 'combat/sfx_cbt_unit_death'}   # âm lặp dày: làm 3 biến thể phát luân phiên
def luu(p, x): os.makedirs(os.path.dirname(p), exist_ok=True); sf.write(p, x, SR, subtype='PCM_16')
if __name__ == '__main__':
    loc_ = sys.argv[1:]; hop = lambda k: not loc_ or any(a in k for a in loc_)
    for k, f in CT.items():
        if not hop(k): continue
        for b in (1, 2, 3):
            c = CHON.get(k.split('sfx_', 1)[1], 1); x = chuan(f({1: c, c: 1}.get(b, b)), MUC.get(k.split('sfx_', 1)[1], -10)); p = f'{RA}/{k}.wav' if b == 1 else f'{RA}/{k}_{b}.wav' if k in NHIEU else f'{BT}/{k.split("/")[1]}_{b}.wav'; luu(p, x)
            if b == 1 or k in NHIEU: print(f'{os.path.basename(p):34s}{len(x) / SR:5.2f}s  {tuc_thoi(x):6.1f} LUFS  đỉnh {dinh(x):5.1f}', flush=True)
    for k, t in giu().items():
        if not hop(k): continue
        x = doc48(f'{CU}/{t}.ogg'); x = chuan(x, -10, nen=2.) if 'film' not in k else chan(x * 10 ** ((-10 - tuc_thoi(x)) / 20), -1.2); luu(f'{RA}/{k}.wav', x); print(f'{k.split("/")[1]:34s}{len(x) / SR:5.2f}s  {tuc_thoi(x):6.1f} LUFS  đỉnh {dinh(x):5.1f}  (giữ)', flush=True)
