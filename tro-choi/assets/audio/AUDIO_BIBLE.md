# AUDIO BIBLE: Chiến Tuyến Tri Thức

Trạng thái: **đã duyệt và làm xong cả 4 phase (2026-12-20), đã được duyệt sau khi nghe thử.** Phase 2 làm theo phương án A. Mục 11 ghi kết quả thật; chỗ nào khác kế hoạch thì theo mục 11.

## 1. Công cụ: cái gì dùng được

| Công cụ | Tình trạng | Dùng vào việc gì |
|---|---|---|
| REAPER MCP | **Không có.** Không kết nối trong phiên, REAPER cũng chưa cài trên máy | Cần phương án thay thế, xem mục 2 |
| VST (BBC SO Discover, Vital...) | **Không có.** Không có thư mục VST nào | Như trên |
| Mirli / Soundbox 0.10.0 | Đang chạy ở `127.0.0.1:17494`. MCP của nó chưa nối vào phiên, nhưng gọi thẳng API được, tính năng như nhau | SFX, bản nháp nhạc không chia lớp |
| ├ Stable Audio 3 SFX | Đã cài. Khoảng 20 đến 40 giây cho một âm | SFX |
| └ ACE-Step 1.5 | Đã cài. Khoảng 4 đến 5 phút cho 10 giây nhạc, tối đa 60 giây một bài | Nhạc sảnh, nhạc đi chợ (nếu cần) |
| Python: numpy, scipy, soundfile | Có | Ghép mẫu nhạc cụ, trộn, cắt vòng lặp, chuẩn hóa độ to |
| Ghi file vào dự án | Có | Xuất asset, manifest |

Giấy phép: ACE-Step là MIT. Stable Audio 3 SFX miễn phí thương mại khi doanh thu dưới 1 triệu USD một năm.

## 2. Phase 2 khi không có REAPER

Ba lớp Planning, Combat, Overtime phải **trùng hòa âm và trùng nhịp tuyệt đối**. AI tạo nhạc không bảo đảm được điều này, vì mỗi lần tạo là một bài khác. Phải soạn từng nốt rồi cho nhạc cụ chơi.

| | Cách làm | Được | Mất |
|---|---|---|---|
| **A (đề xuất)** | Soạn nốt bằng mã, xuất kèm file `.mid`, chơi bằng mẫu nhạc cụ thu thật VSCO 2 Community Edition (giấy phép CC0, dùng thương mại thoải mái). Phần synth (pad, arpeggio, bass) tự tổng hợp | Lớp khớp chính xác từng mẫu, sửa lại dễ, sạch bản quyền | Tải khoảng 500 đến 700 MB mẫu (chỉ lấy dây, kèn, trống, sáo, harp) |
| B | Bạn cài REAPER, một REAPER MCP và VST | Đúng brief, có project mở ra chỉnh tay | Bạn phải tự cài và tạo tài khoản lấy BBC SO Discover. REAPER dùng thử 60 ngày rồi phải mua |
| C | Dùng ACE-Step cho tất cả | Không tải thêm | Các lớp không khớp nhau, nên không chồng lớp được |

## 3. Thông số chung

- **Tông D thứ, 118 BPM, 4/4** cho mọi nhạc trong trận. 16 ô nhịp = 32,542 giây = 1.562.034 mẫu ở 48 kHz; 32 ô nhịp = 65,085 giây = 3.124.068 mẫu.
- Vòng hòa âm dùng chung (mỗi hợp âm 2 ô nhịp): `Dm | Bb | F | C | Gm | Dm | Bb | A`.
- Nối vòng: đuôi vang của ô cuối được cộng lên đầu file, không cắt ngang.
- Bản gốc `.wav` 48 kHz 16-bit ở `assets/audio/`. Game chạy trên web nên tải bản `.ogg` sinh từ bản gốc (5 bài nhạc dạng wav khoảng 60 MB, quá nặng cho điện thoại).
- Độ to của file: nhạc **-17 LUFS** (±1), SFX **-12 đến -9 LUFS**, đỉnh thật không quá -1 dBTP.
- SFX quá ngắn (dưới 0,4 giây) không đo được LUFS tích hợp đúng chuẩn, nên đo mức tức thời lớn nhất. Âm rất ngắn như `hover` có thể chạm trần -1 dBTP trước khi đạt -12; khi đó ưu tiên không vỡ tiếng.

## 4. Phân tầng to nhỏ trong game

Lỗi của bộ âm hiện tại: mọi âm to gần bằng nhau. Đo được tiếng mua quân -4,4 LUFS, to hơn cả tiếng lên 3 sao (-5,5); nhạc trận khoảng -11.

File SFX theo brief to hơn file nhạc. Nếu phát nguyên mức thì tiếng click sẽ át nhạc, nên **cột `volume` trong manifest mới quyết định độ to thật**:

| Tầng | Âm | volume | Nghe ra khoảng |
|---|---|---|---|
| 0 Gần như vô hình | hover | 0,06 | -35 LUFS |
| 1 Nhỏ | click, nhấc, đặt, tích tắc, đòn cận chiến, quân ngã | 0,12 đến 0,16 | -29 đến -27 |
| Nền | nhạc học bài / chuẩn bị / giao tranh | 0,28 / 0,35 / 0,45 | -28 / -26 / -24 |
| 2 Vừa | mua, bán, làm mới, đáp đúng, đáp sai, kỹ năng sẵn sàng | 0,20 đến 0,24 | -25 đến -23 |
| 3 Rõ | phép, kỹ năng, lên cấp, ghép phép, vào trận, 2 sao, thắng/thua vòng | 0,28 đến 0,36 | -22 đến -20 |
| 4 Sự kiện lớn | 3 sao, chiến thắng, Hóa thân, Trùm đổi thế | 0,50 đến 0,56 | -17 đến -16 |

Quy tắc khi phát:
- **Nhường chỗ:** tầng 3 hạ nhạc 3 dB, tầng 4 hạ nhạc 8 dB, rồi trả lại trong khoảng 1 giây.
- **Giới hạn số tiếng:** đòn đánh tối đa 4 tiếng cùng lúc và cách nhau ít nhất 90 ms; toàn bộ SFX tối đa 12.
- **Càng đông càng nhỏ:** nhiều đòn đánh dồn dập thì mỗi tiếng tự nhỏ đi.
- **Chống nhàm:** lệch cao độ ngẫu nhiên theo `pitch_variation`.
- Có bộ nén ở đầu ra cuối để không bao giờ vỡ tiếng.

## 5. Nhạc nền: `assets/audio/bgm/`

Tất cả `loop = true`.

| File | Dài | Nhạc cụ | Phát khi nào |
|---|---|---|---|
| `bgm_lobby_main.wav` | 32 ô | Harp, dây nền, horn xa, pad. Gần như không trống | Đăng nhập, Trang chính, Hồ sơ |
| `bgm_carousel_loop.wav` | 16 ô | Pizzicato, sáo, marimba, tiếng gõ gỗ, nhún nhảy | Game không có vòng đi chợ: dùng cho màn kết quả và Bảng xếp hạng |
| `bgm_battle_stem_planning.wav` | 32 ô | Dây rải nhẹ, pad, bass trầm. Không trống | Màn Chuẩn bị, và là lớp nền của trận |
| `bgm_battle_stem_combat.wav` | 32 ô | Trống trận, spiccato, kèn đồng, synth arpeggio | Chồng thêm khi vào trận |
| `bgm_battle_stem_overtime.wav` | 32 ô | Hi-hat móc kép, tích tắc, synth căng. Giữ 118 BPM, tăng tốc bằng nhịp chia đôi | Chồng thêm khi còn 10 giây |

Ba lớp `battle_stem` chạy đồng bộ từ cùng một thời điểm, game chỉ kéo âm lượng từng lớp lên xuống. Vì vậy vào trận và hết trận không bị đổi bài đột ngột.

**Đề xuất thêm 2 file (brief chưa có, game cần):**

| File | Dài | Lý do |
|---|---|---|
| `bgm_study_loop.wav` | 32 ô | Người chơi ở màn giải đề lâu nhất. Cần nhạc rất êm, không giai điệu nổi bật, để đọc được đề. Dùng cho Cày đề và Thi thử |
| `bgm_battle_stem_boss.wav` | 32 ô | Lớp Trùm Bình Áp: kèn trầm, gong, hợp âm tối. Âm lượng tăng theo 2 lần Trùm đổi thế |

## 6. SFX: UI và kinh tế, `assets/audio/sfx/ui/`

| File | Dài tối đa | Tầng | Lệch cao độ | Sự kiện trong game |
|---|---|---|---|---|
| `sfx_ui_click.wav` | 0,10 s | 1 | ±3% | Bấm nút |
| `sfx_ui_hover.wav` | 0,06 s | 0 | ±4% | Rê chuột lên thẻ tướng, kỹ năng |
| `sfx_ui_buy_unit.wav` | 0,6 s | 2 | ±3% | Mua quân |
| `sfx_ui_sell_unit.wav` | 0,7 s | 2 | ±3% | Bán quân |
| `sfx_ui_reroll.wav` | 0,45 s | 2 | ±4% | Làm mới cửa hàng |
| `sfx_ui_level_up_xp.wav` | 1,2 s | 3 | 0 | Game không mua kinh nghiệm: dùng khi lên hạng và sang thế kỷ mới |

## 7. SFX: gameplay, `assets/audio/sfx/gameplay/`

| File | Dài tối đa | Tầng | Lệch cao độ | Sự kiện trong game |
|---|---|---|---|---|
| `sfx_gp_unit_pickup.wav` | 0,15 s | 1 | ±5% | Chọn quân |
| `sfx_gp_unit_drop.wav` | 0,30 s | 1 | ±5% | Đặt quân vào ô |
| `sfx_gp_merge_2star.wav` | 1,5 s | 3 | 0 | Ghép lên 2 sao |
| `sfx_gp_merge_3star.wav` | 3,0 s | 4 | 0 | Ghép lên 3 sao |
| `sfx_gp_item_combine.wav` | 0,9 s | 3 | ±2% | Game không có trang bị: dùng khi 3 phép ghép thành phép sao cao hơn, và khi gắn phép |
| `sfx_gp_countdown_tick.wav` | 0,10 s | 1 | 0 | 10 giây cuối của Thi thử và trận đánh |
| `sfx_gp_round_start.wav` | 1,5 s | 3 | 0 | Vào trận |

## 8. SFX: combat và kết quả, `assets/audio/sfx/combat/`

| File | Dài tối đa | Tầng | Lệch cao độ | Sự kiện trong game |
|---|---|---|---|---|
| `sfx_cbt_hit_melee.wav` | 0,20 s | 1 | ±12% | Đòn cận chiến |
| `sfx_cbt_hit_magic.wav` | 0,60 s | 1 | ±8% | Đòn đánh xa, chiêu của quân Tấn công |
| `sfx_cbt_round_win.wav` | 2 đến 3 s | 3 | 0 | Thắng một vòng |
| `sfx_cbt_round_lose.wav` | 2 đến 3 s | 3 | 0 | Thua một vòng |
| `sfx_cbt_victory.wav` | 5 s | 4 | 0 | Hạ Trùm |
| `sfx_cbt_defeat.wav` | 5 s | 3 | 0 | Thua trận Trùm |

## 9. Âm game đang có mà brief chưa nhắc

Nếu bỏ, game sẽ im lặng ở những chỗ này. Đề xuất: Phase 3 làm mới 7 file đầu; phần còn lại giữ file cũ, chỉ chỉnh lại độ to theo mục 4.

| File | Tầng | Sự kiện | Cách làm |
|---|---|---|---|
| `sfx_gp_answer_correct.wav` | 2 | Đáp đúng (chuỗi đúng thì nốt cao dần) | Làm mới |
| `sfx_gp_answer_wrong.wav` | 2 | Đáp sai, phải nhẹ để không gây nản | Làm mới |
| `sfx_cbt_unit_death.wav` | 1 | Quân ngã | Làm mới |
| `sfx_cbt_skill_ready.wav` | 2 | Kỹ năng đủ Nộ | Làm mới |
| `sfx_cbt_skill_whirlwind.wav` | 3 | Cuồng Phong | Làm mới |
| `sfx_cbt_skill_cannon.wav` | 3 | Pháo Chấn Khí | Làm mới |
| `sfx_cbt_skill_execute.wav` | 3 | Tất sát | Làm mới |
| `sfx_cbt_spell_<toc>.wav` (8 file) | 3 | Phép của 8 Tộc | Giữ, chỉnh độ to |
| `sfx_cbt_boss_roar.wav`, `sfx_cbt_boss_phase.wav` | 3, 4 | Trùm gầm, đổi thế | Giữ, chỉnh độ to |
| `sfx_cbt_ultimate_film.wav`, `sfx_cbt_ultimate_drain.wav` | 4 | Phim Hóa thân, rút máu | Giữ (đã khớp từng cảnh phim), chỉnh độ to |

## 10. Tổng số file và cách kiểm

- Theo brief: 5 nhạc + 19 SFX = **24 file**. Đề xuất thêm: 2 nhạc + 7 SFX làm mới, 12 SFX giữ lại.
- Mỗi file kiểm tự động: đúng 48 kHz 16-bit, đúng LUFS, đỉnh không quá -1 dBTP, khoảng lặng đầu dưới 5 ms. Nhạc kiểm thêm số mẫu đúng ô nhịp và chỗ nối vòng.
- SFX do AI tạo: mỗi âm làm 2 đến 3 bản, loại bản rỗng hoặc rè bằng số đo. **Chọn bản hay nhất cần tai người**, nên có trang nghe thử để bạn chọn.
- Bộ âm cũ đã xóa ngày 2026-12-20 sau khi bộ mới được duyệt; 13 âm giữ lại có nguồn ở `tao-nhac/am-giu/`.

## 11. Kết quả thật

Khác kế hoạch:
- Cột `volume` được tính từ độ to đo được của từng file, để âm nghe ra đúng tầng. Bảng dưới thay cho bảng ở mục 4.
- Âm rất ngắn (bấm, rê chuột, nhấc, đặt, tích tắc, đòn cận chiến) không tới được -12 LUFS: chúng đã chạm trần đỉnh -1 dBTP. `volume` đã bù lại.
- Thêm `sfx_gp_merge_charge` (hai quân bay vào nhau) và giữ lại `sfx_cbt_skill_cannon_charge` (pháo dồn sức).
- Đòn cận chiến, đòn phép, quân ngã mỗi loại có 3 bản phát luân phiên.
- Sau khi thua, nhạc về lớp Chuẩn bị thay vì nhạc đi chợ vui nhộn.
- `sfx_cbt_ultimate_film` giữ 58 ms lặng đầu vì khớp theo cảnh phim.

| Tầng | Âm | File (LUFS) | volume | Nghe ra (LUFS) | Lệch cao độ |
|---|---|---|---|---|---|
| nhạc | `bgm_battle_stem_boss` | -17.0 | 0.355 | -26.0 | 0 |
| nhạc | `bgm_battle_stem_combat` | -17.0 | 0.376 | -25.5 | 0 |
| nhạc | `bgm_battle_stem_overtime` | -17.0 | 0.251 | -29.0 | 0 |
| nhạc | `bgm_battle_stem_planning` | -17.0 | 0.316 | -27.0 | 0 |
| nhạc | `bgm_carousel_loop` | -17.0 | 0.316 | -27.0 | 0 |
| nhạc | `bgm_lobby_main` | -17.0 | 0.355 | -26.0 | 0 |
| nhạc | `bgm_study_loop` | -17.0 | 0.224 | -30.0 | 0 |
| 0 | `ui_hover` | -21.6 | 0.190 | -36.0 | ±4% |
| 1 | `cbt_hit_magic` | -13.3 | 0.184 | -28.0 | ±8% |
| 1 | `cbt_hit_melee` | -15.4 | 0.262 | -27.0 | ±12% |
| 1 | `cbt_unit_death` | -10.3 | 0.147 | -27.0 | ±8% |
| 1 | `gp_countdown_tick` | -22.6 | 0.537 | -28.0 | 0 |
| 1 | `gp_unit_drop` | -16.8 | 0.277 | -28.0 | ±5% |
| 1 | `gp_unit_pickup` | -14.4 | 0.187 | -29.0 | ±5% |
| 1 | `ui_click` | -21.5 | 0.374 | -30.0 | ±3% |
| 2 | `cbt_skill_ready` | -10.1 | 0.180 | -25.0 | 0 |
| 2 | `gp_answer_correct` | -10.2 | 0.204 | -24.0 | 0 |
| 2 | `gp_answer_wrong` | -10.4 | 0.165 | -26.0 | 0 |
| 2 | `gp_merge_charge` | -10.1 | 0.180 | -25.0 | 0 |
| 2 | `ui_buy_unit` | -10.1 | 0.180 | -25.0 | 0 |
| 2 | `ui_reroll` | -10.9 | 0.175 | -26.0 | ±4% |
| 2 | `ui_sell_unit` | -10.1 | 0.180 | -25.0 | ±3% |
| 3 | `cbt_boss_roar` | -10.0 | 0.282 | -21.0 | ±4% |
| 3 | `cbt_defeat` | -10.0 | 0.282 | -21.0 | 0 |
| 3 | `cbt_round_lose` | -10.1 | 0.253 | -22.0 | 0 |
| 3 | `cbt_round_win` | -10.0 | 0.317 | -20.0 | 0 |
| 3 | `cbt_skill_cannon` | -10.1 | 0.340 | -19.5 | 0 |
| 3 | `cbt_skill_cannon_charge` | -10.0 | 0.224 | -23.0 | 0 |
| 3 | `cbt_skill_execute` | -12.4 | 0.416 | -20.0 | 0 |
| 3 | `cbt_skill_whirlwind` | -10.0 | 0.283 | -21.0 | 0 |
| 3 | `cbt_spell_cotap` | -10.0 | 0.251 | -22.0 | 0 |
| 3 | `cbt_spell_hat` | -10.0 | 0.251 | -22.0 | 0 |
| 3 | `cbt_spell_mol` | -10.0 | 0.251 | -22.0 | 0 |
| 3 | `cbt_spell_nen` | -10.1 | 0.254 | -22.0 | 0 |
| 3 | `cbt_spell_nhiet` | -10.0 | 0.251 | -22.0 | 0 |
| 3 | `cbt_spell_noinang` | -11.1 | 0.285 | -22.0 | 0 |
| 3 | `cbt_spell_tocdo` | -10.0 | 0.251 | -22.0 | 0 |
| 3 | `cbt_spell_trangthai` | -10.0 | 0.251 | -22.0 | 0 |
| 3 | `gp_item_combine` | -10.1 | 0.226 | -23.0 | ±2% |
| 3 | `gp_merge_2star` | -10.2 | 0.305 | -20.5 | 0 |
| 3 | `gp_round_start` | -10.0 | 0.282 | -21.0 | 0 |
| 3 | `ui_level_up_xp` | -10.1 | 0.286 | -21.0 | 0 |
| 4 | `cbt_boss_phase` | -10.0 | 0.398 | -18.0 | 0 |
| 4 | `cbt_ultimate_drain` | -10.0 | 0.501 | -16.0 | 0 |
| 4 | `cbt_ultimate_film` | -10.0 | 0.501 | -16.0 | 0 |
| 4 | `cbt_victory` | -10.0 | 0.447 | -17.0 | 0 |
| 4 | `gp_merge_3star` | -10.0 | 0.447 | -17.0 | 0 |

Đo trong trận Trùm thật (thanh âm lượng 70%): nhạc và đánh thường khoảng -24 LUFS, lúc to nhất -17 LUFS, đỉnh -8 dB.
