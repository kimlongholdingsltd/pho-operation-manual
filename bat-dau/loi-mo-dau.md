# Lời mở đầu

> Bạn đang mở **Bộ Cẩm Nang Mở & Vận Hành Quán Phở** — bộ tài liệu được viết cho người
> làm thật, bán thật, đối soát tiền thật. Mỗi chương trả lời một câu hỏi cụ thể trong
> ngày vận hành, không phải một bài lý thuyết để đọc cho biết.

## Vì sao có bộ cẩm nang này

Mở quán phở không khó ở chỗ “biết nấu”. Khó ở chỗ giữ được **cùng một vị**, **cùng một
định lượng**, **cùng một mức giá vốn** qua nhiều mẻ nấu, nhiều ca, nhiều nhân viên và
nhiều đợt tăng giá nguyên liệu. Phần lớn quán mới mất tiền không phải vì bán ế, mà vì:

- Định lượng thịt, bánh, nước dùng thay đổi theo tay người ra tô.
- Hao hụt sơ chế không được cân, không biết mất ở đâu.
- Giá vốn tính bằng cảm giác, đến cuối tháng mới thấy âm.
- Quy trình nằm trong đầu chủ quán; nhân viên nghỉ là quán mất chuẩn.

Bộ cẩm nang này biến những việc trên thành **quy trình có bước, có biểu mẫu, có số đo
và có ngưỡng cảnh báo**. Tất cả được viết dưới dạng tài liệu có phiên bản (Docs-as-Code)
để sửa, review và chuyển thẳng thành phần mềm quản lý khi quán lớn lên.

## Ba nguyên tắc xuyên suốt

1. **Số phải có căn cứ.** Mỗi con số định lượng đều đến từ công thức, hóa đơn nhập hàng
   hoặc kết quả cân đo thực tế. Chỗ nào chưa có dữ liệu, tài liệu ghi rõ
   `TBD_OWNER_INPUT` để chủ quán tự điền — tuyệt đối không bịa số cho đẹp.
2. **Cầm tay chỉ việc.** Quy trình vận hành (SOP) trong Chương 03 có đủ 6 phần: mục
   tiêu, người thực hiện, tần suất, các bước, tiêu chuẩn nghiệm thu, lỗi thường gặp.
   Đọc xong là làm được ngay trong ca.
3. **Dữ liệu sẵn sàng cho phần mềm.** Mọi công thức, định lượng, hệ số hao hụt được tách
   thành biến số trong các file `.yaml` của `01-financial-models/`. Đội lập trình chuyển
   thẳng thành database mà không cần đoán nghĩa.

## Ai nên đọc, đọc theo thứ tự nào

| Bạn là | Bắt đầu từ | Mục tiêu |
|---|---|---|
| Người lần đầu mở quán | Chương 02 → 01 → 03 | Hiểu vốn, mặt bằng, thiết bị trước khi ký hợp đồng; sau đó chốt giá vốn và quy trình nấu |
| Chủ quán đang vận hành | Chương 01 → 03 → 05 | Soi lại food cost, siết định lượng, in biểu mẫu và chạy checklist hằng ngày |
| Quản lý ca / bếp trưởng | Chương 03 + 04 | Nắm SOP, biểu mẫu nghiệm thu và cách đào tạo nhân viên mới |
| Kế toán / người đối soát | Chương 01 + biểu mẫu Chương 03 | Đối chiếu giá nhập, hao hụt, doanh thu và điểm hòa vốn |
| Đội phát triển phần mềm | `01-financial-models/*.yaml` + Chương 06 | Lấy schema dữ liệu, công thức và đặc tả phân hệ |

## Đọc gì trước khi vào chương chuyên môn

Trước khi mở Chương 01, hãy đọc bài
**[Hướng dẫn đọc & sử dụng biểu mẫu](/bat-dau/huong-dan-doc-va-su-dung-bieu-mau)**.
Bài này giải thích cấu trúc 3 phần của bộ cẩm nang, quy tắc điền bảng định lượng COGS
(cột định mức cố định nào không được sửa, cột giá nguyên liệu thực tế nào phải cập nhật
hằng tuần) và có sẵn một bảng mẫu đã điền đầy đủ để bạn đối chiếu.

## Cần hỗ trợ

- **Email:** [kimlongholdings.ltd@gmail.com](mailto:kimlongholdings.ltd@gmail.com)
- **Zalo:** [0938983385](https://zalo.me/0938983385)

Khi gửi yêu cầu, kèm theo ảnh chụp biểu mẫu đang dùng và tên chương đang đọc để được
hướng dẫn đúng chỗ.
