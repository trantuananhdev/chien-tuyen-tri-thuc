# CHIẾN TUYẾN TRI THỨC (tên tạm) — Thiết kế cách chơi v0.1

> **Bản cũ, chỉ để tham khảo.** Tài liệu hiện hành là `03-the-le.md`.

> Game ôn thi: **auto-battler kiểu Đấu Trường Chân Lý** (chợ tướng, ghép sao, cộng hưởng) chạy trên **chiến tuyến ngang kiểu Cuộc Chiến Xuyên Thế Kỷ** (hai căn cứ, tiến hóa qua các thế kỷ, pháo đài, chiêu chỉ huy). 800 câu hỏi từ dễ đến khó là **nguồn năng lượng của cả game**.
> Trạng thái: bản nháp để chốt. Mọi con số là điểm khởi đầu, sẽ chỉnh khi chơi thử.

---

## 1. Ý tưởng một câu

Bạn là Chỉ huy. **Mỗi câu trả lời là một quyết định chiến thuật**: trả lời đúng để chiêu mộ quân, tiến hóa thế kỷ, tung chiêu. Trả lời sai không chết, nhưng câu sai sẽ hóa thành **Bóng Sai** quay lại đánh bạn, cho tới khi bạn giải được nó.

## 2. Năm trụ cột thiết kế

1. **Câu hỏi là động cơ kinh tế, không phải cái cổng chặn.** Không có "hết câu hỏi mới được chơi tiếp". Câu hỏi nằm ở chính chỗ người chơi muốn làm việc (mua quân, tung chiêu), nên học = chơi.
2. **Người chơi tự chọn độ khó và rủi ro.** Thẻ khó thưởng nhiều, thẻ dễ thưởng ít. Chọn mức thử thách vừa sức là một kỹ năng chiến thuật và cũng là cách học hiệu quả.
3. **Sai là có ý nghĩa, không phải trừng phạt.** Sai → học → quay lại gặp trong cùng ván → sửa được. Đây là ôn tập ngắt quãng được ngụy trang thành cốt truyện.
4. **Độ khó tăng theo thế kỷ.** Thế kỷ 1 = câu dễ, thế kỷ 5 = câu khó. Cảm giác tiến hóa cũng là cảm giác học lên.
5. **Quyết định hơn phản xạ.** Chia vòng, auto-battle, không đòi tay nhanh. Áp lực thời gian chỉ ở mức vừa và có thể tắt.

---

## 3. Cấu trúc một ván (Chiến dịch)

- **25 vòng = 5 chương × 5 vòng.** Mỗi chương = một thế kỷ; vòng 5 của chương là **Vòng Thủ lĩnh (Đề thi chương)**.
- Mỗi vòng có 3 pha:

| Pha | Thời lượng | Làm gì |
|---|---|---|
| **1. Chuẩn bị** | 60–90 giây (có thể tắt đồng hồ) | Trả lời để mua quân, ôn Bóng Sai, xếp đội hình, xây pháo đài, tiến hóa |
| **2. Giao tranh** | 25–35 giây, tự đánh, tua x1/x2/x3 | Hai đội đụng nhau trên chiến tuyến, người chơi có thể tung Chiêu Chỉ huy |
| **3. Kết toán** | ~5 giây | Quân sống sót đánh vào căn cứ, tính vàng, hiện giải thích câu sai |

- Một chiến dịch đầy đủ ≈ **35–40 phút**, **khoảng 120–130 câu hỏi**. Lưu tiến độ ở cuối mỗi chương, nên có thể chơi dở và quay lại.
- **Điều kiện thắng:** phá căn cứ địch (HP địch tụt về 0). **Thua:** căn cứ mình về 0.
- Căn cứ địch **được khóa bằng Thủ lĩnh chương 5**: chưa hạ Thủ lĩnh cuối thì không thể kết thúc ván sớm. Việc này đảm bảo người chơi luôn đi hết thang độ khó, không "thắng tắt" ở thế kỷ 2.

### Các chế độ chơi

| Chế độ | Mô tả | Mục đích học |
|---|---|---|
| **Chiến dịch** | 25 vòng như trên | Ôn toàn diện, tăng dần độ khó |
| **Chiến dịch nhanh** | Chọn 1–2 thế kỷ hoặc 1–2 chủ đề, 5–10 vòng, ~10 phút | Ôn có mục tiêu, nhất là chủ đề yếu |
| **Thi thử** *(bản sau)* | 40 câu bấm giờ, không có game | Kiểm tra thật, ghi vào bản đồ tri thức |

---

## 4. Dữ liệu câu hỏi và thang độ khó

Mỗi câu có: **chủ đề** (tag), **độ khó D1–D5**, loại câu, đáp án, **lời giải thích** (bắt buộc, dùng khi trả lời sai).

- 800 câu chia thành 5 bậc D1–D5. Bạn nói "dễ đến khó" nên mình sẽ chia theo thứ tự trong file hoặc theo nhãn có sẵn; nếu chưa có nhãn, mình đề xuất chia 5 bậc theo thứ tự và cho bạn duyệt.
- **Chủ đề** sẽ trở thành **Tộc** (xem mục 6). Cần 4–6 chủ đề. Nếu đề của bạn có nhiều chương/phần, gom lại cho vừa số đó.
- Đáp án trắc nghiệm luôn **xáo thứ tự** mỗi lần hỏi, tránh học vẹt vị trí.

### Bộ câu hỏi dùng ở thế kỷ A, thẻ giá c

> **Độ khó câu = Thế kỷ + (giá thẻ − 2)**, giới hạn trong D1–D5. Giá thẻ c ∈ {1, 2, 3}.

Ví dụ thế kỷ 3: thẻ giá 1 → D2 (nhẹ hơn), giá 2 → D3 (vừa), giá 3 → D4 (thử thách, học trước). Kèm **15% câu ôn lại** lấy từ hàng đợi ôn tập (mục 9) thay vì câu mới.

---

## 5. Tài nguyên

| Tài nguyên | Kiếm từ | Dùng cho |
|---|---|---|
| **Vàng** | Thu nhập cơ bản mỗi vòng, lãi khi tiết kiệm, chuỗi thắng/thua, trả lời đúng hoàn lại 1 vàng, vòng không sai sót +2 | Mua quân, đổi thẻ, doanh trại, pháo đài |
| **Kinh nghiệm (XP)** | Mỗi câu đúng (thưởng theo độ khó), vòng hoàn hảo, hạ Thủ lĩnh; có thể mua bằng vàng (4 vàng = 4 XP) | **Tiến hóa** sang thế kỷ mới |
| **Nộ** | Chuỗi đúng liên tiếp, và khi căn cứ mất máu (cơ chế gỡ gạc) | **Chiêu Chỉ huy** |
| **Chuỗi đúng** | Số câu đúng liên tiếp | Nhân thưởng nhẹ (x1.1 / x1.2 / x1.3 ở chuỗi 3/5/8) |

Khởi đầu ván: 8 vàng. Thu nhập cơ bản: 5 vàng/vòng. Lãi: +1 vàng cho mỗi 10 vàng tích trữ, tối đa +3.

---

## 6. Quân đội (phần "Đấu Trường Chân Lý")

### 6.1 Một quân gồm 3 thuộc tính

- **Tộc = chủ đề kiến thức** (ví dụ chương/phần của đề). Quân của Tộc nào thì được mua bằng câu hỏi chủ đề đó.
- **Nghề = vai trò chiến đấu** (5 nghề):
  - **Tiền phong**: tanker đứng đầu hàng, hút đòn.
  - **Cận chiến**: sát thương cận, lao vào đội hình.
  - **Xạ thủ**: bắn xa, đứng sau.
  - **Thuật sĩ**: sát thương lan diện.
  - **Hỗ trợ**: hồi máu, khiên, buff. *Đây là chỗ đặt "support skill"*: xem mục 8.
- **Giá thẻ 1–3** = độ mạnh cơ bản và độ khó câu hỏi gắn kèm.
- **Hình ảnh (skin) theo thế kỷ**: cùng một quân, thế kỷ 1 là kiểu cổ đại, thế kỷ 5 là kiểu tương lai. Khi tiến hóa, **toàn bộ quân tự đổi skin và tăng sức mạnh**, không mất sao đã ghép.

Với 5 Tộc × 5 Nghề, bản đầu chỉ cần ~15 quân (mỗi Tộc 3 quân, ứng với 3 giá thẻ). Mở rộng sau.

### 6.2 Chợ quân và cách mua (cốt lõi)

- Chợ hiển thị **5 thẻ**. Mỗi thẻ ghi rõ: quân, Tộc, Nghề, giá vàng, **độ khó câu (số sao)**. Nội dung câu hỏi **chỉ hiện sau khi bạn chọn mua** (bạn cam kết vàng trước, như đặt cược).
- **Đổi chợ** tốn 2 vàng, ra 5 thẻ mới.
- Mua = trả vàng + **trả lời câu hỏi gắn với thẻ**:
  - **Đúng**: nhận quân đầy đủ, hoàn lại 1 vàng, +XP, tăng chuỗi.
  - **Sai**: vẫn nhận quân nhưng ở trạng thái **Tân binh** (sức mạnh −30%), không hoàn vàng, **câu hỏi vào Hầm Sai**. Xem lời giải ngay sau khi trả lời.
  - **Hết giờ** tính như sai.
- **Tân binh** trở lại sức mạnh đầy đủ khi bạn **giải đúng Bóng Sai của chính câu đó** (mục 7).
- **Cược tự tin (tùy chọn)**: bật trước khi trả lời, đúng thì thưởng x2, sai thì mất vàng thêm. Đây là bài tập hiệu chỉnh độ tự tin, đồng thời là điểm thú vị cho người chơi thích mạo hiểm.

### 6.3 Ghép sao

3 quân giống nhau → **2 sao** (x1.8 chỉ số, chiêu mạnh hơn). 3 quân 2 sao → **3 sao** (x3.2, chiêu tối thượng). Băng ghế dự bị 8 ô. Quân ghép ra chỉ giữ trạng thái Tân binh nếu **cả 3 quân gốc đều là Tân binh**; còn lại thì thành quân thường. Nên "chữa" Tân binh trước khi ghép.

### 6.4 Cộng hưởng (đội hình)

- **Cộng hưởng Tộc** (2 / 4 / 6 quân cùng Tộc ra trận): buff theo chủ đề. Khuyến khích chuyên sâu một chủ đề.
- **Cộng hưởng Nghề** (2 / 4 quân cùng Nghề): buff vai trò.
- **Đa năng**: có từ 4 Tộc khác nhau trở lên ra trận thì được thưởng nhỏ. Cân bằng giữa "chuyên sâu" và "học xen kẽ" (interleaving, tốt cho trí nhớ lâu dài).
- **Địch nhắm vào chủ đề yếu của bạn**: mỗi vòng, địch mang một **Tộc Nhiễu** là chủ đề bạn yếu nhất. Đội hình có cộng hưởng Tộc đó được **Khắc chế** (+30% sát thương lên địch). Nghĩa là muốn thắng thì phải học đúng chỗ yếu.

### 6.5 Số quân ra trận và đội hình

- Số ô ra trận: 4 ở thế kỷ 1, mỗi lần tiến hóa +1, tối đa 8. Có thể mua **Doanh trại** (8 và 12 vàng) để tăng thêm tối đa +2.
- Đội hình **3 tuyến**: Tiền, Giữa, Hậu. Xếp tanker phía trước, xạ thủ phía sau, hỗ trợ ở giữa. Đây là chỗ cho "positioning", nhưng chỉ có 3 hàng thay vì lưới, để nhẹ đầu và hợp chiến tuyến ngang.

---

## 7. Chiến trường và vòng lặp sai → ôn (phần "Cuộc Chiến Xuyên Thế Kỷ")

### 7.1 Chiến tuyến

Màn hình nhìn ngang: căn cứ mình bên trái, căn cứ địch bên phải, một đường chiến tuyến ở giữa. Hai đội tự tiến lên và đánh nhau. Khi một bên bị xóa sổ, **quân sống sót của bên thắng tiến đến đánh căn cứ**; sát thương = tổng (số sao × thế kỷ + chênh lệch) của quân còn sống. Cơ chế này giống cách sát thương người chơi được tính trong Đấu Trường Chân Lý: thắng đậm thì trừ máu nhiều. Hết thời gian mà chưa phân thắng bại: **Thủy triều Địch** (địch tăng viện) để không có thế giằng co vô hạn.

### 7.2 Pháo đài (căn cứ)

- Ô pháo đài: 1 ở thế kỷ 1, +1 mỗi khi tiến hóa ở các thế kỷ 2, 3, 4 (tối đa 4).
- Mua bằng vàng (6–12), bán lại 70%. Mỗi thế kỷ có kiểu pháo riêng (cung nỏ → pháo → tia laser).
- Vai trò: tiêu vàng khi bí kịch bản, chống đội địch lọt vào căn cứ, và **cơ chế gỡ gạc** cho người chơi đang yếu.

### 7.3 Bóng Sai và Hầm Sai

- Mọi câu sai (kể cả khi mua quân, tung chiêu, thủ lĩnh) vào **Hầm Sai**.
- Ở đầu pha Chuẩn bị của vòng sau, người chơi thấy **Bóng Sai** của các câu đó, mỗi bóng gắn một câu hỏi lại (nhẹ nhàng, **không tốn vàng, có thể xáo lại đáp án**).
  - **Giải đúng** → Bóng tan, Tân binh tương ứng khỏe lại, +XP, tăng "độ thạo" của câu.
  - **Bỏ qua / giải sai** → Bóng **nhập vào đội địch** ở vòng giao tranh: địch có thêm tinh nhuệ mang Tộc đó và gây **Lỗ hổng** (−10% sức mạnh quân cùng Tộc của bạn trong vòng đó).
- Mỗi vòng tối đa **3 Bóng** xuất hiện (tránh quá tải, tránh cảm giác bị phạt). Bóng thừa dồn sang vòng sau.
- **Tộc Nhiễu** (mục 6.4) = chủ đề có tỉ lệ thạo thấp nhất, tính từ hồ sơ lâu dài và ván hiện tại (xem Bản đồ tri thức ở mục 11).

### 7.4 Vòng Thủ lĩnh (Đề thi chương)

Vòng 5 của mỗi chương. Thủ lĩnh có **5 Khiên Đề**. Trong pha Giao tranh, hiện lần lượt **5 câu hỏi mô phỏng thi thật** (trộn câu các thế kỷ trước và thế kỷ này, ôn tổng hợp):
- Mỗi câu **đúng** → vỡ 1 khiên, quân bạn được buff.
- **Sai / hết giờ** → khiên còn lại, Thủ lĩnh được +giáp.
- Đội mạnh mà trả lời kém vẫn khó thắng, đội yếu mà trả lời tốt vẫn có cửa. Đây là chỗ **kiến thức có sức nặng ngang chiến thuật**.
- Phần thưởng hạ Thủ lĩnh: vàng, XP, **chọn 1 trong 3 Thẻ Di sản** (xem mục 10).

---

## 8. Kỹ năng hỗ trợ (support skills)

Mình hiểu "support skill" ở hai tầng, bạn xem đúng ý chưa:

**Tầng 1 — Quân Hỗ trợ trên chiến trường:** hồi máu, lập khiên, tăng tốc đánh, nạp nhanh chiêu cho đồng đội. Cộng hưởng 2 / 4 Hỗ trợ cho thêm hiệu ứng đội hình.

**Tầng 2 — Quyền Trợ giúp khi trả lời (lifeline):** mỗi quân Hỗ trợ ra trận cho **1 lượt trợ giúp mỗi vòng**, loại tùy quân:

| Trợ giúp | Tác dụng |
|---|---|
| **Loại trừ** | Bỏ 2 đáp án sai (50:50) |
| **Gợi ý** | Hiện một câu gợi ý (do bạn soạn hoặc mình sinh từ lời giải) |
| **Thêm giờ** | +10 giây |
| **Đổi đề** | Đổi sang câu khác cùng độ khó và chủ đề |

Dùng trợ giúp **giảm 50% phần thưởng XP/vàng của câu đó** (đúng thì vẫn không bị coi là sai). Nhờ vậy người yếu có đường thoát, người giỏi không cần dùng, và câu được trợ giúp vẫn được ghi nhận là "chưa thạo" để quay lại ôn.

### Chiêu Chỉ huy (đặc biệt của căn cứ, như "mưa thiên thạch")

- Chọn **1 trong 3 Chỉ huy** ở đầu ván, mỗi người có nội tại và chiêu riêng:
  - **Chiến lược gia**: chiêu *Thiên thạch* (sát thương diện rộng); nội tại +1 ô ra trận.
  - **Y sĩ / Nhà khoa học**: chiêu *Hồi quân* (hồi máu + giải hiệu ứng); nội tại +1 lượt trợ giúp mỗi vòng.
  - **Kỹ sư**: chiêu *Pháo kích* (kích hoạt toàn bộ pháo đài cùng lúc); nội tại +1 ô pháo đài, pháo rẻ hơn.
- Chiêu chạy bằng **Nộ**. Khi tung, bật **Câu Chốt** (8–12 giây):
  - **Đúng** → sức mạnh đầy đủ.
  - **Sai / hết giờ** → chỉ còn 40% sức mạnh, hoàn lại một nửa Nộ.
- Chiêu mạnh lên mỗi lần tiến hóa. Đây là chỗ người chơi **chủ động trong lúc giao tranh**, giống chiêu đặc biệt của Cuộc Chiến Xuyên Thế Kỷ.

---

## 9. Tiến hóa qua thế kỷ

- **Thanh tiến hóa** đầy bằng XP (100 / 140 / 180 / 220 cho 4 lần tiến hóa; mua thêm bằng vàng được).
- **Hạn chót:** đến đầu chương k mà chưa ở thế kỷ k thì **bị ép tiến hóa**, trạng thái **Vội vã** (−20% sức mạnh trong 2 vòng). Không thể tụt lại để cày dễ mãi.
- **Tiến hóa sớm** (tối đa vượt trước 1 thế kỷ): thưởng 5 vàng và mở sớm chợ thẻ mạnh, đổi lại câu hỏi khó hơn sớm.
- Mỗi lần tiến hóa:
  - Đổi skin quân và pháo đài, tăng chỉ số toàn đội.
  - +1 ô ra trận, +1 ô pháo đài (ở thế kỷ 2–4), tăng máu căn cứ.
  - Mở thẻ giá cao và tăng độ khó câu.
  - Chiêu Chỉ huy lên cấp.
- Địch tăng theo **số vòng**, không theo thế kỷ của bạn. Vì vậy ở lại thế kỷ thấp quá lâu thì địch sẽ ngợp; tiến hóa sớm quá thì khó nhưng mạnh. Đây là **lựa chọn chiến lược cốt lõi** giống Age of War: tiến hóa hay đầu tư thêm quân.

---

## 10. Thẻ Di sản (augment, bản 1.1)

Đầu mỗi chương (từ chương 2) và sau mỗi Thủ lĩnh, chọn **1 trong 3 Thẻ Di sản**. Vài ví dụ:
- **Học thuộc lòng**: chuỗi đúng nhân thưởng cao hơn nhưng không có lượt trợ giúp.
- **Tư duy phản biện**: câu sai đầu tiên mỗi vòng không sinh Tân binh.
- **Ôn kỹ**: Bóng Sai giải đúng còn cho +2 vàng.
- **Liều lĩnh**: thẻ giá 3 rẻ hơn 1 vàng, nhưng câu hỏi khó hơn một bậc.
Để tạo khác biệt giữa các ván và các kiểu người chơi.

---

## 11. Học tập khoa học: vì sao thiết kế này hiệu quả

| Nguyên lý học | Được cài vào đâu |
|---|---|
| **Gợi nhớ chủ động** (retrieval practice) | Mọi hành động chính đều là trả lời câu hỏi, không chỉ đọc |
| **Ôn tập ngắt quãng** (spaced repetition) | Bóng Sai quay lại trong 1–2 vòng; hàng đợi Leitner xuyên ván (bên dưới) |
| **Độ khó vừa sức** (desirable difficulty) | Người chơi tự chọn thẻ dễ/khó; thế kỷ nâng dần độ khó |
| **Học xen kẽ** (interleaving) | Thưởng Đa năng; 15% câu ôn lại; Thủ lĩnh trộn nhiều thế kỷ |
| **Phản hồi tức thì có giải thích** | Hiện lời giải ngay sau mỗi câu sai |
| **Hiệu chỉnh độ tự tin** | Cược tự tin; so sánh độ tự tin với kết quả trong báo cáo cuối ván |
| **Hạn chế đoán mò** | Trắc nghiệm xáo đáp án; đoán sai vẫn chui vào Hầm Sai nên đoán không "thắng" lâu dài; trợ giúp bị trừ thưởng |

### Hàng đợi ôn tập (Leitner 4 hộp, xuyên ván)

- Hộp 1: câu mới hoặc vừa sai. Hộp 2–3: đúng 1–2 lần. Hộp 4: **đã thạo** (đúng ở ≥2 ván khác nhau).
- Lịch quay lại: hộp 1 trong 1–2 vòng; hộp 2 ở ván sau; hộp 3 sau ~3 ván; hộp 4 thỉnh thoảng làm kiểm tra.
- Ưu tiên chọn câu: câu đến hạn ôn > câu chưa từng thấy ở đúng bậc khó > câu đã thạo.
- Dự kiến: **6–7 ván** là thấy hết 800 câu, **khoảng 20–25 ván** để phần lớn đạt Hộp 4. Ván nào cũng kiếm được tiến độ.

### Bản đồ tri thức

Màn hình sau ván hiển thị: tỉ lệ thạo theo từng **Tộc** và từng **Thế kỷ**, danh sách câu hay sai, Tộc yếu nhất. Đây chính là thứ cấp dữ liệu cho **Tộc Nhiễu** và cho chế độ Chiến dịch nhanh.

---

## 12. Cân bằng và chống lạm dụng

- **Không thể chỉ mua thẻ rẻ để né câu khó:** thế kỷ cao có thẻ giá thấp ít hơn và thu nhập cơ bản không đủ giữ nhịp; Thủ lĩnh buộc phải trả lời câu thật.
- **Không thể bỏ qua Bóng Sai:** bóng nhập vào địch và gây Lỗ hổng.
- **Không thể "gieo" ván bằng may rủi:** chợ có yếu tố ngẫu nhiên (như Đấu Trường Chân Lý) nhưng sức mạnh chính đến từ quyết định và câu trả lời.
- **Người yếu vẫn chơi được:** chợ cho thẻ dễ, trợ giúp, đồng hồ có thể tắt, pháo đài/Nộ gỡ gạc khi căn cứ mất máu, và Bóng Sai giới hạn 3 mỗi vòng.
- **Người giỏi vẫn bị thử thách:** tiến hóa sớm, thẻ giá 3, Cược tự tin, Thủ lĩnh tổng hợp.

---

## 13. Một vòng chơi mẫu (thế kỷ 2, vòng 3)

1. Đầu vòng: nhận 5 vàng + lãi 2 = 7 vàng, tổng 16. Hiện **2 Bóng Sai** từ vòng trước. Giải đúng 1 → Tân binh Xạ thủ khỏe lại. Giải sai 1 → bóng sẽ vào địch.
2. Chợ có 5 thẻ. Bạn đang gom Tộc A để đủ 4 quân. Mua thẻ Tộc A giá 2 (câu D3, hiện ra sau khi mua): đúng → nhận quân, hoàn 1 vàng.
3. Thẻ giá 3 Tộc B (câu D4) hơi liều: bật **Cược tự tin** vì bạn nhớ chương đó → đúng, thưởng gấp đôi.
4. XP đầy 90%: tiến hóa chưa? Bạn quyết định mua thêm Doanh trại thay vì mua XP.
5. Xếp tuyến: Tiền phong phía trước, Xạ thủ phía sau, Hỗ trợ ở giữa (đem lượt Loại trừ cho vòng sau).
6. Giao tranh: bạn thắng, Nộ đầy, tung **Thiên thạch**: Câu Chốt đúng → full sát thương, quét sạch hàng sau địch.
7. Kết toán: căn cứ địch mất 24 máu. Hiện giải thích 1 câu sai. Câu đó chờ ở Hầm Sai cho vòng sau.

---

## 14. Phạm vi bản đầu (MVP chơi thử được)

- 1 chiến tuyến, **1 Chỉ huy** (Chiến lược gia), **3 Tộc × 3 quân = 9 quân** (đủ 3 giá thẻ), **5 Nghề**, 2 loại pháo.
- Chợ + mua bằng câu hỏi + Tân binh + ghép sao + cộng hưởng Tộc/Nghề.
- Giao tranh tự động, căn cứ, tiến hóa 5 thế kỷ, Vòng Thủ lĩnh với 5 Khiên Đề.
- Bóng Sai + Hầm Sai + hàng đợi Leitner lưu trong trình duyệt, bản đồ tri thức đơn giản.
- 4 loại trợ giúp.
- Chạy offline bằng 1 file HTML (Canvas 2D, đồ họa đơn giản), nạp câu hỏi từ file JSON.
- **Chưa làm:** nhiều Chỉ huy, Thẻ Di sản, nhiều người chơi, thi thử, hiệu ứng đồ họa cầu kỳ.

### Mẫu dữ liệu câu hỏi cần có (để mình chuyển đổi file 800 câu)

```json
{
  "id": "Q0001",
  "topic": "ten-chu-de",
  "difficulty": 1,
  "type": "mcq",
  "question": "Nội dung câu hỏi",
  "options": ["A", "B", "C", "D"],
  "answer": 2,
  "explanation": "Vì sao đáp án đúng và vì sao các đáp án kia sai",
  "hint": "Gợi ý (không bắt buộc)"
}
```

Bạn không cần đổi file về dạng này. Gửi file thế nào cũng được, mình sẽ chuyển. Cái cần kiểm tra là: có **chủ đề** và **độ khó** chưa, có **lời giải thích** chưa. Thiếu cái nào mình đề xuất cách bổ sung.

---

## 15. Những điểm cần bạn chốt

1. **Môn/lĩnh vực của 800 câu** và có bao nhiêu chủ đề lớn (để làm Tộc).
2. **Dạng câu hỏi:** toàn trắc nghiệm 4 đáp án, hay có đúng/sai, điền số, ghép?
3. **Kênh chơi:** web một người chơi trước (đề xuất), hay cần thi đấu với bạn bè ngay?
4. **Độ dài ván:** chiến dịch 25 vòng (~40 phút) có ổn không, hay muốn ngắn hơn (15 vòng)?
5. **Hiểu "support skill"** như mục 8 (quân Hỗ trợ + quyền trợ giúp khi trả lời) có đúng ý không?
6. **Đồng hồ trả lời:** để mặc định có hay tắt? (đề xuất: có nhưng thoải mái, tắt được)
7. **Bóng Sai có nên "phạt" mạnh** (gây Lỗ hổng, như thiết kế) hay chỉ nhẹ (chỉ thêm địch)?
