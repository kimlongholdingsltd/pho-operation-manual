# Landing Page Bán Hàng — Cẩm Nang Mở & Vận Hành Quán Phở (v1.4.0)

**URL công khai (đã deploy):** <https://cam-nang-quan-pho.pages.dev>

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
├── assets/               # ảnh gốc chất lượng cao (giữ làm nguồn, không serve trực tiếp)
│   └── optimized/        # WebP nhiều kích thước + JPEG fallback dùng trên trang
└── README.md             # hướng dẫn này
```

> **Ảnh:** `index.html` chỉ tham chiếu các file trong `assets/optimized/`. Khi thay ảnh
> gốc trong `assets/`, chạy lại quy trình nén (ImageMagick `convert -resize … -quality 82
> -define webp:method=6`) để sinh lại bộ WebP/JPEG tương ứng trước khi push.

Toàn bộ CSS và JS được nhúng inline trong `index.html` để deploy chỉ cần **1 file**
mà vẫn giữ nguyên hiệu ứng (FAQ accordion, copy nhanh, modal xem trước cấu trúc,
modal điều khoản pháp lý).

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

Landing Page **không hard-code** STK/ngân hàng/số tiền — mọi thứ lấy từ response
của `POST /api/orders`. Muốn đổi từ tài khoản cá nhân sang tài khoản công ty:
sửa biến môi trường (hoặc `wrangler secret put`), **không cần sửa code giao diện**.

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

---

## 4. Các placeholder còn lại trong `index.html`

Thông tin ngân hàng đã chuyển sang Worker, nhưng **thông tin pháp nhân ở footer**
vẫn sửa trực tiếp trong `index.html`:

| Nội dung | Vị trí |
|---|---|
| Mã số thuế | Khối footer — `Mã số thuế` |
| Địa chỉ trụ sở | Khối footer — `Địa chỉ trụ sở` |
| Hotline / Zalo hỗ trợ | Footer + nút Zalo ở bước thanh toán + câu hỗ trợ `0938983385` |
| Email hỗ trợ | Khối footer — `Email` |

> Số Zalo `0938983385` xuất hiện ở: nút hỗ trợ sau thanh toán, câu “Chưa nhận được email”,
> và footer. Khi đổi số, sửa cả `href="https://zalo.me/..."` lẫn chữ hiển thị.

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
2. Chọn thư mục `landing-page/` trên máy (chỉ cần đúng `index.html`).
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
5. Bấm thử trên điện thoại: nhập email sai → hiện lỗi; SĐT sai → hiện lỗi;
   nhập đúng → hiện QR, STK, chủ TK, số tiền, nội dung `CNPHOxxxx`.
6. Bấm **Copy nội dung** / **Copy số tài khoản** → hiện “Đã sao chép ✓”.
7. Quét QR bằng app ngân hàng → số tiền và nội dung được điền sẵn đúng.
8. Chuyển khoản thử 499.000đ đúng nội dung → nhận email hướng dẫn trong 1–2 phút.
9. Mở https://cam-nang-quan-pho.pages.dev bằng cửa sổ ẩn danh — xác nhận trang
   vào thẳng và đang chạy đúng bản mới nhất.

---

## 7. Quan hệ với Web Docs (`docs/`)

`landing-page/` **không** bị Web Docs xử lý: thư mục này đã được thêm vào `srcExclude`
trong `docs/.vitepress/config.mts` (`'landing-page/**'`). Vì vậy chạy
`npm run docs:build` ở thư mục `docs/` **hoàn toàn không bị ảnh hưởng**.
