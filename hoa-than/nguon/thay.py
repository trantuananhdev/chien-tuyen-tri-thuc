"""Người thầy: dựng mới theo ảnh (tóc vuốt, kính gọng đen, khăn sọc, áo khoác xanh than, áo thun xám, ba lô)."""
from khoi import *
DA, TOC, AO, THUN = '#f2bf98', '#211d2c', '#2b3460', '#d6d3dc'
NEP, QUAN, GIAY, DEN = '#3a477c', '#34343f', '#efe9dc', '#15141d'
SOC = ['#2b3358', '#b5482f', '#ecdcbd', '#7a3f33', '#e09a52', '#ecdcbd', '#39508c', '#b5482f', '#8f93a3']
DONG, DONGD, NLG = '#e8a94e', '#b86a3a', '#5ef0e0'
S, C = math.sin(math.radians(36)), math.cos(math.radians(36)); VAI = Vector((.188, 0, 1.412))
def tay(d, s=1): return Vector((s*(VAI.x+S*d), 0, VAI.z-C*d))
XUONG = [('hong', (0, 0, .97), (0, 0, 1.06), None), ('bung', (0, 0, 1.06), (0, 0, 1.21), 'hong'), ('nguc', (0, 0, 1.21), (0, 0, 1.47), 'bung'),
         ('co', (0, 0, 1.47), (0, 0, 1.54), 'nguc'), ('dau', (0, 0, 1.54), (0, 0, 1.86), 'co')]
for s, n in ((1, 'T'), (-1, 'P')):     # T: tay trái (+X), P: tay phải
    XUONG += [('canh'+n, tay(0, s), tay(.28, s), 'nguc'), ('cang'+n, tay(.28, s), tay(.54, s), 'canh'+n), ('ban'+n, tay(.54, s), tay(.635, s), 'cang'+n),
              ('ngon'+n, tay(.635, s), tay(.68, s), 'ban'+n), ('dot'+n, tay(.68, s), tay(.73, s), 'ngon'+n),
              ('dui'+n, (s*.098, 0, .94), (s*.112, -.004, .52), 'hong'), ('chan'+n, (s*.112, -.004, .52), (s*.118, .015, .10), 'dui'+n), ('bchan'+n, (s*.118, .015, .10), (s*.118, -.14, .03), 'chan'+n),
              ('khan'+n+'1', (s*.085, -.13, 1.40), (s*.095, -.165, 1.22), 'nguc'), ('khan'+n+'2', (s*.095, -.165, 1.22), (s*.098, -.17, 1.04), 'khan'+n+'1'), ('khan'+n+'3', (s*.098, -.17, 1.04), (s*.10, -.17, .86), 'khan'+n+'2'),
              ('ta'+n+'1', (s*.14, .03, 1.0), (s*.16, .035, .8), 'hong'), ('ta'+n+'2', (s*.16, .035, .8), (s*.18, .04, .58), 'ta'+n+'1')]

# ---------- đầu ----------
CZ = 1.668; G = lambda x, z, x0, z0, a, b: math.exp(-((x-x0)/a)**2-((z-z0)/b)**2)
def mat_dau(d, off=0):
    x, y, z = d; t = max(0, -z); X = x*(.114+off)*(1+.11*t*t)*(1-.05*max(0, z)); Z = z*(.150+off); Y = y*(.126+off)
    Y *= (1-.10*t*t) if y < 0 else (1-.34*t)
    if y < 0:
        f = -y; ax = abs(X)
        Y -= f*(.023*G(X, Z, 0, -.040, .0135, .0145)+.010*G(X, Z, 0, -.012, .0095, .032)+.007*G(ax, Z, .0145, -.046, .0085, .009)
             + .006*G(ax, Z, .052, -.048, .026, .024)+.005*G(X, Z, 0, -.086, .030, .012)+.004*G(X, Z, 0, -.132, .026, .02)+.004*G(ax, Z, .045, .032, .03, .012)
             - .007*G(ax, Z, .043, .002, .021, .013))
    return Vector((X, Y, CZ+Z))
def khoi_dau(nu=64, nv=44):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=nu, v_segments=nv, radius=1)
    for v in bm.verts: v.co = mat_dau(v.co.normalized())
    return mk(bm)
BVH = [None]
def chieu(x, z, off=0):
    h = BVH[0].ray_cast(Vector((x, -1, CZ+z)), Vector((0, 1, 0)))[0]; return h+Vector((0, -off, 0)) if h else Vector((x, -.1, CZ+z))
def dan(poly, mau, off, loai='toon', chia=2):
    """miếng dán ôm mặt: poly là đường bao (x, z) so với tâm đầu"""
    bm = bmesh.new(); bm.faces.new([bm.verts.new((x, 0, z)) for x, z in poly]); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    for _ in range(chia):
        es = [e for e in bm.edges if e.calc_length() > .006]
        if es: bmesh.ops.subdivide_edges(bm, edges=es, cuts=1); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    for v in bm.verts: v.co = chieu(v.co.x, v.co.z, off)
    bm.normal_update()
    for f in bm.faces:
        if f.normal.y > 0: f.normal_flip()
    me = bpy.data.meshes.new('dan'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('dan', me); bpy.context.scene.collection.objects.link(o); return son(o, mau, loai, muot=180)
def net(pts, w, mau, off, k=8):
    """nét vẽ theo đường, w: danh sách bề rộng"""
    P = cong([(x, 0, z) for x, z in pts], k); W = noi(w, len(P)); bm = bmesh.new(); R = []
    for i, p in enumerate(P):
        t = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); R.append([bm.verts.new(chieu(p.x-t.z*W[i]*c, p.z+t.x*W[i]*c, off)) for c in (-.5, -.17, .17, .5)])
    for a, b in zip(R, R[1:]):
        for c in range(3): bm.faces.new((a[c], a[c+1], b[c+1], b[c]))
    o = mk(bm)
    if o.data.polygons[0].normal.y > 0: o.data.flip_normals()
    return son(o, mau, muot=180)
def mat(s, nghiem=False):
    cx, cz = s*.0425, 0; w, up, dn = .0235, (.0102 if nghiem else .0120), (.0084 if nghiem else .0072)
    tr = lambda u: up*(1-abs(u)**2.2); du = lambda u: -dn*(1-abs(u)**2.4)
    us = [i/8-1 for i in range(17)]; O = [dan([(cx+u*w, cz+tr(u)) for u in us]+[(cx+u*w, cz+du(u)) for u in us[::-1][1:-1]], '#fffdf8', .0012)]
    def tron(r, mau, off, dx=0, dz=0):
        q = []
        for i in range(20):
            a = i*TAU/20; x = dx+math.cos(a)*r; z = dz+math.sin(a)*r; u = max(-1, min(1, x/w)); q.append((cx+x, cz+max(du(u), min(tr(u), z))))
        return dan(q, mau, off, chia=1)
    O += [tron(.0114, '#5a3524', .0018, 0, .001), tron(.0068, '#17101a', .0023, 0, .001), tron(.0030, '#ffffff', .0029, -.0035, .0045)]
    O.append(net([(cx+u*w*1.06, cz+tr(u)+.0008) for u in (-1, -.6, 0, .6, 1)], [.0014, .0028, .0032, .0030, .0020], DEN, .0026))
    O.append(net([(cx+u*w, cz+du(u)) for u in (-.75, 0, .75)], [.0008, .0016, .0008], '#8a5a48', .0016))
    b = [(s*.017, .0315), (s*.034, .0365), (s*.052, .0365), (s*.069, .0290)] if not nghiem else [(s*.015, .0215), (s*.034, .031), (s*.053, .0375), (s*.070, .033)]
    O.append(net(b, [.0070, .0100, .0088, .0030], TOC, .0026)); return O
def mieng(nghiem=False):
    if nghiem:
        return [net([(-.021, -.0845), (-.007, -.0868), (.009, -.0862), (.025, -.0815)], [.0014, .0034, .0034, .0016], '#6b2f2c', .0016), net([(-.009, -.0985), (0, -.0992), (.010, -.0985)], [.001, .002, .001], '#cf8f6f', .0012)]
    tr = lambda x: -.0755-.0065*(1-(x/.0315)**2); du = lambda x: -.0755-.0255*(1-(abs(x)/.0315)**2.2); xs = [(-1+i/8)*.0315 for i in range(17)]
    O = [dan([(x, tr(x)) for x in xs]+[(x, du(x)) for x in xs[::-1][1:-1]], '#6e2430', .0014)]
    r = lambda x: tr(x)-.0005; d = lambda x: max(du(x)+.0025, tr(x)-.0165); ys = [x*.93 for x in xs]
    O.append(dan([(x, r(x)) for x in ys]+[(x, min(r(x)-.0002, d(x))) for x in ys[::-1]], '#fffaf0', .0022))
    O.append(net([(x, tr(x)) for x in (-.034, -.016, 0, .016, .034)], [.0012, .0022, .0024, .0022, .0012], '#6b2f2c', .0028))
    O.append(net([(x, du(x)) for x in (-.026, -.013, 0, .013, .026)], [.0008, .0018, .0024, .0018, .0008], '#d08a6c', .0022))
    for s in (1, -1): O.append(net([(s*.030, -.052), (s*.041, -.066), (s*.0425, -.082)], [.0008, .0020, .0008], '#c98563', .0014))
    return O
def tai():
    O = []
    for s in (1, -1):
        O.append(son(xf(cau(.030, (.42, .75, 1.15), 16), (s*.108, .012, CZ-.012), (0, s*12, s*18)), DA)); O.append(son(xf(cau(.017, (.4, .75, 1.2), 12), (s*.1165, .004, CZ-.010), (0, s*12, s*18)), '#d0875f'))
    return O
def vong_kinh(s, dy=0, k=1):
    """đường bao một mắt kính chữ nhật bo góc"""
    P = []; w, h, r = .0335*k, .0205*k, .009*k
    for qx, qz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(5): a = math.radians(a0+i*22.5); P.append((qx*(w-r)+math.cos(a)*r, qz*(h-r)+math.sin(a)*r))
    return [Vector((s*.0435+x, -.139+dy+1.6*(s*.0435+x)**2, CZ+.001+z*(1 if z > 0 else .95))) for x, z in P]
def kinh():
    O = []; trong = []
    for s in (1, -1):
        P = vong_kinh(s); O.append(son(ong(P, [(.0021, .0034)]*20, 8, (0, 1, 0), True), DEN)); w = P[0 if s > 0 else 9]
        O.append(son(ong([w, (s*.094, -.112, CZ+.010), (s*.112, -.06, CZ+.010), (s*.114, .005, CZ+.006), (s*.110, .025, CZ-.008)], [(.0020, .0046)]*3+[(.0016, .0026)]*2, 8), DEN))
        bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in P]); trong.append(son(mk(bm), '#bfe6ff', 'kinh', muot=0))
    O.append(son(ong([(-.012, -.1385, CZ+.008), (0, -.141, CZ+.0105), (.012, -.1385, CZ+.008)], .0034, 8), DEN))
    return O, trong
def toc():
    """vỏ tóc ôm đầu và các lọn vuốt ngược, phồng ở mái"""
    nA, nV = 56, 14; bm = bmesh.new(); rows = []
    K = [(0, 36), (28, 35), (42, 27), (52, 10), (66, 3), (78, -8), (86, -10), (98, 8), (112, -2), (135, -26), (180, -32)]
    def mep(a):            # chân tóc theo góc (độ, 0 là chính diện), tính bằng vĩ độ
        a = abs((math.degrees(a)+180) % 360-180)
        for (p, q), (r, t) in zip(K, K[1:]):
            if a <= r: return math.radians(q+(t-q)*(a-p)/(r-p))
        return math.radians(K[-1][1])
    for j in range(nV+1):
        v = j/nV; r = []
        for i in range(nA):
            a = i*TAU/nA; la = mep(a)+(math.pi/2-mep(a))*v; d = Vector((math.sin(a)*math.cos(la), -math.cos(a)*math.cos(la), math.sin(la)))
            r.append(bm.verts.new(mat_dau(d, .004+.013*min(1, v*5)+.016*max(0, math.sin(la))**2)))
        rows.append(r)
    for a, c in zip(rows, rows[1:]):
        for i in range(nA): j = (i+1) % nA; bm.faces.new((a[i], a[j], c[j], c[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); O = [son(mk(bm), TOC, lo=.9, hi=1.5, muot=80)]
    def lon(P, w, d, hi=1.5, m=TOC): L = cong(P, 8); O.append(son(ong(L, noi([(w*.22, d*.35), (w*.95, d*.9), (w*1.12, d), (w*.8, d*.75), (.0015, .0015)], len(L)), 10, p=2.4), m, lo=.95, hi=hi, muot=60))
    Z = lambda z: CZ+z; NHAT = '#262131'
    mai = [(-.070, .020, 1.0, .019), (-.048, .034, 1.15, .022), (-.022, .044, 1.05, .024), (.006, .050, 1.2, .024), (.034, .046, 1.0, .023), (.058, .034, 1.1, .021), (.076, .016, .9, .017)]
    for i, (x, h, d, w) in enumerate(mai):      # mái vuốt lên, ngả sang một bên
        y = -.102+6.2*x*x; z = .084-2.6*x*x
        lon([(x, y+.010, Z(z-.004)), (x+.004, y-.014*d, Z(z+.030)), (x+.018, y+.006, Z(z+.052+h*.55)), (x+.040, y+.052, Z(z+.058+h*.50)), (x+.055, y+.100, Z(z+.048+h*.18))], w, .015, 1.9, NHAT if i % 2 else TOC)
    for i, x in enumerate((-.066, -.036, -.004, .030, .060)):      # lớp sau mái phủ đỉnh đầu
        u = x/.07; lon([(x, -.050, Z(.138-.024*u*u)), (x+.010, -.010, Z(.176-.030*u*u)), (x+.016, .045, Z(.168-.034*u*u)), (x+.014, .100, Z(.110-.03*u*u)), (x*.9+.008, .126, Z(.040))], .025, .012, 1.6, TOC if i % 2 else NHAT)
    for i, x in enumerate((-.075, -.040, 0, .040, .075)):      # gáy
        u = x/.08; lon([(x, .098-.018*u*u, Z(.070)), (x*1.08, .126-.040*u*u, Z(.020)), (x*1.02, .112-.040*u*u, Z(-.040)), (x*.9, .088-.030*u*u, Z(-.082+.02*u*u))], .022, .010, 1.3)
    for s in (1, -1):       # tóc mai và hai bên ép sát
        for k in range(3): y = -.030+.034*k; lon([(s*(.106+.002*k), y-.016, Z(.062-.004*k)), (s*.1185, y, Z(.048-.006*k)), (s*.1195, y+.014, Z(.022-.01*k)), (s*.112, y+.022, Z(-.004-.018*k))], .016, .007, 1.25, NHAT if k == 1 else TOC)
    return O
def dau():
    h = khoi_dau(); BVH[0] = BVHTree.FromPolygons([v.co.copy() for v in h.data.vertices], [p.vertices[:] for p in h.data.polygons]); son(h, DA, muot=180)
    col = h.data.color_attributes['Col'].data; b = lin('#e07a62')        # má hồng nhẹ
    for p in h.data.polygons:
        for li in p.loop_indices:
            co = h.data.vertices[h.data.loops[li].vertex_index].co; k = .34*G(abs(co.x), co.z-CZ, .062, -.040, .024, .018)*(co.y < 0); a = col[li].color; col[li].color = (*[a[i]+(b[i]-a[i])*k for i in range(3)], 1)
    mui = [net([(-.0125, -.0530), (-.005, -.0555), (.005, -.0555), (.0125, -.0530)], [.0010, .0024, .0024, .0010], '#c98563', .0012)]
    return [h]+tai()+mui

# ---------- thân ----------
THAN = Than([(.90, .140, .100), (1.0, .146, .100), (1.12, .142, .096), (1.25, .160, .108), (1.36, .172, .112), (1.425, .155, .096), (1.47, .078, .070), (1.50, .060, .060)])
AOKH = Than([(.56, .215, .175, 0, .01), (.75, .196, .155), (.95, .180, .136), (1.12, .172, .128), (1.26, .188, .136), (1.36, .200, .138), (1.415, .176, .122), (1.445, .140, .108), (1.47, .118, .098), (1.49, .098, .090)])
CO = Than([(1.45, .062, .062, 0, .012), (1.50, .053, .055, 0, .010), (1.56, .052, .056, 0, .004), (1.62, .050, .058, 0, .0)])
TAYAO = Than([(-.045, .012, .016), (-.030, .038, .046), (-.005, .057, .063), (.03, .066, .070), (.07, .068, .071), (.16, .062, .064), (.28, .056, .058), (.40, .055, .056), (.52, .052, .054), (.555, .053, .055)])
QUANS = Than([(.07, .054, .062, .118, .012), (.12, .052, .060, .118, .012), (.30, .060, .069, .115, .012), (.52, .064, .071, .112, -.002), (.75, .080, .089, .104, 0), (.92, .092, .100, .088, 0), (1.0, .090, .098, .070, 0)])
def w_tay(n, L=.28):
    def w(co):
        d = (abs(co.x)-VAI.x)*S+(VAI.z-co.z)*C
        if d < .05: k = max(0, min(1, (d+.035)/.085)); return {'nguc': (1-k)*.75, 'canh'+n: 1-(1-k)*.75}
        k = max(0, min(1, (d-L+.045)/.09)); k = k*k*(3-2*k); return {'canh'+n: 1-k, 'cang'+n: k}
    return w
def w_than(co):
    Z = [(.98, 'hong'), (1.06, 'bung'), (1.20, 'bung'), (1.28, 'nguc')]; z = co.z
    if z <= .98: return {'hong': 1}
    for (a, p), (b, q) in zip(Z, Z[1:]):
        if z <= b: k = (z-a)/(b-a); return {p: 1-k, q: k} if p != q else {p: 1}
    return {'nguc': 1}
def w_ao(co):
    if co.z > .98: return w_than(co)
    n, m_ = ('T', 'P') if co.x > 0 else ('P', 'T'); b = min(1, abs(co.x)/.05); k = min(1, (.98-co.z)/.10); m = max(0, min(1, (.84-co.z)/.12)); a = k*(1-m); W = {'hong': 1-k}
    for t, f in ((n, .5+.5*b), (m_, .5-.5*b)): W['ta'+t+'1'] = a*f; W['ta'+t+'2'] = k*m*f
    return W
def w_chan(n):
    def w(co):
        if co.z > .86: k = min(1, (co.z-.86)/.12); return {'hong': k, 'dui'+n: 1-k}
        k = max(0, min(1, (.575-co.z)/.11)); k = k*k*(3-2*k); return {'dui'+n: 1-k, 'chan'+n: k}
    return w
def w_khan(n):
    Z = [(1.42, 'nguc'), (1.33, 'khan'+n+'1'), (1.14, 'khan'+n+'2'), (.94, 'khan'+n+'3')]
    def w(co):
        if co.z >= 1.42: return {'nguc': 1}
        for (a, p), (b, q) in zip(Z, Z[1:]):
            if co.z >= b: k = (a-co.z)/(a-b); return {p: 1-k, q: k}
        return {Z[-1][1]: 1}
    return w
def ban_tay(mau=DA, mau_ngon=None, to=1):
    """bàn tay trái dựng dọc trục tay; trả về [(khối, xương)]"""
    M = dat(tay(0), tay(1)); mau_ngon = mau_ngon or mau; O = []
    O.append((son(xf(ong([(0, 0, .535), (0, 0, .56), (0, 0, .60), (0, 0, .642)], [(.026*to, .020*to), (.029*to, .023*to), (.040*to, .021*to), (.038*to, .018*to)], 14, (1, 0, 0), p=2.5), m=M), mau), 'ban'))
    # lòng bàn tay quay vào đùi: các ngón dàn theo trục Y
    for y, l in ((-.029, .078), (-.0097, .088), (.0097, .083), (.028, .066)):
        a, m = .640, .640+l*.50
        O.append((son(xf(ong([(0, y*to, a-.006), (0, y*to, a+.012), (0, y*to, m)], [.0098*to, .0102*to, .0094*to], 10, (0, 1, 0)), m=M), mau_ngon), 'ngon')); O.append((son(xf(ong([(0, y*to, m-.004), (0, y*to, m+l*.30), (0, y*to, a+l)], [.0094*to, .0088*to, .0045*to], 10, (0, 1, 0)), m=M), mau_ngon), 'dot'))
    O.append((son(xf(ong([(.006, -.028*to, .570), (.016, -.046*to, .595), (.020, -.053*to, .622), (.020, -.053*to, .645)], [.0135*to, .0125*to, .0108*to, .005*to], 10, (1, 0, 0)), m=M), mau_ngon), 'ban')); return O
def giay():
    g = Than([(.0, .052, .128, .118, -.040), (.026, .054, .132, .118, -.040), (.05, .051, .118, .118, -.034), (.08, .046, .085, .118, -.012), (.11, .047, .062, .118, .008), (.125, .045, .058, .118, .012)])
    O = [son(g.luoi(24, 10), GIAY), son(g.luoi(24, 2, 0, .024, .004), '#ffffff')]
    for k in range(3): O.append(son(ong([g.p(math.radians(a), .060+.016*k, .003) for a in (-38, -15, 15, 38)], .0035, 6), '#8f93a3'))
    return O
def khan():
    """khăn sọc quấn cổ, hai đầu buông trước ngực"""
    O = []; soc = lambda u: SOC[max(0, min(8, int(u*9)))]
    for lop, (z, R, r, ng) in enumerate(((1.468, .098, .036, 10), (1.500, .084, .030, -8))):     # hai vòng quấn
        bm = bmesh.new(); n, m = 40, 18; rows = []
        for i in range(n):
            t = i*TAU/n; rr = r*(1+.10*math.sin(t*3+lop*2)); R_ = R*(1+.05*math.cos(t*2+lop))
            rows.append([bm.verts.new((math.cos(t)*(R_*1.12+math.cos(k*TAU/m)*rr*.85), math.sin(t)*(R_*.95+math.cos(k*TAU/m)*rr*.85)+.004, z+math.sin(t)*math.sin(math.radians(ng))*R+math.sin(k*TAU/m)*rr*1.05)) for k in range(m)])
        for i in range(n):
            a, c = rows[i], rows[(i+1) % n]
            for k in range(m): j = (k+1) % m; bm.faces.new((a[k], a[j], c[j], c[k])).material_index = k
        o = mk(bm); son(o, '', chon=lambda p, c: SOC[(c//2+lop*3) % 9], muot=60); O.append(da(o, 'nguc'))
    for s, n, dai_ in ((1, 'T', .50), (-1, 'P', .60)):
        be = lambda v: .052+.018*min(1, v*3); tam_ = lambda v, s=s: s*(.066+.036*min(1, v*2.2))
        def f(u, v, dai_=dai_):
            x = tam_(v)+(u-.5)*2*be(v)*.82; z = 1.462-dai_*v; nep = .013*math.sin(u*math.pi*3+v*2)*(.5+.5*v)
            q = max(z, .95); y0 = AOKH.p(math.asin(max(-1, min(1, x/AOKH.at(q)[0]))), q, .016).y if z < 1.43 else -.112; return (x, min(y0, -.10-.045*min(1, v*4))+nep, z)
        O.append(da(son(vai(f, 18, 26, .012), '', chon=lambda p, c: soc((c+.5)/18), muot=60), w_khan(n)))
        for k in range(12):
            u = (k+.5)/12; p = Vector(f(u, 1)); O.append(da(son(ong([p+Vector((0, 0, .006)), p+Vector((.002*math.sin(k*2), 0, -.022)), p+Vector((.004*math.sin(k*3), .002, -.048))], [.0036, .0032, .0012], 5, (0, 1, 0)), soc(u)), w_khan(n)))
    return O
def ao_khoac():
    O = []
    def f(u, v):
        z = 1.482-.90*v; g = math.radians(15+20*min(1, v*1.3)); a = g+(TAU-2*g)*u; k = max(0, v-.5)*2; return AOKH.p(a, z)+Vector((math.sin(a), -math.cos(a), 0))*.008*k*math.sin(a*9)
    O.append(da(son(vai(f, 60, 34, .014), AO, lo=.86, hi=1.08, muot=70), w_ao))
    for s in (0, 1): O.append(da(son(ong([Vector(f(s, v/20)) for v in range(21)], [(.010, .006)]*21, 8, (0, 1, 0)), NEP, muot=60), w_ao))      # nẹp dọc vạt áo
    O.append(da(son(ong([Vector(f(u/40, 1)) for u in range(41)], [(.006, .010)]*41, 8), NEP, muot=60), w_ao))
    for s in (1, -1): O.append(da(son(AOKH.giap(.80, .83, 14, s*62, .008, .006, b=.002, nu=8, nv=2), NEP), w_ao))       # túi áo
    return O
def balo():
    O = [son(xf(hop(.27, .13, .38, .05, .86, 4), (0, .205, 1.225)), '#26252f', lo=.9, hi=1.15), son(xf(hop(.20, .05, .17, .022, .92, 3), (0, .285, 1.14)), '#33323f')]
    O.append(son(ong([(-.06, .312, 1.205), (.06, .312, 1.205)], .004, 6), DONG)); O.append(son(ong(cong([(-.035, .19, 1.405), (-.03, .19, 1.445), (.03, .19, 1.445), (.035, .19, 1.405)], 5), .008, 8, (0, 1, 0)), '#33323f')); return [da(o, 'nguc') for o in O]
def quai():
    O = []
    for s in (1, -1):
        P = cong([(s*.105, .150, 1.37), (s*.122, .085, 1.474), (s*.130, 0, 1.478), (s*.140, -.092, 1.432), (s*.158, -.128, 1.33), (s*.178, -.098, 1.20), (s*.172, .04, 1.08), (s*.12, .15, 1.06)], 7)
        O.append(da(son(ong(P, [(.021, .009)]*len(P), 10, (s, 0, .25), p=4), '#26252f', muot=60), 'nguc'))
    return O

# ---------- găng pít-tông (đeo ở tay phải cả trước lẫn sau biến thân) ----------
def gang():
    """dựng ở tay trái rồi lật sang phải. Trả về (khối tĩnh, pít-tông, ruột sáng, vỏ kính)"""
    W = dat(tay(0), tay(1)) @ Matrix.Translation((0, 0, .40)); O = []; T = lambda o, *a: xf(o, *a, m=W); X = -.083     # X: phía mu cẳng tay
    O.append(son(T(tien([(.060, -.075), (.066, -.070), (.066, -.055), (.061, -.050), (.061, .055), (.067, .060), (.067, .078), (.060, .083)], 28, .0015)), '#35303f'))
    for z in (-.0625, .069): O.append(son(T(vanh(.0655, .0065, 32, 8, (1, 1.4)), (0, 0, z)), DONG))
    for y in (-.040, .040): O.append(son(T(ong([(X, y, -.066), (X, y, .072)], .0055, 8)), DONGD))
    O.append(son(T(tien([(.037, -.078), (.041, -.074), (.041, -.062), (.033, -.058)], 24, .0015), (X, 0, 0)), DONG)); O.append(son(T(tien([(.033, .058), (.041, .062), (.041, .076), (.036, .080), (.018, .084)], 24, .0015), (X, 0, 0)), DONG))
    O.append(son(T(tien([(.020, 0), (.023, .004), (.023, .010), (.019, .013)], 24, .001), (-.030, -.062, -.005), (80, 0, -20)), DONG)); O.append(son(T(tien([(.0175, .011), (.0175, .0145)], 24), (-.030, -.062, -.005), (80, 0, -20)), '#fff6e0', muot=30))
    ruot = son(T(tien([(.0285, -.058), (.0285, .058)], 24), (X, 0, 0)), NLG, 'sang', muot=60); vo = son(T(tien([(.0325, -.060), (.0325, .060)], 24), (X, 0, 0)), '#bff8ff', 'kinh', muot=60)
    pit = gop([son(T(tien([(.0300, -.056), (.0300, -.036)], 24, .002), (X, 0, 0)), '#f2ead8'), son(T(tien([(.0085, -.135), (.0085, -.054)], 12), (X, 0, 0)), '#c9c6cf'), son(T(tien([(.019, -.148), (.022, -.144), (.022, -.134), (.017, -.130)], 20, .0015), (X, 0, 0)), DONGD)], 'x')
    return O, pit, ruot, vo

def dung():
    arm = khung('Khung', XUONG); R = {}; D = lambda L: [da(o, 'dau') for o in L]
    R['dau'] = gop(D(dau()), 'khuon_mat'); R['toc'] = gop(D(toc()), 'toc')
    for ten, k in (('mat_cuoi', False), ('mat_nghiem', True)): R[ten] = gop(D([o for s in (1, -1) for o in mat(s, k)]+mieng(k)), ten)
    g, t = kinh(); R['kinh_gong'] = gop(D(g), 'kinh_gong'); R['kinh_trong'] = gop(D(t), 'kinh_trong')
    def w_co(co):
        if co.z < 1.53: k = max(0, min(1, (co.z-1.46)/.05)); return {'nguc': 1-k, 'co': k}
        k = min(1, (co.z-1.53)/.04); return {'co': 1-k, 'dau': k}
    R['co'] = gop([da(son(CO.luoi(24, 12), DA, lo=.82, hi=.92), w_co)], 'co_da')
    ao = [da(son(THAN.luoi(36, 26), THUN, lo=.9, hi=1.05), w_than)]+ao_khoac()+balo()+quai(); bt = []; M = dat(tay(0), tay(1))
    for s, n in ((1, 'T'), (-1, 'P')):
        L = [(son(xf(TAYAO.luoi(24, 30), m=M), AO, lo=.95, hi=1.05, muot=80), w_tay(n)), (son(xf(ong([(math.cos(i*TAU/24)*.053, math.sin(i*TAU/24)*.055, .55) for i in range(24)], .007, 8, kin=True), m=M), NEP), w_tay(n)),
             (son(QUANS.luoi(24, 30), QUAN, lo=.9, hi=1.1, muot=80), w_chan(n))]+[(o, 'bchan'+n) for o in giay()]
        ao += [da(lat(o) if s < 0 else o, w) for o, w in L]; bt += [da(lat(o) if s < 0 else o, x+n) for o, x in ban_tay()]
    R['ao_thay'] = gop(ao, 'ao_thay'); R['khan'] = gop(khan(), 'khan'); R['ban_tay'] = gop(bt, 'ban_tay')
    O, pit, ruot, vo = gang()
    for ten, L in (('gang', O), ('gang_pit', [pit]), ('gang_ruot', [ruot]), ('gang_vo', [vo])): R[ten] = gop([lat(o) for o in L], ten)
    for t, o in R.items():
        if not t.startswith('gang'): gan(o, arm)          # găng là khối cứng, gắn vào xương lúc chạy
    return arm, R
