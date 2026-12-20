# Chiến Tuyến Tri Thức (bản chơi 1.8)

Game ôn thi Vật lí 12, bản đồ **Chất khí** (869 câu). Giải đề lấy vàng, phép, năng lượng; dựng đội 8 Tộc x 4 loại quân; đánh 4 vòng rồi Trùm Bình Áp qua 4 thế kỷ. Có **tài khoản** (đăng ký, đăng nhập, đổi tên, đổi mật khẩu), **bảng xếp hạng**, **hồ sơ thống kê** (số câu, độ chính xác, thời gian mỗi câu theo chủ đề và mức khó, lịch sử phiên) mà người khác xem được.

## Chạy thử trên máy

```
npm install
npm run chay        # xây game.js rồi mở http://localhost:8888
npm run kiem-tra    # kiểm tra máy chủ lưu/xếp hạng và bảng cân bằng trận đánh
```
Máy chạy thử lưu dữ liệu người chơi trong `.du-lieu-thu/` (không đưa lên git).

## Đưa lên Netlify

Cách 1, qua GitHub (khuyên dùng): trong Netlify chọn thêm trang mới rồi nhập dự án có sẵn từ GitHub, chọn repo này, nhánh `main`, đặt **Base directory = `tro-choi`**. Từ đó mỗi lần đẩy lên `main` là Netlify tự đưa bản mới lên, và mỗi lần như vậy tốn điểm của gói miễn phí, nên gom nhiều chỗ sửa rồi hãy đẩy. Các mục còn lại lấy từ `netlify.toml` (publish `public`, functions `netlify/functions`). Không cần lệnh build vì `public/game.js` đã được xây sẵn; sau khi sửa mã trong `src/` hãy chạy `npm run xay` rồi commit lại `public/game.js`.

Cách 2, dùng dòng lệnh: `npx netlify-cli deploy --prod` (chạy trong thư mục `tro-choi`, lần đầu sẽ hỏi đăng nhập Netlify và chọn site).

Dữ liệu người chơi lưu bằng **Netlify Blobs** nên không cần tạo cơ sở dữ liệu.

**Trang quản trị** (`/admin.html`) cần một khóa do bạn tự đặt: trong phần cài đặt của trang trên Netlify, mở **Environment variables**, thêm `ADMIN_KEY` với một chuỗi dài, khó đoán (ví dụ 20 ký tự trở lên), rồi deploy lại. Chưa đặt khóa này thì mọi lệnh quản trị bị từ chối (an toàn mặc định). Khóa chỉ nằm trong trình duyệt của bạn ở tab đang mở. Khi chạy thử trên máy (`npm run chay`) khóa mặc định là `admin-thu-nghiem`, chỉ dùng ở localhost.

## Cách hoạt động của lưu trữ và bảng xếp hạng

- Máy người chơi giữ toàn bộ tiến trình (vàng, quân, phép) trong `localStorage`.
- Mỗi phiên giải đề gửi `POST /api/luu` với từng câu: chủ đề, bậc, dạng, điểm, số giây, có dùng trợ giúp không. Máy chủ tự tính lại thống kê và điểm Năng lực (kiểu Elo, có xác suất đoán mò). Chỉ phiên **Thi thử** đổi điểm Năng lực.
- **Tài khoản:** tên đăng nhập (3 đến 20 ký tự: chữ không dấu, số, dấu chấm, gạch dưới; không đổi được) và tên hiển thị (có dấu, đổi được, không trùng). Mật khẩu được băm bằng scrypt kèm muối; máy chủ không lưu mật khẩu gốc. Đăng nhập trả về một chìa khóa phiên (gửi trong tiêu đề `Authorization: Bearer`), mỗi tài khoản giữ tối đa 5 máy. Sai mật khẩu 5 lần thì khóa 60 giây. Đổi mật khẩu thì các máy khác bị đăng xuất.
- `POST /api/dang-ky`, `/api/dang-nhap`, `/api/dang-xuat`, `/api/doi-ten`, `/api/doi-mat-khau`, `GET /api/toi`.
- `GET /api/xep-hang?sapXep=nangLuc|hieuQua|dung|toc|cau|moi`, `GET /api/nguoi?ten=...` (công khai, không lộ mật khẩu hay tên đăng nhập).
- **Nút BXH** ở thanh trên (`src/bxh.js`): màn 1 là tổng quan mọi người chơi, bấm vào một người để mở màn 2 (so với nhóm, tiến bộ qua từng phiên, theo chủ đề, mức khó, dạng câu). Năng lực chỉ xếp người đã Thi thử; Hiệu quả, Đúng, Tốc độ cần từ 10 câu.
- **Hiệu quả** = tỉ lệ đúng (câu khó nặng hơn) × nhịp × 100, trong đó nhịp = thời gian chuẩn / thời gian thật, tối đa 1,5. 100 là đúng hết với nhịp chuẩn. Số liệu theo dạng câu và số câu dùng trợ giúp chỉ có từ bản 1.7.
- Thử với dữ liệu riêng: `node may-chu.mjs <thư mục dữ liệu> <cổng>`.
- **Quản trị** (tiêu đề `x-admin-key`): `GET /api/admin/tong-quan`, `/admin/nguoi?q=`, `/admin/chi-tiet?tenDn=`; `POST /api/admin/khoa`, `/dat-mat-khau`, `/doi-ten`, `/xoa`. Trang `admin.html` có tổng quan (người chơi, hoạt động, tỉ lệ đúng theo chủ đề, phân bố hạng, đăng ký 14 ngày) và quản lý người chơi.
- Tài khoản dạng cũ (bản 1.0 chỉ có tên) không còn dùng được; người chơi tạo tài khoản mới.
- Nếu mất mạng, kết quả được xếp hàng và gửi lại ở lần sau.

## Mục lục ôn tập

Nút **Mục lục** ở thanh trên (`src/muc-luc.js`): 8 chủ đề chia thành 27 mục. Mỗi mục có trạng thái Chưa ôn, Đang ôn, Cần ôn lại (làm từ 5 câu, đúng dưới 60%) hoặc Đã vững (làm ít nhất nửa mục và tối thiểu 10 câu, đúng từ 80%), tính theo lần làm gần nhất của từng câu. "Đang ôn tới" là mục có câu vừa làm gần nhất; mục đó vững rồi thì gợi ý mục kế tiếp. Mỗi lượt ôn 10 câu: tối đa 3 câu từng sai, còn lại là câu mới từ dễ đến khó; thưởng như Cày đề.

Trong lúc giải đề (trừ Thi thử, vì tên mục là lời mách) có dải cho biết câu này thuộc mục nào, mục đó ôn tới đâu; số nhảy ngay khi trả lời. Màn rộng từ 1180 px hiện cả mục lục bên trái, màn nhỏ hơn mở bằng nút Mục lục. Màn kết quả liệt kê những mục vừa nhích lên.

Danh sách mục nằm ở `MUC` trong `../du-lieu/chat-khi/tach_cau_hoi.py`. Sửa xong thì chạy lại tệp đó rồi chép `cau-hoi.json` vào `public/`. Tiến độ lưu trong `localStorage`, đổi máy thì không theo sang.

## Cài đặt trong game

Nút bánh răng ở góc trên: bật/tắt và chỉnh âm lượng nhạc nền, hiệu ứng, đổi tên hiển thị, đổi mật khẩu, xem lại phim Hóa thân, đăng xuất. Nút loa cạnh đó (hoặc phím M) tắt/bật toàn bộ âm thanh. Trong trận, nút **Tạm dừng** (hoặc phím Esc) dừng trận, chỉnh âm thanh hoặc rút quân (có bước xác nhận).

## Chế độ thử (chỉ ở localhost)

- `?thu=1`: đội 3 sao, nhiều vàng, đủ năng lượng, quân không chết, để xem kỹ năng và Hóa thân.
- `?thu=2`: luật chơi thường, bắt đầu như người vừa giải xong một lượt Cày đề (42 vàng, 100 năng lượng, 3 phép) để thử vòng "cày đề, mua quân, ra trận, cày lần nữa".
- `?thu=0`: tắt chế độ thử. Mỗi lần mở địa chỉ có `?thu=` thì trạng thái chơi được đặt lại.

## Giới hạn đã biết

- Ngân hàng câu hỏi nằm trong trình duyệt nên ai biết kỹ thuật có thể xem đáp án hoặc gửi điểm giả. Bảng xếp hạng phù hợp cho lớp học, chưa chống gian lận nghiêm ngặt.
- Cân bằng trận đánh mới kiểm bằng mô phỏng (`npm run kiem-tra`), cần chơi thử với học sinh để chỉnh.
- Tạo hình quân và Trùm tự dựng bằng Blender (thư mục `../hoa-than/nguon`); không dùng tài nguyên bên thứ ba.

## Âm thanh

Thiết kế đầy đủ: `assets/audio/AUDIO_BIBLE.md`. Mọi con số to nhỏ nằm ở một chỗ: `assets/audio/audio_manifest.json`.

- **Nhạc và hiệu ứng**: nhạc thật do người làm, tải từ OpenGameArt, tất cả giấy phép CC0 (dùng được trong game bán tiền). Danh sách tác giả và trang gốc: `assets/audio/NGUON.md`. Mỗi màn một bài; trong trận có bài giao tranh, hai bài Trùm, kèn thắng thua riêng.
- **Cắt nối** (`tao-nhac/lap_cc0.py`): tìm chỗ lặp, nối đúng phách, trộn hiệu ứng.
- **5 tầng to nhỏ** (`tao-nhac/xuat.py`, bảng `SFX`): rê chuột gần như không nghe thấy, bấm nút nhỏ, mua bán vừa, kỹ năng rõ, chỉ 3 sao, chiến thắng, Hóa thân và Trùm đổi thế mới to. Muốn chỉnh: sửa số LUFS trong bảng, chạy `python -X utf8 tao-nhac/xuat.py` rồi `npm run xay`.
- **Phát trong game** (`src/am-thanh.js`): âm lớn làm nhạc lùi xuống, trận đông thì từng đòn tự nhỏ đi, tối đa 12 tiếng cùng lúc, bộ nén ở đầu ra.
- **Nghe thử**: chạy `npm run chay`, mở `http://localhost:8888/nghe-thu`, có cả vài bài dự phòng để so (chỉ có ở máy chạy thử).
- **Dựng lại từ đầu**: `tai_cc0.py` → `lap_cc0.py` → `xuat.py`. Bản tải về nằm ở `nhac-goc/cc0/`, không đưa vào git.
- Chỉ còn hai âm tự tổng hợp là phim Hóa thân và cú rút máu (`tao-nhac/am-giu/`), vì khớp từng giây với phim. Bộ 1.5 xem lại được ở thẻ git `v1.5.1`.

## Bản 1.4: biểu tượng, thẻ tướng, nâng sao, âm thanh kiểu TFT

- **Biểu tượng** (`src/bieu-tuong.js`): 8 huy hiệu Tộc, 4 biểu tượng vai, 4 biểu tượng kỹ năng (Tất sát, Cuồng Phong, Pháo Chấn Khí, Hóa thân), quả cầu phép, sao đồng/bạc/vàng. Vẽ tay bằng SVG, không dùng ảnh của ai.
- **Thẻ tướng**: chân dung 3D dựng từ chính mô hình quân (`public/hinh-quan/chan-dung.webp`, 8 Tộc x 4 vai). Khung đổi màu theo giá (xám 1, xanh lá 2, xanh dương 3). Sao 2 viền bạc, sao 3 viền vàng có ánh quét. Dựng lại ảnh: `node tao-hinh/ra.mjs` (cần Chrome).
- **Nâng sao** (`src/ghep-sao.js`): hai quân bay vào quân thứ ba, tụ cầu năng lượng, bùng tia sáng, sao hiện lần lượt. Sao 3 thêm cột sáng, chớp màn hình, rung nhẹ. Ghép chuỗi (1 sao lên 2 rồi lên 3) chạy nối tiếp.
- **Âm thanh theo tư duy TFT** (đã được bộ âm 1.5 thay thế): mỗi hành động một âm riêng (nhấc, đặt, mua, bán, làm mới, chọn phép); sao 2 là chuông lấp lánh, sao 3 thêm kèn, hợp xướng, trống trầm; mỗi Tộc một chất âm khi tung phép (Nén là pít-tông, Hạt nảy tưng, Nhiệt là lửa...); kỹ năng đủ Nộ thì "ting" báo hiệu (mỗi phím một cao độ); mua liên tiếp và đáp đúng liên tiếp thì nốt cao dần; âm lớn tự hạ nhạc nền rồi trả lại.
