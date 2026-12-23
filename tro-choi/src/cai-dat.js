// Màn đăng nhập và đăng ký, hộp Cài đặt, bảng âm thanh dùng chung (cũng nằm trong menu tạm dừng khi đánh).
import { e } from './cauhoi.js';
import { S, api, luu } from './kho.js';
import { caiDat, datCai } from './am-thanh.js';

export const ICON = {
  cuon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h11a2 2 0 0 1 2 2v1H10v11a2.5 2.5 0 0 1-5 0V6a3 3 0 0 1 3-3z"/><path d="M10 6v11a2.5 2.5 0 0 0 2.5 2.5H19a2 2 0 0 0 2-2V6"/><path d="M13 10h5M13 14h5"/></svg>',
  sach: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5v13"/></svg>',
  cup: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H4v1a4 4 0 0 0 3.2 3.9M17 5h3v1a4 4 0 0 1-3.2 3.9M12 14v4M8 21h8M10 18h4"/></svg>',
  banh: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  loa: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  loaTat: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
};

// ---------------- âm thanh ----------------
export function amThanhHtml() {
  const c = caiDat(), hang = (k, ten, mt, vk) => `<div class="am-h ${vk ? '' : 'am-1'} ${k !== 'tat' && c.tat ? 'mo-di' : ''}"><div class="am-t"><b>${ten}</b><span class="nho-chu">${mt}</span></div>${vk ? `<input type="range" min="0" max="100" value="${Math.round(c[vk] * 100)}" data-v="${vk}" aria-label="Âm lượng ${ten.toLowerCase()}">` : '<span></span>'}<button type="button" class="cong ${c[k] ? '' : 'bat'}" role="switch" aria-checked="${!c[k]}" aria-label="${ten}" data-am="${k}"><i></i></button></div>`;
  return `<div class="am-ds">${hang('tat', 'Âm thanh', 'Tắt hết khi cần yên lặng (phím M)')}${hang('nhacTat', 'Nhạc nền', 'Đổi theo từng màn và từng giai đoạn trận', 'nhac')}${hang('hieuTat', 'Hiệu ứng', 'Tiếng đánh, phép, Hóa thân…', 'hieu')}</div>`;
}
export function ganAmThanh(goc) {
  const dong = () => { const c = caiDat(); goc.querySelectorAll('[data-am]').forEach(b => { const bat = !c[b.dataset.am]; b.classList.toggle('bat', bat); b.setAttribute('aria-checked', bat); }); goc.querySelectorAll('.am-h').forEach((h, i) => h.classList.toggle('mo-di', i > 0 && c.tat)); };
  goc.querySelectorAll('[data-am]').forEach(b => b.onclick = () => { datCai(b.dataset.am, !caiDat()[b.dataset.am]); dong(); });
  goc.querySelectorAll('[data-v]').forEach(r => r.oninput = () => datCai(r.dataset.v, r.value / 100));
  addEventListener('cttt-am', dong);
}

// ---------------- đăng nhập, đăng ký ----------------
const loiMang = 'Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
const mkO = (id, nhan, nhacLai = 'current-password') => `<label>${nhan}<div class="mk"><input id="${id}" type="password" autocomplete="${nhacLai}" maxlength="72"><button type="button" class="nho hien-mk" tabindex="-1" aria-label="Hiện hoặc ẩn mật khẩu">Hiện</button></div><small class="loi-t" data-l="${id}"></small></label>`;
export function manVao(gd, { loi = '', thongBao, daVao, tab: tab0 }) {
  let tab = tab0 || (localStorage.getItem('cttt-last') ? 'dn' : 'dk');
  const ve = () => {
    const dk = tab === 'dk';
    gd.innerHTML = `<div class="hop vao-hop"><div class="vao-gt"><h1>Chiến Tuyến <br>Tri Thức</h1><p class="mo">Giải đề Vật lí 12, chương Chất khí. Giải đúng để có vàng và phép, dựng đội hình rồi hạ Trùm Bình Áp.</p></div>
      <div class="vao-f"><div class="tab-v" role="tablist"><button type="button" role="tab" aria-selected="${!dk}" class="${dk ? '' : 'dang'}" data-t="dn">Đăng nhập</button><button type="button" role="tab" aria-selected="${dk}" class="${dk ? 'dang' : ''}" data-t="dk">Tạo tài khoản</button></div>
      <form id="f" novalidate>
        <label>Tên đăng nhập<input id="tdn" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${dk ? 'Ví dụ: minhanh2009' : ''}" value="${dk ? '' : e(localStorage.getItem('cttt-last') || '')}"><small class="loi-t" data-l="tdn">${dk ? 'Chữ không dấu, số, dấu chấm hoặc gạch dưới. Không đổi được sau này.' : ''}</small></label>
        ${dk ? `<label><span>Tên hiển thị<span class="vao-gc"> (hiện trên bảng xếp hạng)</span></span><input id="ten" maxlength="20" autocomplete="nickname" placeholder="Ví dụ: Minh Anh"><small class="loi-t" data-l="ten">Có dấu, có khoảng trắng đều được. Đổi được trong Cài đặt.</small></label>` : ''}
        ${mkO('mk', 'Mật khẩu', dk ? 'new-password' : 'current-password')}${dk ? mkO('mk2', 'Nhập lại mật khẩu', 'new-password') : ''}
        <div class="loi" id="loi" role="alert">${e(loi)}</div><button class="chinh lon" id="gui" type="submit">${dk ? 'Tạo tài khoản và vào chơi' : 'Vào chơi'}</button></form>
      <p class="nho-chu">${dk ? 'Mật khẩu được mã hóa trên máy chủ, không ai đọc lại được. Bạn có thể chơi trên nhiều máy bằng cùng tài khoản.' : 'Chưa có tài khoản? Bấm "Tạo tài khoản" ở trên, chỉ mất nửa phút.'}</p></div></div>`;
    gd.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; loi = ''; ve(); });
    gd.querySelectorAll('.hien-mk').forEach(b => b.onclick = () => { const i = b.previousElementSibling, an = i.type === 'password'; gd.querySelectorAll('.mk input').forEach(x => x.type = an ? 'text' : 'password'); gd.querySelectorAll('.hien-mk').forEach(x => x.textContent = an ? 'Ẩn' : 'Hiện'); });
    const dat = (t, nd) => { const o = gd.querySelector(`[data-l="${t}"]`); if (o) { o.textContent = nd; o.classList.add('co-loi'); } const i = gd.querySelector('#' + t); i?.setAttribute('aria-invalid', 'true'); i?.focus(); };
    if (dk) { const ten = gd.querySelector('#ten'), tdn = gd.querySelector('#tdn'); let goiY = '';   // tên gợi ý tự điền từ tên đăng nhập; khi bấm vào ô này thì chọn hết để gõ đè, không bị dính chữ
      tdn.onblur = () => { if ((!ten.value || ten.value === goiY) && tdn.value) ten.value = goiY = tdn.value.replace(/[._]+/g, ' ').replace(/\b\p{L}/gu, c => c.toUpperCase()).trim().slice(0, 20); };
      ten.onfocus = () => { if (ten.value && ten.value === goiY) ten.select(); }; ten.oninput = () => { goiY = ''; }; }
    gd.querySelector('#f').onsubmit = async ev => {
      ev.preventDefault(); const tdn = gd.querySelector('#tdn').value.trim().toLowerCase(), mk = gd.querySelector('#mk').value, ten = gd.querySelector('#ten')?.value.replace(/\s+/g, ' ').trim();
      gd.querySelectorAll('.co-loi').forEach(o => o.classList.remove('co-loi')); gd.querySelector('#loi').textContent = '';
      if (!/^[a-z0-9_.]{3,20}$/.test(tdn)) return dat('tdn', 'Tên đăng nhập gồm 3 đến 20 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới');
      if (dk && (!ten || ten.length < 2)) return dat('ten', 'Tên hiển thị cần ít nhất 2 ký tự');
      if (mk.length < (dk ? 6 : 1)) return dat('mk', dk ? 'Mật khẩu cần ít nhất 6 ký tự' : 'Hãy nhập mật khẩu');
      if (dk && mk !== gd.querySelector('#mk2').value) return dat('mk2', 'Hai mật khẩu chưa giống nhau');
      const nut = gd.querySelector('#gui'); nut.disabled = true; nut.textContent = 'Đang xử lý…';
      try { const h = dk ? await api.dangKy({ tenDn: tdn, ten, matKhau: mk }) : await api.dangNhap({ tenDn: tdn, matKhau: mk }); localStorage.setItem('cttt-last', tdn); await daVao(h, dk); }
      catch (er) { nut.disabled = false; nut.textContent = dk ? 'Tạo tài khoản và vào chơi' : 'Vào chơi'; if (!er.ma) gd.querySelector('#loi').textContent = loiMang; else if (er.truong && gd.querySelector(`[data-l="${er.truong === 'tenDn' ? 'tdn' : er.truong}"]`)) dat(er.truong === 'tenDn' ? 'tdn' : er.truong, er.message); else gd.querySelector('#loi').textContent = er.message; }
    };
    gd.querySelector('#tdn').focus();
  };
  ve();
}

// ---------------- hộp cài đặt ----------------
export function moCaiDat({ thongBao, xemPhim, ra, thu, capNhatTen }) {
  if (document.getElementById('cd-hop')) return;
  const m = document.createElement('div'); m.className = 'phu'; m.id = 'cd-hop'; const s = S.s;
  m.innerHTML = `<div class="hop hop-phu cai-dat" role="dialog" aria-modal="true" aria-label="Cài đặt"><div class="cd-dau"><h2>Cài đặt</h2><button class="nho" id="dong" aria-label="Đóng">Đóng ✕</button></div>
    <h3>Âm thanh</h3>${amThanhHtml()}
    <h3>Tài khoản</h3><p class="mo">Tên đăng nhập: <b>${e(s.tenDn || '')}</b> <span class="nho-chu">(không đổi được)</span></p>
    <label>Tên hiển thị<div class="hang-nhap"><input id="ten" maxlength="20" value="${e(s.ten)}" autocomplete="nickname"><button id="luu-ten">Lưu tên</button></div><small class="loi-t" data-l="ten">Tên này hiện trên bảng xếp hạng và hồ sơ.</small></label>
    <details class="mk-hop"><summary>Đổi mật khẩu</summary>${mkO('cu', 'Mật khẩu hiện tại')}${mkO('moi', 'Mật khẩu mới (ít nhất 6 ký tự)', 'new-password')}<button id="luu-mk">Đổi mật khẩu</button><p class="nho-chu">Đổi xong, các máy khác sẽ phải đăng nhập lại.</p></details>
    <h3>Khác</h3><div class="nut-hang"><button id="phim">▶ Xem phim Hóa thân</button><button id="ra" class="nguy">Đăng xuất</button></div>
    ${thu ? '<p class="nho-chu">Chế độ thử đang bật (chỉ có ở localhost). Thêm <code>?thu=0</code> vào địa chỉ để tắt.</p>' : ''}
    <p class="nho-chu cd-chan"><a href="admin.html" target="_blank" rel="noopener">Trang quản trị</a> dành cho người điều hành lớp (cần khóa quản trị).</p></div>`;
  document.body.append(m); const q = x => m.querySelector(x), dong = () => { m.remove(); removeEventListener('keydown', esc, true); }, esc = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); dong(); } };
  addEventListener('keydown', esc, true); m.onclick = ev => { if (ev.target === m) dong(); }; q('#dong').onclick = dong; ganAmThanh(m); q('#dong').focus();
  const loi = (t, nd, bad = true) => { const o = q(`[data-l="${t}"]`); o.textContent = nd; o.classList.toggle('co-loi', bad); };
  q('#luu-ten').onclick = async () => {
    const ten = q('#ten').value.replace(/\s+/g, ' ').trim(); if (ten.length < 2) return loi('ten', 'Tên hiển thị cần ít nhất 2 ký tự'); if (ten === S.s.ten) return loi('ten', 'Đây đã là tên hiện tại của bạn', false);
    q('#luu-ten').disabled = true; try { const h = await api.doiTen(ten); S.s.ten = h.ten; S.s.hs = h; luu(); capNhatTen?.(); loi('ten', 'Đã đổi tên thành công', false); thongBao('Đã đổi tên hiển thị thành ' + h.ten, '#6ff0a4'); } catch (er) { loi('ten', er.ma ? er.message : loiMang); } q('#luu-ten').disabled = false;
  };
  q('.mk-hop').querySelectorAll('.hien-mk').forEach(b => b.onclick = () => { const an = q('#cu').type === 'password'; m.querySelectorAll('.mk input').forEach(x => x.type = an ? 'text' : 'password'); m.querySelectorAll('.hien-mk').forEach(x => x.textContent = an ? 'Ẩn' : 'Hiện'); });
  q('#luu-mk').onclick = async () => {
    if (!q('#cu').value) return loi('cu', 'Hãy nhập mật khẩu hiện tại'); if (q('#moi').value.length < 6) return loi('moi', 'Mật khẩu mới cần ít nhất 6 ký tự'); loi('cu', '', false); loi('moi', '', false);
    q('#luu-mk').disabled = true; try { await api.doiMatKhau(q('#cu').value, q('#moi').value); q('#cu').value = q('#moi').value = ''; q('.mk-hop').open = false; thongBao('Đã đổi mật khẩu', '#6ff0a4'); } catch (er) { loi(er.truong === 'moi' ? 'moi' : 'cu', er.ma ? er.message : loiMang); } q('#luu-mk').disabled = false;
  };
  q('#phim').onclick = () => { dong(); xemPhim(); }; q('#ra').onclick = () => { dong(); ra(); };
}
