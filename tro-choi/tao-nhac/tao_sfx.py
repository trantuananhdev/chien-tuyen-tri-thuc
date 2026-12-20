# Nhờ Mirli (mô hình Stable Audio 3 SFX, chạy trên máy) tạo bản thô cho từng âm: nhac-goc/sfx/<tên>_<n>.wav
# Cần mở ứng dụng Soundbox trước. python -X utf8 tao-nhac/tao_sfx.py [số bản] [tên ...]
import json, os, sys, time, urllib.request
RA = os.path.join(os.path.dirname(__file__), '..', 'nhac-goc', 'sfx'); os.makedirs(RA, exist_ok=True)
D = ', clean isolated game sound effect, close, dry, high quality, no music, no voice'
CAU = {   # tên: (giây, mô tả)
 'ui_click': (2, 'single short crisp wooden button click'), 'ui_hover': (2, 'single very soft short airy tick, gentle UI hover'),
 'ui_buy_unit': (3, 'handful of gold coins jingling into a pouch, bright cheerful purchase'), 'ui_sell_unit': (3, 'gold coins dropping and spilling onto a wooden table'),
 'ui_reroll': (2, 'fast card shuffle flick with a small magical whoosh, snappy mechanical'), 'ui_level_up_xp': (4, 'magical level up, rising sparkling chimes with warm glow'),
 'gp_unit_pickup': (2, 'small wooden chess piece lifted quickly, soft light pop'), 'gp_unit_drop': (2, 'wooden chess piece placed firmly on a wooden board, soft solid thump'),
 'gp_merge_2star': (4, 'magical power up, energy gathers then bright shimmering chime burst'), 'gp_merge_3star': (6, 'epic magical explosion of golden light, deep impact boom then long glittering shimmer'),
 'gp_item_combine': (3, 'two pieces of metal clang together then magical shimmer, forging an item'), 'gp_countdown_tick': (2, 'single dry mechanical clock tick'),
 'gp_round_start': (4, 'deep war drum hit followed by a short battle horn call'),
 'cbt_hit_melee': (2, 'single quick sword hit on a shield, short punchy impact'), 'cbt_hit_magic': (2, 'single small magic energy bolt impact, short zap with sparkle'),
 'cbt_unit_death': (2, 'small creature dissolving into dust, soft puff and falling tone'), 'cbt_skill_ready': (2, 'short bright magical charge ready ping'),
 'cbt_skill_whirlwind': (4, 'powerful magical whirlwind gust, swirling wind rising then blasting'), 'cbt_skill_cannon': (4, 'huge energy cannon blast, powerful laser beam with deep boom'),
 'cbt_skill_execute': (4, 'massive magical slam finishing strike, deep impact with crackling energy'),
 'cbt_magic_swell': (4, 'soft airy magical shimmer swell, sparkling dust'), 'gp_answer_correct': (2, 'bright happy short bell ding, positive confirmation'), 'gp_answer_wrong': (2, 'soft low muted wooden double knock, gentle negative'),
}
if __name__ == '__main__':
    so = int(sys.argv[1]) if len(sys.argv) > 1 else 3; loc = sys.argv[2:]
    for lan in range(so):                       # chạy hết một lượt rồi mới làm bản thứ hai
        for t, (giay, c) in CAU.items():
            p = os.path.join(RA, f'{t}_{lan + 1}.wav')
            if (loc and t not in loc) or os.path.exists(p): continue
            bat = time.time(); tin = {'model': 'audiocpp-stable-audio-3-sfx', 'prompt': c + D, 'duration_s': giay, 'seed': 1000 + 77 * lan + len(t)}
            try:
                y = urllib.request.Request('http://127.0.0.1:17494/api/render', json.dumps(tin).encode(), {'content-type': 'application/json'})
                with urllib.request.urlopen(y, timeout=600) as r: b = r.read()
                if b[:4] != b'RIFF': raise ValueError(b[:200])
                open(p, 'wb').write(b); print(os.path.basename(p), len(b), f'{time.time() - bat:.0f}s', flush=True)
            except Exception as e: print('LỖI', t, e, getattr(e, 'read', lambda: b'')()[:300], flush=True)
    print('xong', flush=True)
