// Kỵ Sĩ Rồng (tướng bậc 7): thầy mặc giáp ngọc lục ngồi trên Long Xa, chiếc xe rồng hai bánh chạy bằng khí nén.
// Dựng từ hai mô hình của bộ thiết kế Hóa thân (hoa-than/model: nhan-vat.glb và rong.glb), ghép lại như cảnh cưỡi xe trong đoạn phim.
// Tay chân đặt bằng IK (kéo hai khúc tới điểm cần tới) giống hệt đoạn phim, nên dáng ngồi, nắm tay lái, đặt chân lên bệ không lệch.
import { THREE, V, taiModel, lopMoi, Khung, matKinh } from '../../hoa-than/nguon/san-khau.js';

const DO = Math.PI / 180, kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), em = k => k * k * (3 - 2 * k), doan = (t, a, b) => em(kep((t - a) / (b - a)));
const GOC = { canhT: [0, 0, -25], canhP: [0, 0, 25] }, AO = /^(ao_thay|khan|ban_tay)$/;
const nam = (b, k) => { const d = b === 'T' ? -1 : 1; return { ['ngon' + b]: [0, 0, d * 82 * k], ['dot' + b]: [0, 0, d * 95 * k] }; };
// dáng ngồi trên xe (chép từ "cuoi" trong phim)
const NGOI = { ...nam('T', .9), ...nam('P', .9), 'hong@': [0, .02, 0], hong: [10, 0, 0], bung: [12, 0, 0], nguc: [12, 0, 0], dau: [-26, 0, 0], duiT: [-78, 0, 24], duiP: [-78, 0, -24], chanT: [80, 0, 0], chanP: [80, 0, 0] };
const CHO = V(0, -.02, -.44);     // chỗ ngồi: vị trí người so với gốc xe
const _a = V(), _b = V(), _q = new THREE.Quaternion(), _g = new THREE.Quaternion();
const nhan = m => { for (const t in m.M) m[t] = m.M[t].length > 1 && !m.M[t][0].parent.isBone ? m.M[t][0].parent : m.M[t][0]; return m; };   // gom các mảnh cùng tên về một nút để xoay bánh, hàm

export async function taiKySi() {
  const L = { thay: lopMoi(), giap: lopMoi(), toc: lopMoi(), chung: lopMoi() };
  const m = await taiModel('model/nhan-vat.glb', { lopCua: t => AO.test(t) ? L.thay : /^(toc|kinh_gong)$/.test(t) ? L.toc : t.startsWith('giap_') ? (L[t] ||= { ...L.giap, loe: { value: 0 } }) : t === 'do_lot' ? L.giap : L.chung, khongVien: t => /^mat_/.test(t), sangDo: () => 1.7 });
  const nguoi = new THREE.Group(); nguoi.add(m.g); const K = new Khung(m.g, GOC), manh = [];
  for (const ten in m.M) if (ten.startsWith('gang')) m.M[ten].forEach(o => K.x.cangP.b.attach(o)); else if (ten.startsWith('giap_')) for (const o of m.M[ten]) { K.x[ten.split('_')[1]].b.attach(o); manh.push(o); }
  m.M.kinh_trong?.forEach(o => o.material = matKinh('#dff4ff', .07)); m.M.gang_vo?.forEach(o => o.material = matKinh('#bff8ff', .22));
  for (const t of ['ao_thay', 'khan', 'kinh_gong', 'kinh_trong', 'ban_tay', 'toc']) m.hien(t, false); m.hien('do_lot', true); manh.forEach(o => o.visible = true); m.hien('mat_cuoi', false); m.hien('mat_nghiem', true);
  L.thay.tan.value = -9; L.giap.tan.value = 9; L.giap.huong.value = -1; L.toc.loe.value = 0; L.giap.loe.value = 0;      // dạng giáp, không còn áo thầy
  nguoi.updateMatrixWorld(true); const NGHI = {}; for (const n in K.x) NGHI[n] = K.x[n].b.getWorldPosition(V());      // vị trí nghỉ của xương, đo khi người còn ở gốc
  const xe = nhan(await taiModel('model/rong.glb', { vien: .006, sangDo: () => 1.7 })), ngoai = new THREE.Group(), nghieng = new THREE.Group();   // nghieng: nhóm xoay nghiêng/ngóc cả xe và người
  nguoi.position.copy(CHO); nghieng.add(xe.g, nguoi); ngoai.add(nghieng);

  function keo(a, b, c, dich, cui, w = 1) {      // hai khúc a→b→c tới điểm dich (toạ độ trong hệ của người), khuỷu/gối ngả về hướng cui
    if (w <= 0) return; const A = K.x[a].b; nguoi.updateWorldMatrix(true, true); nguoi.getWorldQuaternion(_g);
    const P = nguoi.worldToLocal(A.getWorldPosition(V())), L1 = NGHI[a].distanceTo(NGHI[b]), L2 = NGHI[b].distanceTo(NGHI[c]), D = dich.clone().sub(P), d = kep(D.length(), .05, (L1 + L2) * .995); D.normalize();
    const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)), n = cui.clone().addScaledVector(D, -cui.dot(D)).normalize(), M = P.clone().addScaledVector(D, x).addScaledVector(n, h), T = P.clone().addScaledVector(D, d);
    for (const [ten, sau, u] of [[a, b, M.clone().sub(P)], [b, c, T.clone().sub(M)]]) { const o = K.x[ten]; _a.copy(NGHI[sau]).sub(NGHI[ten]).normalize(); _b.copy(u).normalize(); const q = _q.setFromUnitVectors(_a, _b).clone().multiply(o.w).premultiply(_g); o.b.parent.getWorldQuaternion(_q); q.premultiply(_q.invert()); o.b.quaternion.slerp(q, w); o.b.updateWorldMatrix(false, true); }
  }
  const X = (x, y, z) => V(x, y, z).sub(CHO);      // điểm trên xe (hệ của xe) -> hệ của người

  // clip: 'nghi' | 'chay' | 'danh' | 'phep' | 'trung' | 'chet'; t: thời gian trong clip (giây); w: đồng hồ chung; v: vận tốc để quay bánh
  function cap(clip, t, w, quang = 0) {
    const T = { ...NGOI }; let ngam = 0, ha = .12, ngoc = 0, lech = 0, nghi = 0, chim = 0;
    if (clip === 'nghi') { T.nguc = [12 + 1.2 * Math.sin(w * 2.1), 0, 0]; T.dau = [-26 + 1.5 * Math.sin(w * 2.1 + 1), 3 * Math.sin(w), 0]; ngoc = .015 * Math.sin(w * 2.1); }
    else if (clip === 'chay') { T.nguc = [20, 0, 0]; T.dau = [-34, 0, 0]; ngoc = -.05 + .018 * Math.sin(w * 15); }
    else if (clip === 'danh') { const u = t / .8, g = doan(u, 0, .35), r = doan(u, .35, .5), v = doan(u, .6, 1); ngam = g * (1 - v); ngoc = -.03 * g + .05 * r * (1 - v); ha = .12 + .2 * r * (1 - v); T.nguc = [12 - 4 * g + 8 * r * (1 - v), 0, 0]; }
    else if (clip === 'phep') { const u = t / 1.3, l = doan(u, 0, .3), x = doan(u, .75, 1), c = l * (1 - x); ngam = c; ngoc = .2 * c; ha = .12 + .28 * c; T.nguc = [12 - 10 * c, 0, 0]; T.dau = [-26 - 6 * c, 0, 0]; }
    else if (clip === 'trung') { const k = Math.sin(Math.PI * kep(t / .35)); T.nguc = [12 + 24 * k, 0, 0]; T.dau = [-26 + 20 * k, 0, 0]; lech = .06 * k; nghi = .04 * k; }
    else if (clip === 'chet') { const f = doan(t / 1.2, .1, .75); lech = f * 1.4; chim = f * .12; T.nguc = [12 + 30 * f, 0, 0]; ha = .12 + .2 * f; }
    K.dat(T); nghieng.rotation.set(-ngoc + nghi, 0, lech); nghieng.position.y = -chim; xe.ham.rotation.x = ha;
    xe.banh_truoc.rotation.x = xe.banh_sau.rotation.x = quang / .38;
    // chân đặt lên bệ, hai tay nắm tay lái; tay phải giơ găng pít-tông về phía địch khi đánh
    ngoai.updateMatrixWorld(true);
    for (const [n, s] of [['T', 1], ['P', -1]]) keo('dui' + n, 'chan' + n, 'bchan' + n, X(s * .27, .46, -.26), V(s * .55, .6, 1));
    keo('canhT', 'cangT', 'banT', X(.30, 1.30, .27), V(1, -.5, 0));
    const tay = X(-.30, 1.30, .27); let dich = tay;
    if (ngam > .02) { const S = nguoi.worldToLocal(K.x.canhP.b.getWorldPosition(V())); dich = tay.clone().lerp(S.addScaledVector((clip === 'phep' ? V(0, .55, 1) : V(0, .12, 1)).normalize(), .56), ngam); }
    keo('canhP', 'cangP', 'banP', dich, V(-1, -.5 - .3 * ngam, 0));
  }
  return { g: ngoai, cap, hamMo: v => { xe.ham.rotation.x = v; } };
}
