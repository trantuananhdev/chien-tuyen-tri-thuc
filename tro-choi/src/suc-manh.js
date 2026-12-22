// Đo sức mạnh từng tướng cho mục "Tướng" trong Thể lệ. Không chép lại công thức: chỉ số lấy từ dungDoi (đúng hàm xếp đội lúc ra trận),
// đòn kỹ năng đo bằng cách cho tướng tung thật một lần vào bù nhìn. Vì vậy số ở đây luôn khớp với trận đánh.
import { TOC, KN_MAX, TEN_KY, CONG_HUONG, moSt, bacQuan, giaKn, knId, kyNang } from './luat.js';
import { Tran, dungDoi } from './tran.js';

export const VAI_4 = ['do', 'binh', 'tan', 'ho'];
export const TUONG = [...TOC.flatMap(t => VAI_4.map(loai => ({ toc: t.id, loai }))), { toc: 'rong', loai: 'ky' }];   // 32 quân và Kỵ Sĩ Rồng
const buNhin = (them = {}) => ({ id: 'bu', phe: 1, kieu: 'quai', loai: 'quai', hp: 1e9, hpMax: 1e9, atk: 0, tam: 1, cdMax: 9, v: 0, cd: 9, x: 2, z: 0, song: true, tt: {}, ...them });

// ch: 0 tắt, 1 cộng hưởng cấp I (thêm 1 loại cùng Tộc), 2 cấp II (đủ 4 loại)
export function doTuong({ toc, loai, sao = 1, lv = 1, ct = 0, thao = 0, theKy = 1, ch = 0 }) {
  const ban = toc === 'rong' || !ch ? [] : VAI_4.filter(v => v !== loai).slice(0, ch === 2 ? 3 : 1).map(v => ({ toc, loai: v, sao: 1, ct: 0 }));
  const doi = dungDoi([{ id: 'xem', toc, loai, sao, ct }, ...ban], theKy, { [toc]: thao }, { [knId(toc, loai)]: lv }), u = doi.find(x => x.goc === 'xem');
  const kq = { hp: u.hpMax, atk: u.atk, dps: u.atk / u.cdMax, cd: u.cdMax, tam: u.tam, mana: u.manaMax, don: 0, hoi: 0 };
  // tung một lần: Hỗ trợ hồi cho một đồng đội 1.000 máu đang nguy kịch, các vai khác đánh vào một bù nhìn đứng cạnh
  const T = new Tran({ ta: [u], dich: [buNhin()], phep: [], no: 0, nang: 0, theKy, vong: 1 }), m = T.dich[0]; u.x = 0; u.z = 0; T.sk = [];
  if (loai === 'ho') { const ban = { ...buNhin(), phe: 0, loai: 'do', hp: 1, hpMax: 1000, x: 1 }; T.ta.push(ban); T.chieuNang(u); kq.hoi = T.sk.filter(s => s.k === 'hoi' && s.u === ban).reduce((a, s) => a + s.d, 0); }
  else { T.chieuNang(u); kq.don = T.sk.filter(s => s.k === 'trung' && s.u === m).reduce((a, s) => a + s.d, 0); }
  kq.kn = kq.don || kq.hoi; return kq;
}

// Các bước mạnh lên của một tướng, theo thứ tự hay gặp khi chơi. vang: tổng vàng đã bỏ ra tới bước đó.
export function duongTien(toc, loai) {
  const b = bacQuan(toc, loai), ky = loai === 'ky', ds = []; let vang = 0, o = { toc, loai, sao: 1, lv: 1 };
  const them = (ten, lam, doi, tien = 0) => { vang += tien; o = { ...o, ...doi }; ds.push({ ten, lam, vang, tien, sao: o.sao, lv: o.lv, ...doTuong(o) }); };
  const kn = n => them(n === 3 ? 'Kỹ năng Pro' : n === KN_MAX ? 'Kỹ năng Tối thượng' : `Kỹ năng cấp ${n}`, `nâng kỹ năng lên cấp ${n}`, { lv: n }, giaKn(toc, loai, n));
  them('Mới mua', 'mua ở cửa hàng', {}, b); kn(2);
  if (!ky) them('Ghép 2 sao', 'gom đủ 3 quân giống hệt', { sao: 2 }, 2 * b);
  kn(3); if (!ky) them('Ghép 3 sao', 'gom đủ 9 quân giống hệt', { sao: 3 }, 6 * b);
  kn(4);
  if (!ky) { them('Cộng hưởng cấp II', `ra trận đủ 4 vai cùng Tộc: ${moSt(CONG_HUONG[toc].bac[1][1])}`, { ch: 2 }); them('Thạo Tộc 3 sao', `trả lời đúng từ 90% câu của Tộc`, { thao: 3 }); }
  them('Chiến tích tối đa', 'sống sót qua 4 trận thắng', { ct: 4 }); them(TEN_KY[3], 'hạ Trùm ba thế kỷ đầu', { theKy: 4 });
  return ds;
}

// Dòng nào của kỹ năng ở cấp lv là mới so với cấp trước (chỉ tính cơ chế mới, không tính con số tăng đều)
export function dongMoi(toc, loai, lv) { if (lv < 3) return []; const cu = kyNang(toc, loai, lv - 1, 1, 1).dong; return kyNang(toc, loai, lv, 1, 1).dong.map((d, i) => cu.includes(d) ? -1 : i).filter(i => i >= 0); }

// Bảng gốc để so các tướng với nhau: ai cũng 1 sao, kỹ năng cấp 1, thế kỷ I, không thưởng gì
let goc = null;
export function bangGoc() {
  if (goc) return goc; goc = TUONG.map(t => ({ ...t, bac: bacQuan(t.toc, t.loai), ...doTuong(t) }));
  for (const [k, loc] of [['hp', () => true], ['dps', x => x.dps > 0], ['don', x => x.don > 0], ['hoi', x => x.hoi > 0]]) { const ds = goc.filter(loc).sort((a, b) => b[k] - a[k]); ds.forEach(x => { (x.hang ||= {})[k] = [ds.findIndex(y => Math.abs(y[k] - x[k]) < 1e-6) + 1, ds.length]; }); }
  return goc;
}
