# pho-auto-provisioning — Worker tự động cấp quyền Web Docs

Cloudflare Worker nhận webhook biến động số dư từ **SePay.vn**, tự động cấp quyền
truy cập **Web Docs** (Cloudflare Zero Trust) và gửi email hướng dẫn qua **Resend**.

Từ phiên bản này, luồng chính là **Giải pháp 2 — tự động hóa 100% qua mã đơn gắn
với Email + VietQR động**:

1. Landing Page gọi `POST /api/orders` với `{ email, phone }`.
2. Worker sinh mã đơn duy nhất `CNPHOxxxx`, lưu vào **Cloudflare KV** (`ORDERS_KV`,
   TTL 7 ngày) và trả về **mã QR VietQR động** đúng số tiền + đúng nội dung.
3. Khách quét QR chuyển khoản; SePay gọi `POST /webhook/sepay`.
4. Worker trích mã đơn từ nội dung chuyển khoản → tra KV lấy email → thêm email vào
   **Access Policy** → gửi email hướng dẫn → đánh dấu đơn `completed`.
5. Giao dịch không khớp mã đơn nào → gửi email cảnh báo cho admin để xử lý tay qua `/admin`.

Thông tin ngân hàng (`BANK_CODE`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`,
`ORDER_AMOUNT`) nằm trong **biến môi trường**, không hard-code trong code hay
Landing Page — đổi từ tài khoản cá nhân sang tài khoản công ty chỉ cần sửa biến.

Worker còn nhận **đăng ký từ Landing Page** qua `POST /api/leads`:
- Tầng 1 — khách để lại Họ tên + SĐT/Zalo + Tỉnh/Thành để **tải File Excel hòa vốn
  miễn phí ngay**.
- Tầng 3 — khách **đăng ký tư vấn theo khu vực** kèm địa chỉ và nhu cầu tư vấn.

Lead lưu vào `ORDERS_KV` (key `lead:*`, TTL 1 năm) và có thể chuyển tiếp sang
`LEAD_WEBHOOK_URL` (tùy chọn) để đẩy về Google Sheets/CRM.

Worker độc lập hoàn toàn với `docs/` và `landing-page/`, không dùng thư viện runtime ngoài.

---

## 1. Kiến trúc luồng

```
Landing Page ──POST /api/orders──▶ Worker
   { email, phone }                  │  validate email + SĐT
                                     │  sinh CNPHOxxxx (không trùng trong KV)
                                     ▼
                              ORDERS_KV: order:CNPHOxxxx
                              { email, phone, status:"pending", createdAt }
                                     │  TTL 7 ngày
                                     ▼
                         Trả JSON: orderCode, bankCode, bankAccountNo,
                         bankAccountName, amount, qrUrl (VietQR động)

Khách quét QR ──▶ Ngân hàng ──▶ SePay.vn
                                     │ POST /webhook/sepay
                                     │ Authorization: Apikey <SEPAY_API_KEY>
                                     │ transferType = "in", amount ≥ ngưỡng
                                     ▼
                         extractOrderCodes(content) → CNPHOxxxx
                                     │
                     ┌───────────────┴────────────────┐
                     │ khớp đơn trong KV              │ không khớp
                     ▼                                ▼
       Cloudflare Access API                  Trả 200 manual_review_needed
       GET policy → PUT thêm email            + email cảnh báo ADMIN_EMAIL
                     │
                     ▼
       Resend → email hướng dẫn (BCC admin)
                     │
                     ▼
       ORDERS_KV: status = "completed"
```

Thứ tự cố ý: **cấp quyền trước, gửi email sau, cập nhật KV sau cùng**. Nếu Cloudflare
lỗi, Worker trả `500` để SePay gửi lại webhook; khách không nhận email khi quyền chưa
được cấp. Nếu đơn đã `completed`, lần gọi lại trả `already_completed` và không gửi
email trùng.

---

## 2. Yêu cầu chuẩn bị

| Thành phần | Cần có |
|---|---|
| Cloudflare | Tài khoản đang chạy Worker Web Docs + Zero Trust Access đã bật One-time PIN + quyền tạo **KV Namespace** |
| SePay | Tài khoản đã liên kết tài khoản ngân hàng, quyền tạo Webhook |
| Resend | Tài khoản đã xác minh tên miền gửi `mxos.vn`, email hỗ trợ `kimlongholdings.ltd@gmail.com` |
| Máy local | Node.js ≥ 20 và npm |

> Web Docs phải đang được bảo vệ bằng Access Application có ít nhất một policy. Worker
> chỉ **thêm email vào policy có sẵn**, không tạo policy mới.

---

## 3. Cài đặt & chạy local

```bash
cd auto-provisioning-worker
npm install
cp .dev.vars.example .dev.vars   # rồi điền các giá trị bên dưới
npm run dev                      # http://localhost:8787
```

`wrangler dev` tự tạo KV local theo binding trong `wrangler.toml`; không cần kết nối
Cloudflare thật khi thử luồng tạo đơn.

### 3.1. Thử tạo đơn (không gửi email, không cấp quyền)

```bash
curl -s -X POST "http://localhost:8787/api/orders" \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:5173" \
  -d '{"email":"khachhang@gmail.com","phone":"0912345678"}'
```

Response mong đợi (`201`): `orderCode`, `bankCode`, `bankAccountNo`,
`bankAccountName`, `amount`, `qrUrl`. Dùng `orderCode` trả về cho bước 3.2.

### 3.2. Thử webhook khớp mã đơn (CẤP QUYỀN + GỬI EMAIL THẬT)

```bash
curl -X POST "http://localhost:8787/webhook/sepay" \
  -H "Authorization: Apikey <SEPAY_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "id": 12345,
    "gateway": "Techcombank",
    "transactionDate": "2026-11-30 10:00:00",
    "transferType": "in",
    "transferAmount": 499000,
    "content": "CNPHO8492",
    "referenceCode": "FT26113012345"
  }'
```

> Thay `CNPHO8492` bằng mã vừa tạo ở bước 3.1. Lệnh này **cấp quyền thật** và
> **gửi email thật** — dùng email bạn sở hữu. `.dev.vars` đã nằm trong `.gitignore`,
> tuyệt đối không commit.

---

## 4. Lấy các biến bí mật & cấu hình

### 4.1. `SEPAY_API_KEY`

1. Đăng nhập [my.sepay.vn](https://my.sepay.vn) → **Tích hợp → Webhook**.
2. Tạo webhook mới (xem mục 7) hoặc mở webhook đã tạo.
3. Ở phần xác thực, chọn **API Key** và tạo/copy khóa.
4. SePay gửi header dạng `Authorization: Apikey <khóa>`. Code so khớp đúng chuỗi này.

> Khóa này đồng thời là **mã bảo mật Admin** để đăng nhập trang kích hoạt tay `/admin`.
> Chọn khóa dài, ngẫu nhiên và không chia sẻ ngoài chủ doanh nghiệp.

Nếu giao diện SePay cho nhập header tùy chỉnh:

- Header name: `Authorization`
- Header value: `Apikey <khóa>`

### 4.2. `CF_API_TOKEN` và `CF_ACCOUNT_ID`

1. Cloudflare Dashboard → **My Profile → API Tokens → Create Token**.
2. Chọn **Create Custom Token**, đặt tên `pho-auto-provisioning`.
3. Permissions:

   | Group | Permission |
   |---|---|
   | Account | **Access: Apps and Policies** — **Edit** |

4. Account Resources: **Include → tài khoản của bạn**.
5. Create → copy token (chỉ hiện một lần).
6. `CF_ACCOUNT_ID`: mở **Workers & Pages**, nhìn cột phải (Account ID) hoặc lấy trong URL dashboard.

### 4.3. `CF_ACCESS_APP_ID` và `CF_ACCESS_POLICY_ID`

Cách nhanh nhất là gọi API bằng token vừa tạo:

```bash
export CF_API_TOKEN="..."
export CF_ACCOUNT_ID="..."

# Liệt kê các Access Application
curl -s "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/access/apps" \
  -H "Authorization: Bearer $CF_API_TOKEN" | python3 -m json.tool
```

Tìm ứng dụng Web Docs (`pho-operation-manual...`), lấy `id` → đó là `CF_ACCESS_APP_ID`.

```bash
export CF_ACCESS_APP_ID="..."

# Liệt kê policy của ứng dụng
curl -s "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/access/apps/$CF_ACCESS_APP_ID/policies" \
  -H "Authorization: Bearer $CF_API_TOKEN" | python3 -m json.tool
```

Lấy `id` của policy đang chứa danh sách email khách → đó là `CF_ACCESS_POLICY_ID`.

> Policy phải có `decision: allow`. Worker giữ nguyên `name`, `decision`, `precedence`,
> `exclude`, `require`, các cấu hình nâng cao và toàn bộ `include` cũ; chỉ nối thêm một
> mục `{ "email": { "email": "<email khách>" } }`.

### 4.4. `RESEND_API_KEY` và `SENDER_EMAIL`

1. [resend.com](https://resend.com) → **Domains → Add Domain** → nhập `mxos.vn`.
2. Thêm các bản ghi DNS (SPF, DKIM) Resend cung cấp, chờ trạng thái **Verified**.
3. **API Keys → Create API Key** → quyền **Sending access** → copy `re_...`.
4. `SENDER_EMAIL` phải dùng địa chỉ thuộc tên miền đã xác minh, ví dụ:
   `Cẩm Nang Quán Phở - Kim Long Holdings <sale@mxos.vn>`
5. Email hỗ trợ hiển thị cho khách và nhận thư khi bấm Reply là
   `kimlongholdings.ltd@gmail.com`. Worker luôn gắn `reply_to` vào payload Resend,
   nên khách bấm Reply sẽ về thẳng hòm thư Gmail này — **không** đặt Gmail vào
   `SENDER_EMAIL` vì Resend sẽ từ chối.
6. Chưa xác minh tên miền? Resend chỉ cho gửi từ `onboarding@resend.dev` tới chính
   email chủ tài khoản — không dùng được cho khách thật.

### 4.5. `ADMIN_EMAIL`

Email quản trị/kế toán nhận:

- BCC của mọi email chào mừng (đối soát, xuất hóa đơn VAT).
- Cảnh báo khi giao dịch tiền vào không khớp mã đơn / không trích xuất được email.

Ví dụ: `kimlongholdings.ltd@gmail.com`. Nếu bỏ trống, Worker vẫn chạy nhưng không có
BCC và không gửi cảnh báo xử lý tay.

### 4.6. Cấu hình ngân hàng (VietQR động)

Đặt trong `[vars]` của `wrangler.toml` hoặc ghi đè bằng Secret cùng tên trên Dashboard:

| Biến | Ý nghĩa | Ví dụ |
|---|---|---|
| `BANK_CODE` | Mã ngân hàng chuẩn VietQR | `TCB`, `MB`, `VCB`, `ACB` |
| `BANK_ACCOUNT_NO` | Số tài khoản nhận tiền | `656898989` |
| `BANK_ACCOUNT_NAME` | Tên chủ tài khoản hiển thị | `CÔNG TY TNHH KIM LONG HOLDINGS` |
| `ORDER_AMOUNT` | Số tiền thanh toán (VNĐ) | `499000` |
| `MIN_AMOUNT` | Ngưỡng tiền vào tối thiểu (tùy chọn) | mặc định = `ORDER_AMOUNT` |

Công thức link QR:

```
https://img.vietqr.io/image/${BANK_CODE}-${BANK_ACCOUNT_NO}-compact2.png
  ?amount=${ORDER_AMOUNT}
  &addInfo=${orderCode}
  &accountName=${encodeURIComponent(BANK_ACCOUNT_NAME)}
```

Muốn đổi sang tài khoản công ty khác: sửa 4 biến trên (hoặc `wrangler secret put`),
không cần sửa `index.ts` hay `landing-page/index.html`.

### 4.7. `ORDERS_KV` (KV Namespace)

```bash
cd auto-provisioning-worker
npx wrangler kv namespace create ORDERS_KV
```

Wrangler in ra `id = "..."` → dán vào `wrangler.toml`:

```toml
[[kv_namespaces]]
binding = "ORDERS_KV"
id = "aa27fb49b1424f34a2b76706e35e0c7c"
```

> `wrangler.toml` trong repo đã trỏ tới namespace `ORDERS_KV` của tài khoản Cloudflare
> đang dùng (`aa27fb49b1424f34a2b76706e35e0c7c`). Khi tạo namespace ở tài khoản khác,
> chạy lại lệnh trên và thay `id` tương ứng.

---

## 5. Nạp secrets & deploy

```bash
cd auto-provisioning-worker
npx wrangler login

npx wrangler secret put SEPAY_API_KEY
npx wrangler secret put CF_API_TOKEN
npx wrangler secret put CF_ACCOUNT_ID
npx wrangler secret put CF_ACCESS_APP_ID
npx wrangler secret put CF_ACCESS_POLICY_ID
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put SENDER_EMAIL
npx wrangler secret put ADMIN_EMAIL

# Tùy chọn: ghi đè cấu hình ngân hàng mà không sửa wrangler.toml
# npx wrangler secret put BANK_CODE
# npx wrangler secret put BANK_ACCOUNT_NO
# npx wrangler secret put BANK_ACCOUNT_NAME
# npx wrangler secret put ORDER_AMOUNT

# Tùy chọn: đẩy lead đăng ký sang Google Sheets / Make / CRM
# npx wrangler secret put LEAD_WEBHOOK_URL

npm run deploy
```

Wrangler in ra URL dạng:

```
https://pho-auto-provisioning.<tên-tài-khoản>.workers.dev
```

Các endpoint:

| Endpoint | Dùng cho |
|---|---|
| `POST /api/orders` | Landing Page tạo đơn + lấy QR động |
| `POST /api/leads` | Landing Page gửi đăng ký Excel miễn phí / tư vấn theo khu vực |
| `POST /webhook/sepay` | SePay gọi khi có biến động số dư |
| `GET /admin` | Chủ quán kích hoạt tay |
| `POST /admin/provision` | Xử lý form kích hoạt tay |

Kiểm tra nhanh sau deploy:

```bash
# Route tồn tại, chỉ nhận POST
curl -i "https://pho-auto-provisioning.<tên-tài-khoản>.workers.dev/api/orders"
# → 405 Method Not Allowed

curl -i "https://pho-auto-provisioning.<tên-tài-khoản>.workers.dev/webhook/sepay"
# → 405 Method Not Allowed

curl -i "https://pho-auto-provisioning.<tên-tài-khoản>.workers.dev/abc"
# → 404 Not Found
```

> **Không** đặt Worker này sau Cloudflare Access. SePay và Landing Page phải gọi trực
> tiếp được. Bảo vệ webhook nằm ở API key; bảo vệ `/admin` nằm ở mật khẩu.
> CORS của `/api/orders` chỉ mở cho `https://cam-nang-quan-pho.pages.dev` và localhost.

Xem log realtime khi cần gỡ lỗi:

```bash
npm run tail
```

---

## 6. Kích hoạt tay tại `/admin` (dự phòng)

Luồng chính đã tự động, nhưng `/admin` vẫn được giữ để xử lý các trường hợp:

- Khách chuyển khoản sai/thiếu nội dung `CNPHOxxxx`.
- Mã đơn đã hết hạn 7 ngày.
- Nội dung bị ngân hàng cắt mất mã đơn.
- Khách đã chuyển tiền từ trước khi hệ thống mã đơn đi vào hoạt động.
- Muốn cấp quyền ngay trên điện thoại sau khi thấy tiền vào.

1. Mở `https://pho-auto-provisioning.<tên-tài-khoản>.workers.dev/admin`.
2. Nhập **email khách hàng** và **mã bảo mật Admin** (giá trị `SEPAY_API_KEY`).
3. Bấm **Kích hoạt quyền truy cập & Gửi Email**.

Worker thêm email vào Access Policy → gửi email hướng dẫn qua Resend → hiển thị kết quả
kèm nút **Copy tin nhắn phản hồi Zalo cho khách**.

| Tình huống | Kết quả |
|---|---|
| Email hợp lệ, chưa có trong policy | Thêm mới + gửi email hướng dẫn |
| Email đã có trong policy | Không thêm trùng + gửi lại email hướng dẫn |
| Sai mã bảo mật | `401`, hiện lỗi, email được giữ lại |
| Email sai định dạng | `400`, hiện lỗi |
| Cloudflare lỗi | `502`, chưa cấp quyền, hiện chi tiết |
| Cloudflare thành công, Resend lỗi | Quyền vẫn được giữ; màn hình cảnh báo + vẫn copy được tin Zalo |

> Trang `/admin` công khai trên Internet nhưng mọi thao tác yêu cầu `SEPAY_API_KEY` và
> được so sánh timing-safe. Khi xoay khóa phải cập nhật đồng thời trên SePay và trang này.

---

## 7. Cấu hình Webhook trên SePay.vn

1. Đăng nhập [my.sepay.vn](https://my.sepay.vn) → **Tích hợp → Webhook** → **Thêm Webhook**.
2. Điền:

   | Trường | Giá trị |
   |---|---|
   | Tên | `Cấp quyền Web Docs (Cloudflare Worker)` |
   | URL nhận webhook | `https://pho-auto-provisioning.<tên-tài-khoản>.workers.dev/webhook/sepay` |
   | Phương thức | `POST` |
   | Xác thực | **API Key** — dán đúng khóa đã dùng cho `SEPAY_API_KEY` |
   | Sự kiện | **Tiền vào** (money in) |

3. Lưu → bấm **Gửi test** (nếu có) hoặc chuyển khoản thật một giao dịch nhỏ để kiểm tra log.
4. Nếu SePay hỏi header tùy chỉnh, dùng `Authorization: Apikey <SEPAY_API_KEY>`.

SePay coi response **2xx** là gửi thành công; **4xx/5xx** sẽ được gửi lại theo cấu hình
retry. Worker trả `200` cho các trường hợp bỏ qua có chủ đích (tiền ra, dưới ngưỡng,
không khớp mã đơn) để tránh gửi lặp vô ích.

---

## 8. Luồng mã đơn & nội dung chuyển khoản

### 8.1. Tạo đơn từ Landing Page

```http
POST /api/orders
Content-Type: application/json

{ "email": "khachhang@gmail.com", "phone": "0912345678" }
```

Response:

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

Quy tắc:

- Email chuẩn hóa về chữ thường, kiểm tra cấu trúc.
- SĐT Việt Nam 10 số bắt đầu bằng `0`; chấp nhận `+84`, khoảng trắng, dấu chấm, gạch nối.
- Mã đơn `CNPHO` + 4 ký tự `A–Z0–9`, kiểm tra trùng trong `ORDERS_KV` trước khi lưu.
- KV key `order:CNPHO8492`, giá trị `{ email, phone, status:"pending", createdAt }`,
  TTL **7 ngày**.

### 8.2. Nội dung chuyển khoản

Khách **không tự gõ** nội dung — Landing Page hiển thị đúng mã đơn và nút Copy:

```
CNPHO8492
```

Worker nhận diện mã dạng `CNPHO[A-Z0-9]{4}`, không phân biệt hoa/thường, và yêu cầu
không dính thêm chữ/số ở hai đầu để tránh cắt nhầm. Ví dụ hợp lệ:

```
CNPHO8492
CK CNPHO8492
chuyen khoan cnpho8492
```

### 8.3. Worker xử lý khi có tiền vào

1. Xác thực SePay, chỉ nhận `transferType = "in"`, số tiền ≥ `MIN_AMOUNT`
   (mặc định bằng `ORDER_AMOUNT`).
2. Trích các mã `CNPHOxxxx` trong `content`; tra lần lượt `order:CNPHOxxxx` trong KV.
3. Mã đầu tiên tìm thấy → lấy email:
   - Nếu đơn đã `completed`: trả `already_completed`, không gửi lại email.
   - Nếu đang `pending`: thêm email vào Access Policy → gửi email hướng dẫn (BCC admin,
     `reply_to: kimlongholdings.ltd@gmail.com`) → cập nhật đơn `completed`.
4. Không mã nào khớp → thử cú pháp cũ `KLH <email>` (tương thích ngược).
5. Vẫn không có email → trả `manual_review_needed` + gửi email cảnh báo `ADMIN_EMAIL`.

> **Tương thích ngược:** cú pháp cũ `KLH lan.caotn@gmail.com 0938983385` vẫn được tự
> động xử lý nếu nội dung có email hợp lệ. Landing Page hiện **không** hướng dẫn khách
> dùng cú pháp này.

### 8.4. Bảng đối chiếu nhanh

| Nội dung chuyển khoản | Worker xử lý | Cách hoàn tất |
|---|---|---|
| `CNPHO8492` (mã còn hạn, đơn pending) | `provisioned` (tự động) | Email tự động vào Access Policy + thư hướng dẫn + đơn `completed` |
| `CNPHO8492` (đơn đã completed) | `already_completed` | Không gửi trùng; khách dùng email đã nhận |
| `CNPHO9999` (không có trong KV / quá 7 ngày) | `manual_review_needed` + cảnh báo admin | Đối soát rồi kích hoạt `/admin` (mục 6) |
| Nội dung không có mã đơn, không có email `KLH` | `manual_review_needed` + cảnh báo admin | Đối soát rồi kích hoạt `/admin` |
| `KLH lan.caotn@gmail.com 0938983385` | `provisioned` (tương thích cũ) | Tự động như luồng email cũ |
| Tiền ra / dưới ngưỡng | `ignored` | Không cấp quyền; liên hệ khách nếu cần |

**Giới hạn cần biết:**

- Mã đơn chỉ 4 ký tự (36⁴ ≈ 1,68 triệu tổ hợp). Người biết mã của người khác có thể
  chuyển tiền với mã đó → đúng người đặt đơn được cấp quyền (rủi ro "trả tiền hộ").
  Admin nhận BCC mọi email để đối soát.
- Đơn hết hạn sau 7 ngày; khách chuyển khoản muộn sẽ rơi vào `manual_review_needed`.
- Hệ thống không tự đọc ảnh chuyển khoản; việc khớp dựa hoàn toàn vào nội dung CK.

---

## 9. Bảng phản hồi của Worker

### 9.1. `POST /api/orders`

| HTTP | `status` | Ý nghĩa |
|---|---|---|
| 201 | — | Tạo đơn thành công, trả `orderCode` + `qrUrl` |
| 400 | `invalid_email` | Email sai định dạng |
| 400 | `invalid_phone` | SĐT không phải 10 số bắt đầu bằng 0 |
| 400 | `invalid_json` | Body không phải JSON hợp lệ |
| 413 | `body_too_large` | Body vượt 4 KB |
| 405 | `method_not_allowed` | Không phải POST |
| 500 | `bank_not_configured` | Thiếu `BANK_CODE` / `BANK_ACCOUNT_NO` / `BANK_ACCOUNT_NAME` |
| 500 | `orders_kv_not_configured` | Thiếu binding `ORDERS_KV` |

### 9.2. `POST /webhook/sepay`

| HTTP | `status` | Ý nghĩa |
|---|---|---|
| 200 | `provisioned` | Đã cấp quyền (hoặc đã có) + gửi email hướng dẫn |
| 200 | `already_completed` | Đơn đã xử lý trước đó; không gửi trùng |
| 200 | `ignored` | Tiền ra / dưới ngưỡng / số tiền không hợp lệ |
| 200 | `manual_review_needed` | Không khớp mã đơn và không có email KLH; đã cảnh báo admin |
| 400 | `invalid_json` | Body không phải JSON |
| 401 | `unauthorized` | Thiếu hoặc sai `Authorization: Apikey ...` |
| 404 | `not_found` | Sai đường dẫn |
| 405 | `method_not_allowed` | Gọi webhook bằng method khác POST |
| 500 | `error` | Lỗi Cloudflare Access / Resend → SePay sẽ retry |

Ví dụ response tự động:

```json
{
  "status": "provisioned",
  "order_code": "CNPHO8492",
  "email": "khachhang@gmail.com",
  "already_present": false,
  "transaction_id": 12345,
  "reference_code": "FT26113012345",
  "amount": 499000
}
```

### 9.3. `POST /api/leads`

Nhận đăng ký từ 2 form trên Landing Page. Dùng chung `ORDERS_KV`, key
`lead:<createdAt>:<uuid>`, TTL **1 năm**. Nếu khai báo `LEAD_WEBHOOK_URL`, Worker
POST nguyên bản ghi JSON sang webhook đó chạy nền (`ctx.waitUntil`).

**Tải File Excel miễn phí (Tầng 1):**

```http
POST /api/leads
Content-Type: application/json

{ "type": "excel", "fullName": "Nguyễn Văn A", "phone": "0912345678", "province": "TP.HCM — Quận 7" }
```

**Đăng ký tư vấn theo khu vực (Tầng 3):**

```http
POST /api/leads
Content-Type: application/json

{
  "type": "consult",
  "fullName": "Nguyễn Văn A",
  "phone": "0912345678",
  "province": "12 Nguyễn Trãi, Q.5, TP.HCM",
  "need": "tham-dinh-mat-bang"
}
```

`need` là slug từ ô chọn: `tham-dinh-mat-bang`, `ra-soat-that-thoat`, `setup-van-hanh`,
`dong-hanh-1-1`, `khac`.

Response `200`:

```json
{ "status": "ok", "leadId": "…UUID…", "message": "Đã ghi nhận thông tin đăng ký." }
```

| HTTP | `status` | Ý nghĩa |
|---|---|---|
| 200 | `ok` | Đã lưu lead vào KV |
| 400 | `invalid_type` | `type` không phải `excel` / `consult` |
| 400 | `invalid_full_name` | Họ tên ngoài 2–80 ký tự |
| 400 | `invalid_phone` | SĐT không phải 10 số bắt đầu bằng 0 |
| 400 | `invalid_province` | Thiếu Tỉnh/Thành hoặc địa chỉ |
| 400 | `invalid_json` | Body không phải JSON hợp lệ |
| 413 | `body_too_large` | Body vượt 8 KB |
| 500 | `leads_kv_not_configured` | Thiếu binding `ORDERS_KV` |

Xem lead đã lưu:

```bash
npx wrangler kv key list --binding ORDERS_KV --prefix "lead:"
npx wrangler kv key get --binding ORDERS_KV "lead:<createdAt>:<uuid>"
```

> `LEAD_WEBHOOK_URL` là tùy chọn: đặt bằng `[vars]` hoặc `npx wrangler secret put
> LEAD_WEBHOOK_URL`. Lỗi webhook được ghi log, **không** làm khách mất file tải.

---

## 10. Xử lý sự cố

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| `500 orders_kv_not_configured` | Chưa khai báo binding `ORDERS_KV` | Tạo namespace, dán `id` vào `wrangler.toml`, deploy lại |
| Log `orders_kv_missing_on_webhook` | Binding KV biến mất sau deploy | Kiểm tra `[[kv_namespaces]]` trong `wrangler.toml` |
| `500 bank_not_configured` | Thiếu biến ngân hàng | Đặt `BANK_CODE`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME` |
| QR không hiện / ảnh lỗi | Sai `BANK_CODE` chuẩn VietQR hoặc STK | Đối chiếu danh sách mã ngân hàng VietQR; thử mở `qrUrl` trực tiếp |
| Landing Page báo lỗi mạng / CORS | Domain chưa nằm trong `CORS_ORIGIN_RULES` | Thêm domain vào code, deploy lại Worker |
| SePay nhận `401` | `SEPAY_API_KEY` không khớp; header sai dạng | Đặt lại secret; kiểm tra `Authorization: Apikey <key>` |
| `500` + log `Không đọc được Access Policy (HTTP 403)` | Token thiếu quyền, sai Account ID | Tạo lại token đúng quyền `Access: Apps and Policies: Edit` |
| `500` + log `HTTP 404` từ Cloudflare | Sai `CF_ACCESS_APP_ID` / `CF_ACCESS_POLICY_ID` | Gọi API liệt kê app/policy để lấy ID đúng |
| Resend `403` / `domain not verified` | Tên miền gửi chưa xác minh, `SENDER_EMAIL` sai domain | Xác minh domain, sửa `SENDER_EMAIL` |
| Khách báo không nhận email | Vào Spam/Quảng cáo; email đơn sai | Kiểm tra log `provisioned`, gửi lại qua `/admin`, nhắc khách xem Spam |
| `manual_review_needed` dù đã chuyển tiền | Nội dung CK sai mã, đơn quá 7 ngày, ngân hàng cắt nội dung | Đối soát SePay + Zalo, kích hoạt `/admin` |
| Đơn tạo xong nhưng webhook không khớp | Khách sửa nội dung CK hoặc chuyển sai số tiền | Kích hoạt tay `/admin` |
| Khách nhận 2 email | SePay retry khi response lần đầu timeout | Đơn đã `completed` nên lần retry sau trả `already_completed`; nếu vẫn gặp, kiểm tra KV |

Xem log:

```bash
cd auto-provisioning-worker
npm run tail
```

---

## 11. Vận hành & bảo mật

- **Không commit** `.dev.vars`, KV ID thật, hay secret vào README/chat. Secret chỉ nạp bằng
  `npx wrangler secret put` hoặc Dashboard → Worker → Settings → Variables and Secrets.
- **Xoay khóa định kỳ**: tạo key mới ở SePay/Cloudflare/Resend → `wrangler secret put` →
  thu hồi key cũ.
- **Đổi tài khoản nhận tiền**: sửa `BANK_CODE`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`
  (vars hoặc secrets) → deploy/refresh. Không cần sửa code hay Landing Page.
- **Hoàn tiền**: Worker không tự thu hồi quyền. Vào Zero Trust → Access → Application →
  Policy, xóa email khách khỏi `include`.
- **Dữ liệu đơn hàng**: email + SĐT nằm trong KV gắn với mã đơn, tự xóa sau 7 ngày
  (đơn `completed` được ghi lại với TTL 7 ngày kể từ lúc hoàn tất).
- **Giám sát**: bật observability; theo dõi tỷ lệ `manual_review_needed` và lỗi `500`
  mỗi tuần. Tỷ lệ này cao nghĩa là khách đang chuyển khoản sai nội dung.
- **Rò rỉ mã đơn**: chỉ lộ email người đặt + tài khoản nhận tiền (vốn công khai). Không
  lộ Access Policy hay nội dung tài liệu. Webhook vẫn được bảo vệ bằng API key SePay.
- **Không trả nội dung chuyển khoản ra ngoài** ngoại trừ response cho SePay và email
  cảnh báo nội bộ.

---

## 12. Kiểm tra trước khi bàn giao

- [ ] `npm run typecheck` không lỗi.
- [ ] `npm run build` thành công.
- [ ] Đã tạo KV namespace và dán đúng `id` vào `wrangler.toml`.
- [ ] Đã nạp đủ secret: `SEPAY_API_KEY`, `CF_API_TOKEN`, `CF_ACCOUNT_ID`,
      `CF_ACCESS_APP_ID`, `CF_ACCESS_POLICY_ID`, `RESEND_API_KEY`, `SENDER_EMAIL`;
      nên có thêm `ADMIN_EMAIL` để nhận BCC và cảnh báo xử lý tay.
- [ ] Đã cấu hình `BANK_CODE`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`, `ORDER_AMOUNT`.
- [ ] `npm run deploy` thành công; `/api/orders` và `/webhook/sepay` trả `405` khi GET.
- [ ] Mở `/admin` trên điện thoại: sai mật khẩu → `401`, email sai → `400`.
- [ ] Kích hoạt tay một email thử từ `/admin`: email nằm trong policy, nhận thư, nút copy Zalo đúng.
- [ ] Webhook SePay trỏ đúng URL, xác thực API Key, sự kiện tiền vào.
- [ ] Luồng tự động đầu-cuối:
  - [ ] `POST /api/orders` trả `201` + `qrUrl` mở được ảnh QR đúng STK/số tiền/nội dung.
  - [ ] Chuyển khoản thử đúng nội dung `CNPHOxxxx` → Worker trả `provisioned`,
        email tự động nằm trong Access Policy, khách nhận thư (kiểm tra cả Spam),
        admin nhận BCC, KV chuyển `completed`.
  - [ ] Gửi lại cùng webhook → trả `already_completed`, không gửi email lần hai.
  - [ ] Chuyển khoản sai nội dung → `manual_review_needed`, admin nhận cảnh báo.
- [ ] Landing Page đang gọi đúng `https://pho-auto-provisioning.kimlongholdings-ltd.workers.dev/api/orders`.
- [ ] `POST /api/leads` trả `200` cho cả `type=excel` và `type=consult`; lead nằm trong
      `ORDERS_KV` với key `lead:*`.
- [ ] Landing Page tải được `downloads/bang-tinh-hoa-von-pho-kim-rut-gon.xlsx` ngay sau
      khi submit form Excel miễn phí.
- [ ] Form `#dang-ky-tu-van` hiện đúng thông báo xác nhận sau khi gửi.
- [ ] (Tùy chọn) Đã đặt `LEAD_WEBHOOK_URL` và webhook nhận đúng JSON lead.

---

## 13. Lệnh thường dùng

```bash
npm run dev        # chạy local với .dev.vars + KV local
npm run typecheck  # kiểm tra TypeScript
npm run build      # dry-run kiểm tra bundle + binding
npm run deploy     # deploy production
npm run tail       # xem log realtime
npx wrangler secret list            # liệt kê tên secret (không hiện giá trị)
npx wrangler kv namespace create ORDERS_KV   # tạo kho đơn hàng
```
