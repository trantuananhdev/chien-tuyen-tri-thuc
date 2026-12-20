# Chiến Tuyến Tri Thức

Game ôn thi Vật lí 12, chương **Chất khí** (869 câu). Học sinh giải đề để lấy vàng và phép, dựng đội quân rồi đánh Trùm. Game có tài khoản, mục lục ôn tập, bảng xếp hạng và trang quản trị cho giáo viên.

## Hướng dẫn đưa game lên mạng (dành cho thầy cô)

Làm theo phần này, thầy cô sẽ có một địa chỉ web riêng để gửi cho học sinh. Không cần biết lập trình, không cần cài gì vào máy. **Chỉ một người làm, một lần duy nhất.** Học sinh chỉ cần mở địa chỉ đó là chơi.

### Cần chuẩn bị

- Một tài khoản [GitHub](https://github.com/signup) (miễn phí).
- Một tài khoản [Netlify](https://app.netlify.com/signup) (miễn phí). Nên chọn đăng ký bằng GitHub để hai bên nối sẵn với nhau.
- Một **khóa quản trị** do thầy cô tự nghĩ, dài từ 20 ký tự và khó đoán. Ghi lại vào sổ, vì khóa này dùng để vào trang quản trị.

### Các bước

**Bước 1.** Bấm nút này:

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/trantuananhdev/chien-tuyen-tri-thuc&create_from_path=tro-choi)

**Bước 2.** Bấm nối với **GitHub** và cho phép khi được hỏi. Netlify sẽ chép game sang tài khoản GitHub của thầy cô.

**Bước 3.** Điền các ô:

- **Tên kho mã (repository name):** đặt tên tùy ý, ví dụ `game-vat-li-12`.
- **`ADMIN_KEY`:** nhập khóa quản trị đã chuẩn bị.

**Bước 4.** Bấm nút lưu và triển khai (**Save & Deploy**), rồi chờ vài phút.

**Bước 5.** Khi Netlify báo xong, địa chỉ game hiện ở đầu trang, có dạng `ten-nao-do.netlify.app`. Muốn tên dễ nhớ hơn thì vào phần cài đặt của trang trên Netlify và đổi tên.

> Tên nút trên Netlify thỉnh thoảng thay đổi, nhưng thứ tự các bước vẫn như vậy.

### Kiểm tra trước khi gửi học sinh

1. Mở địa chỉ game, bấm **Tạo tài khoản**.
2. Vào **Cày đề**, làm hết một lượt.
3. Bấm **BXH**: thấy tên mình và số câu vừa làm là game đã lưu được kết quả.
4. Mở `địa-chỉ-game/admin.html`, nhập khóa quản trị: thấy trang tổng quan là được.

Xong cả bốn mục thì gửi địa chỉ game cho học sinh. Các em tự tạo tài khoản rồi chơi trên máy tính hoặc điện thoại.

### Trang quản trị

Mở `địa-chỉ-game/admin.html` và nhập khóa quản trị. Ở đây thầy cô có thể:

- Xem số học sinh hoạt động mỗi ngày, tỉ lệ đúng theo từng chủ đề, phân bố hạng.
- Xem kết quả của từng học sinh.
- **Đặt lại mật khẩu** khi học sinh quên.
- Đổi tên hiển thị, khóa hoặc xóa tài khoản. Xóa rồi thì không lấy lại được.

Không đưa khóa quản trị cho học sinh.

### Khi gặp trục trặc

| Hiện tượng | Cách xử lý |
|---|---|
| Trang quản trị báo "Máy chủ chưa đặt khóa quản trị" | Trên Netlify, mở cài đặt của trang, tìm **Environment variables**, thêm `ADMIN_KEY` với khóa của thầy cô. Sau đó vào **Deploys** và bấm **Trigger deploy** để chạy lại. |
| Quên khóa quản trị | Làm như dòng trên, đổi `ADMIN_KEY` sang khóa mới. Dữ liệu học sinh vẫn còn. |
| Vào được game nhưng không tạo được tài khoản | Trên Netlify, mở mục **Functions** xem có `api` không. Nếu không có thì làm lại từ Bước 1. |
| Trang báo tạm dừng | Đã dùng hết mức miễn phí của tháng. Chờ sang tháng hoặc nâng gói trên Netlify. |
| Không có tiếng | Bấm vào màn hình một lần, rồi xem **Cài đặt** (bánh răng) có đang tắt âm thanh không. |

### Nên biết trước

- **Mức miễn phí:** Netlify cho [300 điểm mỗi tháng](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/), mỗi 1 GB học sinh tải về tốn 20 điểm. Ước tính đủ cho khoảng 300 học sinh mới mỗi tháng. Các em chơi lại trên cùng máy thì tải ít hơn nhiều.
- **Đáp án không được giấu:** người rành máy tính có thể tìm ra đáp án hoặc gửi điểm giả. Game hợp để luyện tập, không nên dùng để lấy điểm chính thức.
- **Học sinh nên chơi trên một máy cố định:** tài khoản và bảng xếp hạng dùng được ở mọi máy, nhưng vàng, đội quân và mục lục ôn tập chỉ lưu trên máy đang chơi.
- **Tên hiển thị và kết quả luyện tập là công khai** với những ai có địa chỉ game. Dặn các em đừng dùng số điện thoại hay thông tin riêng làm tên.

### Muốn nhận bản cập nhật về sau

Trang tạo bằng nút ở Bước 1 là một bản sao riêng, không tự cập nhật khi game có bản mới. Nếu muốn cập nhật được thì làm theo cách này thay cho Bước 1 đến 4:

1. Ở đầu trang GitHub này, bấm **Fork** để tạo bản sao có liên kết với bản gốc.
2. Trên Netlify, chọn thêm dự án mới, nhập dự án có sẵn từ **GitHub**, rồi chọn bản vừa Fork. Các ô cấu hình để nguyên.
3. Thêm biến môi trường `ADMIN_KEY` là khóa quản trị, rồi bấm triển khai.

Khi có bản mới, mở bản Fork trên GitHub và bấm **Sync fork**. Netlify tự đưa bản mới lên, tài khoản và kết quả của học sinh vẫn giữ nguyên.

## Dành cho người làm kỹ thuật

- Mã game, cách chạy trên máy và mô tả máy chủ: [tro-choi/README.md](tro-choi/README.md)
- Luật chơi: [03-the-le.md](03-the-le.md)
- Nguồn nhạc và hiệu ứng (đều là CC0): [tro-choi/assets/audio/NGUON.md](tro-choi/assets/audio/NGUON.md)
