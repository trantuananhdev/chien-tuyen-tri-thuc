# Dựng toàn bộ âm thanh: python tao-nhac/ra.py [tên bài ...]   (trống = tất cả)
import os, sys, time, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hieu_ung, hoa_than, soan, giao_dien
from am import SR
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'am-thanh'); os.makedirs(RA, exist_ok=True)
loc = set(sys.argv[1:])
def luu(ten, x):
    with sf.SoundFile(os.path.join(RA, ten + '.ogg'), 'w', SR, 2, format='OGG', subtype='VORBIS') as f:   # ghi từng khúc, tránh tràn ngăn xếp của libsndfile
        for i in range(0, len(x), 16384): f.write(x[i:i + 16384])
    pk = float(np.abs(x).max()); rms = float(np.sqrt((x ** 2).mean())); seam = float(np.abs(x[0] - x[-1]).max())
    print(ten.ljust(13), f'{len(x) / SR:6.1f}s  đỉnh {pk:.2f}  rms {20 * np.log10(rms):6.1f} dB  nối {seam:.3f}', 'NAN!' if np.isnan(x).any() else '', flush=True)
if not loc or 'hieu-ung' in loc:
    for k, x in hieu_ung.tao().items(): luu(k, x)
if not loc or 'giao-dien' in loc:
    for k, x in giao_dien.tao().items(): luu(k, x)
if not loc or 'hoa-than' in loc:
    for k, x in hoa_than.tao().items(): luu(k, x)
for k, spec in soan.BAI.items():
    if loc and k not in loc: continue
    t = time.time(); luu(k, soan.render(spec)); print('   mất', round(time.time() - t), 's', flush=True)
for k, f in (('thang', soan.thang), ('thua', soan.thua)):
    if not loc or k in loc: luu(k, f())
