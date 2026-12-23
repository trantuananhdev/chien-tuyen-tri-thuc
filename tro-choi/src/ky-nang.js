// Màn Kỹ năng: xem từng kỹ năng (Tộc x vai) hoạt động thật trên sân tập 3D, xem thử mọi cấp / sao / cộng hưởng, rồi nâng cấp bằng vàng.
// Sân tập là chính cảnh 3D phía sau trang (canh.js vẽ trận mô phỏng thu nhỏ vào khung .kn-san), phần chữ nằm trong bảng bên dưới hoặc bên phải.
import { TOC, TOC_THEO, LOAI, CONG_HUONG, KN_MAX, KN_TEN, SAO_KN, PRO_TU, TOI_TU, MANA, bacQuan, kyNang, kyNangThem, giaKn, knId, tinhCongHuong, moSt, e } from './luat.js';
import { S, luu, nangKn, coQuan, capKnNay, dsKnCo, doiTran } from './kho.js';
import { taoDemo } from './tran.js';
import * as C from './canh.js';
import { huyHieu, bieuVai } from './bieu-tuong.js';
import { hieu as amHieu } from './am-thanh.js';

const VAI = ['binh', 'do', 'tan', 'ho'], BAC_CH = ['', 'I', 'II'], phan = x => Math.round(x * 100) + '%', so = x => String(x).replace('.', ',');
const TOC_DS = [...TOC, TOC_THEO.rong];
let sel = null, tok = 0;
// sel: { toc, loai, sao, lv (0 = cấp đang có), ch }

const saoMax = (toc, loai) => S.s.doi.filter(u => u.toc === toc && u.loai === loai).reduce((a, u) => Math.max(a, u.sao), 1);
function chonMoi(f) {
  const co = dsKnCo(), dau = co.find(d => d.tran) || co[0], g = f || (dau ? { toc: dau.toc, loai: dau.loai } : { toc: 'nen', loai: 'tan' });
  sel = { toc: g.toc, loai: g.loai, sao: g.sao || saoMax(g.toc, g.loai), lv: g.lv && g.lv !== capKnNay(g.toc, g.loai) ? g.lv : 0, ch: 0 };
}
const nangDuoc = () => dsKnCo().filter(d => d.lv < KN_MAX && S.s.vang >= giaKn(d.toc, d.loai, d.lv + 1));   // kỹ năng đủ điều kiện và đủ vàng để nâng ngay
export const soKnNangDuoc = () => nangDuoc().length;
const dauLen = '<em class="kn-len" title="Đủ vàng để nâng cấp"><span class="an-doc">nâng được</span></em>';

// ---------- các phần của màn ----------
const tabToc = () => { const len = new Set(nangDuoc().map(d => d.toc)); return TOC_DS.map(t => { const n = dsKnCo().filter(d => d.toc === t.id).length; return `<button class="kn-toc ${sel.toc === t.id ? 'dang' : ''}" data-t="${t.id}" style="--m:${t.mau}" title="${e(t.ten)}">${huyHieu(t.id)}<b>${t.ten === 'Long Áp' ? 'Rồng' : t.ten}</b>${n ? `<i title="Số loại quân đang có">${n}</i>` : ''}${len.has(t.id) ? dauLen : ''}</button>`; }).join(''); };
const theKn = () => (sel.toc === 'rong' ? ['ky'] : VAI).map(v => { const lv = capKnNay(sel.toc, v), k = kyNang(sel.toc, v, lv, 1), co = coQuan(sel.toc, v), n = S.s.doi.filter(u => u.toc === sel.toc && u.loai === v).length;
  return `<button class="kn-the ${sel.loai === v ? 'dang' : ''} ${co ? '' : 'chua'}" data-v="${v}" style="--m:${TOC_THEO[sel.toc].mau}"><span class="kn-vai">${bieuVai(v)}</span><span class="kn-ten"><b>${e(k.ten)}</b><small>${LOAI[v].ten} · ${co ? 'có ' + n + ' quân' : 'chưa có quân'}</small></span><span class="kn-cap lv${lv}">${lv >= TOI_TU ? 'PRO+' : lv >= PRO_TU ? 'PRO' : 'Cấp ' + lv}</span>${nangDuoc().some(d => d.toc === sel.toc && d.loai === v) ? dauLen : ''}</button>`; }).join('');
function chiTiet() {
  const s = S.s, { toc, loai } = sel, T = TOC_THEO[toc], now = capKnNay(toc, loai), xem = sel.lv || now, k = kyNang(toc, loai, xem, sel.sao), co = coQuan(toc, loai);
  const pips = [1, 2, 3, 4].map(n => `<button class="kn-pip ${n <= now ? 'co' : n === now + 1 ? 'tiep' : 'khoa'} ${n === xem ? 'xem' : ''}" data-lv="${n}" title="Xem thử cấp ${n} trên sân tập"><b>${n >= PRO_TU ? '★' : n}</b><span>${KN_TEN[n]}</span></button>`).join('');
  const nx = now + 1, gia = now < KN_MAX ? giaKn(toc, loai, nx) : 0, thieu = gia - Math.floor(s.vang);
  const nang = now >= KN_MAX ? `<div class="kn-nang toi"><b>Đã đạt cấp tối đa</b><span>Kỹ năng Tối thượng: không còn gì để nâng.</span></div>`
    : `<div class="kn-nang ${nx === PRO_TU ? 'pro' : ''}"><div class="kn-nang-t"><b>Lên cấp ${nx}: ${KN_TEN[nx]}</b>${nx === PRO_TU ? '<em>mở khóa kỹ năng Pro</em>' : nx === TOI_TU ? '<em>Tối thượng</em>' : ''}</div><ul>${kyNangThem(toc, loai, nx).map(x => `<li>${e(x)}</li>`).join('')}</ul></div>`;
  const nut = now >= KN_MAX ? '' : `<div class="kn-nang-n"><button class="chinh lon" id="kn-up" ${!co || thieu > 0 ? 'disabled' : ''}>Nâng cấp · <span class="ic-d">🪙</span> ${gia}</button><span><b>Lên cấp ${nx}: ${KN_TEN[nx]}</b><small class="mo">${!co ? 'Cần có ít nhất 1 quân này trong đội.' : thieu > 0 ? `Còn thiếu ${thieu} vàng.` : `Bạn có 🪙 ${Math.floor(s.vang)}.`}</small></span></div>`;
  let ch = '';
  if (toc === 'rong') ch = `<h3>Cộng hưởng</h3><p class="mo">Kỵ Sĩ Rồng không thuộc 8 Tộc nên không có cộng hưởng Tộc hệ. Bù lại, có Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn 50%.</p>`;
  else { const H = CONG_HUONG[toc], c = tinhCongHuong(doiTran())[toc] || { n: 0, cap: 0, tiep: 2 }, ds = [...new Set(doiTran().filter(u => u.toc === toc).map(u => LOAI[u.loai].ten))];
    ch = `<h3>Cộng hưởng ${e(H.ten)}</h3><p class="mo">Đội ra trận đang có <b>${c.n}</b> loại quân Tộc ${T.ten}${ds.length ? ' (' + ds.join(', ') + ')' : ''}: ${c.cap ? `<b class="dung">đang bật cấp ${BAC_CH[c.cap]}</b>` : 'chưa bật. Cần 2 loại khác nhau trở lên'}. Mọi quân Tộc này, kể cả quân đang xem, nhận thưởng:</p>
    <div class="kn-ch">${H.bac.map(([can, st], i) => `<div class="${c.cap > i ? 'bat' : ''} ${sel.ch === i + 1 ? 'xem' : ''}"><b>Cấp ${BAC_CH[i + 1]} · đủ ${can} loại</b><span>${e(moSt(st))}</span></div>`).join('')}</div>
    <p class="mo">Dùng nút "Cộng hưởng" trên sân tập để xem kỹ năng mạnh lên thế nào khi bật. Phép <b>${e(T.phep)}</b> cũng cộng hưởng: khi Tộc đạt cấp I, phép mạnh gấp 1,5 lần và ${e(T.pt[0].toLowerCase() + T.pt.slice(1))}.</p>`; }
  const bang = [1, 2, 3, 4].map(n => { const kn = kyNang(toc, loai, n, sel.sao); return `<tr class="${n === now ? 'hien' : ''} ${n > now ? 'chua' : ''}"><th><span class="kn-cap lv${n}">Cấp ${n}</span> ${KN_TEN[n]}</th><td>${e(kn.ten)}</td><td>${kn.mana}</td><td>${phan(kn.hs)}</td></tr>`; }).join('');
  return `<div class="kn-ct"><div class="kn-tieude" style="--m:${T.mau}"><span class="kn-vai lon">${bieuVai(loai)}</span><div><h2>${e(k.ten)}</h2><p class="mo">${T.ten} · ${LOAI[loai].ten} · bậc ${bacQuan(toc, loai)} · ${co ? 'bạn có ' + S.s.doi.filter(u => u.toc === toc && u.loai === loai).length + ' quân' : 'chưa có quân'}</p></div><span class="kn-cap lv${xem} lon">${xem >= TOI_TU ? 'Tối thượng' : xem >= PRO_TU ? 'Pro' : 'Cấp ' + xem}</span></div>
    <div class="kn-pips" role="group" aria-label="Chọn cấp để xem thử">${pips}</div>${xem !== now ? `<p class="kn-thu">Đang xem thử cấp ${xem} (${KN_TEN[xem]}) trên sân tập${xem > now ? ', bạn chưa nâng tới đó' : ''}. <button class="nho" id="kn-ve">Về cấp đang có</button></p>` : ''}
    <div class="kn-so"><span><b>${k.mana}</b>mana để tung</span><span><b>${phan(k.hs)}</b>sức mạnh</span><span><b>×${so(SAO_KN[sel.sao - 1])}</b>tầm, thời lượng (${sel.sao}★)</span></div>
    <h3>Hoạt động ra sao</h3><ul class="kn-dong">${k.dong.map(x => `<li>${e(x)}</li>`).join('')}${sel.sao > 1 ? `<li class="sao">Quân ${sel.sao} sao: tầm, thời lượng hiệu ứng và mức hồi nhân ×${so(SAO_KN[sel.sao - 1])}; sát thương đã tăng theo sao.</li>` : ''}</ul>
    <p class="nho-chu">Mana tăng ${MANA.danh} mỗi đòn đánh (hoặc mỗi lần hồi máu), ${MANA.trung} mỗi lần bị đánh; đầy ${k.mana} thì quân tự tung kỹ năng thay một đòn đánh rồi về 0${k.toi && loai === 'binh' ? ' (Tối thượng giữ lại 30%)' : ''}. Cấp kỹ năng cao thì cần ít mana hơn.</p>
    ${nang}${ch}<h3>Các cấp</h3><div class="kn-bang"><table><thead><tr><th>Cấp</th><th>Tên kỹ năng</th><th>Mana</th><th>Sức mạnh</th></tr></thead><tbody>${bang}</tbody></table></div></div>${nut}`;
}
const dieuKhien = () => `<span class="kn-nhom"><i>Sao</i>${[1, 2, 3].map(n => `<button class="nho ${sel.sao === n ? 'dang' : ''}" data-s="${n}" aria-pressed="${sel.sao === n}" title="Xem quân ${n} sao">${'★'.repeat(n)}</button>`).join('')}</span>`
  + (sel.toc === 'rong' ? '' : `<span class="kn-nhom"><i>Cộng hưởng</i>${['Tắt', 'I', 'II'].map((t, n) => `<button class="nho ${sel.ch === n ? 'dang' : ''}" data-ch="${n}" aria-pressed="${sel.ch === n}" title="${n ? 'Xem khi cộng hưởng ' + CONG_HUONG[sel.toc].ten + ' cấp ' + t : 'Không cộng hưởng'}">${t}</button>`).join('')}</span>`) + `<button class="nho" id="kn-lai" title="Phát lại kỹ năng">↻<span class="an-dt"> Phát lại</span></button>`;
function tieuSan() {
  const { toc, loai } = sel, now = capKnNay(toc, loai), xem = sel.lv || now, k = kyNang(toc, loai, xem, sel.sao);
  return `<b>${e(k.ten)}</b><span class="kn-cap lv${xem}">${xem >= TOI_TU ? 'Tối thượng' : xem >= PRO_TU ? 'Pro' : 'Cấp ' + xem} · ${sel.sao}★${sel.ch ? ' · cộng hưởng ' + BAC_CH[sel.ch] : ''}</span>`;
}

// ---------- sân tập ----------
async function chayDemo() {
  const my = ++tok, el = document.getElementById('kn-san'); if (!el) return;
  const T = taoDemo({ toc: sel.toc, loai: sel.loai, sao: sel.sao, lv: sel.lv || capKnNay(sel.toc, sel.loai), ch: sel.ch });
  await C.vaoDemo(T, el, () => my === tok);
}
export const dungDemo = () => { tok++; C.thoatDemo(); };

// ---------- màn ----------
export function kyNangMan(ctx, focus) {
  const { man, $, $$, thongBao, tuDoi } = ctx; if (!sel || focus) chonMoi(focus);
  const ve = () => {
    man('kn', `<main class="kn"><section class="kn-san" id="kn-san" aria-label="Sân tập kỹ năng: quân tung kỹ năng lên bù nhìn"><div class="kn-san-t" id="kn-tieu">${tieuSan()}</div><div class="kn-ctl" id="kn-ctl">${dieuKhien()}</div><span class="kn-gc">Sân tập: bù nhìn đứng yên cho dễ xem. Trong trận thật địch di chuyển.</span></section>
      <section class="hop kn-than" id="kn-than"><div class="kn-gt">${tuDoi ? '' : '<button class="nho kn-doi" data-a="chuanBi">Xếp quân ›</button>'}<p class="mo">Cấp kỹ năng dùng chung cho mọi quân cùng loại và <b>giữ nguyên khi quân mất hoặc bị bán</b>. Cấp 3 là <b>Pro</b>, cấp 4 là <b>Tối thượng</b>.</p></div>
      <div class="kn-tocs" id="kn-tocs">${tabToc()}</div><div class="kn-ds" id="kn-ds">${theKn()}</div><div id="kn-chitiet">${chiTiet()}</div></section></main>`);
    gan(); chayDemo();
  };
  const capNhat = (demo = true) => {   // chỉ vẽ lại phần đổi, giữ nguyên chỗ cuộn
    const th = $('#kn-than'), top = th.scrollTop; $('#kn-tieu').innerHTML = tieuSan(); $('#kn-ctl').innerHTML = dieuKhien(); $('#kn-tocs').innerHTML = tabToc(); $('#kn-ds').innerHTML = theKn(); $('#kn-chitiet').innerHTML = chiTiet(); th.scrollTop = top; gan(); if (demo) chayDemo();
  };
  const gan = () => {
    $$('[data-t]').forEach(b => b.onclick = () => { if (sel.toc === b.dataset.t) return; const d = dsKnCo().find(x => x.toc === b.dataset.t); sel.toc = b.dataset.t; sel.loai = d ? d.loai : sel.toc === 'rong' ? 'ky' : VAI.includes(sel.loai) ? sel.loai : 'tan'; sel.sao = saoMax(sel.toc, sel.loai); sel.lv = 0; sel.ch = 0; amHieu('ui_click'); capNhat(); });
    $$('[data-v]').forEach(b => b.onclick = () => { sel.loai = b.dataset.v; sel.sao = saoMax(sel.toc, sel.loai); sel.lv = 0; capNhat(); });
    $$('[data-lv]').forEach(b => b.onclick = () => { const n = +b.dataset.lv; sel.lv = n === capKnNay(sel.toc, sel.loai) ? 0 : n; capNhat(); });
    $$('[data-s]').forEach(b => b.onclick = () => { sel.sao = +b.dataset.s; capNhat(); });
    $$('[data-ch]').forEach(b => b.onclick = () => { sel.ch = +b.dataset.ch; capNhat(); });
    $('#kn-lai')?.addEventListener('click', () => chayDemo()); if ($('#kn-ve')) $('#kn-ve').onclick = () => { sel.lv = 0; capNhat(); };
    if ($('#kn-up')) $('#kn-up').onclick = () => { const r = nangKn(sel.toc, sel.loai); if (r.er) { thongBao(r.er, '#ff8a8a'); amHieu('ui_error'); return; }
      amHieu(r.pro ? 'gp_merge_3star' : 'gp_merge_2star'); luu(); sel.lv = 0; thongBao(r.pro ? `Mở khóa kỹ năng Pro: ${kyNang(sel.toc, sel.loai, r.lv).ten}!` : r.toi ? 'Kỹ năng đạt Tối thượng!' : `Kỹ năng lên cấp ${r.lv}`, r.pro || r.toi ? '#ffd24a' : '#6ff0a4', r.pro ? 3600 : 2400); capNhat(); $('.dau-g .tien').textContent = `🪙 ${Math.floor(S.s.vang)}`;   // vẽ lại tại chỗ: bảng không nhảy về đầu, nâng tiếp được luôn
      const c = $('#kn-chitiet'); c.getAnimations().forEach(a => a.cancel()); c.classList.toggle('kn-mo', false); void c.offsetWidth; c.classList.add('kn-mo'); $('#kn-up')?.focus({ preventScroll: true }); };
  };
  ve();
}
