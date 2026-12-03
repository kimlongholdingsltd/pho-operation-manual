# Landing Page Bán Hàng — Cẩm Nang Mở & Vận Hành Quán Phở (v1.6.0)

**URL công khai (đã deploy):** <https://cam-nang-quan-pho.pages.dev>

## Cập nhật v1.6.0 — Nhận file Excel & đăng ký tư vấn tự động

- **Tầng 1 · Lead magnet 0đ tải ngay:** nút “🎁 Nhận miễn phí File Excel Tính Hòa Vốn
  (Bản rút gọn)” mở form 3 trường **Họ tên · Số điện thoại/Zalo · Tỉnh/Thành phố**.
  Bấm “Nhận file ngay” → gửi đăng ký về `POST /api/leads` → hiện ngay nút tải
  `/downloads/bang-tinh-hoa-von-pho-kim-rut-gon.xlsx`, kèm lời mời kết nối Zalo
  `0938.983.385`. Không còn phải chờ đội ngũ gửi file tay.
- **Tầng 3 · Đăng ký tư vấn theo vùng:** section neo `#dang-ky-tu-van` có form
  **Họ tên · Số điện thoại/Zalo · Địa chỉ/Tỉnh thành · Nhu cầu tư vấn**. Dữ liệu gửi về
  `POST /api/leads` để phân bổ nhân sự phụ trách khu vực; sau khi gửi hiện xác nhận
  “Đã ghi nhận thông tin. Phụ trách khu vực của Phở Kim sẽ liên hệ lại qua Zalo/SĐT
  trong giờ hành chính.”
- **Tầng 2 · Sản phẩm cốt lõi 499.000đ:** hộp thoại đặt mua hiển thị **thông tin nhận tiền
  đầy đủ** (ngân hàng, số tài khoản, chủ tài khoản, số tiền, nội dung mẫu) + nút
  “Sao chép số tài khoản” chạy trên cả di động và máy tính. Sau khi tạo đơn, bảng thông tin
  động thay thế và có thêm nút sao chép nội dung chuyển khoản.
- **Liên hệ nhanh:** cụm FAB cố định góc dưới bên phải gồm **Đăng ký tư vấn** (cuộn mượt
  tới `#dang-ky-tu-van`), **Chat Zalo** và **Messenger**. Đã bỏ nút gọi điện trực tiếp.
  Trên màn hình ≤ 560px, cụm nút thu về icon tròn để không che nội dung.
- **Pháp lý:** 3 link footer mở modal đầy đủ: Chính sách bảo mật, Điều khoản sử dụng,
  Chính sách hoàn tiền & hỗ trợ. Hỗ trợ deep-link trực tiếp (`#legal-privacy`,
  `#legal-terms`, `#legal-refund`, `#checkout-modal`).
- **Thương hiệu:** đồng bộ tên “Phở Kim” ở header, hero, footer, meta title/description.

Trang bán hàng **độc lập** (single-page static website), tách biệt hoàn toàn với
Web Docs nội bộ trong `docs/`. Trang này được thiết kế để **xuất bản công khai
ra Internet** — khách bấm từ link Bio TikTok / Reels / Zalo vào là đọc và chốt đơn,
không cần đăng nhập OTP.

- Công nghệ: **HTML5 + CSS3 (biến CSS, Flexbox/Grid) + Vanilla JavaScript**.
- Không framework, không font/thư viện ngoài → trang nhẹ, tải nhanh trên 4G.
- Ảnh minh họa dùng `<picture>` + **WebP responsive** (`srcset` 800/1200/1600w),
  ảnh Hero tải ưu tiên (`fetchpriority="high"`), các ảnh còn lại `loading="lazy"`.
- Responsive 100%, **Mobile-first**.
- **Đơn vị chủ quản:** Công ty TNHH Kim Long Holdings.
- Chốt đơn theo **Giải pháp 2**: khách nhập Email + SĐT → nhận **mã QR VietQR động**
  gắn đúng mã đơn → chuyển khoản → Worker tự cấp quyền Web Docs và gửi email.

## Cấu trúc

```
landing-page/
├── index.html            # toàn bộ giao diện + CSS + JS nằm gọn trong 1 file
├── downloads/            # file Excel mẫu khách tải trực tiếp sau khi để lại thông tin
│   └── bang-tinh-hoa-von-pho-kim-rut-gon.xlsx
├── assets/               # ảnh gốc chất lượng cao (giữ làm nguồn, không serve trực tiếp)
│   └── optimized/        # WebP nhiều kích thước + JPEG fallback dùng trên trang
└── README.md             # hướng dẫn này
```

> **Ảnh:** `index.html` chỉ tham chiếu các file trong `assets/optimized/`. Khi thay ảnh
> gốc trong `assets/`, chạy lại quy trình nén (ImageMagick `convert -resize … -quality 82
> -define webp:method=6`) để sinh lại bộ WebP/JPEG tương ứng trước khi push.

Toàn bộ CSS và JS được nhúng inline trong `index.html` để deploy chỉ cần **1 file**
mà vẫn giữ nguyên hiệu ứng: FAQ accordion, sao chép nhanh (có fallback cho WebView
Zalo/Facebook và iOS), modal xem trước cấu trúc, modal đặt mua 499.000đ,
modal quà tặng Excel hòa vốn, 3 modal pháp lý và cụm nút liên hệ nổi.

---

## 1. Luồng chốt đơn tự động (Giải pháp 2)

```
Khách nhập Email + SĐT Zalo
        │
        ▼
POST https://pho-auto-provisioning.kimlongholdings-ltd.workers.dev/api/orders
        │  { "email": "...", "phone": "0912345678" }
        ▼
Worker sinh mã đơn CNPHOxxxx, lưu ORDERS_KV (TTL 7 ngày)
        │
        ▼
Landing Page hiển thị: QR VietQR động + STK + chủ TK + số tiền + nội dung CNPHOxxxx
        │
        ▼
Khách quét QR / chuyển khoản đúng nội dung
        │
        ▼
SePay → Worker /webhook/sepay → khớp mã đơn → tự cấp quyền Zero Trust
        │                                              + gửi email hướng dẫn
        ▼
Khách mở email, đăng nhập Web Docs bằng OTP
```

**Điểm quan trọng:**

- Số tiền và nội dung chuyển khoản do hệ thống sinh, khách không tự gõ → giảm sai sót.
- Email khách **không** nằm trong nội dung chuyển khoản (tránh ngân hàng xóa `@`, dấu chấm).
- Email chỉ được lưu trong Cloudflare KV gắn với mã đơn, tự hết hạn sau 7 ngày.
- Nếu khách chuyển khoản sai nội dung, Worker gửi cảnh báo cho admin để xử lý tay qua `/admin`.

---

## 2. Cấu hình tài khoản ngân hàng (không sửa HTML)

Toàn bộ thông tin nhận tiền nằm trong **biến môi trường của Worker**
`auto-provisioning-worker/wrangler.toml` (mục `[vars]`) hoặc Secrets trên Dashboard:

| Biến | Ý nghĩa | Ví dụ |
|---|---|---|
| `BANK_CODE` | Mã ngân hàng chuẩn VietQR | `TCB`, `MB`, `VCB`, `ACB` |
| `BANK_ACCOUNT_NO` | Số tài khoản nhận tiền | `656898989` |
| `BANK_ACCOUNT_NAME` | Tên chủ tài khoản hiển thị | `CÔNG TY TNHH KIM LONG HOLDINGS` |
| `ORDER_AMOUNT` | Số tiền thanh toán (VNĐ) | `499000` |

Thông tin ngân hàng hiển thị **trong hộp thoại đặt mua trước khi tạo đơn** lấy từ hằng số
`BANK_FALLBACK` trong `index.html` (hiện là TCB · 656898989 · CÔNG TY TNHH KIM LONG HOLDINGS
· 499.000đ). Sau khi khách bấm tạo đơn, thông tin động từ response `POST /api/orders`
sẽ thay thế và bảng tĩnh được ẩn đi.

> **Quan trọng:** khi đổi tài khoản nhận tiền, phải sửa **cả hai nơi**:
> `[vars]` trong `auto-provisioning-worker/wrangler.toml` (hoặc Secret trên Dashboard)
> **và** `BANK_FALLBACK` trong `landing-page/index.html`, nếu không khách sẽ thấy
> thông tin cũ trước khi bấm tạo đơn.

> Nếu Worker trả lỗi `bank_not_configured`, nghĩa là thiếu một trong ba biến
> `BANK_CODE`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`.

---

## 3. API tạo đơn hàng

**Endpoint:** `POST https://pho-auto-provisioning.kimlongholdings-ltd.workers.dev/api/orders`

Request:

```json
{ "email": "khachhang@gmail.com", "phone": "0912345678" }
```

Response `201`:

```json
{
  "orderCode": "CNPHO8492",
  "bankCode": "TCB",
  "bankAccountNo": "656898989",
  "bankAccountName": "CÔNG TY TNHH KIM LONG HOLDINGS",
  "amount": 499000,
  "qrUrl": "https://img.vietqr.io/image/TCB-656898989-compact2.png?amount=499000&addInfo=CNPHO8492&accountName=..."
}
```

- Email phải đúng định dạng; SĐT Việt Nam 10 số (chấp nhận `+84`, khoảng trắng, dấu chấm).
- CORS chỉ mở cho `https://cam-nang-quan-pho.pages.dev` và `localhost` / `127.0.0.1`.
- Mã đơn gồm `CNPHO` + 4 ký tự in hoa/số, kiểm tra trùng trong KV trước khi lưu.

Lỗi thường gặp: `400 invalid_email`, `400 invalid_phone`, `500 bank_not_configured`,
`500 orders_kv_not_configured`.

### 3.1. API nhận đăng ký (Excel miễn phí + tư vấn theo khu vực)

**Endpoint:** `POST https://pho-auto-provisioning.kimlongholdings-ltd.workers.dev/api/leads`

Cùng Worker `auto-provisioning-worker`, dùng chung `ORDERS_KV` (key `lead:*`, TTL 1 năm).

Tầng 1 — khách tải file Excel miễn phí:

```json
{ "type": "excel", "fullName": "Nguyễn Văn A", "phone": "0912345678", "province": "TP.HCM — Quận 7" }
```

Tầng 3 — khách đăng ký tư vấn theo vùng:

```json
{
  "type": "consult",
  "fullName": "Nguyễn Văn A",
  "phone": "0912345678",
  "province": "12 Nguyễn Trãi, Q.5, TP.HCM",
  "need": "tham-dinh-mat-bang"
}
```

`need` nhận một trong các slug trên form: `tham-dinh-mat-bang`, `ra-soat-that-thoat`,
`setup-van-hanh`, `dong-hanh-1-1`, `khac`.

Response `200`:

```json
{ "status": "ok", "leadId": "…UUID…", "message": "Đã ghi nhận thông tin đăng ký." }
```

- Họ tên 2–80 ký tự; SĐT Việt Nam 10 số (chấp nhận `+84`, khoảng trắng, dấu chấm);
  Tỉnh/Thành 2–120 ký tự.
- Lỗi: `400 invalid_type` / `invalid_full_name` / `invalid_phone` / `invalid_province`,
  `413 body_too_large`, `500 leads_kv_not_configured`.
- Nếu cấu hình `LEAD_WEBHOOK_URL`, Worker POST JSON lead sang webhook đó chạy nền; lỗi
  webhook chỉ ghi log, không chặn khách tải file.
- Xem lead đã lưu:

```bash
cd auto-provisioning-worker
npx wrangler kv key list --binding ORDERS_KV --prefix "lead:"
npx wrangler kv key get --binding ORDERS_KV "lead:<createdAt>:<uuid>"
```

---

## 4. Các placeholder còn lại trong `index.html`

Thông tin ngân hàng động lấy từ Worker; bảng hiển thị trước khi tạo đơn lấy từ
`BANK_FALLBACK` trong JS. **Thông tin pháp nhân ở footer** vẫn sửa trực tiếp trong `index.html`:

| Nội dung | Vị trí |
|---|---|
| Mã số thuế | Khối footer — `Mã số thuế` |
| Địa chỉ trụ sở | Khối footer — `Địa chỉ trụ sở` |
| Hotline / Zalo hỗ trợ | Footer + nút Zalo ở bước thanh toán + câu hỗ trợ `0938983385` |
| Email hỗ trợ | Khối footer — `Email` |
| Fallback ngân hàng | `BANK_FALLBACK` trong `<script>` cuối `index.html` |

> Số Zalo `0938983385` xuất hiện ở: Hero (nút quà tặng), Tầng 3 tư vấn 1-1, bước thanh toán,
> cụm FAB, footer và các modal pháp lý. Khi đổi số, sửa cả `href="https://zalo.me/..."`,
> `tel:...` lẫn chữ hiển thị.
>
> Messenger dùng link `https://m.me/1402352619636386` ở Tầng 3, cụm FAB, bước thanh toán
> và footer.

---

## 5. Deploy lên Cloudflare Pages (công khai, riêng biệt với Web Docs)

Đây là dự án **tĩnh** nên deploy nhanh, không cần build step. Web Docs nội bộ chạy ở
worker khác; landing page đã được deploy thành **một dự án Cloudflare Pages riêng**:

- **URL công khai:** https://cam-nang-quan-pho.pages.dev
- **Tên dự án Pages:** `cam-nang-quan-pho`
- **Build output directory:** `landing-page`

Các bước dưới đây dùng khi cần tạo lại dự án hoặc deploy từ đầu.

### Cách 1 — Cloudflare Pages qua Git (khuyến nghị)

1. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Chọn repo `pho-operation-manual` (chung repo cũng được, vì thư mục tách biệt).
3. Cấu hình build:
   - **Build command:** *(để trống)* — trang tĩnh, không cần build.
   - **Build output directory:** `landing-page`
4. Nhấn **Save and Deploy**. Cloudflare serve `landing-page/index.html` tại
   `https://cam-nang-quan-pho.pages.dev`.

### Cách 2 — Upload thủ công (nhanh, không cần Git)

1. **Workers & Pages → Create → Pages → Upload assets**.
2. Chọn thư mục `landing-page/` trên máy — cần cả `index.html`, thư mục `assets/`
   và thư mục `downloads/` (chứa file Excel khách tải về).
3. Đặt tên dự án (dùng đúng `cam-nang-quan-pho` nếu muốn giữ URL hiện tại), nhấn
   **Deploy**. Xong — link công khai dạng `https://cam-nang-quan-pho.pages.dev`.

### (Tuỳ chọn) Gắn domain riêng

**Custom domains** → thêm domain riêng (vd: `camnangpho.example.com`) rồi trỏ CNAME
theo hướng dẫn của Cloudflare. Khi có domain mới, nhớ bổ sung domain đó vào
`CORS_ORIGIN_RULES` trong `auto-provisioning-worker/src/index.ts` và deploy lại Worker.

### Khi cập nhật

- Cách 1: push commit mới lên Git → Cloudflare tự deploy lại.
- Cách 2: upload lại `index.html`.

---

## 6. Kiểm tra trước khi chạy chính thức

1. Worker đã cấu hình đủ `BANK_CODE`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`,
   `ORDER_AMOUNT` và binding `ORDERS_KV`; `POST /api/orders` trả `201` kèm `qrUrl`.
2. Đã thay đúng thông tin pháp nhân ở footer (MST, địa chỉ, Zalo, email).
3. Link Zalo `https://zalo.me/0938983385` trỏ đúng Zalo hỗ trợ.
4. Link Web Docs trong email và trong câu hỏi FAQ trỏ đúng domain đang chạy.
5. Bấm nút Hero/Header “Nhận Cẩm Nang” → hộp thoại đặt mua mở, thấy đủ **ngân hàng,
   số tài khoản, chủ tài khoản, số tiền, nội dung mẫu** trước khi tạo đơn.
6. Bấm thử trên điện thoại: nhập email sai → hiện lỗi; SĐT sai → hiện lỗi;
   nhập đúng → hiện QR, STK, chủ TK, số tiền, nội dung `CNPHOxxxx`.
7. Bấm **Sao chép số tài khoản** / **Sao chép nội dung** ở cả bảng tĩnh và bảng động
   → hiện “Đã sao chép ✓”; dán thử vào ghi chú để xác nhận đúng nội dung.
8. Quét QR bằng app ngân hàng → số tiền và nội dung được điền sẵn đúng.
9. Chuyển khoản thử 499.000đ đúng nội dung → nhận email hướng dẫn trong 1–2 phút.
10. Bấm nút “🎁 Nhận miễn phí File Excel Tính Hòa Vốn” → modal mở form 3 trường;
    nhập sai họ tên/SĐT/tỉnh → hiện lỗi đúng trường; nhập đúng → nút tải
    `/downloads/bang-tinh-hoa-von-pho-kim-rut-gon.xlsx` hiện ngay, file mở được bằng
    Excel/Google Sheets, kèm lời mời Zalo `0938.983.385`.
11. Cuộn tới `#dang-ky-tu-van`, gửi form tư vấn (đủ 4 trường + chọn nhu cầu) → hiện đúng
    thông báo “Đã ghi nhận thông tin. Phụ trách khu vực của Phở Kim sẽ liên hệ lại qua
    Zalo/SĐT trong giờ hành chính.”
12. Bấm 3 link footer → mở đúng modal Chính sách bảo mật / Điều khoản sử dụng /
    Chính sách hoàn tiền & hỗ trợ, nội dung cuộn được trên điện thoại.
13. Kiểm tra cụm FAB: **Đăng ký tư vấn** (cuộn mượt tới `#dang-ky-tu-van`), Chat Zalo,
    Messenger (`https://m.me/1402352619636386`); không còn nút `tel:`; trên màn hình hẹp
    chỉ hiện icon tròn.
14. Mở https://cam-nang-quan-pho.pages.dev bằng cửa sổ ẩn danh — xác nhận trang
    vào thẳng và đang chạy đúng bản mới nhất.

---

## 7. Quan hệ với Web Docs (`docs/`)

`landing-page/` **không** bị Web Docs xử lý: thư mục này đã được thêm vào `srcExclude`
trong `docs/.vitepress/config.mts` (`'landing-page/**'`). Vì vậy chạy
`npm run docs:build` ở thư mục `docs/` **hoàn toàn không bị ảnh hưởng**.
