"""Long Xa: rồng máy hai bánh, chạy bằng khí nén. Đầu hướng -Y. Vật tách rời: than_rong, ham, banh_truoc, banh_sau."""
from khoi import *
from giap import la
NGOC, NGOCD, NGA, TOI, TOIS, LUA = '#17998a', '#0c5660', '#f7efdd', '#191a38', '#2c3266', '#ff9a3c'
DONG, DONGD, NLG, THEP = '#e8a94e', '#b86a3a', '#5ef0e0', '#8f97b5'
BT, BS, R = Vector((0, -.98, .37)), Vector((0, .88, .40)), .37

def vay(w, h, t=.02, b=.006): return xf(tam([(-w/2, 0), (w/2, 0), (w*.40, h*.5), (0, h), (-w*.40, h*.5)], t, b), (0, t/2, 0), (90, 0, 0))
def banh(r, w):
    X = lambda o: xf(o, (0, 0, 0), (0, 90, 0)); O = [son(X(vanh(r-.075, .075, 56, 14, (1, w/.15))), '#1a1a2c', muot=50)]
    for i in range(22): a = i*TAU/22; O.append(son(xf(hop(w*.82, .030, .020, .005, seg=1), (0, math.cos(a)*(r-.006), math.sin(a)*(r-.006)), (math.degrees(a)-90, 0, 0)), TOIS))
    for s in (1, -1): O += [son(xf(X(vanh(r-.145, .012, 48, 8)), (s*w*.42, 0, 0)), NLG, 'sang'), son(xf(X(tien([(.085, -.02), (.092, 0), (.060, .03), (.030, .045)] if s > 0 else [(.030, -.045), (.060, -.03), (.092, 0), (.085, .02)], 28, .003)), (s*w*.40, 0, 0)), DONG)]
    O.append(son(X(tien([(r-.135, -w*.36), (r-.125, 0), (r-.135, w*.36)], 48)), DONGD))
    for i in range(6): a = i*TAU/6; O.append(son(ong([(0, math.cos(a)*.07, math.sin(a)*.07), (0, math.cos(a+.25)*(r-.14), math.sin(a+.25)*(r-.14))], [(.030, .026), (.044, .018)], 8, (1, 0, 0)), NGA))
    return O

def dung():
    O = []; f = lambda o, m=NGOC, **k: O.append(son(o, m, **k)); G = lambda o: (O.append(o), O.append(guong(o)))
    # sống lưng: đuôi -> yên -> bình -> cổ -> đầu
    P = cong([(0, 1.86, 1.40), (0, 1.62, 1.18), (0, 1.30, 1.00), (0, .95, .90), (0, .55, .80), (0, .20, .79), (0, -.18, .90), (0, -.52, 1.06), (0, -.80, 1.24), (0, -1.02, 1.36)], 8); n = len(P)
    r = noi([(.016, .016), (.055, .060), (.105, .100), (.155, .130), (.170, .120), (.175, .125), (.235, .190), (.205, .185), (.165, .155), (.140, .120)], n); f(ong(P, r, 20, p=2.4), NGOC, lo=.75, hi=1.12)
    f(ong([p-Vector((0, 0, r[i][1]*.62)) for i, p in enumerate(P)][10:-6], [(a*.80, b*.55) for a, b in r][10:-6], 16, p=2.6), NGA)
    for i in range(6, n-4, 4):      # gai lưng, chừa chỗ ngồi
        if .02 < P[i].y < .82: continue
        t = (P[i+1]-P[i-1]).normalized(); h = .10+.10*min(1, r[i][1]/.12); o = vay(.12, h, .018); xf(o, m=Matrix.Translation(P[i]+Vector((0, 0, r[i][1]*.72))) @ Matrix.Rotation(math.radians(38), 4, 'X') @ Matrix.Rotation(math.pi/2, 4, 'Z')); O.append(son(o, LUA if i % 8 else DONG))
    for k in range(7):      # hàng vảy hai bên cổ và sườn
        i = min(range(n), key=lambda q: abs(P[q].y-(-.82+.17*k))); G(son(la(vay(.19, .25, .016), P[i]+Vector((r[i][0]*.93, -.05, .035)), (.16, 1, -.10), (1, 0, .25)), (NGOCD, NGA)[k % 2], lo=.9, hi=1.1))
    # yếm giáp hai bên ôm động cơ
    for p, d, w, h, m in (((.205, -.60, 1.00), (.10, 1, -.52), .34, .92, NGOC), ((.232, -.50, .90), (.08, 1, -.50), .20, .66, NGA), ((.215, -.46, .74), (.06, 1, -.34), .22, .62, NGOCD), ((.175, .42, .80), (.16, 1, .28), .26, .74, NGOC), ((.195, .52, .80), (.16, 1, .30), .14, .50, DONG)): G(son(la(vay(w, h, .026, .008), p, d, (1, 0, .18)), m, lo=.85, hi=1.12))
    G(son(ong([(.262, -.40, .905), (.268, -.10, .760), (.262, .12, .655)], .010, 8), NLG, 'sang'))
    # yên
    f(ong(cong([(0, .86, .965), (0, .62, .925), (0, .34, .905), (0, .10, .960)], 5), noi([(.09, .022), (.135, .034), (.125, .034), (.07, .020)], 16), 16, p=3), '#2a2233')
    # đuôi lửa và ống xả
    for s in (1, -1):
        for k in range(2):
            Q = cong([(s*.13, .16, .50-.10*k), (s*.225, .42, .42-.08*k), (s*.245, .85, .50-.02*k), (s*.275, 1.28, .74-.06*k)], 7); f(ong(Q, noi([.034, .040, .046, .060], len(Q)), 16), DONG if k else DONGD); d = (Q[-1]-Q[-2]).normalized()
            f(ong([Q[-1]-d*.02, Q[-1]+d*.03], [.068, .072], 18), TOI); O.append(son(ong([Q[-1]+d*.026, Q[-1]+d*.034], .054, 18), LUA, 'sang'))
    for k in range(3): o = vay(.30-.06*k, .52-.10*k, .020); xf(o, m=Matrix.Translation((0, 1.80-.10*k, 1.36-.08*k)) @ Matrix.Rotation(math.radians(-52+24*k), 4, 'X') @ Matrix.Rotation(math.pi/2, 4, 'Z')); O.append(son(o, (LUA, DONG, NGA)[k]))
    # động cơ chữ V: hai xi-lanh thuỷ tinh, pít-tông thấy được
    f(xf(hop(.26, .42, .22, .05, seg=3), (0, -.02, .40)), TOIS); f(xf(tien([(.12, -.16), (.135, -.15), (.135, .15), (.12, .16)], 28, .006), (0, .02, .38), (0, 90, 0)), THEP)
    for s in (1, -1): f(xf(tien([(.085, 0), (.095, .010), (.070, .024)], 26, .004), (s*.155, .02, .38), (0, s*90, 0)), DONG); O.append(son(xf(vanh(.060, .007, 30, 8), (s*.182, .02, .38), (0, 90, 0)), NLG, 'sang'))
    for y, a in ((-.13, 28), (.13, -24)):
        T = lambda o: xf(o, (0, y*.55, .48), (a, 0, 0))
        f(T(tien([(.100, 0), (.100, .03)], 26, .004)), THEP); f(T(tien([(.100, .25), (.105, .26), (.095, .31), (.050, .33)], 26, .004)), DONG); O.append(son(T(tien([(.072, .03), (.072, .25)], 24)), NLG, 'sang', muot=60)); f(T(tien([(.078, .12), (.078, .155)], 24, .004)), NGA)
        for k in range(4): b = k*TAU/4+.78; f(T(ong([(math.cos(b)*.092, math.sin(b)*.092, .02), (math.cos(b)*.092, math.sin(b)*.092, .26)], .010, 8)), THEP)
    # càng trước, càng sau, chắn bùn
    for s in (1, -1):
        f(ong(cong([(s*.10, -.70, 1.10), (s*.135, -.82, .80), (s*.130, BT.y, BT.z)], 6), noi([.042, .036, .034], 13), 12), THEP); f(ong([(s*.128, -.80, .82), (s*.132, -.90, .60)], [.050, .046], 14), DONG); f(ong(cong([(s*.10, .20, .42), (s*.140, .55, .46), (s*.130, BS.y, BS.z)], 6), noi([(.040, .055), (.034, .050), (.040, .040)], 13), 12), NGA)
        f(xf(tien([(.05, 0), (.045, .03)], 18, .004), (s*.13, BT.y, BT.z), (0, s*90, 0)), DONG); f(xf(tien([(.05, 0), (.045, .03)], 18, .004), (s*.13, BS.y, BS.z), (0, s*90, 0)), DONG)
        # tay lái và gác chân
        f(ong(cong([(s*.06, -.46, 1.17), (s*.20, -.40, 1.26), (s*.335, -.28, 1.235)], 6), .016, 10), TOIS); f(ong([(s*.262, -.335, 1.252), (s*.350, -.268, 1.232)], .023, 12), '#2a2233'); O.append(son(xf(vanh(.024, .005, 18, 8), (s*.262, -.335, 1.252), (90, 0, s*52)), NLG, 'sang'))
        f(ong([(s*.12, .22, .36), (s*.29, .22, .36)], .018, 10), THEP)
    for c, r0, a0, a1 in ((BT, R+.045, 20, 130), (BS, R+.05, 35, 120)):
        bm = bmesh.new(); L = [[], []]; m = 14
        for j in range(m+1):
            a = math.radians(a0+(a1-a0)*j/m); w = .105*math.sin(math.pi*(.18+.64*j/m)); rows = ([], [])
            for i in range(7): u = i/3-1; rr = r0-.045*u*u; q = Vector((u*w, -math.cos(a)*rr, math.sin(a)*rr))+c; rows[0].append(bm.verts.new(q)); rows[1].append(bm.verts.new(q+Vector((0, -math.cos(a), math.sin(a)))*.018))
            L[0].append(rows[0]); L[1].append(rows[1])
        O.append(son(khep(bm, L, 6, m, .005), NGOC if c is BT else NGOCD))
    # đầu rồng (dựng cỡ 1 rồi phóng 1,35 quanh gáy)
    h0 = len(O); GOC, TO = Vector((0, -.98, 1.34)), 1.35
    D = cong([(0, -.92, 1.36), (0, -1.08, 1.405), (0, -1.26, 1.375), (0, -1.44, 1.315), (0, -1.60, 1.270), (0, -1.68, 1.245)], 6); m = len(D); rd = noi([(.130, .105), (.158, .108), (.135, .088), (.098, .062), (.082, .052), (.040, .028)], m)
    f(ong(D, rd, 20, p=2.5), NGOC, lo=.8, hi=1.12); f(ong([p+Vector((0, 0, rd[i][1]*.78)) for i, p in enumerate(D)][4:-3], noi([(.045, .022), (.052, .026), (.036, .022), (.030, .018)], m-7), 12, p=3), NGA)
    for s in (1, -1):
        f(ong(cong([(s*.085, -1.00, 1.50), (s*.145, -1.16, 1.475), (s*.120, -1.34, 1.405)], 5), noi([(.016, .018), (.030, .026), (.008, .008)], 11), 10), DONG)                       # gờ mày
        O.append(son(ong(cong([(s*.130, -1.10, 1.425), (s*.148, -1.19, 1.422), (s*.122, -1.29, 1.390)], 5), noi([(.006, .010), (.014, .022), (.003, .004)], 11), 10), LUA, 'sang'))     # mắt
        f(xf(vanh(.017, .009, 16, 8), (s*.040, -1.640, 1.298), (62, 0, s*28)), NGOCD)
        S_ = cong([(s*.085, -.98, 1.47), (s*.150, -.78, 1.60), (s*.205, -.52, 1.66), (s*.225, -.26, 1.76), (s*.205, -.10, 1.90)], 7); f(ong(S_, noi([.040, .036, .028, .017, .002], len(S_)), 14), DONG, lo=.8, hi=1.15)                                    # sừng
        B_ = S_[12]; f(ong(cong([B_, B_+Vector((s*.07, .04, .09)), B_+Vector((s*.09, .12, .19))], 5), noi([.020, .014, .002], 11), 10), DONG)
        for k in range(4): f(xf(vay(.085-.008*k, .28-.035*k, .016), (s*(.135-.004*k), -.96+.025*k, 1.42-.055*k), (-62-10*k, 0, s*-30)), (LUA, NGA, NGOCD, DONG)[k])                                            # bờm
        f(ong(cong([(s*.066, -1.62, 1.265), (s*.165, -1.70, 1.23), (s*.260, -1.52, 1.30), (s*.330, -1.22, 1.24), (s*.40, -1.0, 1.32)], 7), noi([.013, .011, .008, .005, .0015], 29), 8), NGA)                      # râu
        for k in range(6): y = -1.63+.065*k; f(xf(tien([(.013, 0), (.008, -.026), (.001, -.052 if k else -.075)], 8), (s*(.060+.012*k), y, 1.225+.010*k)), '#fffaf0')
    for o in O[h0:]: xf(o, GOC-GOC*TO, s=TO)
    than = gop(O, 'than_rong')
    J = []; g = lambda o, m=NGA, **k: J.append(son(o, m, **k)); B = Vector((0, -1.02, 1.30)); H = cong([(0, 0, 0), (0, -.18, -.045), (0, -.38, -.075), (0, -.56, -.080)], 6); g(ong(H, noi([(.095, .040), (.100, .036), (.078, .028), (.045, .020)], len(H)), 16, p=2.6), NGOCD); g(ong([p+Vector((0, 0, .020)) for p in H[2:-2]], noi([(.070, .016), (.030, .010)], len(H)-4), 12), '#c8442f')
    for s in (1, -1):
        for k in range(5): g(xf(tien([(.011, 0), (.006, .022), (.001, .046)], 8), (s*(.042+.010*k), -.53+.075*k, -.062+.008*k)), '#fffaf0')
    for k in range(3): g(xf(vay(.05, .13, .012), (0, -.50+.06*k, -.095), (150, 0, 0)), DONG)
    J.append(son(xf(tien([(.034, 0), (.040, .03), (.040, .16), (.030, .17)], 20, .003), (0, -.18, .020), (88, 0, 0)), THEP)); J.append(son(xf(tien([(.028, .165), (.028, .174)], 20), (0, -.18, .020), (88, 0, 0)), NLG, 'sang')); ham = gop(J, 'ham'); xf(ham, s=TO); ham.location = GOC+(B-GOC)*TO
    bt = gop(banh(R, .17), 'banh_truoc'); bt.location = BT; bs = gop(banh(R+.03, .21), 'banh_sau'); bs.location = BS; return [than, ham, bt, bs]
