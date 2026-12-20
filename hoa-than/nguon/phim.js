// Đoạn phim Hóa thân: Trước → Nạp → Nén → Nổ → Xả → Cưỡi rồng → Tất sát cỡ lớn. Mọi thứ tính theo t.
import { THREE, V, may, canh, quay, hau, loa, cuoi, co, denTheo, kep, tron, doan, em, ra, vao, bat, rnd, pha, U, bauTroi, nang } from './san-khau.js';
import { taiNhanVat, TU_THE, nam } from './nhan-vat.js';
import { C, TOC8, hat, dauKhung, vong, loe, cot, tia, dan, vongTron, dung, Dai, Khan } from './hieu-ung.js';

export const DAI = 22.5, CHUONG = [['Trước biến thân', 0], ['Nạp', 2.6], ['Nén', 4.5], ['Nổ', 6.2], ['Xả', 8.1], ['Long Xa', 9.9], ['Bắn đạn khí', 12.2], ['Tất sát cỡ lớn', 15.8], ['Kết', 20.2]];
const CHU = [[2.65, 4.3, 'NẠP', 'Tám luồng khí của tám đạo quân tràn vào xi-lanh'], [4.55, 6.05, 'NÉN', 'Thể tích giảm, áp suất tăng: p·V không đổi'], [6.25, 7.6, 'NỔ', 'Khí bung ra, giáp bay vào ghép'], [8.3, 9.7, 'HÓA THÂN: LONG ÁP', 'Xả hơi, sẵn sàng'], [16.0, 17.5, 'TẤT SÁT CỠ LỚN', 'Long Áp Pháo'], [20.6, 22.4, 'ĐÃ PHÁ TRÙM', '']];
const nv = await taiNhanVat(), xe = nv.xe, K = nv.khung; canh.add(nv.g, nv.rong, nv.trum); nv.rong.visible = false;

// ---------- cảnh nền ----------
const troi = new THREE.Mesh(new THREE.SphereGeometry(190, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { toi: { value: 0 }, gio: U.gio }, vertexShader: 'varying vec3 vd; void main(){ vd = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 vd; uniform float toi, gio; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
  void main(){ vec3 e = normalize(vd); float y = e.y; vec3 d = e; vec3 c = mix(vec3(.30, .10, .19), vec3(.052, .045, .16), smoothstep(-.02, .42, y)); c = mix(c, vec3(.012, .014, .055), smoothstep(.35, 1., y)); c += vec3(.55, .20, .12) * exp(-abs(y - .02) * 16.) * .6;
    float b = sin(d.x * 5. + d.y * 9. + sin(d.z * 4.) * 2.) * .5 + .5; c += vec3(.03, .05, .10) * b * b * smoothstep(.05, .5, y); vec3 q = floor(d * 150.); float s = step(.9965, h(q)) * smoothstep(.5, .12, length(fract(d * 150.) - .5)) * 1.6; c += s * smoothstep(.08, .3, y) * (.5 + .5 * sin(gio * 3. + h(q + 1.) * 40.)) * .8;
    vec3 m = normalize(vec3(-.42, .34, 1.)); float a = acos(dot(d, m)); c = mix(c, vec3(.62, .55, .60) * (.80 + .20 * smoothstep(-.2, .5, sin(d.x * 31. + sin(d.y * 23.) * 1.6) * sin(d.y * 37. + 1.))), smoothstep(.155, .153, a)); c += vec3(.35, .22, .30) * exp(-a * 7.) * .6; gl_FragColor = vec4(c * (1. - toi), 1.); }` })); canh.add(troi);
const san = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { xung: { value: new THREE.Vector4(0, 0, 0, 0) }, mauX: { value: new THREE.Color(C.ngoc) }, toi: { value: 0 }, gio: U.gio }, vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
  fragmentShader: `varying vec3 w; uniform vec4 xung; uniform vec3 mauX; uniform float toi, gio; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  vec3 hex(vec2 p){ const vec2 s = vec2(1., 1.7320508); vec4 c = floor(vec4(p, p - vec2(.5, 1.)) / s.xyxy) + .5; vec4 q = vec4(p - c.xy * s, p - (c.zw + .5) * s); vec2 r = dot(q.xy, q.xy) < dot(q.zw, q.zw) ? q.xy : q.zw; vec2 id = dot(q.xy, q.xy) < dot(q.zw, q.zw) ? c.xy : c.zw + .5; r = abs(r); return vec3(.5 - max(dot(r, s * .5), r.x), id); }
  void main(){ vec2 p = w.xz / 1.5; vec3 e = hex(p); float f = length(w.xz - cameraPosition.xz), g = h2(e.yz), aa = fwidth(e.x) + .001; float xa = 1. - smoothstep(9., 30., f); vec3 c = mix(vec3(.050, .045, .125), vec3(.085, .072, .185), mix(.5, g, xa)), n = mix(c * .45, c, smoothstep(.02, .02 + aa * 1.5, e.x)) + vec3(.05, .07, .16) * smoothstep(.07, .05, e.x) * smoothstep(.02, .03, e.x); c = mix(c * .92, n, xa);
    float lane = smoothstep(.10, .05, abs(abs(w.x) - 4.6)) * step(.35, fract(w.z * .22)); c += vec3(.16, .75, .70) * lane * .9; float d = length(w.xz - xung.xy); c += mauX * xung.w * (exp(-pow((d - xung.z) * 1.6, 2.)) * smoothstep(.09, .02, e.x) * 2.4 + exp(-pow((d - xung.z) * 1.1, 2.)) * .22);
    c = mix(c, vec3(.11, .055, .115), smoothstep(22., 95., f)); gl_FragColor = vec4(c * (1. - toi * .75), 1.); }` })); canh.add(san);
const bong = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#05030f', opacity: .55 })); bong.position.y = .004; bong.receiveShadow = true; canh.add(bong);
canh.fog = new THREE.Fog('#5a2f50', 24, 120);
{ // bình khí khổng lồ hai bên chiến tuyến
  const n = 46, a = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1.06, 1, 18), new THREE.MeshToonMaterial({ color: '#33295c' }), n), b = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.03, 1.03, 1, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#fff' }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = -46 + i * 3.6 + rnd(i) * 2, x = s * (13 + rnd(i + 9) * 22), r = 1.3 + rnd(i + 3) * 2, h = 5 + rnd(i + 5) * 14; m.compose(V(x, h / 2, z), q, V(r, h, r)); a.setMatrixAt(i, m); m.compose(V(x, h * (.35 + .3 * rnd(i + 8)), z), q, V(r, .35 + rnd(i + 2), r)); b.setMatrixAt(i, m); b.setColorAt(i, new THREE.Color(TOC8[i % 8]).multiplyScalar(.85)); } canh.add(a, b); }

// ---------- khung xương: kéo tay chân tới điểm ----------
const _a = V(), _b = V(), _q = new THREE.Quaternion(), _g = new THREE.Quaternion();
const NGHI = {}; for (const n in K.x) NGHI[n] = K.x[n].b.getWorldPosition(V());     // nv.g đang ở gốc, tư thế nghỉ
function keo(a, b, c, dich, cui, w = 1) {       // hai khúc a→b→c tới điểm dich (thế giới), khuỷu ngả về hướng cui
  if (w <= 0) return; const A = K.x[a].b, B = K.x[b].b; nv.g.updateWorldMatrix(true, true); nv.g.getWorldQuaternion(_g); const P = A.getWorldPosition(V()), L1 = NGHI[a].distanceTo(NGHI[b]), L2 = NGHI[b].distanceTo(NGHI[c]), D = dich.clone().sub(P), d = kep(D.length(), .05, (L1 + L2) * .995); D.normalize();
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)), n = cui.clone().addScaledVector(D, -cui.dot(D)).normalize(), M = P.clone().addScaledVector(D, x).addScaledVector(n, h), T = P.clone().addScaledVector(D, d);
  for (const [ten, sau, u] of [[a, b, M.clone().sub(P)], [b, c, T.clone().sub(M)]]) { const o = K.x[ten]; _a.copy(NGHI[sau]).sub(NGHI[ten]).normalize(); _b.copy(u).normalize().applyQuaternion(_g.clone().invert()); const q = _q.setFromUnitVectors(_a, _b).clone().multiply(o.w).premultiply(_g); o.b.parent.getWorldQuaternion(_q); q.premultiply(_q.invert()); o.b.quaternion.slerp(q, w); o.b.updateWorldMatrix(false, true); }
}
const viTri = (ten, o) => K.x[ten].b.getWorldPosition(o || V());

// ---------- tư thế ----------
const DAM = { ...nam('T', 1), ...nam('P', 1) }, P = TU_THE, TT = {
  ...P,
  nen: { ...DAM, 'hong@': [0, -.16, 0], duiT: [-46, 0, 20], chanT: [66, 0, 0], duiP: [-40, 0, -22], chanP: [64, 0, 0], bchanT: [-20, 0, -12], bchanP: [-24, 0, 14], bung: [10, 0, 0], nguc: [12, 6, 0], dau: [8, -6, 0] },
  no: { ...nam('T', .2), ...nam('P', .5), 'hong@': [0, .30, 0], duiT: [-14, 0, 14], chanT: [38, 0, 0], duiP: [8, 0, -12], chanP: [30, 0, 0], bchanT: [34, 0, 0], bchanP: [40, 0, 0], bung: [-8, 0, 0], nguc: [-14, 0, 0], dau: [-20, 0, 0], canhT: [14, 0, 62], canhP: [14, 0, -62], cangT: [-28, 0, 10], cangP: [-30, 0, -10] },
  dap: { ...DAM, 'hong@': [0, -.36, 0], duiT: [-82, 0, 22], chanT: [104, 0, 0], duiP: [-6, 0, -24], chanP: [92, 0, 0], bchanT: [-22, 0, -8], bchanP: [10, 0, 10], bung: [16, 0, 0], nguc: [16, 0, 0], dau: [-6, 0, 0], canhT: [30, 0, 46], cangT: [-30, 0, 0], canhP: [-30, 0, -18], cangP: [-50, 0, 0] },
  oai: { ...DAM, 'hong@': [0, -.07, 0], duiT: [-20, 0, 18], chanT: [26, 0, 0], duiP: [4, 0, -20], chanP: [18, 0, 0], bchanT: [-6, 0, -14], bchanP: [-20, 0, 16], nguc: [-4, 22, 0], dau: [2, -20, 0], canhT: [24, 0, 22], cangT: [-62, 0, 0], canhP: [-96, 26, -10], cangP: [-74, 0, 0] },
  nhay: { ...DAM, 'hong@': [0, 0, 0], duiT: [-70, 0, 16], chanT: [92, 0, 0], duiP: [-30, 0, -20], chanP: [84, 0, 0], bung: [10, 0, 0], nguc: [10, 0, 0], canhT: [-40, 0, 60], canhP: [-40, 0, -60], cangT: [-30, 0, 0], cangP: [-30, 0, 0] },
  cuoi: { ...nam('T', .9), ...nam('P', .9), 'hong@': [0, .02, 0], hong: [10, 0, 0], bung: [12, 0, 0], nguc: [12, 0, 0], dau: [-26, 0, 0], duiT: [-78, 0, 24], duiP: [-78, 0, -24], chanT: [80, 0, 0], chanP: [80, 0, 0] },
};
const MOC = [[0, 'dung'], [1.5, 'dung'], [2.4, 'gang'], [4.5, 'gang'], [5.0, 'nen'], [6.1, 'nen'], [6.35, 'no'], [7.55, 'no'], [7.85, 'dap'], [8.35, 'dap'], [8.75, 'oai'], [10.75, 'oai'], [10.95, 'dap'], [11.15, 'nhay'], [11.55, 'nhay'], [11.75, 'cuoi'], [99, 'cuoi']];
function tuThe(t) { let i = MOC.findIndex(m => m[0] > t) - 1; const [a, A] = MOC[i], [b, B] = MOC[i + 1]; return pha(TT[A], TT[B], em(doan(t, a, b))); }

// ---------- đường chạy của Long Xa ----------
const XE = [[10.0, -3.4, 2.2, -9, .5, -.50], [10.35, -3.0, 2.5, -5.2, .25, -.1], [10.75, -2.1, .9, -1.6, .2, .30], [10.9, -1.7, 0, -.5, .15, .06], [11.3, -1.1, 0, .8, 0, 0], [12.0, -1.1, 0, 1.2, 0, 0]];
const xeZ = t => 1.2 + 45 * em(doan(t, 12.0, 15.7)), xeX = t => -1.1 * (1 - em(doan(t, 12, 12.8))) + 1.5 * Math.sin((t - 12) * 2.1) * em(doan(t, 12, 12.6)) * (1 - em(doan(t, 14.9, 15.6)));
function viXe(t) {          // {p, huong, chuc (ngóc đầu), nghieng}
  if (t >= 20.2) return { p: V(0, 0, 46.2), y: Math.PI + 1.02, x: 0, z: 0 };
  if (t < 12) { let i = Math.max(0, XE.findIndex(m => m[0] > t) - 1); if (t <= XE[0][0]) i = 0; const a = XE[i], b = XE[i + 1], k = doan(t, a[0], b[0]), f = (x, y) => tron(x, y, k); return { p: V(f(a[1], b[1]), f(a[2], b[2]), f(a[3], b[3])), y: f(a[4], b[4]), x: f(a[5], b[5]), z: 0 }; }
  const e = .02, dx = (xeX(t + e) - xeX(t - e)) / (2 * e), dz = (xeZ(t + e) - xeZ(t - e)) / (2 * e), ngoc = -.30 * em(doan(t, 12.0, 12.25)) * (1 - em(doan(t, 12.5, 12.95))), phanh = .10 * em(doan(t, 15.2, 15.5)) * (1 - em(doan(t, 15.65, 15.9))), gi = -.13 * ra(doan(t, 17.6, 17.8)) * (1 - em(doan(t, 19, 19.6)));
  return { p: V(xeX(t), 0, xeZ(t) - .9 * ra(doan(t, 17.6, 18.0)) * (1 - em(doan(t, 19.2, 20)))), y: Math.atan2(dx, dz + 2), x: ngoc + phanh + gi, z: -dx * .075 };
}

// ---------- địch ----------
const DICH = [[-2.3, 12.5], [2.6, 16.5], [-1.4, 21], [2.0, 25.5], [-2.8, 30], [1.2, 34.5], [-1.0, 39], [3.0, 41]].map(([x, z], i) => { const g = nv.quai.clone(); g.traverse(o => { if (o.userData.vien) return; }); canh.add(g); return { g, p: V(x, 0, z), i, t: 0 }; });
DICH.forEach((d, i) => { let t = 12.95; while (xeZ(t) < d.p.z - 7.5 && t < 15.6) t += .01; d.t = t; }); nv.quai.visible = false;        // lúc trúng đạn
const TRUM = V(0, 0, 63), PHAT = DICH.flatMap(d => [0, .11].map((k, j) => ({ d, t: d.t - .17 - k + .02, den: d.t - k * .4, j })));

// ---------- đạo cụ hiệu ứng ----------
const O = V(0, 0, 0), NG = V(0, 1.2, 0), GANG = V(-.16, 1.24, .42);
const LUONG = TOC8.map((c, i) => { const a = i * Math.PI / 4 + .3, D = []; for (let k = 0; k <= 9; k++) { const s = k / 9, r = tron(7.5, .0, s ** .8), g = a + s * 4.4; D.push(V(GANG.x * s + Math.cos(g) * r, tron(.3 + 3.4 * rnd(i + 2), GANG.y, s ** 1.5) + Math.sin(s * 9 + i) * .35 * (1 - s), GANG.z * s + Math.sin(g) * r)); } return new Dai(D, .075, c, .85); });
const XOAN = [0, 1].map(i => { const D = []; for (let k = 0; k <= 40; k++) { const s = k / 40, g = s * 15 + i * Math.PI, r = .55 + 1.5 * s * s; D.push(V(Math.cos(g) * r, .05 + s * s * 5.2, Math.sin(g) * r)); } return new Dai(D, .15, i ? C.lua : C.ngoc, 1.25, 260); });
const soi = [...'012345'].map((_, i) => { const D = []; for (let k = 0; k <= 30; k++) { const s = k / 30, g = s * 22 + i * Math.PI / 3; D.push(V(Math.cos(g) * (1.1 - .35 * s), 1.2 + Math.sin(g) * (1.1 - .35 * s), tron(47.6, 62, s))); } return new Dai(D, .10, i % 2 ? C.lua : C.ngoc, 1.4, 260); });
const SOC = ['#2b3358', '#b5482f', '#ecdcbd', '#7a3f33', '#e09a52', '#ecdcbd', '#39508c', '#b5482f', '#5ef0e0'], KHAN = [new Khan(SOC), new Khan(SOC)];
const S_ = hat.sang, K_ = hat.khoi;
for (let i = 0; i < 260; i++) { const a = rnd(i) * 6.28, r = 2 + rnd(i + .5) * 6; S_.them(V(Math.cos(a) * r, rnd(i + .7) * 4, Math.sin(a) * r), V(), 2.6 + rnd(i + .2) * 1.7, .9, .05 + .06 * rnd(i + .9), TOC8[i % 8], { hut: GANG, xoay: 3.5, k: 1.7 }); }                   // nạp
for (let i = 0; i < 300; i++) { const a = rnd(i + 5) * 6.28, r = 1.6 + rnd(i + 5.5) * 3.4; S_.them(V(Math.cos(a) * r, rnd(i + 5.7) * 3.2, Math.sin(a) * r), V(), 4.6 + rnd(i + 5.2) * 1.0, .55, .05 + .05 * rnd(i + 5.9), i % 3 ? C.ngoc : C.vang, { hut: NG, xoay: 2, k: 2 }); } // nén
S_.no(NG, 420, 6.2, { toc: 13, song: 1.1, co: .13, mau: [C.ngoc, C.trang, C.lua, C.vang], can: 2.4, g: -3 }); K_.no(V(0, .2, 0), 70, 6.2, { toc: 15, song: .62, co: .9, mau: [C.khoi, '#9fb3e8', '#7d8fd0'], can: 2.6, g: .6, len: .1, rong: .4 });
S_.no(V(0, .1, 0), 60, 7.85, { toc: 6, song: .6, co: .09, mau: [C.vang, C.trang], len: .5 }); K_.no(V(0, .05, 0), 46, 7.85, { dep: .22, toc: 9, song: .8, co: .42, mau: ['#b8a9d8', '#8d7fbb'], can: 3, g: .4, len: .05, rong: .3 });
for (const [x, y, z] of [[.30, 1.65, -.28], [-.30, 1.65, -.28], [.34, 1.42, -.28], [-.34, 1.42, -.28]]) K_.no(V(x, y - .05, z), 40, 8.35, { toc: 7.5, song: .6, co: .22, mau: [C.trang, '#dfe8ff', '#b9c8f5'], can: 2.8, g: 1.2, len: 0, rai: .85, rong: .03, huong: V(x * 2.2, .45, -.9), loe: .22 });
S_.no(V(-3.4, 2.6, -9), 170, 9.95, { toc: 9, song: .9, co: .13, mau: [C.ngoc, C.trang, C.tim], g: -2, huong: V(.2, 0, .9), loe: .8 }); K_.no(V(-1.7, .1, -.5), 60, 10.88, { toc: 7, song: .9, co: .7, mau: ['#b8a9d8', '#8d7fbb'], can: 3, g: .3, len: 0, rong: .4 }); S_.no(V(-1.7, .1, -.5), 60, 10.88, { toc: 7, song: .5, co: .08, mau: [C.vang, C.lua], len: .4 });
for (let t = 12.0; t < 15.75; t += .016) { const i = Math.round(t * 1e3), b = viXe(t), s = i % 2 ? 1 : -1; K_.them(b.p.clone().add(V(s * .12 + (rnd(i) - .5) * .3, .1, -1.0)), V((rnd(i + 1) - .5) * 2.4, .7 + rnd(i + 2) * 1.2, -2), t, .8, .5 + rnd(i + 4) * .4, i % 3 ? '#a99acb' : '#7f72ad', { can: 2 }); S_.them(b.p.clone().add(V(s * .36, 1.0, -1.75)), V((rnd(i + 3) - .5) * 1.5, rnd(i + 5) * .9, -3.5), t, .4, .20, i % 3 ? C.lua : C.vang, { can: 2, k: 1.5 }); }
for (const d of DICH) { const p = d.p.clone().setY(.5), m = TOC8[d.i % 8]; S_.no(p, 70, d.t, { toc: 8, song: .75, co: .13, mau: [m, C.trang, C.vang], g: -6 }); K_.no(p, 26, d.t, { toc: 4.5, song: .9, co: .8, mau: ['#6b5a9c', '#463763', m], can: 3, g: .8, rong: .25 }); }
const MIENG = V(0, 1.22, 48.1); for (let i = 0; i < 380; i++) { const a = rnd(i + 8) * 6.28, r = 2 + rnd(i + 8.5) * 5, b = rnd(i + 8.3) * 3.14; S_.them(MIENG.clone().add(V(Math.cos(a) * r, Math.sin(b) * r * .6, Math.sin(a) * r)), V(), 15.9 + rnd(i + 8.2) * 1.35, .6, .06 + .07 * rnd(i + 8.9), TOC8[i % 8], { hut: MIENG, xoay: 2.5, k: 1.9 }); }
for (let i = 0; i < 260; i++) { const t = 17.6 + rnd(i + 3) * 1.5, a = rnd(i + 4) * 6.28; S_.them(V(Math.cos(a) * .9, 1.5 + Math.sin(a) * .9, 49 + rnd(i + 6) * 12), V(Math.cos(a) * 4, Math.sin(a) * 4, 14), t, .5, .12, i % 2 ? C.ngoc : C.vang, { k: 1.8 }); }
for (let i = 0; i < 7; i++) S_.no(TRUM.clone().add(V((rnd(i) - .5) * 3, 1 + rnd(i + 1) * 2, -.6)), 26, 17.95 + i * .14, { toc: 7, song: .5, co: .16, mau: [C.trang, C.lua, C.do] });
S_.no(TRUM.clone().setY(1.6), 620, 19.1, { toc: 26, song: 2.0, co: .30, mau: [C.trang, C.vang, C.lua, C.ngoc], can: 1.7, g: -3 }); K_.no(TRUM.clone().setY(1.2), 190, 19.12, { toc: 17, song: 2.6, co: 2.9, mau: ['#ff9a5c', '#e0674f', '#8a4a78', '#5b3f7d', '#ffd9a0'], can: 2.2, g: 1.1, rong: 1, len: .45 });
for (let i = 0; i < 150; i++) S_.them(V((rnd(i + 2) - .5) * 16, rnd(i + 2.2) * 5, 46 + (rnd(i + 2.4) - .5) * 16), V((rnd(i) - .5) * .8, .5 + rnd(i + 1), -.5), 19.6 + rnd(i + 2.6) * 1.8, 2.2, .07, i % 3 ? C.vang : C.ngoc, { can: .6, k: 1.5 });
for (let i = 0; i < 90; i++) { const t = 19.9 + i * .03; K_.them(TRUM.clone().add(V((rnd(i) - .5) * 3, .5, (rnd(i + 1) - .5) * 3)), V((rnd(i + 2) - .5) * 4, 5 + rnd(i + 3) * 5, 0), t, 1.7, 2.2 + rnd(i + 4) * 1.6, ['#ff9a5c', '#e0674f', '#8a4a78', '#5b3f7d'][i % 4], { can: .9, k: .86 }); }
S_.xong(); K_.xong();

// ---------- máy quay: [t, vị trí, điểm nhìn, góc mở]; theo: gắn theo xe ----------
const CAM = [
  { t: [0, 1.25], k: [[0, -1.5, .75, -3.6, .5, 1.3, 6, 46], [1.25, -1.15, .95, -2.9, .5, 1.3, 6, 44]] },
  { t: [1.25, 2.6], k: [[1.25, .55, 1.62, 1.75, -.02, 1.6, 0, 34], [2.6, .22, 1.50, 1.60, -.06, 1.47, .1, 34]] },
  { t: [2.6, 4.5], k: [[2.6, -2.6, .9, 2.9, -.05, 1.2, 0, 40], [4.5, 1.9, 1.5, 2.6, -.1, 1.25, .1, 34]] },
  { t: [4.5, 5.25], k: [[4.5, -.85, 1.50, 1.25, -.12, 1.16, .28, 34], [5.25, -.62, 1.36, 1.05, -.12, 1.14, .28, 30]] },
  { t: [5.25, 6.2], k: [[5.25, .3, .55, 3.0, 0, 1.15, 0, 42], [6.2, .1, .45, 2.3, 0, 1.1, 0, 36]] },
  { t: [6.2, 6.75], k: [[6.2, .6, 1.0, 5.6, 0, 1.6, 0, 50], [6.75, 1.0, .9, 6.4, 0, 1.6, 0, 50]] },
  { t: [6.75, 7.8], k: [[6.75, -2.9, .7, 2.2, 0, 1.35, 0, 42], [7.3, -.6, 1.0, 3.2, 0, 1.45, 0, 40], [7.8, 1.5, 1.5, 2.7, 0, 1.35, 0, 38]] },
  { t: [7.8, 8.6], k: [[7.8, 1.2, .35, 3.1, 0, .9, 0, 42], [8.6, .9, .4, 2.9, 0, 1.0, 0, 42]] },
  { t: [8.6, 9.9], k: [[8.6, -1.1, .55, 3.0, 0, 1.25, 0, 42], [9.9, -.35, 1.35, 2.05, -.02, 1.5, 0, 38]] },
  { t: [9.9, 10.82], k: [[9.9, -2.2, .55, 4.6, -2.0, 2.0, -5, 50], [10.82, -3.0, .6, 4.9, -1.4, 1.2, -1.0, 46]] },
  { t: [10.82, 12.0], k: [[10.82, -5.0, .6, 3.4, -.7, 1.25, .2, 44], [12.0, -4.0, .7, 4.6, -1.0, 1.15, 1.2, 40]] },
  { t: [12.0, 12.8], theo: 1, k: [[12.0, 3.0, .35, 3.6, 0, 1.25, 0, 46], [12.8, 2.4, .4, 3.8, 0, 1.2, 0, 44]] },
  { t: [12.8, 13.85], theo: 1, k: [[12.8, -2.0, 2.5, -4.6, .3, 1.0, 6, 56], [13.85, 1.8, 2.2, -4.4, -.2, 1.0, 6, 58]] },
  { t: [13.85, 14.75], theo: 1, k: [[13.85, -4.2, .8, 1.6, 0, 1.15, .7, 44], [14.75, -3.6, 1.1, 2.8, 0, 1.15, .6, 42]] },
  { t: [14.75, 15.8], theo: 1, k: [[14.75, 3.2, .6, 4.6, 0, 1.2, 0, 42], [15.8, 2.6, .55, 4.2, 0, 1.2, 0, 38]] },
  { t: [15.8, 17.05], k: [[15.8, 2.9, 1.0, 50.6, 0, 1.25, 47.0, 40], [17.05, 1.5, 1.05, 50.2, 0, 1.25, 47.4, 34]] },
  { t: [17.05, 17.6], k: [[17.05, -2.3, 2.6, 42.6, .2, 1.5, 54, 46], [17.6, -2.2, 2.4, 42.2, .2, 1.5, 54, 44]] },
  { t: [17.6, 18.45], k: [[17.6, -7.4, 1.3, 48.5, 0, 1.6, 53.5, 54], [18.45, -8.4, 1.7, 50.5, 0, 1.7, 54.5, 54]] },
  { t: [18.45, 19.1], k: [[18.45, 5.0, .9, 55.6, .2, 2.1, 62.0, 50], [19.1, 5.6, .8, 54.8, .2, 2.1, 62.0, 50]] },
  { t: [19.1, 20.2], k: [[19.1, -3.2, 1.4, 41.5, .2, 3.0, 60, 56], [20.2, -3.6, 1.7, 40.0, .2, 3.4, 60, 58]] },
  { t: [20.2, 99], k: [[20.2, -1.6, .7, 41.2, -.45, 1.5, 46.5, 46], [22.5, -.9, 1.0, 42.0, -.35, 1.5, 46.4, 41]] },
];
const RUNG = [[4.95, .05], [6.2, .32], [7.85, .20], [10.88, .18], [12.05, .05], ...DICH.map(d => [d.t, .05]), [17.6, .12], [19.1, .42]];
function mayQuay(t) {
  const s = CAM.find(c => t >= c.t[0] && t < c.t[1]) || CAM.at(-1), k = s.k, j = Math.max(0, Math.min(k.length - 2, k.findIndex(m => m[0] > t) - 1)), i = k.findIndex(m => m[0] > t) < 0 ? k.length - 2 : j, a = k[i], b = k[i + 1], u = doan(t, a[0], b[0]), e = k.length > 2 ? u : em(u) * .5 + u * .5, v = a.map((x, n) => tron(x, b[n], e)), g = s.theo ? viXe(t).p.setY(0) : O;
  quay.position.set(v[1], v[2], v[3]).add(g); let r = 0; for (const [t0, m] of RUNG) if (t >= t0 && t < t0 + 1) r += m * Math.exp(-(t - t0) * 5); if (t > 17.6 && t < 19.1) r += .035; if (t > 5.3 && t < 6.2) r += .03 * doan(t, 5.3, 6.2);
  const n = f => Math.sin(t * f) * .6 + Math.sin(t * f * 1.73 + 2) * .4; quay.position.x += n(61) * r; quay.position.y = Math.max(.12, quay.position.y + n(73) * r); quay.up.set(n(47) * r * .25, 1, 0); quay.fov = v[7]; quay.updateProjectionMatrix(); quay.lookAt(V(v[4], v[5], v[6]).add(g)); quay.updateMatrixWorld();
}

// ---------- mảnh giáp bay vào ----------
const _t = V(), _r = new THREE.Quaternion(), tenManh = [...new Set(nv.manh.map(a => a.ten))]; nv.manh.forEach(a => {
  const x = K.x[a.x]; a.wi = x.w.clone().invert(); a.d = a.tam.clone().sub(V(0, a.tam.y, 0)).setY((rnd(a.ten.length * 3 + tenManh.indexOf(a.ten)) - .3) * .5); if (a.x === 'dau') a.d.set(a.d.x * 3, 1, .35); else if (a.d.length() < .02) a.d.set(0, .2, 1); a.d.normalize(); a.truc = V(rnd(tenManh.indexOf(a.ten)) - .5, rnd(tenManh.indexOf(a.ten) + 5) - .5, rnd(tenManh.indexOf(a.ten) + 7) - .5).normalize();
  a.t = 6.62 + a.tam.y * .44 + rnd(tenManh.indexOf(a.ten) + 2) * .06; a.tb = a.tam.clone().sub(NGHI[a.x]).applyQuaternion(a.wi); });        // tb: tâm mảnh trong hệ của xương
const MU = Math.min(...nv.manh.filter(a => a.x === 'dau').map(a => a.t));        // lúc mũ chụp xuống thì ẩn tóc
function giapBay(t) { for (const a of nv.manh) { const k = doan(t, a.t - .42, a.t), e = 1 - k * k * k; a.o.visible = t > a.t - .42; if (!a.o.visible) continue; _r.setFromAxisAngle(a.truc, e * 7); a.o.quaternion.copy(_r).multiply(a.q); const g = a.d.clone().applyAxisAngle(V(0, 1, 0), e * 1.6).multiplyScalar(e * 3.2).applyQuaternion(a.wi); a.o.position.copy(a.p).sub(a.tb).applyQuaternion(_r).add(a.tb).add(g); const n = k < 1 ? 1 : 1 + .16 * Math.exp(-(t - a.t) * 16); a.o.scale.copy(a.s).multiplyScalar(n); } }
const PIT = nv.m.M.gang_pit, pit0 = PIT.map(o => o.position.clone()), CAN = (() => { const v = V(), c = V(0, 9, 0); for (const o of PIT) { o.updateMatrix(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); if (v.y < c.y) c.copy(v); } } return c; })();        // CAN: đầu cần đẩy, tính trong hệ cẳng tay

// ---------- một khung hình ----------
export function ve(t) {
  dauKhung(t); U.gio.value = t; mayQuay(t); const b = viXe(t), tr = t >= 10 && t < 99;
  // xe
  nv.rong.visible = tr; nv.rong.position.copy(b.p); nv.rong.rotation.set(b.x, b.y, b.z, 'YXZ'); if (b.x < 0 && t > 12) nv.rong.position.y += Math.sin(-b.x) * .88; const lan = (t < 12 ? b.p.z + (t > 11.3 ? 0 : t * 9) : xeZ(Math.min(t, 15.7))) / .38 + (t > 11.4 && t < 12.1 ? (t - 11.4) ** 2 * 30 : 0); xe.banh_truoc.rotation.x = lan; xe.banh_sau.rotation.x = lan;
  const ha = t < 12 ? .30 * em(doan(t, 10.0, 10.2)) * (1 - em(doan(t, 10.8, 11.1))) + .25 * em(doan(t, 11.4, 11.6)) * (1 - doan(t, 11.8, 12)) : .27 * em(doan(t, 15.9, 16.5)) * (1 - em(doan(t, 19.1, 19.6))) + .12; xe.ham.rotation.x = ha; nv.rong.updateMatrixWorld(true);
  const cuoiXe = t >= 11.72, nhay = t >= 11.1 && t < 11.72;
  // người
  nv.g.position.set(0, 0, 0); nv.g.rotation.set(0, 0, 0); if (cuoiXe) { nv.g.position.set(0, -.02, -.44).applyMatrix4(nv.rong.matrixWorld); nv.g.quaternion.copy(nv.rong.quaternion); } else if (nhay) { const k = doan(t, 11.1, 11.72), bb = V(0, -.02, -.44).applyMatrix4(nv.rong.matrixWorld); nv.g.position.lerp(bb, k); nv.g.position.y += Math.sin(k * Math.PI) * 1.25; nv.g.rotation.y = k * Math.PI * 2; }
  const sau = t >= 6.2, T = { ...tuThe(t) }, tho = Math.sin(t * 2.2), gio = t < 2.4 ? 1 : t < 6.2 ? 2.2 : 0;
  for (const [n, s] of [['T', 1], ['P', -1]]) for (let i = 1; i < 4; i++) { const w = Math.sin(t * (3 + gio * 2.2) - i * .9 + s); T['khan' + n + i] = [-6 * gio - 5 * gio * w, 0, s * 2.5 * gio + 3 * gio * Math.sin(t * 4.1 + i)]; if (i < 3) T['ta' + n + i] = [4 * gio + 4 * gio * Math.sin(t * (3 + gio) - i + s), 0, s * (4 * gio + 3 * gio * Math.sin(t * 4.4 - i * .8))]; }
  T.nguc = (T.nguc || [0, 0, 0]).map((x, i) => i ? x : x + tho * .8); if (t > 5.2 && t < 6.2) { const r = Math.sin(t * 80) * 1.6 * doan(t, 5.2, 6.2); T.nguc = [T.nguc[0] + r, T.nguc[1], r]; } if (t >= 20.2) { T.dau = [-20, -36, 0]; T.nguc = [2, -14, 0]; } if (t > 17.6 && t < 19.1) T.nguc = [T.nguc[0] + Math.sin(t * 70) * .9, T.nguc[1], 0];
  K.dat(T); nv.g.updateMatrixWorld(true);
  const kinh = em(doan(t, 1.45, 1.75)) * (1 - em(doan(t, 2.05, 2.4))); keo('canhT', 'cangT', 'ngonT', V(.150, 1.625, .125).applyMatrix4(nv.g.matrixWorld), V(1, -2.2, .1), kinh);
  // nạp và nén: tay phải đưa ngang ngực, tay trái ấn pít-tông
  const ngang = em(doan(t, 2.5, 3.1)) * (1 - doan(t, 6.1, 6.25)), an = em(doan(t, 4.3, 4.65)) * (1 - doan(t, 6.1, 6.25)), thap = -.13 * em(doan(t, 4.6, 5.0)), keoRa = ra(doan(t, 2.9, 3.3)) * (1 - vao(doan(t, 4.72, 4.95))), q = nv.g.position;
  if (ngang > 0) { keo('canhP', 'cangP', 'banP', V(.06, 1.30 + thap, .36).add(q), V(-1, -.35, .1), ngang); } PIT.forEach((o, i) => o.position.copy(pit0[i]).add(V(0, sau && t > 6.4 ? 0 : -.075 * keoRa + .050 * vao(doan(t, 4.72, 4.95)), 0))); nv.g.updateMatrixWorld(true);
  if (an > 0) { const G = K.x.cangP.b.localToWorld(CAN.clone().add(V(0, -.095 - .075 * keoRa + .05 * vao(doan(t, 4.72, 4.95)), 0))); keo('canhT', 'cangT', 'banT', G, V(1, -.5, .6), an); }
  // cưỡi xe: tay nắm lái, chân đặt bệ, tay phải giơ găng bắn
  const ngoi = doan(t, 11.6, 11.75), X = (x, y, z) => V(x, y, z).applyMatrix4(nv.rong.matrixWorld), H = V(1, 0, 0).applyQuaternion(nv.rong.quaternion); let ngam = 0, dich = null;
  if (t > 12.2 && t < 15.6) { ngam = em(doan(t, 12.25, 12.5)) * (1 - em(doan(t, 15.1, 15.5))); const d = DICH.find(e => e.t > t - .12) || DICH.at(-1), e = DICH[Math.max(0, d.i - 1)], k = d === e ? 1 : em(doan(t, e.t + .12, e.t + .30)); dich = e.p.clone().lerp(d.p, k).setY(.55); } if (t > 15.9 && t < 20.2) { ngam = em(doan(t, 16.0, 16.5)) * (1 - em(doan(t, 19.5, 20))); dich = TRUM.clone().setY(1.7); } if (t >= 20.2) { ngam = 1; }
  if (ngoi > 0) { for (const [n, s] of [['T', 1], ['P', -1]]) { keo('dui' + n, 'chan' + n, 'bchan' + n, X(s * .27, .46, -.26), V(0, .6, 1).applyQuaternion(nv.rong.quaternion).addScaledVector(H, s * .55), ngoi); } keo('canhT', 'cangT', 'banT', X(.30, 1.30, .27), H.clone().setY(-.5), ngoi); keo('canhP', 'cangP', 'banP', X(-.30, 1.30, .27), H.clone().negate().setY(-.5), ngoi * (1 - ngam));
    if (ngam > 0) { const S = viTri('canhP'), D = t >= 20.2 ? V(.30, .9, -.35) : dich.clone().sub(S); D.normalize(); const giat = t < 15.7 ? Math.max(0, ...PHAT.map(p => t > p.t ? Math.exp(-(t - p.t) * 18) : 0)) * .10 : 0; keo('canhP', 'cangP', 'banP', S.addScaledVector(D, .56 - giat), H.clone().negate().setY(-.7), ngam); } }
  { const w = em(doan(t, 8.45, 8.8)) * (1 - em(doan(t, 10.7, 10.9))); if (w > 0) { keo('canhP', 'cangP', 'banP', V(-.47, 1.60, .20), V(-1, -.8, -.1), w); keo('canhT', 'cangT', 'banT', V(.40, 1.02, .16), V(1, 0, -.6), w); } }
  // dạng và mảnh giáp
  nv.dang(sau ? 'giap' : 'thay'); nv.m.hien('mat_cuoi', t < 2.45); nv.m.hien('mat_nghiem', t >= 2.45); const L = nv.L, q1 = doan(t, 6.22, 6.75);
  if (sau && t < 7.8) { for (const n of ['ao_thay', 'khan', 'ban_tay']) nv.m.hien(n, q1 < 1); for (const n of ['kinh_gong', 'toc']) nv.m.hien(n, t < MU); L.toc.loe.value = .6 * (1 - doan(t, 6.6, 7.0)) + .8 * vao(doan(t, 7.0, MU)); nv.m.hien('do_lot', true); L.thay.tan.value = q1 * 2.1 - .05; L.giap.huong.value = -1; L.giap.tan.value = q1 * 2.1 - .05; } else { L.toc.loe.value = L.thay.loe.value; L.thay.tan.value = -9; L.giap.tan.value = 9; L.giap.huong.value = -1; } if (q1 >= 1) L.giap.tan.value = 9;
  if (sau) { L.giap.tan.value = q1 < 1 ? q1 * 2.1 - .05 : 9; giapBay(t); if (q1 < 1) nv.manh.forEach(a => a.o.visible = false); } const ruc = .30 * em(doan(t, 17.2, 17.6)) * (1 - doan(t, 19, 19.4)) * (.7 + .3 * Math.sin(t * 40)); L.giap.loe.value = sau ? Math.max(.8 * (1 - em(doan(t, 6.7, 7.2))), ruc) : 0; nv.manh.forEach(a => { a.o.userData.lop.loe.value = Math.max(t < a.t ? .85 : .85 * Math.exp(-(t - a.t) * 7), ruc); }); L.thay.loe.value = .28 * vao(doan(t, 5.3, 6.2)) + .5 * q1 * (sau ? 1 : 0); L.chung.loe.value = .35 * vao(doan(t, 5.5, 6.2)) * (t < 6.8 ? 1 : 0);
  nv.m.M.gang_ruot.forEach(o => o.material.color.setScalar(1.1 + 1.0 * doan(t, 2.8, 4.4) * (t < 6.2 ? 1 : 0) + 1.4 * doan(t, 4.8, 6) * (t < 6.2 ? 1 : 0)));
  // khăn năng lượng
  { const dai = 1.25 * bat(doan(t, 7.2, 7.7)), co_ = viTri('co'), Q = nv.g.getWorldQuaternion(new THREE.Quaternion()), sau_ = V(0, 0, -1).applyQuaternion(Q), v = t > 12 && t < 15.7 ? (xeZ(t + .02) - xeZ(t - .02)) / .04 / 14 : t > 17.6 && t < 19.4 ? .7 : 0, ng = V(1, 0, 0).applyQuaternion(Q); KHAN.forEach((k, i) => { const s = i ? -1 : 1; k.dat(co_.clone().addScaledVector(sau_, .10).addScaledVector(ng, s * .07), sau_.clone().multiplyScalar(.75 + .55 * v).addScaledVector(ng, s * (.30 - .16 * Math.min(1, v)) + .15 * Math.sin(t * 1.7 + i)).add(V(0, -.36 + .45 * Math.min(1, v), 0)), ng.clone().addScaledVector(V(0, 1, 0), .3 * s), dai, .085, t, i * 2.1); }); }
  // địch
  for (const d of DICH) { const k = doan(t, d.t, d.t + .14); d.g.visible = k < 1; const nh = Math.abs(Math.sin(t * 5 + d.i * 1.3)); d.g.position.copy(d.p).setY(nh * .10); d.g.scale.set(1 + .06 * (1 - nh) + k * .5, 1 - .07 * (1 - nh) - k * .75, 1 + k * .5); d.g.rotation.y = Math.PI + Math.sin(t * 3 + d.i) * .12; const s = t - d.t; if (s > 0 && s < 1.1) { const m = TOC8[d.i % 8], p = d.p.clone().setY(.6); loe(p, 2.2 * ra(doan(s, 0, .12)), m, 1.2 * (1 - doan(s, .05, .3))); vong(p.clone().setY(.06), 3.2 * ra(doan(s, 0, .45)), .3, m, 1.2 * (1 - doan(s, .1, .45))); dung(p.clone().add(V(0, .2 + 1.1 * ra(doan(s, 0, .6)), 0)), .95 * bat(doan(s, .05, .3)), 1 - doan(s, .75, 1.1)); } }
  { const s = doan(t, 17.85, 19.1), v = t < 19.1, g = nv.trum; g.visible = v; g.position.copy(TRUM).add(V(Math.sin(t * 55) * .08 * (s > 0 ? 1 : 0), Math.abs(Math.sin(t * 1.8)) * .06, .9 * s)); g.rotation.set(-.16 * s, Math.PI, Math.sin(t * 1.2) * .03); g.scale.setScalar(1.75 * (1 + .10 * vao(s))); }

  // ----- nạp, nén -----
  LUONG.forEach((l, i) => l.dat(t < 6 ? doan(t, 2.7 + i * .12, 4.15 + i * .06) * 1.35 : 0, .42)); const gx = t > 2.5 && t < 6.2 ? K.x.cangP.b.localToWorld(V(0, .12, 0)) : null;
  vongTron(V(0, .03, 0), 2.6 * bat(doan(t, 2.65, 3.1)) * (1 - .45 * em(doan(t, 4.7, 5.1))) * (1 + 2 * doan(t, 6.2, 6.5)), C.ngoc, (t < 2.65 ? 0 : .65 + .7 * doan(t, 4.7, 6.1)) * (1 - doan(t, 6.2, 6.5)), t * (.5 + 2.5 * doan(t, 4.6, 6.2)));
  if (gx) { loe(gx, .42 + .55 * doan(t, 4.9, 6.1) + .06 * Math.sin(t * 50), C.ngoc, .30 * doan(t, 3.1, 4.4) + .42 * doan(t, 5.3, 6.1), t * .6); for (let i = 0; i < 4; i++) { const s = doan(t, 4.95 + i * .27, 5.25 + i * .27); if (s > 0 && s < 1) vong(gx, 2.6 * (1 - ra(s)), .12, i % 2 ? C.vang : C.ngoc, 1.1 * s, 'cam'); } if (t > 4.93 && t < 5.3) { loe(gx, .9, C.trang, .7 * (1 - doan(t, 4.95, 5.15))); vong(gx, 1.4 * ra(doan(t, 4.95, 5.3)), .25, C.trang, 1 - doan(t, 5, 5.3), 'cam'); } }
  if (t > 1.75 && t < 2.25) loe(V(-.055, 1.69, .16), .22 * Math.sin(doan(t, 1.78, 2.2) * Math.PI), C.trang, .8, .3);        // kính loé sáng
  // ----- nổ -----
  { const s = t - 6.2; if (s > 0 && s < 1.6) { for (let i = 0; i < 3; i++) vong(V(0, .05 + i * .02, 0), (9 - i * 2) * ra(doan(s, i * .09, .8 + i * .1)), .22, [C.trang, C.ngoc, C.lua][i], 1.3 * (1 - doan(s, .25, .85 + i * .1))); vong(NG, 6 * ra(doan(s, 0, .5)), .12, C.trang, 1 - doan(s, .1, .5), 'cam'); cot(V(0, 0, 0), .9 + .5 * ra(doan(s, 0, .4)), 15, C.ngoc, .32 * (1 - doan(s, .4, 1.2))); cot(V(0, 0, 0), .55, 18, C.trang, .30 * (1 - doan(s, .1, .5))); } XOAN.forEach((x, i) => x.dat(t > 6.25 && t < 8 ? doan(t, 6.3 + i * .08, 7.6) * 1.45 : 0, .45)); }
  for (const a of nv.manh) { const s = t - a.t; if (s > -.01 && s < .16 && a.o.geometry.attributes.position.count > 60) { const p = K.x[a.x].b.localToWorld(a.tb.clone()); loe(p, .26 * (1 - s / .18), C.ngoc, .30); } }        // tia lửa khi khớp
  { const s = t - 7.85; if (s > 0 && s < .8) { vong(V(0, .06, 0), 5 * ra(doan(s, 0, .6)), .2, C.vang, 1.1 * (1 - doan(s, .15, .6))); } const h = t - 9.15; if (h > 0 && h < .6) loe(viTri('dau').add(V(-.09, .155, .17)), .42 * ra(doan(h, 0, .1)), C.trang, .6 * (1 - doan(h, .1, .5))); }
  // ----- cổng rồng -----
  { const c = V(-3.4, 2.6, -9), n = V(.35, 0, 1).normalize(), k = bat(doan(t, 9.7, 10.05)) * (1 - vao(doan(t, 10.6, 10.95))); if (t > 9.7 && t < 10.95) { vongTron(c, 2.9 * k, C.ngoc, 1.5, t * 2, n); vongTron(c.clone().addScaledVector(n, .1), 2.0 * k, C.lua, 1.1, -t * 3, n); vong(c, 3.3 * k, .25, C.ngoc, 1, n); loe(c, 4 * k, C.ngoc, .5); } const s = t - 10.88; if (s > 0 && s < .7) vong(V(-1.7, .06, -.5), 5 * ra(doan(s, 0, .6)), .22, C.ngoc, 1.1 * (1 - doan(s, .1, .6))); }
  // ----- bắn đạn khí -----
  for (const p of PHAT) { const s = doan(t, p.t, p.den); if (t < p.t || t > p.den + .02) continue; const b0 = viXe(p.t), a = b0.p.clone().add(V(-.42, 1.42, .55)), z = p.d.p.clone().setY(.6), d = z.clone().sub(a).normalize(), v = a.clone().lerp(z, s), m = TOC8[p.d.i % 8]; dan(v, d, .08, .60, m, 1.0); dan(v, d, .04, .46, C.trang, 1.2); if (s < .5) { loe(a.clone().lerp(b.p.clone().add(V(-.42, 1.42, .6)), .8), .7, m, .6 * (1 - s * 2), s); } }
  if (t > 12 && t < 15.75) { const v = doan(t, 12, 12.4) * (1 - doan(t, 15.2, 15.75)); for (const s of [1, -1]) loe(X(s * .37, 1.0, -1.82), .5 + .15 * Math.sin(t * 70 + s), C.lua, .8 * v); for (const z of [.98, -.88]) vong(X(0, .37, z).add(V()), .0001, .1, C.ngoc, 0); }
  // ----- tất sát -----
  if (t > 15.8 && t < 20.2) {
    const m = X(0, 1.17, 1.98), n = doan(t, 15.95, 17.5), rung = Math.sin(t * 60) * .05; if (t < 17.6) { loe(m, .45 + .75 * n + rung, C.ngoc, .35 + .35 * n, t); dan(m, V(0, 0, 1), .04 + .13 * n, .04 + .13 * n, C.trang, 1.2); for (let i = 0; i < 5; i++) { const s = doan(t, 16.1 + i * .28, 16.5 + i * .28); if (s > 0 && s < 1) vong(m, 2.8 * (1 - ra(s)), .10, i % 2 ? C.lua : C.ngoc, s, 'cam'); } loe(viTri('banP').add(V(0, .05, .1)), .3 + .6 * n, C.lua, .7 * n); }
    const d = V(0, 0, 1); for (let i = 0; i < 4; i++) { const k = bat(doan(t, 16.3 + i * .2, 16.65 + i * .2)) * (1 - doan(t, 19.0, 19.2)); if (k > 0) vongTron(m.clone().add(V(0, .12 * i, .7 + i * 1.5)), (1.0 + i * .42) * k, i % 2 ? C.lua : C.ngoc, .85, (i % 2 ? -1 : 1) * t * (2 + i), d); }
    const b1 = doan(t, 17.6, 17.8), tat = 1 - em(doan(t, 18.98, 19.16)); if (t > 17.6 && tat > 0) { const q = m.clone().lerp(TRUM.clone().setY(2.0), vao(b1)); const r = (.40 + .04 * Math.sin(t * 90)) * ra(b1) * tat; tia(m, q, r, C.ngoc, .8); tia(viTri('banP').add(V(0, .05, .2)), q, r * .30, C.lua, .7); loe(m, 1.5, C.ngoc, .40 * tat); loe(q, 2.2 + .4 * Math.sin(t * 77), C.vang, .55 * tat); for (let i = 0; i < 3; i++) { const s = (t * 3 + i / 3) % 1; vong(q.clone().add(V(0, 0, -.7)), .8 + 3 * s, .18, i % 2 ? C.lua : C.ngoc, (1 - s) * tat, d); } soi.forEach((x, i) => x.dat(((t - 17.6) * 1.5 + i * .23) % 1.5, .38)); } else soi.forEach(x => x.dat(0)); } else soi.forEach(x => x.dat(0));
  { const s = t - 19.1, c = TRUM.clone().setY(1.8); if (s > 0 && s < 2.6) { for (let i = 0; i < 3; i++) vong(TRUM.clone().setY(.08 + i * .03), (30 - i * 8) * ra(doan(s, i * .12, 1.5 + i * .2)), .16, [C.trang, C.vang, C.ngoc][i], 1.3 * (1 - doan(s, .4, 1.6))); vong(c, 13 * ra(doan(s, 0, .8)), .1, C.trang, 1 - doan(s, .1, .8), 'cam'); loe(c, 15 * ra(doan(s, 0, .15)), C.vang, 1.3 * (1 - doan(s, .1, 1.1))); cot(TRUM, 2.4 + 1.3 * ra(doan(s, 0, .5)), 40, C.lua, .7 * (1 - doan(s, .5, 2.2))); cot(TRUM, 1.3, 46, C.trang, .5 * (1 - doan(s, .2, 1.3))); } if (s > 1.1) { loe(TRUM.clone().setY(3), 9, C.lua, .38); dung(TRUM.clone().add(V(2.2, 8.6, 4)), 4.0 * bat(doan(s, 1.3, 1.65)), 1); } }
  if (t >= 20.2) { const s = t - 20.2; loe(viTri('dau').add(V(0, .12, -.2)), .9 * Math.sin(kep(s / .7) * Math.PI), C.ngoc, .8); }

  // ----- ánh sáng và hậu kỳ -----
  const toi = em(doan(t, 4.6, 5.6)) * (1 - doan(t, 6.2, 6.4)) * .72 + em(doan(t, 16, 17.2)) * (1 - doan(t, 17.6, 17.75)) * .6 + .3 * doan(t, 17.6, 17.8) * (1 - doan(t, 19.1, 19.2)); troi.material.uniforms.toi.value = toi; san.material.uniforms.toi.value = toi; bauTroi.intensity = 1.5 * (1 - toi * .55); nang.intensity = 2.1 * (1 - toi * .45); troi.position.copy(quay.position);
  const X1 = san.material.uniforms.xung.value; if (t < 4.6) X1.set(0, 0, 6 - ((t * 5) % 6), t > 2.7 ? .5 : 0); else if (t < 6.2) X1.set(0, 0, 4 - ((t * 9) % 4), .9); else if (t < 8) X1.set(0, 0, (t - 6.2) * 22, 1.6 * (1 - doan(t, 6.4, 7.9))); else if (t < 10.8) X1.set(0, 0, (t - 7.85) * 12, 1.2 * (1 - doan(t, 7.9, 8.8))); else if (t < 17.5) X1.set(b.p.x, b.p.z, t < 12 ? (t - 10.88) * 12 : 1.6, t < 12 ? 1 - doan(t, 10.9, 11.7) : .6); else X1.set(0, 63, (t - 19.1) * 24, t > 19.1 ? 2 * (1 - doan(t, 19.3, 21.4)) : 0);
  denTheo(t > 12 ? b.p : O); const Y = cuoi.uniforms; Y.trang.value = t > 6.12 && t < 6.6 ? (t < 6.2 ? doan(t, 6.12, 6.2) * .9 : .95 * (1 - ra(doan(t, 6.22, 6.55)))) : t > 19.04 && t < 19.7 ? (t < 19.1 ? doan(t, 19.04, 19.1) : 1 - ra(doan(t, 19.12, 19.38))) : t >= 20.2 && t < 20.4 ? .6 * (1 - doan(t, 20.2, 20.4)) : t > 17.58 && t < 17.8 ? .6 * (1 - doan(t, 17.6, 17.78)) : 0;
  Y.lech.value = .03 * Math.max(...[6.2, 7.85, 17.6, 19.1].map(a => t > a ? Math.exp(-(t - a) * 7) : 0)) + (t > 17.6 && t < 19.1 ? .005 : 0); Y.toc.value = t > 12.05 && t < 15.3 ? .22 * doan(t, 12.05, 12.4) : t > 5.3 && t < 6.2 ? .28 * doan(t, 5.3, 6.1) : t > 17.6 && t < 19.1 ? .15 : t > 11.05 && t < 11.7 ? .18 : 0; Y.toi.value = .38 + toi * .3; loa.strength = .42;
  hau.render();
}

// ---------- chạy ----------
const Q = new URLSearchParams(location.hash.slice(1)), W = +Q.get('w') || 1280, Hh = +Q.get('h') || 720;
if (Q.has('to')) {          // bảng ảnh để soi
  const ds = Q.get('to').split(',').map(Number), cot_ = +Q.get('cot') || 4; co(W, Hh); hat.cao.value = Hh * .5; const c = document.createElement('canvas'); c.width = W * cot_; c.height = Hh * Math.ceil(ds.length / cot_); const g = c.getContext('2d'); ds.forEach((t, i) => { ve(t); g.drawImage(may.domElement, i % cot_ * W, Math.floor(i / cot_) * Hh); g.fillStyle = '#fff'; g.font = '16px sans-serif'; if (!Q.has('sach')) g.fillText(t.toFixed(2), i % cot_ * W + 8, Math.floor(i / cot_) * Hh + 20); }); document.body.replaceChildren(c); document.body.style.cssText = 'margin:0;padding:0;display:block'; c.style.display = 'block';
} else {
  const $ = s => document.querySelector(s), kg = $('#khung'); $('#cho').remove(); kg.prepend(may.domElement); let t = +Q.get('t') || 0, chay = !Q.has('t'), truoc = performance.now(), ti = 1, cham = 1, tb = 16;
  const khop = () => { const w = Math.min(kg.clientWidth * Math.min(devicePixelRatio, 1.5), 1600) * ti; co(Math.round(w), Math.round(w * 9 / 16)); hat.cao.value = w * 9 / 16 * .5; }; new ResizeObserver(khop).observe(kg); khop();
  const nut = $('#chay'), thanh = $('#thanh'), moc = $('#moc'), datNut = () => { nut.textContent = chay ? 'Dừng' : t >= DAI ? 'Xem lại' : 'Phát'; }; CHUONG.forEach(([n, s]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { t = s; chay = true; datNut(); }; b.dataset.s = s; moc.append(b); });
  const doi = () => { if (t >= DAI) t = 0; chay = !chay; datNut(); }; nut.onclick = doi; kg.onclick = doi; thanh.max = DAI; thanh.oninput = () => { t = +thanh.value; chay = false; datNut(); }; $('#cham').onclick = e => { cham = cham === 1 ? .35 : 1; e.target.setAttribute('aria-pressed', cham !== 1); }; $('#to').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#khung').requestFullscreen();
  addEventListener('keydown', e => { if (e.target.matches('button, input') && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); doi(); } if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (e.target === thanh) return; t = kep(t + (e.key === 'ArrowRight' ? .1 : -.1), 0, DAI); chay = false; datNut(); } });
  const chu = $('#chu'), to = $('#chu b'), nho = $('#chu span'); let cu = null, dem = 0; datNut();
  const lap = n => { const dt = Math.max(0, Math.min(.1, (n - truoc) / 1000));   // khung hình đầu có thể tới trước mốc truoc: không để dt âm truoc = n; if (chay && !document.hidden) { tb = tb * .95 + dt * 50; if (++dem % 60 === 0 && tb > 45 && ti > .5) { ti *= .82; khop(); } t += dt * cham; if (t >= DAI) { t = DAI; chay = false; datNut(); } } ve(Math.min(t, DAI - .001)); thanh.value = t;
    const c = CHU.find(x => t >= x[0] && t < x[1]); if (c !== cu) { cu = c; chu.className = ''; if (c) { to.textContent = c[2]; nho.textContent = c[3]; void chu.offsetWidth; chu.className = 'hien'; } } [...moc.children].forEach((b, i) => b.classList.toggle('dang', t >= CHUONG[i][1] && t < (CHUONG[i + 1]?.[1] ?? 99))); requestAnimationFrame(lap); }; requestAnimationFrame(lap);
}
document.title = 'Hóa thân: Long Áp'; window.ve = ve;
