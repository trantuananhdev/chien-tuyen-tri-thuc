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
export const LOAI = { binh: { ten: 'Lính thường', gia: 1, ghi: 'Đánh gần, rẻ' }, do: { ten: 'Đỡ đòn', gia: 2, ghi: 'Máu dày, đứng hàng đầu' }, tan: { ten: 'Tấn công', gia: 3, ghi: 'Đánh xa, có chiêu riêng' }, ho: { ten: 'Hỗ trợ', gia: 2, ghi: 'Hồi máu cho đồng đội' } };
export const SAO = [1, 1.8, 3.2], KY = [1, 1.4, 2, 2.8], O_TRAN = [4, 5, 6, 7], O_CHO = 6, GIA_ROLL = 2, O_CUA = 5, TEN_KY = ['Thế kỷ I', 'Thế kỷ II', 'Thế kỷ III', 'Thế kỷ IV'];
export const DIEM_BAC = [1, 2, 4, 7], GIAY_BAC = [20, 40, 70, 110], TEN_BAC = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
export const THOI_TRAN = 40, THOI_TRUM = 60, NO_TOI_DA = 100, NO_HAT = 40, NO_PHAO = 70, NANG_TOI_DA = 300, PHEP_CAU = 5;
export const CO_BAN = { binh: { hp: 230, atk: 16, tam: 1.5, cd: 1.0, v: 2.4 }, do: { hp: 560, atk: 12, tam: 1.6, cd: 1.2, v: 1.9 }, tan: { hp: 230, atk: 38, tam: 6.5, cd: 1.1, v: 2.0 }, ho: { hp: 300, atk: 0, tam: 6, cd: 1.6, v: 1.9 } };
export const HANG = nl => nl < 900 ? 'Đồng' : nl < 1100 ? 'Bạc' : nl < 1300 ? 'Vàng' : nl < 1500 ? 'Bạch Kim' : 'Kim Cương';
// Hai hàm nhỏ dùng chung: chống chèn mã khi đưa chữ vào HTML, và xáo thứ tự
export const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const xao = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
