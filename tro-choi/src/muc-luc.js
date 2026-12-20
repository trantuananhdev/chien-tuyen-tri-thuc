// Mục lục ôn tập: 8 chủ đề, 27 mục nhỏ. Trạng thái từng mục tính từ lịch sử làm bài trên máy (S.s.q), không cần máy chủ.
import { TOC_THEO_CD, e, xao } from './luat.js';

export const TT = {      // trạng thái của một mục
  chua: { ten: 'Chưa ôn', dau: '○' }, dang: { ten: 'Đang ôn', dau: '◐' }, yeu: { ten: 'Cần ôn lại', dau: '!' }, vung: { ten: 'Đã vững', dau: '✓' } };
const MOI_LUOT = 10, NUA = .5;

// Lần làm gần nhất có đúng không (dữ liệu cũ chưa ghi "c" thì tính là đúng nếu đã từng đúng)
const dungGan = h => h.c ?? (h.dung > 0 ? 1 : 0);
export function tienDo(bank, mucLuc, q) {
  const m = Object.fromEntries(mucLuc.map(x => [x.id, { ...x, tong: 0, lam: 0, dung: 0, luc: 0 }]));
  for (const c of bank) { const x = m[c.muc], h = q[c.id]; if (!x) continue; x.tong++; if (h?.n) { x.lam++; x.dung += dungGan(h); x.luc = Math.max(x.luc, h.t || 0); } }
  const ds = mucLuc.map(x => m[x.id]);
  for (const x of ds) { const tl = x.lam ? x.dung / x.lam : 0, du = Math.max(Math.min(x.tong, 10), Math.ceil(x.tong * NUA)); x.tt = !x.lam ? 'chua' : x.lam >= du && tl >= .8 ? 'vung' : x.lam >= 5 && tl < .6 ? 'yeu' : 'dang'; }
  return ds;
}
// Đang ở đâu và nên làm gì tiếp: mục vừa ôn gần nhất; nếu mục đó đã vững thì chuyển sang mục kế tiếp chưa vững
export function dangODau(ds) {
  const gan = ds.reduce((a, x) => x.luc > (a?.luc || 0) ? x : a, null); if (!gan) return { gan: null, tiep: ds[0] };
  if (gan.tt !== 'vung') return { gan, tiep: gan }; const i = ds.indexOf(gan); return { gan, tiep: [...ds.slice(i + 1), ...ds.slice(0, i)].find(x => x.tt !== 'vung') || null };
}
// Một lượt ôn: tối đa 3 câu lần trước làm sai, còn lại là câu chưa làm (dễ trước), thiếu thì lấy câu làm lâu nhất rồi
export function chonMuc(bank, id, q, n = MOI_LUOT) {
  const ds = xao(bank.filter(c => c.muc === id)), moi = ds.filter(c => !q[c.id]?.n).sort((a, b) => a.bac - b.bac), sai = ds.filter(c => q[c.id]?.n && !dungGan(q[c.id])).sort((a, b) => q[a.id].t - q[b.id].t), cu = ds.filter(c => q[c.id]?.n && dungGan(q[c.id])).sort((a, b) => q[a.id].t - q[b.id].t);
  const ra = sai.slice(0, Math.max(3, n - moi.length)); ra.push(...moi.slice(0, n - ra.length)); ra.push(...cu.slice(0, n - ra.length)); return ra.slice(0, n).sort((a, b) => a.bac - b.bac);
}

const lucNao = t => { const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5 + .5); return n <= 0 ? 'hôm nay' : n === 1 ? 'hôm qua' : `${n} ngày trước`; };
const nhan = tt => `<span class="tt tt-${tt}"><i aria-hidden="true">${TT[tt].dau}</i>${TT[tt].ten}</span>`;
const thanh = (dung, lam, tong) => `<div class="ml-t" role="img" aria-label="${dung} câu đúng, ${lam - dung} câu chưa đúng, ${tong - lam} câu chưa làm">${dung ? `<i class="d" style="flex:${dung}"></i>` : ''}${lam - dung ? `<i class="s" style="flex:${lam - dung}"></i>` : ''}${tong - lam ? `<i style="flex:${tong - lam}"></i>` : ''}</div>`;
const cong = (a, k) => a.reduce((t, x) => t + x[k], 0);

let mo = null;      // chủ đề đang mở, nhớ lại khi quay về từ một lượt ôn
export function mucLucHtml(ds, CD) {
  const { gan, tiep } = dangODau(ds), lam = cong(ds, 'lam'), dung = cong(ds, 'dung'), tong = cong(ds, 'tong'), vung = ds.filter(x => x.tt === 'vung').length, o = gan || tiep; mo ??= new Set([(tiep || gan).cd]); if (tiep) mo.add(tiep.cd);
  const the = !tiep ? `<div class="tiep"><span class="nhan">Đang ôn tới</span><h3>Bạn đã vững cả ${ds.length} mục</h3><p class="mo">Cứ ôn lại mục bất kỳ để giữ nhớ, hoặc thử sức ở Thi thử.</p><div class="nut-hang"><button class="chinh lon" data-a="thi">Thi thử</button></div></div>`
    : `<div class="tiep"><span class="nhan">${gan ? 'Đang ôn tới' : 'Bắt đầu từ đây'}</span><h3>${o.id} ${e(o.ten)}</h3><p class="mo">${!gan ? `${o.tong} câu, thuộc ${e(CD[o.cd])}. Mỗi lượt ${MOI_LUOT} câu, câu dễ ra trước.` : gan === tiep ? `Đã làm ${gan.lam}/${gan.tong} câu, đúng ${gan.dung}. Lần cuối ${lucNao(gan.luc)}.` : `Mục này đã vững (ôn ${lucNao(gan.luc)}). Tiếp theo là ${tiep.id} ${e(tiep.ten)}.`}</p>
      <div class="nut-hang"><button class="chinh lon" data-muc="${tiep.id}">${!gan ? 'Bắt đầu ôn' : gan === tiep ? 'Ôn tiếp' : `Ôn mục ${tiep.id}`}</button></div></div>`;
  return `<main class="hop rong"><h2>Mục lục ôn tập</h2>${the}
    <div class="ml-tong"><div><b>Đã làm ${lam}/${tong} câu</b><span class="mo">đúng ${dung}, chưa đúng ${lam - dung} · vững ${vung}/${ds.length} mục</span></div>${thanh(dung, lam, tong)}</div>
    <div class="ml-chu">${Object.keys(TT).map(nhan).join('')}</div>
    ${[...new Set(ds.map(x => x.cd))].map((cd, i) => { const t = TOC_THEO_CD[cd], ms = ds.filter(x => x.cd === cd); return `<details class="ml-cd" data-cd="${cd}" ${mo.has(cd) ? 'open' : ''}><summary><span class="ml-ten"><i class="cham" style="background:${t.mau}"></i><b>${i + 1}. ${e(CD[cd])}</b><small class="mo">Tộc ${t.ten}</small></span><span class="ml-o" aria-label="${ms.map(x => x.id + ' ' + TT[x.tt].ten).join(', ')}">${ms.map(x => `<i class="tt-${x.tt}" title="${x.id} ${e(x.ten)}: ${TT[x.tt].ten}"></i>`).join('')}</span><span class="ml-so">${cong(ms, 'lam')}/${cong(ms, 'tong')} câu</span></summary>
      ${ms.map(x => `<div class="ml-m ${x === gan ? 'nay' : ''}"><div class="ml-mt"><b>${x.id}</b> ${e(x.ten)}${x === gan ? ' <span class="ml-day">Bạn đang ở đây</span>' : ''}</div>${nhan(x.tt)}${thanh(x.dung, x.lam, x.tong)}<span class="ml-so">${x.lam}/${x.tong} câu</span><button class="nho" data-muc="${x.id}" aria-label="Ôn ${x.id} ${e(x.ten)}">${x.tt === 'chua' ? 'Ôn' : x.tt === 'vung' ? 'Ôn lại' : 'Ôn tiếp'}</button></div>`).join('')}</details>`; }).join('')}
    <p class="nho-chu">Đã vững: làm ít nhất nửa số câu của mục (tối thiểu 10 câu) và đúng từ 80%. Cần ôn lại: làm từ 5 câu mà đúng dưới 60%. Mỗi câu tính theo lần làm gần nhất. Câu làm ở Cày đề và Thi thử cũng được tính. Tiến độ lưu trên máy này.</p></main>`;
}
export function ganMucLuc(goc, on) {
  goc.querySelectorAll('[data-muc]').forEach(b => b.onclick = () => on(b.dataset.muc));
  goc.querySelectorAll('.ml-cd').forEach(d => d.ontoggle = () => d.open ? mo.add(d.dataset.cd) : mo.delete(d.dataset.cd));
}

// ---------------- mục lục trong lúc giải đề ----------------
// Dải trên câu hỏi: câu này thuộc mục nào, mục đó ôn tới đâu. Bấm vào thì mở cả mục lục (màn rộng thì mục lục luôn nằm bên trái).
export function daiMucHtml(ds, q, cu, vuaLam) {
  const x = ds.find(m => m.id === q.muc), loai = vuaLam ? '' : !cu?.n ? 'Câu mới' : dungGan(cu) ? 'Ôn lại, lần trước đúng' : 'Ôn lại, lần trước sai';
  return `<button class="md" id="mo-ml" title="Xem mục lục ôn tập"><span class="md-ten"><i class="cham" style="background:${TOC_THEO_CD[x.cd].mau}"></i><b>${x.id}</b> ${e(x.ten)}${loai ? `<small>${loai}</small>` : ''}</span>${thanh(x.dung, x.lam, x.tong)}<span class="ml-so ${vuaLam && !cu?.n ? 'nhay' : ''}">đã ôn ${x.lam}/${x.tong} câu</span>${nhan(x.tt)}</button>`;
}
export function benMucHtml(ds, id, CD) {
  const nay = ds.find(m => m.id === id);
  return `<div class="mb-dau"><b>Mục lục</b><span class="ml-so">đã ôn ${cong(ds, 'lam')}/${cong(ds, 'tong')} câu</span><button class="nho mb-dong">Đóng</button></div>${[...new Set(ds.map(x => x.cd))].map((cd, i) => { const ms = ds.filter(x => x.cd === cd);
    return `<details ${cd === nay.cd ? 'open' : ''}><summary><i class="cham" style="background:${TOC_THEO_CD[cd].mau}"></i><span>${i + 1}. ${e(CD[cd])}</span><span class="ml-so">${cong(ms, 'lam')}/${cong(ms, 'tong')}</span></summary>${ms.map(x => `<div class="mb-m ${x === nay ? 'nay' : ''}" ${x === nay ? 'aria-current="true"' : ''}><span class="tt tt-${x.tt}" title="${TT[x.tt].ten}"><i aria-label="${TT[x.tt].ten}">${TT[x.tt].dau}</i></span><span>${x.id} ${e(x.ten)}</span><span class="ml-so">${x.lam}/${x.tong}</span></div>`).join('')}</details>`; }).join('')}`;
}
// Sau một phiên: những mục vừa đụng tới đã nhích lên bao nhiêu
export function nhichHtml(truoc, sau, cacCau) {
  const dem = {}; for (const c of cacCau) dem[c.muc] = (dem[c.muc] || 0) + 1; const ds = sau.map((x, i) => [x, truoc[i]]).filter(([x]) => dem[x.id]);
  return `<h3>Ôn tới đâu</h3><table class="bang nhich"><thead><tr><th>Mục</th><th>Đã ôn</th><th>Trạng thái</th></tr></thead><tbody>${ds.map(([x, t]) => `<tr><td>${x.id} ${e(x.ten)}</td><td>${thanh(x.dung, x.lam, x.tong)}<span class="ml-so">${x.lam}/${x.tong} câu${x.lam > t.lam ? ` <b class="dung">+${x.lam - t.lam}</b>` : ''}</span></td><td>${nhan(x.tt)}${x.tt !== t.tt ? `<small class="mo">trước: ${TT[t.tt].ten.toLowerCase()}</small>` : ''}</td></tr>`).join('')}</tbody></table>`;
}
