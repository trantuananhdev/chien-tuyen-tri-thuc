"""blender --background --factory-startup --python hoa-than/nguon/dung.py -- [thay] [giap] [rong] [quai]"""
import sys, os, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H]; sys.dont_write_bytecode = True
from khoi import *
OUT = os.path.join(os.path.dirname(H), 'model'); os.makedirs(OUT, exist_ok=True)
chon = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['thay', 'giap', 'rong', 'quai']
bpy.ops.wm.read_factory_settings(use_empty=True); t0 = time.time()
def ra(ds, ten):
    xuat(ds, os.path.join(OUT, ten+'.glb')); so = {o.name: tg(o) for o in ds if o.type == 'MESH'}; print('TAM-GIAC', ten, sum(so.values()), so)
    for o in ds: bpy.data.objects.remove(o)
if 'thay' in chon or 'giap' in chon:
    import thay; arm, R = thay.dung(); ds = [arm]+list(R.values())
    if os.path.exists(os.path.join(H, 'giap.py')): import giap; ds += giap.dung(arm)
    ra(ds, 'nhan-vat')
if 'quan' in chon:
    import quan
    for ten, f in quan.DS.items(): ra(f(), ten)
if 'trum' in chon:
    import trum; ra(trum.dung_trum(), 'trum_binh_ap')
for ten in ('rong', 'quai'):
    if ten in chon: ra(__import__(ten).dung(), ten)
print('XONG', round(time.time()-t0, 1), 's')
