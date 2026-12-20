"""Trùm 'Bình Áp': người khổng lồ bằng nồi hơi. Cao ~4,5 m, cùng tên xương với quân (dùng chung động tác).
Bộ phận bật/tắt theo thế: nut2 (từ 70% máu), cuong (từ 35% máu)."""
from quan import *
from quan import _nghieng
FE, FED, FEL, RU, BR, RD, HT, WH = '#4a4660', '#2d2a42', '#625d80', '#9a5a3a', '#d0a04a', '#ff5a3a', '#ffb050', '#ece8f6'

def dung_trum():
    P = dict(ten='trum', zh=1.55, zt=3.4, zc=3.95, hx=.6, ll=.7, sl=.75, R=.85, tayT=((1.35, 0, 3.0), (1.78, -.1, 2.1), (1.68, -.5, 1.15)), tayP=((-1.35, 0, 3.0), (-1.78, -.1, 2.1), (-1.68, -.5, 1.15)))
    q = Quan(P); zh, hx, ll, sl, zc = P['zh'], P['hx'], P['ll'], P['sl'], P['zc']; gz = zh-ll-sl
    T = Than([(1.35, .62, .55), (1.8, .95, .8), (2.4, 1.22, 1.0), (3.0, 1.18, .95), (3.4, .85, .72)])
    q.them('than', son(T.luoi(40, 26), FE, lo=.78, hi=1.12, muot=50))
    for z in (1.6, 2.05, 2.75, 3.15):
        q.them('than', anel(T, z, .06, RU))
        for i in range(16): q.them('than', son(xf(cau(.05, n=8), T.p(i*TAU/16, z, .045)), BR))
    # cửa lò phía trước + đồng hồ bụng
    fy = T.p(0, 2.3)[1]
    q.them('than', son(xf(hop(.9, .16, 1.0, .05), (0, fy-.02, 2.3)), FED), son(xf(hop(.62, .06, .16, .02), (0, fy-.12, 2.55)), RD, 'sang'), son(xf(hop(.62, .06, .16, .02), (0, fy-.12, 2.3)), HT, 'sang'), son(xf(hop(.62, .06, .16, .02), (0, fy-.12, 2.05)), RD, 'sang'),
           son(xf(vanh(.55, .035, 24, 8), (0, fy-.1, 2.3), (90, 0, 0), s=(1, 1, 1)), BR))
    fy2 = T.p(0, 1.7)[1]; q.them('than', son(xf(vanh(.2, .04, 24, 8), (0, fy2-.03, 1.72), (90, 0, 0)), BR), son(xf(tien([(0, 0), (.19, 0), (.19, .03)], 24), (0, fy2-.03, 1.72), (90, 0, 0)), WH), son(xf(hop(.025, .03, .17, .004), (.04, fy2-.08, 1.72), (0, 35, 0)), RD, 'sang'))
    for s in (1, -1):       # ống khói sau lưng, ống dẫn hai bên
        q.them('than', son(xf(tien([(.2, 0), (.19, 1.1), (.25, 1.12), (.26, 1.22), (.2, 1.26)], 20, .004), (s*.5, .6, 2.9)), FEL), son(xf(vanh(.24, .03, 20, 8), (s*.5, .6, 3.96)), BR), son(xf(vanh(.2, .03, 20, 8), (s*.5, .6, 3.3)), RU))
        q.them('than', son(ong(cong([(s*1.0, -.55, 3.0), (s*1.12, -.7, 2.4), (s*1.1, -.6, 1.9), (s*.85, -.45, 1.55)], 6), .1, 10), BR))
    q.them('hong', son(xf(cau(.78, (1, .85, .65), 18), (0, 0, zh)), FED))
    for s, n in ((1, 'T'), (-1, 'P')):
        a, b, c = [Vector(v) for v in P['tay'+n]]
        q.them('canh'+n, son(xf(cau(.62, (1, .85, .8), 16), a), FE), son(xf(vanh(.55, .06, 24, 8), a+Vector((0, 0, .22)), (0, s*14, 0)), BR), son(ong([a, b], [.3, .27], 12), RU), son(xf(cau(.36, n=14), b), FED), *[son(xf(cau(.04, n=6), a+Vector((math.cos(i*TAU/8)*.5*s*0+math.sin(i*TAU/8)*.5, -math.cos(i*TAU/8)*.45, .2))), BR) for i in range(6)])
        q.them('cang'+n, son(ong([b, c], [.31, .36], 12), FE), son(ong([b+Vector((s*.28, .2, .1)), c+Vector((s*.28, .2, .35))], .08, 8), BR), son(xf(vanh(.34, .05, 20, 8), b.lerp(c, .5)), BR),
               son(xf(hop(.78, .72, .7, .12), c+Vector((0, -.06, -.12))), FED, lo=.85), son(xf(hop(.82, .2, .22, .05), c+Vector((0, -.45, -.12))), RU), *[son(xf(cau(.06, n=8), c+Vector((x, -.58, -.12+z))), BR) for x in (-.26, 0, .26) for z in (-.16, .16)],
               son(xf(vanh(.38, .045, 20, 8), c+Vector((0, .0, .38))), RD, 'sang'))
        q.them('dui'+n, son(ong([(s*hx, 0, zh), (s*hx, 0, zh-ll)], [.4, .3], 12), FE), son(xf(cau(.36, n=12), (s*hx, 0, zh-ll)), FED))
        q.them('chan'+n, son(ong([(s*hx, 0, zh-ll), (s*hx, 0, gz+.2)], [.3, .27], 12), RU), son(xf(hop(.78, 1.2, .46, .1), (s*hx, -.18, gz+.21)), FED), son(xf(hop(.82, .26, .3, .08), (s*hx, -.74, gz+.26)), RU), son(xf(vanh(.3, .04, 20, 8), (s*hx, 0, gz+.55)), BR))
    # đầu: mái vòm sắt, mắt là đồng hồ áp suất
    R = P['R']; q.them('dau', son(xf(cau(R, (1, .95, .8), 28), (0, 0, zc)), FE, lo=.8, hi=1.12, muot=180), son(xf(vanh(R*.8, .05, 28, 8), (0, 0, zc-.05), s=(1, 1, 1)), RU))
    gy = -R*.9; gc = Vector((0, gy, zc+.08)); g = lambda o: xf(o, gc, (90, 0, 0))
    q.them('dau', son(g(vanh(.6, .075, 36, 10)), BR), son(g(tien([(0, -.01), (.58, -.01), (.58, .04), (0, .04)], 36)), WH), son(g(vanh(.46, .02, 36, 6)), FEL),
           *[son(xf(hop(.05, .03, .14 if k % 3 == 0 else .08, .006), (math.sin(k*TAU/16)*.5+gc.x, gy-.05, gc.z+math.cos(k*TAU/16)*.5), (0, 0, -k*22.5)), RD if k in (12, 13, 14) else FED) for k in range(16)],
           son(xf(hop(.06, .05, .46, .01), (gc.x-.11, gy-.09, gc[2]+.13), (0, -25, 0)), RD, 'sang'), son(xf(cau(.09, n=12), (gc.x, gy-.09, gc.z)), BR))
    for s in (1, -1): q.them('dau', son(xf(hop(.52, .22, .14, .04), (s*.4, -R*.8, zc+.74), (0, 0, s*-22)), FED))
    q.them('dau', son(xf(hop(1.0, .2, .34, .05), (0, -R*.66, zc-.58)), FED), *[son(xf(hop(.1, .06, .2, .01), (-.4+i*.16, -R*.66-.12, zc-.58)), RD if i % 2 else HT, 'sang') for i in range(6)])
    for i in range(5):
        a = (i-2)*.55; q.them('dau', son(_nghieng(tien([(.17, 0), (.0, .55)], 10, .004), Vector((math.sin(a)*R*.55, .1+math.cos(a)*.0, zc+R*.55)), 0, a*55), RU if i % 2 else FEL))
    q.them('dau', son(xf(tien([(.1, 0), (.09, .3), (.14, .32), (.14, .42), (.08, .46)], 16), (0, .15, zc+.7)), BR))
    # thế 2 (từ 70% máu): vết nứt phát sáng
    for k, pts in enumerate([[(-.5, 2.9), (-.3, 2.65), (-.5, 2.4), (-.25, 2.1)], [(.55, 3.0), (.35, 2.7), (.55, 2.45), (.4, 2.15)], [(.0, 3.25), (.12, 3.0), (-.08, 2.85)], [(-.85, 1.8), (-.65, 1.65), (-.8, 1.5)]]):
        q.them('than', son(ong(cong([T.p(a, z, .015) for a, z in pts], 4), .035, 6), RD, 'sang'), ten='nut2')
    q.them('dau', son(xf(vanh(R*.74, .03, 36, 8), gc, (90, 0, 0)), HT, 'sang'), ten='nut2')
    # thế 3 (từ 35% máu): lửa sau lưng, mắt rực
    for s in (1, -1):
        for k in range(3): q.them('than', son(xf(tien([(.2, 0), (.12, .5+.18*k), (.0, .95+.3*k)], 12, .004), (s*(.5+.28*k), .75, 2.75+.35*k), (-18, s*12, 0)), RD if k % 2 else HT, 'sang'), ten='cuong')
        q.them('canh'+('T' if s == 1 else 'P'), son(xf(tien([(.16, 0), (.0, .5)], 10), Vector(P['tay'+('T' if s == 1 else 'P')][0])+Vector((s*.15, 0, .5))), HT, 'sang'), ten='cuong')
    q.them('dau', son(xf(cau(.12, n=10), gc+Vector((0, -.13, 0))), RD, 'sang'), son(xf(vanh(R*.98, .05, 36, 8), gc+Vector((0, .1, 0)), (90, 0, 0)), RD, 'sang'), ten='cuong')
    return q.xong()
