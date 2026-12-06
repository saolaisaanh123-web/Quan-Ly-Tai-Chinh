# Soft Red Finance

Mở **index.html** bằng Chrome, Edge hoặc Firefox. HTML, CSS, JavaScript và biểu đồ SVG chạy trực tiếp từ thư mục. Dữ liệu nằm trong localStorage của trình duyệt đang dùng. Trong Cài đặt, dùng Sao lưu JSON trước khi đổi máy hoặc di chuyển thư mục.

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

Bộ năm sticker WebP được tạo từ các ảnh tham chiếu trong cuộc trò chuyện. Chi tiết có thể khác ảnh gốc. Workspace chưa có bốn ảnh màn hình. Bố cục dựa trên mô tả. Hình chiếc ví là biểu tượng tài chính trang trí. Chép nguyên tệp sticker vào assets/stickers/ và điền tên tệp vào config.js trong cùng thư mục. Ảnh giữ tỷ lệ gốc và tuân theo tùy chọn giảm chuyển động.

### Giao dịch định kỳ

Chọn tab Thu hoặc Chi và đánh dấu **Lặp lại hằng tháng**. Khi mở sổ, ứng dụng ghi các kỳ đã đến hạn. Lịch ngày 31 dùng ngày cuối tháng trong tháng ngắn và trở lại ngày 31 khi có thể. Vào **Hóa đơn → Giao dịch định kỳ** để xem kỳ tiếp theo hoặc dừng lịch.
