"""Dạng sau biến thân: đồ lót ôm người (da theo xương) và các mảnh giáp cứng, mỗi mảnh một vật để bay vào ghép."""
from khoi import *
import thay as A
from thay import tay, CZ, mat_dau, DONG, DONGD, NLG
NGOC, NGOCD, NGA, TOI, TOIS, LUA = '#17998a', '#0c5660', '#f7efdd', '#191a38', '#2c3266', '#ff9a3c'
LOT = Than([(.90, .132, .100), (1.0, .140, .100), (1.10, .128, .092), (1.22, .150, .108), (1.34, .184, .126), (1.42, .165, .105), (1.47, .078, .074), (1.53, .060, .062)])
TAYL = Than([(-.035, .040, .045), (0, .066, .068), (.06, .066, .066), (.16, .054, .056), (.28, .047, .049), (.36, .053, .053), (.46, .045, .045), (.56, .035, .037)])
CHANL = Than([(.07, .046, .052, .118, .012), (.16, .048, .054, .118, .014), (.32, .061, .071, .115, .018), (.46, .056, .061, .113, .006), (.54, .059, .065, .112, -.002), (.74, .080, .091, .104, 0), (.92, .094, .104, .086, 0), (1.0, .092, .100, .070, 0)])
VAIG = Than([(-.095, .020, .024), (-.075, .062, .070), (-.03, .098, .106), (.03, .108, .112), (.10, .104, .104), (.16, .092, .092)])
M = dat(tay(0), tay(1)); RA = []

def them(x, objs, doi=False):
    """doi: dựng bên trái (xương ...T), tự lật thêm bên phải"""
    o = gop(objs, f'giap_{x}_{len(RA)}'); RA.append(o)
    if doi: RA.append(guong(o, f'giap_{x[:-1]}P_{len(RA)}')); RA[-1].data.name = RA[-1].name
def vay(w, h, t=.010, b=.004):      # tấm vảy nhọn, đáy rộng w, cao h, nằm trong mặt XZ
    return xf(tam([(-w/2, 0), (w/2, 0), (w*.36, h*.55), (0, h), (-w*.36, h*.55)], t, b), (0, t/2, 0), (90, 0, 0))

def la(o, p, d, n=(1, 0, 0)):
    """đặt tấm vảy: gốc ở p, mũi theo d, bề dày theo n"""
    Z = Vector(d).normalized(); Y = (Vector(n)-Z*Z.dot(Vector(n))).normalized(); return xf(o, m=Matrix.Translation(p) @ Matrix((Y.cross(Z), Y, Z)).transposed().to_4x4())
def do_lot():
    O = [da(son(LOT.luoi(36, 30), '', chon=lambda p, c: TOIS if abs(math.atan2(p.center.x, -p.center.y)) > 1.05 and p.center.z < 1.3 else TOI, muot=80), A.w_than)]
    for s, n in ((1, 'T'), (-1, 'P')):
        L = [(son(xf(TAYL.luoi(24, 30), m=M), TOI, muot=80), A.w_tay(n)), (son(CHANL.luoi(24, 34), TOI, muot=80), A.w_chan(n)),
             (son(ong([CHANL.p(math.radians(92), .16+.037*k, .0015) for k in range(21)], .0042, 6, (0, 1, 0)), NLG, 'sang'), A.w_chan(n)), (son(ong([LOT.p(math.radians(78), 1.0+.016*k, .0015) for k in range(16)], .0042, 6, (0, 1, 0)), NLG, 'sang'), A.w_than)]
        O += [da(lat(o) if s < 0 else o, w) for o, w in L]; O += [da(lat(o) if s < 0 else o, x+n) for o, x in A.ban_tay(TOIS, TOI, 1.1)]
    return gop(O, 'do_lot')

def than_giap():
    f = lambda o, m=NGA, **k: son(o, m, **k)
    for s in (1,):      # hai mảnh ngực, lật sang phải
        o = [f(LOT.giap(1.245, 1.432, lambda v: 30+8*v, 40, .012, .022, .020, -.012, b=.006), NGOC, lo=.8, hi=1.12), f(LOT.giap(1.235, 1.262, 30, 40, .022, .020, .016, -.012, b=.004, nv=2), NGA), f(LOT.giap(1.385, 1.408, 20, 44, .034, .012, .006, -.008, b=.003, nv=2), DONG)]
        for q in o+[guong(q) for q in o]: them_('nguc', q)
        xa('nguc')
    keel = [f(LOT.giap(1.19, 1.44, lambda v: 5+13*v, 0, .026, .016, .010, b=.005), NGA)]; y = -.183; T = lambda o: xf(o, (0, y, 1.345), (90, 0, 0))
    keel += [son(T(tien([(.050, -.012), (.054, -.004), (.054, .010), (.047, .016)], 32, .0015)), DONG), son(T(tien([(.0455, .004), (.0455, .014)], 32)), '#fff6e0', muot=30), son(T(xf(vanh(.0505, .0030, 40, 8), (0, 0, .017))), NLG, 'sang')]
    for k in range(9): a = math.radians(-30+30*k); keel.append(son(T(xf(hop(.0028, .010, .002, 0), (math.cos(a)*.037, math.sin(a)*.037, .0150), (0, 0, math.degrees(a)-90))), TOI if k < 6 else '#d8402c', muot=0))
    keel += [son(T(xf(tam([(-.003, -.010), (.003, -.010), (.0008, .036), (-.0008, .036)], .002, 0), (0, 0, .0158), (0, 0, -62))), '#d8402c', muot=0), son(T(xf(tien([(.0055, 0), (.0045, .004)], 16), (0, 0, .015))), DONG)]
    them('nguc', keel)
    them('nguc', [f(LOT.giap(1.20, 1.43, lambda v: 44+16*v, 180, .012, .020, .012, b=.006), NGOCD), f(LOT.giap(1.22, 1.42, 12, 180, .034, .014, .008, b=.004), NGA)])
    them('nguc', [f(LOT.giap(1.452, 1.525, 152, 180, .020, .012, 0, 0, 24, 5, .004, .030), NGOC), f(LOT.giap(1.512, 1.530, 152, 180, .048, .014, 0, 0, 24, 2, .003, .002), DONG)])
    for k in range(3): them('bung', [f(LOT.giap(1.062+.056*k, 1.112+.056*k, 30+3*k, 0, .010, .016, .014, -.010, b=.004, nv=3), NGOC, lo=.85, hi=1.1)]+[f(LOT.giap(1.066+.056*k, 1.108+.056*k, 30, s*64, .006, .012, .004, b=.004, nv=3), TOIS) for s in (1, -1)])
    # quanh hông: vành trơn và tà giáp, cố ý không có khoá đai
    H = Than([(.78, .205, .165), (.90, .178, .140), (1.0, .150, .112), (1.06, .140, .104)]); them('hong', [f(H.giap(1.0, 1.035, 179.5, 0, .006, .012, 0, 0, 48, 2, .003), DONG)])
    for ac, w, z, x in ((34, 19, .83, 'duiT'), (84, 24, .79, 'duiT')): them(x, [f(H.giap(z, 1.005, lambda v, w=w: w*(.55+.45*min(1, v*1.8)), ac, .010, .014, .010, b=.005), NGOC, lo=.8, hi=1.05), f(H.giap(z+.030, .975, lambda v, w=w: w*.55, ac, .026, .008, .006, b=.003), NGA)], True)
    them('hong', [f(H.giap(.76, 1.005, lambda v: 15+10*v, 180, .010, .014, .010, b=.005), NGOCD)]); them('hong', [f(H.giap(.80, 1.0, lambda v: 4+8*min(1, v*1.6), 0, .014, .014, .010, b=.004), NGA), son(H.giap(.86, .96, 2.6, 0, .032, .006, b=.001), LUA, 'sang')])
    # ống xả sau lưng xoè như cánh
    for k in range(2):
        a = Vector((.070, .150, 1.40-.10*k)); b = Vector((.235+.045*k, .270, 1.640-.215*k)); d = (b-a).normalized(); P = cong([a, a+Vector((.03, .085, .02)), b-d*.06, b], 6); n = len(P)
        L = [son(ong(P, noi([.018, .024, .030, .034], n), 16), (DONG, DONGD)[k]), son(ong([b-d*.006, b+d*.022], [.039, .043], 18), TOI), son(ong([b+d*.018, b+d*.0245], [.032, .032], 18), LUA, 'sang')]
        for m in range(3): L.append(son(la(vay(.060-.008*m, .22-.045*m, .012), b-d*(.035+.055*m)+Vector((.004, .030, 0)), d+Vector((.18+.30*m, .30, -.18*m)), (.25, 1, .1)), (NGOC, NGA, NGOC)[m], lo=.85, hi=1.15))
        them('nguc', L); RA.append(guong(RA[-1], f'giap_nguc_{len(RA)}')); RA[-1].data.name = RA[-1].name
DOI = {}
def them_(x, o): DOI.setdefault(x, []).append(o)
def xa(x):
    L = DOI.pop(x); n = len(L)//2; them(x, L[:n]); them(x, L[n:])

def chi():
    T = lambda o: xf(o, m=M); f = lambda o, m=NGA, **k: son(T(o), m, **k)
    them('canhT', [f(VAIG.giap(-.085, .050, 96, -90, .004, .018, .006, .012, 18, 8, .006), NGOC, lo=.85, hi=1.1), f(VAIG.giap(-.060, .030, 24, -90, .026, .012, .008, 0, 8, 6, .004), NGA), f(VAIG.giap(.044, .062, 98, -90, .012, .016, .004, .012, 18, 2, .003), DONG)], True)
    them('canhT', [f(VAIG.giap(.066, .135, 84, -90, -.006, .014, .006, .014, 16, 5, .005), NGOCD)], True)
    them('canhT', [son(la(vay(.085-.016*k, .17-.03*k, .016), Vector((.232+.034*k, .005+.02*k, 1.470-.045*k)), Vector((.75+.25*k, .35, .62-.42*k)), (-.4, 1, .2)), (NGOC, NGA, DONG)[k]) for k in range(3)], True)
    them('canhT', [f(TAYL.giap(.175, .255, 95, -90, .006, .012, .006, b=.004), TOIS)], True)
    # tay trái: giáp cẳng tay có lưỡi vây
    them('cangT', [f(TAYL.giap(.315, .525, lambda v: 125-18*v, -90, .006, .018, .012, b=.005), NGOC), f(TAYL.giap(.335, .505, 24, -90, .030, .012, .006, b=.004), NGA), son(T(xf(tam([(0, .34), (-.055, .30), (-.030, .42), (0, .50)], .012, .004), (-.085, .006, 0), (90, 0, 0))), DONG), son(T(TAYL.giap(.36, .48, 5, -62, .024, .005, b=.001)), NLG, 'sang')])
    # tay phải: họng pháo rồng nối vào găng pít-tông
    X = -.083; L = [son(T(xf(tien([(.030, 0), (.040, .006), (.043, .050), (.048, .060), (.048, .078), (.034, .082)], 26, .002), (X, 0, .484))), NGOC), son(T(xf(vanh(.044, .0055, 30, 8), (X, 0, .556))), DONG), son(T(xf(tien([(.030, 0), (.030, .004)], 24), (X, 0, .5645))), LUA, 'sang'), son(T(TAYL.giap(.300, .345, 100, -90, .010, .020, .004, b=.005)), NGOC), son(T(TAYL.giap(.475, .540, 100, 90, .012, .016, .004, b=.005)), NGA)]
    for a in (0, 120, 240): L.append(son(T(xf(ong(cong([(.042, 0, .515), (.060, 0, .560), (.052, 0, .610), (.030, 0, .640)], 5), noi([(.010, .012), (.012, .014), (.009, .011), (.0015, .0015)], 16), 8, (0, 1, 0)), (X, 0, 0), (0, 0, a+180))), DONG))
    RA.append(lat(gop(L, 'x'))); RA[-1].name = RA[-1].data.name = f'giap_cangP_{len(RA)}'
    # chân
    g = lambda o, m=NGA, **k: son(o, m, **k)
    them('duiT', [g(CHANL.giap(.60, .80, lambda v: 78+14*v, 24, .006, .016, .014, .012, 16, b=.005), NGOC, lo=.8, hi=1.1), g(CHANL.giap(.640, .785, lambda v: 10+14*v, 14, .030, .010, .008, b=.003), NGA)], True)
    them('chanT', [g(CHANL.giap(.475, .575, lambda v: 66-24*v, 0, .016, .020, .022, .010, b=.006), NGA), g(CHANL.giap(.495, .560, 15, 0, .042, .012, .008, b=.004), DONG)], True)
    them('chanT', [g(CHANL.giap(.135, .455, lambda v: 92+18*v, 0, .006, .018, .020, -.010, 18, b=.005), NGOC, lo=.8, hi=1.1), g(CHANL.giap(.15, .445, lambda v: 10+16*v, 0, .034, .012, .012, b=.004), NGA), son(CHANL.giap(.22, .40, 4, 46, .026, .005, b=.001), NLG, 'sang')], True)
    them('chanT', [g(CHANL.giap(.20, .43, lambda v: 66, 180, .006, .014, .008, b=.005), NGOCD), son(la(vay(.065, .17, .012), Vector((.118, .085, .30)), (0, .8, 1)), DONG)], True)
    U = Than([(.0, .058, .140, .118, -.040), (.030, .062, .146, .118, -.040), (.055, .060, .132, .118, -.036), (.085, .056, .098, .118, -.016), (.125, .058, .070, .118, .008), (.150, .060, .070, .118, .012)])
    B = [g(U.luoi(28, 12), '', chon=lambda p, c: TOI if p.center.z < .028 else NGOC), son(U.giap(.138, .156, 178, 0, .002, .010, 0, 0, 32, 2, .003), DONG)]
    for k in (-1, 0, 1): B.append(g(ong(cong([(.118+.030*k, -.150, .040), (.118+.036*k, -.195, .036), (.118+.038*k, -.222, .008)], 5), noi([(.014, .013), (.011, .011), (.002, .002)], 11), 8), DONG))
    them('bchanT', B, True)

def mu():
    """mũ hở mặt: hàm trên của rồng làm vành mũ, kính chữ nhật của thầy thành kính năng lượng"""
    nT, nR = 64, 18
    def vo(off, r0, r1, t, mau, b=.004):
        bm = bmesh.new(); G = [[], []]
        for j in range(nR+1):
            a, c = [], []
            for i in range(nT):
                th = i*TAU/nT; ro = math.radians(r0(th)+(r1(th)-r0(th))*j/nR); d = Vector((math.cos(th)*math.sin(ro), -math.cos(ro), math.sin(th)*math.sin(ro))); a.append(bm.verts.new(mat_dau(d, off))); c.append(bm.verts.new(mat_dau(d, off+t)))
            G[0].append(a); G[1].append(c)
        for j in range(nR):
            for i in range(nT): k = (i+1) % nT; bm.faces.new((G[1][j][i], G[1][j][k], G[1][j+1][k], G[1][j+1][i])); bm.faces.new((G[0][j][i], G[0][j+1][i], G[0][j+1][k], G[0][j][k]))
        for j in (0, nR):
            for i in range(nT): k = (i+1) % nT; bm.faces.new((G[0][j][i], G[0][j][k], G[1][j][k], G[1][j][i]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); return son(mk(vat(bm, b, 50)), mau, lo=.8, hi=1.1, muot=50)
    def noi_goc(K):
        def f(th):
            a = abs((math.degrees(th)-90+180) % 360-180)         # 0: đỉnh, 90: hai bên, 180: cằm
            for (p, q), (r, t) in zip(K, K[1:]):
                if a <= r: return q+(t-q)*(a-p)/(r-p)
            return K[-1][1]
        return f
    mo = noi_goc([(0, 30), (30, 36), (55, 50), (76, 59), (98, 56), (125, 48), (152, 42), (180, 45)]); sau = noi_goc([(0, 180), (112, 180), (124, 140), (145, 104), (180, 92)]); vien_ = lambda th: mo(th)+6.5
    them('dau', [vo(.014, mo, sau, .012, NGOC), vo(.024, mo, lambda th: mo(th)+3.6, .009, DONG, .003)])
    # sống mũ là mõm rồng
    Z = lambda z: CZ+z; mom = cong([(0, .080, Z(.170)), (0, -.010, Z(.188)), (0, -.080, Z(.166)), (0, -.132, Z(.124)), (0, -.172, Z(.098)), (0, -.196, Z(.080))], 6); n = len(mom)
    L = [son(ong(mom, noi([(.010, .008), (.034, .018), (.052, .024), (.046, .022), (.032, .016), (.013, .008)], n), 16, p=2.8), NGOC, lo=.85, hi=1.15), son(ong([p+Vector((0, -.004, .016)) for p in mom[4:-5]], noi([(.004, .008), (.014, .012), (.006, .008)], n-9), 10, p=3), NGA)]
    for s in (1, -1):
        L += [son(ong(cong([(s*.036, -.074, Z(.186)), (s*.049, -.102, Z(.163)), (s*.040, -.134, Z(.134))], 5), noi([(.004, .006), (.010, .015), (.002, .003)], 11), 8), LUA, 'sang'), son(ong(cong([(s*.026, -.048, Z(.204)), (s*.050, -.094, Z(.183)), (s*.036, -.146, Z(.140))], 5), noi([(.006, .005), (.010, .009), (.002, .002)], 11), 8), DONG)]
        for k in range(3): L.append(son(xf(tien([(.0055, 0), (.0034, -.011), (.0005, -.021 if k else -.027)], 8), (s*(.013+.008*k), -.182+.019*k, Z(.080+.009*k))), '#fffaf0'))
        # lưỡi má ôm dọc hàm, chĩa về phía cằm
        Q = []
        for k in range(13): u = k/12; th = math.radians(14-92*u); ro = math.radians(84-27*u); Q.append(mat_dau(Vector((math.cos(th)*math.sin(ro)*s, -math.cos(ro), math.sin(th)*math.sin(ro))), .034))
        L.append(son(ong(Q, noi([(.010, .004), (.011, .022), (.011, .020), (.009, .012), (.003, .003)], 13), 10, (s, 0, 0), p=3), NGA))
    them('dau', L); GAY = Than([(1.49, .082, .086, 0, .030), (1.56, .104, .108, 0, .022), (1.62, .118, .124, 0, .016), (1.68, .122, .130, 0, .014)])
    them('dau', [son(GAY.giap(1.585, 1.675, 88, 180, .004, .012, .004, .010, 16, b=.004), NGOCD), son(GAY.giap(1.520, 1.600, 84, 180, .012, .012, .006, .010, 16, b=.004), NGOC), son(GAY.giap(1.512, 1.528, 84, 180, .018, .012, .004, .010, 16, 2, b=.003), DONG)])
    sung = cong([(.066, -.050, Z(.150)), (.104, .030, Z(.200)), (.138, .130, Z(.228)), (.158, .240, Z(.286)), (.150, .320, Z(.380))], 7); them('dau', [son(ong(sung, noi([(.024, .022), (.022, .020), (.017, .016), (.010, .010), (.0015, .0015)], len(sung)), 12), DONG, lo=.8, hi=1.15)]+[son(ong([sung[i]-(sung[i+1]-sung[i]).normalized()*.005, sung[i]+(sung[i+1]-sung[i]).normalized()*.005], .0255-.0009*i, 14), DONGD) for i in (4, 8, 12)]); RA.append(guong(RA[-1], f'giap_dau_{len(RA)}')); RA[-1].data.name = RA[-1].name
    vy = []
    for k in range(3): vy.append(son(la(vay(.062-.008*k, .20-.035*k, .010), Vector((.130, .010+.010*k, Z(.018-.026*k))), (.22, 1, .62-.50*k)), (NGA, NGOC, DONG)[k]))
    vy.append(son(xf(tien([(.030, 0), (.034, .005), (.030, .012), (.018, .016)], 24, .002), (.128, .004, Z(-.006)), (0, 90, 0)), DONG)); vy.append(son(xf(tien([(.014, .012), (.012, .019)], 18), (.128, .004, Z(-.006)), (0, 90, 0)), NLG, 'sang')); them('dau', vy); RA.append(guong(RA[-1], f'giap_dau_{len(RA)}')); RA[-1].data.name = RA[-1].name
    k = []; tr = []
    for s in (1, -1):
        P = A.vong_kinh(s, -.010, 1.16); k.append(son(ong(P, [(.0030, .0042)]*20, 8, (0, 1, 0), True), NLG, 'sang')); bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in P]); tr.append(son(mk(bm), NLG, 'kinh', muot=0))
        k.append(son(ong([(s*.083, -.137, CZ+.012), (s*.104, -.118, CZ+.016), (s*.126, -.060, CZ+.016), (s*.130, -.012, CZ+.004)], [(.0035, .009)]*4, 8), TOI))
    k.append(son(ong([(-.008, -.149, CZ+.010), (0, -.152, CZ+.013), (.008, -.149, CZ+.010)], .0038, 8), NLG, 'sang')); them('dau', k+tr)

def dung(arm):
    RA.clear(); d = gan(do_lot(), arm); than_giap(); chi(); mu(); return [d]+RA
