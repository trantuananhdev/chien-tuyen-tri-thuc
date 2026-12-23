// Kiểm tra nhanh: máy chủ lưu/xếp hạng + mô phỏng cân bằng trận đánh. Chạy: npm run kiem-tra
import { xuLy, xacSuat, doDac } from './netlify/lib/luu.mjs';
import { readFileSync } from 'node:fs';
import { tienDo, dangODau, chonMuc } from './src/muc-luc.js';
import { Tran, dungDoi, quanDich, taoDemo } from './src/tran.js';
const m = new Map(), kho = { get: async k => structuredClone(m.get(k) ?? null), set: async (k, v) => m.set(k, structuredClone(v)), list: async t => [...m.keys()].filter(k => k.startsWith(t)) };
const ok = (c, t) => { if (!c) { console.error('LỖI:', t); process.exitCode = 1; } else console.log('ok  ', t); };
process.env.ADMIN_KEY = 'khoa-quan-tri-thu';
const kho2 = { ...kho, del: async k => { m.delete(k); } }, goi = (pt, d, than, tieu) => xuLy(kho2, pt, '/api/' + d, {}, than, tieu), au = tk => ({ authorization: 'Bearer ' + tk });
let r = await goi('POST', 'dang-ky', { tenDn: 'AnNguyen', ten: 'An Nguyen', matKhau: 'mat-khau-1' }); ok(r.ma === 200 && r.d.nangLuc === 1000 && r.d.token && !('mk' in r.d), 'đăng ký tài khoản mới, không lộ mật khẩu'); const tkAn = r.d.token;
r = await goi('POST', 'dang-ky', { tenDn: 'annguyen', ten: 'Khac', matKhau: 'mat-khau-2' }); ok(r.ma === 409 && r.d.truong === 'tenDn', 'tên đăng nhập trùng bị từ chối');
r = await goi('POST', 'dang-ky', { tenDn: 'binh', ten: 'an nguyen', matKhau: 'mat-khau-2' }); ok(r.ma === 409 && r.d.truong === 'ten', 'tên hiển thị trùng (không phân biệt hoa thường) bị từ chối');
r = await goi('POST', 'dang-ky', { tenDn: 'x', ten: 'Xx', matKhau: '123' }); ok(r.ma === 400, 'đăng ký sai định dạng bị từ chối');
r = await goi('POST', 'dang-nhap', { tenDn: 'annguyen', matKhau: 'sai-roi' }); ok(r.ma === 401, 'sai mật khẩu bị từ chối'); r = await goi('POST', 'dang-nhap', { tenDn: 'ANNGUYEN', matKhau: 'mat-khau-1' }); ok(r.ma === 200 && r.d.token !== tkAn, 'đăng nhập đúng (không phân biệt hoa thường tên đăng nhập)');
r = await goi('GET', 'toi', null, au('an.' + 'x'.repeat(48))); ok(r.ma === 401, 'phiên giả bị từ chối'); r = await goi('GET', 'toi', null, au(tkAn)); ok(r.ma === 200 && r.d.tenDn === 'annguyen', 'phiên thật lấy được hồ sơ riêng');
const cau = (cd, bac, d, s) => ({ cd, bac, dang: 'mcq', d, s });
r = await goi('POST', 'luu', { phien: { loai: 'thi', cau: [cau('hat', 1, 1, 12), cau('boyle', 3, 1, 50), cau('mol', 4, 0, 90)] }, tran: { thang: true, trum: 1, theKy: 2 } }, au(tkAn));
ok(r.ma === 200 && r.d.thi.cau === 3 && r.d.cd.hat.cau === 1 && r.d.tran.thang === 1 && r.d.lichSu.length === 1, 'lưu phiên thi và trận'); ok(r.d.nangLuc !== 1000, 'nhân lực đổi sau khi thi');
r = await goi('POST', 'luu', { phien: { loai: 'thi', cau: [cau('hat', 1, 1, 12)] } }); ok(r.ma === 401, 'lưu kết quả cần đăng nhập');
const nl = r.d.nangLuc; r = await goi('POST', 'luu', { phien: { loai: 'cay', cau: [cau('hat', 1, 0, 5)] } }, au(tkAn)); ok(r.d.cay.cau === 1, 'phiên cày được ghi'); ok(r.d.nangLuc === (await goi('GET', 'toi', null, au(tkAn))).d.nangLuc, 'phiên cày không đổi nhân lực');
r = await goi('POST', 'dang-ky', { tenDn: 'binh', ten: 'Bình', matKhau: 'mat-khau-2' }); const tkBinh = r.d.token; await goi('POST', 'luu', { phien: { loai: 'thi', cau: [cau('hat', 2, 1, 20), cau('hat', 2, 1, 22)] } }, au(tkBinh));
r = await goi('GET', 'xep-hang'); ok(r.d.ds.length === 2 && r.d.ds[0].nangLuc >= r.d.ds[1].nangLuc, 'bảng xếp hạng có thứ tự'); r = await xuLy(kho2, 'GET', '/api/nguoi', { ten: 'BÌNH' }); ok(r.ma === 200 && !('mk' in r.d) && !('phien' in r.d), 'xem hồ sơ công khai, không lộ mật khẩu hay phiên');
{ const x = r.d; ok(x.do.cau === 2 && x.do.du === false && x.do.dung === 100 && x.dang.mcq.cau === 2, 'số đo giải đề: đếm câu, dạng câu, chưa đủ 10 câu'); }
{ const p = (bac, cau, dung, giay) => ({ bac: { [bac]: { cau, dung, giay } }, cd: {} }); ok(doDac(p(2, 10, 10, 400)).hieuQua === 100, 'hiệu quả = 100 khi đúng hết, đúng nhịp chuẩn'); ok(doDac(p(1, 100, 25, 100)).hieuQua < 40, 'đoán bừa thật nhanh không được hiệu quả cao'); ok(doDac({ bac: {}, cd: {} }).hieuQua === null, 'chưa làm câu nào thì không có số đo'); }
for (const k of ['hieuQua', 'dung', 'toc', 'cau', 'moi', 'constructor']) { const x = await xuLy(kho2, 'GET', '/api/xep-hang', { sapXep: k }); ok(x.ma === 200 && x.d.ds.length === 2 && x.d.nhom.nguoi === 2 && !JSON.stringify(x.d).includes('tenDn'), 'xếp theo ' + k + ', không lộ tên đăng nhập'); }
r = await goi('POST', 'doi-ten', { ten: 'Bình' }, au(tkAn)); ok(r.ma === 409, 'đổi sang tên đã có bị từ chối'); r = await goi('POST', 'doi-ten', { ten: 'An Mới' }, au(tkAn)); ok(r.ma === 200 && r.d.ten === 'An Mới', 'đổi tên hiển thị'); r = await goi('POST', 'dang-ky', { tenDn: 'cuong', ten: 'An Nguyen', matKhau: 'mat-khau-3' }); ok(r.ma === 200, 'tên cũ được giải phóng sau khi đổi');
r = await goi('POST', 'doi-mat-khau', { cu: 'khong-dung', moi: 'mat-khau-moi' }, au(tkAn)); ok(r.ma === 401, 'đổi mật khẩu cần mật khẩu cũ'); const tkAn2 = (await goi('POST', 'dang-nhap', { tenDn: 'annguyen', matKhau: 'mat-khau-1' })).d.token; r = await goi('POST', 'doi-mat-khau', { cu: 'mat-khau-1', moi: 'mat-khau-moi' }, au(tkAn)); ok(r.ma === 200, 'đổi mật khẩu');
ok((await goi('GET', 'toi', null, au(tkAn2))).ma === 401 && (await goi('GET', 'toi', null, au(tkAn))).ma === 200, 'đổi mật khẩu đăng xuất các máy khác, giữ máy hiện tại');
for (let i = 0; i < 5; i++) await goi('POST', 'dang-nhap', { tenDn: 'binh', matKhau: 'sai-sai-sai' }); r = await goi('POST', 'dang-nhap', { tenDn: 'binh', matKhau: 'mat-khau-2' }); ok(r.ma === 429, 'nhập sai 5 lần bị chặn tạm thời');
const ad = { 'x-admin-key': 'khoa-quan-tri-thu' }; r = await goi('GET', 'admin/tong-quan', null, {}); ok(r.ma === 401, 'quản trị: thiếu khóa bị từ chối'); r = await goi('GET', 'admin/tong-quan', null, ad); ok(r.ma === 200 && r.d.nguoi === 3 && r.d.hom.length === 14 && r.d.cau > 0 && r.d.hom[13].dangKy === 3, 'quản trị: tổng quan');
r = await goi('GET', 'admin/nguoi', null, ad); ok(r.d.ds.length === 3 && r.d.ds.every(x => !('mk' in x)), 'quản trị: danh sách người chơi'); r = await goi('POST', 'admin/khoa', { tenDn: 'annguyen', khoa: true }, ad); ok(r.d.khoa, 'quản trị: khóa tài khoản'); ok((await goi('GET', 'toi', null, au(tkAn))).ma === 401, 'tài khoản bị khóa mất phiên'); ok((await goi('GET', 'xep-hang')).d.ds.every(x => x.ten !== 'An Mới'), 'tài khoản bị khóa ẩn khỏi bảng xếp hạng');
await goi('POST', 'admin/dat-mat-khau', { tenDn: 'annguyen', matKhau: 'dat-lai-123' }, ad); await goi('POST', 'admin/khoa', { tenDn: 'annguyen', khoa: false }, ad); ok((await goi('POST', 'dang-nhap', { tenDn: 'annguyen', matKhau: 'dat-lai-123' })).ma === 200, 'quản trị: đặt lại mật khẩu và mở khóa'); r = await goi('POST', 'admin/xoa', { tenDn: 'cuong' }, ad); ok(r.ma === 200 && (await goi('GET', 'admin/nguoi', null, ad)).d.tong === 2, 'quản trị: xóa tài khoản');
r = await goi('POST', 'dang-ky', { tenDn: 'to.an_9', ten: 'Tổ An', matKhau: 'mat-khau-3' }); ok(r.ma === 200 && (await goi('GET', 'toi', null, au(r.d.token))).ma === 200, 'tên đăng nhập có dấu chấm vẫn dùng được phiên đăng nhập');
delete process.env.ADMIN_KEY; ok((await goi('GET', 'admin/tong-quan', null, ad)).ma === 403, 'chưa đặt ADMIN_KEY thì trang quản trị tắt');
ok(xacSuat(1000, 2, 'mcq') > .25, 'xác suất đoán');
{ // mục lục ôn tập
  const j = JSON.parse(readFileSync('public/cau-hoi.json', 'utf8')), B = j.cauHoi, M = j.mucLuc, lam = (id, n, c) => Object.fromEntries(B.filter(q => q.muc === id).slice(0, n).map((q, i) => [q.id, { n: 1, dung: i < c ? 1 : 0, c: i < c ? 1 : 0, t: 1000 + i }])), tt = (q, id) => tienDo(B, M, q).find(x => x.id === id).tt;
  ok(M.length === 27 && B.every(q => M.some(m => m.id === q.muc && m.cd === q.chuDe)), 'mục lục: câu nào cũng thuộc một mục đúng chủ đề'); ok(tienDo(B, M, {}).reduce((a, x) => a + x.tong, 0) === 869, 'mục lục: tổng đủ 869 câu');
  ok(tt({}, '1.1') === 'chua' && tt(lam('1.1', 3, 0), '1.1') === 'dang' && tt(lam('1.1', 10, 5), '1.1') === 'yeu' && tt(lam('1.1', 13, 13), '1.1') === 'dang' && tt(lam('1.1', 14, 12), '1.1') === 'vung' && tt(lam('2.1', 7, 7), '2.1') === 'vung', 'mục lục: bốn trạng thái');
  ok(dangODau(tienDo(B, M, {})).tiep.id === '1.1' && dangODau(tienDo(B, M, lam('2.1', 7, 7))).tiep.id === '2.2' && dangODau(tienDo(B, M, lam('8.3', 32, 32))).tiep.id === '1.1', 'mục lục: gợi ý mục tiếp theo');
  ok(M.every(m => { const ds = chonMuc(B, m.id, {}); return ds.length === Math.min(10, B.filter(q => q.muc === m.id).length) && ds.every(q => q.muc === m.id); }), 'mục lục: lượt ôn đúng mục, tối đa 10 câu'); { const q = lam('1.1', 20, 10), ds = chonMuc(B, '1.1', q); ok(new Set(ds.map(c => c.id)).size === 10 && ds.filter(c => !q[c.id]).length === 7 && ds.filter(c => q[c.id] && !q[c.id].c).length === 3, 'mục lục: 7 câu mới và 3 câu từng sai'); }
}
// ================= luật v1.9: cấp, roll, trang bị, vàng, quái theo cấp =================
import * as L from './src/luat.js';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
{
  // cấp và kinh nghiệm
  const a = { cap: 3, xp: 0 }; let len = L.themXp(a, 4); ok(a.cap === 4 && a.xp === 0 && len === 1, 'đủ 4 XP thì lên cấp 4');
  len = L.themXp(a, 8 + 14 + 3); ok(a.cap === 6 && a.xp === 3 && len === 2, 'XP dư được giữ, lên được nhiều cấp một lúc');
  L.themXp(a, 9999); ok(a.cap === L.CAP_MAX && a.xp === 0, 'tới cấp tối đa thì dừng, không tích XP thừa');
  ok(Object.values(L.TI_LE).every(r => r.length === 5 && r.reduce((x, y) => x + y, 0) === 100), 'mỗi hàng tỉ lệ roll cộng đúng 100%');
  ok(L.TI_LE[3].slice(2).every(x => x === 0) && L.TI_LE[4].slice(3).every(x => x === 0) && L.TI_LE[L.CAP_MAX][4] > L.TI_LE[5][4], 'quân bậc cao chỉ mở khi lên cấp, cấp cao ra nhiều hơn');
  // roll: kết quả thật theo đúng tỉ lệ, đúng giới hạn kho
  const kq = cap => { const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 7: 0 }; for (let i = 0; i < 20000; i++) c[L.chonBac(cap)]++; return c; };
  const k3 = kq(3), k10 = kq(10), k8 = kq(8);
  ok(k3[3] + k3[4] + k3[5] + k3[7] === 0, 'cấp 3 không bao giờ ra quân bậc 3 trở lên'); ok(k10[4] + k10[5] > 20000 * .55, 'cấp 10 ra quân bậc 4, 5 từ 55% trở lên'); ok(k8[7] === 0 && k10[7] > 20000 * .02 && k10[7] < 20000 * .07, 'Kỵ Sĩ Rồng (bậc 7) không ra dưới cấp 9, cấp 10 khoảng 4%');
  const het = (t, l) => L.QUAN_THEO_BAC[1].some(q => q.toc === t && q.loai === l) ? L.BAC_POOL[1] : 0; let sai = 0; for (let i = 0; i < 3000; i++) if (L.quanNgau(3, het, null, 1).bac === 1) sai++; ok(sai === 0, 'bậc nào hết bản trong kho thì không ra nữa, chuyển sang bậc gần nhất');
  ok(L.QUAN_THEO_BAC[7].length === 1 && L.BAC_POOL[7] === 1 && L.bacQuan('rong', 'ky') === 7 && Object.values(L.QUAN_THEO_BAC).flat().length === 33, 'có 32 quân thường (bậc 1-5) và 1 Kỵ Sĩ Rồng bậc 7');
  // vàng
  const w = L.tinhThuong({ thang: true, vong: 2, theKy: 1, chuoi: 0, vang: 0 }), b = L.tinhThuong({ thang: true, vong: 5, theKy: 1, chuoi: 0, vang: 0 }), th = L.tinhThuong({ thang: false, vong: 2, theKy: 1, chuoi: 5, vang: 0 });
  ok(w.tong > th.tong && b.tong > w.tong && b.trum > 0 && th.chuoi === 0, 'thắng được thưởng hơn thua, hạ Trùm hơn vòng thường, thua mất chuỗi thắng');
  ok(L.tinhThuong({ thang: true, vong: 1, theKy: 4, chuoi: 0, vang: 0 }).co > L.tinhThuong({ thang: true, vong: 1, theKy: 1, chuoi: 0, vang: 0 }).co, 'thưởng tăng theo thế kỷ');
  ok(L.tinhThuong({ thang: true, vong: 1, theKy: 1, chuoi: 9, vang: 0 }).chuoi === 3 && L.tinhThuong({ thang: true, vong: 1, theKy: 1, chuoi: 0, vang: 9999 }).lai === 5, 'thưởng chuỗi tối đa 3, lãi tối đa 5');
  ok(L.giaBan({ toc: 'nen', loai: 'tan', sao: 1 }) === L.bacQuan('nen', 'tan') && L.giaBan({ toc: 'nen', loai: 'tan', sao: 3 }) === 9 * L.bacQuan('nen', 'tan'), 'bán quân được hoàn đủ vàng đã bỏ ra');
  // kho: bundle bằng esbuild vì nạp file JSON âm thanh
  const f = join(tmpdir(), `cttt-kho-thu-${process.pid}.mjs`); await build({ entryPoints: ['src/kho.js'], bundle: true, format: 'esm', platform: 'node', outfile: f, logLevel: 'silent', loader: { '.json': 'json' } });
  const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }; globalThis.window = globalThis; globalThis.addEventListener = globalThis.removeEventListener = () => {}; globalThis.document = { addEventListener() {}, removeEventListener() {}, hidden: false, getElementById: () => null, querySelector: () => null }; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node' }, configurable: true });
  const K = await import('file:///' + f.replace(/\\/g, '/') + '?' + Date.now()); (await import('fs')).rmSync(f, { force: true });
  K.S.s = K.trang('Thu', 'thu'); const s = K.S.s;
  ok(s.vang === 14 && s.cap === 3 && K.nTran() === 3 && s.tran.length === 3, 'người mới: 14 vàng, cấp 3, 3 ô trận');
  K.lamMoiCua(); ok(s.cua.length === 5 && s.cua.every(c => c && c.bac <= 2 && c.gia === c.bac), 'cửa hàng cấp 3 có 5 ô, chỉ quân bậc 1-2, giá bằng bậc');
  const vang0 = s.vang; ok(K.quay() && s.vang === vang0 - L.GIA_ROLL, 'làm mới cửa hàng tốn 2 vàng');
  s.vang = 100; let r = K.muaXp(); ok(!r.er && s.vang === 96 && s.xp === 0 && s.cap === 4 && r.len === 1 && s.tran.length === 4, 'mua XP: 4 vàng, lên cấp 4, thêm 1 ô trận'); s.cap = L.CAP_MAX; ok(K.muaXp().er, 'cấp tối đa thì không mua XP nữa'); s.cap = 3; s.vang = 2; ok(K.muaXp().er, 'không đủ vàng thì không mua XP'); s.vang = 50;
  const u1 = K.themQuan('nen', 'tan'), u2 = K.themQuan('nen', 'tan'), u3 = K.themQuan('nen', 'tan'); K.ghep(); ok(s.doi.filter(x => x.sao === 2).length === 1 && s.doi.length === 1, 'ba quân giống nhau ghép thành 1 quân 2 sao'); const duoc = s.doi[0]; const ban = K.ban(duoc.id); ok(ban === L.bacQuan('nen', 'tan') * 3, 'bán quân hoàn vàng đúng'); K.themQuan('nen', 'tan');
  // ---- mua khi hàng chờ đầy (luật Đấu Trường Chân Lý) ----
  { const giu = JSON.parse(JSON.stringify(s)), o = (toc, loai = 'tan') => ({ toc, loai, bac: L.bacQuan(toc, loai), gia: L.bacQuan(toc, loai) }), g = L.bacQuan('nen', 'tan');
    const bay = (cho, tran, cua, vang = 100) => { s.doi = []; s.cho = Array(L.O_CHO).fill(null); s.tran = Array(3).fill(null); s.vang = vang; tran.forEach((q, i) => { const u = K.themQuan(...q); s.cho[0] = null; s.tran[i] = u.id; }); cho.forEach(q => K.themQuan(...q)); s.cua = cua; K.layGhep(); }, khac = ['hat', 'nhiet', 'mol', 'tocdo', 'cotap', 'noinang', 'trangthai'].map(t => [t, 'binh']), dem = sao => s.doi.filter(u => u.toc === 'nen' && u.loai === 'tan' && u.sao === sao).length;
    const sach = () => { const cho = [...s.cho, ...s.tran].filter(Boolean); return s.doi.length === cho.length && s.doi.every(u => cho.includes(u.id)); };   // không quân nào bị mất chỗ hay bị nhân đôi
    bay([...khac.slice(0, 6), ['nen', 'tan'], ['nen', 'tan']], [], [o('nen'), o('hat', 'ho'), null, null, null]); ok(s.cho.every(Boolean) && K.cachMua(0).ds.length === 1 && K.mua(0) === '' && dem(2) === 1 && dem(1) === 0 && s.vang === 100 - g && sach() && s.cho.filter(x => !x).length === 1, 'hàng chờ đầy, có sẵn 2 quân: mua thêm 1 là ghép 2 sao');
    bay([...khac, ['nen', 'tan']], [], [o('hat', 'ho'), o('nen'), o('nen'), o('nen'), null]); ok(K.cachMua(1).ds.length === 2 && K.mua(1) === '' && dem(2) === 1 && s.vang === 100 - 2 * g && s.cua.filter(c => c?.toc === 'nen').length === 1 && sach(), 'hàng chờ đầy, có sẵn 1 quân: mua một lần lấy 2 quân từ cửa hàng, trừ đúng tiền 2 quân');
    bay([...khac, ['nen', 'tan']], [], [o('nen'), o('hat', 'ho'), null, null, null]); ok(K.cachMua(0).het && /2 quân nữa/.test(K.mua(0)) && s.vang === 100 && s.cua[0] && s.doi.length === 8, 'hàng chờ đầy, còn thiếu 1 quân trong cửa hàng: không mua, không mất vàng'); ok(K.mua(1) !== '' && s.vang === 100, 'hàng chờ đầy, chưa có quân đó: không mua được');
    bay([...khac, ['nen', 'tan']], [], [o('nen'), o('nen'), null, null, null], 2 * g - 1); ok(/cần/.test(K.mua(0)) && s.vang === 2 * g - 1 && s.doi.length === 8 && s.cua[1], 'hàng chờ đầy, chỉ đủ tiền 1 trên 2 quân: không mua lẻ');
    bay([...khac.slice(0, 6), ['nen', 'tan', 2], ['nen', 'tan', 2]], [['nen', 'tan'], ['nen', 'tan']], [o('nen'), null, null, null, null]); ok(K.cachMua(0).sao === 3 && K.mua(0) === '' && dem(3) === 1 && dem(2) === 0 && dem(1) === 0 && sach(), 'mua 1 quân ghép dây chuyền lên thẳng 3 sao khi hàng chờ đầy');
    bay([['nen', 'tan'], ...khac], [['nen', 'tan'], ['hat', 'do'], ['mol', 'ho']], [o('nen'), null, null, null, null]); s.doi.reverse(); ok(K.mua(0) === '' && dem(2) === 1 && s.tran.every(Boolean) && sach(), 'sân và hàng chờ đều đầy: quân ghép xong đứng luôn trên sân, đội hình không bị trống ô');
    bay([...khac, ['nen', 'do']], [], [o('nen'), o('nen'), o('nen'), null, null]); ok(K.cachMua(0).het, 'chưa có quân nào thì không mua 3 quân cùng lúc được');
    bay([['nen', 'tan']], [], [o('nen'), o('nen'), null, null, null]); ok(K.cachMua(0).ds.length === 1 && K.mua(0) === '' && dem(1) === 2 && K.cachMua(1).sao === 2, 'hàng chờ còn chỗ thì vẫn mua từng quân như cũ');
    Object.assign(s, giu); }
  // ---- đường đi giữa các màn: nút quay lại về đúng màn vừa đứng ----
  { const { taoDuong } = await import('./src/duong-di.js'), M = { chinh: { goc: true }, chuanbi: {}, cay: {}, kn: { phu: true }, tl: { phu: true }, xh: { phu: true }, hs: { phu: true }, ml: { phu: true }, ket: { tam: true }, giai: { tam: true } };
    const di = (...ds) => { const d = taoDuong(), vao = id => d.vao({ id, nhan: id, mo: () => vao(id), ...M[id] }); for (const x of ds) x === '<' ? d.lui()?.mo() : vao(x); return d.ds().map(x => x.id).join(' '); };
    ok(di('chinh', 'chuanbi', 'kn', '<') === 'chinh chuanbi', 'nâng kỹ năng từ Chuẩn bị rồi quay lại: về Chuẩn bị');
    ok(di('chinh', 'kn', 'chuanbi', 'kn', '<') === 'chinh chuanbi', 'đi vòng Kỹ năng, Chuẩn bị, Kỹ năng rồi quay lại: vẫn về Chuẩn bị'); ok(di('chinh', 'chuanbi', 'chuanbi', 'chuanbi', 'kn', 'kn', '<', '<') === 'chinh', 'vẽ lại cùng một màn không làm dài đường lùi');
    ok(di('chinh', 'chuanbi', 'ket', 'kn', '<') === 'chinh chuanbi ket', 'từ kết quả trận ghé Kỹ năng rồi quay lại: về kết quả'); ok(di('chinh', 'chuanbi', 'ket', 'chuanbi', '<') === 'chinh', 'về Chuẩn bị sau trận rồi quay lại: không hiện lại kết quả cũ');
    ok(di('chinh', 'cay', 'giai', 'chuanbi', '<') === 'chinh cay' && di('chinh', 'cay', 'giai', 'cay') === 'chinh cay', 'đi tiếp từ kết quả giải đề thì kết quả cũ không nằm trong đường lùi');
    ok(di('chinh', 'xh', 'hs', '<') === 'chinh xh' && di('chinh', 'chuanbi', 'tl', 'kn', '<', '<') === 'chinh chuanbi' && di('chinh', '<') === 'chinh', 'Hồ sơ về Bảng xếp hạng, Thể lệ về màn đã mở nó, ở Trang chính thì đứng yên'); }
  // ---- xếp nhanh từ hàng chờ vào ô trống ----
  { const giu = JSON.parse(JSON.stringify(s)); s.doi = []; s.cho = Array(L.O_CHO).fill(null); s.tran = Array(4).fill(null);
    const a = K.themQuan('hat', 'binh', 1), b = K.themQuan('nen', 'tan', 1), c = K.themQuan('nhiet', 'do', 2); K.chuyen(a.id, { k: 'tran', i: 1 });
    ok(K.xepGiup() === 2 && s.tran.filter(Boolean).length === 3 && s.tran[1] === a.id && s.cho.every(x => !x) && new Set(s.tran.filter(Boolean)).size === 3, 'xếp nhanh: quân ở hàng chờ vào ô trống, quân đang đứng giữ nguyên chỗ');
    s.doi = []; s.cho = Array(L.O_CHO).fill(null); s.tran = Array(1).fill(null); K.themQuan('hat', 'binh', 1); const m = K.themQuan('hat', 'binh', 3); ok(K.xepGiup() === 1 && s.tran[0] === m.id && K.xepGiup() === 0, 'xếp nhanh: thiếu ô thì quân mạnh vào trước, hết ô thì thôi'); Object.assign(s, giu); }
  // ---- cấp kỹ năng ----
  ok(L.KN_MAX === 4 && L.PRO_TU === 3 && L.TOI_TU === 4 && L.KN_HS[4] > L.KN_HS[3] && L.KN_HS[3] > L.KN_HS[2] && L.KN_HS[2] > L.KN_HS[1] && L.KN_MANA[4] < L.KN_MANA[1], 'cấp kỹ năng: 4 cấp, càng cao càng mạnh và mana càng ngắn, Pro từ cấp 3');
  ok(L.giaKn('nen', 'tan', 1) === 0 && L.giaKn('nen', 'tan', 2) < L.giaKn('nen', 'tan', 3) && L.giaKn('nen', 'tan', 3) < L.giaKn('nen', 'tan', 4) && L.giaKn('rong', 'ky', 3) > L.giaKn('nen', 'tan', 3), 'giá nâng kỹ năng tăng theo cấp và theo bậc quân');
  const t = (x, v) => L.TEN_KN[x][v], pr = (x, v) => L.TEN_PRO[x][v]; ok(L.TOC.every(c => ['binh', 'do', 'tan', 'ho'].every(v => pr(c.id, v) && pr(c.id, v) !== t(c.id, v))) && new Set(L.TOC.flatMap(c => ['binh', 'do', 'tan', 'ho'].map(v => pr(c.id, v)))).size === 32, '32 tên kỹ năng Pro, khác tên cơ bản và không trùng nhau');
  ok(L.kyNang('nen', 'tan', 2).ten === t('nen', 'tan') && L.kyNang('nen', 'tan', 3).ten === pr('nen', 'tan') && L.kyNang('nen', 'tan', 3).pro && !L.kyNang('nen', 'tan', 2).pro && L.kyNang('nen', 'tan', 4).toi, 'từ cấp 3 kỹ năng đổi sang tên Pro, cấp 4 là Tối thượng');
  ok(L.SAO_KN[1] > 1.2 && L.SAO_KN[2] > L.SAO_KN[1] && L.kyNang('nen', 'tan', 3, 3).mo !== L.kyNang('nen', 'tan', 3, 1).mo, 'nâng sao thì kỹ năng to và lâu hơn (số trong mô tả đổi theo sao)');
  ok(L.kyNangThem('nen', 'tan', 3).length > 0 && L.kyNangThem('ho', 'ho', 4).length >= 0 && ['binh', 'do', 'tan', 'ho', 'ky'].every(v => L.TOC.every(c => (v === 'ky' && c.id !== 'rong') || L.kyNangThem(c.id, v, 4).length > 0)), 'mọi kỹ năng đều liệt kê được điều gì mới khi lên cấp');
  // nâng cấp bằng vàng
  s.vang = 5; ok(K.nangKn('nen', 'tan').er, 'không đủ vàng thì không nâng được'); ok(K.nangKn('hat', 'ho').er && !s.kn.hat_ho, 'chưa có quân đó thì không nâng được kỹ năng'); s.vang = 500; const g2 = L.giaKn('nen', 'tan', 2); r = K.nangKn('nen', 'tan'); ok(!r.er && r.lv === 2 && s.kn.nen_tan === 2 && s.vang === 500 - g2 && r.gia === g2, 'nâng cấp 2 trừ đúng vàng');
  r = K.nangKn('nen', 'tan'); ok(r.lv === 3 && r.pro === true, 'cấp 3 báo mở khóa Pro'); r = K.nangKn('nen', 'tan'); ok(r.lv === 4 && r.toi === true && K.nangKn('nen', 'tan').er, 'cấp 4 là cấp cuối, không nâng thêm');
  ok(K.dsKnCo().find(d => d.toc === 'nen' && d.loai === 'tan').lv === 4, 'danh sách kỹ năng đang có hiện đúng cấp');
  s.vang = 100; K.themQuan('rong', 'ky'); ok(!K.nangKn('rong', 'ky').er && s.kn.rong_ky === 2, 'Kỵ Sĩ Rồng cũng nâng cấp kỹ năng được');
  // quân bị bán vẫn giữ cấp kỹ năng
  s.doi = []; ok(s.kn.nen_tan === 4, 'bán hết quân vẫn giữ cấp kỹ năng đã mua');
  // dữ liệu cũ (chưa có cấp) được đổi sang luật mới
  const cu = K.vaDuLieu({ doi: [{ id: 'a', toc: 'nen', loai: 'do', sao: 1, tb: ['pit+pit'] }], tran: [null, null, null, null, null], cho: [], cua: [{ toc: 'nen', loai: 'do', gia: 2 }], kho: ['pit', 'van'], vong: 2, vang: 3 }); ok(cu.cap === 5 && cu.xp === 0 && !('kho' in cu) && !('tb' in cu.doi[0]) && cu.cua.length === 0 && typeof cu.kn === 'object', 'lưu cũ: bỏ trang bị và kho, có bảng cấp kỹ năng, cửa hàng làm mới');
  ok(cu.vang === 3 + 2 * 2 + 5 && typeof cu.thongBaoDoi === 'string' && cu.thongBaoDoi.length > 20, 'lưu cũ: trang bị được hoàn vàng (2 mỗi thành phần, 5 mỗi thành phẩm) và có thông báo đổi luật');
  // sân tập kỹ năng: trận mô phỏng tự lặp, có kỹ năng, không kết thúc
  for (const [tc, vv, lv, sao] of [['nhiet', 'tan', 4, 3], ['nen', 'do', 3, 2], ['cotap', 'ho', 4, 1], ['tocdo', 'binh', 3, 1], ['rong', 'ky', 4, 3]]) { const dm = taoDemo({ toc: tc, loai: vv, sao, lv, ch: 0 }); let chieu = 0, lap = 0, tt = 0; for (let i = 0; i < 30 * 40 && !dm.xong; i++) { dm.buoc(); for (const e2 of dm.sk) { if (e2.k === 'chieu' || e2.k === 'long') chieu++; if (e2.k === 'dung-lai') lap++; } dm.sk.length = 0; }
    ok(chieu >= 3 && lap >= 2 && !dm.xong, `sân tập ${tc} ${vv} cấp ${lv}: tung kỹ năng lặp lại, đặt lại sau mỗi lần, không kết thúc`); }
  // kỹ năng cao cấp gây nhiều sát thương hơn (cùng quân, cùng địch bù nhìn)
  const dmg = (lv, sao = 1) => { const dm = taoDemo({ toc: 'nhiet', loai: 'tan', sao, lv, ch: 0 }); let tong = 0; for (let i = 0; i < 30 * 8; i++) { dm.buoc(); for (const e2 of dm.sk) if (e2.k === 'sat' || e2.k === 'dmg') tong += e2.d || e2.n || 0; dm.sk.length = 0; } return dm.dich.reduce((a, q) => a + (q.hpMax - q.hp), 0); }
  ok(dmg(3) > dmg(1) * 1.2 && dmg(4) > dmg(3) && dmg(4, 3) > dmg(4, 1), 'kỹ năng cấp cao và sao cao gây nhiều sát thương hơn trong sân tập');

}
// ================= cân bằng trận: đội tiêu biểu từng cấp, quái scale theo thế kỷ, vòng, cấp =================
{
  // số ngẫu nhiên theo hạt giống cố định để kết quả lần nào cũng như nhau (thử hạt khác: HAT=5 node kiem-tra.mjs)
  { let h = +(process.env.HAT || 1) >>> 0; Math.random = () => { h = (h + 0x6D2B79F5) >>> 0; let x = Math.imul(h ^ h >>> 15, h | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  const { doiMau, danh } = await import('./tinh-chinh.mjs'); const N = 150, tl = (cap, tb, vong, ky, capQ, dung = false, opts) => { let n = 0; for (let k = 0; k < N; k++) if (danh(doiMau(cap, tb, opts), vong, ky, capQ, dung).thang) n++; return n / N; };
  ok(tl(3, 0, 1, 1, 3) >= .9 && tl(5, 2, 1, 2, 5) >= .9, 'đội tiêu biểu thắng vòng 1 gần như chắc chắn');
  ok(tl(4, 2, 5, 1, 4) < .85 && tl(10, 10, 5, 4, 10) < .98, 'Trùm không phải trận nào cũng thắng nếu chỉ tự đánh');
  ok(tl(4, 2, 5, 1, 4, true) > tl(4, 2, 5, 1, 4, false) - .2 && tl(6, 4, 5, 2, 6, true) >= .3, 'biết tung phép và tất sát thì không kém đội chỉ tự đánh');
  ok(tl(8, 8, 4, 3, 8) > tl(5, 3, 4, 3, 8) + .25, 'quân mạnh hơn nhiều ở cấp cao thì thắng nhiều hơn rõ rệt (cấp có ý nghĩa)'); ok(tl(10, 10, 5, 4, 10, false, { ky: true }) > tl(10, 10, 5, 4, 10) + .03, 'có Kỵ Sĩ Rồng thắng Trùm thế kỷ IV dễ hơn rõ rệt');
  // quái scale theo thế kỷ, vòng và cấp của người chơi
  const hp = (v, ky, c) => quanDich(v, ky, 1, c).reduce((a, u) => a + u.hpMax, 0), atk = (v, ky, c) => quanDich(v, ky, 1, c).reduce((a, u) => a + u.atk, 0);
  ok(hp(2, 3, 8) > hp(2, 1, 8) * 1.5 && atk(2, 3, 8) > atk(2, 1, 8) * 1.5, 'thế kỷ sau quái trâu và đau hơn'); ok(hp(4, 2, 6) > hp(1, 2, 6) && quanDich(5, 4, 1, 10)[0].hpMax > quanDich(5, 1, 1, 4)[0].hpMax * 8, 'vòng sau quái mạnh hơn, Trùm thế kỷ IV mạnh hơn Trùm thế kỷ I nhiều lần');
  ok(hp(3, 2, 7) > hp(3, 2, 4) && quanDich(3, 2, 1, 9).length >= quanDich(3, 2, 1, 4).length, 'người chơi lên cấp cao thì quái cùng vòng trâu hơn (nhưng bị giới hạn quanh cấp chuẩn của vòng)');
  // các bước mạnh lên phải hài hòa: không bước nào bị phạt hay mất trắng
  const { CO_BAN, capVong, HOI, hoiBac, PHAN_MAU, knId } = await import('./src/luat.js'), { doTuong } = await import('./src/suc-manh.js');
  let phat = 0; for (let ky = 1; ky <= 4; ky++) for (let v = 1; v <= 5; v++) { const c = capVong(ky, v); if (c < 10 && hp(v, ky, c + 1) / hp(v, ky, c) > 1.06) phat++; } ok(phat === 0, 'lên 1 cấp thì quái chỉ trâu thêm dưới 6%, ít hơn phần bạn được thêm (không bị phạt vì lên cấp)');
  ok(CO_BAN.binh.v <= CO_BAN.do.v, 'Lính không chạy lên trước Đỡ đòn (nếu không sẽ chết trước khi kịp tung kỹ năng)');
  ok(doTuong({ toc: 'noinang', loai: 'ho' }).hoi > doTuong({ toc: 'mol', loai: 'ho' }).hoi * 1.2 && doTuong({ toc: 'nen', loai: 'tan' }).dps > doTuong({ toc: 'nhiet', loai: 'tan' }).dps * 2, 'Hỗ trợ và Tấn công bậc 5 hơn hẳn quân cùng vai bậc thấp');
  { const st = sao => { const u = dungDoi([{ id: 'a', toc: 'nhiet', loai: 'tan', sao }], 1, {})[0]; return u.atk; }, mau = sao => dungDoi([{ id: 'a', toc: 'nhiet', loai: 'tan', sao }], 1, {})[0].hp; ok(st(2) / st(1) > 1.4 * mau(2) / mau(1) && hoiBac(5) > 2 * hoiBac(1), 'lên sao cho Tấn công tăng sát thương nhiều hơn máu, Hỗ trợ bậc cao hồi gấp hơn hai lần (nếu không thì chỉ Đỡ đòn đáng lên sao)'); }
  { let qua = 0; for (const t of L.TOC) for (let lv = 1; lv <= 4; lv++) for (let s = 1; s <= 3; s++) for (const m of L.kyNang(t.id, 'ho', lv, s).mo.matchAll(/Hồi[^%]*?(\d+)%/g)) if (+m[1] > 100) qua++; ok(qua === 0, 'không kỹ năng Hỗ trợ nào ghi hồi hơn 100% máu'); }
  const thu = (nhanA, nhanH) => { let mau = 0, gio = 0, thang = 0; for (let i = 0; i < 150; i++) { const d = doiMau(6, 4), ta = dungDoi(d, 2, {}, d.kn); for (const u of ta) { u.atk *= nhanA; u.hp *= nhanH; u.hpMax *= nhanH; } const T = new Tran({ ta, dich: quanDich(5, 2, 1, 6), phep: [], theKy: 2, vong: 5, no: 0, nang: 0 }); while (!T.xong) { T.buoc(); T.sk.length = 0; } mau += T.ketQua().mauTrum; if (T.thang) { thang++; if (T.hetGio) gio++; } } return { mau: mau / 150, gio: gio / 150, thang: thang / 150 }; };
  const goc = thu(1, 1), manhA = thu(1.6, 1), manhH = thu(1, 1.6); ok(manhA.thang > goc.thang + .1 && manhH.thang > goc.thang + .1, `đánh Trùm: thêm sát thương hay thêm máu đều đáng (thắng ${Math.round(goc.thang * 100)}%, thêm sát thương ${Math.round(manhA.thang * 100)}%, thêm máu ${Math.round(manhH.thang * 100)}%)`);
  ok(goc.gio <= .1, 'thắng Trùm bằng cách hạ gục, không phải nhờ hết giờ');
  { const T = new Tran({ ta: dungDoi(doiMau(9, 10), 4, {}), dich: quanDich(5, 4, 1, 10), phep: [], theKy: 4, vong: 5, no: 100, nang: 0 }), b = T.dich[0]; b.x = 0; T.ta[0].x = -2; const h0 = b.hp; T.tatSatVua(); ok((h0 - b.hp) / b.hpMax >= PHAN_MAU.vua[1] * .99, 'Tất sát vẫn đáng dùng với Trùm thế kỷ IV'); }
}
// ================= mana, kỹ năng theo vai x Tộc, cộng hưởng Tộc hệ =================
{
  const L = await import('./src/luat.js'), tocId = L.TOC.map(t => t.id), vai = ['binh', 'do', 'tan', 'ho'];
  ok(tocId.length * vai.length === 32 && tocId.every(t => vai.every(v => L.TEN_KN[t]?.[v] && L.kyNang(t, v).mo.length > 20)), '32 kỹ năng (8 Tộc x 4 vai) đều có tên và mô tả');
  ok(new Set(tocId.flatMap(t => vai.map(v => L.TEN_KN[t][v]))).size === 32, 'tên 32 kỹ năng không trùng nhau');
  ok(tocId.every(t => L.CONG_HUONG[t]?.bac.length === 2 && L.CONG_HUONG[t].bac[1][0] === 4 && L.moSt(L.CONG_HUONG[t].bac[0][1]).length > 5 && L.moSt(L.CONG_HUONG[t].bac[1][1]).length > 5 && !L.moSt(L.CONG_HUONG[t].bac[1][1]).includes("undefined")), 'mỗi Tộc có cộng hưởng 2 mốc, mô tả được từng chỉ số');
  const ch = L.tinhCongHuong([{ toc: 'nhiet', loai: 'tan' }, { toc: 'nhiet', loai: 'tan' }, { toc: 'nhiet', loai: 'do' }, { toc: 'hat', loai: 'ho' }, { toc: 'mol', loai: 'binh', nho: true }, { toc: 'rong', loai: 'ky' }]);
  ok(ch.nhiet.n === 2 && ch.nhiet.cap === 1 && ch.nhiet.tiep === 4 && ch.hat.cap === 0 && !ch.mol && !ch.rong, 'cộng hưởng đếm số LOẠI quân khác nhau, bỏ quân gọi ra và Kỵ Sĩ');
  ok(L.tinhCongHuong(vai.map(v => ({ toc: 'nen', loai: v }))).nen.cap === 2, 'đủ 4 loại thì cộng hưởng cấp II');
  const doi = (...ds) => ds.map((d, i) => ({ id: 'u' + i, sao: 1, ct: 0, tb: [], ...d }));
  const A = dungDoi(doi({ toc: 'nhiet', loai: 'tan' }, { toc: 'nhiet', loai: 'do' }), 1, {}), B = dungDoi(doi({ toc: 'nhiet', loai: 'tan' }, { toc: 'hat', loai: 'do' }), 1, {});
  ok(A[0].atk > B[0].atk * 1.15 && A[0].atk < B[0].atk * 1.25, 'cộng hưởng Nhiệt cấp I tăng 20% sát thương cho cả Tộc');
  ok(A[0].manaMax === 70 && Math.abs(A[0].mana - 21) < 1e-6 && A[0].manaTang === 1, 'quân vào trận có thanh mana đúng cỡ và sẵn 30%');
  const Tc = dungDoi(doi({ toc: 'tocdo', loai: 'tan' }, { toc: 'tocdo', loai: 'ho' }), 1, {}); ok(Math.abs(Tc[0].manaTang - 1.25) < 1e-9, 'cộng hưởng Vận Tốc làm mana nhận vào nhiều hơn 25%');
  const Tr = new Tran({ ta: A, dich: quanDich(1, 1, 1, 3), phep: [], theKy: 1, vong: 1, no: 0, nang: 0 }); ok(Tr.sk.some(s => s.k === 'ch' && s.ch.nhiet.cap === 1), 'đầu trận phát sự kiện cộng hưởng');
  // mana đầy thì tung kỹ năng, mana về 0; có đúng sự kiện tên kỹ năng
  const ds = dungDoi(doi({ toc: 'nhiet', loai: 'tan' }), 1, {}), quai = quanDich(1, 1, 1, 3), T = new Tran({ ta: ds, dich: quai, phep: [], theKy: 1, vong: 1, no: 0, nang: 0 }), u = T.ta[0]; let tung = null, maxMana = 0;
  for (let i = 0; i < 900 && !T.xong; i++) { T.buoc(); maxMana = Math.max(maxMana, u.mana); const c = T.sk.find(s => s.k === 'chieu' && s.u === u); if (c) { tung = c; break; } T.sk.length = 0; }
  ok(tung && tung.ten === L.TEN_KN.nhiet.tan && u.mana < 5 && maxMana > 30, 'mana đầy thì quân tung kỹ năng đúng tên, mana về 0');
  // quân bị đánh nhận mana, đòn đánh cho mana
  const T2 = new Tran({ ta: dungDoi(doi({ toc: 'cotap', loai: 'do' }), 1, {}), dich: quanDich(1, 1, 1, 3), phep: [], theKy: 1, vong: 1, no: 0, nang: 0 }), d0 = T2.ta[0].mana; for (let i = 0; i < 150; i++) T2.buoc(); ok(T2.ta[0].mana > d0 || T2.sk.some(s => s.k === 'chieu'), 'quân Đỡ đòn bị đánh thì nhận mana');
  ok(!T2.dich.some(q => 'mana' in q), 'quái và Trùm không có thanh mana');
  // mỗi vai tung được kỹ năng không lỗi (mọi Tộc x vai) trong một trận mô phỏng
  let loi = 0; for (const t of tocId) for (const v of vai) { try { const d = dungDoi(doi({ toc: t, loai: v }, { toc: t, loai: 'do' }), 2, {}); d.forEach(x => x.mana = x.manaMax); const X = new Tran({ ta: d, dich: quanDich(2, 2, 1, 4), phep: [], theKy: 2, vong: 2, no: 0, nang: 0 }); for (let i = 0; i < 300 && !X.xong; i++) X.buoc(); if (!isFinite(X.ta[0].hp)) loi++; } catch (er) { loi++; console.error(t, v, er.message); } }
  ok(loi === 0, 'cả 32 kỹ năng chạy được trong trận, không lỗi');
}
// ================= cày đề: gói theo độ khó, chặng, dừng giữa chừng =================
{
  const L = await import('./src/luat.js'), B = JSON.parse(readFileSync('public/cau-hoi.json', 'utf8')).cauHoi, k = (bac, d = 1) => ({ q: { bac }, d, th: { vang: d * L.DIEM_BAC[bac - 1] } });
  const kho = g => { const n = g.chang.reduce((a, c) => a + c[1], 0); return g.chang.reduce((a, [b, m]) => a + L.DIEM_BAC[b - 1] * m, 0) / n; }, thang = L.GOI_DE.filter(g => g.kho);
  ok(thang.length === 4 && thang.every((g, i) => !i || (g.kho > thang[i - 1].kho && kho(g) > kho(thang[i - 1]) * 1.3)), 'bốn gói theo thang độ khó, gói sau khó hơn gói trước rõ rệt');
  ok(L.GOI_DE.every(g => g.chang.every((c, i) => !i || c[0] > g.chang[i - 1][0])), 'trong mỗi gói các chặng đi từ dễ đến khó, mỗi chặng một mức');
  ok(L.TOC.every(t => L.GOI_DE.every(g => g.chang.every(([b]) => B.filter(q => q.chuDe === t.cd && q.bac === b).length >= 5))), 'chủ đề nào cũng có từ 5 câu ở mọi mức nên gói nào cũng đủ chặng');
  const ch = L.chiaChang([1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3].map(bac => ({ bac }))); ok(ch.length === 3 && ch[1].tu === 4 && ch[1].den === 10 && ch[2].den === 14, 'chia chặng đúng ranh giới mức khó');
  const a = [1, 1, 1, 1, 2, 2, 2].map(b => k(b)), t1 = L.tinhTui(a, ch), t2 = L.tinhTui([...a, k(2), k(2), k(2)], ch); ok(t1.nen === 10 && t1.xong === 1 && t1.tong === 10.5 && t2.xong === 2 && t2.tong === 17.6, 'dừng giữa chặng: vàng mọi câu đã làm + thưởng chặng đã xong (đúng ví dụ trong Thể lệ)');
  ok(L.tinhTui([], ch).tong === 0 && L.tinhTui(a.slice(0, 2), ch).thuong === 0, 'chưa làm câu nào thì 0 vàng, chưa xong chặng thì chưa có thưởng');
  ok(L.tinhTui([...a, k(2, 0), k(2, 0), k(2, 0)], ch).tong >= t1.tong, 'đi tiếp mà sai không bao giờ làm mất vàng đã có'); ok(L.tinhTui(a).tong === 10, 'lượt không chia chặng (Mục lục) chỉ tính vàng từng câu');
  ok(L.goiHop({}) === 'de' && L.goiHop({ 1: { n: 10, dung: 8 } }) === 'vua' && L.goiHop({ 1: { n: 10, dung: 8 }, 2: { n: 10, dung: 7 } }) === 'kho' && L.goiHop({ 1: { n: 10, dung: 3 }, 2: { n: 10, dung: 9 } }) === 'de', 'gợi ý gói theo mức đã vững, phải vững từ dễ lên');
}
// ================= Thể lệ, mục Tướng: số hiện ra phải đúng với trận thật =================
{
  const L = await import('./src/luat.js'), M = await import('./src/suc-manh.js'), { quanTa } = await import('./src/tran.js'), gan = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), g = M.bangGoc();
  ok(g.length === 33 && new Set(g.map(t => t.toc + t.loai)).size === 33, 'mục Tướng có đủ 33 tướng, không trùng');
  ok(g.every(t => { const u = quanTa({ toc: t.toc, loai: t.loai, sao: 1, ct: 0 }, 1, {}, {}); return gan(t.hp, u.hpMax) && gan(t.dps, u.atk / u.cdMax) && t.mana === u.manaMax; }), 'máu, sát thương, mana trong mục Tướng khớp quân ra trận');
  const n = [1, 2, 3].every(sao => [1, 2, 3, 4].every(lv => { const d = M.doTuong({ toc: 'nen', loai: 'tan', sao, lv }), k = L.KHUON.tan; return gan(d.don, d.atk * L.KN_HS[lv] * k.he * (lv === 4 ? 1 + k.dut : 1)); })); ok(n, 'sát thương mỗi lần tung khớp phần trăm ghi trong mô tả kỹ năng, mọi sao và mọi cấp');
  ok(g.every(t => t.loai === 'ho' ? t.hoi > 0 && !t.don : t.don > 0 && !t.hoi), 'Hỗ trợ đo bằng máu hồi, các vai khác đo bằng sát thương');
  ok(M.TUONG.every(t => { const d = M.duongTien(t.toc, t.loai); return d.every((b, i) => !i || (b.hp >= d[i - 1].hp - 1e-6 && b.kn >= d[i - 1].kn - 1e-6 && b.vang >= d[i - 1].vang)); }), 'đường thăng tiến của mọi tướng chỉ có tăng, không bước nào làm yếu đi');
  const d = M.duongTien('nhiet', 'tan'), b = L.bacQuan('nhiet', 'tan'); ok(d.at(-1).vang === 9 * b + [2, 3, 4].reduce((a, lv) => a + L.giaKn('nhiet', 'tan', lv), 0), 'tổng vàng bằng 9 quân cộng ba lần nâng kỹ năng');
}
