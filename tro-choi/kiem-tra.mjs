// Kiểm tra nhanh: máy chủ lưu/xếp hạng + mô phỏng cân bằng trận đánh. Chạy: npm run kiem-tra
import { xuLy, xacSuat } from './netlify/lib/luu.mjs';
import { Tran, dungDoi, quanDich } from './src/tran.js';
const m = new Map(), kho = { get: async k => structuredClone(m.get(k) ?? null), set: async (k, v) => m.set(k, structuredClone(v)), list: async t => [...m.keys()].filter(k => k.startsWith(t)) };
const ok = (c, t) => { if (!c) { console.error('LỖI:', t); process.exitCode = 1; } else console.log('ok  ', t); };
let r = await xuLy(kho, 'POST', '/api/dang-ky', {}, { ten: 'An', ma: 'bimat-12345' }); ok(r.ma === 200 && r.d.nangLuc === 1000, 'đăng ký tên mới');
r = await xuLy(kho, 'POST', '/api/dang-ky', {}, { ten: 'an', ma: 'khac-nguoi-1' }); ok(r.ma === 409, 'tên trùng, mã khác bị từ chối');
const cau = (cd, bac, d, s) => ({ cd, bac, dang: 'mcq', d, s });
r = await xuLy(kho, 'POST', '/api/luu', {}, { ten: 'An', ma: 'bimat-12345', phien: { loai: 'thi', cau: [cau('hat', 1, 1, 12), cau('boyle', 3, 1, 50), cau('mol', 4, 0, 90)] }, tran: { thang: true, trum: 1, theKy: 2 } });
ok(r.ma === 200 && r.d.thi.cau === 3 && r.d.cd.hat.cau === 1 && r.d.tran.thang === 1 && r.d.lichSu.length === 1, 'lưu phiên thi và trận'); ok(r.d.nangLuc !== 1000, 'nhân lực đổi sau khi thi');
const nl = r.d.nangLuc; r = await xuLy(kho, 'POST', '/api/luu', {}, { ten: 'An', ma: 'bimat-12345', phien: { loai: 'cay', cau: [cau('hat', 1, 0, 5)] } }); ok(r.d.nangLuc === nl && r.d.cay.cau === 1, 'phiên cày không đổi nhân lực');
await xuLy(kho, 'POST', '/api/luu', {}, { ten: 'Bình', ma: 'bimat-67890', phien: { loai: 'thi', cau: [cau('hat', 2, 1, 20), cau('hat', 2, 1, 22)] } });
r = await xuLy(kho, 'GET', '/api/xep-hang', {}); ok(r.d.ds.length === 2 && r.d.ds[0].nangLuc >= r.d.ds[1].nangLuc, 'bảng xếp hạng có thứ tự'); r = await xuLy(kho, 'GET', '/api/nguoi', { ten: 'BÌNH' }); ok(r.ma === 200 && !('ma' in r.d), 'xem hồ sơ, không lộ mã');
ok(xacSuat(1000, 2, 'mcq') > .25, 'xác suất đoán');
// cân bằng: đội nhiều sao hơn thì phải thắng Trùm
const doi = (n, sao, ct = 0) => Array.from({ length: n }, (_, i) => ({ id: i, toc: ['nen', 'nhiet', 'hat', 'mol'][i % 4], loai: ['do', 'tan', 'tan', 'ho', 'binh', 'tan', 'do'][i % 7], sao, ct }));
function choi(d, vong, ky, thao, phep, nang, dung) { const t = new Tran({ ta: dungDoi(d, ky, thao), dich: quanDich(vong, ky), phep, theKy: ky, vong, no: 0, nang }); let n = 0; while (!t.xong && n++ < 4000) { if (dung) { if (t.no >= 60 && n % 90 === 0) t.tatSatVua(); if (phep.length && n % 40 === 0) for (let i = 0; i < 3; i++) if (t.tungPhep(i)) break; } t.buoc(); } return t; }
for (const [ky, n] of [[1, 4], [2, 5], [3, 6], [4, 7]]) for (const sao of [1, 2, 3]) for (const dung of [false, true]) { const vong = [0, 0, 0, 0, 0, 0]; for (let k = 0; k < 20; k++) for (let v = 1; v <= 5; v++) { const t = choi(doi(n, sao, 0), v, ky, {}, dung ? [{ toc: 'nhiet', sao: 1 }, { toc: 'hat', sao: 1 }, null] : [], 0, dung); if (t.thang) vong[v]++; } console.log(`thế kỷ ${ky}, ${n} quân ${sao}★ ${dung ? 'dùng phép+tất sát' : 'chỉ tự đánh      '}: vòng 1-4/Trùm thắng ${vong.slice(1).map(x => x * 5 + '%').join(' ')}`); }
