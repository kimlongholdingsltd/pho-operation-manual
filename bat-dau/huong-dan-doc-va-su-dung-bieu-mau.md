# Hướng dẫn đọc & sử dụng biểu mẫu

> Bài này là **cửa vào của toàn bộ Cẩm Nang**. Đọc hết một lần trước khi mở Chương 01.
> Mục tiêu: bạn biết bộ tài liệu gồm những phần nào, biết bảng định lượng COGS có những
> cột nào được sửa và không được sửa, và biết cách điền một bảng giá vốn đúng ngay từ
> lần đầu — không phải mò lại từ đầu.

---

## 1. Cấu trúc 3 phần của Cẩm Nang

Bộ cẩm nang được tổ chức thành **3 phần theo đúng trình tự ra quyết định của một chủ
quán**: chuẩn bị — vận hành — bán hàng & số hóa. Mỗi phần gồm các chương đánh số 01–06.

| Phần | Chương | Trả lời câu hỏi | Đọc khi nào |
|---|---|---|---|
| **Phần I — Chuẩn bị & Tài chính** | 01 · Mô hình tài chính<br>02 · Mở quán & Mặt bằng | Cần bao nhiêu vốn? Giá vốn mỗi tô là bao nhiêu? Thuê mặt bằng, mua thiết bị, xin giấy phép ra sao? | Trước khi ký hợp đồng thuê và trước khi chốt menu |
| **Phần II — Vận hành & Nhân sự** | 03 · Quy trình vận hành (SOP)<br>04 · Nhân sự & Đào tạo | Mỗi mẻ nấu, mỗi ca bán phải làm đúng bước nào? Ai làm? Nghiệm thu bằng gì? | Hằng ngày, trong ca vận hành |
| **Phần III — Bán hàng & Chuyển hóa số** | 05 · Marketing & Khai trương<br>06 · Đặc tả ứng dụng quản lý | Bán ở đâu, giá bao nhiêu, chạy khai trương thế nào? Khi mở rộng thì đưa dữ liệu vào phần mềm ra sao? | Khi chuẩn bị khai trương và khi cần mở rộng |

**Thứ tự đọc khuyến nghị:**

| Bạn là | Lộ trình | Lý do |
|---|---|---|
| Người lần đầu mở quán | **02 → 01 → 03 → 04 → 05** | Chốt được mặt bằng – vốn – thiết bị trước, rồi mới tính giá vốn và quy trình nấu |
| Chủ quán đang vận hành | **01 → 03 → 05** | Soi lại food cost, siết định lượng, in biểu mẫu và chạy checklist hằng ngày |
| Quản lý ca / bếp trưởng | **03 → 04** | Nắm SOP, biểu mẫu nghiệm thu và cách đào tạo người mới |
| Kế toán / người đối soát | **01 → biểu mẫu Chương 03** | Đối chiếu giá nhập, hao hụt, doanh thu và điểm hòa vốn |
| Đội phát triển phần mềm | **`01-financial-models/*.yaml` → 06** | Lấy schema dữ liệu, công thức và đặc tả phân hệ |

> Kho `00-raw-notes/` là ghi chú gốc, **không xuất bản**. Mọi số liệu dùng để vận hành
> nằm trong các chương 01–06 và các file `.yaml` của `01-financial-models/`.

---

## 2. Cách điền bảng định lượng COGS

Bảng định lượng COGS xuất hiện ở hai nơi và **dùng chung một logic**:

- **Bản Excel:** sheet `Tinh-Gia-Von-Food-Cost` trong
  [Bộ Công Cụ Tài Chính](/downloads/Bo-Cong-Cu-Tai-Chinh-Quan-Pho-v1.1.xlsx).
- **Bản Markdown:** các bảng trong Chương 01 và
  [`03-sop-operations/forms/`](/03-sop-operations/forms/phieu-ra-to-chuan).

### 2.1. Ba nhóm cột — phân biệt trước khi điền

| Nhóm cột | Các cột cụ thể | Ai chốt | Khi nào được đổi | Có được gõ tay? |
|---|---|---|---|---|
| **A. Định mức cố định** | `Định lượng/mẻ`, `Đơn vị`, `Gram ra tô (g)`, `Hệ số thu hồi`, `Số tô/mẻ` | Chủ quán + bếp trưởng, sau khi cân đo thực tế | Chỉ khi **đổi công thức hoặc đổi cỡ tô**; mỗi lần đổi phải ghi phiên bản | Được — nhưng phải có căn cứ cân đo, không sửa cho “đẹp số” |
| **B. Giá thực tế tại địa phương** | `Đơn giá nhập (đ/kg, đ/L, đ/kWh)`, `Giá bán 1 tô`, `Biến phí kênh 1 tô`, `Chi phí cố định/tháng` | Chủ quán / kế toán | **Cập nhật mỗi tuần** hoặc mỗi khi nhà cung cấp báo đổi giá | Được — đây là cột phải thay thường xuyên |
| **C. Cột tự tính** | `Thành tiền/mẻ`, `Gram thô mua`, `Giá vốn/tô`, `Food cost %`, `Lãi đóng góp`, `Điểm hòa vốn` | Excel / công thức | Không đổi | **Không** — tuyệt đối không gõ tay vào ô xanh |

**Quy ước màu trong file Excel:** ô **vàng** = chủ quán nhập; ô **xanh** = công thức tự
tính. Nếu ô xanh ra số sai, nguyên nhân luôn nằm ở một ô vàng phía trước — sửa ô vàng,
không sửa ô xanh.

### 2.2. Trình tự điền 7 bước

1. **Chọn đúng sheet.** Mở `Tinh-Gia-Von-Food-Cost`; không điền vào sheet dự toán vốn.
2. **Điền giá bán và ngưỡng.** Giá bán 1 tô, ngưỡng mục tiêu toàn menu (35–38%), trần
   món chủ lực nhiều thịt (42–45%).
3. **Giữ nguyên định mức cố định.** Chỉ sửa khi bạn đã cân lại định lượng thực tế.
4. **Nhập đơn giá nhập thực tế.** Lấy từ hóa đơn chợ/sỉ của tuần gần nhất, **cùng đơn
   vị** với cột `Đơn vị` (đ/kg, đ/L, đ/kWh).
5. **Nhập hệ số thu hồi.** Dùng số chuẩn trong tài liệu (nạm 0,68; gầu 0,65; rau thơm
   0,85). Chỉ thay khi phiếu cân luộc của bạn đo được số khác.
6. **Đọc cột giá vốn/tô và food cost.** Không cộng tay, không làm tròn trước khi chia.
7. **Ghi ngày cập nhật + nguồn giá.** Lưu tên file kèm ngày, ví dụ
   `gia-von-tuan-48-2026.xlsx`, để cuối tháng còn đối chiếu.

### 2.3. Công thức phải thuộc

| Chỉ số | Công thức |
|---|---|
| Thành tiền một nguyên liệu trong mẻ | `Định lượng/mẻ × Đơn giá nhập` |
| Giá vốn nguyên liệu cho 1 tô | `Thành tiền/mẻ ÷ Số tô/mẻ` |
| Gram thô phải mua (thịt có hao hụt) | `Gram ra tô ÷ Hệ số thu hồi` |
| Giá vốn thịt cho 1 tô | `Gram thô ÷ 1.000 × Đơn giá/kg` |
| Food cost | `Giá vốn nguyên liệu 1 tô ÷ Giá bán 1 tô` |
| Lãi đóng góp 1 tô | `Giá bán − Giá vốn nguyên liệu − Biến phí kênh` |
| Giá bán đạt ngưỡng food cost | `Giá vốn nguyên liệu ÷ Ngưỡng food cost` |
| Điểm hòa vốn (tô/ngày) | `Chi phí cố định tháng ÷ Lãi đóng góp/tô ÷ Số ngày bán/tháng` |

### 2.4. Bảy quy tắc bắt buộc

1. **Thống nhất đơn vị:** 1 kg = 1.000 g; 1 L = 1.000 mL. Không trộn kg với g trong
   cùng một cột.
2. **Phân biệt gram ra tô và gram thô mua.** Trên bát là gram **chín**; đi chợ mua là
   gram **thô**. Ví dụ nạm: 40 g chín ÷ 0,68 = 58,8 g thô.
3. **Không gõ tay vào ô tự tính.** Sai số thường đến từ việc dán đè công thức.
4. **Tính bằng số thực, chỉ làm tròn khi hiển thị.** Quy tắc đã chốt trong tài liệu:
   tính `35.963,0588đ`, hiển thị `35.963đ`.
5. **Cập nhật giá mỗi tuần.** Giá thịt bò, xương, rau biến động theo mùa; bảng giá vốn
   tháng trước không dùng để quyết định giá bán tháng này.
6. **Không trộn chi phí cố định vào giá vốn nguyên liệu.** Mặt bằng, lương, khấu hao là
   chi phí cố định — chỉ dùng khi tính điểm hòa vốn.
7. **Đọc đúng ngưỡng:** xanh khi ≤ 38% (toàn menu); vàng khi 38–45% (món chủ lực nhiều
   thịt); đỏ khi > 45% — phải xử lý trước khi bán.

### 2.5. Đọc kết quả trong 10 giây

| Food cost | Trạng thái | Việc phải làm |
|---|---|---|
| ≤ 38% | Xanh | Giữ nguyên định lượng và giá; theo dõi giá nhập hằng tuần |
| 38–45% | Vàng | Chỉ chấp nhận với món chủ lực nhiều thịt; tìm cách giảm 1–2 điểm |
| > 45% | Đỏ | Không bán ở giá hiện tại: giảm định lượng, đàm phán giá nhập hoặc tăng giá bán |

---

## 3. Bảng ví dụ mẫu đã điền sẵn

> **Cách đọc bảng này:** cột *Định lượng cố định* và *Hệ số thu hồi* là phần bạn **giữ
> nguyên** theo công thức đã chốt. Cột *Đơn giá nhập thực tế* là phần bạn **thay bằng
> hóa đơn của mình**. Cột *Giá vốn/tô* do công thức tự tính.
>
> Đơn giá dưới đây là giá tham khảo nhập sỉ đã chuẩn hóa trong
> `01-financial-models/recipe-costing-sample.yaml` (cập nhật 25/11/2026), dùng để minh
> họa cách điền — không phải giá niêm yết của mọi địa phương.

**Tô mẫu: Phở Bò Tái Chín — 60 g tái + 40 g nạm chín; mẻ nước dùng 100 L → 140 tô.**

| # | Nguyên liệu | Định lượng cố định | Hệ số thu hồi | Đơn giá nhập thực tế | Cách tính | Giá vốn/tô (đ) |
|---:|---|---|---:|---:|---|---:|
| 1 | Bánh phở | 200 g/tô | 1,00 | 16.000 đ/kg | 200 ÷ 1.000 × 16.000 | 3.200 |
| 2 | Thịt bò tái (thăn) | 60 g/tô | 1,00 | 150.000 đ/kg | 60 ÷ 1.000 × 150.000 | 9.000 |
| 3 | Nạm bò (chín) | 40 g chín/tô | 0,68 | 130.000 đ/kg | (40 ÷ 0,68) ÷ 1.000 × 130.000 | 7.647 |
| 4 | Xương bò | 20 kg/mẻ | 1,00 | 60.000 đ/kg | 20 × 60.000 ÷ 140 | 8.571 |
| 5 | Xương heo | 5 kg/mẻ | 1,00 | 30.000 đ/kg | 5 × 30.000 ÷ 140 | 1.071 |
| 6 | Điện năng ninh (nồi 100 L) | 32 kWh/mẻ | 1,00 | 3.000 đ/kWh | 32 × 3.000 ÷ 140 | 686 |
| 7 | Tôm khô (cốt ngọt) | 0,6 kg/mẻ | 1,00 | 180.000 đ/kg | 0,6 × 180.000 ÷ 140 | 771 |
| 8 | Gừng (cốt ngọt + nướng/tươi) | 1,8 kg/mẻ | 1,00 | 40.000 đ/kg | 1,8 × 40.000 ÷ 140 | 514 |
| 9 | Hành khô (nướng) | 0,25 kg/mẻ | 1,00 | 25.000 đ/kg | 0,25 × 25.000 ÷ 140 | 45 |
| 10 | Hành tây (nướng) | 0,2 kg/mẻ | 1,00 | 20.000 đ/kg | 0,2 × 20.000 ÷ 140 | 29 |
| 11 | Nước nèo — mì chính | 0,49 kg/mẻ | 1,00 | 50.000 đ/kg | 0,49 × 50.000 ÷ 140 | 175 |
| 12 | Nước nèo — đường phèn | 0,84 kg/mẻ | 1,00 | 30.000 đ/kg | 0,84 × 30.000 ÷ 140 | 180 |
| 13 | Nước nèo — hạt nêm | 0,35 kg/mẻ | 1,00 | 75.000 đ/kg | 0,35 × 75.000 ÷ 140 | 188 |
| 14 | Nước nèo — muối trắng | 0,28 kg/mẻ | 1,00 | 8.000 đ/kg | 0,28 × 8.000 ÷ 140 | 16 |
| 15 | Nước nèo — nước mắm cốt | 2,45 kg/mẻ | 1,00 | 80.000 đ/kg | 2,45 × 80.000 ÷ 140 | 1.400 |
| 16 | Dầu hương vị (đồ thơm lớp 3) | 1 L/mẻ | 1,00 | 65.800 đ/L | 1 × 65.800 ÷ 140 | 470 |
| 17 | Hành lá, rau thơm, giá đỗ | 1 suất phân bổ/tô | 0,85 | 1.200 đ/suất | Phân bổ theo hóa đơn chợ | 1.200 |
| 18 | Chanh, ớt, tương, thìa đũa | 1 suất phân bổ/tô | 1,00 | 800 đ/suất | Phân bổ theo hóa đơn chợ | 800 |
| | **TỔNG GIÁ VỐN NGUYÊN LIỆU** | | | | | **35.963** |

### 3.1. Đọc kết quả của bảng mẫu

| Chỉ số | Giá trị | Cách đọc |
|---|---:|---|
| Giá bán dự kiến | 45.000 đ/tô | Giá đang dùng để thử nghiệm |
| Tổng giá vốn nguyên liệu | 35.963 đ/tô | Đã gồm điện năng và dầu hương vị |
| **Food cost** | **79,9%** | Vượt trần 45% rất xa → trạng thái **đỏ** |
| Lãi gộp trước biến phí kênh | 9.037 đ/tô | 45.000 − 35.963 |
| Giá bán đạt food cost 42% | 85.626 đ/tô | 35.963 ÷ 0,42 |
| Giá bán đạt food cost 45% | 79.918 đ/tô | 35.963 ÷ 0,45 |

**Kết luận thực chiến:** đây là **tô mẫu để học cách tính**, không phải tô mẫu để bán.
Với định lượng thịt hiện tại, muốn đạt trần 45% phải bán gần 80.000đ/tô — cao hơn mặt
bằng phở phổ thông. Trước khi mở bán, chủ quán phải chọn một trong ba đòn bẩy:

1. **Giảm định lượng thịt/xương** theo phân khúc khách (ví dụ tái 50 g thay vì 60 g).
2. **Đàm phán giá nhập** với nhà cung cấp hoặc đổi nguồn thịt cùng chất lượng.
3. **Tăng giá bán / nâng cấp món** (tô đặc biệt, topping, combo) để nâng giá bình quân.

> Không được “sửa công thức cho ra 38%”. Nếu giảm định lượng, phải giảm thật và ghi lại;
> nếu tăng giá, phải thử với khách trước khi in menu.

### 3.2. Mẫu trắng để bạn điền

Photo bảng dưới đây hoặc điền trực tiếp trong Excel. Chỉ nhập 4 cột đầu; cột cuối để
công thức tự tính.

| Nguyên liệu | Định lượng cố định | Hệ số thu hồi | Đơn giá nhập thực tế | Giá vốn/tô (tự tính) |
|---|---|---|---:|---:|---:|
|  |  |  |  |  |
|  |  |  |  |  |
|  |  |  |  |  |
|  |  |  |  |  |
|  |  |  |  |  |
| **TỔNG** |  |  |  |  |

---

## 4. Bốn biểu mẫu nghiệm thu — dùng đúng lúc

| Biểu mẫu | Dùng khi nào | Tần suất | Số liệu dùng để |
|---|---|---|---|
| [Phiếu theo dõi mẻ nước dùng](/03-sop-operations/forms/phieu-me-nuoc-dung) | Mỗi mẻ ninh 100 L | Mỗi mẻ | Đối chiếu 140 tô, hao hụt nước, chi phí mẻ |
| [Phiếu cân luộc & thu hồi thịt](/03-sop-operations/forms/phieu-luoc-va-thu-hoi-thit) | Mỗi lần luộc nạm/gầu | Mỗi lần luộc | Tính `yield_factor` thực tế, so với chuẩn 0,68 / 0,65 |
| [Phiếu ra tô chuẩn](/03-sop-operations/forms/phieu-ra-to-chuan) | Đầu ca hoặc khi đổi nhân viên ra tô | Mỗi ca | Kiểm tra gram/tô, chặn thất thoát định lượng |
| [Ca mẫu điền đầy đủ](/03-sop-operations/forms/example-filled-forms) | Khi huấn luyện người mới | Một lần, dùng làm mẫu | Cho nhân viên thấy một ca đúng trông như thế nào |

**Quy tắc dùng biểu mẫu:**

- In A4, kẹp bảng theo ca, ghi **ngày – ca – người thực hiện – người kiểm tra**.
- Cân bằng cân điện tử sai số ≤ 1 g; đong bằng ca có vạch mL.
- Ghi số **cân thật**, không ghi số ước lượng hay số “cho đúng chuẩn”.
- Lưu tối thiểu **3 tháng**. Cuối tháng, đối chiếu yield thực tế với `yield_factor`
  trong `01-financial-models/ingredients-standards.yaml`.
- Nếu yield thực tế lệch **> 5%** so với chuẩn trong 2 lần liên tiếp: cập nhật lại
  `yield_factor`, báo chủ quán và điều chỉnh giá vốn trước khi chốt giá bán.

---

## 5. Quy ước đọc nhanh

| Ký hiệu / thuật ngữ | Nghĩa | Ghi chú |
|---|---|---|
| `TBD_OWNER_INPUT` | Chủ quán tự điền theo thực tế | Không phải số bịa; là chỗ trống có chủ đích |
| `yield_factor` | Khối lượng thu hồi sau sơ chế ÷ khối lượng mua vào | 0,68 = hao hụt 32% |
| `qty_raw` / `qty_net` | Lượng mua thô / lượng dùng được sau sơ chế | `qty_net = qty_raw × yield_factor` |
| `price_per_unit` | Đơn giá nhập trên một đơn vị | Phải khớp `unit` (kg, L, kWh) |
| `cost` | Giá vốn phân bổ cho 1 tô | Đơn vị VNĐ |
| Food cost | Giá vốn nguyên liệu ÷ giá bán | Ngưỡng mục tiêu 35–38%, trần 42–45% |
| Lãi đóng góp | Giá bán − giá vốn − biến phí kênh | Dùng để tính hòa vốn, không phải lợi nhuận ròng |
| Điểm hòa vốn | Số tô/ngày cần bán để bù chi phí cố định | Tính theo lãi đóng góp |

**Bản đồ file dữ liệu:**

- Định lượng & giá vốn 1 tô: `01-financial-models/recipe-costing-sample.yaml`
- Công thức nước dùng mẻ 100 L: `01-financial-models/recipe-nuoc-dung-pho-bo.yaml`
- Tiêu chuẩn nguyên liệu & hệ số thu hồi: `01-financial-models/ingredients-standards.yaml`
- Ngưỡng food cost & hòa vốn: `01-financial-models/food-cost-cogs.yaml`
- Vốn & quy mô mở quán: `01-financial-models/setup-capital-and-scale.yaml`

---

## 6. Liên hệ khi cần hỗ trợ

- **Email:** [kimlongholdings.ltd@gmail.com](mailto:kimlongholdings.ltd@gmail.com)
- **Zalo:** [0938983385](https://zalo.me/0938983385)

Khi gửi câu hỏi về một con số, kèm theo: tên biểu mẫu, ảnh chụp bảng đã điền, ngày lấy
giá và nguồn giá (chợ/siêu thị/nhà cung cấp). Có đủ 4 thông tin này mới đối chiếu được
đúng chỗ lệch.
