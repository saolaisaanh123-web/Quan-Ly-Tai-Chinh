# Soft Red Finance

Mở **index.html** từ cùng thư mục với css/, js/ và assets/. Website dùng HTML, CSS và JavaScript thuần, biểu đồ SVG và IndexedDB. Lần đầu mở, nhập số dư gốc của từng ví hoặc chọn **Bỏ qua và để 0**. Trang Tổng quan bắt đầu từ số tiền bạn nhập. Mọi giao dịch, hạn mức, mục tiêu, hóa đơn và lịch thu chi đều do bạn tạo.

## Quản lý sổ

| Màn hình | Thao tác |
| --- | --- |
| Tổng quan | Theo dõi số dư, thu chi hôm nay, giao dịch gần đây. Chọn **Sửa số dư ban đầu** để điều chỉnh số gốc. |
| Giao dịch | Chọn Thu hoặc Chi, nhập số tiền, ví, danh mục, ngày và ghi chú. Sửa hoặc xóa từng dòng. Lọc theo ngày, ví, danh mục hoặc ghi chú. Có lịch và sao kê theo khoảng ngày. |
| Ví của tôi | Thêm ví, đặt số dư gốc, đổi tên, chuyển tiền hoặc xóa ví. Đổi tên cập nhật các giao dịch và lịch liên kết. Ví còn giao dịch, số dư gốc hoặc lịch liên kết được giữ lại. Sổ cần ít nhất một ví. |
| Ngân sách | Đặt hạn mức theo tháng và danh mục. Trong **Các hạn mức đã đặt**, sửa hoặc xóa cả hạn mức của tháng khác. Thanh tiến độ có lời nhắc từ 80%. |
| Tổng kết | Chọn ngày, tuần, tháng hoặc năm để xem biến động số dư, so sánh kỳ trước, cơ cấu chi và giao dịch lớn. Chọn tháng để xem thu nhập và tiền lương. |
| Mục tiêu | Tạo mục tiêu, nạp thêm, rút bớt hoặc sửa tên, số cần đạt và số đã có. Có thể xóa mục tiêu. Tiền tích lũy được theo dõi riêng với số dư ví. |
| Hóa đơn | Thêm, sửa tên, tiền và ngày đến hạn. Ghi nhận thanh toán tạo khoản chi; bạn có thể dừng, tiếp tục hoặc xóa lịch. |
| Giao dịch định kỳ | Đánh dấu **Lặp lại hằng tháng** khi tạo giao dịch. Trong Hóa đơn, sửa số tiền và ngày kỳ tới, dừng, tiếp tục hoặc xóa lịch. Lịch đang hoạt động ghi bù khi mở sổ. |
| Cài đặt | Đổi chế độ sáng/tối, ký hiệu tiền và ngày bắt đầu tháng. Thêm, đổi tên, xóa danh mục. Xem nhật ký thay đổi và xem thử năm sticker. |

**Nhận lương.** Thiết lập số tiền dự kiến, ngày nhận và ví trong Cài đặt, hoặc nhập trực tiếp bằng nút **Nhận lương**. Nhắc lương chỉ ghi tiền sau khi bạn xác nhận. Bạn có thể sửa hay xóa thiết lập hoặc bỏ qua một tháng.

**Cách tính.** Số dư ví bằng số gốc cộng thu và chuyển đến, trừ chi và chuyển đi. Chuyển ví giữ nguyên tổng. Sửa, xóa hoặc ghi bù giao dịch sẽ cập nhật số dư các ngày liên quan.

## Sao lưu và đặt lại

Dữ liệu nằm trong trình duyệt và thiết bị này. Xóa dữ liệu duyệt web, dùng chế độ ẩn danh hoặc đổi máy có thể làm mất sổ. Trong Cài đặt, **Sao lưu JSON** tải toàn bộ sổ. Nhập JSON để khôi phục sau khi xem tóm tắt và xác nhận. CSV dùng để nối thêm giao dịch. Bạn có thể đặt chu kỳ nhắc sao lưu hoặc chọn tệp sao lưu tự động khi trình duyệt hỗ trợ.

**Cài đặt → Đặt lại toàn bộ về 0** yêu cầu gõ chính xác **XOA**. Website bắt đầu tải bản JSON của sổ hiện tại trước khi đặt lại và mở màn hình thiết lập. Khi nâng cấp từ phiên bản cũ, nếu cần phân loại dữ liệu, hộp thoại cho chọn dọn các mục đã đánh dấu, đặt lại hoặc giữ nguyên. Các mục không rõ nguồn gốc được giữ để bạn xem và xóa riêng nếu muốn.

## Sticker và tham khảo

Năm ảnh WebP nằm trong assets/stickers/. Thay ảnh tại đây hoặc cập nhật đường dẫn theo ngữ cảnh trong js/stickers.js. Ảnh giữ tỷ lệ và tắt hoạt ảnh khi thiết bị yêu cầu giảm chuyển động.

Quản lý hạn mức theo danh mục tham khảo [YNAB](https://www.ynab.com/). Nhập thu chi theo ví tham khảo [Money Lover](https://moneylover.me/). Báo cáo dòng tiền và theo dõi hóa đơn tham khảo [Wallet](https://budgetbakers.com/).

## Đã kiểm tra

Đã chạy kiểm tra trên Chromium với hồ sơ trình duyệt riêng, qua máy chủ tệp tĩnh.

1. Sổ mới mở màn hình thiết lập, ba ví có số dư gốc bằng 0, các danh sách tài chính và nhật ký đều trống.
2. Rà soát mã ứng dụng và tài nguyên văn bản để kiểm tra các chuỗi số tiền cũ và nút nạp dữ liệu đã gỡ.
3. Nhập lần lượt 2 triệu và 3 triệu cho hai ví được tổng 5 triệu. Sửa ví đầu thành 2,5 triệu cho tổng 5,5 triệu.
4. Kiểm tra tạo, sửa và xóa ví, giao dịch, ngân sách, mục tiêu, hóa đơn, lịch định kỳ và danh mục; kiểm tra rút tiền mục tiêu và dừng lịch.
5. Tám màn hình khi chưa có giao dịch hiển thị giá trị hữu hạn; biểu đồ thu chi và cơ cấu chi trả trạng thái trống.
6. Xác nhận XOA tạo bản tải xuống chứa giao dịch trước khi đặt lại. Sau đó tổng tiền, giao dịch và nhật ký về 0.
7. Kiểm tra cả ba lựa chọn nâng cấp và tải lại sau từng lựa chọn. Dọn theo dấu giữ giao dịch tự nhập và ngân sách chưa phân loại.
8. Mở lại cùng hồ sơ sau khi đóng Chromium đọc được giao dịch và số dư từ IndexedDB. Khôi phục JSON tái lập đúng sổ.
9. Năm ảnh sticker tải được. Đã kiểm tra ngữ cảnh trống, lời chào, ngân sách, thông báo lưu và các mốc tiết kiệm.
