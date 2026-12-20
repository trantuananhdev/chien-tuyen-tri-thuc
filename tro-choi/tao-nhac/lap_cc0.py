# Cắt, nối vòng lặp và cân tiếng cho nhạc + hiệu ứng CC0 đã tải (tai_cc0.py) -> assets/audio/**.wav + vong_lap.json
# python -X utf8 tao-nhac/lap_cc0.py [nhac|sfx]
import glob, io, json, os, sys, zipfile
from math import gcd
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, resample_poly, sosfilt
from do_to import SR, chan, dat_lufs, dinh, lufs, tuc_thoi
G0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); C0 = G0 + '/nhac-goc/cc0/'; A = G0 + '/assets/audio'
def doc(p, r=None):
    x, r = sf.read(p if not isinstance(p, str) else C0 + p, always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    if r != SR: g = gcd(SR, r); x = resample_poly(x, SR // g, r // g, axis=0)
    return x.astype(float)
def chuong(x, f, dB, Q=.8):                                 # bớt/thêm một dải quanh f
    a = 10 ** (dB / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / 2 / Q; c = np.cos(w); return lfilter([1 + al * a, -2 * c, 1 - al * a], [1 + al / a, -2 * c, 1 - al / a], x, axis=0)
# ---------------- nhạc: tên: (tệp, bắt đầu, điểm a, điểm b, độ dài vòng, chỉnh dải) ; a None = bài đã lặp sẵn
NHAC = {
 'bgm_menu': ('medieval-the-old-tower-inn/Loop_The_Old_Tower_Inn.wav', 0, None, None, None, None),
 'bgm_study': ('medieval-exploration/Exploration_0.mp3', 1.1, 45.7, 124.2, 78.530, (4500, -3)),
 'bgm_prepare': ('medieval-market-day/Loop_Market_Day.wav', 0, None, None, None, (3000, -2)),
 'bgm_battle': ('medieval-battle/battle_1.wav', .03, 15.7, 66.0, 50.286, (3000, -2)),
 'bgm_boss': ('battle-theme-a/battleThemeA.mp3', .16, 28.0, 80.6, 52.603, (3000, -2)),
 'bgm_boss_final': ('boss-battle-music/Juhani Junkala - Epic Boss Battle _Seamlessly Looping_.wav', 0, None, None, None, (3000, -2)),
 'bgm_result': ('medieval-rejoicing/Loop_Rejoicing.wav', 0, None, None, None, None),
}
def no(m):                                                  # độ "bật" của từng khung 256 mẫu
    e = np.sqrt(np.convolve(np.diff(m, prepend=m[0]) ** 2, np.ones(512) / 512, 'same'))[::256]; return np.maximum(0, np.diff(np.log(e + 1e-5), prepend=np.log(e[0] + 1e-5)))
def nhac():
    V = {}
    for k, (p, dau, a, b, d, eq) in NHAC.items():
        x = doc(p); lech = 0.
        if a is None: i0, n = 0, len(x); r = 288; x[:r] += (x[-1] + (x[-1] - x[-2]) - x[0]) * (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None]     # vuốt 6 ms đầu cho liền với mẫu cuối, khỏi nghe tiếng tách
        else:
            m = x.mean(1); n = round(d * SR); q = no(m[int((a + 1) * SR):int((a + 3) * SR)]); i0 = int((a + 1) * SR) + int(np.argmax(q)) * 256 - 480     # nối ngay trước một phách mạnh
            s0 = round(dau * SR); w = 2400; t = np.linspace(0, np.pi / 2, w)[:, None]; kt = x[i0 + n - w:i0 + n] * np.cos(t) + x[i0 - w:i0] * np.sin(t); x = np.concatenate([x[s0:i0 + n - w], kt]); i0 -= s0; x[:480] *= np.linspace(0, 1, 480)[:, None]
        if eq: x = chuong(x, *eq)
        x = dat_lufs(x, -17, -1.2); l = x[i0:]; noi = np.concatenate([l[-SR:], x[i0:i0 + SR]]); bat = no(noi.mean(1)); gi = bat[SR // 256 - 3:SR // 256 + 4].max(); th = np.percentile(np.concatenate([no(l.mean(1)[j:j + 4 * SR]) for j in range(0, len(l) - 4 * SR, 8 * SR)]), 99.5)
        sf.write(f'{A}/bgm/{k}.wav', x, SR, subtype='PCM_16'); V[k] = dict(loop_start_s=i0 / SR, duration_s=len(x) / SR); print(f'{k:16s} {len(x) / SR:6.1f}s  lặp từ {i0 / SR:5.1f}s ({n / SR:.1f}s)  {lufs(x):.1f} LUFS  đỉnh {dinh(x):.1f}  chỗ nối bật {gi:.2f} / ngưỡng bài {th:.2f}', flush=True)
    json.dump(V, open(A + '/vong_lap.json', 'w'), indent=1)
# ---------------- hiệu ứng ----------------
K, R, M_, S8, T, W, C, F, J = 'interface-sounds/', '50-rpg-sound-effects/', '100-cc0-metal-and-wood-sfx/', '80-cc0-rpg-sfx/', 'fantasy-sound-effects-tinysized-sfx/', '20-sword-sound-effects-attacks-and-clashes/', '54-casino-sound-effects-cards-dice-chips/', '50-cc0-sci-fi-sfx/', 'magic-spell-sfx/'
H, V7, AO = '75-cc0-breaking-falling-hit-sfx/bfh1_', '7-assorted-sound-effects-menu-level-up/', 'fantasy-weapons-and-apparel-sfx-library/'
VIC, DEF = 'medieval-victory-theme/victory.wav', 'medieval-defeat-theme/defeat.wav'
Z = {}
def tho(p):
    if p in Z: return Z[p]
    if p.startswith('LV/'): x = doc(io.BytesIO(zipfile.ZipFile(C0 + 'level-up-power-up-coin-get-13-sounds/SoundPack01.zip').read(p[3:] + '.aif')))
    else: x = doc(p if p.endswith(('.wav', '.ogg', '.mp3')) else p + '.ogg')
    Z[p] = x; return x
def am(p, dai=None, cao=0, tu=None, nguoc=False, vao=0):     # bỏ khoảng lặng đầu (hoặc lấy từ giây `tu`), đổi cao độ, cắt và tắt dần
    x = tho(p); m = np.abs(x).max(1); i = int(tu * SR) if tu is not None else max(0, int(np.nonzero(m > m.max() * .04)[0][0]) - 24); x = x[i:]
    if cao: r = 2 ** (cao / 12); t = np.arange(0, len(x) - 1, r); x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if dai: x = x[:int(dai * SR)]
    x = x.copy(); n = int(len(x) * .35) if dai else min(240, len(x)); x[-n:] *= (np.cos(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]; x = x[::-1].copy() if nguoc else x
    if vao: v = int(vao * SR); x[:v] *= np.linspace(0, 1, v)[:, None]
    return x
def loc(x, f, kieu='low'): return sosfilt(butter(2, f, kieu, fs=SR, output='sos'), x, axis=0)
def tron(*L):                                               # (giây, tiếng, dB): đưa mỗi tiếng về cùng độ to rồi mới cộng dB
    o = np.zeros((max(int(t * SR) + len(x) for t, x, _ in L), 2))
    for t, x, d in L: i = int(t * SR); o[i:i + len(x)] += x * 10 ** ((-20 - tuc_thoi(x) + d) / 20)
    return o
chia = lambda i: [C + 'card-slide-1', C + 'card-slide-2', C + 'card-slide-5'][i % 3]
ui, gp, cbt = 'ui/sfx_ui_', 'gameplay/sfx_gp_', 'combat/sfx_cbt_'
CT = {
 ui + 'hover': lambda: loc(am(K + 'click_002'), 6000), ui + 'click': lambda: tron((0, am(K + 'click_001'), 0), (0, am(K + 'click_005'), -3)),
 ui + 'buy_unit': lambda: tron((0, am(C + 'chips-stack-3', .3), 0), (.05, am(S8 + 'item_coins_01', .4), -2)),
 ui + 'sell_unit': lambda: tron((0, am(R + 'handleCoins2'), 0), (.04, am(S8 + 'item_coins_03', .5), -2)),
 ui + 'reroll': lambda: tron(*[(i * .055, am(chia(i), .14, [0, 1, -1, 2, .5][i]), -i) for i in range(5)]),
 ui + 'level_up_xp': lambda: tron((0, am('LV/Rise07', 2.2), 0)),
 gp + 'unit_pickup': lambda: am(C + 'chip-lay-3', .16), gp + 'unit_drop': lambda: tron((0, am(R + 'bookPlace2', .25), 0), (0, am(M_ + 'wood_hit_08', .2), -3)),
 gp + 'merge_charge': lambda: tron((0, am(J + 'magical_1_0.ogg', .62, vao=.05), 0)),
 gp + 'merge_2star': lambda: tron((0, am('LV/Rise03', 1.5), 0), (0, am(M_ + 'metal_hit_03', .4), -8), (.05, am(J + 'magical_2.ogg', 1.3), -9)),
 gp + 'merge_3star': lambda: tron((0, am('LV/Rise05', 3.2), 0), (0, am(F + 'explosion_01', 1.4), -4), (0, am(T + 'metal-hammer-hit-02.wav', 1.2), -8), (.1, am(J + 'magical_4.ogg', 2.2), -9)),
 gp + 'item_combine': lambda: tron((0, am(R + 'metalLatch'), -2), (.07, am('LV/Rise02', 1.1), 0)),
 gp + 'countdown_tick': lambda: am(M_ + 'wood_hit_05', .12), gp + 'round_start': lambda: tron((0, am(T + 'seax-unsheathe-01.wav', .7), -3), (.28, am(W + 'sword_clash.5', .8), 0), (.28, am(F + 'explosion_02', 1.1), -1), (.28, am(M_ + 'metal_slam_01'), -2)),
 gp + 'answer_correct': lambda: am('pleasing-bell-sound-effect/pleasing-bell.wav'), gp + 'answer_wrong': lambda: loc(tron((0, am(K + 'error_008'), 0), (.13, am(K + 'error_008', None, -3), -1)), 3500),
 cbt + 'hit_melee': lambda: tron((0, am(M_ + 'wood_hit_07', .2), 0), (0, am(W + 'sword_clash.2', .25), -6)), cbt + 'hit_melee_2': lambda: tron((0, am(M_ + 'wood_hit_08', .2), 0), (0, am(W + 'sword_clash.4', .25), -6)), cbt + 'hit_melee_3': lambda: tron((0, am(R + 'chop', .2), 0), (0, am(W + 'sword_clash.8', .25), -7)),
 cbt + 'hit_magic': lambda: am(S8 + 'spell_01', .5), cbt + 'hit_magic_2': lambda: am(S8 + 'spell_02', .45), cbt + 'hit_magic_3': lambda: am(S8 + 'spell_fire_07', .5),
 cbt + 'unit_death': lambda: tron((0, am(M_ + 'wood_slam_04'), 0), (.03, am(S8 + 'stones_04'), -5)), cbt + 'unit_death_2': lambda: tron((0, am(R + 'dropLeather'), 0), (.02, am(S8 + 'item_stone_01', .5), -6)), cbt + 'unit_death_3': lambda: tron((0, am(M_ + 'wood_slam_01'), 0), (.03, am(S8 + 'stones_01', .5), -5)),
 cbt + 'skill_ready': lambda: tron((0, am(K + 'glass_001'), 0), (.07, am(K + 'glass_001', None, 5), -1)),
 cbt + 'skill_whirlwind': lambda: tron(*[(i * .19, am(W + f'sword.{n}', .5), -i * .7) for i, n in enumerate((10, 3, 8, 5, 4, 7))], (0, am(F + 'rocket_01', 1.5), -5)),
 cbt + 'skill_cannon_charge': lambda: am(F + 'misc_03', 1.35), cbt + 'skill_cannon': lambda: tron((0, am(F + 'explosion_01', 1.8), 0), (0, am(F + 'explosion_02', 1.2), -2), (0, am(M_ + 'metal_slam_01'), -5)),
 cbt + 'skill_execute': lambda: tron((0, am(W + 'sword.6', .4), -4), (.1, am(W + 'sword_clash.9', .9), 0), (.1, am(F + 'explosion_02', 1.2, -3), 0), (.12, am(T + 'metal-hammer-hit-01.wav', 1.2), -6)),
 cbt + 'boss_roar': lambda: tron((0, am(S8 + 'creature_roar_03', None, -3), 0), (.02, am(S8 + 'creature_roar_02', None, -5), -3)), cbt + 'boss_phase': lambda: tron((0, am(F + 'explosion_01', 1.8, -4), 0), (.1, am(S8 + 'creature_roar_03', None, -7), 0), (.1, am(S8 + 'creature_roar_02', None, -9), -2), (.5, am(S8 + 'stones_03', 1.1, -3), -8)),
 cbt + 'spell_nhiet': lambda: am(S8 + 'spell_fire_05'), cbt + 'spell_noinang': lambda: tron((0, am(S8 + 'spell_fire_02'), 0), (0, am(F + 'explosion_02', .9), -3)), cbt + 'spell_nen': lambda: tron((0, am(T + 'compressed-air-spray-01.wav', .5), -5), (.22, am(M_ + 'metal_slam_01'), 0)),
 cbt + 'spell_cotap': lambda: tron((0, am(T + 'water-pour-01.wav', .9), -4), (0, am(S8 + 'misc_02'), 0)), cbt + 'spell_hat': lambda: am(J + 'magical_6_0.ogg'), cbt + 'spell_mol': lambda: am(J + 'magical_2.ogg', 1.3), cbt + 'spell_trangthai': lambda: am(J + 'magical_5.ogg'), cbt + 'spell_tocdo': lambda: tron((0, am(F + 'teleport_01'), 0), (.04, am(W + 'sword.7', .5), -4)),
 # các âm bảng danh sách 44 âm yêu cầu mà game còn câm
 ui + 'error': lambda: am(V7 + 'Menu Error.mp3', .6), ui + 'open': lambda: am(K + 'maximize_006'), ui + 'close': lambda: am(K + 'minimize_006'),
 gp + 'trait_on': lambda: am(V7 + 'Ability Learn.mp3', 1.6), gp + 'gold': lambda: tron((0, am(S8 + 'item_coins_04', 1.1), 0), (.1, am(R + 'handleCoins', .7), -3)), gp + 'reward': lambda: am(V7 + 'Item Pickup.mp3', 1.4),
 cbt + 'hit_melee_4': lambda: tron((0, am(H + 'hit_05', .22), 0), (0, am(AO + 'sword-knife-clash-07.wav', .25), -7)),
 cbt + 'crit': lambda: tron((0, am(H + 'rock_hit_01', .4), 0), (0, am(W + 'sword_clash.1', .5), -3), (0, am(M_ + 'metal_slam_01', .4), -3)),
 cbt + 'heal': lambda: am(J + 'magical_7_0.ogg', 1.),
 cbt + 'cast_nhiet': lambda: am(S8 + 'spell_fire_06', .8), cbt + 'cast_trangthai': lambda: am('ice-spells/coldsnap.wav', .9), cbt + 'cast_noinang': lambda: am(T + 'paralyzer-discharge-01.wav', .5), cbt + 'cast_nen': lambda: tron((0, am(T + 'compressed-air-spray-01.wav', .35), -3), (.12, am(H + 'metal_hit_02', .3), 0)),
 cbt + 'cast_cotap': lambda: tron((0, am(T + 'water-drop-02.wav', .4), -2), (.03, am(M_ + 'wood_hit_09', .25, -3), 0)), cbt + 'cast_hat': lambda: tron(*[(i * .07, am(K + 'glass_002', None, [0, 4, 7][i]), -i) for i in range(3)]), cbt + 'cast_mol': lambda: am(F + 'teleport_01'), cbt + 'cast_tocdo': lambda: am(W + 'sword.3', .4, 3),
 cbt + 'victory': lambda: am(VIC, 6.9, tu=0, vao=.002), cbt + 'defeat': lambda: am(DEF, 8.8, vao=.002), cbt + 'round_lose': lambda: am(DEF, 4.2, vao=.002), cbt + 'round_win': None,
}
def ket():                                                  # câu kết của bài Victory: bắt đầu ở phách mạnh cách cuối khoảng 4 giây
    x = tho(VIC); q = no(x.mean(1)[int(24.9 * SR):int(26.2 * SR)]); i = int(24.9 * SR) + int(np.argmax(q)) * 256 - 240; return am(VIC, None, tu=i / SR, vao=.004)
CT[cbt + 'round_win'] = ket
def chuan(x, muc=-10., tran=-1.2, nen=4.):                  # bộ chặn đỉnh chỉ được ép tối đa `nen` dB để không bẹp tiếng
    x = x * 10 ** (min(muc - tuc_thoi(x), tran + nen - dinh(x)) / 20); x = chan(x, tran); m = np.abs(x).max(1); k = np.nonzero(m > m.max() * .01)[0]; i = max(0, np.nonzero(m > m.max() * .025)[0][0] - 48); x = x[i:k[-1] + 1].copy(); x[:24] *= np.linspace(0, 1, 24)[:, None]; n = min(len(x), 240); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x
def sfx():
    for k, f in CT.items():
        x = chuan(f(), -12 if 'ui_click' in k or 'hover' in k else -10); sf.write(f'{A}/sfx/{k}.wav', x, SR, subtype='PCM_16'); print(f'{k.split("/")[1]:32s}{len(x) / SR:5.2f}s {tuc_thoi(x):6.1f} LUFS đỉnh {dinh(x):5.1f}', flush=True)
NEN = {'amb_board': 'forest-ambience/Forest_Ambience.mp3', 'amb_boss': 'loopable-dungeon-ambience/dungeon_ambient_1_0.ogg'}
def nen():                                                  # âm nền bàn cờ: hòa 1 giây cuối vào 1 giây đầu nên lặp không có vết
    for k, p in NEN.items():
        x = doc(p); m = np.abs(x).max(1); i = np.nonzero(m > m.max() * .01)[0]; x = x[i[0]:i[-1]][:62 * SR]; t = np.linspace(0, np.pi / 2, SR)[:, None]; d = x[-SR:] * np.cos(t) + x[:SR] * np.sin(t); x = dat_lufs(np.concatenate([d, x[SR:-SR]]), -20, -1.5); sf.write(f'{A}/bgm/{k}.wav', x, SR, subtype='PCM_16'); print(f'{k:16s}{len(x) / SR:6.1f}s {lufs(x):6.1f} LUFS đỉnh {dinh(x):5.1f}', flush=True)
if __name__ == '__main__':
    for ten in sys.argv[1:] or ['nhac', 'sfx', 'nen']: {'nhac': nhac, 'nen': nen, 'sfx': sfx}[ten]()
