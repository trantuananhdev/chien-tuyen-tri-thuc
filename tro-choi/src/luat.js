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
export const SAO = [1, 1.8, 3.2], KY = [1, 1.3, 1.65, 2.05], O_CHO = 8, GIA_ROLL = 2, O_CUA = 5, TEN_KY = ['Thế kỷ I', 'Thế kỷ II', 'Thế kỷ III', 'Thế kỷ IV'];
export const DIEM_BAC = [1, 2, 4, 7], GIAY_BAC = [20, 40, 70, 110], TEN_BAC = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
// Gói cày đề: mỗi gói khó một kiểu, chia thành các chặng, mỗi chặng đúng một mức khó [mức, số câu]. Dừng được ở bất cứ câu nào.
export const GOI_DE = [
  { id: 'de', ten: 'Nhẹ nhàng', kho: 1, muc: 'Dễ', mo: 'Khái niệm và công thức. Hợp lúc mới học.', chang: [[1, 6], [2, 4]] },
  { id: 'vua', ten: 'Vừa sức', kho: 2, muc: 'Vừa', mo: 'Phần lớn là Thông hiểu, thêm vài câu tính.', chang: [[1, 4], [2, 6], [3, 4]] },
  { id: 'kho', ten: 'Nâng cao', kho: 3, muc: 'Khó', mo: 'Phần lớn là Vận dụng, có năng lượng Hóa thân.', chang: [[2, 4], [3, 7], [4, 3]] },
  { id: 'cuc', ten: 'Thử thách', kho: 4, muc: 'Rất khó', mo: 'Chỉ Vận dụng và Vận dụng cao, nhiều năng lượng nhất.', chang: [[3, 5], [4, 7]] },
  { id: 'leo', ten: 'Leo tháp', kho: 0, muc: 'Khó dần', mo: 'Đủ bốn mức, leo được tới đâu nhận tới đó.', chang: [[1, 5], [2, 5], [3, 5], [4, 5]] },
];
export const THUONG_CHANG = [0, .05, .1, .2, .3];   // xong n chặng thì cộng thêm bấy nhiêu phần tổng vàng của mọi câu đã làm
export function chiaChang(ds) { const o = []; for (const q of ds) { if (o.at(-1)?.bac === q.bac) o.at(-1).n++; else o.push({ bac: q.bac, n: 1 }); } let t = 0; return o.map(c => ({ ...c, tu: t, den: (t += c.n) })); }   // ds đã xếp từ dễ đến khó
// Vàng của một lượt cày tính trên tổng số câu ĐÃ LÀM: vàng từng câu + thưởng theo số chặng đã xong. Dừng giữa chặng thì giữ nguyên thưởng của các chặng trước.
export function tinhTui(kq, chang = []) {
  const t1 = x => Math.round(x * 10) / 10, n = kq.length, nen = t1(kq.reduce((a, k) => a + (k.th?.vang || 0), 0)), xong = chang.filter(c => c.den <= n).length, pt = THUONG_CHANG[Math.min(xong, THUONG_CHANG.length - 1)], thuong = t1(nen * pt);
  return { n, nen, xong, pt, thuong, tong: t1(nen + thuong) };
}
// Gói hợp sức: mức cao nhất mà người chơi đã vững liên tục từ dễ lên (từ 5 lượt làm, đúng từ 65%). tl = { mức: { n, dung } }
export function goiHop(tl) { let v = 0; while (v < 3 && tl[v + 1]?.n >= 5 && tl[v + 1].dung / tl[v + 1].n >= .65) v++; return GOI_DE[v].id; }
export const THOI_TRAN = 40, THOI_TRUM = 60, NO_TOI_DA = 100, NO_HAT = 40, NO_PHAO = 70, NANG_TOI_DA = 300, PHEP_CAU = 5;
export const CO_BAN = { ky: { hp: 900, atk: 52, tam: 4.6, cd: .95, v: 2.4 }, binh: { hp: 340, atk: 28, tam: 1.5, cd: 1.0, v: 1.8 }, do: { hp: 560, atk: 12, tam: 1.6, cd: 1.2, v: 2.0 }, tan: { hp: 230, atk: 42, tam: 6.5, cd: 1.1, v: 2.0 }, ho: { hp: 300, atk: 0, tam: 6, cd: 1.6, v: 1.9 } };
// Hỗ trợ: mỗi nhịp hồi HOI.nhip phần máu tối đa của người được hồi, nhân hệ số theo bậc và sao của chính quân Hỗ trợ (quân đắt, nhiều sao thì hồi khỏe hơn). HOI.kn: hệ số bậc của kỹ năng hồi, nhẹ hơn để không vượt 100% máu
export const HOI = { nhip: .04, bac: 1.6, sao: 1.2, kn: .8 }, hoiBac = bac => BAC_NHAN[bac] ** HOI.bac, hoiKn = bac => BAC_NHAN[bac] ** HOI.kn, hoiSao = sao => SAO[sao - 1] ** HOI.sao;
// Tấn công: bậc cao thì đòn đánh mạnh thêm nữa, ngoài hệ số bậc chung
export const MU_BAC = { tan: .6 }, MU_SAO = { tan: .7, binh: .5 }, congBac = (loai, bac, sao = 1) => BAC_NHAN[bac] ** (MU_BAC[loai] || 0) * SAO[sao - 1] ** (MU_SAO[loai] || 0);
// Địch nổi giận: từ giây GIAN.tu, mỗi giây đòn của địch đau thêm GIAN.moiGiay. Nhờ vậy đội chỉ biết cầm cự không thắng được bằng đồng hồ, sát thương mới có giá trị
export const GIAN = { tu: 8, moiGiay: .1 };
// Đòn của người chơi: ngoài sát thương cố định còn trừ thêm một phần máu tối đa của địch [quái, Trùm], để càng về sau (máu địch tăng rất nhanh) vẫn đáng dùng
export const PHAN_MAU = { phep: [.1, .045], vua: [.2, .08], hat: [.12, .035], phao: [.25, .12] };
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
export const MANA = { max: { binh: 60, do: 70, tan: 70, ho: 50, ky: 80 }, danh: 10, trung: 1.5, dau: .3 };   // đầy thanh; mana mỗi đòn đánh (hoặc mỗi lần hồi máu); mana mỗi lần bị đánh; mana có sẵn lúc vào trận
// Khuôn kỹ năng theo vai: vai quyết định kỹ năng đánh ai, đánh thế nào. Tộc quyết định hiệu ứng đi kèm (xem HUONG_TOC)
// Các trường có hậu tố Pro / Toi là phần mở thêm ở cấp kỹ năng 3 (Pro) và 4 (Tối thượng); sao càng cao thì tầm và thời lượng càng lớn (SAO_KN)
export const KHUON = {
  binh: { ten: 'Xung Phong', he: 1.4, muc: [1, .8, .7], hoanToi: .3 },                                        // đòn mạnh vào địch gần nhất; Pro lao tiếp sang địch thứ hai, Tối thượng địch thứ ba
  tan: { ten: 'Chiêu', he: 1.8, lan: .5, ban: 2.8, lanPro: .8, banPro: 1.3, dut: .6 },                      // đòn lớn vào mục tiêu và nổ lan quanh mục tiêu; Tối thượng thêm dư chấn
  do: { ten: 'Gồng Áp', he: 3, ban: 3.5, khien: .1, gong: 3, khienPro: 1.8, giamPro: .55, day: 2.2, choangPro: .5, banToi: 1.3, hoiToi: .1 },   // tự gồng, địch xung quanh chịu hiệu ứng
  ho: { ten: 'Hồi Khí', hoi: .17, ban: 6.5, doi: [1, .7, .5], banPro: 1.3, manaToi: 20, khienToi: .1 },    // hồi mạnh cho đồng đội yếu nhất, hiệu ứng cho đồng đội quanh đó
  ky: { ten: 'Phun Long Áp', he: 1.7, ban: 5.5, banPro: 1.3, dut: .6, choangToi: 1.2 },
};
// Hiệu ứng thêm theo Tộc. dich: lên địch trúng kỹ năng (quân Xung Phong, Tấn công, Đỡ đòn); ta: lên đồng đội (quân Hỗ trợ); them: lên chính quân tung
export const HUONG_TOC = {
  nen: { dich: 'kéo địch dồn lại và choáng 0,9 giây', ta: 'cấp khiên bằng 12% máu', them: '' },
  hat: { dich: 'đánh thêm một nhịp bằng 40% sát thương', ta: 'truyền thêm 20 mana', them: '' },
  nhiet: { dich: 'đốt cháy 3 giây', ta: 'hồi thêm 6% máu', them: '' },
  trangthai: { dich: 'địch nhận thêm 30% sát thương trong 4 giây', ta: 'tăng 50% sát thương trong 5 giây', them: '' },
  mol: { dich: '', ta: '', them: 'gọi 1 lính hạt nhỏ đánh cùng 10 giây' },
  tocdo: { dich: 'làm chậm đòn đánh của địch 40% trong 3 giây', ta: 'đánh nhanh gấp 1,6 lần trong 4 giây', them: 'bản thân đánh nhanh gấp 1,6 lần trong 4 giây' },
  cotap: { dich: 'đẩy lùi 2,5 và choáng 0,6 giây', ta: 'giảm 40% sát thương nhận trong 3 giây', them: '' },
  noinang: { dich: 'xả thêm một đòn bằng 90% sát thương', ta: 'tăng 30% sát thương trong 7 giây', them: '' },
};
// Cấp kỹ năng 3 (Pro) làm hiệu ứng Tộc mạnh hơn
export const HUONG_PRO = {
  nen: { dich: 'kéo địch dồn mạnh hơn và choáng 1,5 giây', ta: 'khiên bằng 20% máu', them: '' },
  hat: { dich: 'đánh thêm ba nhịp, mỗi nhịp 40% sát thương', ta: 'truyền thêm 35 mana', them: '' },
  nhiet: { dich: 'đốt cháy 5 giây, bỏng nặng gấp rưỡi', ta: 'hồi thêm 12% máu', them: '' },
  trangthai: { dich: 'địch nhận thêm 30% sát thương trong 6 giây', ta: 'tăng 50% sát thương trong 8 giây', them: '' },
  mol: { dich: '', ta: '', them: 'gọi 2 lính hạt nhỏ đánh cùng 10 giây' },
  tocdo: { dich: 'làm chậm đòn đánh của địch 40% trong 5 giây', ta: 'đánh nhanh gấp 1,6 lần trong 6 giây', them: 'bản thân đánh nhanh gấp 1,6 lần trong 6 giây' },
  cotap: { dich: 'đẩy lùi 4, hất tung 1 giây (rơi xuống chịu thêm sát thương) và choáng 0,9 giây', ta: 'giảm 40% sát thương nhận trong 5 giây', them: '' },
  noinang: { dich: 'xả thêm hai đòn, mỗi đòn 90% sát thương', ta: 'tăng 30% sát thương trong 10 giây', them: '' },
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
export const TEN_PRO = {   // tên kỹ năng Pro (mở khóa ở cấp kỹ năng 3)
  nen: { binh: 'Húc Nén Liên Hoàn', do: 'Tường Nén Thép', tan: 'Dồn Lực Siêu Áp', ho: 'Khiên Nén Kép' },
  hat: { binh: 'Hạt Xung Kích Dội', do: 'Bão Hạt Dội', tan: 'Mưa Hạt Nảy', ho: 'Truyền Động Năng Lan' },
  nhiet: { binh: 'Lao Lửa Thiêu', do: 'Lò Nung Cực Nhiệt', tan: 'Bùng Cháy', ho: 'Hơi Ấm Hồi Sinh' },
  trangthai: { binh: 'Đổi Thế Liên Hoàn', do: 'Pha Vững Bất Biến', tan: 'Đổi Thế Cực Hạn', ho: 'Đảo Pha Cộng Hưởng' },
  mol: { binh: 'Phân Thân Mol Đôi', do: 'Tường Mol Sinh Sôi', tan: 'Gọi Đàn Hạt Nhỏ', ho: 'Mol Hộ Vệ Đoàn' },
  tocdo: { binh: 'Lướt Gió Liên Hoàn', do: 'Chắn Cuồng Lốc', tan: 'Bắn Siêu Tốc', ho: 'Luồng Tiếp Sức Đội' },
  cotap: { binh: 'Húc Cột Áp Kép', do: 'Trụ Thủy Lực Vững', tan: 'Đòn Bẩy Nghiền', ho: 'Trụ Hộ Thể Đoàn' },
  noinang: { binh: 'Xả Nhanh Liên Tiếp', do: 'Bão Nội Năng Lớn', tan: 'Xả Năng Lượng Cực Đại', ho: 'Tiếp Năng Toàn Đội' },
};
// ----- cấp kỹ năng: mỗi kỹ năng (Tộc x vai) có cấp riêng 1-4, nâng bằng vàng; quân cùng loại dùng chung cấp -----
export const KN_MAX = 4, KN_TEN = ['', 'Cơ bản', 'Tinh luyện', 'Pro', 'Tối thượng'];
export const KN_HS = [0, 1, 1.3, 1.65, 2.05];        // hệ số sức mạnh kỹ năng theo cấp kỹ năng
export const KN_MANA = [0, 1, .9, .85, .75];         // hệ số mana tối đa (cấp cao thì tung nhanh hơn)
export const KN_GIA = [0, 0, 8, 16, 30];            // vàng để lên cấp n (nhân thêm hệ số bậc của quân)
export const SAO_KN = [1, 1.25, 1.55];               // theo sao: tầm, thời lượng, mức hồi, cỡ hiệu ứng
export const PRO_TU = 3, TOI_TU = 4;                 // cấp mở kỹ năng Pro, Tối thượng
export const knId = (toc, loai) => toc + '_' + loai;
export const capKn = (kn, toc, loai) => Math.max(1, Math.min(KN_MAX, Math.floor(kn?.[knId(toc, loai)]) || 1));
export const giaKn = (toc, loai, lv) => lv >= 2 && lv <= KN_MAX ? Math.round(KN_GIA[lv] * (.8 + .2 * bacQuan(toc, loai))) : 0;   // giá lên cấp lv
export const manaKn = (loai, lv = 1) => Math.round(MANA.max[loai] * KN_MANA[lv]);
const so = x => String(x).replace('.', ','), phan = x => Math.round(x * 100) + '%', ghep = (...a) => a.filter(Boolean).join('; ');
const MO_ST = { dr: v => `giảm ${Math.round(v * 100)}% sát thương nhận`, hp: v => `+${Math.round(v * 100)}% máu`, dmg: v => `+${Math.round(v * 100)}% sát thương`, as: v => `+${Math.round(v * 100)}% tốc độ đánh`, cdc: v => `hồi mana nhanh hơn ${Math.round(v * 100)}%`, kn: v => `kỹ năng mạnh thêm ${Math.round(v * 100)}%`, md: v => `vào trận có sẵn thêm ${Math.round(v * 100)}% mana`, ls: v => `hút ${Math.round(v * 100)}% sát thương thành máu`, khien: v => `khiên ${Math.round(v * 100)}% máu lúc vào trận`, gai: v => `phản ${Math.round(v * 100)}% sát thương nhận` };
export const moSt = st => Object.entries(st).map(([k, v]) => MO_ST[k](v)).join(', ');
// kyNang(toc, loai, lv, sao): mô tả kỹ năng ở cấp kỹ năng lv và sao sao. Trả về { ten, mana, hs, pro, toi, dong: [các dòng mô tả], mo: một câu }
export function kyNang(toc, loai, lv = 1, sao = 1, hsX = null) {
  const k = KHUON[loai], hs = hsX ?? KN_HS[lv], sc = (SAO_KN[sao - 1] || 1), pro = lv >= PRO_TU, toi = lv >= TOI_TU, mana = manaKn(loai, lv), h = (pro ? HUONG_PRO : HUONG_TOC)[toc] || {}, d = [];
  if (loai === 'ky') {
    const b = k.ban * (pro ? k.banPro : 1) * sc;
    d.push(`Phun luồng khí nén: ${phan(k.he * hs)} sát thương cho mọi địch trong ${so(+b.toFixed(1))} quanh mục tiêu, choáng 0,8 giây`); if (pro) d.push(`Dư chấn: nổ lại một lần ${phan(k.dut * k.he * hs)} sát thương`); if (toi) d.push(`Thêm dư chấn thứ hai, choáng ${so(k.choangToi)} giây`);
    d.push('Có Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn 50%');
    return { ten: pro ? 'Long Áp Song Phun' : k.ten, mana, hs, pro, toi, dong: d, mo: d.join('; ') };
  }
  const ten = (pro ? TEN_PRO : TEN_KN)[toc]?.[loai] || k.ten;
  if (loai === 'binh') {
    d.push(`Lao vào địch gần nhất, gây ${phan(k.he * hs)} sát thương`); if (pro) d.push(`Lao tiếp sang địch thứ hai (${phan(k.muc[1])} sát thương)`); if (toi) d.push(`Lao tiếp sang địch thứ ba (${phan(k.muc[2])}) và hoàn lại ${phan(k.hoanToi)} mana`);
    if (h.dich) d.push('Lên mục tiêu: ' + h.dich); if (h.them) d.push(h.them[0].toUpperCase() + h.them.slice(1));
  } else if (loai === 'tan') {
    const b = k.ban * (pro ? k.banPro : 1) * sc, lan = pro ? k.lanPro : k.lan;
    d.push(`Gây ${phan(k.he * hs)} sát thương lên mục tiêu và ${phan(k.he * lan * hs)} lên địch quanh mục tiêu (bán kính ${so(+b.toFixed(1))})`);
    if (h.dich) d.push('Hiệu ứng: ' + h.dich + (pro ? ' (áp lên mọi địch trong vùng nổ với sức đầy đủ)' : ' (địch quanh mục tiêu chịu nhẹ hơn)')); if (h.them) d.push(h.them[0].toUpperCase() + h.them.slice(1)); if (toi) d.push(`Dư chấn: nổ thêm một lần ${phan(k.dut * k.he * hs)} sát thương`);
  } else if (loai === 'do') {
    const b = k.ban * (toi ? k.banToi : 1) * sc, kh = k.khien * (pro ? k.khienPro : 1) * sc, g = k.gong * sc;
    d.push(`Gồng giảm ${pro ? phan(k.giamPro) : '40%'} sát thương nhận trong ${so(+g.toFixed(1))} giây và có khiên ${phan(kh)} máu`); d.push(`Địch trong ${so(+b.toFixed(1))} chịu ${phan(k.he * hs)} sát thương`);
    if (pro) d.push(`Đẩy lùi ${so(k.day)} và choáng địch quanh ${so(k.choangPro)} giây`); if (toi) d.push(`Hồi ${phan(k.hoiToi)} máu cho bản thân`);
    if (h.dich) d.push('Địch quanh đó: ' + h.dich); if (h.them) d.push(h.them[0].toUpperCase() + h.them.slice(1));
  } else {
    const b = k.ban * (pro ? k.banPro : 1) * sc, hoi = k.hoi * sc * hoiKn(bacQuan(toc, loai));
    d.push(pro ? `Hồi cho 3 đồng đội yếu nhất (${phan(hoi * hs)}, ${phan(hoi * hs * k.doi[1])}, ${phan(hoi * hs * k.doi[2])} máu)` : `Hồi ${phan(hoi * hs)} máu cho đồng đội yếu nhất`);
    if (h.ta) d.push(`Đồng đội trong ${so(+b.toFixed(1))}: ` + h.ta); if (toi) d.push(`Mỗi người được hồi thêm ${k.manaToi} mana, gỡ hiệu ứng xấu và có khiên ${phan(k.khienToi)} máu`); if (h.them) d.push(h.them[0].toUpperCase() + h.them.slice(1));
  }
  return { ten, mana, hs, pro, toi, dong: d, mo: d.join('; ') };
}
// Mỗi cấp kỹ năng thêm gì so với cấp trước: dùng cho màn Kỹ năng (bảng các cấp)
export function kyNangThem(toc, loai, lv) {
  if (lv <= 1) return ['Kỹ năng gốc, có sẵn khi có quân'];
  const t = [`Sức mạnh kỹ năng ${phan(KN_HS[lv])} (cấp trước ${phan(KN_HS[lv - 1])})`, `Mana tối đa ${manaKn(loai, lv)} (cấp trước ${manaKn(loai, lv - 1)})`];
  if (lv === PRO_TU) { const a = kyNang(toc, loai, 1, 1, 1), b = kyNang(toc, loai, lv, 1, 1); t.unshift(`MỞ KHÓA kỹ năng Pro: ${b.ten}`); b.dong.forEach(x => { if (!a.dong.includes(x)) t.push(x); }); t.push(`Kỹ năng đổi tên thành ${b.ten}`); }
  if (lv === TOI_TU) { const a = kyNang(toc, loai, PRO_TU, 1, 1), b = kyNang(toc, loai, lv, 1, 1); t.unshift('Tối thượng: kỹ năng Pro đạt đỉnh'); b.dong.forEach(x => { if (!a.dong.includes(x)) t.push(x); }); }
  return t;
}
export const KY_NANG = Object.fromEntries(['binh', 'do', 'tan', 'ho', 'ky'].map(l => [l, { ten: KHUON[l].ten, mo: '', cd: 0 }]));   // giữ tên cũ để mã cũ không vỡ; kỹ năng thật: kyNang(toc, loai, lv, sao)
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
export const bacTb = cap => { const f = c => TI_LE[capHopLe(c)].reduce((a, p, i) => a + p / 100 * BAC_NHAN[i + 1], 0), d = cap - Math.floor(cap); return d ? f(cap) * (1 - d) + f(cap + 1) * d : f(cap); };   // hệ số bậc trung bình ở một cấp (cấp lẻ thì nội suy)

// ----- vàng -----
export const THUONG = {
  co: (vong, theKy) => 4 + 2 * vong + 2 * (theKy - 1),    // thưởng thắng vòng thường
  trum: theKy => 12 + 10 * theKy,                          // thưởng thêm khi hạ Trùm
  thua: 2,                                                 // thua vẫn có chút tiền
  chuoi: n => Math.min(3, Math.floor(n / 2)),              // thắng liên tiếp: 2 trận +1, 4 trận +2, 6 trận +3
  lai: v => Math.min(5, Math.floor(v / 10)),               // lãi: mỗi 10 vàng đang giữ được 1 vàng, tối đa 5
};

// thưởng sau một vòng: thắng cộng thưởng theo vòng và thế kỷ, thắng liên tiếp được thêm, mỗi vòng có lãi nếu đang giữ vàng
export function tinhThuong({ thang, vong, theKy, chuoi = 0, vang = 0 }) {
  const t = { co: 0, trum: 0, chuoi: 0, lai: THUONG.lai(vang), thua: 0, xp: XP_VONG };
  if (thang) { t.co = THUONG.co(vong, theKy); if (vong === 5) t.trum = THUONG.trum(theKy); t.chuoi = THUONG.chuoi(chuoi + 1); } else t.thua = THUONG.thua;
  t.tong = t.co + t.trum + t.chuoi + t.lai + t.thua; return t;
}
