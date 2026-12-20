// Lõi máy chủ: đăng ký tên, nhận kết quả giải đề, tính thống kê, bảng xếp hạng. Không phụ thuộc Netlify:
// nhận một "kho" có get(khoa), set(khoa, giaTri), list(tienTo) nên chạy được cả trên Netlify Blobs lẫn máy thử.
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { GIAY_BAC } from '../../src/luat.js';

export const DO_KHO = { 1: 900, 2: 1100, 3: 1300, 4: 1500 };          // độ khó theo bậc, cùng thang với nhân lực
const DOAN = { mcq: .25, tf: .31, short: 0 };                          // xác suất đoán mò theo dạng câu
const CHU_DE = ['hat', 'boyle', 'nhiet', 'trangthai', 'mol', 'tocdo', 'noinang', 'pittong'];
const BAT_DAU = 1000, K = 24, TOI_DA_CAU = 60, TOI_DA_GIAY = 600;

export const bam = s => createHash('sha256').update(String(s)).digest('hex');
export const chuanTen = t => String(t ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 20);
const TEN_DN = /^[a-z0-9_.]{3,20}$/;                                      // tên đăng nhập: không dấu, không khoảng trắng, không đổi được
export const khoaNguoi = tdn => 'nguoi/' + bam('dn:' + tdn).slice(0, 24);   // hồ sơ nằm theo tên đăng nhập
const khoaTen = ten => 'ten/' + bam(chuanTen(ten).toLocaleLowerCase('vi')).slice(0, 24);   // chỉ mục giữ cho tên hiển thị không trùng
const xanh = s => String(s).replace(/[<>&"'`]/g, '');
const kep = (x, a, b) => Math.max(a, Math.min(b, x));
const so = (x, d = 0) => Number.isFinite(+x) ? +x : d;

export const xacSuat = (nl, bac, dang) => { const c = DOAN[dang] ?? 0; return c + (1 - c) / (1 + 10 ** ((DO_KHO[bac] - nl) / 400)); };
export const hang = nl => nl < 900 ? 'Đồng' : nl < 1100 ? 'Bạc' : nl < 1300 ? 'Vàng' : nl < 1500 ? 'Bạch Kim' : 'Kim Cương';

const moi = (ten, tenDn, mk) => { const muoi = randomBytes(16).toString('hex'); return { ten, tenDn, mk: { muoi, bam: bamMk(mk, muoi) }, phien: [], khoa: false, thatBai: 0, khoaDen: 0, taoLuc: Date.now(), capNhat: Date.now(), nangLuc: BAT_DAU, nlCd: {}, cay: { phien: 0, cau: 0, dung: 0, giay: 0 }, thi: { phien: 0, cau: 0, dung: 0, giay: 0, tot: 0 },
  cd: {}, bac: {}, dang: {}, tro: 0, tran: { thang: 0, thua: 0, trum: 0, theKy: 1 }, lichSu: [] }; };
const bamMk = (mk, muoi) => scryptSync(String(mk), muoi, 32).toString('hex');
const dungMk = (mk, tk) => timingSafeEqual(Buffer.from(bamMk(mk, tk.muoi), 'hex'), Buffer.from(tk.bam, 'hex'));
const tron = n => Math.round(n * 100) / 100;

// Công khai: bỏ mã bí mật
export const congKhai = p => ({ ten: p.ten, taoLuc: p.taoLuc, capNhat: p.capNhat, nangLuc: Math.round(p.nangLuc), hang: hang(p.nangLuc), nlCd: p.nlCd, cay: p.cay, thi: p.thi, cd: p.cd, bac: p.bac, dang: p.dang || {}, tro: p.tro || 0, tran: p.tran, lichSu: p.lichSu, do: doDac(p) });

// Thước đo hiệu quả giải đề, gộp mọi câu đã làm (cày + thi).
//   nhip    = thời gian chuẩn của đúng những câu đó / thời gian thật (1 = đúng nhịp, 2 = nhanh gấp đôi)
//   hieuQua = tỉ lệ đúng (câu khó nặng hơn) x nhip x 100; nhip tính tối đa 1,5 để đoán bừa thật nhanh không được lợi. 100 = đúng hết với nhịp chuẩn.
const NHIP_TOI_DA = 1.5, DU_CAU = 10, DU_CAU_CD = 5;      // dưới DU_CAU câu thì chưa đủ để so độ chính xác, tốc độ, hiệu quả
export function doDac(p) {
  let cau = 0, dung = 0, giay = 0, chuan = 0, duoc = 0;
  for (const b in p.bac) { const a = p.bac[b], g = GIAY_BAC[b - 1]; cau += a.cau; dung += a.dung; giay += a.giay; chuan += a.cau * g; duoc += a.dung * g; }
  if (!cau) return { cau: 0, du: false, dung: null, giayCau: null, nhip: null, hieuQua: null, manh: null, yeu: null };
  const nhip = chuan / giay, cds = Object.entries(p.cd).filter(([, a]) => a.cau >= DU_CAU_CD).map(([cd, a]) => ({ cd, dung: Math.round(a.dung / a.cau * 100) })).sort((a, b) => b.dung - a.dung);
  return { cau, du: cau >= DU_CAU, dung: Math.round(dung / cau * 100), giayCau: Math.round(giay / cau * 10) / 10, nhip: tron(nhip), hieuQua: Math.round(100 * duoc / chuan * Math.min(NHIP_TOI_DA, nhip)), manh: cds[0] || null, yeu: cds.length > 1 ? cds.at(-1) : null };
}

export function chuanCau(c) {
  if (!c || typeof c !== 'object') return null; const bac = kep(Math.round(so(c.bac, 1)), 1, 4), dang = ['mcq', 'tf', 'short'].includes(c.dang) ? c.dang : 'mcq', cd = CHU_DE.includes(c.cd) ? c.cd : null;
  if (!cd) return null; return { cd, bac, dang, d: kep(so(c.d), 0, 1), s: kep(so(c.s), 1, TOI_DA_GIAY), tg: c.tg ? 1 : 0 };
}

// Ghi một phiên giải đề. Chỉ phiên "thi" mới đổi nhân lực (nangLuc), phiên "cay" chỉ ghi thống kê.
export function ghiPhien(p, phien) {
  const loai = phien.loai === 'thi' ? 'thi' : 'cay', ds = (Array.isArray(phien.cau) ? phien.cau : []).slice(0, TOI_DA_CAU).map(chuanCau).filter(Boolean);
  if (!ds.length) return null; let dung = 0, giay = 0; const cds = {};
  for (const c of ds) {
    const d = c.tg ? c.d * .5 : c.d; dung += c.d; giay += c.s;
    const a = p.cd[c.cd] ||= { cau: 0, dung: 0, giay: 0 }; a.cau++; a.dung = tron(a.dung + c.d); a.giay = tron(a.giay + c.s);
    const b = p.bac[c.bac] ||= { cau: 0, dung: 0, giay: 0 }; b.cau++; b.dung = tron(b.dung + c.d); b.giay = tron(b.giay + c.s); cds[c.cd] = 1;
    const g = (p.dang ||= {})[c.dang] ||= { cau: 0, dung: 0, giay: 0 }; g.cau++; g.dung = tron(g.dung + c.d); g.giay = tron(g.giay + c.s); if (c.tg) p.tro = (p.tro || 0) + 1;
    if (loai === 'thi') {
      p.nangLuc += K * (d - xacSuat(p.nangLuc, c.bac, c.dang)); const r = p.nlCd[c.cd] ?? BAT_DAU; p.nlCd[c.cd] = Math.round(r + K * (d - xacSuat(r, c.bac, c.dang)));
    }
  }
  const t = p[loai]; t.phien++; t.cau += ds.length; t.dung = tron(t.dung + dung); t.giay = tron(t.giay + giay); if (loai === 'thi') { t.tot = Math.max(t.tot, tron(dung / ds.length * 100)); p.nangLuc = kep(p.nangLuc, 100, 3000); }
  p.lichSu.unshift({ ngay: Date.now(), loai, cau: ds.length, dung: tron(dung), giay: Math.round(giay), nl: Math.round(p.nangLuc), cd: Object.keys(cds) }); p.lichSu.length = Math.min(p.lichSu.length, 30);
  return p;
}
export function ghiTran(p, tr) {
  if (!tr || typeof tr !== 'object') return; const t = p.tran; if (tr.thang) t.thang++; else t.thua++; if (tr.trum) t.trum = Math.max(t.trum, kep(Math.round(so(tr.trum)), 0, 4)); t.theKy = Math.max(t.theKy, kep(Math.round(so(tr.theKy, 1)), 1, 4));
}

// ---------------- tài khoản, phiên đăng nhập ----------------
const tra = (ma, d) => ({ ma, d });
const loi = (ma, loi, truong) => tra(ma, truong ? { loi, truong } : { loi });
const rieng = p => ({ ...congKhai(p), tenDn: p.tenDn });
const NGAY = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);      // theo giờ Việt Nam
const MK_TOI_THIEU = 6, MK_TOI_DA = 72, SO_PHIEN = 5, SAI_TOI_DA = 5, KHOA_GIAY = 60;

async function thongKe(kho, truong, n = 1, tdn = null) {      // bộ đếm theo ngày cho trang quản trị (đếm gần đúng, không cần chính xác tuyệt đối)
  const k = 'thongke/' + NGAY(), d = (await kho.get(k)) || { ngay: NGAY(), dangKy: 0, phien: 0, cau: 0, dung: 0, nguoi: [] };
  d[truong] = (d[truong] || 0) + n; if (tdn && !d.nguoi.includes(tdn) && d.nguoi.length < 1000) d.nguoi.push(tdn); await kho.set(k, d);
}
function capPhien(p) { const tk = p.tenDn + '.' + randomBytes(24).toString('hex'); p.phien.unshift({ h: bam(tk), luc: Date.now() }); p.phien.length = Math.min(p.phien.length, SO_PHIEN); return tk; }
async function xacThuc(kho, tieuDe) {    // trả về { p, khoa } hoặc null
  const tk = String(tieuDe?.authorization ?? '').replace(/^Bearer\s+/i, '').trim(), tdn = tk.slice(0, tk.lastIndexOf('.'));   // tên đăng nhập có thể chứa dấu chấm nên cắt ở dấu chấm cuối
  if (!TEN_DN.test(tdn) || tk.length < 20) return null; const p = await kho.get(khoaNguoi(tdn)); if (!p || p.khoa) return null;
  const h = bam(tk); return (p.phien || []).some(x => x.h === h) ? { p, khoa: khoaNguoi(tdn), h } : null;
}
const luuNguoi = (kho, k, p) => { p.capNhat = Date.now(); return kho.set(k, p); };

async function dangKy(kho, than) {
  const tdn = String(than?.tenDn ?? '').trim().toLowerCase(), ten = xanh(chuanTen(than?.ten || than?.tenDn)), mk = String(than?.matKhau ?? '');
  if (!TEN_DN.test(tdn)) return loi(400, 'Tên đăng nhập gồm 3 đến 20 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới', 'tenDn');
  if (ten.length < 2) return loi(400, 'Tên hiển thị cần ít nhất 2 ký tự', 'ten');
  if (mk.length < MK_TOI_THIEU || mk.length > MK_TOI_DA) return loi(400, `Mật khẩu cần từ ${MK_TOI_THIEU} đến ${MK_TOI_DA} ký tự`, 'matKhau');
  if (await kho.get(khoaNguoi(tdn))) return loi(409, 'Tên đăng nhập này đã có người dùng', 'tenDn');
  if (await kho.get(khoaTen(ten))) return loi(409, 'Tên hiển thị này đã có người dùng, hãy chọn tên khác', 'ten');
  const p = moi(ten, tdn, mk), token = capPhien(p); await kho.set(khoaNguoi(tdn), p); await kho.set(khoaTen(ten), { tenDn: tdn }); await thongKe(kho, 'dangKy', 1, tdn);
  return tra(200, { token, ...rieng(p) });
}
async function dangNhap(kho, than) {
  const tdn = String(than?.tenDn ?? '').trim().toLowerCase(), mk = String(than?.matKhau ?? ''), SAI = 'Sai tên đăng nhập hoặc mật khẩu';
  if (!TEN_DN.test(tdn) || !mk) return loi(401, SAI); const k = khoaNguoi(tdn), p = await kho.get(k); if (!p) return loi(401, SAI);
  if (p.khoa) return loi(403, 'Tài khoản này đang bị khóa. Hãy hỏi quản trị viên.');
  if (p.khoaDen > Date.now()) return loi(429, `Nhập sai nhiều lần. Thử lại sau ${Math.ceil((p.khoaDen - Date.now()) / 1000)} giây.`);
  if (!dungMk(mk, p.mk)) { p.thatBai = (p.thatBai || 0) + 1; if (p.thatBai >= SAI_TOI_DA) { p.thatBai = 0; p.khoaDen = Date.now() + KHOA_GIAY * 1000; } await kho.set(k, p); return loi(401, SAI); }
  p.thatBai = 0; p.khoaDen = 0; const token = capPhien(p); await luuNguoi(kho, k, p); await thongKe(kho, 'phien', 0, tdn); return tra(200, { token, ...rieng(p) });
}
async function doiTen(kho, a, than) {
  const ten = xanh(chuanTen(than?.ten)); if (ten.length < 2) return loi(400, 'Tên hiển thị cần ít nhất 2 ký tự', 'ten'); if (ten === a.p.ten) return tra(200, rieng(a.p));
  const cu = await kho.get(khoaTen(ten)); if (cu && cu.tenDn !== a.p.tenDn) return loi(409, 'Tên hiển thị này đã có người dùng, hãy chọn tên khác', 'ten');
  if (kho.del) await kho.del(khoaTen(a.p.ten)); await kho.set(khoaTen(ten), { tenDn: a.p.tenDn }); a.p.ten = ten; await luuNguoi(kho, a.khoa, a.p); return tra(200, rieng(a.p));
}
async function doiMatKhau(kho, a, than) {
  const moiMk = String(than?.moi ?? ''); if (!dungMk(String(than?.cu ?? ''), a.p.mk)) return loi(401, 'Mật khẩu cũ chưa đúng', 'cu');
  if (moiMk.length < MK_TOI_THIEU || moiMk.length > MK_TOI_DA) return loi(400, `Mật khẩu mới cần từ ${MK_TOI_THIEU} đến ${MK_TOI_DA} ký tự`, 'moi');
  const muoi = randomBytes(16).toString('hex'); a.p.mk = { muoi, bam: bamMk(moiMk, muoi) }; a.p.phien = a.p.phien.filter(x => x.h === a.h); await luuNguoi(kho, a.khoa, a.p); return tra(200, { ok: true });   // các máy khác phải đăng nhập lại
}

// ---------------- quản trị ----------------
const bang = s => createHash('sha256').update(String(s)).digest();
function laQuanTri(tieuDe) { const k = process.env.ADMIN_KEY; if (!k) return 'off'; const g = String(tieuDe?.['x-admin-key'] ?? ''); return g && timingSafeEqual(bang(g), bang(k)) ? 'ok' : 'sai'; }
async function tatCaNguoi(kho) { const ks = await kho.list('nguoi/'); return (await Promise.all(ks.slice(0, 2000).map(k => kho.get(k).then(p => p && p.tenDn ? { p, k } : null)))).filter(Boolean); }
const tomTat = ({ p }) => { const t = p.cay.cau + p.thi.cau, d = p.cay.dung + p.thi.dung; return { tenDn: p.tenDn, ten: p.ten, hang: hang(p.nangLuc), nangLuc: Math.round(p.nangLuc), cau: t, dung: t ? Math.round(d / t * 100) : null, thi: p.thi.phien, trum: p.tran.trum, thang: p.tran.thang, thua: p.tran.thua, taoLuc: p.taoLuc, capNhat: p.capNhat, khoa: !!p.khoa }; };
async function quanTri(kho, phuongThuc, p, truyVan, than) {
  const ng = await tatCaNguoi(kho), tim = t => ng.find(x => x.p.tenDn === String(t ?? '').toLowerCase());
  if (phuongThuc === 'GET' && p === 'admin/tong-quan') {
    const nay = Date.now(), ngay = 864e5, hom = []; for (let i = 13; i >= 0; i--) { const n = new Date(nay + 7 * 36e5 - i * ngay).toISOString().slice(0, 10); const d = await kho.get('thongke/' + n); hom.push({ ngay: n, dangKy: d?.dangKy || 0, phien: d?.phien || 0, cau: d?.cau || 0, dung: d?.dung || 0, hoatDong: d?.nguoi?.length || 0 }); }
    const cd = {}, hangPb = { 'Đồng': 0, 'Bạc': 0, 'Vàng': 0, 'Bạch Kim': 0, 'Kim Cương': 0 }; let cau = 0, dung = 0, giay = 0, thi = 0, trum = 0;
    for (const { p: q } of ng) { hangPb[hang(q.nangLuc)]++; cau += q.cay.cau + q.thi.cau; dung += q.cay.dung + q.thi.dung; giay += q.cay.giay + q.thi.giay; thi += q.thi.phien; if (q.tran.trum >= 4) trum++; for (const k in q.cd) { const a = cd[k] ||= { cau: 0, dung: 0, giay: 0 }; a.cau += q.cd[k].cau; a.dung += q.cd[k].dung; a.giay += q.cd[k].giay; } }
    return tra(200, { nguoi: ng.length, khoa: ng.filter(x => x.p.khoa).length, hoatDong24h: ng.filter(x => nay - x.p.capNhat < ngay).length, hoatDong7n: ng.filter(x => nay - x.p.capNhat < 7 * ngay).length, cau, dung: Math.round(dung), giay: Math.round(giay), thi, trum4: trum, hom, cd, hang: hangPb,
      moiNhat: ng.slice().sort((a, b) => b.p.taoLuc - a.p.taoLuc).slice(0, 6).map(tomTat), gioi: ng.slice().sort((a, b) => b.p.nangLuc - a.p.nangLuc).slice(0, 5).map(tomTat) });
  }
  if (phuongThuc === 'GET' && p === 'admin/nguoi') {
    const q = String(truyVan.q ?? '').trim().toLowerCase(); let ds = ng.map(tomTat); if (q) ds = ds.filter(x => x.tenDn.includes(q) || x.ten.toLowerCase().includes(q));
    ds.sort((a, b) => b.capNhat - a.capNhat); return tra(200, { tong: ds.length, ds: ds.slice(0, 300) });
  }
  if (phuongThuc === 'GET' && p === 'admin/chi-tiet') { const x = tim(truyVan.tenDn); return x ? tra(200, { ...rieng(x.p), khoa: !!x.p.khoa }) : loi(404, 'Không có tài khoản này'); }
  if (phuongThuc === 'POST' && p.startsWith('admin/')) {
    const x = tim(than?.tenDn); if (!x) return loi(404, 'Không có tài khoản này');
    if (p === 'admin/khoa') { x.p.khoa = !!than.khoa; if (x.p.khoa) x.p.phien = []; await kho.set(x.k, x.p); return tra(200, tomTat(x)); }
    if (p === 'admin/dat-mat-khau') { const mk = String(than.matKhau ?? ''); if (mk.length < MK_TOI_THIEU || mk.length > MK_TOI_DA) return loi(400, `Mật khẩu cần từ ${MK_TOI_THIEU} đến ${MK_TOI_DA} ký tự`); const muoi = randomBytes(16).toString('hex'); x.p.mk = { muoi, bam: bamMk(mk, muoi) }; x.p.phien = []; x.p.thatBai = 0; x.p.khoaDen = 0; await kho.set(x.k, x.p); return tra(200, { ok: true }); }
    if (p === 'admin/doi-ten') { const ten = xanh(chuanTen(than.ten)); if (ten.length < 2) return loi(400, 'Tên cần ít nhất 2 ký tự'); const cu = await kho.get(khoaTen(ten)); if (cu && cu.tenDn !== x.p.tenDn) return loi(409, 'Tên này đã có người dùng'); if (kho.del) await kho.del(khoaTen(x.p.ten)); await kho.set(khoaTen(ten), { tenDn: x.p.tenDn }); x.p.ten = ten; await kho.set(x.k, x.p); return tra(200, tomTat(x)); }
    if (p === 'admin/xoa') { if (!kho.del) return loi(501, 'Kho này chưa hỗ trợ xóa'); await kho.del(khoaTen(x.p.ten)); await kho.del(x.k); return tra(200, { ok: true }); }
  }
  return loi(404, 'Không tìm thấy');
}

export async function xuLy(kho, phuongThuc, duong, truyVan, than, tieuDe = {}) {
  const p = duong.replace(/^\/?(\.netlify\/functions\/api|api)?\/?/, '');
  if (phuongThuc === 'GET' && p === 'suc-khoe') return tra(200, { ok: true });
  if (phuongThuc === 'GET' && p === 'xep-hang') return xepHang(kho, truyVan.sapXep);
  if (phuongThuc === 'GET' && p === 'nguoi') { const t = await kho.get(khoaTen(truyVan.ten ?? '')), ng = t ? await kho.get(khoaNguoi(t.tenDn)) : null; return ng && !ng.khoa ? tra(200, congKhai(ng)) : loi(404, 'Không có người chơi này'); }
  if (p.startsWith('admin/')) { const q = laQuanTri(tieuDe); return q === 'off' ? loi(403, 'Máy chủ chưa đặt khóa quản trị (biến môi trường ADMIN_KEY)') : q === 'sai' ? loi(401, 'Sai khóa quản trị') : quanTri(kho, phuongThuc, p, truyVan, than); }
  if (phuongThuc === 'POST' && p === 'dang-ky') return dangKy(kho, than);
  if (phuongThuc === 'POST' && p === 'dang-nhap') return dangNhap(kho, than);
  const a = await xacThuc(kho, tieuDe); if (!a && ['toi', 'luu', 'doi-ten', 'doi-mat-khau', 'dang-xuat'].includes(p)) return loi(401, 'Phiên đăng nhập đã hết hạn, hãy đăng nhập lại');
  if (phuongThuc === 'GET' && p === 'toi') return tra(200, rieng(a.p));
  if (phuongThuc === 'POST' && p === 'dang-xuat') { a.p.phien = a.p.phien.filter(x => x.h !== a.h); await kho.set(a.khoa, a.p); return tra(200, { ok: true }); }
  if (phuongThuc === 'POST' && p === 'doi-ten') return doiTen(kho, a, than);
  if (phuongThuc === 'POST' && p === 'doi-mat-khau') return doiMatKhau(kho, a, than);
  if (phuongThuc === 'POST' && p === 'luu') {
    const truoc = a.p.cay.cau + a.p.thi.cau, trD = a.p.cay.dung + a.p.thi.dung; if (than?.phien) ghiPhien(a.p, than.phien); if (than?.tran) ghiTran(a.p, than.tran); await luuNguoi(kho, a.khoa, a.p);
    const n = a.p.cay.cau + a.p.thi.cau - truoc; if (n > 0) { await thongKe(kho, 'phien', 1, a.p.tenDn); await thongKe(kho, 'cau', n); await thongKe(kho, 'dung', Math.round((a.p.cay.dung + a.p.thi.dung - trD) * 100) / 100); } return tra(200, rieng(a.p));
  }
  return loi(404, 'Không tìm thấy');
}
// Trung bình nhóm: mỗi người tính một phiếu (người làm nhiều câu không kéo lệch), chỉ trả về khi có từ 2 người để còn có cái mà so.
function trungBinhNhom(ds) {
  const tb = a => a.length >= 2 ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null, co = ds.filter(p => p.do.du);
  const theo = (muc, khoa) => Object.fromEntries(khoa.map(k => { const a = ds.map(p => p[muc][k]).filter(x => x && x.cau >= DU_CAU_CD); return [k, { dung: tb(a.map(x => x.dung / x.cau * 100)), giay: tb(a.map(x => x.giay / x.cau)) }]; }));
  return { nguoi: ds.length, coSoLieu: co.length, cau: ds.reduce((a, p) => a + p.do.cau, 0), dung: tb(co.map(p => p.do.dung)), giayCau: tb(co.map(p => p.do.giayCau)), hieuQua: tb(co.map(p => p.do.hieuQua)), cd: theo('cd', CHU_DE), bac: theo('bac', ['1', '2', '3', '4']), dang: theo('dang', Object.keys(DOAN)) };
}
async function xepHang(kho, sapXep) {
  const ds = (await tatCaNguoi(kho)).map(x => x.p).filter(p => !p.khoa).map(congKhai), THAP = -1e9;
  const lay = { nangLuc: p => p.thi.phien ? p.nangLuc : THAP, hieuQua: p => p.do.du ? p.do.hieuQua : THAP, dung: p => p.do.du ? p.do.dung : THAP, toc: p => p.do.du ? p.do.nhip : THAP, cau: p => p.do.cau, moi: p => p.capNhat };
  const l = Object.hasOwn(lay, sapXep ?? '') ? lay[sapXep] : lay.nangLuc;      // chưa thi hoặc chưa đủ câu thì đứng sau, không xếp hạng ở mục đó
  ds.sort((a, b) => l(b) - l(a) || b.do.cau - a.do.cau || b.capNhat - a.capNhat);
  return tra(200, { tong: ds.length, nhom: trungBinhNhom(ds), ds: ds.slice(0, 100).map((p, i) => ({ ten: p.ten, thu: l(p) === THAP ? null : i + 1, nangLuc: p.nangLuc, hang: p.hang, cau: p.do.cau, do: p.do, thi: p.thi, trum: p.tran.trum, theKy: p.tran.theKy, capNhat: p.capNhat })) });
}
