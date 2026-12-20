# AUDIO BIBLE: Chiến Tuyến Tri Thức (bản 1.6)

Trạng thái: làm lại ngày 2026-12-20 bằng **nhạc và hiệu ứng do người làm, giấy phép CC0**, thay bộ tự soạn 1.5. Nguồn từng file: `NGUON.md`. Bản 1.5 xem lại được ở thẻ git `v1.5.1`.

## 1. Nhạc theo màn

| Màn | Bài | Cách phát | Nghe ra |
|---|---|---|---|
| Đăng nhập, Trang chính, Hồ sơ | The Old Tower Inn | lặp 50 giây, quay lại thì chạy tiếp | -26 LUFS |
| Cày đề, Thi thử | Exploration | mở đầu 46 giây rồi lặp 78,5 giây; bớt dải cao cho dịu | -30 |
| Chuẩn bị | Market Day | lặp 65 giây, vòng sau chạy tiếp chỗ đang dở | -28 |
| Giao tranh | Medieval Battle | mở đầu 17 giây rồi lặp 22 ô nhịp (50,3 giây, 105 BPM) | -25,5 |
| 10 giây cuối | vẫn bài giao tranh | nhanh lên 6%, không đổi bài | -25,5 |
| Trùm thế 1 | Battle Theme A | mở đầu 29 giây rồi lặp 32 ô nhịp (52,6 giây, 146 BPM) | -25 |
| Trùm thế 2, thế 3 | Boss Battle Music | lặp 123 giây; thế 3 nhanh lên 5% | -24,5 |
| Kết quả thắng, Xếp hạng | Rejoicing | lặp 42 giây | -27 |
| Kèn hạ Trùm / thắng vòng | Victory Theme | câu mở đầu 6,6 giây / câu kết 4,5 giây | -17 / -20 |
| Thua Trùm / thua vòng | Defeat Theme | 8,6 giây / 4,1 giây đầu | -21 / -22 |
| Âm nền sân (Chuẩn bị, Giao tranh) | Forest Ambience | lặp, nằm rất nhỏ dưới nhạc | -39 |
| Âm nền sân Trùm | Dungeon Ambience | như trên | -36 |

Sáu bài và kèn thắng thua là của cùng một tác giả (RandomMind) nên nghe cùng một thế giới; hai bài Trùm đổi hẳn sang dàn nhạc lớn để thấy khác biệt.

## 2. Nối nhạc

- Vòng lặp: so phổ toàn bài để tìm hai chỗ giống nhau nhất, khoảng cách đúng số phách chẵn, nối ngay trước một phách mạnh, hòa 50 ms. Đo độ "bật" ở chỗ nối so với các nhịp khác trong bài khi dựng.
- Vào trận: bài chuẩn bị tắt trong 0,5 giây, bài giao tranh bắt đầu từ ô nhịp đầu cùng tiếng rút kiếm.
- Bớt 2 dB quanh 3 kHz ở các bài trận để chừa chỗ cho tiếng đánh.

## 3. Phân tầng to nhỏ

Cột `volume` trong `audio_manifest.json` quyết định độ to thật, tính từ bảng trong `tao-nhac/xuat.py`:

| Tầng | Âm | Nghe ra |
|---|---|---|
| 0 Gần như vô hình | rê chuột | -36 LUFS |
| 1 Nhỏ | bấm, nhấc, đặt, tích tắc, đòn đánh, quân ngã | -30 đến -27 |
| 2 Vừa | mua, bán, làm mới, đáp đúng, đáp sai, kỹ năng sẵn sàng | -26 đến -24 |
| 3 Rõ | phép, kỹ năng, lên cấp, vào trận, 2 sao, thắng thua vòng | -23 đến -19,5 |
| 4 Sự kiện lớn | 3 sao, hạ Trùm, Hóa thân, Trùm đổi thế | -18 đến -16 |

Tầng 3 hạ nhạc 3 dB, tầng 4 hạ 8 dB, kèn thắng thua hạ 16 dB rồi trả lại. Tối đa 12 tiếng cùng lúc, trận đông thì từng đòn tự nhỏ đi, có bộ nén ở đầu ra.

## 4. Dựng lại

`tai_cc0.py` (tải khoảng 220 MB vào `nhac-goc/cc0/`) → `lap_cc0.py` (cắt, nối, trộn) → `xuat.py` (đo, xuất .ogg và manifest) → `npm run xay`. Bản gốc .wav của nhạc không đưa vào git.

## 5. Đối chiếu với bảng 44 âm "Danh sách âm thanh game auto battler"

Nguồn lấy theo cột "Nguồn gợi ý": Kenney và OpenGameArt, chỉ bài CC0. Chưa dùng Sonniss GDC và Freesound (gói Sonniss nặng nhiều GB, Freesound cần tài khoản); các âm đó lấy loại tương đương trên OpenGameArt.

- **Có và đã thay**: bấm, rê chuột, mở đóng bảng, mua, không đủ vàng, làm mới, bán, lên hạng, nhặt, đặt, ghép 2 sao, 3 sao, kích hoạt Tộc, gắn phép, nhận vàng, vào trận, đánh gần (4 bản), đánh xa (3 bản), đòn rất mạnh, tung chiêu riêng 8 Tộc (có lửa, băng, điện, nước), hồi máu, quân ngã (3 bản), thắng thua vòng, tích tắc, nhận phép, hạ Trùm, thua Trùm, nhạc menu, nhạc giao tranh, âm nền.
- **Game không có tính năng nên không làm**: khóa cửa hàng, mua kinh nghiệm, nhận lãi, chuỗi thắng thua, vòng chọn chung, vòng quái rơi đồ, hộp quà, chọn nâng cấp, máu người chơi. Lá chắn có trong game nhưng dùng chung tiếng với phép tạo ra nó.
