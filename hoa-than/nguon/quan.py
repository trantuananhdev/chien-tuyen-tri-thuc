"""Quân Tộc Nén: 4 quân chibi (Đỡ đòn, Tấn công, Hỗ trợ, Lính thường). Mặt hướng -Y, chân ở Z=0.
Khung xương chung: hong, than, dau, canh/cang T-P (tay), dui/chan T-P (chân). Mỗi bộ phận là khối cứng gắn một xương."""
from khoi import *
ORG, ORGD, BRS, BRSD = '#f08a2e', '#c4601c', '#eab04f', '#b86a3a'
NAV, NAVL, CRM, STL, STLD, SKN, DRK = '#2b3460', '#43539a', '#f7efdd', '#9aa3c2', '#5d6487', '#f2bf98', '#191a38'
PHU = None
GLO, CYN, QUAN = '#ffb050', '#5ef0e0', '#34364f'

def xuong(P):
    zh, zt, zc, hx, ll, sl = P['zh'], P['zt'], P['zc'], P['hx'], P['ll'], P['sl']
    B = [('hong', (0, 0, zh), (0, 0, zh+.06), None), ('than', (0, 0, zh+.06), (0, 0, zt), 'hong'), ('dau', (0, 0, zt), (0, 0, zc+.22), 'than')]
    for s, n in ((1, 'T'), (-1, 'P')):
        a, b, c = [Vector(v) for v in P['tay'+n]]
        B += [('canh'+n, a, b, 'than'), ('cang'+n, b, c, 'canh'+n), ('dui'+n, (s*hx, 0, zh), (s*hx, 0, zh-ll), 'hong'), ('chan'+n, (s*hx, 0, zh-ll), (s*hx, 0, zh-ll-sl), 'dui'+n)]
    return khung(P['ten'], B+P.get('them', []))
class Quan:
    def __init__(s, P): s.P = P; s.R = {}
    def them(s, bone, *o, ten=None): s.R.setdefault(ten or bone, (bone, []))[1].extend(o)
    def xong(s):
        arm = xuong(s.P); ds = [arm]
        for ten, (b, objs) in s.R.items(): ds.append(gan(gop([da(o, b) for o in objs], ten), arm))
        return ds

def anel(T, z, r, mau, off=.012):
    rx, ry = T.at(z)[:2]; return son(xf(vanh(rx+off, r, 36, 8), (0, 0, z), s=(1, (ry+off)/(rx+off), 1)), mau)
def nguoi(q, sec, quan, giay, ao_tay, tay_da, ra, rl, ao=NAV):
    P = q.P; zh, ll, sl, hx = P['zh'], P['ll'], P['sl'], P['hx']; gz = zh-ll-sl; T = Than(sec)
    q.them('than', son(T.luoi(32, 20), ao, lo=.86, hi=1.06)); q.them('hong', son(xf(cau(hx*1.7, (1, .9, .8), 14), (0, 0, zh)), quan))
    for s, n in ((1, 'T'), (-1, 'P')):
        q.them('dui'+n, son(ong([(s*hx, 0, zh), (s*hx, 0, zh-ll)], [rl*1.2, rl], 10), quan), son(xf(cau(rl*1.04, n=12), (s*hx, 0, zh-ll)), quan))
        q.them('chan'+n, son(ong([(s*hx, 0, zh-ll), (s*hx, 0, gz+rl)], [rl, rl*.96], 10), quan), son(xf(cau(rl*1.75, (1, 1.45, .8), 16), (s*hx, -rl*.65, gz+rl*1.15)), giay),
                 son(xf(hop(rl*2.3, rl*3.6, rl*.4, .006), (s*hx, -rl*.7, gz+rl*.2)), giay), son(xf(cau(rl*1.2, (1, .9, .55), 12), (s*hx, -rl*1.75, gz+rl*.75)), CRM))
        a, b, c = [Vector(v) for v in P['tay'+n]]
        q.them('canh'+n, son(ong([a, b], [ra*1.2, ra*1.05], 10), ao_tay), son(xf(cau(ra*1.25, n=12), a), ao_tay), son(xf(cau(ra*1.1, n=12), b), ao_tay))
        q.them('cang'+n, son(ong([b, c], [ra*1.05, ra*.95], 10), tay_da), son(xf(cau(ra*1.25, (1, 1, 1.05), 12), c), tay_da))
    return T
def mat(q, da_, tam='vui', may_=True):
    P = q.P; zc, R = P['zc'], P['R']; O = [son(xf(cau(R, (1, .96, .94), 28), (0, 0, zc)), da_, muot=180)]
    fy = lambda x, dz: -R*.96*math.sqrt(max(.02, 1-(x/R)**2-(dz/(R*.94))**2))
    pt = lambda x, dz, o=.0: Vector((x, fy(x, dz)-o, zc+dz))
    for s in (1, -1):
        p = pt(s*R*.40, -R*.02, R*.02); O.append(son(xf(cau(R*.15, (.72, .38, 1.12), 14), p, (0, s*8, 0)), DRK, muot=180)); O.append(son(xf(cau(R*.05, (1, .6, 1), 8), p+Vector((s*R*.035, -R*.03, R*.07))), '#ffffff', muot=180))
        O.append(son(xf(cau(R*.16, (1, .35, .7), 10), pt(s*R*.66, -R*.20, R*.005)), '#f0877c', muot=180))
        O.append(son(xf(cau(R*.2, (.5, .7, 1), 10), (s*R*.97, 0, zc-R*.05)), da_, muot=180))
        if may_:
            y = [(.64, .30), (.40, .35), (.16, .31)] if tam == 'vui' else [(.64, .36), (.40, .27), (.14, .22)] if tam == 'ngau' else [(.62, .30), (.40, .32), (.16, .30)]
            O.append(son(ong([pt(s*R*x, R*z, R*.01) for x, z in y], R*.032, 6), DRK, muot=60))
    O.append(son(xf(cau(R*.055, n=10), pt(0, -R*.17, R*.03)), '#e29c78', muot=180))
    xs = [R*(-.2+.4*i/10) for i in range(11)]
    O.append(son(ong([pt(x, -R*(.42-(.09 if tam == 'vui' else .0)*(x/(R*.2))**2) if tam != 'hep' else -R*.42, R*.01) for x in xs], R*.022, 6), '#6b2f2c', muot=60))
    return O
def mu(zc, Rh, lat0, mau, dz=0, n=36, sy=1.0):
    prof = [(Rh*math.cos(math.radians(l)), Rh*math.sin(math.radians(l))) for l in range(int(lat0), 91, 6)]
    return son(xf(tien(prof, n, .002), (0, 0, zc+dz), s=(1, sy, 1)), mau, lo=.86, hi=1.12, muot=60)
def sao(q, zc, zb, bone='than'):
    if PHU: PHU(q, zc, q.P['R'])
    pl = lambda w, h: tam([(-w/2, 0), (w/2, 0), (w*.36, h*.6), (0, h), (-w*.36, h*.6)], .014, .003)
    for k, g in enumerate((-26, 26, -52, 52)):
        q.them('than', son(xf(pl(.10, .34-.06*(k//2)), (math.sin(math.radians(g))*.03, .24, zb), (90, 0, g)), BRS, lo=.9, hi=1.1), ten='sao2')
    q.them('dau', son(xf(vanh(.25, .012, 44, 8), (0, 0, zc+.42)), GLO, 'sang'), *[son(xf(cau(.03, n=8), (math.cos(i*TAU/6)*.25, math.sin(i*TAU/6)*.25, zc+.42)), CRM, 'sang') for i in range(6)], ten='sao3')

# ---------------- Đỡ đòn: Pít-tông Khiên ----------------
def nen_do():
    P = dict(ten='nen_do', zh=.34, zt=.80, zc=.98, hx=.125, ll=.17, sl=.17, R=.21, tayT=((.33, 0, .74), (.38, -.03, .55), (.36, -.15, .44)), tayP=((-.33, 0, .74), (-.39, -.02, .55), (-.37, -.12, .45)))
    q = Quan(P); T = nguoi(q, [(.30, .20, .16), (.40, .28, .20), (.52, .31, .21), (.67, .31, .21), (.77, .25, .17), (.83, .12, .11)], QUAN, '#3b3d5a', STLD, STL, .075, .08)
    q.them('than', son(T.giap(.47, .80, lambda v: 48-14*v, 0, .006, .03, .02, -.012, 12, 8, .009), ORG, lo=.85, hi=1.1), son(T.giap(.50, .78, lambda v: 40-8*v, 180, .006, .03, .01, -.01, 12, 6, .008), ORGD), anel(T, .47, .022, BRS))
    dial = lambda y, z, k=1: xf(tien([(.06*k, 0), (.064*k, .004), (.064*k, .016), (.054*k, .024)], 24, .002), (0, y, z), (90, 0, 0))
    q.them('than', son(dial(-.205, .62), BRS), son(xf(tien([(.046, .022), (.046, .027)], 24), (0, -.205, .62), (90, 0, 0)), GLO, 'sang', muot=30))
    for s, n in ((1, 'T'), (-1, 'P')):
        q.them('canh'+n, son(xf(cau(.135, (1, 1.05, .8), 18), (s*.32, 0, .80)), ORG, lo=.88), son(xf(vanh(.12, .015, 28, 8), (s*.32, 0, .835), (0, s*12, 0)), BRS), son(xf(tien([(.045, 0), (.0, .08)], 10), (s*.33, 0, .89)), BRS))
    sh = (.40, -.22, .60)      # khiên tháp tròn kiểu pít-tông
    q.them('cangT', son(xf(tien([(.05, 0), (.28, 0), (.32, .02), (.32, .06), (.28, .08), (.14, .11), (.06, .14)], 40, .004), sh, (90, 0, 0)), ORG, lo=.82, hi=1.1), son(xf(vanh(.31, .018, 44, 8), (sh[0], sh[1]-.04, sh[2]), (90, 0, 0)), BRS),
           son(xf(tien([(.075, .13), (.08, .14), (.08, .165), (.066, .18)], 24, .002), sh, (90, 0, 0)), BRS), son(xf(tien([(.058, .175), (.058, .182)], 24), sh, (90, 0, 0)), GLO, 'sang', muot=30),
           *[son(xf(cau(.02, n=8), (sh[0]+math.cos(i*TAU/8)*.22, sh[1]-.075, sh[2]+math.sin(i*TAU/8)*.22)), BRS) for i in range(8)],
           son(xf(ong([(0, 0, 0), (0, .17, 0)], .05, 14), (sh[0], sh[1], sh[2])), STLD), son(xf(ong([(0, 0, 0), (0, .12, 0)], .02, 8), (sh[0], sh[1]+.17, sh[2])), BRS))
    h = (-.37, -.12, .45)       # chày pít-tông
    q.them('cangP', son(ong([(h[0], h[1], h[2]-.14), (h[0], h[1], .92)], .024, 10), BRSD), son(xf(tien([(.075, -.15), (.082, -.13), (.082, .13), (.075, .15)], 24, .004), (h[0], h[1], .96), (0, 90, 0)), STL),
           *[son(xf(vanh(.082, .014, 24, 8), (h[0]+x, h[1], .96), (0, 90, 0)), BRS) for x in (-.12, 0, .12)], son(xf(tien([(.05, 0), (.052, .01)], 20), (h[0]+.15, h[1], .96), (0, 90, 0)), GLO, 'sang'), son(xf(tien([(.05, 0), (.05, .02)], 8), (h[0]-.16, h[1], .96), (0, -90, 0)), BRSD))
    zc = P['zc']; O = mat(q, SKN, 'ngau', False); q.them('dau', *O)
    q.them('dau', mu(zc, .25, 22, ORG, .01), son(xf(vanh(.232, .016, 40, 8), (0, 0, zc+.09), s=(1, .96, 1)), BRS), son(xf(hop(.034, .02, .13, .004), (0, -.222, zc+.075)), BRS),
           son(xf(tien([(.048, 0), (.054, .02), (.044, .06)], 16, .002), (0, 0, zc+.255)), BRS), son(xf(tien([(.034, .06), (.034, .066)], 16), (0, 0, zc+.255)), GLO, 'sang'),
           *[son(xf(hop(.05, .035, .14, .006), (s*.205, -.03, zc-.045), (0, 0, s*-8)), ORGD) for s in (1, -1)])
    for s in (1, -1): q.them('dau', son(ong(cong([(s*.052, -.212, zc+.10), (s*.095, -.205, zc+.055), (s*.14, -.18, zc+.02)], 4), P['R']*.03, 6), DRK, muot=60))
    sao(q, zc, .66); return q.xong()

# ---------------- Tấn công: Xạ thủ Nén ----------------
def nen_tan():
    P = dict(ten='nen_tan', zh=.40, zt=.82, zc=1.04, hx=.095, ll=.2, sl=.2, R=.2, tayT=((.19, 0, .76), (.25, -.12, .62), (.06, -.34, .66)), tayP=((-.19, 0, .76), (-.25, -.12, .62), (-.07, -.26, .66)))
    q = Quan(P); T = nguoi(q, [(.34, .15, .12), (.42, .20, .14), (.56, .19, .14), (.70, .20, .15), (.79, .17, .13), (.83, .10, .09)], QUAN, '#43395a', NAV, '#e8d4b8', .062, .068, ao=NAV)
    q.them('than', son(T.giap(.48, .80, lambda v: 40-8*v, 0, .006, .024, .018, -.01, 12, 8, .007), ORG, lo=.85, hi=1.1), anel(T, .44, .02, BRSD), son(ong(cong([(.12, -.165, .79), (0, -.17, .65), (-.13, -.165, .50)], 5), .018, 8), BRSD, muot=60))
    for i in range(4): t = .15+i*.22; q.them('than', son(xf(tien([(.021, -.03), (.021, .03)], 12, .003), (.12-.25*t, -.178+.0*t, .79-.29*t), (0, 0, 0)), STL), son(xf(tien([(.0215, .03), (.0215, .038)], 12), (.12-.25*t, -.178, .79-.29*t)), GLO, 'sang'))
    for s in (1, -1):
        q.them('than', son(xf(tien([(.07, 0), (.08, .02), (.08, .34), (.07, .38)], 20, .004), (s*.08, .19, .52)), STL, lo=.82, hi=1.1), son(xf(tien([(.082, .10), (.082, .15)], 20), (s*.08, .19, .52)), GLO, 'sang'), son(xf(tien([(.03, 0), (.036, .03)], 12), (s*.08, .19, .90)), BRS), son(xf(vanh(.08, .012, 24, 8), (s*.08, .19, .66)), BRSD))
    q.them('than', son(ong(cong([(.08, .19, .93), (.16, .13, .94), (.18, -.08, .88), (.12, -.28, .74), (.04, -.30, .62)], 6), .014, 8), BRSD, muot=60), anel(T, .83, .035, ORG), son(ong(cong([(.08, .12, .84), (.12, .20, .66), (.14, .24, .48)], 5), .04, 8), ORG))
    q.them('cangP', son(xf(hop(.09, .48, .11, .012), (0, -.16, .68)), ORG, lo=.85), son(ong([(0, -.38, .69), (0, -.76, .69)], .028, 10), STL), son(xf(tien([(.03, 0), (.052, .02), (.056, .06), (.04, .09)], 18, .003), (0, -.76, .69), (90, 0, 0)), BRS), son(xf(tien([(.043, .07), (.043, .09)], 18), (0, -.76, .69), (90, 0, 0)), GLO, 'sang'),
           son(xf(hop(.07, .16, .13, .012), (0, .15, .65), (-8, 0, 0)), BRSD), son(xf(tien([(.055, 0), (.065, .01), (.065, .29), (.055, .30)], 20, .004), (0, -.04, .545), (90, 0, 0)), STL, lo=.85), son(xf(tien([(.067, .11), (.067, .17)], 20), (0, -.04, .545), (90, 0, 0)), GLO, 'sang'),
           son(xf(tien([(.034, 0), (.04, .008), (.036, .024)], 16), (0, -.22, .745)), BRS), son(xf(tien([(.027, .022), (.027, .027)], 16), (0, -.22, .745)), GLO, 'sang'), son(xf(hop(.02, .11, .035, .004), (0, -.40, .76)), STLD), son(xf(hop(.07, .09, .10, .01), (0, -.30, .60)), BRSD))
    zc = P['zc']; q.them('dau', *mat(q, SKN, 'ngau', False)); q.them('dau', mu(zc, .235, 8, NAV), son(xf(vanh(.226, .013, 40, 8), (0, 0, zc+.055), s=(1, .98, 1)), BRSD), son(xf(hop(.17, .085, .014, .004), (0, -.222, zc+.05), (-12, 0, 0)), NAV), *[son(xf(cau(.075, (.45, .8, 1.0), 12), (s*.215, 0, zc-.03)), NAV) for s in (1, -1)])
    for s in (1, -1): q.them('dau', son(xf(tien([(.052, 0), (.058, .01), (.058, .032), (.052, .036)], 22, .003), (s*.07, -.165, zc+.115), (72, 0, 0)), BRS), son(xf(tien([(.043, .034), (.043, .039)], 22), (s*.07, -.165, zc+.115), (72, 0, 0)), CYN, 'sang'))
    q.them('dau', son(ong(cong([(-.13, -.16, zc+.09), (0, -.21, zc+.1), (.13, -.16, zc+.09)], 5), .008, 6), BRSD))
    for s in (1, -1): q.them('dau', son(ong(cong([(s*.052, -.2, zc+.10), (s*.09, -.195, zc+.07), (s*.13, -.17, zc+.05)], 4), .0062, 6), DRK, muot=60))
    sao(q, zc, .66); return q.xong()

# ---------------- Hỗ trợ: Kỹ sư Áp suất ----------------
def nen_ho():
    sx, sy = .30, -.23
    P = dict(ten='nen_ho', zh=.30, zt=.74, zc=.93, hx=.1, ll=.14, sl=.14, R=.225, tayT=((.25, 0, .70), (.32, -.10, .55), (sx, sy, .58)), tayP=((-.25, 0, .70), (-.34, -.08, .58), (-.31, -.21, .69)),
             them=[('banh', (sx, sy, 1.28), (sx, sy, 1.34), 'cangT')])
    q = Quan(P); T = nguoi(q, [(.28, .17, .14), (.36, .24, .20), (.50, .27, .22), (.64, .25, .20), (.72, .17, .14), (.75, .09, .08)], QUAN, '#3d2f4a', NAV, '#e8d4b8', .06, .07, ao=NAV)
    q.them('than', son(T.giap(.38, .70, lambda v: 44-12*v, 0, .006, .026, .016, -.01, 12, 8, .008), CRM, lo=.85, hi=1.08), son(T.giap(.50, .56, 40, 0, .028, .01, 0, 0, 12, 2, .003), ORG), son(T.giap(.54, .68, 24, 0, .032, .02, .01, 0, 8, 4, .004), ORGD), anel(T, .40, .026, BRSD),
           son(xf(hop(.07, .05, .08, .01), (.15, -.23, .45)), BRSD), son(xf(hop(.07, .05, .08, .01), (-.15, -.23, .45)), BRSD), son(xf(tien([(.045, 0), (.05, .01), (.05, .02)], 20, .002), (0, -.265, .60), (90, 0, 0)), BRS), son(xf(tien([(.036, .018), (.036, .024)], 20), (0, -.265, .60), (90, 0, 0)), GLO, 'sang'))
    for s in (1, -1):
        q.them('than', son(xf(tien([(.095, 0), (.105, .02), (.105, .48), (.095, .5)], 22, .004), (s*.115, .24, .45)), ORGD, lo=.82, hi=1.1), son(xf(tien([(.107, .14), (.107, .20)], 22), (s*.115, .24, .45)), GLO, 'sang'), son(xf(vanh(.105, .014, 26, 8), (s*.115, .24, .62)), BRS), son(xf(tien([(.035, 0), (.04, .04)], 12), (s*.115, .24, .95)), BRS))
    q.them('than', son(ong(cong([(.115, .24, .99), (.0, .27, 1.12), (-.115, .24, .99)], 6), .022, 8), BRSD), son(ong(cong([(0, .28, 1.10), (.0, .3, 1.22)], 4), .024, 8), BRS), son(ong(cong([(.115, .30, .55), (.18, .22, .40), (.24, .06, .45), (.26, -.05, .52)], 6), .014, 8), STLD), son(xf(tien([(.05, 0), (.056, .012), (.056, .02), (.046, .03)], 20, .002), (0, .35, .78), (-90, 0, 0)), BRS), son(xf(tien([(.04, .028), (.04, .034)], 20), (0, .35, .78), (-90, 0, 0)), GLO, 'sang'))
    q.them('cangT', son(ong([(sx, sy, .08), (sx, sy, 1.28)], .024, 10), BRSD), son(xf(hop(.07, .07, .05, .01), (sx, sy, .08)), BRS))
    wc = (sx, sy, 1.28); W = lambda o: xf(o, wc, (90, 0, 0))
    q.them('banh', son(W(vanh(.17, .02, 40, 8)), BRS, lo=.9), son(W(tien([(.04, -.03), (.044, 0), (.04, .03)], 16, .003)), BRSD), son(W(vanh(.115, .009, 36, 8)), GLO, 'sang'), *[son(ong([(wc[0], wc[1], wc[2]), (wc[0]+math.cos(a)*.16, wc[1], wc[2]+math.sin(a)*.16)], .012, 8), BRS) for a in [i*TAU/6 for i in range(6)]])
    w = (-.31, -.21, .69)
    q.them('cangP', son(ong([(w[0], w[1], w[2]-.02), (w[0], w[1]-.02, 1.0)], .022, 10), STL), son(xf(tien([(.05, -.018), (.05, .018)], 6, .004), (w[0], w[1]-.02, 1.03), (90, 0, 0)), BRS), son(xf(tien([(.034, -.02), (.034, .02)], 6), (w[0], w[1]-.02, 1.03), (90, 0, 0)), DRK), son(xf(hop(.02, .02, .1, .004), (w[0], w[1]-.02, .96)), BRSD))
    zc = P['zc']; q.them('dau', *mat(q, SKN, 'vui', True)); q.them('dau', mu(zc, .262, 18, BRS, .02, sy=1.02), son(xf(tien([(.225, -.012), (.268, -.014), (.268, .008), (.225, .012)], 40, .004), (0, .0, zc+.135), s=(1, 1.1, 1)), BRS), son(xf(tien([(.245, 0), (.248, .012)], 36), (0, 0, zc+.105), s=(1, 1, 1)), ORG),
           son(xf(tien([(.048, 0), (.06, .012), (.054, .045)], 18, .003), (0, -.225, zc+.17), (70, 0, 0)), STLD), son(xf(tien([(.04, .04), (.04, .046)], 18), (0, -.225, zc+.17), (70, 0, 0)), '#fff0b0', 'sang'), son(xf(hop(.05, .04, .15, .006), (0, -.04, zc+.255)), ORG))
    sao(q, zc, .66); return q.xong()

# ---------------- Lính thường: Lính Bơm ----------------
def nen_binh():
    P = dict(ten='nen_binh', zh=.27, zt=.60, zc=.80, hx=.095, ll=.12, sl=.12, R=.2, tayT=((.23, 0, .56), (.30, -.05, .44), (.31, -.14, .37)), tayP=((-.23, 0, .56), (-.30, -.08, .44), (-.26, -.17, .50)))
    q = Quan(P); T = nguoi(q, [(.24, .15, .12), (.30, .21, .16), (.42, .23, .17), (.54, .21, .16), (.60, .15, .12), (.63, .08, .07)], QUAN, '#4a3c4e', ORGD, '#e8d4b8', .058, .062, ao=ORGD)
    q.them('than', son(T.giap(.34, .58, lambda v: 42-10*v, 0, .005, .022, .012, -.008, 12, 6, .006), CRM, lo=.88), anel(T, .33, .02, BRSD), son(ong(cong([(.1, -.18, .58), (0, -.2, .45), (-.1, -.18, .35)], 4), .016, 8), BRSD), son(ong(cong([(-.1, -.18, .58), (0, -.2, .45), (.1, -.18, .35)], 4), .016, 8), BRSD))
    sh = (.33, -.16, .45); q.them('cangT', son(xf(tien([(.04, 0), (.15, 0), (.175, .015), (.175, .04), (.15, .05), (.06, .07)], 30, .003), sh, (90, 0, 0)), STL, lo=.85), son(xf(vanh(.17, .012, 32, 8), (sh[0], sh[1]-.03, sh[2]), (90, 0, 0)), BRS), son(xf(tien([(.04, .068), (.044, .076), (.03, .09)], 16, .002), sh, (90, 0, 0)), BRS))
    b = (-.26, -.17, .50); q.them('cangP', son(xf(tien([(.038, 0), (.044, .01), (.044, .50), (.038, .51)], 18, .003), (b[0], b[1], .18)), STL, lo=.82), son(xf(tien([(.046, .14), (.046, .20)], 18), (b[0], b[1], .18)), GLO, 'sang'), son(xf(vanh(.045, .012, 20, 8), (b[0], b[1], .70)), BRS),
           son(ong([(b[0], b[1], .70), (b[0], b[1], .92)], .012, 8), BRSD), son(xf(hop(.2, .03, .03, .006), (b[0], b[1], .94)), BRS), son(ong(cong([(b[0], b[1], .22), (b[0]-.09, b[1]-.03, .24), (b[0]-.14, b[1]+.06, .36), (b[0]-.10, b[1]+.14, .50)], 5), .007, 6), '#e8d4b8', muot=60), son(xf(tien([(.04, 0), (.0, .07)], 10), (b[0], b[1], .15), (180, 0, 0)), STL))
    zc = P['zc']; q.them('dau', *mat(q, SKN, 'vui', False)); q.them('dau', mu(zc, .235, 8, ORGD), son(xf(vanh(.226, .016, 40, 8), (0, 0, zc+.035), s=(1, .98, 1)), BRS), son(xf(hop(.05, .03, .1, .006), (0, -.226, zc+.07)), BRS),
           *[son(xf(cau(.016, n=8), (math.sin(a)*.22, -math.cos(a)*.22, zc+.1)), BRS) for a in (-1.0, -.5, .5, 1.0)], son(xf(tien([(.036, 0), (.04, .02)], 14, .002), (0, 0, zc+.235)), BRS))
    sao(q, zc, .55); return q.xong()


# ---------------- phụ kiện đầu theo Tộc ----------------
def _nghieng(o, p, a, deg):
    ax = Vector((-math.sin(a), math.cos(a), 0)); return xf(o, m=Matrix.Translation(p) @ Matrix.Rotation(math.radians(deg), 4, ax))
def phu_hat(q, zc, R):
    T = Vector((0, R*.3, zc+R*.98))
    q.them('dau', son(xf(vanh(R*.5, .014, 32, 8), T+Vector((0, 0, .02)), (70, 0, 0)), BRS), *[son(xf(cau(r, n=12), T+Vector((x, 0, z))), GLO, 'sang') for x, z, r in ((0, .13, .055), (.15, .03, .04), (-.15, .03, .04), (0, -.03, .035))])
def phu_nhiet(q, zc, R):
    T = Vector((0, R*.28, zc+R*.9)); q.them('dau', son(xf(vanh(.08, .018, 20, 8), T), BRS))
    for x, h, k in ((0, .26, 0), (.07, .17, 14), (-.07, .17, -14)): q.them('dau', son(xf(tien([(.06, 0), (.045, .08), (.02, h*.7), (0, h)], 14, .002), T+Vector((x, 0, .01)), (0, k, 0)), GLO, 'sang'))
def phu_trang(q, zc, R):
    for x, k, h in ((0, 0, .2), (.12, 28, .14), (-.12, -28, .14)):
        T = Vector((x*1.0, R*.25, zc+R*.88)); q.them('dau', son(xf(tien([(.0, 0), (.045, .03), (.045, h*.6), (0, h)], 6, .002), T, (0, k, 0)), '#e6dcff', lo=.8, hi=1.2), son(xf(tien([(.0, .01), (.02, .04), (.02, h*.55), (0, h*.9)], 6), T, (0, k, 0)), GLO, 'sang'))
def phu_mol(q, zc, R):
    T = Vector((0, R*.3, zc+R*1.02)); q.them('dau', son(xf(vanh(R*.5, .022, 6, 8), T+Vector((0, 0, R*.5)), (90, 0, 0)), BRS))
    for i in range(6): a = i*TAU/6; q.them('dau', son(xf(cau(.05, n=10), T+Vector((math.cos(a)*R*.5, 0, R*.5+math.sin(a)*R*.5))), GLO if i % 2 else CRM, 'sang'))
def phu_toc(q, zc, R):
    for s in (1, -1): q.them('dau', son(xf(tam([(0, 0), (.1, .03), (.22, .12), (.30, .05), (.2, .15), (.27, .2), (.12, .2), (0, .1)], .02, .004), (s*R*.9, R*.15, zc+R*.25), (90, 0, 0), s=(s, 1, 1)), BRS, lo=.85, hi=1.1), son(xf(tam([(0, .02), (.1, .06), (.2, .13)], .004, .0), (s*R*.9, R*.13, zc+R*.25), (90, 0, 0), s=(s, 1, 1)), GLO, 'sang'))
def phu_cap(q, zc, R):
    T = Vector((0, R*.28, zc+R*.92)); q.them('dau', son(xf(vanh(.07, .02, 20, 8), T), BRS), son(xf(tien([(0, 0), (.05, .03), (.065, .09), (.045, .16), (.015, .23), (0, .27)], 20, .002), T+Vector((0, 0, .01))), GLO, 'sang'))
def phu_noi(q, zc, R):
    T = Vector((0, R*.2, zc+R*.8))
    for i in range(7): a = i*TAU/7; q.them('dau', son(_nghieng(tien([(.035, 0), (.02, .08), (0, .17)], 10, .002), T+Vector((math.cos(a)*R*.62, math.sin(a)*R*.62*.9, 0)), a, 42), BRS if i % 2 else GLO, 'sang' if i % 2 == 0 else 'toon'))
    q.them('dau', son(xf(cau(.06, n=14), T+Vector((0, 0, R*.28))), GLO, 'sang'))
PAL = {  # chính, chính tối, viền, viền tối, phát sáng, đồ lót
    'nen': ('#f08a2e', '#c4601c', '#eab04f', '#b86a3a', '#ffb050', '#2b3460', None),
    'hat': ('#2ec4b6', '#1e8f86', '#e8f7f5', '#8ab8b4', '#b8fff0', '#27345c', phu_hat),
    'nhiet': ('#e8452c', '#b02a1c', '#f2b84a', '#a8661f', '#ffd24a', '#3a2a3a', phu_nhiet),
    'trangthai': ('#8d62de', '#5f3fa8', '#dcd0f6', '#8b7fb8', '#e0b8ff', '#2c2850', phu_trang),
    'mol': ('#42c06c', '#2a8a4c', '#f1e2a0', '#a89850', '#b8ffb0', '#233a46', phu_mol),
    'tocdo': ('#f2d43a', '#c0a020', '#ffffff', '#b8b8c8', '#fff6a0', '#22304a', phu_toc),
    'cotap': ('#2f78d8', '#1f4fa0', '#a8d8f0', '#5f8fb0', '#6af0ff', '#1f2a50', phu_cap),
    'noinang': ('#e04a94', '#a02a68', '#ffd0e4', '#b06a88', '#ff9ad0', '#352347', phu_noi)}
LOAI = {'do': nen_do, 'tan': nen_tan, 'ho': nen_ho, 'binh': nen_binh}
def dung_toc(toc, loai):
    global ORG, ORGD, BRS, BRSD, GLO, NAV, PHU
    ORG, ORGD, BRS, BRSD, GLO, NAV, PHU = PAL[toc]; return LOAI[loai]()
DS = {f'{t}_{l}': (lambda t=t, l=l: dung_toc(t, l)) for t in PAL for l in LOAI}
