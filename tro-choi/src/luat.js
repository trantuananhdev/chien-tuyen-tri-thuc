// Hằng số luật chơi, dùng chung cho cả máy khách và bộ mô phỏng thử cân bằng.
export const TOC = [
  { id: 'nen', ten: 'Nén', cd: 'boyle', mau: '#f08a2e', chieu: 'Dồn lực', phep: 'Pít-tông Trời', mt: 'đòn kế của Tấn công gấp đôi', pt: 'Ép địch dồn lại và choáng 1,5 giây' },
  { id: 'hat', ten: 'Hạt', cd: 'hat', mau: '#2ec4b6', chieu: 'Hạt nảy', phep: 'Bão Hạt', mt: 'bắn 3 hạt nảy giữa các địch', pt: 'Hạt nảy thêm 2 lần' },
  { id: 'nhiet', ten: 'Nhiệt', cd: 'nhiet', mau: '#e8452c', chieu: 'Đốt cháy', phep: 'Sóng Nhiệt', mt: 'đốt địch 3 giây', pt: 'Bỏng thêm 5 giây' },
  { id: 'trangthai', ten: 'Trạng Thái', cd: 'trangthai', mau: '#8d62de', chieu: 'Đổi thế', phep: 'Đảo Pha', mt: 'thế công: +50% sát thương 4 giây', pt: 'Địch mất giáp: nhận thêm 30% sát thương 5 giây' },
  { id: 'mol', ten: 'Mol', cd: 'mol', mau: '#42c06c', chieu: 'Gọi hạt nhỏ', phep: 'Mưa Mol', mt: 'gọi 1 lính hạt nhỏ', pt: 'Gọi thêm 2 lính hạt nhỏ' },
  { id: 'tocdo', ten: 'Vận Tốc', cd: 'tocdo', mau: '#f2d43a', chieu: 'Tăng tốc', phep: 'Luồng Siêu Tốc', mt: 'đánh nhanh gấp 1,6 lần trong 4 giây', pt: 'Cả đội đánh nhanh thêm 30% trong 5 giây' },
  { id: 'cotap', ten: 'Cột Áp', cd: 'pittong', mau: '#2f78d8', chieu: 'Đòn bẩy', phep: 'Cột Thủy Lực', mt: 'đẩy lùi và làm choáng địch', pt: 'Hất tung địch 1,5 giây' },
  { id: 'noinang', ten: 'Nội Năng', cd: 'noinang', mau: '#e04a94', chieu: 'Xả năng lượng', phep: 'Nổ Nội Năng', mt: 'xả đòn mạnh gấp 2,5 lần', pt: 'Cả đội thêm 30% sát thương 5 giây' },
];
export const TOC_THEO = Object.fromEntries(TOC.map(t => [t.id, t])), TOC_THEO_CD = Object.fromEntries(TOC.map(t => [t.cd, t]));
export const LOAI = { ky: { ten: 'Kỵ Sĩ Rồng', ghi: 'Tướng bậc 7: cưỡi Long Xa, phun Long Áp' }, binh: { ten: 'Lính thường', ghi: 'Đánh gần, rẻ' }, do: { ten: 'Đỡ đòn', ghi: 'Máu dày, đứng hàng đầu' }, tan: { ten: 'Tấn công', ghi: 'Đánh xa, có chiêu riêng' }, ho: { ten: 'Hỗ trợ', ghi: 'Hồi máu cho đồng đội' } };
export const SAO = [1, 1.8, 3.2], KY = [1, 1.3, 1.65, 2.05], O_CHO = 8, GIA_ROLL = 2, O_CUA = 5, O_TB = 3, TEN_KY = ['Thế kỷ I', 'Thế kỷ II', 'Thế kỷ III', 'Thế kỷ IV'];
export const DIEM_BAC = [1, 2, 4, 7], GIAY_BAC = [20, 40, 70, 110], TEN_BAC = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
export const THOI_TRAN = 40, THOI_TRUM = 60, NO_TOI_DA = 100, NO_HAT = 40, NO_PHAO = 70, NANG_TOI_DA = 300, PHEP_CAU = 5;
export const CO_BAN = { ky: { hp: 900, atk: 52, tam: 4.6, cd: .95, v: 2.4 }, binh: { hp: 230, atk: 16, tam: 1.5, cd: 1.0, v: 2.4 }, do: { hp: 560, atk: 12, tam: 1.6, cd: 1.2, v: 1.9 }, tan: { hp: 230, atk: 38, tam: 6.5, cd: 1.1, v: 2.0 }, ho: { hp: 300, atk: 0, tam: 6, cd: 1.6, v: 1.9 } };
export const HANG = nl => nl < 900 ? 'Đồng' : nl < 1100 ? 'Bạc' : nl < 1300 ? 'Vàng' : nl < 1500 ? 'Bạch Kim' : 'Kim Cương';
// Hai hàm nhỏ dùng chung: chống chèn mã khi đưa chữ vào HTML, và xáo thứ tự
export const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const xao = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ======================= v1.9: cấp, bậc quân, roll, trang bị, vàng (sao chép cơ chế Đấu Trường Chân Lý) =======================
// Pháp danh: "bậc" là giá 1-5 (và 7) của quân, như các bậc giá của Đấu Trường Chân Lý. "Sao" 1-3 là số lần ghép.
TOC_THEO.rong = { id: 'rong', ten: 'Long Áp', cd: 'rong', mau: '#5ef0e0', chieu: 'Phun Long Áp', phep: '', mt: '', pt: '' };
export const CAP_MIN = 3, CAP_MAX = 10, XP_MUA = 4, GIA_XP = 4, XP_VONG = 2;
export const XP_CAN = { 3: 4, 4: 8, 5: 14, 6: 24, 7: 36, 8: 52, 9: 72 };     // XP để lên cấp kế (từ cấp trước), cấp 10 là tối đa
export const TI_LE = { 3: [75, 25, 0, 0, 0], 4: [55, 30, 15, 0, 0], 5: [45, 33, 20, 2, 0], 6: [30, 40, 25, 5, 0], 7: [19, 30, 35, 15, 1], 8: [16, 20, 35, 25, 4], 9: [9, 15, 30, 30, 16], 10: [5, 10, 20, 40, 25] };
export const TI_LE_7 = { 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: .02, 10: .04 };   // xác suất mỗi ô cửa hàng ra Kỵ Sĩ Rồng (bậc 7)
export const BAC_NHAN = { 1: 1, 2: 1.18, 3: 1.4, 4: 1.7, 5: 2.05, 7: 7.5 }, BAC_POOL = { 1: 29, 2: 22, 3: 18, 4: 12, 5: 10, 7: 1 };
export const MAU_BAC = { 1: '#9aa6b8', 2: '#46c76f', 3: '#4a93f5', 4: '#b86bff', 5: '#ffb02e', 7: '#ff4f86' };
const BAC_DS = {
  1: 'hat_binh nen_binh mol_binh tocdo_binh nen_do cotap_do nhiet_tan hat_ho',
  2: 'nhiet_binh trangthai_binh cotap_binh noinang_binh hat_do nhiet_do mol_ho tocdo_tan',
  3: 'trangthai_do mol_do nen_ho nhiet_ho cotap_ho hat_tan mol_tan',
  4: 'tocdo_do tocdo_ho trangthai_tan cotap_tan noinang_do',
  5: 'nen_tan noinang_tan trangthai_ho noinang_ho',
};
export const BAC_QUAN = {}; export const QUAN_THEO_BAC = { 1: [], 2: [], 3: [], 4: [], 5: [], 7: [{ toc: 'rong', loai: 'ky' }] };
for (const b in BAC_DS) for (const id of BAC_DS[b].split(' ')) { BAC_QUAN[id] = +b; const [toc, loai] = id.split('_'); QUAN_THEO_BAC[b].push({ toc, loai }); }
BAC_QUAN.rong_ky = 7;
export const bacQuan = (toc, loai) => BAC_QUAN[toc + '_' + loai] || 1;
export const bacCua = u => bacQuan(u.toc, u.loai);
export const giaBan = u => bacCua(u) * 3 ** (u.sao - 1);
// ----- v1.10: thanh mana, kỹ năng theo vai x Tộc, cộng hưởng Tộc hệ -----
// Mỗi quân ra trận có một thanh mana. Mana đầy thì quân tự tung kỹ năng (thay cho một đòn đánh) rồi thanh về 0.
export const MANA = { max: { binh: 60, do: 70, tan: 70, ho: 50, ky: 80 }, danh: 10, trung: 4, dau: .3 };   // đầy thanh; mana mỗi đòn đánh (hoặc mỗi lần hồi máu); mana mỗi lần bị đánh; mana có sẵn lúc vào trận
// Khuôn kỹ năng theo vai: vai quyết định kỹ năng đánh ai, đánh thế nào. Tộc quyết định hiệu ứng đi kèm (xem HUONG_TOC)
export const KHUON = {
  binh: { ten: 'Xung Phong', he: 1.4 },                                   // đòn mạnh vào địch gần nhất
  tan: { ten: 'Chiêu', he: 1.8, lan: .5, ban: 2.8 },                      // đòn lớn vào mục tiêu và nổ lan quanh mục tiêu
  do: { ten: 'Gồng Áp', he: 3, ban: 3.5, khien: .12, gong: 3 },           // tự gồng, địch xung quanh chịu hiệu ứng
  ho: { ten: 'Hồi Khí', hoi: .22, ban: 6.5 },                             // hồi mạnh cho đồng đội yếu nhất, hiệu ứng cho đồng đội quanh đó
  ky: { ten: 'Phun Long Áp', he: 1.7, ban: 5.5 },
};
// Hiệu ứng thêm theo Tộc. dich: lên địch trúng kỹ năng (quân Xung Phong, Tấn công, Đỡ đòn); ta: lên đồng đội (quân Hỗ trợ); them: lên chính quân tung
export const HUONG_TOC = {
  nen: { dich: 'kéo địch dồn lại và choáng 0,9 giây', ta: 'cấp khiên bằng 12% máu', them: '' },
  hat: { dich: 'đánh thêm một nhịp bằng 40% sát thương', ta: 'truyền thêm 20 mana', them: '' },
  nhiet: { dich: 'đốt cháy 3 giây', ta: 'hồi thêm 6% máu', them: '' },
  trangthai: { dich: 'địch nhận thêm 30% sát thương trong 4 giây', ta: 'tăng 50% sát thương trong 3 giây', them: '' },
  mol: { dich: '', ta: '', them: 'gọi 1 lính hạt nhỏ đánh cùng 10 giây' },
  tocdo: { dich: 'làm chậm đòn đánh của địch 40% trong 3 giây', ta: 'đánh nhanh gấp 1,6 lần trong 4 giây', them: 'bản thân đánh nhanh gấp 1,6 lần trong 4 giây' },
  cotap: { dich: 'đẩy lùi 2,5 và choáng 0,6 giây', ta: 'giảm 40% sát thương nhận trong 3 giây', them: '' },
  noinang: { dich: 'xả thêm một đòn bằng 90% sát thương', ta: 'tăng 30% sát thương trong 4 giây', them: '' },
};
export const TEN_KN = {   // tên kỹ năng của từng quân: 8 Tộc x 4 vai = 32 kỹ năng
  nen: { binh: 'Húc Ép', do: 'Tường Nén', tan: 'Dồn Lực', ho: 'Khiên Áp Suất' },
  hat: { binh: 'Hạt Xung Kích', do: 'Mưa Hạt Dội', tan: 'Hạt Nảy', ho: 'Truyền Động Năng' },
  nhiet: { binh: 'Lao Lửa', do: 'Lò Nung Áp', tan: 'Đốt Cháy', ho: 'Hơi Ấm' },
  trangthai: { binh: 'Đổi Thế Xung Phong', do: 'Pha Vững', tan: 'Đổi Thế', ho: 'Đảo Pha Trợ Lực' },
  mol: { binh: 'Phân Thân Mol', do: 'Tường Mol', tan: 'Gọi Hạt Nhỏ', ho: 'Mol Hộ Vệ' },
  tocdo: { binh: 'Lướt Gió', do: 'Chắn Lốc', tan: 'Tăng Tốc Bắn', ho: 'Luồng Tiếp Sức' },
  cotap: { binh: 'Húc Cột Áp', do: 'Trụ Thủy Lực', tan: 'Đòn Bẩy', ho: 'Trụ Hộ Thể' },
  noinang: { binh: 'Xả Nhanh', do: 'Bão Nội Năng', tan: 'Xả Năng Lượng', ho: 'Tiếp Năng' },
};
const so = x => String(x).replace('.', ','), phan = x => Math.round(x * 100) + '%', ghep = (...a) => a.filter(Boolean).join('; ');
export function kyNang(toc, loai) {   // { ten, mo, mana }: kỹ năng của quân (Tộc x vai)
  const k = KHUON[loai], h = HUONG_TOC[toc], mana = MANA.max[loai];
  if (loai === 'ky') return { ten: k.ten, mana, mo: `phun luồng khí nén: ${phan(k.he)} sát thương cho mọi địch quanh mục tiêu và choáng 0,8 giây. Có Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn 50%` };
  const ten = TEN_KN[toc]?.[loai] || k.ten;
  if (loai === 'binh') return { ten, mana, mo: ghep(`lao vào địch gần nhất, gây ${phan(k.he)} sát thương`, h.dich && 'lên mục tiêu: ' + h.dich, h.them) };
  if (loai === 'tan') return { ten, mana, mo: ghep(`gây ${phan(k.he)} sát thương lên mục tiêu và ${phan(k.he * k.lan)} lên địch quanh mục tiêu (bán kính ${so(k.ban)})`, h.dich && 'hiệu ứng: ' + h.dich + ' (địch quanh mục tiêu chịu nhẹ hơn)', h.them) };
  if (loai === 'do') return { ten, mana, mo: ghep(`gồng giảm 40% sát thương nhận trong ${k.gong} giây và có khiên ${phan(k.khien)} máu, địch trong ${so(k.ban)} chịu ${phan(k.he)} sát thương`, h.dich && 'địch quanh đó: ' + h.dich, h.them) };
  return { ten, mana, mo: ghep(`hồi ${phan(k.hoi)} máu cho đồng đội yếu nhất`, h.ta && 'đồng đội trong ' + so(k.ban) + ': ' + h.ta, h.them) };
}
export const KY_NANG = Object.fromEntries(['binh', 'do', 'tan', 'ho', 'ky'].map(l => [l, { ten: KHUON[l].ten, mo: '', cd: 0 }]));   // giữ tên cũ để mã cũ không vỡ; kỹ năng thật: kyNang(toc, loai)
// Cộng hưởng Tộc hệ: số LOẠI quân khác nhau cùng một Tộc đang ra trận (không tính quân gọi ra giữa trận). Đủ mốc thì mọi quân của Tộc đó nhận thưởng
export const CONG_HUONG = {
  nen: { ten: 'Áp Suất Nén', bac: [[2, { dr: .15 }], [4, { dr: .3, khien: .15 }]] },
  hat: { ten: 'Hạt Hỗn Loạn', bac: [[2, { as: .2 }], [4, { as: .4, md: .2 }]] },
  nhiet: { ten: 'Nhiệt Lượng', bac: [[2, { dmg: .2 }], [4, { dmg: .45, ls: .1 }]] },
  trangthai: { ten: 'Phương Trình Trạng Thái', bac: [[2, { kn: .3 }], [4, { kn: .65, md: .25 }]] },
  mol: { ten: 'Mol Sinh Sôi', bac: [[2, { hp: .2 }], [4, { hp: .45, gai: .12 }]] },
  tocdo: { ten: 'Vận Tốc Phân Tử', bac: [[2, { cdc: .25 }], [4, { cdc: .5, as: .15 }]] },
  cotap: { ten: 'Cột Áp Vững', bac: [[2, { hp: .15, dr: .1 }], [4, { hp: .3, dr: .2 }]] },
  noinang: { ten: 'Nội Năng Dồn', bac: [[2, { dmg: .2, kn: .15 }], [4, { dmg: .4, kn: .35 }]] },
};
export function tinhCongHuong(ds) {   // ds: [{toc, loai, nho?}] -> { tộc: { n: số loại, cap: 0|1|2, st: thưởng đang có, tiep: mốc kế } }
  const m = {}; for (const u of ds) if (CONG_HUONG[u.toc] && !u.nho) (m[u.toc] ||= new Set()).add(u.loai);
  const r = {}; for (const t in m) { const n = m[t].size, bac = CONG_HUONG[t].bac; let cap = 0; bac.forEach(([can], i) => { if (n >= can) cap = i + 1; }); r[t] = { n, cap, st: cap ? bac[cap - 1][1] : null, tiep: bac[cap]?.[0] ?? null }; }
  return r;
}

// ----- cấp -----
export const capHopLe = c => Math.max(CAP_MIN, Math.min(CAP_MAX, Math.floor(c) || CAP_MIN));
export const xpCan = cap => XP_CAN[cap] ?? Infinity;
export function themXp(s, n) { let len = 0; s.xp = (s.xp || 0) + n; while (s.cap < CAP_MAX && s.xp >= xpCan(s.cap)) { s.xp -= xpCan(s.cap); s.cap++; len++; } if (s.cap >= CAP_MAX) s.xp = 0; return len; }
export const capVong = (theKy, vong) => capHopLe(3 + Math.floor(((theKy - 1) * 5 + vong - 1) / 2.4));   // cấp "chuẩn" của một vòng, quái lấy làm mốc

// ----- roll -----
const ngauNhien = a => a[Math.floor(Math.random() * a.length)];
export function chonBac(cap) {
  const t = TI_LE[capHopLe(cap)], p7 = TI_LE_7[capHopLe(cap)] || 0; if (Math.random() < p7) return 7;
  let r = Math.random() * 100; for (let i = 0; i < 5; i++) { r -= t[i]; if (r < 0) return i + 1; } return 1;
}
// dem(toc, loai) -> số bản đã có (quy ra 1 sao); trả về { toc, loai } hoặc null nếu bậc đó hết bản trong kho
export function quanNgau(cap, dem, tocUa = null, bac = chonBac(cap)) {
  for (const b of [bac, ...[1, 2, 3, 4, 5].filter(x => x !== bac).sort((x, y) => Math.abs(x - bac) - Math.abs(y - bac))]) {
    const ds = QUAN_THEO_BAC[b].filter(q => BAC_POOL[b] - dem(q.toc, q.loai) > 0); if (!ds.length) continue;
    const uu = tocUa ? ds.filter(q => q.toc === tocUa) : [], dung = uu.length && Math.random() < .6 ? uu : ds;
    let r = Math.random() * dung.reduce((a, q) => a + BAC_POOL[b] - dem(q.toc, q.loai), 0); for (const q of dung) { r -= BAC_POOL[b] - dem(q.toc, q.loai); if (r < 0) return { ...q, bac: b }; } return { ...dung[0], bac: b };
  } return null;
}
export const bacTb = cap => { const t = TI_LE[capHopLe(cap)]; return t.reduce((a, p, i) => a + p / 100 * BAC_NHAN[i + 1], 0); };   // hệ số bậc trung bình ở một cấp

// ----- trang bị -----
export const TP = {   // thành phần
  pit: { ten: 'Pít-tông', mo: '+20% sát thương', st: { dmg: .2 }, mau: '#ff8a4a' },
  nhk: { ten: 'Nhiệt kế', mo: '+20% tốc độ đánh', st: { as: .2 }, mau: '#ff5a5a' },
  bin: { ten: 'Bình khí', mo: '+25% máu', st: { hp: .25 }, mau: '#46c76f' },
  van: { ten: 'Van an toàn', mo: 'giảm 18% sát thương nhận', st: { dr: .18 }, mau: '#4a93f5' },
  acq: { ten: 'Ắc quy', mo: 'hồi mana nhanh hơn 25%', st: { cdc: .25 }, mau: '#f2d43a' },
};
export const TP_ID = Object.keys(TP);
const HT_DS = {   // thành phẩm = hai thành phần ghép lại
  'pit+pit': ['Búa Hơi', { dmg: .45 }], 'nhk+pit': ['Súng Bắn Nhanh', { dmg: .25, as: .3 }], 'bin+pit': ['Máy Nén Khí', { dmg: .25, hp: .3 }], 'pit+van': ['Giáp Pít-tông', { dmg: .25, dr: .22 }], 'acq+pit': ['Pháo Điện Từ', { dmg: .25, cdc: .4 }],
  'nhk+nhk': ['Động Cơ Siêu Tốc', { as: .55 }], 'bin+nhk': ['Hút Nhiệt', { as: .3, ls: .2 }], 'nhk+van': ['Lò Phản Ứng', { as: .3, dr: .2 }], 'acq+nhk': ['Tuabin', { as: .3, cdc: .35 }],
  'bin+bin': ['Bình Chứa Khổng Lồ', { hp: .7 }], 'bin+van': ['Thành Bình', { hp: .35, dr: .22 }], 'acq+bin': ['Bình Tích Năng', { hp: .35, khien: .25 }],
  'van+van': ['Van Thép Kép', { dr: .4 }], 'acq+van': ['Gai Phản Lực', { dr: .2, gai: .3 }], 'acq+acq': ['Cuộn Cảm', { cdc: .6, khien: .15 }],
};
const MO_ST = { dmg: v => `+${Math.round(v * 100)}% sát thương`, as: v => `+${Math.round(v * 100)}% tốc độ đánh`, hp: v => `+${Math.round(v * 100)}% máu`, dr: v => `giảm ${Math.round(v * 100)}% sát thương nhận`, cdc: v => `hồi mana nhanh hơn ${Math.round(v * 100)}%`, kn: v => `kỹ năng mạnh thêm ${Math.round(v * 100)}%`, md: v => `vào trận có sẵn thêm ${Math.round(v * 100)}% mana`, ls: v => `hút ${Math.round(v * 100)}% sát thương thành máu`, khien: v => `khiên ${Math.round(v * 100)}% máu lúc vào trận`, gai: v => `phản ${Math.round(v * 100)}% sát thương nhận` };
export const moSt = st => Object.entries(st).map(([k, v]) => MO_ST[k](v)).join(', ');
export const HT = {}; for (const k in HT_DS) { const [ten, st] = HT_DS[k], [a, b] = k.split('+'); HT[k] = { id: k, ten, st, mo: moSt(st), tp: [a, b] }; }
export const HT_ID = Object.keys(HT);
export const mauHt = id => { const [a] = id.split('+'); return TP[a].mau; };
export const laThanhPham = id => id.includes('+');
export const donTb = id => laThanhPham(id) ? HT[id] : { id, ten: TP[id].ten, st: TP[id].st, mo: TP[id].mo };
export const ghepTb = (a, b) => [a, b].sort().join('+');
export const chiSoTb = tb => { const o = { dmg: 0, as: 0, hp: 0, dr: 0, cdc: 0, ls: 0, khien: 0, gai: 0 }; for (const id of tb || []) for (const [k, v] of Object.entries(donTb(id)?.st || {})) o[k] += v; o.dr = Math.min(.6, o.dr); o.cdc = Math.min(.65, o.cdc); o.ls = Math.min(.5, o.ls); return o; };
export const UA_VAI = { binh: { pit: 3, nhk: 3, bin: 2, van: 1, acq: 1 }, do: { bin: 3, van: 3, acq: 1, pit: 1, nhk: 1 }, ho: { acq: 3, bin: 2, van: 2, nhk: 1, pit: 1 }, tan: { pit: 3, nhk: 3, acq: 2, bin: 1, van: 1 }, ky: { pit: 2, nhk: 2, bin: 2, van: 2, acq: 2 } };
// điểm "hợp vai" của một trang bị: thành phần lấy theo bảng ưa thích, thành phẩm lấy trung bình hai thành phần cộng thêm vì mạnh hơn
export const diemTb = (vai, id) => { const u = UA_VAI[vai] || {}; return laThanhPham(id) ? ((u[HT[id].tp[0]] || 1) + (u[HT[id].tp[1]] || 1)) / 2 + .8 : (u[id] || 1); };
export const DIEM_HOP = 2;   // từ mức này trở lên mới coi là hợp vai (gợi ý, tự lắp)
const chonCoTrong = (ds, trong) => { let r = Math.random() * ds.reduce((a, x) => a + trong(x), 0); for (const x of ds) { r -= trong(x); if (r < 0) return x; } return ds[0]; };
export const tpPhuHop = (loai) => chonCoTrong(TP_ID, id => UA_VAI[loai]?.[id] || 1);       // thành phần hợp với vai
export const htPhuHop = (loai) => chonCoTrong(HT_ID, id => (UA_VAI[loai]?.[HT[id].tp[0]] || 1) * (UA_VAI[loai]?.[HT[id].tp[1]] || 1));
// trang bị rơi ra hợp với đội đang chơi: đếm số quân theo vai rồi chọn vai theo tỉ lệ
export function tbRoi(ds, thanhPham) { const vai = ds.length ? ngauNhien(ds).loai : 'tan'; return thanhPham ? htPhuHop(vai) : tpPhuHop(vai); }

// ----- vàng -----
export const THUONG = {
  co: (vong, theKy) => 4 + 2 * vong + 2 * (theKy - 1),    // thưởng thắng vòng thường
  trum: theKy => 12 + 10 * theKy,                          // thưởng thêm khi hạ Trùm
  thua: 2,                                                 // thua vẫn có chút tiền
  chuoi: n => Math.min(3, Math.floor(n / 2)),              // thắng liên tiếp: 2 trận +1, 4 trận +2, 6 trận +3
  lai: v => Math.min(5, Math.floor(v / 10)),               // lãi: mỗi 10 vàng đang giữ được 1 vàng, tối đa 5
};

// ----- vòng đi chợ: nhận trang bị hợp với đội, đứng trước vòng được ghi (khoá = số vòng sắp đánh) -----
export const VONG_CHO = { 2: { ten: 'Chợ linh kiện', loai: 'tp', n: 3, mo: 'Chọn 1 trong 3 linh kiện' }, 4: { ten: 'Chợ linh kiện', loai: 'tp', n: 3, mo: 'Chọn 1 trong 3 linh kiện' }, 5: { ten: 'Chợ thành phẩm', loai: 'ht', n: 3, mo: 'Chọn 1 trong 3 trang bị đã ghép sẵn' } };
// thưởng sau một vòng: thắng cộng thưởng theo vòng và thế kỷ, thắng liên tiếp được thêm, mỗi vòng có lãi nếu đang giữ vàng
export function tinhThuong({ thang, vong, theKy, chuoi = 0, vang = 0 }) {
  const t = { co: 0, trum: 0, chuoi: 0, lai: THUONG.lai(vang), thua: 0, xp: XP_VONG };
  if (thang) { t.co = THUONG.co(vong, theKy); if (vong === 5) t.trum = THUONG.trum(theKy); t.chuoi = THUONG.chuoi(chuoi + 1); } else t.thua = THUONG.thua;
  t.tong = t.co + t.trum + t.chuoi + t.lai + t.thua; return t;
}
