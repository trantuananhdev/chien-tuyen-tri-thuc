// Màn "Thể lệ": giải thích đầy đủ dàn quân, cấp và roll, nâng cấp kỹ năng, tiền, mana và kỹ năng, cộng hưởng Tộc hệ.
// Mọi con số đều đọc thẳng từ luat.js nên không bao giờ lệch với luật thật đang chạy.
import { GOI_DE, THUONG_CHANG, DIEM_BAC, TEN_BAC } from './luat.js';
import { TOC, TOC_THEO, LOAI, TEN_KY, SAO, KY, O_CHO, GIA_ROLL, O_CUA, CAP_MIN, CAP_MAX, XP_MUA, GIA_XP, XP_VONG, XP_CAN, TI_LE, TI_LE_7, BAC_NHAN, BAC_POOL, MAU_BAC, QUAN_THEO_BAC, MANA, KHUON, HUONG_TOC, TEN_KN, CONG_HUONG, kyNang, moSt, KN_MAX, KN_TEN, KN_HS, KN_MANA, KN_GIA, SAO_KN, HUONG_PRO, TEN_PRO, PRO_TU, TOI_TU, THUONG, NO_TOI_DA, NO_HAT, NO_PHAO, THOI_TRAN, THOI_TRUM, GIAN, PHAN_MAU, congBac, e } from './luat.js';
import { huyHieu, bieuVai } from './bieu-tuong.js';
import { tuongHtml, ganTuong } from './tuong.js';

const TAB = [['cach', 'Cách chơi'], ['tuong', 'Tướng'], ['doi', 'Đội hình'], ['cap', 'Cấp và Roll'], ['kn', 'Nâng kỹ năng'], ['vang', 'Tiền'], ['mana', 'Mana và kỹ năng'], ['cong', 'Cộng hưởng Tộc hệ'], ['phep', 'Phép và Nộ'], ['ky', 'Kỵ Sĩ Rồng']];
const laThe = d => d.length > 2 && (/^(Bậc|Vai|Tộc|Gói|Phím)$/.test(d[0]) || d[1] === 'Tên cấp');   // bảng nhiều chữ: màn hẹp thì mỗi hàng thành một thẻ có nhãn cột
const bang = (dau, hang, lop = '') => `<div class="tl-cuon"><table class="bang tl-bang ${lop}${laThe(dau) && hang.length > 1 ? ' tl-the' : ''}${/^(Bậc|Cấp)$/.test(dau[0]) ? ' tl-bac' : ''}"><tr>${dau.map(d => `<th>${d}</th>`).join('')}</tr>${hang.map(h => `<tr>${h.map((o, i) => `<td data-l="${e(String(dau[i]))}">${o}</td>`).join('')}</tr>`).join('')}</table></div>`;
const bacH = b => `<b class="bac-chip" style="--g:${MAU_BAC[b]}">${b}</b>`;
const tenQuan = q => `${TOC_THEO[q.toc].ten} ${LOAI[q.loai].ten}`;
const quanChip = q => `<span class="tl-quan" style="--m:${TOC_THEO[q.toc].mau}">${huyHieu(q.toc)}<span>${e(tenQuan(q))}</span></span>`;
const tocChip = t => `<span class="tl-quan" style="--m:${t.mau}">${huyHieu(t.id)}<span>${t.ten}</span></span>`;
const vaiChip = v => `<span class="tl-tb">${bieuVai(v)}<b>${LOAI[v].ten}</b></span>`;
const tongXp = cap => { let t = 0; for (let c = CAP_MIN; c < cap; c++) t += XP_CAN[c]; return t; };
const capKy = Object.keys(TI_LE_7).find(c => TI_LE_7[c] > 0);
const hs = x => String(x).replace('.', ',');
const saoDau = (v, n) => hs(+(SAO[n - 1] * congBac(v, 1, n)).toFixed(1));   // sát thương theo sao của một vai
const phanM = k => `${hs(+(PHAN_MAU[k][0] * 100).toFixed(1))}% máu tối đa của quái, ${hs(+(PHAN_MAU[k][1] * 100).toFixed(1))}% của Trùm`;

const PHAN = {
  cach: () => `<h3>Một lượt chơi</h3>
    <ol class="tl-buoc"><li><b>Cày đề</b> để có vàng, phép bổ trợ và năng lượng Hóa thân. Câu càng khó, vàng càng nhiều. Chọn gói theo sức và dừng lúc nào cũng được (xem tab <b>Tiền</b>).</li>
      <li><b>Chuẩn bị đội</b>: mua quân ở cửa hàng, mua kinh nghiệm để lên cấp (cấp quyết định được ra trận bao nhiêu quân), nâng cấp kỹ năng, xếp quân sao cho đủ <b>cộng hưởng Tộc hệ</b>, chọn phép mang vào trận. Muốn biết tướng nào mạnh, có kỹ năng gì thì xem tab <b>Tướng</b>.</li>
      <li><b>Ra trận</b>: 4 vòng quái rồi Trùm. Trong trận không có câu hỏi: quân tự di chuyển, tự đánh, <b>tự tung kỹ năng khi đầy mana</b>. Bạn tung phép, tất sát và các kỹ năng Nộ.</li>
      <li><b>Thắng vòng</b> được vàng và kinh nghiệm. Vàng dùng để mua quân, mua kinh nghiệm hoặc <b>nâng cấp kỹ năng</b> (mở kỹ năng Pro).</li>
      <li>Hạ Trùm thì sang thế kỷ kế tiếp, quái và Trùm mạnh hơn, quân còn sống giữ nguyên sao và Chiến tích, cấp kỹ năng cũng giữ nguyên.</li></ol>
    <h3>Trong một trận đánh</h3>
    <ul class="tl-buoc"><li>Quân ta đứng bên trái, theo cột: <b>Đỡ đòn</b> ở trước, rồi Kỵ Sĩ và Lính, rồi <b>Tấn công</b>, <b>Hỗ trợ</b> đứng sau cùng.</li>
      <li>Mỗi quân có thanh máu (xanh lá) và <b>thanh mana (xanh dương)</b> ngay dưới đó. Thanh mana đầy thì quân tung kỹ năng của mình (xem tab <b>Mana và kỹ năng</b>).</li>
      <li>Khi vào trận sẽ hiện thông báo các <b>cộng hưởng Tộc hệ</b> đang có (xem tab <b>Cộng hưởng Tộc hệ</b>).</li>
      <li>Bạn tung <b>phép bổ trợ</b> (phím 1 2 3) và các kỹ năng <b>Nộ</b> (Q, W, R, E) (xem tab <b>Phép và Nộ</b>).</li>
      <li>Bấm <b>x2, x3, x4</b> ở góc trên bên phải để trận chạy nhanh gấp 2, 3, 4 lần, bấm <b>x1</b> để về bình thường. Tốc độ chỉ làm trận trôi nhanh hơn, không làm quân mạnh hay yếu đi.</li>
      <li>Mỗi vòng giới hạn ${THOI_TRAN} giây (Trùm ${THOI_TRUM} giây). Hết giờ thì bên nào còn nhiều máu hơn (tính theo tỉ lệ) là bên thắng.</li>
      <li>Từ giây thứ ${GIAN.tu}, <b>địch nổi giận</b>: cứ mỗi giây đánh đau thêm ${Math.round(GIAN.moiGiay * 100)}%, con số hiện cạnh đồng hồ. Đội chỉ biết cầm cự sẽ đuối dần, nên cần cả quân Đỡ đòn lẫn quân Tấn công.</li></ul>
    <p class="mo">Quái và Trùm mạnh dần theo <b>thế kỷ</b>, theo <b>vòng</b> và theo <b>cấp</b> của bạn. Phần quái mạnh thêm theo cấp ít hơn phần bạn nhận được (thêm một quân ra trận, dễ ra quân bậc cao), nên lên cấp có lợi, miễn là bạn có quân đặt vào ô mới.</p>
    <p class="mo">Quân bị hạ trong trận mất hẳn (cấp kỹ năng thì vẫn giữ, mua lại quân đó là dùng tiếp). Quân ở hàng chờ không ra trận nên không bao giờ mất.</p>`,

  tuong: tuongHtml,

  doi: () => `<h3>Bậc của quân</h3>
    <p class="mo">Ngoài sức mạnh gốc trong bảng, quân <b>Tấn công</b> bậc cao đánh đau thêm, quân <b>Hỗ trợ</b> bậc cao hoặc nhiều sao hồi máu khỏe hơn.</p>
    <p class="mo">Mỗi quân có một <b>bậc</b> (1, 2, 3, 4, 5, và bậc 7 đặc biệt). <b>Bậc chính là giá mua bằng vàng.</b> Bậc càng cao quân càng mạnh nhưng càng hiếm và đắt. Màu khung thẻ cho biết bậc.</p>
    ${bang(['Bậc', 'Giá', 'Sức mạnh gốc', 'Số bản trong kho', 'Quân thuộc bậc này'], [1, 2, 3, 4, 5, 7].map(b => [bacH(b), '🪙 ' + b, 'x' + hs(BAC_NHAN[b]), BAC_POOL[b] === 1 ? 'chỉ 1 bản' : BAC_POOL[b] + ' mỗi quân', `<span class="tl-ds">${QUAN_THEO_BAC[b].map(quanChip).join('')}</span>`]))}
    <h3>Bốn vai và tám Tộc</h3>
    <p class="mo">Mỗi quân thường là một cặp <b>Tộc x vai</b>: 8 Tộc, mỗi Tộc có đủ 4 vai, tổng cộng 32 quân. Vai quyết định cách đánh, Tộc quyết định hiệu ứng đặc biệt đi kèm kỹ năng.</p>
    ${bang(['Vai', 'Vị trí', 'Đặc điểm', 'Mana đầy'], ['do', 'binh', 'tan', 'ho', 'ky'].map(v => [vaiChip(v), { do: 'hàng đầu', binh: 'hàng giữa', tan: 'sau hàng giữa, đánh xa', ho: 'sau cùng', ky: 'hàng giữa, đánh xa' }[v], e(LOAI[v].ghi), MANA.max[v]]))}
    <h3>Sao: ghép quân</h3>
    <p class="mo">3 quân giống hệt (cùng Tộc, cùng vai, cùng sao) tự ghép thành 1 quân sao cao hơn: 2 sao mạnh x${hs(SAO[1])}, 3 sao mạnh x${hs(SAO[2])}. Vai nào sao cao thì trội hơn ở việc chính của vai đó: <b>Tấn công</b> 2 sao đánh đau x${saoDau('tan', 2)}, 3 sao x${saoDau('tan', 3)}; <b>Lính</b> x${saoDau('binh', 2)} và x${saoDau('binh', 3)}; <b>Hỗ trợ</b> hồi máu khỏe hơn hẳn. </p>
    <p class="mo"><b>Hàng chờ đầy vẫn mua được để lên sao.</b> Đang có 2 quân giống nhau thì mua thêm 1 quân; mới có 1 quân mà cửa hàng bày sẵn 2 quân đó thì một lần bấm mua luôn cả 2 (trừ tiền 2 quân). Quân mới nhập thẳng vào quân đang có nên không cần chỗ trống. Trong cửa hàng, thẻ <b>sáng viền vàng</b> là thẻ mua xong sẽ ghép lên sao.</p>
    <p class="mo">Sao ghép và bậc là hai thứ khác nhau: bậc là độ hiếm của quân, sao là số lần ghép.</p>
    <p class="mo">Có 3 cách bán: kéo quân vào cửa hàng, bấm quân rồi bấm <b>Bán</b>, hoặc bấm phím <b>E</b>. Trên điện thoại, giữ tay vào quân một chút rồi kéo. Quân bán lại được hoàn đủ vàng: <b>bậc x 3 mũ (sao − 1)</b>. Ví dụ quân bậc 3 đã ghép 2 sao bán được 9 vàng. Kho chung có số bản giới hạn, quân bạn đang giữ (kể cả đã ghép sao) được trừ khỏi kho nên cửa hàng ít ra quân đó dần.</p>
    <h3>Số quân ra trận</h3>
    <p class="mo">Số ô ra trận bằng <b>cấp</b> của bạn (từ ${CAP_MIN} đến ${CAP_MAX} quân), giống số quân tối đa trên bàn cờ của Đấu Trường Chân Lý. Hàng chờ chứa ${O_CHO} quân, quân ở đó không ra trận và không bị mất. Đổi chỗ quân bằng cách bấm quân rồi bấm ô muốn đặt.</p>
    <h3>Chỉ số theo thế kỷ và Chiến tích</h3>
    ${bang(['Thế kỷ', ...TEN_KY], [['Chỉ số quân', ...KY.map(k => 'x' + hs(k))]])}
    <p class="mo">Quân sống sót sau trận thắng được thêm <b>Chiến tích</b> (+5% máu và sát thương mỗi lần, tối đa 4 lần). Chương (Tộc) nào bạn đã trả lời ít nhất 10 câu và đúng từ 60%, 75%, 90% thì quân Tộc đó mạnh thêm 10%, 20%, 30% (độ thạo).</p>`,

  cap: () => `<h3>Lên cấp</h3>
    <p class="mo">Cấp tăng nhờ <b>kinh nghiệm (XP)</b>. Có hai nguồn: sau mỗi vòng đánh bạn nhận <b>+${XP_VONG} XP</b> (thắng hay thua đều được, rút quân thì không), và bạn có thể <b>mua XP: ${GIA_XP} vàng được ${XP_MUA} XP</b>. Lên cấp thì mở thêm 1 ô ra trận và đổi bảng tỉ lệ ra quân.</p>
    ${bang(['Cấp', 'XP để lên cấp kế', 'Tổng XP từ cấp ' + CAP_MIN, 'Ô ra trận', ...[1, 2, 3, 4, 5].map(b => 'Bậc ' + b), 'Bậc 7'],
      Object.keys(TI_LE).map(Number).map(c => [c, c < CAP_MAX ? XP_CAN[c] : 'tối đa', tongXp(c), c, ...TI_LE[c].map(p => p ? p + '%' : '–'), TI_LE_7[c] ? Math.round(TI_LE_7[c] * 100) + '%' : '–']), 'tl-nho')}
    <h3>Roll: làm mới cửa hàng</h3>
    <p class="mo">Cửa hàng có <b>${O_CUA} ô</b>. Làm mới tốn <b>${GIA_ROLL} vàng</b>. Mỗi ô ra quân theo bảng tỉ lệ ở cấp hiện tại của bạn: <b>cấp thấp chủ yếu ra quân bậc thấp, lên cấp cao mới có nhiều quân bậc 4, 5</b>. Quân bậc 7 chỉ có cơ hội xuất hiện từ cấp ${capKy}, rất hiếm.</p>
    <p class="mo">Chọn "Ưu tiên Tộc" để nhiều ô hơn ra quân của Tộc đó, dễ ghép sao và dễ bật cộng hưởng. Trên màn Chuẩn bị luôn có dòng tỉ lệ của cấp hiện tại.</p>
    <p class="mo"><b>Nên lên cấp sớm hay roll nhiều?</b> Muốn quân bậc cao thì phải lên cấp. Muốn ghép sao quân rẻ thì roll nhiều ở cấp thấp. Đây chính là lựa chọn của người chơi giỏi.</p>`,

  kn: () => {
    const g = b => n => Math.round(KN_GIA[n] * (.8 + .2 * b)), g1 = g(1), g3 = g(3), g5 = g(5), g7 = g(7), K = KHUON, ph = x => Math.round(x * 100) + '%';
    return `<h3>Nâng cấp kỹ năng</h3>
    <p class="mo">Mỗi kỹ năng (Tộc x vai: 8 x 4 = 32 kỹ năng, cộng kỹ năng của Kỵ Sĩ Rồng) có một <b>cấp kỹ năng từ 1 đến ${KN_MAX}</b>. Bấm <b>⚡ Kỹ năng</b> ở trang chính hoặc màn Chuẩn bị để nâng bằng vàng. Cấp dùng chung cho mọi quân cùng Tộc và vai, và <b>giữ nguyên</b> khi quân bị bán hay bị hạ. Phải đang có ít nhất 1 quân loại đó mới nâng được.</p>
    ${bang(['Cấp', 'Tên cấp', 'Sức mạnh kỹ năng', 'Mana để đầy', 'Giá lên cấp này (quân bậc 1 / 3 / 5 / 7)', 'Có gì mới'], [1, 2, 3, 4].map(n => [`<b>${n}</b>`, KN_TEN[n], ph(KN_HS[n]), n === 1 ? '100%' : ph(KN_MANA[n]), n === 1 ? 'có sẵn' : `🪙 ${g1(n)} / ${g3(n)} / ${g5(n)} / ${g7(n)}`, ['', 'Mạnh hơn, mana ngắn hơn', '<b>MỞ KHÓA kỹ năng Pro</b>: đổi tên, hiệu ứng Tộc mạnh hơn, thêm cơ chế theo vai', '<b>Tối thượng</b>: thêm lớp cuối, hiệu ứng đẹp và rộng hơn'][n - 1]]))}
    <p class="mo">Giá thật = giá gốc x (0,8 + 0,2 x bậc quân), nên kỹ năng của quân bậc cao đắt hơn. "Sức mạnh kỹ năng" nhân vào sát thương, mức hồi và khiên của kỹ năng. Nâng cả bốn cấp cho một kỹ năng quân bậc 1 hết ${g1(2) + g1(3) + g1(4)} vàng.</p>
    <h3>Kỹ năng Pro và Tối thượng: thêm gì theo vai</h3>
    ${bang(['Vai', 'Cấp 3 (Pro)', 'Cấp 4 (Tối thượng)'], [
      [vaiChip('binh'), `lao tiếp sang địch thứ hai (${ph(K.binh.muc[1])} sát thương)`, `lao tiếp sang địch thứ ba (${ph(K.binh.muc[2])}) và hoàn lại ${ph(K.binh.hoanToi)} mana`],
      [vaiChip('tan'), `nổ lan mạnh hơn (${ph(K.tan.lanPro)} thay vì ${ph(K.tan.lan)}), bán kính x${hs(K.tan.banPro)}; hiệu ứng Tộc áp lên mọi địch trong vùng nổ với sức đầy đủ`, `dư chấn: nổ thêm một lần ${ph(K.tan.dut)} sát thương`],
      [vaiChip('do'), `khiên dày gấp ${hs(K.do.khienPro)}, gồng giảm ${ph(K.do.giamPro)} sát thương nhận (thay vì 40%), đẩy lùi và choáng địch quanh ${hs(K.do.choangPro)} giây`, `hồi ${ph(K.do.hoiToi)} máu cho bản thân, vùng tác dụng x${hs(K.do.banToi)}`],
      [vaiChip('ho'), `hồi cho 3 đồng đội yếu nhất (${K.ho.doi.map(ph).join(', ')} mức hồi), vùng hỗ trợ x${hs(K.ho.banPro)}`, `mỗi người được thêm ${K.ho.manaToi} mana, gỡ hiệu ứng xấu và có khiên ${ph(K.ho.khienToi)} máu`],
      [vaiChip('ky'), `bán kính x${hs(K.ky.banPro)} và dư chấn ${ph(K.ky.dut)} sát thương (Long Áp Song Phun)`, `thêm dư chấn thứ hai, choáng ${hs(K.ky.choangToi)} giây`]])}
    <h3>Hiệu ứng Tộc ở cấp Pro</h3>
    ${bang(['Tộc', 'Cơ bản', 'Từ cấp 3 (Pro)'], TOC.map(t => { const a = HUONG_TOC[t.id], b = HUONG_PRO[t.id], j = o => [o.dich && 'Lên địch: ' + o.dich, o.ta && 'Lên đồng đội: ' + o.ta, o.them && 'Lên chính quân: ' + o.them].filter(Boolean).join('. '); return [tocChip(t), e(j(a)), e(j(b))]; }), 'tl-nho')}
    <h3>Tên 32 kỹ năng Pro</h3>
    ${bang(['Tộc', 'Lính thường', 'Đỡ đòn', 'Tấn công', 'Hỗ trợ'], TOC.map(t => [tocChip(t), ...['binh', 'do', 'tan', 'ho'].map(v => `${e(TEN_KN[t.id][v])} → <b>${e(TEN_PRO[t.id][v])}</b>`)]), 'tl-nho')}
    <h3>Nâng sao thì kỹ năng cũng mạnh theo</h3>
    <p class="mo">Sát thương và máu đã tăng theo sao (x${hs(SAO[1])} ở 2 sao, x${hs(SAO[2])} ở 3 sao; sát thương của Tấn công và Lính còn tăng nhiều hơn). Ngoài ra kỹ năng còn <b>to và lâu hơn</b>: quân 2 sao nhân <b>x${hs(SAO_KN[1])}</b>, quân 3 sao nhân <b>x${hs(SAO_KN[2])}</b> cho tầm tác dụng, thời lượng hiệu ứng (cháy, choáng, chậm, gồng...) và mức hồi. Hiệu ứng hình ảnh cũng lớn và sáng hơn.</p>
    <h3>Sân tập: xem kỹ năng hoạt động thế nào</h3>
    <ul class="tl-buoc"><li>Phía trên (bên trái trên màn rộng) là <b>sân tập 3D</b>: một quân tung kỹ năng lên vài bù nhìn, lặp lại mãi. Bù nhìn đứng yên cho dễ xem, trong trận thật địch di chuyển.</li>
      <li>Bấm <b>Tộc</b> rồi bấm <b>kỹ năng</b> (4 vai) để chọn. Quân bạn chưa có vẫn xem được.</li>
      <li>Bấm một <b>ô cấp</b> (1 đến 4) để <b>xem thử</b> cấp đó, kể cả cấp chưa mua: sân tập chạy đúng kỹ năng ở cấp ấy, danh sách bên dưới đổi theo.</li>
      <li>Nút <b>Sao</b> cho xem quân 1, 2, 3 sao. Nút <b>Cộng hưởng</b> (Tắt, I, II) cho xem kỹ năng khi Tộc đạt cộng hưởng. Nút <b>Phát lại</b> chạy lại từ đầu.</li>
      <li>Phần <b>Cộng hưởng</b> trong màn cho biết đội bạn đang có mấy loại quân của Tộc đó và thưởng ở từng mốc.</li></ul>
    <h3>Cộng hưởng với kỹ năng</h3>
    <p class="mo">Cộng hưởng Tộc hệ (tab <b>Cộng hưởng Tộc hệ</b>) tác động trực tiếp lên kỹ năng: Trạng Thái và Nội Năng làm kỹ năng mạnh thêm, Vận Tốc làm mana đầy nhanh, Hạt Hỗn Loạn cho sẵn mana lúc vào trận. Phép bổ trợ cùng Tộc cũng mạnh gấp 1,5 lần khi Tộc đó cộng hưởng. Cấp kỹ năng, sao và cộng hưởng <b>cộng dồn</b> với nhau: đội có Tộc cộng hưởng, quân 3 sao, kỹ năng Tối thượng là mạnh nhất.</p>`;
  },

  vang: () => `<h3>Cày đề: chọn gói theo sức, dừng lúc nào cũng được</h3>
    ${bang(['Gói', 'Độ khó', 'Các chặng', 'Đúng hết, toàn câu mới'], GOI_DE.map(g => { const nen = g.chang.reduce((a, [b, n]) => a + DIEM_BAC[b - 1] * n, 0); return [`<b>${g.ten}</b>`, g.muc, g.chang.map(([b, n]) => `${n} ${TEN_BAC[b - 1]}`).join(', '), `${nen} + thưởng ${Math.round(THUONG_CHANG[g.chang.length] * 100)}% = ${Math.round(nen * (1 + THUONG_CHANG[g.chang.length]))} vàng`]; }))}
    <p class="mo">Mỗi chặng là một mức khó. Hết chặng, game cho xem đang có bao nhiêu vàng để bạn chọn đi tiếp hay dừng. Giữa chặng cũng dừng được bằng nút <b>Dừng, nhận vàng</b>.</p>
    <p class="mo">Khi dừng, vàng tính trên <b>tổng số câu đã làm</b>: cộng vàng từng câu, rồi thêm thưởng theo số chặng đã xong: 1 chặng +${Math.round(THUONG_CHANG[1] * 100)}%, 2 chặng +${Math.round(THUONG_CHANG[2] * 100)}%, 3 chặng +${Math.round(THUONG_CHANG[3] * 100)}%, 4 chặng +${Math.round(THUONG_CHANG[4] * 100)}%. Câu đang mở mà chưa trả lời thì không tính và không bị coi là sai. Đi tiếp rồi làm sai cũng không mất vàng đã có.</p>
    <p class="mo">Ví dụ gói Vừa sức: làm đúng 4 câu Nhận biết (4 vàng) và 3 câu Thông hiểu (6 vàng) rồi dừng. Mới xong 1 chặng nên nhận 10 + 5% = 10,5 vàng. Nếu làm nốt 3 câu Thông hiểu và đúng cả, xong 2 chặng, nhận 16 + 10% = 17,6 vàng.</p>
    <p class="mo">Nhãn <b>Hợp với bạn</b> dựa vào tỉ lệ đúng của bạn: vững một mức (từ 5 lượt làm, đúng từ 65%) thì game gợi ý gói khó hơn. Gói nào cũng mở, không bị khóa.</p>
    <h3>Vàng đến từ đâu</h3>
    ${bang(['Nguồn', 'Bao nhiêu'], [['Cày đề', 'Câu đúng: Nhận biết 1, Thông hiểu 2, Vận dụng 4, Vận dụng cao 7 vàng. Nhanh hơn chuẩn +20%. Câu đã đúng rồi chỉ được 50% (đã thạo 30%).'], ['Thắng vòng thường', `${THUONG.co(1, 1)} vàng ở vòng 1, +2 mỗi vòng, +2 mỗi thế kỷ`], ['Hạ Trùm', `thưởng vòng + ${THUONG.trum(1)} vàng ở thế kỷ I, thêm 10 mỗi thế kỷ sau`], ['Thắng liên tiếp', '2 trận +1, 4 trận +2, 6 trận trở lên +3 vàng'], ['Lãi', `mỗi 10 vàng đang giữ khi kết thúc vòng được +1 vàng, tối đa +${THUONG.lai(1e9)}. Tiết kiệm có lợi`], ['Thua vòng', `vẫn nhận ${THUONG.thua} vàng, và vẫn được ${XP_VONG} XP`], ['Rút quân', 'không nhận vàng và XP']])}
    ${bang(['Thế kỷ', 'Vòng 1', 'Vòng 2', 'Vòng 3', 'Vòng 4', 'Trùm (gồm thưởng hạ Trùm)'], TEN_KY.map((t, i) => [t, ...[1, 2, 3, 4].map(v => THUONG.co(v, i + 1)), THUONG.co(5, i + 1) + THUONG.trum(i + 1)]))}
    <p class="mo">Chưa tính thưởng liên tiếp và lãi. Người mới có sẵn 14 vàng.</p>
    <h3>Vàng tiêu vào đâu</h3>
    ${bang(['Khoản chi', 'Giá'], [['Mua quân', 'đúng bằng bậc: 1 đến 5 vàng, Kỵ Sĩ Rồng 7 vàng'], ['Làm mới cửa hàng', GIA_ROLL + ' vàng'], ['Mua kinh nghiệm', `${GIA_XP} vàng được ${XP_MUA} XP`], ['Bán quân', 'được hoàn bậc x 3 mũ (sao − 1)'], ['Nâng cấp kỹ năng', 'cấp 2: 10, cấp 3: 20, cấp 4: 36 vàng, nhân hệ số bậc quân (xem tab Nâng kỹ năng)'], ['Phép', 'không tốn vàng']])}
    <p class="mo">Ví dụ: có 40 vàng, đang cấp 4 (cần 8 XP lên cấp 5). Mua 8 XP hết 8 vàng được cấp 5 và thêm 1 ô trận. Còn 32 vàng thì roll vài lần, mua quân bậc 2, bậc 3 để ghép sao.</p>`,

  mana: () => {
    const hang = v => TOC.map(t => { const k = kyNang(t.id, v); return [tocChip(t), `<b>${e(k.ten)}</b>`, e(k.mo)]; });
    return `<h3>Thanh mana</h3>
    <p class="mo">Mỗi quân ra trận có một <b>thanh mana</b> (màu xanh dương, nằm dưới thanh máu). <b>Mana đầy thì quân tự tung kỹ năng</b> thay cho một đòn đánh, rồi thanh mana về 0 và bắt đầu đầy lại. Không cần bấm gì. Quái và Trùm không có thanh mana, chúng dùng chiêu riêng của mình.</p>
    ${bang(['Quân nhận mana khi', 'Bao nhiêu'], [['Vào trận', `có sẵn ${Math.round(MANA.dau * 100)}% thanh`], ['Ra một đòn đánh (Hỗ trợ: mỗi lần hồi máu)', `+${MANA.danh} mana`], ['Bị địch đánh trúng', `+${hs(MANA.trung)} mana mỗi lần`], ['Đồng đội Hạt Hỗ trợ tung kỹ năng', '+20 mana (xem tab này, bảng Hỗ trợ)']])}
    ${bang(['Vai', ...['do', 'binh', 'tan', 'ho', 'ky'].map(v => LOAI[v].ten)], [['Mana để đầy', ...['do', 'binh', 'tan', 'ho', 'ky'].map(v => MANA.max[v])]])}
    <p class="mo">Mana nhận vào còn được <b>nhân thêm</b> nhờ cộng hưởng Tộc Vận Tốc. Cấp kỹ năng cao thì thanh mana ngắn lại (cấp 4 chỉ còn 75%), nên tung nhanh hơn. Quân bị choáng thì không đánh và không nhận mana từ đòn đánh. Quân Đỡ đòn bị đánh nhiều nên mana đầy rất nhanh. Quân Tấn công đánh đều nên tung kỹ năng khoảng 7 giây một lần.</p>
    <h3>Kỹ năng hợp với vai và Tộc</h3>
    <p class="mo">Mỗi quân có <b>một kỹ năng riêng</b>, ghép từ hai phần: <b>vai</b> quyết định kỹ năng đánh ai và đánh thế nào, <b>Tộc</b> quyết định hiệu ứng đi kèm. 4 vai x 8 Tộc ra 32 kỹ năng. Quân sao cao và quân có cộng hưởng (Trạng Thái, Nội Năng) tung kỹ năng mạnh hơn.</p>
    ${bang(['Vai', 'Kỹ năng đánh ai, đánh thế nào'], [[vaiChip('binh'), `<b>Xung phong</b>: lao vào địch gần nhất, gây ${Math.round(KHUON.binh.he * 100)}% sát thương rồi gây hiệu ứng của Tộc lên địch đó.`], [vaiChip('tan'), `<b>Chiêu</b>: gây ${Math.round(KHUON.tan.he * 100)}% sát thương lên mục tiêu và ${Math.round(KHUON.tan.he * KHUON.tan.lan * 100)}% lên địch quanh mục tiêu (bán kính ${hs(KHUON.tan.ban)}). Hiệu ứng của Tộc gây lên mục tiêu (đủ mạnh) và địch xung quanh (nhẹ hơn).`], [vaiChip('do'), `<b>Gồng áp</b>: giảm 40% sát thương nhận trong ${KHUON.do.gong} giây, có khiên ${Math.round(KHUON.do.khien * 100)}% máu, và địch trong bán kính ${hs(KHUON.do.ban)} chịu ${Math.round(KHUON.do.he * 100)}% sát thương cùng hiệu ứng của Tộc (nhẹ hơn). Dùng để kéo và khống chế địch.`], [vaiChip('ho'), `<b>Hồi khí</b>: hồi ${Math.round(KHUON.ho.hoi * 100)}% máu cho đồng đội yếu nhất, và đồng đội trong bán kính ${hs(KHUON.ho.ban)} nhận hiệu ứng "đồng đội" của Tộc.`], [vaiChip('ky'), `<b>Phun Long Áp</b>: ${Math.round(KHUON.ky.he * 100)}% sát thương cho mọi địch quanh mục tiêu và choáng 0,8 giây (xem tab Kỵ Sĩ Rồng).`]])}
    <h3>Hiệu ứng của tám Tộc</h3>
    ${bang(['Tộc', 'Lên địch (Xung phong, Tấn công, Đỡ đòn)', 'Lên đồng đội (Hỗ trợ)', 'Lên chính quân tung'], TOC.map(t => [tocChip(t), e(HUONG_TOC[t.id].dich || '—'), e(HUONG_TOC[t.id].ta || '—'), e(HUONG_TOC[t.id].them || '—')]), 'tl-nho')}
    <p class="mo">Trùm bị khống chế nhẹ hơn nhiều (choáng ngắn, không bị kéo hay đẩy).</p>
    <h3>32 kỹ năng, theo từng vai</h3>
    <h4>Lính thường</h4>${bang(['Tộc', 'Kỹ năng', 'Tác dụng'], hang('binh'), 'tl-nho')}
    <h4>Tấn công</h4>${bang(['Tộc', 'Kỹ năng', 'Tác dụng'], hang('tan'), 'tl-nho')}
    <h4>Đỡ đòn</h4>${bang(['Tộc', 'Kỹ năng', 'Tác dụng'], hang('do'), 'tl-nho')}
    <h4>Hỗ trợ</h4>${bang(['Tộc', 'Kỹ năng', 'Tác dụng'], hang('ho'), 'tl-nho')}
    <p class="mo">Tab <b>Tướng</b> cho xem kỹ năng từng quân ở mọi cấp, mọi sao, kèm số sát thương thật và nút xem trên sân tập 3D.</p>`;
  },

  cong: () => `<h3>Cộng hưởng Tộc hệ</h3>
    <p class="mo">Xếp <b>nhiều loại quân khác nhau cùng một Tộc</b> ra trận thì cả Tộc đó nhận thưởng. Giống đấu trường chân lý: càng nhiều loại, thưởng càng lớn.</p>
    <ul class="tl-buoc"><li>Mỗi Tộc đếm số <b>loại quân khác nhau</b> (Lính, Đỡ đòn, Tấn công, Hỗ trợ) của Tộc đó đang ra trận. Hai quân Tấn công cùng Tộc chỉ tính là 1 loại.</li>
      <li>Có <b>2 loại</b>: cộng hưởng <b>cấp I</b>. Có <b>4 loại</b> (đủ cả bốn vai): cộng hưởng <b>cấp II</b>, mạnh hơn nhiều (đã gồm cả thưởng cấp I, thay thế chứ không cộng dồn).</li>
      <li>Thưởng áp dụng cho <b>mọi quân của Tộc đó</b> ngay từ đầu trận, kể cả quân sao thấp. Quân gọi ra giữa trận (lính hạt nhỏ của Tộc Mol) không được tính vào số loại.</li>
      <li>Quân ở hàng chờ không được tính. Kỵ Sĩ Rồng thuộc Tộc riêng nên không tham gia cộng hưởng.</li></ul>
    ${bang(['Tộc', 'Tên cộng hưởng', 'Cấp I (2 loại)', 'Cấp II (4 loại)'], TOC.map(t => [tocChip(t), `<b>${e(CONG_HUONG[t.id].ten)}</b>`, e(moSt(CONG_HUONG[t.id].bac[0][1])), e(moSt(CONG_HUONG[t.id].bac[1][1]))]), 'tl-nho')}
    <h3>Xem cộng hưởng ở đâu</h3>
    <ul class="tl-buoc"><li>Màn <b>Chuẩn bị</b>, ngay dưới các ô ra trận: mỗi Tộc đang có quân hiện số loại đã có, cấp đang đạt và thưởng của mốc kế tiếp. Mục sáng là đã bật.</li>
      <li>Đầu mỗi trận, game báo "Cộng hưởng ..." cho từng Tộc đang bật.</li></ul>
    <h3>Cộng hưởng và phép bổ trợ</h3>
    <p class="mo">Phép bổ trợ của một Tộc được <b>cộng hưởng</b> khi Tộc đó đang đạt từ cấp I trở lên lúc bạn tung phép: phép mạnh gấp rưỡi và có hiệu ứng thêm (xem tab <b>Phép và Nộ</b>).</p>
    <h3>Cách xây đội</h3>
    <p class="mo">Dùng "Ưu tiên Tộc" ở cửa hàng để dồn vào một Tộc, hoặc chia hai Tộc mỗi Tộc 2 loại để cùng bật cấp I. Quân Đỡ đòn ở hàng đầu cùng Tộc với quân Tấn công sau lưng là mẫu cơ bản. Mỗi quân bạn mua thêm phải cân nhắc: là quân mạnh hay là mảnh ghép còn thiếu của một cộng hưởng.</p>`,

  phep: () => `<h3>Phép bổ trợ và Nộ: kỹ năng của người chơi trong trận</h3>
    <p class="mo">Khác với kỹ năng quân (tự tung khi đầy mana), đây là những gì <b>bạn bấm</b> trong trận.</p>
    ${bang(['Phím', 'Kỹ năng', 'Cần', 'Tác dụng'], [['1 2 3', 'Phép bổ trợ', 'phép trong kho (5 câu đúng cùng Tộc được 1 phép)', `đánh từ ngoài màn hình, tối đa 2 phép mỗi vòng, hồi 8 giây giữa hai phép. Trừ thêm ${phanM('phep')} (phép 1 sao, nhiều sao hơn thì trừ nhiều hơn)`], ['Q', 'Tất sát', '60 Nộ', `đạo quân đông nhất cùng ra đòn. Trừ thêm ${phanM('vua')}`], ['W', 'Cuồng Phong', NO_HAT + ' Nộ', `hất tung địch. Trừ thêm ${phanM('hat')}`], ['R', 'Pháo Chấn Khí', NO_PHAO + ' Nộ', `một tia xuyên suốt, mỗi vòng một lần. Trừ thêm ${phanM('phao')}`], ['E', 'Hóa thân', NO_TOI_DA + ' Nộ và 100 ⚡', 'Kỵ Sĩ Long Áp ra đòn tối thượng, mỗi vòng một lần']])}
    <p class="mo">Nộ là thanh chung của cả đội (khác với mana của từng quân). Nộ tăng theo thời gian và khi hạ địch hoặc mất quân, tối đa ${NO_TOI_DA}, giữ qua các vòng. Có Kỵ Sĩ ra trận thì Nộ đầy nhanh hơn 50%.</p>
    <h3>Phép của tám Tộc</h3>
    ${bang(['Tộc', 'Phép', 'Tác dụng thường', 'Khi cộng hưởng (gấp rưỡi sát thương và thêm)'], TOC.map(t => [tocChip(t), `<b>${e(t.phep)}</b>`, e(t.mt), e(t.pt)]), 'tl-nho')}`,

  ky: () => `<div class="tl-ky"><div class="tl-ky-anh" role="img" aria-label="Kỵ Sĩ Rồng"></div><div>
    <h3>Kỵ Sĩ Rồng: tướng bậc 7</h3>
    <p class="mo">Lấy ý tưởng từ bộ thiết kế <b>Hóa thân</b> của thầy: giáp ngọc lục, mũ hở mặt có kính chữ nhật, găng pít-tông, cưỡi <b>Long Xa</b>, chiếc xe rồng hai bánh chạy bằng khí nén với xi-lanh chữ V bằng thủy tinh, nhìn thấy pít-tông chạy bên trong.</p>
    ${bang(['', ''], [['Giá', '🪙 7 (bậc 7, cao nhất)'], ['Số lượng', 'chỉ có 1 bản, không ghép sao'], ['Xuất hiện', `từ cấp ${capKy}: ${Math.round(TI_LE_7[capKy] * 100)}% mỗi ô, cấp ${CAP_MAX}: ${Math.round(TI_LE_7[CAP_MAX] * 100)}%`], ['Sức mạnh', `x${hs(BAC_NHAN[7])} so với quân bậc 1, có tầm đánh xa, máu rất dày`], ['Mana', `đầy ở ${MANA.max.ky}, nhận mana như mọi quân`], ['Kỹ năng', e(kyNang('rong', 'ky').ten + ': ' + kyNang('rong', 'ky').mo)], ['Nâng cấp kỹ năng', 'như mọi kỹ năng, có cấp Pro và Tối thượng (giá nhân hệ số bậc 7)']], 'tl-doc')}
    <p class="mo">Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn, giúp bạn sớm tung được tất sát và Hóa thân. Nếu bị hạ trong trận thì mất hẳn như mọi quân khác, hãy đặt phía sau hàng Đỡ đòn.</p></div></div>`,
};

export function theLeHtml(tab = 'cach') {
  return `<main class="hop rong tl-trang ${tab === 'tuong' ? 'tl-tuong' : ''}"><h2>Thể lệ</h2><div class="tl-tab" role="tablist">${TAB.map(([k, t]) => `<button role="tab" class="nho ${k === tab ? 'chinh' : ''}" data-tl="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div><div class="tl-nd" id="tl-nd">${(PHAN[tab] || PHAN.cach)()}</div></main>`;
}
export function ganTheLe(goc, mo, moSan) { goc.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => mo(b.dataset.tl));
  const d = goc.querySelector('.tl-tab'), n = d?.querySelector('.chinh'); if (n) d.scrollLeft = n.offsetLeft - (d.clientWidth - n.offsetWidth) / 2;   // màn hẹp: dải mục cuộn ngang, mục đang xem nằm giữa
  if (goc.querySelector('.tg')) ganTuong(goc, { moSan }); }
