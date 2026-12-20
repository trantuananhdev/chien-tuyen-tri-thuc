# Phase 4: đo từng file, tính volume để mỗi âm nghe ra ĐÚNG TẦNG, ghi audio_manifest.json và bản .ogg cho web (public/audio).
# python -X utf8 tao-nhac/xuat.py
import json, os, sys
import numpy as np, soundfile as sf
from do_to import SR, dinh, lufs, tuc_thoi
G0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = G0 + '/assets/audio'; W = G0 + '/public/audio'; DEM = 4800   # 0,1 giây đệm hai đầu bản .ogg để nén không làm hở chỗ nối
# BẢNG TO NHỎ. tên: (tầng, độ to nghe ra [LUFS], lệch cao độ, cách nhau tối thiểu ms, số tiếng cùng lúc, mô tả)
SFX = {
 'ui_hover': (0, -36, .04, 60, 2, 'Rê chuột lên thẻ tướng, kỹ năng'), 'ui_click': (1, -30, .03, 50, 2, 'Bấm nút'), 'ui_buy_unit': (2, -25, .0, 60, 3, 'Mua quân'), 'ui_sell_unit': (2, -25, .03, 80, 2, 'Bán quân'), 'ui_reroll': (2, -26, .04, 80, 2, 'Làm mới cửa hàng'), 'ui_level_up_xp': (3, -21, 0, 500, 1, 'Lên hạng, sang thế kỷ mới'),
 'gp_unit_pickup': (1, -29, .05, 40, 2, 'Chọn quân'), 'gp_unit_drop': (1, -28, .05, 40, 2, 'Đặt quân vào ô'), 'gp_merge_charge': (2, -25, 0, 100, 2, 'Hai quân bay vào quân thứ ba'), 'gp_merge_2star': (3, -20.5, 0, 200, 2, 'Ghép lên 2 sao'), 'gp_merge_3star': (4, -17, 0, 400, 1, 'Ghép lên 3 sao'), 'gp_item_combine': (3, -23, .02, 120, 2, 'Gắn phép, ghép phép'), 'gp_countdown_tick': (1, -28, 0, 300, 1, '10 giây cuối'), 'gp_round_start': (3, -21, 0, 500, 1, 'Vào trận'), 'gp_answer_correct': (2, -24, 0, 100, 2, 'Đáp đúng'), 'gp_answer_wrong': (2, -26, 0, 100, 2, 'Đáp sai'),
 'cbt_hit_melee': (1, -27, .12, 90, 4, 'Đòn cận chiến, quân rơi xuống đất'), 'cbt_hit_magic': (1, -28, .08, 110, 3, 'Đòn đánh xa'), 'cbt_unit_death': (1, -27, .08, 120, 3, 'Quân ngã'), 'cbt_skill_ready': (2, -25, 0, 150, 2, 'Kỹ năng đủ Nộ'), 'cbt_skill_whirlwind': (3, -21, 0, 300, 1, 'Cuồng Phong'), 'cbt_skill_cannon_charge': (3, -23, 0, 300, 1, 'Pháo Chấn Khí dồn sức'), 'cbt_skill_cannon': (3, -19.5, 0, 300, 1, 'Pháo Chấn Khí bắn'), 'cbt_skill_execute': (3, -20, 0, 300, 1, 'Tất sát, Trùm gục'),
 'cbt_boss_roar': (3, -21, .04, 900, 1, 'Trùm đấm, gầm'), 'cbt_boss_phase': (4, -18, 0, 900, 1, 'Trùm đổi thế'), 'cbt_ultimate_film': (4, -16, 0, 0, 1, 'Phim Hóa thân'), 'cbt_ultimate_drain': (4, -16, 0, 0, 1, 'Hóa thân rút máu'), 'cbt_round_win': (3, -20, 0, 0, 1, 'Thắng một vòng'), 'cbt_round_lose': (3, -22, 0, 0, 1, 'Thua một vòng'), 'cbt_victory': (4, -17, 0, 0, 1, 'Hạ Trùm'), 'cbt_defeat': (3, -21, 0, 0, 1, 'Thua trận Trùm'),
}
BGM = {'bgm_lobby_main': (-26, 'Đăng nhập, Trang chính, Hồ sơ'), 'bgm_carousel_loop': (-27, 'Kết quả thắng, Bảng xếp hạng'), 'bgm_study_loop': (-30, 'Cày đề, Thi thử'), 'bgm_battle_stem_planning': (-27, 'Lớp nền: Chuẩn bị và cả trận'), 'bgm_battle_stem_combat': (-25.5, 'Lớp giao tranh'), 'bgm_battle_stem_boss': (-26, 'Lớp Trùm'), 'bgm_battle_stem_overtime': (-29, 'Lớp 10 giây cuối')}
CANH = {'menu': {'bgm_lobby_main': 1}, 'ket-thang': {'bgm_carousel_loop': 1}, 'xep-hang': {'bgm_carousel_loop': 1}, 'giai-de': {'bgm_study_loop': 1},   # cảnh -> mức từng lớp
 'chuan-bi': {'bgm_battle_stem_planning': 1}, 'tran': {'bgm_battle_stem_planning': .8, 'bgm_battle_stem_combat': 1}, 'tran-gap': {'bgm_battle_stem_planning': .7, 'bgm_battle_stem_combat': 1, 'bgm_battle_stem_overtime': 1},
 'trum-1': {'bgm_battle_stem_planning': .7, 'bgm_battle_stem_combat': .6, 'bgm_battle_stem_boss': .75}, 'trum-2': {'bgm_battle_stem_planning': .6, 'bgm_battle_stem_combat': .8, 'bgm_battle_stem_boss': .95}, 'trum-3': {'bgm_battle_stem_planning': .5, 'bgm_battle_stem_combat': .9, 'bgm_battle_stem_boss': 1.1, 'bgm_battle_stem_overtime': .8}}
HA = {3: [-3, .9], 4: [-8, 1.8]}                           # tầng -> [hạ nhạc bao nhiêu dB, trong mấy giây]
def ogg(p, x):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with sf.SoundFile(p, 'w', SR, 2, format='OGG', subtype='VORBIS', compression_level=.55) as f:
        for i in range(0, len(x), 16384): f.write(x[i:i + 16384])
def vol(muc, do): return round(float(min(1, 10 ** ((muc - do) / 20))), 4)
if __name__ == '__main__':
    M = {'version': 2, 'key': 'D minor', 'bpm': 118, 'time_signature': '4/4', 'sample_rate': SR, 'web_dir': 'audio/', 'ogg_loop_pad_s': DEM / SR, 'duck_by_tier': HA, 'max_sfx_voices': 12, 'assets': {}, 'music_scenes': CANH}; loi = []
    for k, (muc, mt) in BGM.items():
        x, r = sf.read(f'{A}/bgm/{k}.wav', always_2d=True); l = lufs(x); d = dinh(x); o = 16 if 'carousel' in k else 32
        if r != SR or len(x) != round(o * 4 * 60 / 118 * SR): loi.append(k + ': sai độ dài')
        if not -18 <= l <= -16 or d > -1: loi.append(f'{k}: {l:.1f} LUFS, đỉnh {d:.1f}')
        ogg(f'{W}/bgm/{k}.ogg', np.concatenate([x[-DEM:], x, x[:DEM]])); M['assets'][k] = dict(event=k, files=[f'bgm/{k}'], loop=True, bars=o, duration_s=round(len(x) / SR, 3), volume=vol(muc, l), pitch_variation=0, bus='music', lufs=round(l, 1), true_peak=round(d, 1), use=mt)
    phep = sorted(f[4:-4] for f in os.listdir(A + '/sfx/combat') if f.startswith('sfx_cbt_spell_')); S = {**SFX, **{k: (3, -22, 0, 300, 2, 'Phép bổ trợ') for k in phep}}
    for k, (tang, muc, pv, cd, so, mt) in S.items():
        nh = {'ui': 'ui', 'gp': 'gameplay', 'cbt': 'combat'}[k.split('_')[0]]; F = [f'sfx/{nh}/sfx_{k}'] + [f'sfx/{nh}/sfx_{k}_{i}' for i in (2, 3) if os.path.exists(f'{A}/sfx/{nh}/sfx_{k}_{i}.wav')]; L = []
        for f in F:
            x, r = sf.read(f'{A}/{f}.wav', always_2d=True); l, d = tuc_thoi(x), dinh(x); dau = int(np.nonzero(np.abs(x).max(1) > np.abs(x).max() * .02)[0][0]) / SR * 1000; L.append((l, d, len(x) / SR))
            if r != SR or d > -1 or dau > 5: loi.append(f'{f}: đỉnh {d:.1f}, lặng đầu {dau:.1f} ms')
            if not -12.3 <= l <= -8.8 and d < -1.6: loi.append(f'{f}: {l:.1f} LUFS')
            ogg(f'{W}/{f}.ogg', x)
        e = dict(event=k, files=F, loop=False, duration_s=round(max(q[2] for q in L), 3), volume=vol(muc, np.mean([q[0] for q in L])), pitch_variation=pv, bus='ui' if nh == 'ui' else 'sfx', tier=tang, cooldown_ms=cd, max_voices=so, lufs=round(float(np.mean([q[0] for q in L])), 1), true_peak=round(max(q[1] for q in L), 1), target_lufs=muc, use=mt); M['assets'][k] = e
        print(f'tầng {tang}  {k:26s} file {e["lufs"]:6.1f}  đỉnh {e["true_peak"]:5.1f}  volume {e["volume"]:.3f}  nghe ra {20 * np.log10(e["volume"]) + e["lufs"]:6.1f}')
    json.dump(M, open(A + '/audio_manifest.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(len(M['assets']), 'asset;', 'KHÔNG ĐẠT:\n  ' + '\n  '.join(loi) if loi else 'tất cả đạt chuẩn')
