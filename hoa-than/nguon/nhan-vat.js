// Nhân vật: nạp model, đổi dạng thầy/giáp, gắn mảnh giáp vào xương, các tư thế.
import { THREE, V, taiModel, lopMoi, Khung, matKinh } from './san-khau.js';
import NV from '../model/nhan-vat.glb';
import RONG from '../model/rong.glb';
import QUAI from '../model/quai.glb';

export const nam = (b, k) => { const d = b === 'T' ? -1 : 1; return { ['ngon' + b]: [0, 0, d * 82 * k], ['dot' + b]: [0, 0, d * 95 * k] }; };
const GOC = { canhT: [0, 0, -25], canhP: [0, 0, 25] };
export const TU_THE = {
  nghi: { canhT: [0, 0, 25], canhP: [0, 0, -25] },
  dung: { cangT: [-12, 0, 0], cangP: [-14, 0, 0], canhT: [4, 0, 0], canhP: [2, 0, 0], ...nam('T', .25), ...nam('P', .3), duiT: [0, 0, 3], duiP: [0, 0, -3] },
  // giơ găng trước ngực
  gang: { canhP: [-52, -22, 0], cangP: [-78, 52, 0], ...nam('P', 1), canhT: [12, 0, 8], cangT: [-32, 0, 0], ...nam('T', .6), nguc: [-3, 14, 0], dau: [2, -10, 0], duiT: [-4, 0, 7], duiP: [3, 0, -7] },
  // đứng tấn, hai nắm đấm
  tan: { 'hong@': [0, -.09, 0], duiT: [-26, 0, 16], chanT: [36, 0, 0], duiP: [-6, 0, -18], chanP: [26, 0, 0], bchanT: [-8, 0, -12], bchanP: [-18, 0, 14], nguc: [4, 18, 0], dau: [-2, -18, 0], canhP: [26, -12, -12], cangP: [-96, 0, 0], ...nam('P', 1), canhT: [-62, 30, 12], cangT: [-48, 0, 0], ...nam('T', 1) },
};

export async function taiNhanVat() {
  const L = { thay: lopMoi(), giap: lopMoi(), toc: lopMoi(), chung: lopMoi() }, AO = /^(ao_thay|khan|ban_tay)$/;
  const m = await taiModel(NV, { lopCua: t => AO.test(t) ? L.thay : /^(toc|kinh_gong)$/.test(t) ? L.toc : t.startsWith('giap_') ? L[t] ||= { ...L.giap, loe: { value: 0 } } : t === 'do_lot' ? L.giap : L.chung, khongVien: t => /^mat_/.test(t), sangDo: () => 1.7 });
  const g = new THREE.Group(); g.add(m.g); const khung = new Khung(m.g, GOC), manh = [];
  for (const ten in m.M) if (ten.startsWith('gang')) m.M[ten].forEach(o => khung.x.cangP.b.attach(o)); else if (ten.startsWith('giap_')) for (const o of m.M[ten]) {          // mảnh cứng: tên giap_<xương>_<số>
    const x = khung.x[ten.split('_')[1]].b; x.attach(o); manh.push({ o, ten, x: ten.split('_')[1], p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
  }
  const gioi = {}; for (const a of manh) { a.o.geometry.computeBoundingBox(); (gioi[a.ten] ||= new THREE.Box3()).union(a.o.geometry.boundingBox); }
  for (const a of manh) a.tam = gioi[a.ten].getCenter(V());
  m.M.kinh_trong?.forEach(o => o.material = matKinh('#dff4ff', .07)); m.M.gang_vo?.forEach(o => o.material = matKinh('#bff8ff', .22));
  const A = ['ao_thay', 'khan', 'kinh_gong', 'kinh_trong', 'ban_tay', 'toc'], nv = { g, m, L, khung, manh,
    dang(d) { const sau = d === 'giap'; A.forEach(t => m.hien(t, !sau)); m.hien('do_lot', sau); manh.forEach(a => a.o.visible = sau); m.hien('mat_cuoi', d === 'thay'); m.hien('mat_nghiem', d !== 'thay'); } };
  nv.dang('thay');
  const nhan = m => { for (const t in m.M) if (m.M[t].length > 1 && !m.M[t][0].parent.isBone) m[t] = m.M[t][0].parent; else m[t] = m.M[t][0]; return m; };
  const r = nhan(await taiModel(RONG, { vien: .006, sangDo: () => 1.7 })); nv.xe = r; nv.rong = r.g;
  const q = nhan(await taiModel(QUAI, { vien: .008, sangDo: () => 1.9 })); nv.quai = q.quai; nv.trum = q.trum;
  return nv;
}
