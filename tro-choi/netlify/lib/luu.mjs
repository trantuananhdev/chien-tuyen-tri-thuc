// Lõi máy chủ: đăng ký tên, nhận kết quả giải đề, tính thống kê, bảng xếp hạng. Không phụ thuộc Netlify:
// nhận một "kho" có get(khoa), set(khoa, giaTri), list(tienTo) nên chạy được cả trên Netlify Blobs lẫn máy thử.
import { createHash } from 'node:crypto';

export const DO_KHO = { 1: 900, 2: 1100, 3: 1300, 4: 1500 };          // độ khó theo bậc, cùng thang với nhân lực
const DOAN = { mcq: .25, tf: .31, short: 0 };                          // xác suất đoán mò theo dạng câu
const CHU_DE = ['hat', 'boyle', 'nhiet', 'trangthai', 'mol', 'tocdo', 'noinang', 'pittong'];
const BAT_DAU = 1000, K = 24, TOI_DA_CAU = 60, TOI_DA_GIAY = 600;

export const bam = s => createHash('sha256').update(String(s)).digest('hex');
export const chuanTen = t => String(t ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 20);
export const khoaNguoi = ten => 'nguoi/' + bam(chuanTen(ten).toLocaleLowerCase('vi')).slice(0, 24);
const xanh = s => String(s).replace(/[<>&"'`]/g, '');
const kep = (x, a, b) => Math.max(a, Math.min(b, x));
const so = (x, d = 0) => Number.isFinite(+x) ? +x : d;

export const xacSuat = (nl, bac, dang) => { const c = DOAN[dang] ?? 0; return c + (1 - c) / (1 + 10 ** ((DO_KHO[bac] - nl) / 400)); };
export const hang = nl => nl < 900 ? 'Đồng' : nl < 1100 ? 'Bạc' : nl < 1300 ? 'Vàng' : nl < 1500 ? 'Bạch Kim' : 'Kim Cương';

const moi = (ten, ma) => ({ ten, ma: bam(ma), taoLuc: Date.now(), capNhat: Date.now(), nangLuc: BAT_DAU, nlCd: {}, cay: { phien: 0, cau: 0, dung: 0, giay: 0 }, thi: { phien: 0, cau: 0, dung: 0, giay: 0, tot: 0 },
  cd: {}, bac: {}, tran: { thang: 0, thua: 0, trum: 0, theKy: 1 }, lichSu: [] });
const tron = n => Math.round(n * 100) / 100;

// Công khai: bỏ mã bí mật
export const congKhai = p => ({ ten: p.ten, taoLuc: p.taoLuc, capNhat: p.capNhat, nangLuc: Math.round(p.nangLuc), hang: hang(p.nangLuc), nlCd: p.nlCd, cay: p.cay, thi: p.thi, cd: p.cd, bac: p.bac, tran: p.tran, lichSu: p.lichSu });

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

const tra = (ma, d) => ({ ma, d });
export async function xuLy(kho, phuongThuc, duong, truyVan, than) {
  const p = duong.replace(/^\/?(\.netlify\/functions\/api|api)?\/?/, '');
  if (phuongThuc === 'GET' && p === 'suc-khoe') return tra(200, { ok: true });
  if (phuongThuc === 'GET' && p === 'xep-hang') return xepHang(kho, truyVan.sapXep);
  if (phuongThuc === 'GET' && p === 'nguoi') { const ng = await kho.get(khoaNguoi(truyVan.ten)); return ng ? tra(200, congKhai(ng)) : tra(404, { loi: 'Không có người chơi này' }); }
  if (phuongThuc === 'POST' && (p === 'dang-ky' || p === 'luu')) {
    const ten = chuanTen(than?.ten), ma = String(than?.ma ?? ''); if (ten.length < 2) return tra(400, { loi: 'Tên cần ít nhất 2 ký tự' }); if (ma.length < 8 || ma.length > 80) return tra(400, { loi: 'Mã máy không hợp lệ' });
    const khoa = khoaNguoi(ten); let ng = await kho.get(khoa);
    if (!ng) ng = moi(xanh(ten), ma); else if (ng.ma !== bam(ma)) return tra(409, { loi: 'Tên này đã có người dùng. Hãy chọn tên khác.' });
    if (p === 'luu') { if (than.phien) ghiPhien(ng, than.phien); if (than.tran) ghiTran(ng, than.tran); }
    ng.capNhat = Date.now(); await kho.set(khoa, ng); return tra(200, congKhai(ng));
  }
  return tra(404, { loi: 'Không tìm thấy' });
}
async function xepHang(kho, sapXep) {
  const ks = await kho.list('nguoi/'), ds = (await Promise.all(ks.slice(0, 500).map(k => kho.get(k)))).filter(Boolean).map(congKhai);
  const lay = { nangLuc: p => p.nangLuc, dung: p => p.thi.cau ? p.thi.dung / p.thi.cau : -1, toc: p => p.thi.cau ? -p.thi.giay / p.thi.cau : -1e9, cau: p => p.cay.cau + p.thi.cau }[sapXep] || (p => p.nangLuc);
  ds.sort((a, b) => lay(b) - lay(a)); return tra(200, { tong: ds.length, ds: ds.slice(0, 50).map(p => ({ ten: p.ten, nangLuc: p.nangLuc, hang: p.hang, cau: p.cay.cau + p.thi.cau, thi: p.thi, trum: p.tran.trum, theKy: p.tran.theKy })) });
}
