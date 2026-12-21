// Công cụ chỉnh cân bằng: cho một đội "tiêu biểu" của từng cấp đánh thử nhiều lần với quái của từng vòng, in tỉ lệ thắng.
// Chạy: node tinh-chinh.mjs [số lần mỗi ô, mặc định 30]
// Đội tiêu biểu ở cấp c: c quân lấy theo tỉ lệ roll của cấp c, xếp đủ tiền tuyến/sát thương/hỗ trợ; sao và trang bị tăng dần theo cấp
// (đúng cái một người chơi chịu khó cày đề sẽ có), người chơi chưa dùng phép hay tất sát. Mốc cần đạt: vòng thường thắng gần chắc,
// Trùm thắng khoảng một nửa khi chỉ tự đánh và gần chắc khi biết tung phép và tất sát.
import { TOC, TI_LE, chonBac, QUAN_THEO_BAC, BAC_POOL, capVong, capHopLe, TP_ID, tbRoi, laThanhPham, HT_ID } from './src/luat.js';
import { Tran, dungDoi, quanDich } from './src/tran.js';

const SAO_CAP = { 3: [1, 0, 0], 4: [.85, .15, 0], 5: [.6, .4, 0], 6: [.4, .55, .05], 7: [.25, .6, .15], 8: [.1, .55, .35], 9: [0, .5, .5], 10: [0, .35, .65] };   // tỉ lệ quân 1★, 2★, 3★ ở từng cấp
const ngau = a => a[Math.floor(Math.random() * a.length)];
const VAI = ['do', 'tan', 'tan', 'ho', 'tan', 'binh', 'do', 'tan', 'ho', 'tan'];
export function doiMau(cap, soTb, opts = {}) {
  const ds = [], sc = SAO_CAP[capHopLe(cap)];
  for (let i = 0; i < cap; i++) {
    const bac = chonBac(cap), vai = VAI[i % VAI.length]; let ung = (QUAN_THEO_BAC[bac] || []).filter(q => q.loai === vai); if (!ung.length) ung = QUAN_THEO_BAC[bac] || [];
    const q = ngau(ung), r = Math.random(), sao = r < sc[0] ? 1 : r < sc[0] + sc[1] ? 2 : 3;
    ds.push({ id: 'u' + i, toc: q.toc, loai: q.loai, sao, ct: Math.min(4, opts.ct ?? 0), tb: [] });
  }
  if (opts.ky) ds[ds.length - 1] = { id: 'ky', toc: 'rong', loai: 'ky', sao: 1, ct: 0, tb: [] };
  for (let k = 0; k < soTb; k++) { const u = ngau(ds); if (u.tb.length < 3) u.tb.push(Math.random() < .35 ? tbRoi(ds, true) : tbRoi(ds, false)); }
  return ds;
}
const soTbTheo = (ky, vong) => Math.min(24, Math.floor(((ky - 1) * 5 + vong - 1) * .7));   // trang bị tích luỹ theo tiến độ: 3 lần đi chợ mỗi thế kỷ
export function danh(ds, vong, ky, capNguoi, dung) {
  const phep = dung ? [{ toc: 'nhiet', sao: 1 }, { toc: 'hat', sao: 1 }, null] : [], T = new Tran({ ta: dungDoi(ds, ky, {}), dich: quanDich(vong, ky, 1, capNguoi), phep, theKy: ky, vong, no: 0, nang: 0 }); let n = 0;
  while (!T.xong && n++ < 4000) { if (dung) { if (T.no >= 60 && n % 90 === 0) T.tatSatVua(); if (n % 40 === 0) for (let i = 0; i < 3; i++) if (T.tungPhep(i)) break; } T.buoc(); }
  return T;
}
if (import.meta.main ?? process.argv[1]?.endsWith('tinh-chinh.mjs')) {
  const N = +process.argv[2] || 30, pct = (a, b) => String(Math.round(a / b * 100)).padStart(3) + '%';
  console.log('Cấp chuẩn của vòng = capVong. Cột: thế kỷ-vòng | cấp | tự đánh: thắng, giây | dùng phép+tất sát: thắng | quân yếu hơn 2 cấp: thắng | có Kỵ Sĩ: thắng');
  for (let ky = 1; ky <= 4; ky++) for (let vong = 1; vong <= 5; vong++) {
    const cap = capVong(ky, vong), tb = soTbTheo(ky, vong); let a = 0, b = 0, c = 0, d = 0, gi = 0;
    for (let k = 0; k < N; k++) {
      const t1 = danh(doiMau(cap, tb), vong, ky, cap, false); if (t1.thang) a++; gi += t1.t;
      if (danh(doiMau(cap, tb), vong, ky, cap, true).thang) b++;
      if (danh(doiMau(Math.max(3, cap - 2), Math.max(0, tb - 3)), vong, ky, cap - 2, false).thang) c++;
      if (cap >= 9 && danh(doiMau(cap, tb, { ky: true }), vong, ky, cap, false).thang) d++;
    }
    console.log(`TK${ky}-v${vong === 5 ? 'T' : vong}  cấp ${String(cap).padStart(2)} | ${pct(a, N)} ${String(Math.round(gi / N)).padStart(3)}s | ${pct(b, N)} | ${pct(c, N)} | ${cap >= 9 ? pct(d, N) : '  - '}`);
  }
}
