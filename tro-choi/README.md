# Chiến Tuyến Tri Thức (bản chơi 1.3)

Game ôn thi Vật lí 12, bản đồ **Chất khí** (869 câu). Giải đề lấy vàng, phép, năng lượng; dựng đội 8 Tộc x 4 loại quân; đánh 4 vòng rồi Trùm Bình Áp qua 4 thế kỷ. Có **tài khoản** (đăng ký, đăng nhập, đổi tên, đổi mật khẩu), **bảng xếp hạng**, **hồ sơ thống kê** (số câu, độ chính xác, thời gian mỗi câu theo chủ đề và mức khó, lịch sử phiên) mà người khác xem được.

## Chạy thử trên máy

```
npm install
npm run chay        # xây game.js rồi mở http://localhost:8888
npm run kiem-tra    # kiểm tra máy chủ lưu/xếp hạng và bảng cân bằng trận đánh
```
Máy chạy thử lưu dữ liệu người chơi trong `.du-lieu-thu/` (không đưa lên git).

## Đưa lên Netlify

Cách 1, qua git (khuyên dùng): đưa repo lên GitHub, trong Netlify chọn **Add new site > Import an existing project**, đặt **Base directory = `tro-choi`**. Các mục còn lại lấy từ `netlify.toml` (publish `public`, functions `netlify/functions`). Không cần lệnh build vì `public/game.js` đã được xây sẵn; sau khi sửa mã trong `src/` hãy chạy `npm run xay` rồi commit lại `public/game.js`.

Cách 2, dùng dòng lệnh: `npx netlify-cli deploy --prod --dir=public --functions=netlify/functions` (chạy trong thư mục `tro-choi`, lần đầu sẽ hỏi đăng nhập Netlify và chọn site).

Dữ liệu người chơi lưu bằng **Netlify Blobs** nên không cần tạo cơ sở dữ liệu.

**Trang quản trị** (`/admin.html`) cần một khóa do bạn tự đặt: trong Netlify vào **Site configuration > Environment variables**, thêm `ADMIN_KEY` với một chuỗi dài, khó đoán (ví dụ 20 ký tự trở lên), rồi deploy lại. Chưa đặt khóa này thì mọi lệnh quản trị bị từ chối (an toàn mặc định). Khóa chỉ nằm trong trình duyệt của bạn ở tab đang mở. Khi chạy thử trên máy (`npm run chay`) khóa mặc định là `admin-thu-nghiem`, chỉ dùng ở localhost.

## Cách hoạt động của lưu trữ và bảng xếp hạng

- Máy người chơi giữ toàn bộ tiến trình (vàng, quân, phép) trong `localStorage`.
- Mỗi phiên giải đề gửi `POST /api/luu` với từng câu: chủ đề, bậc, dạng, điểm, số giây, có dùng trợ giúp không. Máy chủ tự tính lại thống kê và điểm Năng lực (kiểu Elo, có xác suất đoán mò). Chỉ phiên **Thi thử** đổi điểm Năng lực.
- **Tài khoản:** tên đăng nhập (3 đến 20 ký tự: chữ không dấu, số, dấu chấm, gạch dưới; không đổi được) và tên hiển thị (có dấu, đổi được, không trùng). Mật khẩu được băm bằng scrypt kèm muối; máy chủ không lưu mật khẩu gốc. Đăng nhập trả về một chìa khóa phiên (gửi trong tiêu đề `Authorization: Bearer`), mỗi tài khoản giữ tối đa 5 máy. Sai mật khẩu 5 lần thì khóa 60 giây. Đổi mật khẩu thì các máy khác bị đăng xuất.
- `POST /api/dang-ky`, `/api/dang-nhap`, `/api/dang-xuat`, `/api/doi-ten`, `/api/doi-mat-khau`, `GET /api/toi`.
- `GET /api/xep-hang?sapXep=nangLuc|dung|toc|cau`, `GET /api/nguoi?ten=...` (công khai, không lộ mật khẩu).
- **Quản trị** (tiêu đề `x-admin-key`): `GET /api/admin/tong-quan`, `/admin/nguoi?q=`, `/admin/chi-tiet?tenDn=`; `POST /api/admin/khoa`, `/dat-mat-khau`, `/doi-ten`, `/xoa`. Trang `admin.html` có tổng quan (người chơi, hoạt động, tỉ lệ đúng theo chủ đề, phân bố hạng, đăng ký 14 ngày) và quản lý người chơi.
- Tài khoản dạng cũ (bản 1.0 chỉ có tên) không còn dùng được; người chơi tạo tài khoản mới.
- Nếu mất mạng, kết quả được xếp hàng và gửi lại ở lần sau.

## Cài đặt trong game

Nút bánh răng ở góc trên: bật/tắt và chỉnh âm lượng nhạc nền, hiệu ứng, đổi tên hiển thị, đổi mật khẩu, xem lại phim Hóa thân, đăng xuất. Nút loa cạnh đó (hoặc phím M) tắt/bật toàn bộ âm thanh. Trong trận, nút **Tạm dừng** (hoặc phím Esc) dừng trận, chỉnh âm thanh hoặc rút quân (có bước xác nhận).

## Chế độ thử (chỉ ở localhost)

- `?thu=1`: đội 3 sao, nhiều vàng, đủ năng lượng, quân không chết, để xem kỹ năng và Hóa thân.
- `?thu=2`: luật chơi thường, bắt đầu như người vừa giải xong một lượt Cày đề (42 vàng, 100 năng lượng, 3 phép) để thử vòng "cày đề, mua quân, ra trận, cày lần nữa".
- `?thu=0`: tắt chế độ thử. Mỗi lần mở địa chỉ có `?thu=` thì trạng thái chơi được đặt lại.

## Giới hạn đã biết

- Ngân hàng câu hỏi nằm trong trình duyệt nên ai biết kỹ thuật có thể xem đáp án hoặc gửi điểm giả. Bảng xếp hạng phù hợp cho lớp học, chưa chống gian lận nghiêm ngặt.
- Chưa có âm thanh. Cân bằng trận đánh mới kiểm bằng mô phỏng (`npm run kiem-tra`), cần chơi thử với học sinh để chỉnh.
- Tạo hình quân và Trùm tự dựng bằng Blender (thư mục `../hoa-than/nguon`); không dùng tài nguyên bên thứ ba.

## Âm thanh

Toàn bộ nhạc và hiệu ứng (kiểu hoạt hình vui nhộn) do mã tự soạn và tổng hợp, không dùng mẫu thu sẵn hay bài của ai, nên không vướng bản quyền. File nằm ở `public/am-thanh/*.ogg`, đã dựng sẵn và được commit.

- Dựng lại: `python tao-nhac/ra.py` (cần `numpy scipy soundfile`), hoặc `python tao-nhac/ra.py menu tran-1` để dựng riêng vài bài.
- Nhạc cụ và hiệu ứng: `tao-nhac/am.py`, `tao-nhac/hieu_ung.py`. Bản nhạc (hợp âm, bè bass, trống, giai điệu, bài nào dùng ở màn nào): `tao-nhac/soan.py`.
- Đòn tối thượng Hóa thân: `tao-nhac/hoa_than.py` (`hoa-than-phim` dài 22,5 giây khớp từng cảnh của phim, `hoa-than-xa` cho lúc máu địch bị rút cạn). Khi phát, mọi nhạc nền và hiệu ứng khác tạm im (`amDai` trong `src/am-thanh.js`); âm thanh bám theo giây hiện tại của phim, lệch quá nửa giây thì tự nhảy theo.
- Nghe thử cả bộ: mở `tao-nhac/nghe-thu.html` bằng trình duyệt.
- Phát trong game: `src/am-thanh.js`. Nhạc đổi theo màn, theo thế kỷ, theo giai đoạn Trùm (70% và 35% máu) và 10 giây cuối của vòng; phím M hoặc nút loa để bật/tắt tiếng.

## Bản 1.4: biểu tượng, thẻ tướng, nâng sao, âm thanh kiểu TFT

- **Biểu tượng** (`src/bieu-tuong.js`): 8 huy hiệu Tộc, 4 biểu tượng vai, 4 biểu tượng kỹ năng (Tất sát, Cuồng Phong, Pháo Chấn Khí, Hóa thân), quả cầu phép, sao đồng/bạc/vàng. Vẽ tay bằng SVG, không dùng ảnh của ai.
- **Thẻ tướng**: chân dung 3D dựng từ chính mô hình quân (`public/hinh-quan/chan-dung.webp`, 8 Tộc x 4 vai). Khung đổi màu theo giá (xám 1, xanh lá 2, xanh dương 3). Sao 2 viền bạc, sao 3 viền vàng có ánh quét. Dựng lại ảnh: `node tao-hinh/ra.mjs` (cần Chrome).
- **Nâng sao** (`src/ghep-sao.js`): hai quân bay vào quân thứ ba, tụ cầu năng lượng, bùng tia sáng, sao hiện lần lượt. Sao 3 thêm cột sáng, chớp màn hình, rung nhẹ. Ghép chuỗi (1 sao lên 2 rồi lên 3) chạy nối tiếp.
- **Âm thanh theo tư duy TFT** (`tao-nhac/giao_dien.py`): mỗi hành động một âm riêng (nhấc, đặt, mua, bán, làm mới, chọn phép); sao 2 là chuông lấp lánh, sao 3 thêm kèn, hợp xướng, trống trầm; mỗi Tộc một chất âm khi tung phép (Nén là pít-tông, Hạt nảy tưng, Nhiệt là lửa...); kỹ năng đủ Nộ thì "ting" báo hiệu (mỗi phím một cao độ); mua liên tiếp và đáp đúng liên tiếp thì nốt cao dần; âm lớn tự hạ nhạc nền rồi trả lại.
