// Chọn câu hỏi và chạy một phiên giải đề (giao diện + chấm điểm + đo thời gian từng câu).
import { S, thuongCau } from './kho.js';
import { TEN_BAC, e, xao } from './luat.js';
export { e, xao };

// quy: [{bac:[1,2], n:5}], loc: {cd}
export function chonCau(bank, quy, { cd = null, chiSai = false } = {}) {
  const h = S.s.q, dung = new Set(), ra = [];
  for (const g of quy) {
    const pool = bank.filter(q => g.bac.includes(q.bac) && (!cd || q.chuDe === cd) && !dung.has(q.id) && (!chiSai || (h[q.id] && h[q.id].dung < h[q.id].n)));
    const diem = q => { const x = h[q.id]; return (x ? 3 + x.n * 2 + (x.dung ? 4 : 0) : 0) + Math.random() * 3; };
    for (const q of pool.sort((a, b) => diem(a) - diem(b)).slice(0, g.n)) { dung.add(q.id); ra.push(q); }
  }
  return ra.sort((a, b) => a.bac - b.bac);
}
const so = s => { const x = parseFloat(String(s).replace(/\s/g, '').replace(',', '.').replace(/[^\d.eE+-]/g, '')); return Number.isFinite(x) ? x : NaN; };
export const chamNgan = (tra, dap) => { const a = so(tra), b = so(dap); return Number.isFinite(a) && Math.abs(a - b) <= Math.max(Math.abs(b) * .005, 1e-9); };
const DIEM_TF = [0, .1, .25, .5, 1];

// opts.muc2(goc, q, vuaLam): vẽ mục lục cạnh câu hỏi, gọi lúc câu hiện ra và ngay sau khi trả lời
// opts: {thi, tro (số lượt trợ giúp), gioiHan (giây cả phiên), tieuDe, vaoViec}
import { hieu as amHieu } from './am-thanh.js';
export function chayPhien(goc, ds, opts = {}) {
  return new Promise(xong => {
    let i = 0, kq = [], tro = opts.tro ?? 0, t0 = 0, het = false, h = null; const bd = Date.now();
    const dongHo = () => { if (!opts.gioiHan) return ''; const c = Math.max(0, opts.gioiHan - (Date.now() - bd) / 1000); return Math.floor(c / 60) + ':' + String(Math.floor(c % 60)).padStart(2, '0'); };
    let giayCu = -1; const tick = setInterval(() => { const d = goc.querySelector('#dh'); if (d) d.textContent = dongHo(); if (opts.gioiHan) { const c = Math.ceil(opts.gioiHan - (Date.now() - bd) / 1000); if (c <= 10 && c > 0 && c !== giayCu) { giayCu = c; amHieu('gp_countdown_tick'); } } if (opts.gioiHan && (Date.now() - bd) / 1000 > opts.gioiHan && !het) { het = true; ketThuc(); } }, 500);
    const ketThuc = () => { clearInterval(tick); h?.goPhim?.(); xong({ kq, bd, tg: (Date.now() - bd) / 1000 }); };
    const hien = () => {
      if (i >= ds.length) return ketThuc(); const q = ds[i]; t0 = Date.now(); h = { rutBo: new Set(), khoa: null }; let lc = null;
      if (q.dang === 'mcq') lc = (q.giuThuTu ? q.luaChon.map((_, k) => k) : xao(q.luaChon.map((_, k) => k)));
      const tf = q.dang === 'tf' ? q.menhDe : null, tra = tf ? tf.map(() => null) : null, dem = Array.from(lc ?? []).length;
      const hinh = q.hinh ? `<img class="hinh" src="${e(q.hinh)}" alt="Hình minh họa" loading="eager">` : '';
      let than = '';
      if (q.dang === 'mcq') than = `<p class="nho-chu phim-gy">Bấm phím A–D hoặc 1–4 để chọn nhanh.</p><div class="luachon">${lc.map((k, j) => `<button class="lc" data-k="${k}"><b>${'ABCD'[j]}</b><span>${e(q.luaChon[k])}</span></button>`).join('')}</div>`;
      else if (q.dang === 'tf') than = `<div class="tf">${tf.map((m, j) => `<div class="tf-hang" data-j="${j}"><div class="tf-nd"><b>${'abcd'[j]})</b> ${e(m.noiDung)}</div><div class="tf-nut"><button data-v="1">Đúng</button><button data-v="0">Sai</button></div></div>`).join('')}</div><button class="chinh" id="nop" disabled>Chốt đáp án</button>`;
      else than = `<div class="ngan"><input id="ngan" inputmode="decimal" autocomplete="off" placeholder="Nhập đáp án số${q.donVi ? ' (' + e(q.donVi) + ')' : ''}"><button class="chinh" id="nop">Chốt đáp án</button></div>`;
      goc.innerHTML = `<div class="phien-bo ${opts.muc2 ? 'co-ml' : ''}">${opts.muc2 ? '<div class="mb-nen"></div><aside class="mb" aria-label="Mục lục ôn tập"></aside>' : ''}<div class="phien"><div class="phien-dau"><div><b>${e(opts.tieuDe || 'Giải đề')}</b> <span class="mo">Câu ${i + 1}/${ds.length} · ${TEN_BAC[q.bac - 1]}</span></div><div class="ben"><span id="dh" class="dh">${dongHo()}</span>${opts.muc2 ? '<button id="mo-ml2" class="nho">Mục lục</button>' : ''}${opts.thi ? '' : `<button id="tro" class="nho">Trợ giúp (${tro})</button>`}<button id="thoat" class="nho">Thoát</button></div></div>
        <div class="tien"><i style="width:${i / ds.length * 100}%"></i></div>${opts.muc2 ? '<div id="md"></div>' : ''}<div class="cau-the"><p class="hoi">${e(q.hoi)}</p>${hinh}${than}<div id="ph" class="ph"></div></div></div></div>`; opts.muc2?.(goc, q, false);
      const chot = (d, hien2, dung) => {
        const s = Math.min(600, Math.max(1, (Date.now() - t0) / 1000)), ket = { d, s, tg: h.dungTro ? 1 : 0, thi: !!opts.thi }, th = thuongCau(q, ket); kq.push({ q, ...ket, th }); let chuoi = 0; for (let i = kq.length - 1; i >= 0 && kq[i].d > 0; i--) chuoi++; amHieu(d > 0 ? 'gp_answer_correct' : 'gp_answer_wrong', d > 0 ? { bac: [0, 3, 5, 7, 10, 12][Math.min(5, chuoi - 1)] } : {});   // đúng liên tiếp: nốt cao dần
        h.goPhim?.(); goc.querySelectorAll('button,input').forEach(b => b.disabled = true); hien2?.(); opts.muc2?.(goc, q, true);
        const ph = goc.querySelector('#ph'), tt = [th.vang ? `+${th.vang} vàng` : '', th.phep ? `+${th.phep} phép` : '', th.nang ? `+${th.nang} năng lượng` : ''].filter(Boolean).join(' · ');
        ph.innerHTML = `<div class="${d >= .99 ? 'dung' : d > 0 ? 'mot-phan' : 'sai'}"><b>${d >= .99 ? 'Chính xác!' : d > 0 ? 'Đúng một phần' : 'Chưa đúng'}</b> ${dung ? 'Đáp án: ' + e(dung) : ''}<span class="mo"> ${opts.thi ? '' : tt}</span>${d < .99 && !opts.thi ? `<div class="nho-chu">Ngân hàng đề chưa có lời giải chi tiết. Hãy ôn lại <b>mục ${e(q.muc)}</b> trong Mục lục rồi làm lại câu này ở gói "Ôn câu sai".</div>` : ''}</div><button class="chinh" id="tiep">${i + 1 >= ds.length ? 'Xem kết quả' : 'Câu tiếp'}</button>`;
        const t = goc.querySelector('#tiep'); t.disabled = false; t.focus(); t.onclick = () => { i++; hien(); };
      };
      if (q.dang === 'mcq') { const kp = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector('.mb.mo-ra')) return; const j = 'abcd'.indexOf(ev.key.toLowerCase()) >= 0 && ev.key.length === 1 ? 'abcd'.indexOf(ev.key.toLowerCase()) : '1234'.indexOf(ev.key) >= 0 && ev.key.length === 1 ? +ev.key - 1 : -1, b = goc.querySelectorAll('.lc')[j]; if (b && !b.disabled) { ev.preventDefault(); b.click(); } }; document.addEventListener('keydown', kp); h.goPhim = () => document.removeEventListener('keydown', kp); }
      if (q.dang === 'mcq') goc.querySelectorAll('.lc').forEach(b => b.onclick = () => { const k = +b.dataset.k, ok = k === q.dapAn; chot(ok ? 1 : 0, () => goc.querySelectorAll('.lc').forEach(x => { if (+x.dataset.k === q.dapAn) x.classList.add('dung'); else if (x === b) x.classList.add('sai'); }), 'ABCD'[lc.indexOf(q.dapAn)] + '. ' + q.luaChon[q.dapAn]); });
      if (tf) { const nop = goc.querySelector('#nop'); goc.querySelectorAll('.tf-hang').forEach(r => r.querySelectorAll('button').forEach(b => b.onclick = () => { const j = +r.dataset.j; if (h.khoa === j) return; tra[j] = b.dataset.v === '1'; r.querySelectorAll('button').forEach(x => x.classList.toggle('chon', x === b)); nop.disabled = tra.some(v => v === null); }));
        nop.onclick = () => { const dung = tf.filter((m, j) => tra[j] === m.dung).length; chot(DIEM_TF[dung], () => goc.querySelectorAll('.tf-hang').forEach(r => { const j = +r.dataset.j; const ok = tra[j] === tf[j].dung; r.classList.add(ok ? 'dung' : 'sai'); if (!ok) r.querySelector('.tf-nd').insertAdjacentHTML('beforeend', `<span class="tf-dap">Đáp án đúng: ${tf[j].dung ? 'Đúng' : 'Sai'}</span>`); }), tf.map((m, j) => 'abcd'[j] + ') ' + (m.dung ? 'Đúng' : 'Sai')).join(' · ')); }; }
      if (q.dang === 'short') { const o = goc.querySelector('#ngan'); o.focus(); const nop = () => { if (!o.value.trim()) return; const ok = chamNgan(o.value, q.dapAn); chot(ok ? 1 : 0, () => o.classList.add(ok ? 'dung' : 'sai'), q.dapAn + (q.donVi ? ' ' + q.donVi : '')); }; goc.querySelector('#nop').onclick = nop; o.onkeydown = ev => { if (ev.key === 'Enter') nop(); }; }
      const bt = goc.querySelector('#tro'); if (bt) bt.onclick = () => {
        if (tro < 1 || bt.disabled || h.dungTro) return;
        if (!h.hoiTro) { h.hoiTro = true; bt.textContent = 'Chắc chưa? Câu này chỉ được nửa vàng, bấm lại để dùng'; bt.classList.add('canh'); setTimeout(() => { if (!h.dungTro) { h.hoiTro = false; bt.classList.remove('canh'); bt.textContent = `Trợ giúp (${tro})`; } }, 4000); return; }
        bt.classList.remove('canh'); if (q.dang === 'mcq') { const sai = lc.filter(k => k !== q.dapAn).sort(() => Math.random() - .5).slice(0, 2); goc.querySelectorAll('.lc').forEach(b => { if (sai.includes(+b.dataset.k)) { b.disabled = true; b.classList.add('mo-di'); } }); }
        else if (tf) { const j = Math.floor(Math.random() * tf.length), r = goc.querySelector(`.tf-hang[data-j="${j}"]`); tra[j] = tf[j].dung; h.khoa = j; r.querySelectorAll('button').forEach(x => { x.classList.toggle('chon', (x.dataset.v === '1') === tf[j].dung); x.disabled = true; }); goc.querySelector('#nop').disabled = tra.some(v => v === null); }
        else { const b = so(q.dapAn); goc.querySelector('#ph').innerHTML = `<div class="goiy">Gợi ý: đáp án nằm trong khoảng ${+(b * .8).toPrecision(3)} đến ${+(b * 1.2).toPrecision(3)}</div>`; }
        h.dungTro = true; tro--; bt.textContent = `Trợ giúp (${tro})`; bt.disabled = true;
      };
      goc.querySelector('#thoat').onclick = () => { if (!kq.length || confirm('Thoát phiên này? Các câu đã làm vẫn được tính.')) ketThuc(); };
    };
    hien();
  });
}
export function tongKet(r) { const n = r.kq.length, d = r.kq.reduce((a, k) => a + k.d, 0), g = r.kq.reduce((a, k) => a + k.s, 0); return { n, d, g, tb: n ? g / n : 0, tl: n ? d / n : 0 }; }
export const goiPhien = (r, thi) => ({ loai: thi ? 'thi' : 'cay', cau: r.kq.map(k => ({ cd: k.q.chuDe, bac: k.q.bac, dang: k.q.dang, d: k.d, s: Math.round(k.s * 10) / 10, tg: k.tg })) });
