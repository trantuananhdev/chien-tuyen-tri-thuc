# Chiến Tuyến Tri Thức (bản chơi 1.0)

Game ôn thi Vật lí 12, bản đồ **Chất khí** (869 câu). Giải đề lấy vàng, phép, năng lượng; dựng đội 8 Tộc x 4 loại quân; đánh 4 vòng rồi Trùm Bình Áp qua 4 thế kỷ. Có đăng nhập bằng tên, **bảng xếp hạng**, **hồ sơ thống kê** (số câu, độ chính xác, thời gian mỗi câu theo chủ đề và mức khó, lịch sử phiên) mà người khác xem được.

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

Dữ liệu người chơi lưu bằng **Netlify Blobs** nên không cần tạo cơ sở dữ liệu hay khóa bí mật nào.

## Cách hoạt động của lưu trữ và bảng xếp hạng

- Máy người chơi giữ toàn bộ tiến trình (vàng, quân, phép) trong `localStorage`.
- Mỗi phiên giải đề gửi `POST /api/luu` với từng câu: chủ đề, bậc, dạng, điểm, số giây, có dùng trợ giúp không. Máy chủ tự tính lại thống kê và điểm Năng lực (kiểu Elo, có xác suất đoán mò). Chỉ phiên **Thi thử** đổi điểm Năng lực.
- Tên được "giữ chỗ" bằng một mã ngẫu nhiên nằm trong máy người chơi (máy chủ chỉ lưu bản băm), nên người khác không dùng lại được tên đó. Xóa dữ liệu trình duyệt thì mất quyền với tên cũ.
- `GET /api/xep-hang?sapXep=nangLuc|dung|toc|cau`, `GET /api/nguoi?ten=...`.
- Nếu mất mạng, kết quả được xếp hàng và gửi lại ở lần sau.

## Giới hạn đã biết

- Ngân hàng câu hỏi nằm trong trình duyệt nên ai biết kỹ thuật có thể xem đáp án hoặc gửi điểm giả. Bảng xếp hạng phù hợp cho lớp học, chưa chống gian lận nghiêm ngặt.
- Chưa có âm thanh. Cân bằng trận đánh mới kiểm bằng mô phỏng (`npm run kiem-tra`), cần chơi thử với học sinh để chỉnh.
- Tạo hình quân và Trùm tự dựng bằng Blender (thư mục `../hoa-than/nguon`); không dùng tài nguyên bên thứ ba.
