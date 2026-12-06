# Soft Red Finance

Mở **index.html** bằng Chrome, Edge hoặc Firefox. HTML, CSS, JavaScript và biểu đồ SVG chạy trực tiếp từ thư mục. Dữ liệu nằm trong IndexedDB của trình duyệt đang dùng. Trong Cài đặt, dùng Sao lưu JSON trước khi đổi máy hoặc di chuyển thư mục.

## Sử dụng

- Nhấn **＋ Thêm giao dịch**, nhập tiền và lưu. Ngày, ví, loại Chi và danh mục đầu tiên đã được chọn sẵn.
- Giao dịch có lịch, danh sách và bộ lọc. Dùng menu cạnh đường dẫn trên điện thoại để vào Ví, Ngân sách, Hóa đơn và Cài đặt.
- Chuyển ví điều chỉnh số dư hai ví. Tổng kết tính thu và chi theo kỳ. Hóa đơn lặp hằng tháng khi ghi nhận thanh toán.
- Mục tiêu ghi nhận các lần nạp để ước tính ngày đạt theo tốc độ trung bình. Ngân sách có hạn mức chung và theo danh mục.
- Cài đặt quản lý danh mục, màu giao diện, ký hiệu tiền đồng và ngày bắt đầu tháng. CSV dùng để nối thêm giao dịch, JSON khôi phục toàn bộ sổ. Có thể xóa số liệu minh họa.

## Tham khảo tính năng

- Ngân sách theo danh mục giúp biết còn bao nhiêu trước khi chi. [YNAB](https://www.ynab.com/)
- Nhập giao dịch gắn với ví giúp theo dõi tiền mặt và tiền trong tài khoản. [Money Lover](https://moneylover.me/)
- Biểu đồ theo kỳ và hóa đơn định kỳ giúp so sánh dòng tiền, theo dõi khoản sắp trả. [Wallet by BudgetBakers](https://budgetbakers.com/)

## Hình ảnh

Bộ năm sticker WebP được tạo từ các ảnh tham chiếu trong cuộc trò chuyện. Chi tiết có thể khác ảnh gốc. Năm tệp WebP có sẵn được giữ nguyên nội dung và đổi tên theo ngữ cảnh. Để thay ảnh, chép tệp WebP vào assets/stickers/ và cập nhật js/stickers.js. Vào Cài đặt → Xem thử sticker để kiểm tra.

### Giao dịch định kỳ

Chọn tab Thu hoặc Chi và đánh dấu **Lặp lại hằng tháng**. Khi mở sổ, ứng dụng ghi các kỳ đã đến hạn. Lịch ngày 31 dùng ngày cuối tháng trong tháng ngắn và trở lại ngày 31 khi có thể. Vào **Hóa đơn → Giao dịch định kỳ** để xem kỳ tiếp theo hoặc dừng lịch.

## Bắt đầu dùng sổ thật

Lần đầu, nhập số tiền hiện có cho từng ví, kể cả 0. Bạn có thể thêm một ví ở bước này hoặc vào Ví của tôi sau đó. Nút dùng dữ liệu mẫu là tùy chọn riêng. Trong Cài đặt, **Sửa số dư ban đầu** cho phép điều chỉnh sau khi xác nhận. Xóa dữ liệu mẫu giữ số dư gốc và mở lại biểu mẫu thiết lập.

Số dư đến một ngày bằng số dư gốc cộng các khoản thu, trừ chi và cộng/trừ các khoản chuyển của ví đến ngày đó. Ngày thiết lập ghi nhận thời điểm nhập số gốc. Sổ dùng số gốc làm điểm xuất phát cả khi ghi bù. Trong Giao dịch, dùng **Sửa**, **Xóa** hoặc mở **Sao kê** phía dưới bộ lọc. Số dư chạy theo ngày, rồi đến thời điểm tạo. Bộ lọc khoảng ngày vẫn mang số dư từ trước ngày bắt đầu vào sao kê. Hôm nay và Tổng kết → Ngày hiển thị đầu ngày, thu, chi và cuối ngày. Các bản ghi gốc quyết định số dư; bảng theo ngày được tính lại khi thay đổi sổ.

## Tiền lương

Chọn **Nhận lương** để nhập tiền thực nhận. Trong Cài đặt → Thiết lập lương, nhập số dự kiến, ví và ngày nhận. Nếu tháng ngắn, ngày nhắc chuyển về cuối tháng. Khi đến hạn, chọn xác nhận và kiểm tra số tiền hoặc chọn **Tháng này không có**. Nhắc lương chỉ ghi tiền khi bạn xác nhận. Nếu đã có thu nhập lương cùng kỳ, sổ hỏi trước khi thêm khoản nữa. Tổng kết có bộ chọn tháng thu nhập.

## Bảo vệ và khôi phục dữ liệu

Dữ liệu nằm trong trình duyệt và thiết bị này. Xóa dữ liệu duyệt web, dùng chế độ ẩn danh hoặc đổi máy có thể làm mất sổ. Hãy sao lưu định kỳ. Khi nâng cấp, mở website ở cùng địa chỉ và trình duyệt đã dùng trước đây để sổ đọc localStorage cũ, ghi vào IndexedDB và giữ bản cũ dự phòng. Cài đặt hiển thị kết quả yêu cầu bảo vệ dữ liệu của trình duyệt và nhật ký thêm, sửa, xóa giao dịch.

Chọn Sao lưu JSON để tải toàn bộ sổ. Nhắc sao lưu mặc định sau 7 ngày, có thể chọn 1 hoặc 30 ngày hay tắt. Nếu trình duyệt hỗ trợ chọn tệp ghi, chọn tệp sao lưu tự động để ghi lại khi lưu sổ. Trình duyệt có thể yêu cầu cấp lại quyền ở phiên sau. Khi nhập JSON, kiểm tra số ví, số giao dịch và khoảng ngày rồi xác nhận. Ứng dụng giữ bản sổ trước khi thay trong IndexedDB và tải thêm bản JSON. CSV dùng để nối thêm giao dịch.

## Đã kiểm tra

Kiểm tra bằng Chromium và hồ sơ trình duyệt thử nghiệm, qua máy chủ tệp tĩnh.

1. Thiết lập Tiền mặt 2.000.000 ₫ và Ngân hàng 3.000.000 ₫ cho tổng 5.000.000 ₫.
2. Chi 150.000 ₫ cho số dư tiền mặt 1.850.000 ₫, tổng và đầu ngày kế tiếp 4.850.000 ₫.
3. Nhận lương 15.000.000 ₫ cho số dư ngân hàng 18.000.000 ₫, tổng 19.850.000 ₫ và thông báo đúng số tiền.
4. Nhắc lương xuất hiện đúng ngày cài đặt với số dư 4.850.000 ₫. Xác nhận mới ghi giao dịch và làm thẻ nhắc biến mất.
5. Chuyển 500.000 ₫ giữa hai ví giữ tổng 19.850.000 ₫.
6. Xóa khoản chi 150.000 ₫ hoàn lại tổng 20.000.000 ₫, nhật ký có sự kiện Xóa.
7. Ghi bù chi 150.000 ₫ hôm qua cho số dư đầu hôm nay 4.850.000 ₫ và cuối hôm nay 19.850.000 ₫. Sửa số tiền rồi sửa lại cập nhật số dư tương ứng.
8. Đóng trình duyệt, mở lại cùng hồ sơ và tải sổ thành công từ IndexedDB.
9. Nâng cấp sổ localStorage có ba giao dịch thành công; khóa lưu trữ cũ vẫn còn.
10. Xuất JSON, làm trống danh sách giao dịch trong sổ thử, khôi phục và đối chiếu số dư cùng toàn bộ giao dịch.
11. Sau giao dịch chuyển ví, hàng cuối sao kê tổng hiển thị 19.850.000 ₫.
12. Cả năm ảnh tải được trong Cài đặt. Kiểm tra ảnh chào, trạng thái trống, ngân sách, thông báo lưu và bốn mốc mục tiêu.
