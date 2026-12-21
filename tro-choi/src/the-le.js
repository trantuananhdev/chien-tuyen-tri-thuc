// Màn "Thể lệ": giải thích dàn quân, cấp và roll, trang bị, tiền và kỹ năng đi kèm từng quân.
// Mọi con số đều đọc thẳng từ luat.js nên không bao giờ lệch với luật thật đang chạy.
import { TOC, TOC_THEO, LOAI, TEN_KY, SAO, KY, O_CHO, GIA_ROLL, O_CUA, O_TB, CAP_MIN, CAP_MAX, XP_MUA, GIA_XP, XP_VONG, XP_CAN, TI_LE, TI_LE_7, BAC_NHAN, BAC_POOL, MAU_BAC, QUAN_THEO_BAC, KY_NANG, MO_CHIEU, TP, TP_ID, HT, VONG_CHO, THUONG, PHEP_CAU, NO_TOI_DA, NO_HAT, NO_PHAO, THOI_TRAN, THOI_TRUM, e } from './luat.js';
import { huyHieu, bieuVai, bieuTb } from './bieu-tuong.js';

const TAB = [['cach', 'Cách chơi'], ['doi', 'Đội hình'], ['cap', 'Cấp và Roll'], ['tb', 'Trang bị'], ['vang', 'Tiền'], ['kn', 'Kỹ năng'], ['ky', 'Kỵ Sĩ Rồng']];
const bang = (dau, hang, lop = '') => `<div class="tl-cuon"><table class="bang tl-bang ${lop}"><tr>${dau.map(d => `<th>${d}</th>`).join('')}</tr>${hang.map(h => `<tr>${h.map(o => `<td>${o}</td>`).join('')}</tr>`).join('')}</table></div>`;
const bacH = b => `<b class="bac-chip" style="--g:${MAU_BAC[b]}">${b}</b>`;
const tenQuan = q => `${TOC_THEO[q.toc].ten} ${LOAI[q.loai].ten}`;
const quanChip = q => `<span class="tl-quan" style="--m:${TOC_THEO[q.toc].mau}">${huyHieu(q.toc)}<span>${e(tenQuan(q))}</span></span>`;
const tongXp = cap => { let t = 0; for (let c = CAP_MIN; c < cap; c++) t += XP_CAN[c]; return t; };

const PHAN = {
  cach: () => `<h3>Một lượt chơi</h3>
    <ol class="tl-buoc"><li><b>Cày đề</b> để có vàng, phép bổ trợ và năng lượng Hóa thân. Câu càng khó, vàng càng nhiều.</li>
      <li><b>Chuẩn bị đội</b>: mua quân ở cửa hàng, mua kinh nghiệm để lên cấp (cấp quyết định được ra trận bao nhiêu quân), lắp trang bị.</li>
      <li><b>Ra trận</b>: 4 vòng quái rồi Trùm. Trong trận không có câu hỏi, đội tự đánh còn bạn tung phép và tất sát.</li>
      <li><b>Thắng vòng</b> được vàng và kinh nghiệm. Trước vòng 2, vòng 4 và Trùm có <b>vòng đi chợ</b>: nhận trang bị.</li>
      <li>Hạ Trùm thì sang thế kỷ kế tiếp, quái và Trùm mạnh hơn, quân còn sống giữ nguyên sao, trang bị và Chiến tích.</li></ol>
    <p class="mo">Quái và Trùm mạnh dần theo <b>thế kỷ</b>, theo <b>vòng</b> và theo <b>cấp</b> của bạn, nên lên cấp và ghép sao đều cần thiết để theo kịp.</p>
    <p class="mo">Quân bị hạ trong trận mất hẳn (trang bị trên quân đó trở về kho). Quân ở hàng chờ không ra trận nên không bao giờ mất.</p>`,

  doi: () => `<h3>Bậc của quân</h3>
    <p class="mo">Mỗi quân có một <b>bậc</b> (1, 2, 3, 4, 5, và bậc 7 đặc biệt). <b>Bậc chính là giá mua bằng vàng.</b> Bậc càng cao quân càng mạnh nhưng càng hiếm và đắt. Màu khung thẻ cho biết bậc.</p>
    ${bang(['Bậc', 'Giá', 'Sức mạnh gốc', 'Số bản trong kho', 'Quân thuộc bậc này'], [1, 2, 3, 4, 5, 7].map(b => [bacH(b), '🪙 ' + b, 'x' + BAC_NHAN[b], BAC_POOL[b] === 1 ? 'chỉ 1 bản' : BAC_POOL[b] + ' mỗi quân', `<span class="tl-ds">${QUAN_THEO_BAC[b].map(quanChip).join('')}</span>`]))}
    <h3>Sao: ghép quân</h3>
    <p class="mo">3 quân giống hệt (cùng Tộc, cùng vai, cùng sao) tự ghép thành 1 quân sao cao hơn: 2 sao mạnh x${SAO[1]}, 3 sao mạnh x${SAO[2]}. Sao ghép và bậc là hai thứ khác nhau: bậc là độ hiếm của quân, sao là số lần ghép.</p>
    <p class="mo">Quân bán lại được hoàn đủ vàng: <b>bậc x 3 mũ (sao − 1)</b>. Ví dụ quân bậc 3 đã ghép 2 sao bán được 9 vàng. Kho chung có số bản giới hạn, quân bạn đang giữ (kể cả đã ghép sao) được trừ khỏi kho nên cửa hàng ít ra quân đó dần.</p>
    <h3>Số quân ra trận</h3>
    <p class="mo">Số ô ra trận bằng <b>cấp</b> của bạn (từ ${CAP_MIN} đến ${CAP_MAX} quân), giống số quân tối đa trên bàn cờ của Đấu Trường Chân Lý. Hàng chờ chứa ${O_CHO} quân.</p>
    <h3>Chỉ số theo thế kỷ</h3>
    ${bang(['Thế kỷ', ...TEN_KY], [['Chỉ số quân', ...KY.map(k => 'x' + k)]])}`,

  cap: () => `<h3>Lên cấp</h3>
    <p class="mo">Cấp tăng nhờ <b>kinh nghiệm (XP)</b>. Có hai nguồn: sau mỗi vòng đánh bạn nhận <b>+${XP_VONG} XP</b> (thắng hay thua đều được), và bạn có thể <b>mua XP: ${GIA_XP} vàng được ${XP_MUA} XP</b>. Lên cấp thì mở thêm 1 ô ra trận và đổi bảng tỉ lệ ra quân.</p>
    ${bang(['Cấp', 'XP để lên cấp kế', 'Tổng XP từ cấp ' + CAP_MIN, 'Ô ra trận', ...[1, 2, 3, 4, 5].map(b => 'Bậc ' + b), 'Bậc 7'],
      Object.keys(TI_LE).map(Number).map(c => [c, c < CAP_MAX ? XP_CAN[c] : 'tối đa', tongXp(c), c, ...TI_LE[c].map(p => p ? p + '%' : '–'), TI_LE_7[c] ? Math.round(TI_LE_7[c] * 100) + '%' : '–']), 'tl-nho')}
    <h3>Roll: làm mới cửa hàng</h3>
    <p class="mo">Cửa hàng có <b>${O_CUA} ô</b>. Làm mới tốn <b>${GIA_ROLL} vàng</b>. Mỗi ô ra quân theo bảng tỉ lệ ở cấp hiện tại của bạn: <b>cấp thấp chủ yếu ra quân bậc thấp, lên cấp cao mới có nhiều quân bậc 4, 5</b>. Quân bậc 7 chỉ có cơ hội xuất hiện từ cấp ${Object.keys(TI_LE_7).find(c => TI_LE_7[c] > 0)}, rất hiếm.</p>
    <p class="mo">Chọn "Ưu tiên Tộc" để nhiều ô hơn ra quân của Tộc đó, dễ ghép sao và bật cộng hưởng. Trên màn Chuẩn bị luôn có dòng tỉ lệ của cấp hiện tại.</p>
    <p class="mo"><b>Nên lên cấp sớm hay roll nhiều?</b> Muốn quân bậc cao thì phải lên cấp. Muốn ghép sao quân rẻ thì roll nhiều ở cấp thấp. Đây chính là lựa chọn của người chơi giỏi.</p>`,

  tb: () => `<h3>Trang bị</h3>
    <p class="mo">Mỗi quân mang tối đa <b>${O_TB} trang bị</b>. Có hai loại: <b>thành phần</b> (5 món cơ bản) và <b>thành phẩm</b> (ghép từ 2 thành phần, mạnh hơn hẳn). Trang bị nằm trong <b>kho trang bị</b> ở màn Chuẩn bị.</p>
    ${bang(['Thành phần', 'Tác dụng', 'Hợp với'], TP_ID.map(id => [`<span class="tl-tb">${bieuTb(id)}<b>${TP[id].ten}</b></span>`, e(TP[id].mo), { pit: 'quân Tấn công, Lính', nhk: 'quân Tấn công, Lính', bin: 'quân Đỡ đòn', van: 'quân Đỡ đòn', acq: 'quân Hỗ trợ, quân dùng chiêu' }[id]]))}
    <h3>Ghép trang bị</h3>
    <p class="mo">Bấm một thành phần trong kho rồi bấm thành phần khác để ghép. Hoặc lắp thành phần lên quân đang mang sẵn một thành phần: hai món tự ghép thành thành phẩm (chỉ tốn 1 ô).</p>
    ${bang(['Thành phẩm', 'Ghép từ', 'Tác dụng'], Object.values(HT).map(h => [`<span class="tl-tb">${bieuTb(h.id)}<b>${h.ten}</b></span>`, h.tp.map(i => TP[i].ten).join(' + '), e(h.mo)]), 'tl-nho')}
    <h3>Nhận trang bị ở đâu: vòng đi chợ</h3>
    <p class="mo">Sau khi thắng, có 3 lần mỗi thế kỷ bạn được <b>chọn 1 trong 3 trang bị</b> ngẫu nhiên. Trang bị được chọn sao cho hợp vai các quân bạn đang có (ví dụ đội nhiều quân Đỡ đòn sẽ hay ra Bình khí và Van).</p>
    ${bang(['Đứng trước', 'Phát gì'], Object.entries(VONG_CHO).map(([v, c]) => [Number(v) === 5 ? 'Trận Trùm' : 'Vòng ' + v, e(c.mo)]))}
    <p class="mo">Quân bị hạ, bị bán hoặc bị gộp khi ghép sao thì trang bị trở về kho, không mất.</p>`,

  vang: () => `<h3>Vàng đến từ đâu</h3>
    ${bang(['Nguồn', 'Bao nhiêu'], [['Cày đề', 'Câu đúng: Nhận biết 1, Thông hiểu 2, Vận dụng 4, Vận dụng cao 7 vàng. Nhanh hơn chuẩn +20%. Câu đã đúng rồi chỉ được 50% (đã thạo 30%).'], ['Thắng vòng thường', `${THUONG.co(1, 1)} vàng ở vòng 1, +2 mỗi vòng, +2 mỗi thế kỷ`], ['Hạ Trùm', `thưởng vòng + ${THUONG.trum(1)} vàng ở thế kỷ I, thêm 10 mỗi thế kỷ sau`], ['Thắng liên tiếp', '2 trận +1, 4 trận +2, 6 trận trở lên +3 vàng'], ['Lãi', `mỗi 10 vàng đang giữ khi kết thúc vòng được +1 vàng, tối đa +${THUONG.lai(1e9)}. Tiết kiệm có lợi`], ['Thua vòng', `vẫn nhận ${THUONG.thua} vàng, và vẫn được ${XP_VONG} XP`]])}
    ${bang(['Thế kỷ', 'Vòng 1', 'Vòng 2', 'Vòng 3', 'Vòng 4', 'Trùm (gồm thưởng hạ Trùm)'], TEN_KY.map((t, i) => [t, ...[1, 2, 3, 4].map(v => THUONG.co(v, i + 1)), THUONG.co(5, i + 1) + THUONG.trum(i + 1)]))}
    <p class="mo">Chưa tính thưởng liên tiếp và lãi. Người mới có sẵn 14 vàng.</p>
    <h3>Vàng tiêu vào đâu</h3>
    ${bang(['Khoản chi', 'Giá'], [['Mua quân', 'đúng bằng bậc: 1 đến 5 vàng, Kỵ Sĩ Rồng 7 vàng'], ['Làm mới cửa hàng', GIA_ROLL + ' vàng'], ['Mua kinh nghiệm', `${GIA_XP} vàng được ${XP_MUA} XP`], ['Bán quân', 'được hoàn bậc x 3 mũ (sao − 1)'], ['Trang bị, phép', 'không tốn vàng']])}
    <p class="mo">Ví dụ: có 40 vàng, đang cấp 4 (cần 8 XP lên cấp 5). Mua 8 XP hết 8 vàng được cấp 5 và thêm 1 ô trận. Còn 32 vàng thì roll vài lần, mua quân bậc 2, bậc 3 để ghép sao.</p>`,

  kn: () => `<h3>Kỹ năng theo vai (tự động, không cần bấm)</h3>
    ${bang(['Vai', 'Kỹ năng', 'Tác dụng'], ['do', 'binh', 'tan', 'ho', 'ky'].map(v => [`<span class="tl-tb">${bieuVai(v)}<b>${LOAI[v].ten}</b></span>`, KY_NANG[v].ten, e(KY_NANG[v].mo)]))}
    <h3>Chiêu của 8 Tộc</h3>
    <p class="mo">Quân <b>Tấn công</b> của Tộc nào thì tung chiêu của Tộc đó. Khi có từ 2 loại quân cùng Tộc ra trận thì phép bổ trợ của Tộc được <b>cộng hưởng</b> (mạnh gấp rưỡi và có hiệu ứng thêm).</p>
    ${bang(['Tộc', 'Chiêu của quân Tấn công', 'Phép bổ trợ', 'Cộng hưởng'], TOC.map(t => [`<span class="tl-quan" style="--m:${t.mau}">${huyHieu(t.id)}<span>${t.ten}</span></span>`, `${t.chieu}: ${MO_CHIEU[t.id] || t.mt}`, t.phep, e(t.pt)]), 'tl-nho')}
    <h3>Kỹ năng của người chơi trong trận</h3>
    ${bang(['Phím', 'Kỹ năng', 'Cần', 'Tác dụng'], [['1 2 3', 'Phép bổ trợ', 'phép trong kho (5 câu đúng cùng Tộc được 1 phép)', 'đánh từ ngoài màn hình, tối đa 2 phép mỗi vòng'], ['Q', 'Tất sát', '60 Nộ', 'đạo quân đông nhất cùng ra đòn'], ['W', 'Cuồng Phong', NO_HAT + ' Nộ', 'hất tung địch'], ['R', 'Pháo Chấn Khí', NO_PHAO + ' Nộ', 'một tia xuyên suốt, mỗi vòng một lần'], ['E', 'Hóa thân', NO_TOI_DA + ' Nộ và 100 ⚡', 'Kỵ Sĩ Long Áp ra đòn tối thượng']])}
    <p class="mo">Nộ tăng theo thời gian và khi hạ địch hoặc mất quân, tối đa ${NO_TOI_DA}, giữ qua các vòng. Mỗi vòng giới hạn ${THOI_TRAN} giây (Trùm ${THOI_TRUM} giây).</p>`,

  ky: () => `<div class="tl-ky"><div class="tl-ky-anh" role="img" aria-label="Kỵ Sĩ Rồng"></div><div>
    <h3>Kỵ Sĩ Rồng: tướng bậc 7</h3>
    <p class="mo">Lấy ý tưởng từ bộ thiết kế <b>Hóa thân</b> của thầy: giáp ngọc lục, mũ hở mặt có kính chữ nhật, găng pít-tông, cưỡi <b>Long Xa</b>, chiếc xe rồng hai bánh chạy bằng khí nén với xi-lanh chữ V bằng thủy tinh, nhìn thấy pít-tông chạy bên trong.</p>
    ${bang(['', ''], [['Giá', '🪙 7 (bậc 7, cao nhất)'], ['Số lượng', 'chỉ có 1 bản, không ghép sao'], ['Xuất hiện', `từ cấp ${Object.keys(TI_LE_7).find(c => TI_LE_7[c] > 0)}: ${Math.round(TI_LE_7[Object.keys(TI_LE_7).find(c => TI_LE_7[c] > 0)] * 100)}% mỗi ô, cấp ${CAP_MAX}: ${Math.round(TI_LE_7[CAP_MAX] * 100)}%`], ['Sức mạnh', `x${BAC_NHAN[7]} so với quân bậc 1, có tầm đánh xa, máu rất dày`], ['Kỹ năng', e(KY_NANG.ky.ten + ': ' + KY_NANG.ky.mo)], ['Trang bị', `mang đủ ${O_TB} món như mọi quân`]], 'tl-doc')}
    <p class="mo">Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn, giúp bạn sớm tung được tất sát và Hóa thân. Nếu bị hạ trong trận thì mất hẳn như mọi quân khác, hãy lắp trang bị chắc chắn và đặt phía sau hàng Đỡ đòn.</p></div></div>`,
};

export function theLeHtml(tab = 'cach') {
  return `<main class="hop rong tl-trang"><h2>Thể lệ</h2><div class="tl-tab" role="tablist">${TAB.map(([k, t]) => `<button role="tab" class="nho ${k === tab ? 'chinh' : ''}" data-tl="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div><div class="tl-nd" id="tl-nd">${PHAN[tab]()}</div></main>`;
}
export function ganTheLe(goc, mo) { goc.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => mo(b.dataset.tl)); }
