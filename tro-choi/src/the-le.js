// Màn "Thể lệ": giải thích đầy đủ dàn quân, cấp và roll, trang bị, tiền, mana và kỹ năng, cộng hưởng Tộc hệ.
// Mọi con số đều đọc thẳng từ luat.js nên không bao giờ lệch với luật thật đang chạy.
import { TOC, TOC_THEO, LOAI, TEN_KY, SAO, KY, O_CHO, GIA_ROLL, O_CUA, O_TB, CAP_MIN, CAP_MAX, XP_MUA, GIA_XP, XP_VONG, XP_CAN, TI_LE, TI_LE_7, BAC_NHAN, BAC_POOL, MAU_BAC, QUAN_THEO_BAC, MANA, KHUON, HUONG_TOC, TEN_KN, CONG_HUONG, kyNang, moSt, TP, TP_ID, HT, VONG_CHO, THUONG, NO_TOI_DA, NO_HAT, NO_PHAO, THOI_TRAN, THOI_TRUM, e } from './luat.js';
import { huyHieu, bieuVai, bieuTb } from './bieu-tuong.js';

const TAB = [['cach', 'Cách chơi'], ['doi', 'Đội hình'], ['cap', 'Cấp và Roll'], ['tb', 'Trang bị'], ['vang', 'Tiền'], ['mana', 'Mana và kỹ năng'], ['cong', 'Cộng hưởng Tộc hệ'], ['phep', 'Phép và Nộ'], ['ky', 'Kỵ Sĩ Rồng']];
const bang = (dau, hang, lop = '') => `<div class="tl-cuon"><table class="bang tl-bang ${lop}"><tr>${dau.map(d => `<th>${d}</th>`).join('')}</tr>${hang.map(h => `<tr>${h.map(o => `<td>${o}</td>`).join('')}</tr>`).join('')}</table></div>`;
const bacH = b => `<b class="bac-chip" style="--g:${MAU_BAC[b]}">${b}</b>`;
const tenQuan = q => `${TOC_THEO[q.toc].ten} ${LOAI[q.loai].ten}`;
const quanChip = q => `<span class="tl-quan" style="--m:${TOC_THEO[q.toc].mau}">${huyHieu(q.toc)}<span>${e(tenQuan(q))}</span></span>`;
const tocChip = t => `<span class="tl-quan" style="--m:${t.mau}">${huyHieu(t.id)}<span>${t.ten}</span></span>`;
const vaiChip = v => `<span class="tl-tb">${bieuVai(v)}<b>${LOAI[v].ten}</b></span>`;
const tongXp = cap => { let t = 0; for (let c = CAP_MIN; c < cap; c++) t += XP_CAN[c]; return t; };
const capKy = Object.keys(TI_LE_7).find(c => TI_LE_7[c] > 0);
const hs = x => String(x).replace('.', ',');

const PHAN = {
  cach: () => `<h3>Một lượt chơi</h3>
    <ol class="tl-buoc"><li><b>Cày đề</b> để có vàng, phép bổ trợ và năng lượng Hóa thân. Câu càng khó, vàng càng nhiều.</li>
      <li><b>Chuẩn bị đội</b>: mua quân ở cửa hàng, mua kinh nghiệm để lên cấp (cấp quyết định được ra trận bao nhiêu quân), lắp trang bị, xếp quân sao cho đủ <b>cộng hưởng Tộc hệ</b>, chọn phép mang vào trận.</li>
      <li><b>Ra trận</b>: 4 vòng quái rồi Trùm. Trong trận không có câu hỏi: quân tự di chuyển, tự đánh, <b>tự tung kỹ năng khi đầy mana</b>. Bạn tung phép, tất sát và các kỹ năng Nộ.</li>
      <li><b>Thắng vòng</b> được vàng và kinh nghiệm. Trước vòng 2, vòng 4 và Trùm có <b>vòng đi chợ</b>: nhận trang bị.</li>
      <li>Hạ Trùm thì sang thế kỷ kế tiếp, quái và Trùm mạnh hơn, quân còn sống giữ nguyên sao, trang bị và Chiến tích.</li></ol>
    <h3>Trong một trận đánh</h3>
    <ul class="tl-buoc"><li>Quân ta đứng bên trái, theo cột: <b>Đỡ đòn</b> ở trước, rồi Kỵ Sĩ và Lính, rồi <b>Tấn công</b>, <b>Hỗ trợ</b> đứng sau cùng.</li>
      <li>Mỗi quân có thanh máu (xanh lá) và <b>thanh mana (xanh dương)</b> ngay dưới đó. Thanh mana đầy thì quân tung kỹ năng của mình (xem tab <b>Mana và kỹ năng</b>).</li>
      <li>Khi vào trận sẽ hiện thông báo các <b>cộng hưởng Tộc hệ</b> đang có (xem tab <b>Cộng hưởng Tộc hệ</b>).</li>
      <li>Bạn tung <b>phép bổ trợ</b> (phím 1 2 3) và các kỹ năng <b>Nộ</b> (Q, W, R, E) (xem tab <b>Phép và Nộ</b>).</li>
      <li>Mỗi vòng giới hạn ${THOI_TRAN} giây (Trùm ${THOI_TRUM} giây). Hết giờ thì bên nào còn nhiều máu hơn (tính theo tỉ lệ) là bên thắng.</li></ul>
    <p class="mo">Quái và Trùm mạnh dần theo <b>thế kỷ</b>, theo <b>vòng</b> và theo <b>cấp</b> của bạn, nên lên cấp và ghép sao đều cần thiết để theo kịp.</p>
    <p class="mo">Quân bị hạ trong trận mất hẳn (trang bị trên quân đó trở về kho). Quân ở hàng chờ không ra trận nên không bao giờ mất.</p>`,

  doi: () => `<h3>Bậc của quân</h3>
    <p class="mo">Mỗi quân có một <b>bậc</b> (1, 2, 3, 4, 5, và bậc 7 đặc biệt). <b>Bậc chính là giá mua bằng vàng.</b> Bậc càng cao quân càng mạnh nhưng càng hiếm và đắt. Màu khung thẻ cho biết bậc.</p>
    ${bang(['Bậc', 'Giá', 'Sức mạnh gốc', 'Số bản trong kho', 'Quân thuộc bậc này'], [1, 2, 3, 4, 5, 7].map(b => [bacH(b), '🪙 ' + b, 'x' + hs(BAC_NHAN[b]), BAC_POOL[b] === 1 ? 'chỉ 1 bản' : BAC_POOL[b] + ' mỗi quân', `<span class="tl-ds">${QUAN_THEO_BAC[b].map(quanChip).join('')}</span>`]))}
    <h3>Bốn vai và tám Tộc</h3>
    <p class="mo">Mỗi quân thường là một cặp <b>Tộc x vai</b>: 8 Tộc, mỗi Tộc có đủ 4 vai, tổng cộng 32 quân. Vai quyết định cách đánh, Tộc quyết định hiệu ứng đặc biệt đi kèm kỹ năng.</p>
    ${bang(['Vai', 'Vị trí', 'Đặc điểm', 'Mana đầy'], ['do', 'binh', 'tan', 'ho', 'ky'].map(v => [vaiChip(v), { do: 'hàng đầu', binh: 'hàng giữa', tan: 'sau hàng giữa, đánh xa', ho: 'sau cùng', ky: 'hàng giữa, đánh xa' }[v], e(LOAI[v].ghi), MANA.max[v]]))}
    <h3>Sao: ghép quân</h3>
    <p class="mo">3 quân giống hệt (cùng Tộc, cùng vai, cùng sao) tự ghép thành 1 quân sao cao hơn: 2 sao mạnh x${hs(SAO[1])}, 3 sao mạnh x${hs(SAO[2])}. Sao ghép và bậc là hai thứ khác nhau: bậc là độ hiếm của quân, sao là số lần ghép.</p>
    <p class="mo">Quân bán lại được hoàn đủ vàng: <b>bậc x 3 mũ (sao − 1)</b>. Ví dụ quân bậc 3 đã ghép 2 sao bán được 9 vàng. Kho chung có số bản giới hạn, quân bạn đang giữ (kể cả đã ghép sao) được trừ khỏi kho nên cửa hàng ít ra quân đó dần.</p>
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

  tb: () => `<h3>Trang bị</h3>
    <p class="mo">Mỗi quân mang tối đa <b>${O_TB} trang bị</b>. Có hai loại: <b>thành phần</b> (5 món cơ bản) và <b>thành phẩm</b> (ghép từ 2 thành phần, mạnh hơn hẳn). Trang bị nằm trong <b>kho trang bị</b> ở màn Chuẩn bị.</p>
    ${bang(['Thành phần', 'Tác dụng', 'Hợp với'], TP_ID.map(id => [`<span class="tl-tb">${bieuTb(id)}<b>${TP[id].ten}</b></span>`, e(TP[id].mo), { pit: 'quân Tấn công, Lính', nhk: 'quân Tấn công, Lính', bin: 'quân Đỡ đòn', van: 'quân Đỡ đòn', acq: 'quân Hỗ trợ, quân Tấn công (mana đầy nhanh, kỹ năng tung thường xuyên)' }[id]]))}
    <p class="mo">"Hồi mana nhanh hơn" nghĩa là mọi lượng mana quân nhận được (đánh, bị đánh, hồi máu) nhân thêm theo tỉ lệ đó. Giới hạn cộng dồn: giảm sát thương nhận tối đa 60%, hồi mana nhanh hơn tối đa 65%, hút máu tối đa 50%.</p>
    <h3>Lắp, đổi và gỡ trang bị (cơ chế thông minh)</h3>
    <p class="mo">Có nhiều đường để làm một việc, chọn đường nào tiện nhất. Mọi thao tác đều <b>không mất món nào</b> và <b>hoàn tác được</b>.</p>
    ${bang(['Muốn', 'Làm thế nào'], [
      ['Lắp một món cho một quân', 'Cách nhanh nhất: bấm quân để chọn, rồi bấm món trong kho, món lắp ngay (bấm tiếp món khác để lắp thêm). Hoặc bấm món trong kho (đang cầm), rồi bấm quân. Hoặc kéo món thả lên quân.'],
      ['Biết quân nào hợp', 'Khi đang cầm một món, thẻ quân hiện nhãn: <b>★ Hợp nhất</b> (hợp vai nhất), <b>⚡ Ghép</b> (ghép được với thành phần quân đang mang), <b>⇄ Thay</b> (đã đủ 3 món, sẽ thay món kém hợp nhất), <b>Đầy</b> (không lắp được). Khi chọn một quân, nút <b>★ Lắp ...</b> lắp luôn món hợp nhất trong kho, món đó cũng có dấu ★ trong kho.'],
      ['Quân đã đủ 3 món', 'Món mới hợp hơn món kém nhất thì <b>thay luôn</b>, món bị thay về kho (hoặc về quân vừa đưa món mới sang, tức là đổi chỗ). Món mới kém hơn thì game từ chối, không làm gì cả.'],
      ['Chuyển trang bị từ quân này sang quân khác', 'Bấm quân để chọn, bấm biểu tượng trang bị trên thẻ (món sáng viền tím, đang cầm), rồi bấm quân khác. Hoặc kéo biểu tượng đó thả lên quân khác. Không cần gỡ về kho trước.'],
      ['Gỡ một món về kho', 'Bấm quân để chọn, bấm món trong dòng "Trang bị đang mang" (có chữ Gỡ ✕). Hoặc đang cầm một món từ quân thì bấm <b>Cất về kho</b>, bấm vào một món trong kho, hoặc kéo thả vào khung kho.'],
      ['Gỡ hết một quân / cả đội', 'Nút <b>Gỡ hết trang bị</b> (quân đang chọn) hoặc <b>Gỡ cả đội</b> (dưới kho).'],
      ['Lắp cho cả đội một lần', 'Nút <b>✨ Tự lắp hợp vai</b>: dàn mọi món trong kho lên đội ra trận. Món mạnh vào quân hợp nhất, ưu tiên ghép thành phần thành thành phẩm, dàn đều để không quân nào ôm hết. Món không quân nào hợp thì ở lại kho. Chỉ lắp vào chỗ trống, không gỡ món đang mang.'],
      ['Làm sai, muốn quay lại', 'Nút <b>↶ Hoàn tác</b> dưới kho: lùi từng bước các thao tác trang bị (lắp, ghép, chuyển, gỡ, tự lắp). Hoàn tác dừng lại nếu đội hình đã đổi (mua, bán, ghép sao) vì lúc đó không còn khớp.']
    ])}
    <p class="mo">Món nào hợp vai nào: Lính và Tấn công hợp Pít-tông, Nhiệt kế; Đỡ đòn hợp Bình khí, Van; Hỗ trợ hợp Ắc quy, rồi Bình khí, Van. Thành phẩm hợp khi cả hai thành phần của nó hợp.</p>
    <h3>Ghép trang bị</h3>
    <p class="mo">Bấm một thành phần trong kho: các thành phần ghép được với nó nhấp nháy vàng, và phía dưới hiện sẵn kết quả "A + B = tên thành phẩm". Bấm thành phần kia để ghép. Hoặc lắp thành phần lên quân đang mang sẵn một thành phần: hai món tự ghép thành thành phẩm (chỉ tốn 1 ô). Thành phẩm không ghép thêm được. Thứ tự không quan trọng: A + B và B + A cho cùng một thành phẩm. Hai thành phần giống nhau cũng ghép được (ví dụ Pít-tông + Pít-tông = Búa Hơi).</p>
    ${bang(['Thành phẩm', 'Ghép từ', 'Tác dụng'], Object.values(HT).map(h => [`<span class="tl-tb">${bieuTb(h.id)}<b>${h.ten}</b></span>`, h.tp.map(i => TP[i].ten).join(' + '), e(h.mo)]), 'tl-nho')}
    <h3>Nhận trang bị ở đâu: vòng đi chợ</h3>
    <p class="mo">Sau khi thắng, có 3 lần mỗi thế kỷ bạn được <b>chọn 1 trong 3 trang bị</b> ngẫu nhiên. Trang bị được chọn sao cho hợp vai các quân bạn đang có (ví dụ đội nhiều quân Đỡ đòn sẽ hay ra Bình khí và Van).</p>
    ${bang(['Đứng trước', 'Phát gì'], Object.entries(VONG_CHO).map(([v, c]) => [Number(v) === 5 ? 'Trận Trùm' : 'Vòng ' + v, e(c.mo)]))}`,

  vang: () => `<h3>Vàng đến từ đâu</h3>
    ${bang(['Nguồn', 'Bao nhiêu'], [['Cày đề', 'Câu đúng: Nhận biết 1, Thông hiểu 2, Vận dụng 4, Vận dụng cao 7 vàng. Nhanh hơn chuẩn +20%. Câu đã đúng rồi chỉ được 50% (đã thạo 30%).'], ['Thắng vòng thường', `${THUONG.co(1, 1)} vàng ở vòng 1, +2 mỗi vòng, +2 mỗi thế kỷ`], ['Hạ Trùm', `thưởng vòng + ${THUONG.trum(1)} vàng ở thế kỷ I, thêm 10 mỗi thế kỷ sau`], ['Thắng liên tiếp', '2 trận +1, 4 trận +2, 6 trận trở lên +3 vàng'], ['Lãi', `mỗi 10 vàng đang giữ khi kết thúc vòng được +1 vàng, tối đa +${THUONG.lai(1e9)}. Tiết kiệm có lợi`], ['Thua vòng', `vẫn nhận ${THUONG.thua} vàng, và vẫn được ${XP_VONG} XP`], ['Rút quân', 'không nhận vàng và XP']])}
    ${bang(['Thế kỷ', 'Vòng 1', 'Vòng 2', 'Vòng 3', 'Vòng 4', 'Trùm (gồm thưởng hạ Trùm)'], TEN_KY.map((t, i) => [t, ...[1, 2, 3, 4].map(v => THUONG.co(v, i + 1)), THUONG.co(5, i + 1) + THUONG.trum(i + 1)]))}
    <p class="mo">Chưa tính thưởng liên tiếp và lãi. Người mới có sẵn 14 vàng.</p>
    <h3>Vàng tiêu vào đâu</h3>
    ${bang(['Khoản chi', 'Giá'], [['Mua quân', 'đúng bằng bậc: 1 đến 5 vàng, Kỵ Sĩ Rồng 7 vàng'], ['Làm mới cửa hàng', GIA_ROLL + ' vàng'], ['Mua kinh nghiệm', `${GIA_XP} vàng được ${XP_MUA} XP`], ['Bán quân', 'được hoàn bậc x 3 mũ (sao − 1)'], ['Trang bị, phép', 'không tốn vàng']])}
    <p class="mo">Ví dụ: có 40 vàng, đang cấp 4 (cần 8 XP lên cấp 5). Mua 8 XP hết 8 vàng được cấp 5 và thêm 1 ô trận. Còn 32 vàng thì roll vài lần, mua quân bậc 2, bậc 3 để ghép sao.</p>`,

  mana: () => {
    const hang = v => TOC.map(t => { const k = kyNang(t.id, v); return [tocChip(t), `<b>${e(k.ten)}</b>`, e(k.mo)]; });
    return `<h3>Thanh mana</h3>
    <p class="mo">Mỗi quân ra trận có một <b>thanh mana</b> (màu xanh dương, nằm dưới thanh máu). <b>Mana đầy thì quân tự tung kỹ năng</b> thay cho một đòn đánh, rồi thanh mana về 0 và bắt đầu đầy lại. Không cần bấm gì. Quái và Trùm không có thanh mana, chúng dùng chiêu riêng của mình.</p>
    ${bang(['Quân nhận mana khi', 'Bao nhiêu'], [['Vào trận', `có sẵn ${Math.round(MANA.dau * 100)}% thanh`], ['Ra một đòn đánh (Hỗ trợ: mỗi lần hồi máu)', `+${MANA.danh} mana`], ['Bị địch đánh trúng', `+${MANA.trung} mana mỗi lần`], ['Đồng đội Hạt Hỗ trợ tung kỹ năng', '+20 mana (xem tab này, bảng Hỗ trợ)']])}
    ${bang(['Vai', ...['do', 'binh', 'tan', 'ho', 'ky'].map(v => LOAI[v].ten)], [['Mana để đầy', ...['do', 'binh', 'tan', 'ho', 'ky'].map(v => MANA.max[v])]])}
    <p class="mo">Mana nhận vào còn được <b>nhân thêm</b> nhờ trang bị hồi mana (Ắc quy và các thành phẩm ghép từ Ắc quy) và cộng hưởng Tộc Vận Tốc. Quân bị choáng thì không đánh và không nhận mana từ đòn đánh. Quân Đỡ đòn bị đánh nhiều nên mana đầy rất nhanh. Quân Tấn công đánh đều nên tung kỹ năng khoảng 7 giây một lần.</p>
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
    <p class="mo">Bấm vào một quân ở màn Chuẩn bị sẽ thấy tên và tác dụng kỹ năng của quân đó.</p>`;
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
    ${bang(['Phím', 'Kỹ năng', 'Cần', 'Tác dụng'], [['1 2 3', 'Phép bổ trợ', 'phép trong kho (5 câu đúng cùng Tộc được 1 phép)', 'đánh từ ngoài màn hình, tối đa 2 phép mỗi vòng, hồi 8 giây giữa hai phép'], ['Q', 'Tất sát', '60 Nộ', 'đạo quân đông nhất cùng ra đòn'], ['W', 'Cuồng Phong', NO_HAT + ' Nộ', 'hất tung địch'], ['R', 'Pháo Chấn Khí', NO_PHAO + ' Nộ', 'một tia xuyên suốt, mỗi vòng một lần'], ['E', 'Hóa thân', NO_TOI_DA + ' Nộ và 100 ⚡', 'Kỵ Sĩ Long Áp ra đòn tối thượng, mỗi vòng một lần']])}
    <p class="mo">Nộ là thanh chung của cả đội (khác với mana của từng quân). Nộ tăng theo thời gian và khi hạ địch hoặc mất quân, tối đa ${NO_TOI_DA}, giữ qua các vòng. Có Kỵ Sĩ ra trận thì Nộ đầy nhanh hơn 50%.</p>
    <h3>Phép của tám Tộc</h3>
    ${bang(['Tộc', 'Phép', 'Tác dụng thường', 'Khi cộng hưởng (gấp rưỡi sát thương và thêm)'], TOC.map(t => [tocChip(t), `<b>${e(t.phep)}</b>`, e(t.mt), e(t.pt)]), 'tl-nho')}`,

  ky: () => `<div class="tl-ky"><div class="tl-ky-anh" role="img" aria-label="Kỵ Sĩ Rồng"></div><div>
    <h3>Kỵ Sĩ Rồng: tướng bậc 7</h3>
    <p class="mo">Lấy ý tưởng từ bộ thiết kế <b>Hóa thân</b> của thầy: giáp ngọc lục, mũ hở mặt có kính chữ nhật, găng pít-tông, cưỡi <b>Long Xa</b>, chiếc xe rồng hai bánh chạy bằng khí nén với xi-lanh chữ V bằng thủy tinh, nhìn thấy pít-tông chạy bên trong.</p>
    ${bang(['', ''], [['Giá', '🪙 7 (bậc 7, cao nhất)'], ['Số lượng', 'chỉ có 1 bản, không ghép sao'], ['Xuất hiện', `từ cấp ${capKy}: ${Math.round(TI_LE_7[capKy] * 100)}% mỗi ô, cấp ${CAP_MAX}: ${Math.round(TI_LE_7[CAP_MAX] * 100)}%`], ['Sức mạnh', `x${hs(BAC_NHAN[7])} so với quân bậc 1, có tầm đánh xa, máu rất dày`], ['Mana', `đầy ở ${MANA.max.ky}, nhận mana như mọi quân`], ['Kỹ năng', e(kyNang('rong', 'ky').ten + ': ' + kyNang('rong', 'ky').mo)], ['Trang bị', `mang đủ ${O_TB} món như mọi quân`]], 'tl-doc')}
    <p class="mo">Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn, giúp bạn sớm tung được tất sát và Hóa thân. Nếu bị hạ trong trận thì mất hẳn như mọi quân khác, hãy lắp trang bị chắc chắn và đặt phía sau hàng Đỡ đòn.</p></div></div>`,
};

export function theLeHtml(tab = 'cach') {
  return `<main class="hop rong tl-trang"><h2>Thể lệ</h2><div class="tl-tab" role="tablist">${TAB.map(([k, t]) => `<button role="tab" class="nho ${k === tab ? 'chinh' : ''}" data-tl="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div><div class="tl-nd" id="tl-nd">${(PHAN[tab] || PHAN.cach)()}</div></main>`;
}
export function ganTheLe(goc, mo) { goc.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => mo(b.dataset.tl)); }
