# Tải mẫu nhạc cụ VSCO 2 Community Edition (CC0) vào nhac-goc/vsco/ (ngoài git).
# python -X utf8 tao-nhac/tai_mau.py [--xem]   (--xem: chỉ in dung lượng)
import json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
GOC = os.path.join(os.path.dirname(__file__), '..', 'nhac-goc', 'vsco')
KHO = 'sgossner/VSCO-2-CE'
# thư mục -> mẫu tên tệp được lấy (chỉ các lớp lực cần dùng, để nhẹ)
LAY = [
  ('Strings/Violin Section/susVib/', r'_v1_|_v1\.'), ('Strings/Violin Section/Spic/', r'_v2_'), ('Strings/Violin Section/Pizz/', r'_v2_'),
  ('Strings/Viola Section/susvib/', r'_v1_'), ('Strings/Viola Section/spic/', r'.'), ('Strings/Viola Section/pizz/', r'.'),
  ('Strings/Cello Section/susvib/', r'_v1_'), ('Strings/Cello Section/spic/', r'_v2_'), ('Strings/Cello Section/pizzT/', r'_v2_'),
  ('Strings/Solo Contrabass/SusVib/', r'_v1_'), ('Strings/Solo Contrabass/Pizz/', r'.'), ('Strings/Solo Contrabass/Spic/', r'.'),
  ('Strings/Harp/', r'\.wav$'), ('Brass/F Horn/sus/', r'_v[23]_'), ('Brass/F Horn/stac/', r'_v[23]_'),
  ('Brass/Tenor Trombone/sus/', r'_v[23]_'), ('Brass/Tenor Trombone/stac/', r'_v[34]_'), ('Brass/Tuba/sus/', r'_v[23]_'), ('Brass/Tuba/stac/', r'_rr[12]_'),
  ('Brass/Trumpet/sus/', r'_v3_'), ('Brass/Trumpet/stac/', r'_v[23]_'), ('Woodwinds/Flute/susvib/', r'.'), ('Woodwinds/Flute/stac/', r'_v[23]_'),
  ('Woodwinds/Clarinet/susLong/', r'_v2_'), ('Percussion/Marimba/', r'.'), ('Percussion/Glock/', r'.'), ('Percussion/Timpani/', r'^(?!Rolls)'), ('Percussion/Timpani/Rolls/', r'_v5_'),
  ('Percussion/', r'^(BDrumNewhit_v[3567]|Claves1|Snare2-HitSN|Snare2-rollSN_v5|Tamb1-(Hit|Shake)|cymbal-crash|gongHit_(f|mf|p)\.|susCymb1-(cresc|hit)|TB_hit|Triangle)'),
  ('VSCO 1 Percussion/drums/bass/', r'.'), ('VSCO 1 Percussion/drums/tenor/tenor_lower/', r'_(mf|f|ff)_'), ('VSCO 1 Percussion/varWood/log_drum/', r'.'), ("VSCO 1 Percussion/varWood/Camo's Shaker/", r'\.wav$'),
]
def ds():
    with urllib.request.urlopen(f'https://api.github.com/repos/{KHO}/git/trees/HEAD?recursive=1', timeout=60) as r: cay = json.load(r)['tree']
    o = []
    for f in cay:
        if f['type'] != 'blob' or not f['path'].lower().endswith('.wav'): continue
        for t, m in LAY:
            con = f['path'][len(t):]
            if f['path'].startswith(t) and '/' not in con and re.search(m, con): o.append((f['path'], f['size'])); break
    return o
def tai(f):
    p, n = f; d = os.path.join(GOC, *p.split('/'))
    if os.path.exists(d) and os.path.getsize(d) == n: return 0
    os.makedirs(os.path.dirname(d), exist_ok=True)
    for lan in range(4):
        try:
            with urllib.request.urlopen(f'https://raw.githubusercontent.com/{KHO}/HEAD/' + urllib.parse.quote(p), timeout=90) as r: b = r.read()
            if len(b) == n: open(d, 'wb').write(b); return n
        except Exception as e: loi = e
    print('LỖI', p, flush=True); return 0
if __name__ == '__main__':
    L = ds(); print(len(L), 'tệp', round(sum(n for _, n in L) / 1e6), 'MB', flush=True)
    if '--xem' not in sys.argv:
        x = 0
        with ThreadPoolExecutor(8) as ex:
            for i, n in enumerate(ex.map(tai, L), 1):
                x += n
                if i % 100 == 0: print(i, round(x / 1e6), 'MB', flush=True)
        print('xong', round(x / 1e6), 'MB', flush=True)
