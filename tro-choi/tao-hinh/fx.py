"""Dựng 9 bộ hiệu ứng kỹ năng (VFX) low-poly cho game: mỗi GLB có 3 nút co / pro / toi.
Chạy: fx.sh [nen hat nhiet trangthai mol tocdo cotap noinang rong]
Blender Z-up -> glTF +Y up. Tâm ở gốc, mặt đất là mặt phẳng XY, bán kính chuẩn 1, cao tối đa ~2,2.
Hiệu ứng có hướng (tocdo, rong) chạy dọc +X, gốc ở miệng. Vertex color = độ sáng (1 lõi/gốc -> ~0,15 rìa/ngọn)."""
import sys, os, math
H = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True
sys.path[:0] = [os.path.normpath(os.path.join(H, '..', '..', 'hoa-than', 'nguon'))]
from khoi import *
OUT = os.path.normpath(os.path.join(H, '..', 'public', 'model')); os.makedirs(OUT, exist_ok=True)
cos, sin, rad, deg = math.cos, math.sin, math.radians, math.degrees
MAT = None

# ---------- vật liệu, độ sáng, nút ----------
def vat_lieu():
    m = bpy.data.materials.new('fx'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 1.0
    return m
def sang(o, t=None, lo=.15, hi=1., muot=40):
    """tô độ sáng theo t(điểm) in 0..1 (0 sáng nhất = hi, 1 tối nhất = lo)"""
    me = o.data; me.materials.clear(); me.materials.append(MAT); col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; k = hi+(lo-hi)*min(1, max(0, t(v) if t else 0)); col.data[li].color = (k, k, k, 1)
    me.set_sharp_from_angle(angle=rad(muot)); me.color_attributes.active_color = col; return o
gr = lambda R=1.: (lambda v: math.hypot(v.x, v.y)/R)                       # sáng ở tâm
gz = lambda Z: (lambda v: v.z/Z)                                           # sáng ở gốc thấp
gx = lambda L, x0=0.: (lambda v: (v.x-x0)/L)                               # sáng ở miệng
gc = lambda c, R: (lambda v, c=Vector(c): (v-c).length/R)                  # sáng ở điểm c
class Capa:
    def __init__(s): s.o = []
    def __call__(s, o, t=None, lo=.15, hi=1.): s.o.append(sang(o, t, lo, hi)); return o
def nut(ten, objs):
    e = bpy.data.objects.new(ten, None); e.empty_display_type = 'PLAIN_AXES'; bpy.context.scene.collection.objects.link(e)
    for i, o in enumerate(objs): o.name = '%s_%d' % (ten, i); o.parent = e
    return e
def xuat_fx(ten, nodes):
    objs = []
    for e in nodes: objs += [e]+list(e.children)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'fx_%s.glb' % ten), use_selection=True, export_format='GLB', export_vertex_color='ACTIVE', export_yup=True,
                              export_animations=False, export_skins=False, export_cameras=False, export_lights=False)

# ---------- hình khối ----------
def at(o, r, a, z=0, rot=(0, 0, 0), s=1):
    """đặt khối dựng tại gốc (+X = hướng ra ngoài) lên vòng bán kính r, góc a (rad)"""
    return xf(o, (r*cos(a), r*sin(a), z), (rot[0], rot[1], rot[2]+deg(a)), s)
def bar(p0, p1, w, h): return ong([p0, p1], [(w, h)]*2, 4)
def cham(r, n=12): return cau(r, n=n)
def kim(r, h, n=4): return tien([(0, -h), (r, 0), (0, h)], n)       # kim cương / bát diện
def gai(r, h, n=5): return tien([(r, 0), (0, h)], n)                  # mũi nhọn
def heli(fr, z0, z1, turns, ph=0., n=36):
    return [(fr(k/(n-1))*cos(ph+k/(n-1)*turns*TAU), fr(k/(n-1))*sin(ph+k/(n-1)*turns*TAU), z0+(z1-z0)*k/(n-1)) for k in range(n)]
def vo(prof, t, n=20):
    """vỏ rỗng mỏng quay quanh Z: prof = [(bán kính, z)] đường ngoài; dày t hướng vào trong"""
    loop = list(prof)+[(max(.008, r-t), z) for r, z in prof[::-1]]
    bm = bmesh.new(); rows = [[bm.verts.new((cos(i*TAU/n)*r, sin(i*TAU/n)*r, z)) for i in range(n)] for r, z in loop]; L = len(rows)
    for k in range(L):
        a, c = rows[k], rows[(k+1) % L]
        for i in range(n): j = (i+1) % n; bm.faces.new((a[i], a[j], c[j], c[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); return mk(bm)
def canh_lua(h, w, lean=0., n=8):
    """cánh lửa hình giọt nước, nghiêng ra +X khi lên cao"""
    o = tien([(0, 0), (w*.55, h*.03), (w*.95, h*.18), (w, h*.34), (w*.75, h*.58), (w*.38, h*.8), (0, h)], n)
    for v in o.data.vertices: v.co.x += lean*(v.co.z/h)**2
    return xf(o, s=(1, .62, 1))
def nem(R, r, w, h):
    """lưỡi nêm: đáy chữ nhật (rộng 2w, cao h) ở bán kính R, mũi nhọn thấp ở bán kính r"""
    bm = bmesh.new(); q = [bm.verts.new(p) for p in ((R, -w, 0), (R, w, 0), (R, w, h), (R, -w, h))]; t = bm.verts.new((r, 0, .05)); bm.faces.new(q)
    for i in range(4): bm.faces.new((q[i], q[(i+1) % 4], t))
    return mk(bm)
def sao(n, Ro, Ri, h):
    bm = bmesh.new(); ring = [bm.verts.new((((Ro, Ri)[i % 2])*cos(i*math.pi/n), ((Ro, Ri)[i % 2])*sin(i*math.pi/n), 0)) for i in range(2*n)]
    t, b = bm.verts.new((0, 0, h)), bm.verts.new((0, 0, -h))
    for i in range(2*n): j = (i+1) % (2*n); bm.faces.new((ring[i], ring[j], t)); bm.faces.new((ring[j], ring[i], b))
    return mk(bm)
def bong(c, r, n=12):
    """bong bóng: vỏ cầu rỗng mỏng (hai lớp)"""
    a, b = cau(r, n=n), cau(r*.93, n=n); b.data.flip_normals(); xf(a, c); xf(b, c); return gop([a, b], 'bb')
gbong = lambda c, r: (lambda v: abs(v.z-c[2])/r*.85)                       # sáng ở xích đạo
def chevron(apex, L, ang, w, h, dz=0.):
    """chữ V nằm ngang trên XY, đỉnh hướng +X (tâm quay quanh đỉnh theo ang rad)"""
    return [bar(apex, (apex[0]-L*cos(ang), apex[1]+s*L*sin(ang), apex[2]), w, h) for s in (1, -1)]
def pit(rb, hb, hr, n=16):
    """trụ thủy lực: xi-lanh có mặt bích + cần piston"""
    o = tien([(0, 0), (rb*1.45, 0), (rb*1.45, hb*.06), (rb, hb*.07), (rb, hb), (rb*.7, hb+rb*.15), (rb*.42, hb+rb*.2), (rb*.42, hr), (0, hr+rb*.2)], n)
    return gop([o, xf(vanh(rb*1.02, rb*.09, n, 5), (0, 0, hb*.5))], 'pit')

# ---------- 9 bộ ----------
def nen():
    co, pro, toi = Capa(), Capa(), Capa()
    for R in (.36, .64, .93): co(xf(vanh(R, .024, 64, 5, (1, .7)), (0, 0, .04)), gr(1.2))
    for k in range(6):
        a = k*TAU/6+TAU/12; ap = (.72*cos(a), .72*sin(a), .06)
        for s in (1, -1):
            q = (ap[0]+.27*cos(a+s*rad(40)), ap[1]+.27*sin(a+s*rad(40)), .06); co(bar(ap, q, .03, .024), gr(1.1))
    P = lambda s: .09+.76*s**1.5
    pro(vo([(P(k/9), .06+1.56*k/9) for k in range(10)], .05, 24), gz(1.8))
    for ph in (0, math.pi): pro(ong(heli(lambda s: P(s)+.02, .06, 1.62, 2.5, ph, 48), .03, 6), gz(1.8), hi=1.)
    toi(xf(vanh(.94, .045, 64, 6), (0, 0, .06)), lambda v: .1)
    for k in range(8):
        o = nem(.93, .4, .15, .62)
        toi(xf(o, rot=(0, 0, deg(k*TAU/8))), lambda v: (1-math.hypot(v.x, v.y))/.6)
    return co, pro, toi
def hat():
    co, pro, toi = Capa(), Capa(), Capa()
    for k, z in enumerate((.17, .52, .27, .72, .38)):
        a = k*TAU/5; c = (.6*cos(a), .6*sin(a), z); co(xf(cham(.13), c), lambda v, c=c: (c[2]+.13-v.z)/.26*.7)
    for k in range(9):
        a = k*TAU/9+.2; z = .22+.45*abs(sin(k*1.7)); R = .8; c = (R*cos(a), R*sin(a), z); pro(xf(cham(.1, 10), c), lambda v, c=c: (c[2]+.1-v.z)/.2*.7)
        pts = [((R-.05*s)*cos(a-s*.55), (R-.05*s)*sin(a-s*.55), .05+(z-.05)*(1-s)**.7+.12*sin(s*math.pi)) for s in [i/9 for i in range(10)]]
        pro(ong(pts, noi([.04, .028, .016, .004], 10), 5), lambda v, z=z: 1-(v.z-.04)/max(.2, z+.1)*.9)
    toi(xf(cham(.42, 18), (0, 0, .78)), gc((0, 0, 1.3), .9))
    for ang, ph in ((28, 0), (-28, 90)):
        toi(xf(vanh(.82, .02, 64, 6), (0, 0, .78), (ang, 0, ph)), lambda v: abs(v.z-.78)/.5)
    for k, a in enumerate((0, 2.1, 4.2)): toi(xf(cham(.07, 10), (.82*cos(a), .82*sin(a)*cos(rad(28)), .78+.82*sin(a)*sin(rad(28)))), None)
    return co, pro, toi
def nhiet():
    co, pro, toi = Capa(), Capa(), Capa()
    for k in range(5): co(at(canh_lua(.85, .17, .2), .5, k*TAU/5, 0), gz(1.0))
    for k in range(8): pro(at(canh_lua(1.45, .15, .22), .68, k*TAU/8+TAU/16, 0), gz(1.6))
    for k in range(16):
        a = k*2.399; r = .25+.65*((k*.37) % 1); z = .55+1.2*((k*.61) % 1); pro(xf(kim(.04, .085), (r*cos(a), r*sin(a), z), (0, 0, deg(a))), None, hi=1.)
    for ph in (0, TAU/3, 2*TAU/3):
        toi(ong(heli(lambda s: .34*(1-s)**.8+.03, .17, 2.1, 2.6, ph, 30), noi([.17, .13, .08, .04, .014], 30), 6), gz(2.1), hi=.8)
    toi(canh_lua(1.8, .22, 0.), gz(1.8))
    return co, pro, toi
def trangthai():
    co, pro, toi = Capa(), Capa(), Capa()
    cr = lambda: tien([(0, 0), (.075, .04), (.09, .12), (.09, .52), (0, .74)], 6)
    for k in range(6): co(at(cr(), .62, k*TAU/6, 0, (0, 12, 0)), gz(.8))
    for R, ph in ((.94, 0), (.7, 30)):
        pts = [(R*cos(rad(ph+60*k)), R*sin(rad(ph+60*k)), .06) for k in range(6)]; pro(ong(pts, .028, 4, kin=True), gr(1.0))
    for k in range(8):
        a = k*2.399+.4; r = .15+.65*((k*.43) % 1); z = .8+.7*((k*.57) % 1); pro(xf(kim(.075, .14), (r*cos(a), r*sin(a), z), (0, 0, deg(a))), None)
    toi(xf(kim(.34, .55), (0, 0, 1.0)), gc((0, 0, 1.0), .6))
    for k in range(6):
        a = k*TAU/6+.3; z = .55+.35*(k % 2)*1.4; toi(at(kim(.12, .42), .74, a, z+.1, (0, 25, 0)), gz(1.7))
    return co, pro, toi
def mol():
    co, pro, toi = Capa(), Capa(), Capa()
    for k, (r, z) in enumerate(((.24, .3), (.19, .75), (.26, .45), (.2, 1.0))):
        a = k*TAU/4+.5; c = (.52*cos(a), .52*sin(a), z); co(bong(c, r), gbong(c, r), hi=.6)
    for k in range(8):
        a = k*TAU/8+.2; r = .12+.04*(k % 3); z = .2+.9*((k*.37) % 1); c = (.78*cos(a), .78*sin(a), z); pro(bong(c, r, 10), gbong(c, r), hi=.6)
    pro(xf(vanh(.94, .03, 56, 6), (0, 0, .04)), None, hi=.7)
    c = (0, 0, .95); toi(bong(c, .93, 22), gbong(c, .93), hi=.6)
    return co, pro, toi
def tocdo():
    co, pro, toi = Capa(), Capa(), Capa()
    def vet(y, z, L, x0=0., w=.05, wob=.04, ph=0.):
        n = 14; P = [(x0+L*i/(n-1), y+wob*sin(ph+i*.55)*(i/(n-1)), z+wob*.6*sin(ph*1.7+i*.5)*(i/(n-1))) for i in range(n)]
        return ong(P, noi([.008, w, w*.85, w*.55, w*.25, .004], n), 6)
    g = gx(3.0)
    for k, (y, z, L, x0) in enumerate(((-.4, .2, 2.6, .05), (-.24, .55, 3., 0), (-.08, .3, 2.2, .2), (.08, .65, 2.9, .1), (.24, .25, 2.4, .3), (.4, .5, 2.7, 0))): co(vet(y, z, L, x0, .06, .05, k), g)
    for k, (y, z, L, x0) in enumerate(((-.5, .4, 2., .3), (-.32, .85, 2.6, .1), (-.16, .1, 2.4, .2), (0, .95, 2.2, .3), (.16, .12, 2.7, .1), (.32, .8, 1.9, .4), (.5, .45, 2.5, .2),
                                       (-.02, .5, 3., 0), (-.42, .7, 1.6, .5), (.44, .15, 1.8, .5), (-.28, .35, 2.9, 0), (.28, .55, 2.8, .05))): pro(vet(y, z, L, x0, .045, .06, k+2), g)
    for ax, L in ((2.55, .62), (1.95, .55)):
        for o in chevron((ax, 0, .5), L, rad(36), .07, .06): pro(o, gx(3.0))
    toi(xf(tien([(0, 0), (.13, .2), (.27, .52), (.12, 1.0), (0, 1.6)], 6), (1.4, 0, .5), (0, 90, 0), (.45, 1.45, 1)), gx(3.0, 1.2))
    for k, y in enumerate((-.34, -.17, 0, .17, .34)): toi(vet(y, .5+.06*(k % 2), 1.4, 0, .035, .03, k), gx(3.0))
    for s in (1, -1): toi(bar((1.55, s*.2, .5), (2.0, s*.52, .5), .06, .05), gx(3.0, 1.2))
    return co, pro, toi
def cotap():
    co, pro, toi = Capa(), Capa(), Capa()
    co(xf(vanh(.64, .045, 56, 6), (0, 0, .045)), gr(1.1)); co(pit(.3, .85, 1.6), gz(1.7))
    pro(xf(vanh(.92, .04, 64, 6), (0, 0, .04)), gr(1.1))
    for k in range(3): pro(at(pit(.17, .9, 1.55, 12), .6, k*TAU/3+TAU/4, .03, (0, -6, 0)), gz(1.7))
    for k in range(5): toi(at(pit(.11, 1.2, 2.0, 10), .8, k*TAU/5+TAU/4, .03, (0, -6, 0)), gz(2.1))
    toi(xf(vanh(.6, .035, 48, 6), (0, 0, 1.85)), None)
    for k in range(10): a = k*TAU/10; toi(xf(gai(.045, .22), (.6*cos(a), .6*sin(a), 1.86)), None)
    return co, pro, toi
def noinang():
    co, pro, toi = Capa(), Capa(), Capa()
    co(xf(sao(8, .98, .34, .08), (0, 0, .09)), gr(1.0)); co(xf(cham(.2, 14), (0, 0, .3)), gc((0, 0, .3), .3))
    pro(xf(sao(12, .88, .24, .14), (0, 0, .7), (0, 0, 7.5)), gr(.95), hi=.75); pro(xf(sao(12, .7, .2, .1), (0, 0, .7), (90, 0, 0)), gc((0, 0, .7), .8), hi=.75)
    pro(xf(vanh(.5, .025, 48, 6), (0, 0, 1.55)), None, hi=.9)
    toi(xf(sao(8, .98, .26, .1), (0, 0, .2), (0, 0, 22.5)), gr(1.0), hi=.75); toi(xf(sao(8, .78, .22, .14), (0, 0, 1.2)), gr(.9), hi=.75)
    for k in range(4): a = k*TAU/4+TAU/8; toi(xf(tien([(0, 0), (.055, .08), (.04, 1.0), (0, 2.05)], 6), (.64*cos(a), .64*sin(a), .05)), gz(2.1))
    return co, pro, toi
def rong():
    co, pro, toi = Capa(), Capa(), Capa()
    Z0, Lg = .62, 6.0
    rr = lambda x: .06+.44*(x/Lg)**1.2
    def conv(f, L, t, x0=0., n=16, m=16):
        o = vo([(f(k/m), L*k/m) for k in range(m+1)], t, n); return xf(o, (x0, 0, Z0), (0, 90, 0))
    def helix(f, L, turns, ph, x0=0., tr=.03, n=40):
        P = heli(lambda s: f(s), 0, L, turns, ph, n); return xf(ong(P, tr, 4), (x0, 0, Z0), (0, 90, 0))
    gx6 = gx(Lg)
    co(conv(lambda s: rr(s*Lg), Lg, .045), gx6)
    for ph in (0, math.pi): co(helix(lambda s: rr(s*Lg)+.02, Lg, 2.5, ph), gx6)
    r2 = lambda s: .02+.3*s**1.2
    pro(conv(r2, 5.2, .035, .5, 14, 12), gx(Lg), hi=.65)
    for x in (1.5, 3.0, 4.5):
        R = rr(x)+.07; pro(xf(vanh(R, .03, 32, 5), (x, 0, Z0), (0, 90, 0)), gx6)
        for k in range(5):
            a = k*TAU/5+x; d = (0, cos(a), sin(a)); p0 = Vector((x, 0, Z0))+Vector(d)*R; p1 = p0+Vector((.14, d[1]*.2, d[2]*.2)); pro(xf(gai(.04, .2), m=dat(p0, p1)), gx6)
    for x in (1.1, 2.7, 4.3):
        toi(xf(vanh(rr(x)+.17, .05, 36, 5), (x, 0, Z0), (0, 90, 0)), gx6)
    for sg in (1, -1):    # đầu rồng cách điệu: hai hàm tạo chữ V mở về +X
        jaw = [(-.2, 0, Z0+sg*.02), (.4, 0, Z0+sg*.3), (1.15, 0, Z0+sg*.5)]; toi(ong(jaw, [(.26, .06), (.21, .055), (.05, .02)], 6), gx(1.4, -.3))
        for t in (.3, .5, .7, .88):
            u = t*2 if t < .5 else (t-.5)*2; A, B = (jaw[0], jaw[1]) if t < .5 else (jaw[1], jaw[2]); x, z = A[0]+(B[0]-A[0])*u, A[2]+(B[2]-A[2])*u
            for s in (1, -1): toi(xf(gai(.045, .2, 4), m=dat((x, s*.13, z), (x+.03, s*.13, z-sg*.2))), gx(1.4, -.3))
        for s in (1, -1):
            if sg == 1:
                P = cong([(-.05, s*.14, Z0+.15), (-.25, s*.3, Z0+.5), (-.45, s*.3, Z0+.85)], 5); toi(ong(P, noi([.06, .04, .005], len(P)), 6), lambda v: (v.z-Z0)/.9)
    for s in (1, -1): toi(xf(cham(.07, 8), (.3, s*.2, Z0+.26)), None)
    return co, pro, toi

DS = dict(nen=nen, hat=hat, nhiet=nhiet, trangthai=trangthai, mol=mol, tocdo=tocdo, cotap=cotap, noinang=noinang, rong=rong)
if __name__ == '__main__':
    chon = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(DS)
    for ten in chon or list(DS):
        bpy.ops.wm.read_factory_settings(use_empty=True); MAT = vat_lieu()
        L = DS[ten](); nodes = [nut(n, c.o) for n, c in zip(('co', 'pro', 'toi'), L)]
        xuat_fx(ten, nodes); print('TAM-GIAC', ten, [sum(tg(o) for o in c.o) for c in L], 'tong', sum(tg(o) for c in L for o in c.o))
