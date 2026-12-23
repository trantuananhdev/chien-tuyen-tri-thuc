// Cảnh 3D: sàn diễn cho màn hình chính/chuẩn bị (quân đứng nghỉ) và trận đánh (mô phỏng -> hình ảnh, hiệu ứng, thanh máu).
import { THREE, V, may, canh, quay, hau, co, denTheo, nang, bauTroi, taiModel, Khung, loa } from '../../hoa-than/nguon/san-khau.js';
import { CLIP, DAI, ap } from '../../hoa-than/nguon/dong-tac.js';
import { TOC_THEO, CONG_HUONG } from './luat.js';
import { DT, SAN } from './tran.js';
import { hieu as amHieu, nhac as amNhac, amDai } from './am-thanh.js';
import { taiKySi } from './ky-si.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const DO = Math.PI / 180, goc = { che: 'bat', rong: 0, cao: 0, bo: null, nho: 0 };
let che = 'nghi', cam = { x: 0, y: 6.5, z: 21, nhin: V(0, 1.6, 0) }, rung = 0, dongHo = 0, ve2 = null, ctx = null, lop = null;
const NHOM = new THREE.Group(); canh.add(NHOM);
const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, '#fff'); k.addColorStop(.4, 'rgba(255,255,255,.6)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

// ----- khởi tạo, đổi cỡ -----
export function khoiTao(goc_) {
  may.domElement.id = 'ba'; goc_.prepend(may.domElement); lop = document.createElement('canvas'); lop.id = 'lop2d'; goc_.insertBefore(lop, may.domElement.nextSibling); ctx = lop.getContext('2d');
  nang.shadow.camera.left = -15; nang.shadow.camera.right = 15; nang.shadow.camera.top = 9; nang.shadow.camera.bottom = -9; nang.shadow.camera.far = 60; nang.shadow.mapSize.set(2048, 2048); nang.shadow.camera.updateProjectionMatrix();
  canh.background = new THREE.Color('#2b2552'); canh.fog = new THREE.Fog('#2b2552', 28, 80); bauTroi.intensity = 1.25; loa.strength = .42; loa.radius = .5; loa.threshold = .92;
  const san = new THREE.Mesh(new THREE.CircleGeometry(40, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#4b4488' })); san.receiveShadow = true; canh.add(san);
  const luoi = new THREE.GridHelper(40, 40, '#7a6fd0', '#5a50a8'); luoi.position.y = .01; luoi.material.transparent = true; luoi.material.opacity = .35; canh.add(luoi);
  for (const x of [-16, -8, 0, 8, 16]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.7, .85, 7 + (x % 16 ? 0 : 2), 12), new THREE.MeshToonMaterial({ color: '#3a3470' })), v = new THREE.Mesh(new THREE.CylinderGeometry(.74, .74, .25, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb050').multiplyScalar(1.6) })); t.position.set(x * 1.4, 3.5, -17); v.position.set(x * 1.4, 4.6, -17); t.castShadow = true; canh.add(t, v); }
  doiCo(); addEventListener('resize', doiCo); requestAnimationFrame(vong);
}
// nac: nấc chất lượng, máy vẽ chậm thì tự hạ (xem doNhip). Màn nhỏ nét cao được vẽ dày hơn 1 điểm ảnh cho khỏi mờ.
const NAC = [1, .8, .65, .5]; let nac = 0, net2D = 1, nhip = { n: 0, t: 0 }, vungTran = null, vungLuc = 0;
function doiCo() { const w = innerWidth, h = innerHeight, dpr = window.devicePixelRatio || 1, k = (w > 1000 ? Math.min(1, 1500 / w) : Math.min(1.5, dpr)) * NAC[nac]; net2D = Math.min(2, Math.max(1, dpr)); vungTran = null; co(Math.round(w * k), Math.round(h * k)); may.domElement.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'; lop.width = Math.round(w * net2D); lop.height = Math.round(h * net2D); lop.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none'; quay.fov = w / h < 1.2 ? 44 : 30; quay.updateProjectionMatrix(); }

// ----- giải phóng bộ nhớ khi bỏ một nhóm hình -----
// Đo từng đợt 90 khung hình. Chậm hơn khoảng 37 khung/giây thì hạ một nấc nét; chạy êm một lúc thì thử nâng lại, nấc nào thử lại vẫn chậm thì thôi.
// Hạ nét mà không nhanh hơn (máy đang giới hạn 30 khung/giây, hoặc nghẽn chỗ khác) thì trả lại nét cũ và nghỉ đo một lúc.
let nacSan = 0, dotTot = 0, vuaLen = 0, tbHa = 0, nghiDo = 0;
function doNhip(ms) {
  if (ms > 120) return; nhip.t += ms; if (++nhip.n < 90) return; const tb = nhip.t / nhip.n; nhip = { n: 0, t: 0 }; if (nghiDo > 0) { nghiDo--; return; }
  if (tbHa && tb > tbHa * .92) { tbHa = 0; nghiDo = 12; nac--; doiCo(); return; } tbHa = 0;
  if (tb > 27) { dotTot = 0; if (nac < NAC.length - 1) { if (vuaLen) nacSan = nac + 1; tbHa = tb; nac++; doiCo(); } vuaLen = 0; return; }
  if (vuaLen) vuaLen--; if (++dotTot >= 8 && nac > nacSan) { dotTot = 0; vuaLen = 3; nac--; doiCo(); }
}
function huy(o) { o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) [].concat(x.material).forEach(m => m.dispose()); }); o.removeFromParent(); }

// ----- một hình quân -----
const BO = {};
async function hinhQuan(u) {
  if (u.loai === 'ky') { const k = await taiKySi().catch(() => null); if (k) { const ngoai = new THREE.Group(), trong = new THREE.Group(); trong.add(k.g); ngoai.add(trong); ngoai.scale.setScalar(1.1); ngoai.rotation.y = u.phe === 0 ? Math.PI / 2 : -Math.PI / 2; ngoai.position.set(u.x, 0, u.z); NHOM.add(ngoai);
    return { u, m: { M: {}, hien() {} }, ngoai, trong, khung: null, ky: k, tho: Math.random() * 6, quai: false, truoc: u.phe === 0 ? 1 : -1, cao: 2.5, tien: u.x, quang: 0 }; } }
  const f = u.kieu === 'trum' ? 'trum_binh_ap' : u.kieu === 'quai' ? 'quai' : u.loai === 'ky' ? 'noinang_tan' : u.toc + '_' + u.loai, m = await taiModel('model/' + f + '.glb', { vien: u.kieu === 'trum' ? .012 : .006, sangDo: () => 1.7 }), ngoai = new THREE.Group(), trong = new THREE.Group(); trong.add(m.g); ngoai.add(trong);
  const h = { u, m, ngoai, trong, khung: m.M.quai ? null : new Khung(m.g), tho: Math.random() * 6, quai: !!m.M.quai, truoc: u.phe === 0 ? 1 : -1, cao: u.kieu === 'trum' ? 4.9 : u.kieu === 'quai' ? 1.7 : 1.6, tien: u.x };
  if (m.M.trum) m.hien('trum', false); if (u.kieu === 'quai') { ngoai.scale.setScalar(1.15); } if (u.sao !== undefined) { m.hien('sao2', u.sao >= 2); m.hien('sao3', u.sao >= 3); ngoai.scale.setScalar(u.sao >= 3 ? 1.18 : u.sao >= 2 ? 1.09 : 1); }
  if (u.kieu === 'trum') { m.hien('nut2', false); m.hien('cuong', false); } ngoai.rotation.y = u.phe === 0 ? Math.PI / 2 : -Math.PI / 2; ngoai.position.set(u.x, 0, u.z); NHOM.add(ngoai); return h;
}

// ----- hạt, đạn, vòng sáng -----
const HAT = (() => { const n = 900, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: .5, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; canh.add(p); return { p, ds: [], n }; })();
const mauK = new THREE.Color();
function phun(x, y, z, mau, n = 8, v = 3, song = .6, to = 1) { mauK.set(mau); for (let i = 0; i < n && HAT.ds.length < HAT.n; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - .5; HAT.ds.push({ x, y, z, vx: Math.cos(a) * v * Math.random(), vy: b * v, vz: Math.sin(a) * v * Math.random() * .6, t: song * (.5 + Math.random() * .6), T: song, r: mauK.r * to, g: mauK.g * to, b: mauK.b * to }); } }
const VONG = [], DAN = [], SO = [];
function vong3(x, z, mau, r = 5, song = .6, cao = 0) { const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).multiplyScalar(2), transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, .08 + cao, z); canh.add(m); VONG.push({ m, t: song, T: song, r }); }
function cot(x, z, mau, song = .8, h = 12) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, h, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).multiplyScalar(1.8), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, h / 2, z); canh.add(m); VONG.push({ m, t: song, T: song, r: 0, cot: true }); }
function tia(x0, len, mau, r, song, dam = 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).multiplyScalar(2.2), transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x0 + len / 2, 1.3, 0); m.scale.set(len, r, r); canh.add(m); VONG.push({ m, t: song, T: song, r, len, dam, tia: true }); }
const LE = [0, 26, -26, 52, -52]; function so(x, y, z, txt, mau = '#fff', to = 1) { let n = 0; for (const s of SO) if (s.t > .45 && Math.abs(s.x - x) < 1 && Math.abs(s.z - z) < 1) n++; if (n > 7 && typeof txt === 'number') return; SO.push({ x, y, z, txt, mau, t: .9, to, le: LE[n % 5], cao: (n / 5 | 0) * 16 }); if (SO.length > 40) SO.shift(); }
function ban(a, b, mau) { const m = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(mau).multiplyScalar(2.4) })); canh.add(m); DAN.push({ m, a: V(a.x, 1.1, a.z), b: V(b.x, 1.0, b.z), t: 0 }); }

// ----- trận đánh -----
let T = null, HQ = new Map(), tocDo = 1, nhoDem = 0, cb = null, khoaSk = 0;
export async function vaoTran(tran, cbs) {
  roiCanh(); NHOM.visible = true; vungTran = null; T = tran; cb = cbs; che = 'tran'; HQ = new Map(); tocDo = 1; rung = 0; cam = { x: 0, y: 6.8, z: 22, nhin: V(0, 1.6, 0) };
  await Promise.all(tran.tatCa.map(async u => { cho.add(u); const h = await hinhQuan(u); cho.delete(u); if (T === tran) HQ.set(u, h); else huy(h.ngoai); })); cbs.sanSang?.();   // cho: đang tải, để khung hình đầu không dựng trùng một bản "ma"
}
export const datTocDo = k => tocDo = k;
// sân tập kỹ năng (màn Kỹ năng): trận mô phỏng thu nhỏ, cảnh dịch vào giữa khung el nên chữ đè lên không che quân
let sanEl = null, lech = false;
export async function vaoDemo(tran, el, con = () => true) { sanEl = el; tran.camInit = 0; await vaoTran(tran, { thongBao: null }); if (!con()) { if (T === tran) roiCanh(); } }
export function thoatDemo() { sanEl = null; if (T?.demo) roiCanh(); if (lech) { quay.clearViewOffset(); quay.updateProjectionMatrix(); lech = false; } }
function dichSan() {   // đưa tâm cảnh vào giữa khung sân tập (setViewOffset), và cho trận biết khung rộng hẹp để lấy góc máy
  if (che === 'nghi' ? NHOM.visible && sanNghi?.isConnected && hinhSan.length : T && !T.demo) return;   // khung nghỉ và trận thật tự đặt phần lệch
  if (!sanEl || !T?.demo) { if (lech) { quay.clearViewOffset(); quay.updateProjectionMatrix(); lech = false; } return; }
  const r = sanEl.getBoundingClientRect(), W = innerWidth, H = innerHeight; if (r.width < 40 || r.height < 40) return;
  // phần thật sự trống nằm giữa nhãn tên ở trên và hàng nút ở dưới: đặt tâm cảnh vào đó để nút không che chân nhân vật
  let tren = sanEl.querySelector('.kn-san-t')?.getBoundingClientRect().bottom ?? r.top, duoi = sanEl.querySelector('.kn-ctl')?.getBoundingClientRect().top ?? r.bottom; if (duoi - tren < 90) { tren = r.top; duoi = r.bottom; }
  quay.setViewOffset(W, H, W / 2 - (r.left + r.width / 2), H / 2 - (tren + duoi) / 2, W, H); lech = true; T.asp = r.width / H;
}
// Đặt máy vừa đủ xa để mọi điểm pts nằm gọn trong phần fx, fy của khung hình, nhìn theo hướng cho sẵn (huong: từ điểm nhìn tới máy)
const LEN = V(0, 1, 0);
function vuaKhung(pts, huong, fx, fy) {
  const f = huong.clone().negate(), r = V().crossVectors(f, LEN).normalize(), u = V().crossVectors(r, f), ty = Math.tan(quay.fov * DO / 2) * fy, tx = Math.tan(quay.fov * DO / 2) * quay.aspect * fx, c = V(), d = V(); let D = 0;
  for (const p of pts) c.addScaledVector(p, 1 / pts.length);
  for (let k = 0; k < 8; k++) { let a = -1e9, b = -1e9, l = -1e9, m = -1e9; for (const p of pts) { d.subVectors(p, c); const x = d.dot(r), y = d.dot(u), z = d.dot(f); a = Math.max(a, y / ty - z); b = Math.max(b, -y / ty - z); l = Math.max(l, x / tx - z); m = Math.max(m, -x / tx - z); } D = Math.max(a, b, l, m); c.addScaledVector(u, (a - b) * ty / 2).addScaledVector(r, (l - m) * tx / 2); }
  return { c, D };
}
// sàn diễn lúc nghỉ: đội đứng gọn trong khung el (.san-doi) của trang chính hay màn Chuẩn bị; tat = màn không thấy cảnh 3D thì thôi vẽ cho đỡ nóng máy
let sanNghi = null, tatNghi = false, hangDoi = 0;
export function datSanNghi(el, tat = false) { sanNghi = el || null; tatNghi = tat; hangDoi = 0; cam.vao = true; }
function khungNghi(dt) {
  const n = hinhSan.length, W = innerWidth, H = innerHeight, R = sanNghi?.isConnected ? sanNghi.getBoundingClientRect() : null, hien = !sanNghi || (R && R.width > 80 && R.height >= 90 && R.bottom > 20); NHOM.visible = !!hien;
  if (!R || !hien || !n) return; const a = R.width / R.height, haiHang = n > 3 && a < (n * 1.5 + .6) / 3.4, kieu = haiHang ? 2 : 1;
  if (hangDoi !== kieu * 100 + n) { hangDoi = kieu * 100 + n; const nt = haiHang ? Math.ceil(n / 2) : n, le = haiHang && n % 2 === 0 ? .39 : 0; hinhSan.forEach((h, i) => { const sau = i >= nt, j = sau ? i - nt : i, m = sau ? n - nt : nt; h.sx = (j - (m - 1) / 2) * 1.55 + (sau ? le : -le); h.sz = sau ? -1.9 : 0; }); }
  const pts = []; for (const h of hinhSan) pts.push(V(h.sx - .8, 0, h.sz), V(h.sx + .8, 0, h.sz), V(h.sx, h.u.loai === 'ky' ? 2.6 : 2.15, h.sz));
  const g = (haiHang ? 25 : 11) * DO, lac = Math.sin(dongHo * .2) * .05, K = vuaKhung(pts, V(Math.sin(lac) * Math.cos(g), Math.sin(g), Math.cos(lac) * Math.cos(g)), R.width / W * .94, R.height / H * .9), D = Math.max(7, K.D), k = cam.vao ? 1 : Math.min(1, dt * 5); cam.vao = false;
  cam.D = cam.D && k < 1 ? cam.D + (D - cam.D) * k : D; cam.nhin.lerp(K.c, k); cam.x = cam.nhin.x + Math.sin(lac) * Math.cos(g) * cam.D; cam.y = cam.nhin.y + Math.sin(g) * cam.D; cam.z = cam.nhin.z + Math.cos(lac) * Math.cos(g) * cam.D;
  quay.setViewOffset(W, H, W / 2 - (R.left + R.width / 2), H / 2 - (R.top + R.height / 2), W, H); lech = true;
}
// trận thật: thấy trọn hai bên trong khoảng giữa thanh đầu và bảng kỹ năng. Màn dọc máy đứng sau lưng quân ta (địch ở phía trên), màn ngang nhìn từ bên hông
function khungTran(k) {
  const W = innerWidth, H = innerHeight; T.tuLuc ??= dongHo; if (dongHo - T.tuLuc < 1) k = 1; if (!vungTran || dongHo - vungLuc > .4) { vungLuc = dongHo; const t = document.querySelector('.boss-bar') || document.querySelector('.t-t'), d = document.querySelector('.t-d'); vungTran = d && { t: t ? t.getBoundingClientRect().bottom : 0, d: d.getBoundingClientRect().top }; }
  const vt = vungTran || { t: 0, d: H }, pts = []; for (const u of T.songTa().concat(T.songDich())) { const tr = u.kieu === 'trum', c = tr ? 5.4 : 2.5, b = tr ? 2 : .75; pts.push(V(u.x - b, 0, u.z - b), V(u.x - b, 0, u.z + b), V(u.x + b, 0, u.z - b), V(u.x + b, 0, u.z + b), V(u.x - b, c, u.z), V(u.x + b, c, u.z)); } if (!pts.length) return;
  const g = (T.doc ? 38 : 20) * DO, hx = T.doc ? -Math.cos(g) : 0, hy = Math.sin(g), hz = T.doc ? 0 : Math.cos(g), K = vuaKhung(pts, V(hx, hy, hz), .95, Math.max(.2, (vt.d - vt.t) / H) * .95), D = Math.max(T.doc ? 13 : 12.5, K.D);
  cam.D = cam.D && k < 1 ? cam.D + (D - cam.D) * k : D; cam.nhin.lerp(K.c, k); cam.x = cam.nhin.x + hx * cam.D; cam.y = cam.nhin.y + hy * cam.D; cam.z = cam.nhin.z + hz * cam.D;
  quay.setViewOffset(W, H, 0, H / 2 - (vt.t + vt.d) / 2, W, H); lech = true;
}
let nghiVe = false; export const tamDungVe = b => { nghiVe = b; };   // khi chiếu phim Hóa thân: ngừng vẽ cảnh trận để phim chạy mượt
let lanDung = 0;   // mỗi lần đổi đội hoặc rời cảnh thì tăng: bản đang tải dở của lần cũ bị bỏ
export function roiCanh() { lanDung++; for (const h of HQ.values()) huy(h.ngoai); HQ.clear(); for (const o of [...VONG, ...DAN]) huy(o.m); VONG.length = DAN.length = 0; FXL.splice(0).forEach(f => fxXoa(f.o)); HAT.ds.length = 0; SO.length = 0; if (hinhSan.length) { hinhSan.forEach(h => huy(h.ngoai)); hinhSan.length = 0; } T = null; che = 'nghi'; canh.fog.near = 28; canh.fog.far = 80; ctx?.setTransform(1, 0, 0, 1, 0, 0); ctx?.clearRect(0, 0, lop.width, lop.height); }
// ----- hiệu ứng kỹ năng: mô hình 3 lớp dựng bằng Blender (model/fx_<tộc>.glb: nút co = cơ bản, pro = từ cấp 3, toi = cấp 4), cộng sáng và nở ra theo thời gian -----
const FXG = {}, FXL = [], gltf = new GLTFLoader(), DAI_FX = { rong: 6, tocdo: 3 };   // mẫu đã nạp; hiệu ứng đang sống; chiều dài gốc của mô hình có hướng
export function napFx(toc) { if (FXG[toc] !== undefined) return FXG[toc]; FXG[toc] = null; return gltf.loadAsync('model/fx_' + toc + '.glb').then(g => (FXG[toc] = g.scene), () => (FXG[toc] = false)); }
function fxMo(toc, lv, x, z, r, { huong = 0, song = 1, cao = 0 } = {}) {
  const g = FXG[toc]; if (!g) { if (g === undefined) napFx(toc); return false; }
  const o = g.clone(true), mau = new THREE.Color(TOC_THEO[toc]?.mau || '#5ef0e0').multiplyScalar(1.15);
  o.traverse(m => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ color: mau, vertexColors: !!m.geometry.attributes.color, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); m.frustumCulled = false; m.castShadow = false; } });
  for (const n of o.children) if (n.name === 'pro') n.visible = lv >= 3; else if (n.name === 'toi') n.visible = lv >= 4;
  o.position.set(x, .04 + cao, z); o.rotation.y = huong; o.scale.setScalar(.2); canh.add(o); FXL.push({ o, t: song, T: song, r, dai: DAI_FX[toc] || 0, spin: DAI_FX[toc] ? 0 : 1.6 + lv * .5 }); return true;
}
function fxXoa(o) { o.traverse(m => { if (m.isMesh) m.material.dispose(); }); o.removeFromParent(); }
function hieuUngKn(s, mt) {   // s: sự kiện 'chieu' của Tran.chieuNang (lv: cấp kỹ năng, sc: hệ số sao, r: bán kính tác dụng, m: mục tiêu, ms: các mục tiêu)
  const u = s.u, lv = s.lv || 1, pro = lv >= 3, toi = lv >= 4, r = s.r || 2, sc = s.sc || 1, toc = s.t === 'noinang' && u.toc === 'rong' ? 'rong' : u.toc;
  const vi = u.loai === 'tan' && s.m ? s.m : (u.loai === 'binh' && s.ms?.[0]) ? s.ms[0] : u;
  const huong = s.m ? Math.atan2(-(s.m.z - u.z), s.m.x - u.x) : 0;
  napFx(toc);
  if (u.loai === 'binh') {   // lao vào từng mục tiêu: vệt chạy từ quân tới mục tiêu và nổ tại đó
    let tx = u.x, tz = u.z; for (const m of s.ms || []) { for (let i = 1; i <= 4; i++) phun(tx + (m.x - tx) * i / 4, 1, tz + (m.z - tz) * i / 4, mt, 6, 1.5, .4, 1.8); if (!fxMo(toc, lv, m.x, m.z, 1.5 + .25 * lv, { song: .8 })) vong3(m.x, m.z, mt, 2.4 + .3 * lv, .55); phun(m.x, 1.1, m.z, '#ffffff', 10 + 6 * lv, 4, .5, 2); tx = m.x; tz = m.z; }
    if (toi) vong3(u.x, u.z, '#ffffff', 2.4, .4); return;
  }
  if (!fxMo(toc, lv, vi.x, vi.z, r, { huong, song: .9 + .1 * lv })) {   // chưa nạp xong mô hình: dựng tạm bằng vòng sáng
    vong3(vi.x, vi.z, mt, r, .7); if (pro) { vong3(vi.x, vi.z, '#ffffff', r * .7, .9, .02); cot(vi.x, vi.z, mt, .8, 5 + lv); } if (toi) { vong3(vi.x, vi.z, mt, r * 1.25, 1.1); phun(vi.x, 1, vi.z, mt, 50, 5, 1, 2); }
  }
  if (u.loai === 'ho') for (const m of s.ms || []) { vong3(m.x, m.z, '#7dffa8', 1.7, .7); phun(m.x, .8, m.z, '#7dffa8', 10, 1.6, .8); }
  if (toi && u.loai !== 'ho') vong3(vi.x, vi.z, '#ffffff', r * 1.1, .6, .03); if (s.dut) setTimeout(() => { if (T) vong3(vi.x, vi.z, mt, r * .8, .5); }, 450);
  if (sc > 1.2) phun(vi.x, 1, vi.z, mt, Math.round(12 * sc), 4, .8, 1.8);
}
function hinhSkTran(sk) {
  const mauTa = '#9ff', mauDich = '#f96';
  for (const s of sk) {
    const hu = s.u && HQ.get(s.u), mt = s.u?.toc ? TOC_THEO[s.u.toc].mau : '#ffd27a';
    if (s.k === 'danh') { amHieu(s.xa ? 'cbt_hit_magic' : 'cbt_hit_melee'); const hm = HQ.get(s.m); if (s.xa && hu && hm) ban({ x: s.u.x, z: s.u.z }, { x: s.m.x, z: s.m.z }, mt); else if (hm) phun(s.m.x, 1.1, s.m.z, '#ffe2a8', 4, 2, .3); }
    else if (s.k === 'trung') { if (!hu) continue; const lon = s.d >= 150; if (lon && s.ng) amHieu('cbt_crit'); so(s.u.x, hu.cao * .9, s.u.z, Math.round(s.d), s.u.phe ? '#ffe9a0' : '#ff8a8a', lon ? 1.4 : 1); phun(s.u.x, 1.2, s.u.z, s.u.phe ? '#ffd27a' : '#ff7a7a', lon ? 10 : 4, 2.5, .35); if (s.u.kieu === 'trum' && lon) rung = Math.max(rung, .35); }
    else if (s.k === 'chet') { amHieu(s.u?.kieu === 'trum' ? 'cbt_skill_execute' : 'cbt_unit_death'); if (hu) { phun(s.u.x, 1, s.u.z, s.u.phe ? '#c9a0ff' : '#9fd8ff', 22, 4, .8); if (s.u.kieu === 'trum') { rung = 1.4; } } }
    else if (s.k === 'hoi') { if (hu) { phun(s.u.x, .8, s.u.z, '#7dffa8', 6, 1.4, .8); so(s.u.x, hu.cao, s.u.z, '+' + Math.round(s.d), '#8dffb0'); } }
    else if (s.k === 'chua') { amHieu('cbt_heal'); if (HQ.get(s.m)) vong3(s.m.x, s.m.z, '#7dffa8', 1.6, .6); }
    else if (s.k === 'chieu') { amHieu('cbt_cast_' + s.t); if (hu) { vong3(s.u.x, s.u.z, mt, 2.2, .5); vong3(s.u.x, s.u.z, '#ffffff', 1.2, .35); phun(s.u.x, 1.2, s.u.z, mt, 14, 3, .6, 1.8); if (s.ten) so(s.u.x, hu.cao + .9, s.u.z, (s.lv >= 3 ? '★ ' : '') + s.ten, s.lv >= 3 ? '#ffd24a' : mt, 1.15 + .1 * ((s.lv || 1) - 1)); hieuUngKn(s, mt); if (s.lv >= 3) rung = Math.max(rung, .1 * s.lv); } }
    else if (s.k === 'dung-lai') { VONG.forEach(o => huy(o.m)); VONG.length = 0; }
    else if (s.k === 'ch') { let i = 0; for (const [t, c] of Object.entries(s.ch)) if (c.cap) setTimeout(() => cb.thongBao?.('Cộng hưởng ' + CONG_HUONG[t].ten + (c.cap > 1 ? ' II' : ' I'), TOC_THEO[t].mau), 500 + 650 * i++); }
    else if (s.k === 'phep') { amHieu('cbt_spell_' + s.toc); const mauP = TOC_THEO[s.toc].mau; vong3(s.x, 0, mauP, 6, .9); cot(s.x, 0, mauP, .9); phun(s.x, 1, 0, mauP, 50, 6, .9, 2); if (s.cong) vong3(s.x, 0, '#ffffff', 8, 1.1); rung = Math.max(rung, .5); cb.thongBao?.(TOC_THEO[s.toc].phep + (s.cong ? ' (cộng hưởng!)' : ''), mauP); }
    else if (s.k === 'vua') { amHieu('cbt_skill_execute'); const mauP = TOC_THEO[s.toc].mau; for (let i = 0; i < 4; i++) vong3(-6 + i * 4, 0, mauP, 8, .8 + i * .15); phun(0, 1, 0, mauP, 80, 9, 1, 2); rung = Math.max(rung, .7); cb.thongBao?.('Tất sát: đạo quân ' + TOC_THEO[s.toc].ten, mauP); }
    else if (s.k === 'lon') { amDai('cbt_ultimate_drain', { tuChay: true }); vong3(0, 0, '#5ef0e0', 14, 1.3); cot(2, 0, '#5ef0e0', 1.2, 16); phun(0, 1, 0, '#5ef0e0', 120, 10, 1.2, 2.4); rung = 2; for (let i = 0; i < 5; i++) vong3(-4 + i * 5, 0, '#5ef0e0', 10 + i * 3, 1 + i * .25); phun(8, 1, 0, '#bffcf6', 160, 12, 1.6, 2.6); cb.thongBao?.('HÓA THÂN! Long Áp giáng xuống', '#5ef0e0'); }
    else if (s.k === 'the') { amHieu('cbt_boss_phase'); amNhac(s.n === 3 ? 'trum-3' : 'trum-2'); rung = 1; vong3(s.u.x, s.u.z, s.n === 3 ? '#ff5a3a' : '#ffb050', 9, 1.2); cb.thongBao?.(s.n === 3 ? 'Trùm cuồng nộ!' : 'Trùm gọi hộ vệ!', '#ff8a5a'); }
    else if (s.k === 'long') { amHieu('cbt_skill_cannon'); if (s.m) { const R = s.r || 5.5, n = s.n || 1; for (let i = 1; i < n; i++) setTimeout(() => { if (T) { vong3(s.m.x, s.m.z, '#5ef0e0', R * .9, .6); phun(s.m.x, 1, s.m.z, '#9ffcff', 40, 5, .6, 2); } }, 380 * i); fxMo('rong', s.lv || 1, s.u.x + 1.2, s.u.z, R, { huong: Math.atan2(-(s.m.z - s.u.z), s.m.x - s.u.x), song: 1 }); vong3(s.m.x, s.m.z, '#5ef0e0', R, .8); vong3(s.m.x, s.m.z, '#ffffff', R * .55, .6); cot(s.m.x, s.m.z, '#5ef0e0', .7, 7); phun(s.m.x, 1.2, s.m.z, '#9ffcff', 70, 7, .8, 2.2); for (let i = 1; i <= 5; i++) phun(s.u.x + (s.m.x - s.u.x) * i / 5, 1.3, s.u.z + (s.m.z - s.u.z) * i / 5, '#7ffcf0', 14, 2, .5, 2); } rung = Math.max(rung, .5); if (!T?.demo) cb.thongBao?.('Kỵ Sĩ Rồng phun Long Áp!', '#5ef0e0'); }
    else if (s.k === 'hat') { amHieu('cbt_skill_whirlwind'); vong3(s.x, 0, '#cfe8ff', 7, .9); vong3(s.x, 0, '#ffffff', 4, .7); cot(s.x, 0, '#bfe6ff', .8, 9); phun(s.x, .3, 0, '#e6f6ff', 60, 5, 1, 1.6); rung = Math.max(rung, .5); cb.thongBao?.('Cuồng Phong! Địch bị hất tung', '#bfe6ff'); }
    else if (s.k === 'roi') { if (hu) phun(s.u.x, .2, s.u.z, '#e8dcc0', 10, 2.5, .5); amHieu('cbt_hit_melee'); }
    else if (s.k === 'nap') { amHieu('cbt_skill_cannon_charge'); vong3(s.x + 1, 0, '#5ef0e0', 3.2, .9); vong3(s.x + 1, 0, '#ffffff', 1.8, .9); phun(s.x + 1.2, 1.3, 0, '#7ffcf0', 70, 4, .9, 2.2); cb.thongBao?.('Pháo Chấn Khí: đang dồn sức...', '#5ef0e0'); }
    else if (s.k === 'phao') { amHieu('cbt_skill_cannon'); tia(s.x, 34, '#46e6ff', .8, .7, .5); tia(s.x, 34, '#ffffff', .28, .45, .6); vong3(s.x + 1, 0, '#ffffff', 5, .5); phun(s.x + 2, 1.3, 0, '#9ffcff', 90, 9, .8, 2); rung = 1.3; }
    else if (s.k === 'dam') { amHieu('cbt_boss_roar'); vong3(s.u.x, s.u.z, '#ff8a5a', 5, .7); rung = Math.max(rung, .5); }
  }
}
const hinhSan = [], cho = new Set();
async function hinhMoi(u) { cho.add(u); const h = await hinhQuan(u); if (T) HQ.set(u, h); else huy(h.ngoai); cho.delete(u); }

// ----- sàn diễn: đội đứng nghỉ -----
export async function dungDoi(ds) {          // ds: [{toc, loai, sao}]
  if (T || che !== 'nghi') { roiCanh(); dongHo = 0; } const lan = ++lanDung; if (!sanNghi) cam = { x: 0, y: 2.6, z: 11, nhin: V(0, -.55, 0) };
  // quân đã đứng sẵn thì giữ lại, chỉ dựng quân mới và bỏ quân thừa: mua bán không làm cả đội biến mất rồi hiện lại
  const khoa = d => d.toc + d.loai + (d.sao || 1), san = [...hinhSan], dung = ds.map(d => { const k = san.findIndex(h => khoa(h.u) === khoa(d)); return k >= 0 ? san.splice(k, 1)[0] : null; });
  const kq = await Promise.all(ds.map((d, i) => dung[i] || hinhQuan({ ...d, phe: 0, x: 0, z: 0 }).then(h => { h.ngoai.visible = false; h.ngoai.rotation.y = 0; h.moi = true; return h; })));
  if (lan !== lanDung || che !== 'nghi') { kq.forEach((h, i) => { if (!dung[i]) huy(h.ngoai); }); return; }
  san.forEach(h => huy(h.ngoai)); hinhSan.length = 0; kq.forEach((h, i) => { h.sx = (i - (ds.length - 1) / 2) * 1.55; h.sz = 0; hinhSan.push(h); }); hangDoi = 0; khungNghi(1); for (const h of hinhSan) if (h.moi) { h.moi = false; h.ngoai.position.set(h.sx, 0, h.sz); h.ngoai.visible = true; }
}
export function datCam(c) { Object.assign(cam, c); }
// hiệu ứng nâng sao ở sàn diễn: vòng sáng, cột sáng, mưa tia, quân phình ra rồi co lại
export function hieuUngSao(i, sao) {
  const h = hinhSan[i]; if (!h || che !== 'nghi') return; const x = h.sx, z = h.sz || 0, mau = sao >= 3 ? '#ffd24a' : '#cfe8ff';
  vong3(x, z, mau, 3.4, .8); vong3(x, z, '#ffffff', 5.4, 1.1, .02); cot(x, z, mau, 1.1, sao >= 3 ? 11 : 8); phun(x, 1, z, mau, sao >= 3 ? 110 : 45, 5.5, 1.2, 2.3); h.pop = 1;
  if (sao >= 3) { vong3(x, z, '#ffb040', 8, 1.3); rung = Math.max(rung, .4); }
}

// ----- vòng lặp -----
let truoc = performance.now(), tichLuy = 0, fps = 60;
function vong(now) {
  requestAnimationFrame(vong); const ms = now - truoc, dtt = Math.min(.1, ms / 1000); truoc = now; dongHo += dtt; if (document.hidden || nghiVe || (che === 'nghi' && tatNghi && !VONG.length)) return; doNhip(ms);
  if (che === 'tran' && T) {
    tichLuy += dtt * tocDo; let n = 0; while (tichLuy >= DT && n++ < 12) { tichLuy -= DT; if (!T.xong) { T.buoc(); const sk = T.sk; T.sk = []; if (sk.length) hinhSkTran(sk); } }
    capNhatTran(dtt); if (T.xong && !T.da) { T.da = 1; setTimeout(() => cb?.xong?.(T), 1100); }
    cb?.moi?.(T);
  } else if (che === 'nghi') capNhatNghi(dtt); else return capNhatHieuUng(dtt, true);
  capNhatHieuUng(dtt);
  const rn = Math.sin(dongHo * 60) * rung * .25; quay.position.set(cam.x + rn, cam.y + Math.cos(dongHo * 47) * rung * .2, cam.z); quay.lookAt(cam.nhin); rung = Math.max(0, rung - dtt * 1.6); denTheo(V(che === 'tran' ? 0 : 0, 0, 0)); U_gio(dtt); dichSan(); hau.render(); ve2D();
}
import { U } from '../../hoa-than/nguon/san-khau.js'; const U_gio = d => { U.gio.value += d; };

function capNhatNghi(dt) {
  for (const h of hinhSan) { h.ngoai.position.x += (h.sx - h.ngoai.position.x) * Math.min(1, dt * 9); h.ngoai.position.z += ((h.sz || 0) - h.ngoai.position.z) * Math.min(1, dt * 9); h.khung && ap(h.khung, h.trong, 'nghi', (dongHo + h.tho) % DAI.nghi); h.ky?.cap('nghi', 0, dongHo + h.tho); h.ngoai.rotation.y = Math.sin(dongHo * .5 + h.tho) * .35; if (h.pop > 0) { h.pop = Math.max(0, h.pop - dt * 1.1); const s0 = h.u.sao >= 3 ? 1.18 : h.u.sao >= 2 ? 1.09 : 1; h.ngoai.scale.setScalar(s0 * (1 + Math.sin(h.pop * Math.PI) * .38)); } }
  if (sanNghi) khungNghi(dt); else cam.x = Math.sin(dongHo * .2) * .8;
}
function capNhatTran(dt) {
  for (const u of T.tatCa) if (!HQ.has(u) && !cho.has(u)) hinhMoi(u);
  const ca = T.songTa().concat(T.songDich()); let min = 99, max = -99; for (const u of ca) { min = Math.min(min, u.x); max = Math.max(max, u.x); }
  const asp = T.asp || quay.aspect, tn = Math.tan(quay.fov * DO / 2);
  T.doc = asp < .95 && !T.demo; if (T.docCu !== undefined && T.docCu !== T.doc) { T.camInit = 0; cam.D = 0; } T.docCu = T.doc;   // xoay máy giữa trận: đổi góc nhìn ngay
  if (!T.demo) { khungTran(T.camInit ? Math.min(1, dt * 2.6) : 1); T.camInit = 1; } else {
  const span = Math.max(8, max - min + 5), zc = Math.max(11, span / (2 * tn * asp)) + 1.5, ct = (min + max) / 2, k = T.camInit ? Math.min(1, dt * 2.2) : 1; T.camInit = 1;
  const kx = asp < 1 ? 1 : .6; cam.x += (ct * kx - cam.x) * k; cam.nhin.x += (ct * kx - cam.nhin.x) * k; cam.z += (zc - cam.z) * k; cam.y += (3.2 + zc * .28 - cam.y) * k;
  cam.nhin.y += (1.6 - cam.nhin.y) * k; cam.nhin.z += -cam.nhin.z * k; }
  canh.fog.near = Math.max(28, T.demo ? 0 : (cam.D || 0) * 1.15); canh.fog.far = canh.fog.near + 52;
  for (const [u, h] of HQ) {
    const o = h.ngoai; o.visible = u.song || T.t - (u.tgChet ?? 0) < 2.2; if (!o.visible) continue; h.tien += (u.x - h.tien) * Math.min(1, dt * 14); const lift = u.bay > 0 ? Math.sin(Math.PI * (1 - u.bay / (u.bayDai || 1.5))) * 2.8 : 0; o.position.set(u.x, lift, u.z); o.rotation.z = u.bay > 0 ? Math.sin(T.t * 16) * .3 : 0; const hg = u.huong ?? h.truoc; o.rotation.y += ((hg >= 0 ? Math.PI / 2 : -Math.PI / 2) - o.rotation.y) * Math.min(1, dt * 10);
    const sc = (u.kieu === 'quai' ? 1.15 : u.kieu === 'trum' ? 1 : u.sao >= 3 ? 1.18 : u.sao >= 2 ? 1.09 : 1) * (u.neu > 0 ? 1.06 : 1); o.scale.setScalar(sc);
    let clip = 'nghi', t = (dongHo + h.tho) % DAI.nghi; const trangThai = u.dangLam;
    if (!u.song) { clip = 'chet'; t = Math.min(DAI.chet * .999, T.t - (u.tgChet ?? T.t)); }
    else if (trangThai === 'chay') { clip = 'chay'; t = (dongHo * (u.v / 2) + h.tho) % DAI.chay; }
    else if (trangThai === 'danh' && T.t - (u.tDong ?? -9) < DAI.danh) { clip = 'danh'; t = T.t - u.tDong; }
    else if (trangThai === 'phep' && T.t - (u.tDong ?? -9) < DAI.phep) { clip = 'phep'; t = T.t - u.tDong; }
    else if (u.tt?.choang > 0) { clip = 'trung'; t = (dongHo * 2) % DAI.trung; }
    if (h.ky) { const d = u.song ? (trangThai === 'chay' ? Math.max(0, T.t - (h.tChay ?? T.t)) : 0) : 0; if (trangThai === 'chay') h.quang += u.v * dt; h.ky.cap(clip, t, dongHo + h.tho, h.quang); }
    else if (h.quai) { h.trong.position.y = u.song ? Math.abs(Math.sin(dongHo * 6 + h.tho)) * (trangThai === 'chay' ? .18 : .04) : 0; h.trong.rotation.z = u.song ? 0 : 1.4; h.trong.position.z = trangThai === 'danh' ? Math.sin((T.t - u.tDong) * 12) * .35 : 0; if (!u.song) h.trong.scale.setScalar(Math.max(.01, 1 - (T.t - u.tgChet) * .6)); }
    else { if (clip !== h.clip) h.clip = clip; ap(h.khung, h.trong, clip, Math.max(0, t)); }
    if (u.kieu === 'trum') { h.m.hien('nut2', u.thePha >= 1); h.m.hien('cuong', u.thePha >= 2); if (u.baoVe > 0) o.scale.setScalar(1 + Math.sin(dongHo * 40) * .015); }
  }
}
function capNhatHieuUng(dt, chiVe) {
  const d = HAT.ds, P = HAT.p.geometry.attributes.position.array, C = HAT.p.geometry.attributes.color.array; let k = 0;
  for (let i = d.length - 1; i >= 0; i--) { const p = d[i]; p.t -= dt; if (p.t <= 0) { d[i] = d[d.length - 1]; d.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 4 * dt; }
  for (const p of d) { const a = p.t / p.T; P[k * 3] = p.x; P[k * 3 + 1] = Math.max(.05, p.y); P[k * 3 + 2] = p.z; C[k * 3] = p.r * a; C[k * 3 + 1] = p.g * a; C[k * 3 + 2] = p.b * a; k++; }
  HAT.p.geometry.setDrawRange(0, k); HAT.p.geometry.attributes.position.needsUpdate = HAT.p.geometry.attributes.color.needsUpdate = true;
  for (let i = VONG.length - 1; i >= 0; i--) { const v = VONG[i]; v.t -= dt; const a = Math.max(0, v.t / v.T); if (v.tia) { v.m.material.opacity = a * v.dam; const rr = v.r * (.3 + a * .9); v.m.scale.set(v.len, rr, rr); } else if (v.cot) { v.m.material.opacity = a * .55; v.m.scale.set(1 + (1 - a) * .6, 1, 1 + (1 - a) * .6); } else { v.m.scale.setScalar(.3 + (1 - a) * v.r); v.m.material.opacity = a * .9; } if (v.t <= 0) { huy(v.m); VONG.splice(i, 1); } }
  for (let i = FXL.length - 1; i >= 0; i--) { const f = FXL[i]; f.t -= dt; const a = Math.max(0, f.t / f.T), k = 1 - a, e1 = 1 - (1 - Math.min(1, k * 3)) ** 3; if (f.t <= 0) { fxXoa(f.o); FXL.splice(i, 1); continue; }
    if (f.dai) f.o.scale.set(f.r / f.dai * (.3 + .7 * e1), (.5 + .5 * e1) * (f.dai === 6 ? .9 : .8), (.5 + .5 * e1) * (f.dai === 6 ? .9 : .8)); else { f.o.scale.setScalar(f.r * .72 * (.25 + .8 * e1) * (1 + k * .15)); f.o.rotation.y += f.spin * dt; }
    const op = Math.min(.62, a * 1.6); f.o.traverse(m => { if (m.isMesh) m.material.opacity = op; }); }
  for (let i = DAN.length - 1; i >= 0; i--) { const b = DAN[i]; b.t += dt / .22; if (b.t >= 1) { huy(b.m); DAN.splice(i, 1); continue; } b.m.position.lerpVectors(b.a, b.b, b.t); b.m.position.y += Math.sin(b.t * Math.PI) * .5; }
}
const v3 = V();
function chieu(x, y, z, W, H) { v3.set(x, y, z).project(quay); return [(v3.x * .5 + .5) * W, (-v3.y * .5 + .5) * H, v3.z < 1]; }
function ve2D() {
  const W = innerWidth, H = innerHeight; ctx.setTransform(net2D, 0, 0, net2D, 0, 0); ctx.clearRect(0, 0, W, H); if (che !== 'tran' || !T) return; ctx.textAlign = 'center';
  for (const [u, h] of HQ) { if (!u.song) continue; const [x, y, ok] = chieu(u.x, h.cao + .3, u.z, W, H); if (!ok) continue; const w = u.kieu === 'trum' ? 0 : (u.kieu === 'quai' ? 38 : 46) * Math.max(.55, Math.min(1, H / (2 * Math.tan(quay.fov * DO / 2) * quay.position.distanceTo(HQ.get(u).ngoai.position)) / 42)), r = Math.max(0, u.hp / u.hpMax); if (!w) continue;
    ctx.fillStyle = 'rgba(10,8,30,.75)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 7); ctx.fillStyle = u.phe ? '#ff6b6b' : r > .35 ? '#5ef09a' : '#ffd24a'; ctx.fillRect(x - w / 2, y, w * r, 5);
    if (u.manaMax && !u.phe) { const mr = Math.min(1, u.mana / u.manaMax); ctx.fillStyle = 'rgba(10,8,30,.75)'; ctx.fillRect(x - w / 2 - 1, y + 6, w + 2, 5); ctx.fillStyle = mr >= 1 ? (Math.sin(dongHo * 14) > 0 ? '#ffffff' : '#7fd0ff') : '#4a93f5'; ctx.fillRect(x - w / 2, y + 7, w * mr, 3); }
    if (u.khien > 0) { ctx.fillStyle = '#9fe8ff'; ctx.fillRect(x - w / 2, y - 3, w * Math.min(1, u.khien / u.hpMax), 2); }
    if (!u.phe && !u.nho) { ctx.fillStyle = TOC_THEO[u.toc].mau; ctx.fillRect(x - w / 2 - 6, y - 1, 4, 7); if (u.sao > 1) { ctx.fillStyle = '#ffd24a'; ctx.font = '11px sans-serif'; ctx.fillText('★'.repeat(u.sao), x, y - 4); } }
    if (u.tt?.chay > 0) { ctx.font = '12px sans-serif'; ctx.fillText('🔥', x + w / 2 + 8, y + 6); } if (u.tt?.choang > 0) { ctx.font = '12px sans-serif'; ctx.fillText('💫', x, y - 14); } if (u.tt?.cham > 0) { ctx.font = '12px sans-serif'; ctx.fillText('🐌', x - w / 2 - 8, y + 6); } if (u.tt?.giap > 0) { ctx.font = '12px sans-serif'; ctx.fillText('💔', x + w / 2 + 8, y - 6); } }
  const dt = 1 / 60; for (let i = SO.length - 1; i >= 0; i--) { const s = SO[i]; s.t -= dt; if (s.t <= 0) { SO.splice(i, 1); continue; } s.y += dt * 1.2; const [x, y, ok] = chieu(s.x, s.y, s.z, W, H); if (!ok) continue; ctx.globalAlpha = Math.min(1, s.t * 2.5); ctx.font = `800 ${Math.round(15 * s.to * (1 + (s.t > .75 ? (s.t - .75) * 2 : 0)))}px "Segoe UI",sans-serif`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,8,30,.9)'; let sx = x + s.le; const sy = y - s.cao; if (typeof s.txt === 'string' && s.txt.length > 6) { const nua = ctx.measureText(s.txt).width / 2 + 6; sx = Math.max(nua, Math.min(W - nua, sx)); } ctx.strokeText(s.txt, sx, sy); ctx.fillStyle = s.mau; ctx.fillText(s.txt, sx, sy); ctx.globalAlpha = 1; }
}
