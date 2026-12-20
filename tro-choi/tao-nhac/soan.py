# Soạn nhạc bằng mã: hợp âm, bè bass, trống, giai điệu cho từng màn và giai đoạn trận.
# Mỗi bài là một vòng lặp liền mạch, 4 đoạn x 4 ô nhịp (16 ô nhịp); đoạn đầu ít lớp, đoạn giữa đầy đủ.
import numpy as np
from am import *

MODES = dict(maj=[0, 2, 4, 5, 7, 9, 11], min=[0, 2, 3, 5, 7, 8, 10], dor=[0, 2, 3, 5, 7, 9, 10], lyd=[0, 2, 4, 6, 7, 9, 11],
             mix=[0, 2, 4, 5, 7, 9, 10], phr=[0, 1, 3, 5, 7, 8, 10], hmin=[0, 2, 3, 5, 7, 8, 11])


def deg(root, mode, d):
    sc = MODES[mode]; o, i = divmod(int(d), 7); return root + 12 * o + sc[i]


def tri(root, mode, r, n=3): return [deg(root, mode, r + 2 * i) for i in range(n)]


def doc(s):
    """'4:1 2:.5 r:.5 ...' -> [(beat, degree, len)]; r là nghỉ, dấu | chỉ để dễ đọc."""
    out, b = [], 0.
    for tok in s.replace('|', ' ').split():
        d, l = tok.split(':'); l = float(l)
        if d != 'r': out.append((b, int(d), l))
        b += l
    assert abs(b - 16) < 1e-6, ('phrase phải đủ 16 phách', b, s)
    return out


# ----- mẫu bass: (phách, âm trong hợp âm, độ dài)
BASS = dict(
    bounce=[(0, 'r', .7), (1, 'r', .25), (1.5, '5', .45), (2, 'o', .7), (3, '5', .45), (3.5, '3', .45)],
    walk=[(0, 'r', .9), (1, '3', .9), (2, '5', .9), (3, '3', .9)],
    drive=[(i * .5, 'r', .42) for i in range(8)],
    oompah=[(0, 'r', .8), (1, '5', .4), (2, 'r', .8), (3, '5', .4)],
    sync=[(0, 'r', .5), (.75, 'r', .25), (1.5, '5', .5), (2, 'r', .5), (2.75, 'o', .25), (3.5, '5', .5)],
    half=[(0, 'r', 1.8), (2, '5', 1.8)],
    pulse=[(0, 'r', .4), (.5, 'o', .4), (1, 'r', .4), (1.5, 'o', .4), (2, 'r', .4), (2.5, 'o', .4), (3, 'r', .4), (3.5, '5', .4)],
    creep=[(0, 'r', 1.4), (1.5, 'r', .4), (2, 'r', 1.4), (3.5, '5', .4)],
    boss=[(0, 'r', .45), (.5, 'r', .45), (1, 'r', .45), (1.75, '3', .2), (2, 'r', .45), (2.5, 'r', .45), (3, '5', .45), (3.5, 'r', .45)],
    tock=[(0, 'r', .3), (1, 'r', .3), (2, 'r', .3), (3, 'r', .3)],
)
TONE = dict(r=0, **{'3': 2, '5': 4, 'o': 7})

# ----- mẫu trống 16 bước: x mạnh, o nhẹ, . lặng. k=trống đạp s=snare h=hi-hat c=vỗ tay w=mõ gỗ m=lắc t=lục lạc b=chuông bò o=hat mở d=taiko
DRUMS = dict(
    bounce=dict(k='x.....x...x.....', c='....x.......x...', m='oxoxoxoxoxoxoxox'),
    soft=dict(k='x.......x.......', w='....o.......o...', m='o.o.o.o.o.o.o.o.'),
    tick=dict(k='x.......x.......', w='x...o...x...o...', h='..o...o...o...o.'),
    tribal=dict(k='x.......x..x....', t='..x...x...x...x.', c='....x.......x...', m='xoxoxoxoxoxoxoxo'),
    folk=dict(k='x.......x...x...', s='....x.......x...', t='x.x.x.x.x.x.x.x.'),
    march=dict(k='x...x...x...x...', s='x.xxx.x.x.xxx.x.', y='x...............'),
    four=dict(k='x...x...x...x...', c='....x.......x...', h='.o.o.o.o.o.o.o.o', o='..x...x...x...x.'),
    drive=dict(k='x..xx...x..xx...', s='....x.......x...', h='xoxoxoxoxoxoxoxo', o='..............x.'),
    boss1=dict(d='x.....x.x.......', s='....x.......x...', k='x...x...x...x...', b='o.o.o.o.o.o.o.o.'),
    boss2=dict(d='x..x..x.x..x.x..', s='....x.......x...', k='x.x.x.x.x.x.x.x.', b='.o.o.o.o.o.o.o.o'),
    boss3=dict(d='x.xx.xx.x.xx.xx.', s='x...x...x...x...', k='x.x.x.x.x.x.x.x.', h='xxxxxxxxxxxxxxxx', y='x...............'),
    none=dict(),
)
TOMNOTE = dict(k=None)


def ghi(m, T, spec, off):
    spb = 60. / spec['bpm']; R, mode = spec['root'], spec['mode']; prog = spec['prog']; nb = 16
    ph_on = lambda lay, p: p in lay.get('ph', (0, 1, 2, 3))
    for b in range(nb):
        p = b // 4; r = prog[b % len(prog)] if len(prog) != nb else prog[b]; t0 = off + b * 4 * spb
        # --- bass
        bs = spec.get('bass')
        if bs and ph_on(bs, p):
            ch = tri(R - 24, mode, r, 3); ch = [ch[0], ch[1], ch[2], ch[0] + 12]
            for (bt, tone, ln) in BASS[bs['p']]:
                i = {'r': 0, '3': 1, '5': 2, 'o': 3}[tone]
                m.put(INST[bs['i']](hz(ch[i]), ln * spb, 1), t0 + bt * spb, bs.get('g', .8), 0, rv=.04)
        # --- hòa âm
        for lay in spec.get('harm', ()):
            if not ph_on(lay, p): continue
            k, g, ins = lay['k'], lay.get('g', .5), INST[lay.get('i', 'pluck')]; sh = lay.get('o', 0); pan = lay.get('pan', 0); rv = lay.get('rv', .2)
            ch = [n + sh for n in tri(R, mode, r, 3)] + [tri(R, mode, r, 3)[0] + 12 + sh]
            if k == 'pad':
                for n in ch[:3]: m.put(ins(hz(n), 4 * spb, 1), t0, g, pan, rv=rv)
            elif k == 'strum':
                for bt in lay['at']:
                    for j, n in enumerate(ch[:3] + [ch[3]]): m.put(ins(hz(n), .3 * spb, 1), t0 + bt * spb + j * .012, g * (.9 if bt % 1 else 1), pan, rv=rv)
            elif k == 'arp':
                seq = lay['seq']; step = lay.get('step', .5)
                for j in range(int(4 / step)):
                    i = seq[j % len(seq)]; n = ch[i % 4] + (12 if i >= 4 else 0)
                    m.put(ins(hz(n + 12), step * spb * .9, 1), t0 + j * step * spb, g * (1 if j % 2 == 0 else .75), pan + (.25 if j % 2 else -.25), rv=rv, dl=lay.get('dl', 0))
            elif k == 'stab':
                for bt in lay['at']:
                    for n in ch[:3]: m.put(ins(hz(n), .22 * spb, 1), t0 + bt * spb, g, pan, rv=rv)
        # --- trống
        dr = spec.get('drums')
        if dr and ph_on(dr, p):
            pat = DRUMS[dr['p']]; fill = dr.get('fill', True) and b % 4 == 3
            for key, row in pat.items():
                for s, ch_ in enumerate(row):
                    if ch_ == '.': continue
                    if fill and s >= 12 and key in 'ksc': continue
                    v = 1. if ch_ == 'x' else .5; t = t0 + s * .25 * spb
                    pan = dict(h=.25, m=-.3, t=.3, w=-.2, b=.2).get(key, 0)
                    if key == 'd': x = taiko(v) if s % 8 == 0 else tom(95 + 25 * ((s // 3) % 3), v)
                    elif key == 'o' and False: x = None
                    else: x = DRUM[key](v)
                    m.put(x, t + (.008 * spb if key in 'hm' and s % 2 else 0), dr.get('g', 1) * (.8 if key in 'hmt' else 1) * (1 if key not in 'm' else .6), pan, rv=.06)
            if fill:                                              # đòn chuyển đoạn ở phách cuối ô nhịp thứ 4
                for j in range(4):
                    s = 12 + j; v = .6 + .12 * j
                    x = snare(v) if dr['p'] in ('march', 'drive', 'four', 'boss3') else tom(190 - j * 28, v)
                    m.put(x, t0 + s * .25 * spb, dr.get('g', 1), -.15 + j * .1, rv=.08)
                if p == 3 and b == nb - 1: m.put(cymbal(.7), off + (b + 1) * 4 * spb, .5, rv=.1)
    # --- giai điệu
    ml = spec.get('mel')
    if ml:
        for pi, (name, shift) in enumerate(spec['form']):
            if not ph_on(ml, pi): continue
            tp = off + pi * 16 * spb
            for (bt, d, ln) in spec['ph'][name]:
                f = hz(deg(R + ml.get('o', 12), mode, d + shift))
                m.put(INST[ml['i']](f, ln * spb * .95, 1), tp + bt * spb, ml.get('g', .8), ml.get('pan', .1), rv=ml.get('rv', .2), dl=ml.get('dl', .25))
                if 'dbl' in ml:
                    di, dg, do = ml['dbl']; m.put(INST[di](hz(deg(R + ml.get('o', 12) + do, mode, d + shift)), ln * spb * .9, 1), tp + bt * spb, dg, -.2, rv=.3)
    if spec.get('over'):                                          # lớp phụ chỉ ở đoạn nhất định (chuông lấp lánh trên nhịp mạnh)
        for pi in spec['over']['ph']:
            for b in range(4):
                bb = pi * 4 + b; r = prog[bb % len(prog)] if len(prog) != nb else prog[bb]
                n = tri(R + 24, mode, r, 3); t = off + bb * 4 * spb
                for j, nn in enumerate(n): m.put(bell(hz(nn), .5, 1), t + j * .5 * spb, spec['over'].get('g', .35), -.4 + j * .4, rv=.35)


def render(spec):
    spb = 60. / spec['bpm']; T = 16 * 4 * spb
    m = Mix(2 * T, 3.0)
    ghi(m, T, spec, 0.); ghi(m, T, spec, T)
    L, R = m.ra(rv=spec.get('rv', .2), delay=(spec.get('dl', spb * .75), 1))
    a, b = int(T * SR), int(2 * T * SR)
    x = cuoi(L[a:b], R[a:b], spec.get('db', -17.))
    return x


# ================================================================ các bài
def P(**k): return k


def melodies(A, B): return {'A': doc(A), 'B': doc(B)}


FORM = [('A', 0), ('A', 0), ('B', 0), ('A', 0)]
LOOP = (0, 1, 2, 3)

BAI = {}

BAI['menu'] = dict(bpm=108, root=60, mode='maj', prog=[0, 4, 5, 3], form=FORM, db=-16.,
    ph=melodies("4:1 2:.5 4:.5 7:1.5 5:.5 | 4:1 1:.5 4:.5 6:1.5 4:.5 | 5:1 2:.5 5:.5 7:1 5:1 | 10:1.5 8:.5 7:1 5:1",
                "7:1 7:.5 8:.5 9:1 7:1 | 8:1 8:.5 9:.5 10:1 8:1 | 9:1 9:.5 10:.5 11:1 9:1 | 8:2 7:1 r:1"),
    mel=dict(i='marimba', o=12, g=.95, dbl=('bell', .25, 12), pan=.1, ph=(1, 2, 3)),
    harm=[dict(k='strum', at=(0, 1, 1.5, 2.5, 3), i='pluck', g=.5, pan=.35, o=-12),
          dict(k='arp', seq=[0, 1, 2, 3, 2, 1], step=.5, i='xylo', g=.28, ph=(2, 3), dl=.3),
          dict(k='pad', i='pad', g=.35, ph=(0, 1, 2, 3), o=-12)],
    bass=dict(p='bounce', i='bass', g=.9), drums=dict(p='bounce', g=.8, ph=(1, 2, 3)),
    over=dict(ph=(2,), g=.3))

BAI['chuan-bi'] = dict(bpm=92, root=67, mode='maj', prog=[0, 5, 3, 4], form=FORM, db=-18.,
    ph=melodies("7:1.5 4:.5 2:1 4:1 | 5:1.5 7:.5 9:1 7:1 | 8:1.5 7:.5 5:1 3:1 | 4:1.5 6:.5 8:2",
                "9:1 8:.5 7:.5 5:1 7:1 | 7:1 5:.5 4:.5 2:1 4:1 | 5:1 7:.5 8:.5 10:1 8:1 | 8:1.5 6:.5 4:2"),
    mel=dict(i='bell', o=0, g=.8, dbl=('marimba', .35, 0), ph=(1, 2, 3)),
    harm=[dict(k='arp', seq=[0, 1, 2, 3, 2, 1, 0, 1], step=.5, i='marimba', g=.4, o=-12, pan=0, ph=(0, 1, 2, 3)),
          dict(k='strum', at=(1, 3), i='pluck', g=.3, pan=.35, o=-12, ph=(2, 3)),
          dict(k='pad', i='pad', g=.3, o=-12)],
    bass=dict(p='walk', i='bass', g=.8), drums=dict(p='soft', g=.75, ph=(1, 2, 3)))

BAI['cay-de'] = dict(bpm=76, root=65, mode='lyd', prog=[0, 1, 0, 4], form=FORM, db=-21.,
    ph=melodies("7:2 9:1 8:1 | 10:3 r:1 | 11:2 9:1 8:1 | 11:4", "9:1 11:1 9:1 7:1 | 8:1 10:1 8:1 6:1 | 7:1 9:1 11:2 | 10:2 8:2"),
    mel=dict(i='bell', o=0, g=.55, ph=(1, 3)),
    harm=[dict(k='arp', seq=[0, 2, 1, 3, 2, 1], step=.5, i='marimba', g=.3, o=-12, rv=.3),
          dict(k='pad', i='pad', g=.4, o=-12)],
    bass=dict(p='half', i='bass', g=.6), drums=dict(p='soft', g=.4, ph=(2,), fill=False))

BAI['thi-thu'] = dict(bpm=100, root=69, mode='dor', prog=[0, 3, 0, 4], form=FORM, db=-18.,
    ph=melodies("7:.5 9:.5 11:1 9:1 r:1 | 10:.5 12:.5 10:1 8:1 r:1 | 7:.5 9:.5 11:1 9:1 7:1 | 8:1 6:1 4:1 r:1",
                "11:1 12:1 11:1 9:1 | 10:1 9:1 7:1 5:1 | 9:1 11:1 13:1 11:1 | 13:2 11:1 r:1"),
    mel=dict(i='xylo', o=0, g=.55, ph=(1, 2, 3)),
    harm=[dict(k='arp', seq=[0, 2, 1, 2], step=.5, i='pluck', g=.38, o=0, pan=-.2, ph=(0, 1, 2, 3)),
          dict(k='pad', i='pad', g=.25, o=-12, ph=(1, 2, 3))],
    bass=dict(p='tock', i='bass', g=.7), drums=dict(p='tick', g=.85, fill=False))

BAI['tran-1'] = dict(bpm=128, root=62, mode='min', prog=[0, 0, 5, 6], form=FORM, db=-16.,
    ph=melodies("7:.5 9:.5 7:.5 6:.5 7:1 r:1 | 7:.5 9:.5 11:1 9:1 7:1 | 12:1 9:.5 7:.5 7:1 9:1 | 8:1 7:.5 6:.5 7:2",
                "11:1.5 11:.5 12:1 11:1 | 9:1.5 9:.5 11:1 9:1 | 12:1.5 12:.5 13:1 12:1 | 11:2 8:1 7:1"),
    mel=dict(i='flute', o=12, g=.9, dbl=('marimba', .3, 0), ph=(1, 2, 3), dl=.15),
    harm=[dict(k='stab', at=(0, 1.5, 3), i='marimba', g=.45, o=0, ph=(0, 1, 2, 3)),
          dict(k='pad', i='pad', g=.22, o=-12, ph=(2, 3))],
    bass=dict(p='sync', i='bass', g=.85), drums=dict(p='tribal', g=.95), over=dict(ph=(3,), g=.2))

BAI['tran-2'] = dict(bpm=118, root=64, mode='dor', prog=[0, 3, 0, 4], form=FORM, db=-16.,
    ph=melodies("9:1 7:.5 9:.5 11:1 9:1 | 10:1 8:.5 10:.5 12:1 10:1 | 9:1 7:.5 9:.5 11:1 14:1 | 13:1 11:1 9:1 r:1",
                "11:1 12:.5 11:.5 9:1 7:1 | 8:1 10:.5 8:.5 5:1 7:1 | 9:1 11:.5 9:.5 7:1 4:1 | 4:2 r:2"),
    mel=dict(i='flute', o=0, g=.9, dbl=('pluck', .3, 12), ph=(1, 2, 3)),
    harm=[dict(k='arp', seq=[0, 1, 2, 1], step=.5, i='pluck', g=.5, o=0, pan=-.3, ph=(0, 1, 2, 3)),
          dict(k='stab', at=(1, 3), i='pluck', g=.35, o=-12, pan=.3, ph=(2, 3))],
    bass=dict(p='oompah', i='bass', g=.85), drums=dict(p='folk', g=.9), over=dict(ph=(2,), g=.25))

BAI['tran-3'] = dict(bpm=126, root=58, mode='maj', prog=[0, 3, 0, 4], form=FORM, db=-16.,
    ph=melodies("11:1.5 9:.5 11:1 9:1 | 10:1.5 8:.5 10:1 8:1 | 11:1.5 9:.5 11:1 13:1 | 13:1.5 11:.5 8:2",
                "14:1 13:.5 14:.5 11:1 9:1 | 12:1 11:.5 12:.5 10:1 8:1 | 14:1 13:.5 14:.5 16:1 14:1 | 11:2 8:1 4:1"),
    mel=dict(i='flute', o=12, g=.85, dbl=('lead', .22, 0), ph=(1, 2, 3)),
    harm=[dict(k='stab', at=(0, 1.5, 2, 3.5), i='brass', g=.4, o=0, ph=(1, 2, 3)),
          dict(k='arp', seq=[0, 1, 2, 1], step=.5, i='xylo', g=.25, ph=(2, 3))],
    bass=dict(p='oompah', i='tuba', g=.9), drums=dict(p='march', g=.95), over=dict(ph=(3,), g=.25))

BAI['tran-4'] = dict(bpm=138, root=64, mode='min', prog=[0, 5, 2, 6], form=FORM, db=-16.,
    ph=melodies("7:.5 9:.5 11:.5 9:.5 7:1 r:1 | 12:.5 11:.5 9:.5 11:.5 12:1 r:1 | 9:.5 11:.5 13:.5 11:.5 9:1 r:1 | 8:.5 10:.5 13:.5 10:.5 8:2",
                "14:1 13:1 11:1 9:1 | 12:1 11:1 9:1 7:1 | 13:1 11:1 9:1 11:1 | 13:2 8:1 10:1"),
    mel=dict(i='lead', o=12, g=.7, dbl=('bell', .2, 12), ph=(1, 2, 3), dl=.35),
    harm=[dict(k='arp', seq=[0, 1, 2, 3, 2, 1, 2, 3], step=.25, i='chip', g=.2, o=0, pan=0, dl=.2, ph=(0, 1, 2, 3)),
          dict(k='pad', i='pad', g=.3, o=-12, ph=(1, 2, 3))],
    bass=dict(p='pulse', i='bass', g=.85), drums=dict(p='four', g=.9))

BAI['cao-trao'] = dict(bpm=152, root=55, mode='min', prog=[0, 5, 6, 4], form=FORM, db=-15.,
    ph=melodies("11:.5 11:.5 9:.5 11:.5 12:1 11:1 | 12:.5 12:.5 13:.5 12:.5 14:1 12:1 | 13:.5 13:.5 12:.5 10:.5 8:1 6:1 | 11:1 13:1 11:1 r:1",
                "14:2 13:1 11:1 | 12:2 11:1 9:1 | 13:2 12:1 10:1 | 11:2 r:2"),
    mel=dict(i='lead', o=12, g=.8, dbl=('brass', .3, 0), dl=.3),
    harm=[dict(k='stab', at=(0, .75, 1.5, 2, 3), i='brass', g=.35, o=0), dict(k='arp', seq=[0, 2, 1, 3], step=.25, i='xylo', g=.2, o=12)],
    bass=dict(p='drive', i='bass', g=.9), drums=dict(p='drive', g=1.), over=dict(ph=(2, 3), g=.25))

BAI['trum-1'] = dict(bpm=100, root=48, mode='phr', prog=[0, 1, 0, 3], form=FORM, db=-16.,
    ph=melodies("7:1 r:.5 8:.5 7:1 r:1 | 8:1 r:.5 9:.5 8:1 r:1 | 7:1 r:.5 8:.5 9:1 10:1 | 9:1 8:1 7:2",
                "11:1 10:1 9:1 8:1 | 7:2 r:2 | 11:1 10:1 12:1 11:1 | 9:1 8:1 7:2"),
    mel=dict(i='brass', o=12, g=.7, dbl=('xylo', .25, 12), ph=(1, 2, 3), dl=.15),
    harm=[dict(k='stab', at=(0, 2.5), i='brass', g=.3, o=0, ph=(2, 3)), dict(k='pad', i='ooh', g=.28, o=0, ph=(1, 2, 3)),
          dict(k='arp', seq=[0, 0, 1, 0], step=.5, i='marimba', g=.35, o=-12, ph=(0, 1, 2, 3))],
    bass=dict(p='boss', i='tuba', g=.95), drums=dict(p='boss1', g=1.))

BAI['trum-2'] = dict(bpm=124, root=50, mode='hmin', prog=[0, 5, 4, 0], form=FORM, db=-15.,
    ph=melodies("7:.5 7:.5 9:.5 7:.5 11:1 9:1 | 5:.5 5:.5 7:.5 5:.5 9:1 7:1 | 11:.5 11:.5 13:.5 11:.5 8:1 6:1 | 7:2 r:2",
                "14:1 13:.5 14:.5 11:1 9:1 | 12:1 11:.5 12:.5 9:1 7:1 | 13:1 11:.5 13:.5 15:1 13:1 | 14:3 r:1"),
    mel=dict(i='lead', o=12, g=.75, dbl=('brass', .35, 0), dl=.3),
    harm=[dict(k='stab', at=(0, 1.5, 3), i='brass', g=.35, o=0), dict(k='pad', i='ooh', g=.3, o=0),
          dict(k='arp', seq=[0, 1, 2, 1], step=.25, i='chip', g=.15, o=0, dl=.2, ph=(2, 3))],
    bass=dict(p='boss', i='tuba', g=.95), drums=dict(p='boss2', g=1.))

BAI['trum-3'] = dict(bpm=146, root=52, mode='hmin', prog=[0, 5, 4, 0], form=FORM, db=-14.,
    ph=melodies("11:.5 12:.5 13:.5 14:.5 13:.5 12:.5 11:.5 9:.5 | 12:.5 14:.5 16:.5 14:.5 12:.5 14:.5 12:.5 9:.5 | 11:.5 13:.5 15:.5 13:.5 11:.5 13:.5 15:.5 13:.5 | 14:1 13:1 11:1 9:1",
                "16:2 14:1 11:1 | 17:2 16:1 14:1 | 18:2 15:1 13:1 | 14:3 r:1"),
    mel=dict(i='lead', o=12, g=.8, dbl=('brass', .4, 0), dl=.25),
    harm=[dict(k='stab', at=(0, .5, 1.5, 2, 3, 3.5), i='brass', g=.35, o=0), dict(k='pad', i='ooh', g=.35, o=0),
          dict(k='arp', seq=[0, 2, 1, 3], step=.25, i='xylo', g=.2, o=12)],
    bass=dict(p='drive', i='tuba', g=.95), drums=dict(p='boss3', g=1.05), over=dict(ph=(1, 2, 3), g=.3))


# ----- đoạn ngắn: thắng, thua
def doan(ds, bpm=110):
    """ds: [(nốt midi hoặc list, phách bắt đầu, độ dài phách, nhạc cụ, gain)]"""
    spb = 60. / bpm; end = max(b + l for _, b, l, _, _ in ds) * spb
    m = Mix(end, 2.5)
    for n, b, l, i, g in ds:
        for nn in (n if isinstance(n, (list, tuple)) else [n]): m.put(INST[i](hz(nn), l * spb, 1), b * spb, g, 0, rv=.2)
    return m, spb


def thang():
    m, spb = doan([([60, 64, 67], 0, .5, 'brass', .45), ([64, 67, 72], .5, .5, 'brass', .45), ([67, 72, 76], 1, .5, 'brass', .5), (79, 1.5, .5, 'brass', .55),
                   ([72, 76, 79, 84], 2, 2.5, 'brass', .6), (60, 0, 1, 'tuba', .7), (60, 2, 2.5, 'tuba', .8),
                   (84, 1.5, .3, 'bell', .5), (88, 1.8, .3, 'bell', .5), (91, 2.1, .3, 'bell', .5), (96, 2.4, 1.5, 'bell', .6)] +
                  [(n, 0.0 + i * .25, .25, 'marimba', .45) for i, n in enumerate((72, 76, 79, 84, 79, 84, 88, 91))], 120)
    m.put(kick(1), 0, 1); m.put(snare(1), spb, .8); m.put(snare(1), 1.5 * spb, .8); m.put(snare(1.2), 1.75 * spb, 1); m.put(kick(1), 2 * spb, 1); m.put(cymbal(1), 2 * spb, .8, rv=.2)
    L, R = m.ra(rv=.22); return cuoi(L, R, -15.)


def thua():
    m, spb = doan([([53, 56, 60], 0, 1, 'brass', .45), ([52, 55, 59], 1, 1, 'brass', .45), ([51, 54, 58], 2, 1, 'brass', .45), ([50, 53, 56], 3, 2.5, 'brass', .5),
                   (38, 0, 1, 'tuba', .6), (37, 1, 1, 'tuba', .6), (36, 2, 1, 'tuba', .6), (35, 3, 2.5, 'tuba', .7),
                   (77, 3.2, 2, 'bell', .35)], 80)
    m.put(tom(120, 1), 0, .8); m.put(tom(100, 1), spb, .8); m.put(tom(80, 1), 2 * spb, .8); m.put(taiko(1), 3 * spb, 1)
    L, R = m.ra(rv=.2); return cuoi(L, R, -17.)
