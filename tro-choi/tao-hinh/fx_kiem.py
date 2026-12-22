"""Kiểm tra các fx_*.glb bằng Python thường: python -I fx_kiem.py   (đọc JSON/BIN của GLB, không cần Blender)"""
import json, struct, os, math, sys
MD = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'model'))
TEN = ['nen', 'hat', 'nhiet', 'trangthai', 'mol', 'tocdo', 'cotap', 'noinang', 'rong']
CO_HUONG = ('tocdo', 'rong')
def doc(p):
    b = open(p, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20+n]); o = 20+n
    bl = struct.unpack_from('<I', b, o)[0]; return j, b[o+8:o+8+bl]
def acc(j, bin_, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    ct = {5126: ('f', 4), 5123: ('H', 2), 5125: ('I', 4), 5121: ('B', 1)}[a['componentType']]; st = bv.get('byteStride') or nc*ct[1]; off = bv.get('byteOffset', 0)+a.get('byteOffset', 0)
    r = [struct.unpack_from('<'+ct[0]*nc, bin_, off+k*st) for k in range(a['count'])]
    if a.get('normalized'): r = [tuple(x/{5123: 65535, 5121: 255}[a['componentType']] for x in v) for v in r]
    return r, a
ok = True
for t in sys.argv[1:] or TEN:
    j, bin_ = doc(os.path.join(MD, 'fx_%s.glb' % t)); sc = j['scenes'][j.get('scene', 0)]; N = j['nodes']; tops = [N[i]['name'] for i in sc['nodes']]
    rmax = 0; tri = 0; lo = [1e9]*3; hi = [-1e9]*3; col = True; mats = set(); cmin = 9; cmax = -9; bad = []; per = {}
    for i in sc['nodes']:
        nd = N[i]; tm = 0
        if any(k in nd for k in ('matrix', 'rotation', 'translation', 'scale')): bad.append('node %s co transform %s' % (nd['name'], {k: nd[k] for k in ('matrix', 'rotation', 'translation', 'scale') if k in nd}))
        for c in nd.get('children', []):
            m = j['meshes'][N[c]['mesh']]
            if 'mesh' not in N[c]: bad.append('con khong phai mesh'); continue
            for p in m['primitives']:
                at = p['attributes']; col &= 'COLOR_0' in at and 'POSITION' in at; mats.add(p.get('material'))
                P, _ = acc(j, bin_, at['POSITION'])
                for v in P:
                    rmax = max(rmax, math.hypot(v[0], v[2]) if t not in CO_HUONG else abs(v[2]))
                    for k in range(3): lo[k] = min(lo[k], v[k]); hi[k] = max(hi[k], v[k])
                if 'COLOR_0' in at:
                    C, a = acc(j, bin_, at['COLOR_0'])
                    for v in C: cmin = min(cmin, v[0]); cmax = max(cmax, v[0])
                tm += j['accessors'][p['indices']]['count']//3
        per[nd['name']] = tm; tri += tm
    # glTF Y-up: ground = XZ ; chiều cao = Y
    mat = j['materials'][0]; em = mat.get('emissiveFactor'); ex = mat.get('extensions', {}).get('KHR_materials_emissive_strength')
    good = tops == ['co', 'pro', 'toi'] and col and len(mats) == 1 and tri < 6000 and not bad and hi[1] <= 2.25 and rmax <= (1.0 if t not in CO_HUONG else .65) and lo[1] >= -.02 and 'animations' not in j
    ok &= good
    print(('OK ' if good else 'LOI'), t, 'nut', tops, 'tam-giac', per, tri, '| x[%.2f,%.2f] y[%.2f,%.2f] z[%.2f,%.2f]' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]), '| ban-kinh-max %.2f' % rmax,
          '| COLOR_0 %.2f..%.2f' % (cmin, cmax), '| vat-lieu', len(j['materials']), 'emi', em, ex, bad or '')
print('TAT CA OK' if ok else 'CO LOI')
