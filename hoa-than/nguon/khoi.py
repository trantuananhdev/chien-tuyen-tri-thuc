"""Dụng cụ dựng hình cho nhân vật Hóa thân (Blender chạy nền). Mặt hướng -Y, chân ở Z=0, đơn vị mét."""
import bpy, bmesh, math
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
TAU = math.tau

def lin(h):
    f = lambda c: c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2], 16)/255) for i in (1, 3, 5))
def mk(bm, name='p'):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def xf(o, loc=(0, 0, 0), rot=(0, 0, 0), s=1, m=None):
    S = Matrix.Diagonal((*((s,)*3 if not hasattr(s, '__len__') else s), 1))
    o.data.transform((m or Matrix()) @ Matrix.Translation(loc) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ S); o.data.update(); return o
def vat(bm, w, ang=25, seg=1):
    bm.normal_update()
    es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(ang)]
    if es and w > 0: bmesh.ops.bevel(bm, geom=es, offset=w, segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
    return bm
def hop(x, y, z, b=.01, taper=1, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = taper if v.co.z > 0 else 1; v.co = Vector((v.co.x*x*k, v.co.y*y*k, v.co.z*z))
    return mk(vat(bm, b, seg=seg))
def cau(r, s=(1, 1, 1), n=20):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(6, n*2//3), radius=r)
    for v in bm.verts: v.co = Vector((v.co.x*s[0], v.co.y*s[1], v.co.z*s[2]))
    return mk(bm)
def tien(prof, n=24, b=0):
    """khối tiện quanh Z: prof = [(bán kính, z)]"""
    bm = bmesh.new(); rows = [[bm.verts.new((math.cos(i*TAU/n)*r, math.sin(i*TAU/n)*r, z)) for i in range(n)] for r, z in prof]
    for a, c in zip(rows, rows[1:]):
        for i in range(n): j = (i+1) % n; bm.faces.new((a[i], a[j], c[j], c[i]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    return mk(vat(bm, b))
def vanh(R, r, n=40, m=10, s=(1, 1)):
    """vành xuyến quanh Z; s: méo tiết diện (bán kính, cao)"""
    bm = bmesh.new(); rows = [[bm.verts.new((math.cos(t)*(R+math.cos(k*TAU/m)*r*s[0]), math.sin(t)*(R+math.cos(k*TAU/m)*r*s[0]), math.sin(k*TAU/m)*r*s[1])) for k in range(m)] for t in [i*TAU/n for i in range(n)]]
    for i in range(n):
        a, c = rows[i], rows[(i+1) % n]
        for k in range(m): j = (k+1) % m; bm.faces.new((a[k], a[j], c[j], c[k]))
    return mk(bm)
def ong(pts, rad, n=12, up=(0, 0, 1), kin=False, p=2):
    """ống theo đường; rad: số, hoặc danh sách số/(ngang, cao)"""
    pts = [Vector(q) for q in pts]; rad = rad if hasattr(rad, '__len__') else [rad]*len(pts); N = len(pts)
    bm = bmesh.new(); rows = []; up = Vector(up); u0 = None
    for i, q in enumerate(pts):
        a, c = (pts[(i-1) % N], pts[(i+1) % N]) if kin else (pts[max(i-1, 0)], pts[min(i+1, N-1)])
        t = (c-a).normalized(); u = t.cross(up)
        if u.length < 1e-3: u = u0 or Vector((1, 0, 0))
        u = u.normalized(); u0 = u; w = u.cross(t).normalized(); r = rad[i]; ru, rw = r if hasattr(r, '__len__') else (r, r)
        f = lambda c: math.copysign(abs(c)**(2/p), c)
        rows.append([bm.verts.new(q+u*f(math.cos((k+.5)*TAU/n))*ru+w*f(math.sin((k+.5)*TAU/n))*rw) for k in range(n)])
    for a, c in zip(rows, rows[1:]+(rows[:1] if kin else [])):
        for k in range(n): j = (k+1) % n; bm.faces.new((a[k], a[j], c[j], c[k]))
    if not kin: bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1])
    return mk(bm)
def cong(pts, n=12):
    """đường cong mượt Catmull-Rom qua các điểm"""
    P = [Vector(p) for p in pts]; P = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out = []
    for i in range(1, len(P)-2):
        for k in range(n):
            t = k/n; a, b, c, d = P[i-1:i+3]; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-2]]
def noi(a, n):
    """nội suy danh sách số/bộ số thành n phần tử"""
    out = []
    for i in range(n):
        t = i/(n-1)*(len(a)-1); k = min(int(t), len(a)-2); f = t-k; x, y = a[k], a[k+1]
        out.append(tuple(p+(q-p)*f for p, q in zip(x, y)) if hasattr(x, '__len__') else x+(y-x)*f)
    return out
def tam(pts, h, b=.004):
    """tấm phẳng XY dày h"""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts]); f.normal_update()
    if f.normal.z < 0: f.normal_flip()
    ex = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, h), verts=[g for g in ex['geom'] if isinstance(g, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return mk(vat(bm, b, ang=40))

# ---------- thân theo mặt cắt: secs = [(z, rx, ry, cx, cy, mũ)] ----------
class Than:
    def __init__(s, secs): s.s = sorted([(*q, *(0, 0, 2)[len(q)-3:]) for q in secs])
    def at(s, z):
        S = s.s
        if z <= S[0][0]: return S[0][1:]
        for a, b in zip(S, S[1:]):
            if z <= b[0]: t = (z-a[0])/(b[0]-a[0]); t = t*t*(3-2*t)*.5+t*.5; return tuple(p+(q-p)*t for p, q in zip(a[1:], b[1:]))
        return S[-1][1:]
    def p(s, a, z, off=0):
        """góc a: 0 là chính diện, dương về +X"""
        rx, ry, cx, cy, m = s.at(z); f = lambda c: math.copysign(abs(c)**(2/m), c)
        return Vector((cx+f(math.sin(a))*(rx+off), cy-f(math.cos(a))*(ry+off), z))
    def luoi(s, n=28, m=24, z0=None, z1=None, off=0):
        z0 = s.s[0][0] if z0 is None else z0; z1 = s.s[-1][0] if z1 is None else z1
        bm = bmesh.new(); rows = [[bm.verts.new(s.p(i*TAU/n, z0+(z1-z0)*j/m, off)) for i in range(n)] for j in range(m+1)]
        for a, c in zip(rows, rows[1:]):
            for i in range(n): j = (i+1) % n; bm.faces.new((a[i], a[j], c[j], c[i]))
        bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); return mk(bm)
    def giap(s, z0, z1, w, ac=0, off=.006, t=.014, gon=0, cong=0, nu=10, nv=8, b=.004, loe=0):
        """mảnh giáp ôm theo thân. w(v): nửa góc (độ); gon: sống nổi giữa; cong: kéo mép lên/xuống; loe: phồng ở đầu trên"""
        W = w if callable(w) else (lambda v: w); bm = bmesh.new(); G = [[], []]; ac = math.radians(ac)
        for j in range(nv+1):
            v = j/nv; r0, r1 = [], []
            for i in range(nu+1):
                u = i/nu*2-1; a = ac+math.radians(W(v))*u; z = z0+(z1-z0)*v+cong*u*u; k = off+loe*v*v+gon*(1-abs(u))
                r0.append(bm.verts.new(s.p(a, z, off*.3+loe*v*v*.8))); r1.append(bm.verts.new(s.p(a, z, k+t)))
            G[0].append(r0); G[1].append(r1)
        return khep(bm, G, nu, nv, b)
def khep(bm, G, nu, nv, b=0):
    for g, dao in ((G[0], 1), (G[1], 0)):
        for j in range(nv):
            for i in range(nu): q = (g[j][i], g[j][i+1], g[j+1][i+1], g[j+1][i]); bm.faces.new(q[::-1] if dao else q).material_index = i
    e = [(0, i) for i in range(nu+1)]+[(j, nu) for j in range(1, nv+1)]+[(nv, i) for i in range(nu-1, -1, -1)]+[(j, 0) for j in range(nv-1, 0, -1)]
    for k in range(len(e)):
        (a, c), (d, f) = e[k], e[(k+1) % len(e)]; bm.faces.new((G[0][a][c], G[0][d][f], G[1][d][f], G[1][a][c]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mk(vat(bm, b, ang=50))
def vai(f, nu, nv, day=.006):
    """tấm vải: f(u 0..1, v 0..1) -> điểm; dày theo pháp tuyến"""
    P = [[Vector(f(i/nu, j/nv)) for i in range(nu+1)] for j in range(nv+1)]; bm = bmesh.new(); G = [[], []]
    for j in range(nv+1):
        a, c = [], []
        for i in range(nu+1):
            n = (P[j][min(i+1, nu)]-P[j][max(i-1, 0)]).cross(P[min(j+1, nv)][i]-P[max(j-1, 0)][i]).normalized()
            a.append(bm.verts.new(P[j][i]-n*day/2)); c.append(bm.verts.new(P[j][i]+n*day/2))
        G[0].append(a); G[1].append(c)
    return khep(bm, G, nu, nv)
def dat(a, b):
    """ma trận đặt khối dựng dọc +Z (gốc 0) vào trục a->b, giữ mặt trước -Y"""
    a, b = Vector(a), Vector(b); Z = (b-a).normalized(); X = Vector((0, 1, 0)).cross(Z).normalized(); Y = Z.cross(X)
    return Matrix.Translation(a) @ Matrix((X, Y, Z)).transposed().to_4x4()
def guong(o, ten=None):
    c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); c.data.transform(Matrix.Diagonal((-1, 1, 1, 1))); c.data.flip_normals(); c.name = ten or o.name+'_g'; return c
def lat(o):
    c = guong(o); bpy.data.objects.remove(o); return c

# ---------- màu đỉnh ----------
def _vl(ten):
    m = bpy.data.materials.get(ten)
    if not m:
        m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
        a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m
def son(o, mau, loai='toon', lo=1, hi=1, muot=45, chon=None):
    """mau: '#hex'; chon(mặt) -> '#hex' để tô từng phần; loai: toon | sang | kinh"""
    me = o.data; cot = [p.material_index for p in me.polygons]; me.materials.clear(); me.materials.append(_vl(loai)); col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs)
    for p in me.polygons:
        c = lin(chon(p, cot[p.index]) if chon else mau); p.use_smooth = muot > 0; p.material_index = 0
        for li in p.loop_indices:
            k = (me.vertices[me.loops[li].vertex_index].co.z-z0)/max(1e-6, z1-z0); s = lo+(hi-lo)*k; col.data[li].color = (*[min(1, x*s) for x in c], 1)
    if muot: me.set_sharp_from_angle(angle=math.radians(muot))
    me.color_attributes.active_color = col; return o
def gop(objs, ten):
    objs = [o for o in objs if o]; bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = objs[0]; o.name = o.data.name = ten; return o

# ---------- xương và xuất ----------
def khung(ten, bones):
    arm = bpy.data.armatures.new(ten); o = bpy.data.objects.new(ten, arm); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT')
    for n, h, t, p in bones:
        b = arm.edit_bones.new(n); b.head, b.tail = h, t
        if p: b.parent = arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def da(o, w):
    """w: tên xương hoặc hàm(điểm) -> {xương: trọng số}"""
    G = {}
    for v in o.data.vertices:
        for b, k in ({w: 1} if isinstance(w, str) else w(v.co)).items():
            if k > 0: (G.get(b) or G.setdefault(b, o.vertex_groups.new(name=b))).add([v.index], k, 'REPLACE')
    return o
def gan(o, arm):
    o.parent = arm; m = o.modifiers.new('khung', 'ARMATURE'); m.object = arm; return o
def xuat(objs, path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_yup=True, export_animations=False, export_skins=True)
def tg(o): return sum(len(p.vertices)-2 for p in o.data.polygons)
