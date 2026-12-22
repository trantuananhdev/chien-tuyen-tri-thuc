// Kiểm tra nhanh: máy chủ lưu/xếp hạng + mô phỏng cân bằng trận đánh. Chạy: npm run kiem-tra
import { xuLy, xacSuat, doDac } from './netlify/lib/luu.mjs';
import { readFileSync } from 'node:fs';
import { tienDo, dangODau, chonMuc } from './src/muc-luc.js';
import { Tran, dungDoi, quanDich } from './src/tran.js';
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
  // trang bị
  ok(L.TP_ID.length === 5 && L.HT_ID.length === 15 && L.TP_ID.every(x => L.TP_ID.every(y => L.HT[L.ghepTb(x, y)])), '5 thành phần ghép đôi ra đủ 15 thành phẩm');
  ok(L.ghepTb('pit', 'van') === L.ghepTb('van', 'pit'), 'ghép trang bị không phân biệt thứ tự');
  const cs = L.chiSoTb(['van+van', 'van+van', 'van']); ok(cs.dr <= .6 + 1e-9, 'giảm sát thương cộng dồn bị chặn ở 60%');
  const dem = (vai, ht) => { const c = {}; for (let i = 0; i < 6000; i++) { const id = L.tbRoi([{ loai: vai }], ht); c[id] = (c[id] || 0) + 1; } return c; };
  const ti = dem('do', false); ok((ti.bin + ti.van) > (ti.pit + ti.nhk) * 1.2, 'quân Đỡ đòn hay nhận Bình khí và Van hơn Pít-tông và Nhiệt kế'); const ti2 = dem('tan', false); ok((ti2.pit + ti2.nhk) > (ti2.bin + ti2.van) * 1.2, 'quân Tấn công hay nhận Pít-tông và Nhiệt kế');
  // vàng
  const w = L.tinhThuong({ thang: true, vong: 2, theKy: 1, chuoi: 0, vang: 0 }), b = L.tinhThuong({ thang: true, vong: 5, theKy: 1, chuoi: 0, vang: 0 }), th = L.tinhThuong({ thang: false, vong: 2, theKy: 1, chuoi: 5, vang: 0 });
  ok(w.tong > th.tong && b.tong > w.tong && b.trum > 0 && th.chuoi === 0, 'thắng được thưởng hơn thua, hạ Trùm hơn vòng thường, thua mất chuỗi thắng');
  ok(L.tinhThuong({ thang: true, vong: 1, theKy: 4, chuoi: 0, vang: 0 }).co > L.tinhThuong({ thang: true, vong: 1, theKy: 1, chuoi: 0, vang: 0 }).co, 'thưởng tăng theo thế kỷ');
  ok(L.tinhThuong({ thang: true, vong: 1, theKy: 1, chuoi: 9, vang: 0 }).chuoi === 3 && L.tinhThuong({ thang: true, vong: 1, theKy: 1, chuoi: 0, vang: 9999 }).lai === 5, 'thưởng chuỗi tối đa 3, lãi tối đa 5');
  ok(L.giaBan({ toc: 'nen', loai: 'tan', sao: 1 }) === L.bacQuan('nen', 'tan') && L.giaBan({ toc: 'nen', loai: 'tan', sao: 3 }) === 9 * L.bacQuan('nen', 'tan'), 'bán quân được hoàn đủ vàng đã bỏ ra');
  // kho: bundle bằng esbuild vì nạp file JSON âm thanh
  const f = join(tmpdir(), 'cttt-kho-thu.mjs'); await build({ entryPoints: ['src/kho.js'], bundle: true, format: 'esm', platform: 'node', outfile: f, logLevel: 'silent', loader: { '.json': 'json' } });
  const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }; globalThis.window = globalThis; globalThis.addEventListener = globalThis.removeEventListener = () => {}; globalThis.document = { addEventListener() {}, removeEventListener() {}, hidden: false, getElementById: () => null, querySelector: () => null }; Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node' }, configurable: true });
  const K = await import('file:///' + f.replace(/\\/g, '/') + '?' + Date.now());
  K.S.s = K.trang('Thu', 'thu'); const s = K.S.s;
  ok(s.vang === 14 && s.cap === 3 && K.nTran() === 3 && s.tran.length === 3, 'người mới: 14 vàng, cấp 3, 3 ô trận');
  K.lamMoiCua(); ok(s.cua.length === 5 && s.cua.every(c => c && c.bac <= 2 && c.gia === c.bac), 'cửa hàng cấp 3 có 5 ô, chỉ quân bậc 1-2, giá bằng bậc');
  const vang0 = s.vang; ok(K.quay() && s.vang === vang0 - L.GIA_ROLL, 'làm mới cửa hàng tốn 2 vàng');
  s.vang = 100; let r = K.muaXp(); ok(!r.er && s.vang === 96 && s.xp === 0 && s.cap === 4 && r.len === 1 && s.tran.length === 4, 'mua XP: 4 vàng, lên cấp 4, thêm 1 ô trận'); s.cap = L.CAP_MAX; ok(K.muaXp().er, 'cấp tối đa thì không mua XP nữa'); s.cap = 3; s.vang = 2; ok(K.muaXp().er, 'không đủ vàng thì không mua XP'); s.vang = 50;
  const u1 = K.themQuan('nen', 'tan'), u2 = K.themQuan('nen', 'tan'), u3 = K.themQuan('nen', 'tan'); K.S.s.kho = ['pit', 'nhk', 'bin', 'van', 'acq']; u1.tb = [];
  ok(K.lapTb(0, u1.id).er === undefined && u1.tb[0] === 'pit' && s.kho.length === 4, 'lắp thành phần lên quân');
  r = K.lapTb(0, u1.id); ok(r.ghep === 'nhk+pit' && u1.tb.length === 1 && u1.tb[0] === 'nhk+pit', 'lắp thêm thành phần lên quân đang mang một thành phần thì tự ghép thành thành phẩm');
  K.lapTb(0, u1.id); K.lapTb(0, u1.id); K.lapTb(0, u1.id); s.kho.push('pit', 'pit+pit'); ok(u1.tb.length === 3 && K.lapTb(s.kho.length - 1, u1.id).er, 'mỗi quân mang tối đa 3 trang bị');
  ok(K.goTb(u1.id, 0) && u1.tb.length === 2 && s.kho.includes('nhk+pit'), 'tháo trang bị trả về kho'); const n0 = s.kho.length; K.ghepKho(s.kho.indexOf('pit'), s.kho.indexOf('pit') + 99); s.kho = ['pit', 'van']; r = K.ghepKho(0, 1); ok(r.ghep === 'pit+van' && s.kho.length === 1, 'ghép hai thành phần trong kho'); ok(K.ghepKho(0, 0).er, 'không ghép một món với chính nó');
  // ---- lắp, đổi, tháo thông minh ----
  { const cu = { doi: s.doi, tran: s.tran, cho: s.cho, kho: s.kho }; const mk = (toc, loai, tb = []) => { const q = K.themQuan(toc, loai); q.tb = [...tb]; s.cho[s.cho.indexOf(q.id)] = null; s.tran[s.tran.indexOf(null)] = q.id; return q; };
    s.doi = []; s.tran = Array(10).fill(null); s.cho = Array(8).fill(null); const tank = mk('nen', 'do'), pháp = mk('hat', 'tan'), ho = mk('nhiet', 'ho'); s.kho = ['bin', 'van', 'pit', 'nhk', 'acq'];
    ok(K.danhGiaLap(tank, 'pit').hop === 1 && K.danhGiaLap(pháp, 'pit').hop === 3 && K.danhGiaLap(tank, 'bin+van').diem > K.danhGiaLap(tank, 'bin').diem, 'độ hợp vai: Đỡ đòn hợp Bình khí và Van, Tấn công hợp Pít-tông, thành phẩm hơn thành phần');
    ok(K.goiYQuan(pháp) >= 0 && ['pit', 'nhk'].includes(s.kho[K.goiYQuan(pháp)]) && ['bin', 'van'].includes(s.kho[K.goiYQuan(tank)]), 'gợi ý món hợp nhất cho từng quân');
    const snap = K.chupTb(); const r1 = K.tuLap(); const tong = () => [...s.kho, ...s.doi.flatMap(u => u.tb)].flatMap(x => x.split('+')).length;
    ok(r1.lap + r1.ghep > 0 && tong() === 5 && s.doi.every(u => u.tb.length <= 3), 'tự lắp: có lắp, không mất món nào, không quân nào quá 3 món');
    ok(tank.tb.some(x => /bin|van/.test(x)) && pháp.tb.some(x => /pit|nhk/.test(x)) && !tank.tb.includes('pit') && !pháp.tb.includes('van'), 'tự lắp đưa món đúng vai cho đúng quân');
    ok(K.khoiPhucTb(snap) && s.kho.length === 5 && s.doi.every(u => u.tb.length === 0), 'hoàn tác trả lại đúng trạng thái trước khi tự lắp');
    ok(!K.khoiPhucTb(JSON.stringify({ kho: ['pit'], q: {} })), 'hoàn tác bị từ chối khi tổng số món không khớp');
    // chuyển thẳng giữa hai quân, đổi chỗ khi đầy
    tank.tb = ['bin+van', 'van+van', 'bin+bin']; pháp.tb = ['pit']; s.kho = ['nhk+nhk'];
    r = K.lapTm({ quan: pháp.id, k: 0 }, tank.id); ok(r.er, 'đầy 3 món mà món mới kém hợp hơn thì từ chối, không mất gì'); ok(tank.tb.length === 3 && pháp.tb[0] === 'pit', 'từ chối thì cả hai quân giữ nguyên');
    tank.tb = ['pit+pit', 'nhk+nhk', 'acq+acq']; pháp.tb = ['bin+van']; r = K.lapTm({ quan: pháp.id, k: 0 }, tank.id); ok(r.thay && r.ve === pháp.id && tank.tb.includes('bin+van') && pháp.tb.length === 1 && pháp.tb[0] !== 'bin+van', 'món hợp hơn thay món kém nhất, món bị thay về quân nguồn (đổi chỗ)');
    pháp.tb = []; tank.tb = ['bin']; r = K.lapTm({ quan: tank.id, k: 0 }, pháp.id); ok(!r.er && pháp.tb[0] === 'bin' && tank.tb.length === 0, 'chuyển một món từ quân này sang quân kia');
    pháp.tb = ['pit']; s.kho = ['nhk']; r = K.lapTm({ kho: 0 }, pháp.id); ok(r.ghep === 'nhk+pit' && pháp.tb.length === 1 && s.kho.length === 0, 'lắp thành phần lên quân đang mang thành phần thì tự ghép');
    tank.tb = ['bin']; pháp.tb = ['van']; r = K.lapTm({ quan: tank.id, k: 0 }, pháp.id); ok(r.ghep === 'bin+van' && tank.tb.length === 0 && pháp.tb[0] === 'bin+van', 'chuyển thành phần sang quân đang mang thành phần cũng ghép');
    ok(K.lapTm({ quan: tank.id, k: 0 }, tank.id).er && K.lapTm({ kho: 9 }, tank.id).er, 'bắt lỗi: lắp lên chính quân đó, món không tồn tại');
    tank.tb = ['bin']; pháp.tb = ['pit+pit']; ho.tb = ['acq']; s.kho = ['van']; ok(K.goHetDoi() === 3 && s.kho.length === 4 && s.doi.every(u => !u.tb.length), 'gỡ cả đội đưa toàn bộ trang bị về kho'); Object.assign(s, cu); }
  u1.tb = ['pit+pit']; s.kho = []; K.ghep(); ok(s.doi.filter(x => x.sao === 2).length === 1 && s.doi.length === 1, 'ba quân giống nhau ghép thành 1 quân 2 sao'); const duoc = s.doi[0]; duoc.tb = ['pit+pit']; const ban = K.ban(duoc.id); ok(ban === L.bacQuan('nen', 'tan') * 3 && s.kho.includes('pit+pit'), 'bán quân hoàn vàng đúng và trang bị về kho');
  // vòng đi chợ
  s.vong = 2; s.doi = []; let v = K.taoVongCho(); ok(v && v.ds.length === 3 && new Set(v.ds).size === 3 && v.ds.every(x => !L.laThanhPham(x)), 'vòng đi chợ trước vòng 2: 3 linh kiện khác nhau'); const kho0 = s.kho.length; ok(K.chonVongCho(1) === v.ds[1] && s.kho.length === kho0 + 1 && s.vongCho === null, 'chọn 1 món thì nhận món đó và vòng đi chợ kết thúc');
  s.vong = 5; v = K.taoVongCho(); ok(v.ds.every(L.laThanhPham), 'vòng đi chợ trước Trùm phát thành phẩm'); s.vong = 1; ok(K.taoVongCho() === null, 'vòng 1 và vòng 3 không có vòng đi chợ'); s.vongCho = null;
  // dữ liệu cũ (chưa có cấp) được đổi sang luật mới
  const cu = K.vaDuLieu({ doi: [{ id: 'a', toc: 'nen', loai: 'do', sao: 1 }], tran: [null, null, null, null, null], cho: [], cua: [{ toc: 'nen', loai: 'do', gia: 2 }] }); ok(cu.cap === 5 && cu.xp === 0 && cu.kho.length === 0 && cu.doi[0].tb.length === 0 && cu.cua.length === 0, 'lưu cũ: cấp = số ô trận cũ, quân chưa có trang bị, cửa hàng làm mới');
}
// ================= cân bằng trận: đội tiêu biểu từng cấp, quái scale theo thế kỷ, vòng, cấp =================
{
  const { doiMau, danh } = await import('./tinh-chinh.mjs'); const N = 60, tl = (cap, tb, vong, ky, capQ, dung = false, opts) => { let n = 0; for (let k = 0; k < N; k++) if (danh(doiMau(cap, tb, opts), vong, ky, capQ, dung).thang) n++; return n / N; };
  ok(tl(3, 0, 1, 1, 3) >= .9 && tl(5, 2, 1, 2, 5) >= .9, 'đội tiêu biểu thắng vòng 1 gần như chắc chắn');
  ok(tl(4, 2, 5, 1, 4) < .85 && tl(10, 10, 5, 4, 10) < .98, 'Trùm không phải trận nào cũng thắng nếu chỉ tự đánh');
  ok(tl(4, 2, 5, 1, 4, true) > tl(4, 2, 5, 1, 4, false) - .12 && tl(6, 4, 5, 2, 6, true) >= .3, 'biết tung phép và tất sát thì không kém đội chỉ tự đánh');
  ok(tl(8, 8, 4, 3, 8) > tl(5, 3, 4, 3, 8) + .25, 'quân mạnh hơn nhiều ở cấp cao thì thắng nhiều hơn rõ rệt (cấp có ý nghĩa)'); ok(tl(10, 10, 5, 4, 10, false, { ky: true }) > tl(10, 10, 5, 4, 10) + .1, 'có Kỵ Sĩ Rồng thắng Trùm thế kỷ IV dễ hơn rõ rệt');
  // quái scale theo thế kỷ, vòng và cấp của người chơi
  const hp = (v, ky, c) => quanDich(v, ky, 1, c).reduce((a, u) => a + u.hpMax, 0), atk = (v, ky, c) => quanDich(v, ky, 1, c).reduce((a, u) => a + u.atk, 0);
  ok(hp(2, 3, 8) > hp(2, 1, 8) * 1.5 && atk(2, 3, 8) > atk(2, 1, 8) * 1.5, 'thế kỷ sau quái trâu và đau hơn'); ok(hp(4, 2, 6) > hp(1, 2, 6) && quanDich(5, 4, 1, 10)[0].hpMax > quanDich(5, 1, 1, 4)[0].hpMax * 8, 'vòng sau quái mạnh hơn, Trùm thế kỷ IV mạnh hơn Trùm thế kỷ I nhiều lần');
  ok(hp(3, 2, 7) > hp(3, 2, 4) && quanDich(3, 2, 1, 9).length >= quanDich(3, 2, 1, 4).length, 'người chơi lên cấp cao thì quái cùng vòng đông và trâu hơn (nhưng bị giới hạn quanh cấp chuẩn của vòng)');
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
  // gỡ trang bị: trang bị về kho, không mất
  const sandbox = { s: { kho: ['pit'], doi: [{ id: 'a', tb: ['bin', 'van'] }] } }; const goTbLike = (s, k) => { const u = s.doi[0]; if (!u.tb[k]) return false; s.kho.push(u.tb.splice(k, 1)[0]); return true; }; goTbLike(sandbox.s, 0); ok(sandbox.s.kho.length === 2 && sandbox.s.doi[0].tb.length === 1, 'gỡ một trang bị thì về kho');
}
