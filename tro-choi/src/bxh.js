// Bảng xếp hạng: màn 1 là tổng quan mọi người chơi, màn 2 là số liệu chi tiết của một người. Số đo do máy chủ tính (netlify/lib/luu.mjs, hàm doDac).
import { TOC, TOC_THEO_CD, TEN_BAC, GIAY_BAC } from './luat.js';
import { e } from './cauhoi.js';

const CHIA = [['nangLuc', 'Năng lực'], ['hieuQua', 'Hiệu quả'], ['dung', 'Đúng'], ['toc', 'Tốc độ'], ['cau', 'Số câu'], ['moi', 'Mới chơi']];
const GHI = {
  nangLuc: 'Điểm Năng lực chỉ đổi khi làm Thi thử. Ai chưa thi thì đứng sau.',
  hieuQua: 'Hiệu quả gộp cả đúng lẫn nhanh, câu khó tính nặng hơn. 100 nghĩa là đúng hết với nhịp chuẩn của đề. Cần từ 10 câu.',
  dung: 'Tỉ lệ đúng trên mọi câu đã làm, cả Cày đề và Thi thử. Cần từ 10 câu.',
  toc: 'So với thời gian chuẩn của từng câu: nhanh ×1,2 là nhanh hơn chuẩn 1,2 lần. Cần từ 10 câu.',
  cau: 'Tổng số câu đã làm, cả Cày đề và Thi thử.', moi: 'Người vừa chơi gần đây đứng trước.' };
const TEN_DANG = { mcq: 'Trắc nghiệm', tf: 'Đúng sai', short: 'Trả lời ngắn' };
const so = (x, d = 1) => x == null ? '–' : (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('vi-VN');
const pt = a => a.cau ? Math.round(a.dung / a.cau * 100) : 0;
const gio = s => s >= 3600 ? `${Math.floor(s / 3600)} giờ ${Math.round(s % 3600 / 60)} phút` : s >= 60 ? `${Math.floor(s / 60)} phút ${Math.round(s % 60)} giây` : `${Math.round(s)} giây`;
function cachDay(t) { const p = (Date.now() - t) / 6e4; return p < 2 ? 'vừa xong' : p < 60 ? `${Math.floor(p)} phút trước` : p < 1440 ? `${Math.floor(p / 60)} giờ trước` : p < 43200 ? `${Math.floor(p / 1440)} ngày trước` : new Date(t).toLocaleDateString('vi-VN'); }
const ngayGio = t => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const nhipChu = n => n >= 1.1 ? `nhanh ×${so(n)}` : n <= .9 ? `chậm ×${so(1 / n)}` : 'đúng chuẩn';
const o = (v, ten, phu = '') => `<div><b>${v}</b><span>${ten}${phu ? `<small>${phu}</small>` : ''}</span></div>`;

// ---------------- màn 1: tổng quan ----------------
let chia = 'nangLuc', luot = 0;      // nhớ mục đang xem để quay lại từ màn chi tiết vẫn đúng chỗ
export const khungBxh = () => `<main class="hop rong"><h2>Bảng xếp hạng</h2><div id="bx-n"></div>
  <div class="tab" role="group" aria-label="Xếp theo">${CHIA.map(([k, t]) => `<button class="nho" data-k="${k}">${t}</button>`).join('')}</div>
  <p class="nho-chu" id="bx-g"></p><div id="bx"><p class="mo">Đang tải…</p></div></main>`;

export function ganBxh(goc, { api, toi, moHoSo }) {
  const $ = s => goc.querySelector(s), bx = $('#bx'), nut = [...goc.querySelectorAll('.tab button')];
  const tai = async k => {
    const l = ++luot; chia = k; nut.forEach(b => { b.classList.toggle('dang', b.dataset.k === k); b.setAttribute('aria-pressed', b.dataset.k === k); }); $('#bx-g').textContent = GHI[k]; bx.classList.add('dang-tai');
    let r; try { r = await api.xepHang(k); } catch { if (l === luot && bx.isConnected) { bx.classList.remove('dang-tai'); bx.innerHTML = '<p class="sai">Không tải được bảng. Kiểm tra mạng rồi bấm lại một mục ở trên.</p>'; } return; }
    if (l !== luot || !bx.isConnected) return; bx.classList.remove('dang-tai'); const n = r.nhom;
    $('#bx-n').innerHTML = `<div class="so-lon nho-so">${o(n.nguoi, 'người chơi')}${o(so(n.cau, 0), 'câu cả nhóm đã làm')}${o(n.dung == null ? '–' : so(n.dung, 0) + '%', 'đúng trung bình')}${o(n.giayCau == null ? '–' : so(n.giayCau) + ' s', 'mỗi câu trung bình')}</div>`;
    const cot = (c, ten, lop = '') => `<th class="so ${lop} ${c === k ? 'chon' : ''}" ${c === k ? 'aria-sort="descending"' : ''}>${ten}</th>`, td = (c, v, lop = '') => `<td class="so ${lop} ${c === k ? 'chon' : ''}">${v}</td>`;
    bx.innerHTML = !r.ds.length ? '<p class="mo">Chưa có ai chơi. Hãy giải vài câu để là người đầu tiên!</p>' : `<table class="bang xh-b"><thead><tr><th class="so">#</th><th>Người chơi</th>${cot('nangLuc', 'Năng lực')}${cot('hieuQua', 'Hiệu quả')}${cot('dung', 'Đúng')}${cot('toc', 'Giây/câu', 'cp-an')}${cot('cau', 'Câu', 'cp-an')}<th class="cp-an">Trùm</th><th class="cp-an ${k === 'moi' ? 'chon' : ''}">Lần chơi cuối</th></tr></thead><tbody>${r.ds.map(p => {
      const d = p.do, laToi = p.ten.toLowerCase() === toi.toLowerCase();
      return `<tr data-t="${e(p.ten)}" class="${laToi ? 'toi' : ''}"><td class="so thu">${p.thu ?? '–'}</td><td><button class="lk" title="Xem chi tiết">${e(p.ten)}</button>${laToi ? ' <span class="nho-chu">(bạn)</span>' : ''}<small class="mo">${p.thi.phien ? p.hang : 'chưa thi thử'}</small></td>${td('nangLuc', p.thi.phien ? Math.round(p.nangLuc) : '–')}${td('hieuQua', so(d.hieuQua, 0))}${td('dung', d.dung == null ? '–' : d.dung + '%')}${td('toc', d.cau ? `${so(d.giayCau)}<small class="mo">${nhipChu(d.nhip)}</small>` : '–', 'cp-an')}${td('cau', d.cau, 'cp-an')}<td class="cp-an">${p.trum ? `<span aria-label="${p.trum} Trùm">${'👑'.repeat(p.trum)}</span>` : '–'}</td><td class="cp-an mo ${k === 'moi' ? 'chon' : ''}">${cachDay(p.capNhat)}</td></tr>`; }).join('')}</tbody></table>
      <p class="nho-chu">Bấm vào một người để xem chi tiết.${r.tong > r.ds.length ? ` Đang hiện ${r.ds.length} trong ${r.tong} người.` : ''}</p>`;
    bx.querySelectorAll('tr[data-t]').forEach(t => t.onclick = () => moHoSo(t.dataset.t));
  };
  nut.forEach(b => b.onclick = () => tai(b.dataset.k)); return tai(chia);
}

// ---------------- màn 2: chi tiết ----------------
// Thanh tỉ lệ đúng; vạch trắng là trung bình nhóm
const thanh = (v, mau, nhom) => `<div class="tl"><div class="tl-n"><i style="width:${v}%;background:${mau}"></i>${nhom == null ? '' : `<u style="left:${nhom}%" title="Trung bình nhóm ${so(nhom, 0)}%"></u>`}</div><span>${v}%</span></div>`;
const bangMuc = (dau, hang) => `<table class="bang bang-ct"><thead><tr>${dau.map((d, i) => `<th class="${i === 1 || i > 2 ? 'so' : ''} ${i > 3 ? 'cp-an' : ''}">${d}</th>`).join('')}</tr></thead><tbody>${hang}</tbody></table>`;

export function hoSoHtml(p, bx, laToi) {
  const d = p.do, n = bx?.nhom, cho = bx?.ds.find(x => x.ten === p.ten)?.thu, tenToc = c => TOC_THEO_CD[c]?.ten ?? c;
  const dau = `<div class="ct-dau"><h2>${e(p.ten)}${laToi ? ' <span class="mo">(bạn)</span>' : ''}</h2><span class="mo">${p.thi.phien ? `Hạng ${p.hang}${cho ? ` · thứ ${cho}/${bx.tong}` : ''}` : 'Chưa thi thử nên chưa xếp hạng'} · chơi ${cachDay(p.capNhat)}</span></div>`;
  const tran = `<div class="so-lon nho-so">${o(p.thi.phien, 'lần thi thử', p.thi.phien ? `tốt nhất ${Math.round(p.thi.tot)}%` : '')}${o(`${p.tran.thang}/${p.tran.thang + p.tran.thua}`, 'trận thắng')}${o(p.tran.trum ? '👑'.repeat(p.tran.trum) : '–', 'Trùm đã hạ')}${o(p.tro, 'câu dùng trợ giúp')}</div>`;
  if (!d.cau) return `${dau}<p>${laToi ? 'Bạn' : 'Người này'} chưa có câu nào được ghi lại. Số liệu sẽ hiện sau lượt Cày đề hoặc Thi thử đầu tiên.</p>${tran}`;
  const ss = (v, dv = '') => v == null ? '' : `nhóm ${so(v, dv === ' s' ? 1 : 0)}${dv}`, giayTong = p.cay.giay + p.thi.giay;
  const nhip = d.nhip >= 1.1 ? `nhanh hơn chuẩn ${so(d.nhip)} lần` : d.nhip <= .9 ? `chậm hơn chuẩn ${so(1 / d.nhip)} lần` : 'sát nhịp chuẩn';
  const nhan = d.yeu && d.yeu.dung < d.manh.dung ? `Tốt nhất ở <b>${tenToc(d.manh.cd)}</b> (${d.manh.dung}%), cần luyện thêm <b>${tenToc(d.yeu.cd)}</b> (${d.yeu.dung}%). Làm bài ${nhip}.` : `Làm bài ${nhip}.`;
  const coNhom = n?.coSoLieu >= 2, dong = (ten, a, mau, nh, chuan, cuoi) => a?.cau ? `<tr><td>${ten}</td><td class="so">${a.cau}</td><td>${thanh(pt(a), mau, nh?.dung)}</td><td class="so">${so(a.giay / a.cau)} s</td><td class="so cp-an mo">${chuan}</td>${cuoi === undefined ? '' : `<td class="so cp-an">${cuoi}</td>`}</tr>` : `<tr><td>${ten}</td><td class="so mo">0</td><td class="mo" colspan="2">chưa làm</td><td class="cp-an"></td>${cuoi === undefined ? '' : '<td class="cp-an"></td>'}</tr>`;
  const giayNhom = x => x?.giay == null ? '–' : so(x.giay) + ' s', ngoc = 'var(--ngoc)';
  return `${dau}<p class="nhan-xet">${nhan}</p>
    <div class="so-lon">${o(so(d.hieuQua, 0), 'Hiệu quả', ss(n?.hieuQua))}${o(d.dung + '%', 'trả lời đúng', ss(n?.dung, '%'))}${o(so(d.giayCau) + ' s', 'mỗi câu', ss(n?.giayCau, ' s'))}${o(d.cau, 'câu đã làm', gio(giayTong))}${o(p.thi.phien ? Math.round(p.nangLuc) : '–', 'Năng lực', p.thi.phien ? p.hang : 'chưa thi thử')}</div>
    <p class="nho-chu">Hiệu quả gộp cả đúng lẫn nhanh: 100 là đúng hết với nhịp chuẩn của đề.${d.du ? '' : ' Mới làm dưới 10 câu nên số liệu còn dao động nhiều.'}</p>
    <div class="bd-hai"><figure data-bd="dung"></figure><figure data-bd="nl"></figure></div>
    <h3>Theo chủ đề</h3>${coNhom ? '<p class="nho-chu">Vạch trắng trên thanh là trung bình của nhóm.</p>' : ''}${bangMuc(['Tộc', 'Câu', 'Đúng', 'Giây/câu', 'Nhóm', 'Năng lực'], TOC.map(t => dong(`<i class="cham" style="background:${t.mau}"></i>${t.ten}`, p.cd[t.cd], t.mau, n?.cd[t.cd], giayNhom(n?.cd[t.cd]), p.nlCd[t.cd] ?? '–')).join(''))}
    <h3>Theo mức khó</h3>${bangMuc(['Mức', 'Câu', 'Đúng', 'Giây/câu', 'Chuẩn'], [1, 2, 3, 4].map(b => dong(TEN_BAC[b - 1], p.bac[b], ngoc, n?.bac[b], GIAY_BAC[b - 1] + ' s')).join(''))}
    <h3>Theo dạng câu</h3>${bangMuc(['Dạng', 'Câu', 'Đúng', 'Giây/câu', 'Nhóm'], Object.keys(TEN_DANG).map(k => dong(TEN_DANG[k], p.dang[k], ngoc, n?.dang[k], giayNhom(n?.dang[k]))).join(''))}
    <h3>Thi đấu</h3>${tran}
    <h3>Các phiên gần đây</h3><table class="bang bang-ct"><thead><tr><th>Ngày</th><th>Loại</th><th class="so">Câu</th><th class="so">Đúng</th><th class="so">Thời gian</th><th class="so cp-an">Năng lực</th></tr></thead><tbody>${p.lichSu.slice(0, 12).map(l => `<tr><td>${ngayGio(l.ngay)}</td><td>${l.loai === 'thi' ? 'Thi thử' : 'Cày đề'}</td><td class="so">${l.cau}</td><td class="so">${pt(l)}%</td><td class="so">${gio(l.giay)}</td><td class="so cp-an">${l.nl}</td></tr>`).join('')}</tbody></table>`;
}
export function ganHoSo(goc, p) {
  if (!p.do.cau) return;      // chưa làm câu nào: không có biểu đồ
  const cu = p.lichSu.slice().reverse(), thi = cu.filter(l => l.loai === 'thi');
  bieuDo(goc.querySelector('[data-bd=dung]'), { ten: 'Tỉ lệ đúng qua từng phiên', dv: '%', min: 0, max: 100, diem: cu.map(l => ({ y: pt(l), mo: `${l.loai === 'thi' ? 'Thi thử' : 'Cày đề'} ${l.cau} câu, ${ngayGio(l.ngay)}` })) });
  bieuDo(goc.querySelector('[data-bd=nl]'), { ten: 'Năng lực qua từng lần thi thử', dv: '', diem: thi.map(l => ({ y: l.nl, mo: ngayGio(l.ngay) })) });
}

// Biểu đồ đường một chuỗi: rê chuột, chạm hoặc phím trái/phải để đọc từng điểm. Bảng "Các phiên gần đây" là bản dạng bảng.
function bieuDo(f, { ten, dv, diem, min, max }) {
  f.innerHTML = `<figcaption>${ten}</figcaption>`; if (diem.length < 2) { f.insertAdjacentHTML('beforeend', `<p class="mo nho-chu">Cần ít nhất 2 ${dv ? 'phiên' : 'lần thi thử'} để vẽ đường tiến bộ.</p>`); return; }
  const ys = diem.map(d => d.y), buoc = 50; min ??= Math.floor((Math.min(...ys) - 10) / buoc) * buoc; max ??= Math.ceil((Math.max(...ys) + 10) / buoc) * buoc;
  const H = 150, T = 14, B = 10, L = dv ? 40 : 44, P = 48, k = document.createElement('div'); k.className = 'bd-k'; f.append(k);
  let chon = -1; const ve = () => {
    const W = Math.max(220, k.clientWidth), x = i => L + i * (W - L - P) / (diem.length - 1), y = v => T + (max - v) / (max - min) * (H - T - B), cuoi = diem.length - 1, c = chon < 0 ? null : diem[chon];
    k.innerHTML = `<svg width="${W}" height="${H}" tabindex="0" role="img" aria-label="${ten}: từ ${diem[0].y}${dv} đến ${diem[cuoi].y}${dv} qua ${diem.length} lần">${[min, (min + max) / 2, max].map(v => `<line x1="${L}" x2="${W - P}" y1="${y(v)}" y2="${y(v)}" class="bd-l"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}${dv}</text>`).join('')}
      ${c ? `<line x1="${x(chon)}" x2="${x(chon)}" y1="${T}" y2="${H - B}" class="doc"/>` : ''}<polyline points="${diem.map((d, i) => x(i) + ',' + y(d.y)).join(' ')}"/><circle cx="${x(cuoi)}" cy="${y(diem[cuoi].y)}" r="5"/>${c ? `<circle cx="${x(chon)}" cy="${y(c.y)}" r="5"/>` : ''}<text class="cuoi" x="${x(cuoi) + 9}" y="${y(diem[cuoi].y) + 5}">${diem[cuoi].y}${dv}</text></svg>${c ? `<div class="bd-tip" style="left:${Math.min(W - 112, Math.max(112, x(chon)))}px"><b>${c.y}${dv}</b> <span>${c.mo}</span></div>` : ''}`;
  };
  const dat = i => { if (i !== chon) { const cf = k.contains(document.activeElement); chon = i; ve(); if (cf) k.firstChild.focus(); } };
  k.onpointermove = k.onpointerdown = ev => { const r = k.getBoundingClientRect(); dat(Math.max(0, Math.min(diem.length - 1, Math.round((ev.clientX - r.left - L) / ((r.width - L - P) / (diem.length - 1)))))); };
  k.onpointerleave = () => dat(-1); k.onkeydown = ev => { const b = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (b) { ev.preventDefault(); dat(Math.max(0, Math.min(diem.length - 1, (chon < 0 ? diem.length : chon) + b))); } else if (ev.key === 'Escape') dat(-1); };
  let rong = 0; new ResizeObserver(() => { if (k.clientWidth !== rong) { rong = k.clientWidth; ve(); } }).observe(k);
}
