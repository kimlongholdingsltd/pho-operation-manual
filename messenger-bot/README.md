# pho-messenger-bot

Cloudflare Worker làm AI Chatbot tư vấn tự động trên Facebook Messenger cho Fanpage **Phở Kim** (Page ID `1402352619636386`).

Bot trả lời các câu hỏi về **giá vốn COGS (mục tiêu < 42%)**, **mặt bằng (< 15%)**, **điểm hòa vốn** và điều hướng khéo léo về phễu 3 tầng tại [cam-nang-quan-pho.pages.dev](https://cam-nang-quan-pho.pages.dev):

1. File Excel tính hòa vốn — miễn phí.
2. Cẩm nang 6 chương + Excel Full — 499.000đ.
3. Đăng ký tư vấn 1-1 theo khu vực — `#dang-ky-tu-van`.

## Kiến trúc

| Thành phần | Giá trị |
|---|---|
| Worker | `pho-messenger-bot` |
| KV | `ORDERS_KV` (`aa27fb49b1424f34a2b76706e35e0c7c`) — dùng chung với hệ thống đơn hàng |
| Model | `gemini-2.5-flash` (đổi ở `[vars] GEMINI_MODEL`) |
| Graph API | `v21.0/me/messages` |
| Webhook | `GET/POST /webhook` |
| Health | `GET /health` |

### Khóa trong KV

| Khóa | Nội dung | TTL |
|---|---|---|
| `chat:<psid>` | 20 lượt hội thoại gần nhất | 24 giờ |
| `lead:<createdAt>:<uuid>` | Khách để lại SĐT, `source: "messenger-bot"` | 1 năm |
| `messenger:mid:<mid>` | Chống Meta retry trùng tin | 24 giờ |
| `messenger:lead:<psid>:<phone>` | Chống lưu trùng lead | 1 năm |

Bản ghi lead tương thích với `LeadRecord` của `auto-provisioning-worker`, thêm `psid`, `pageId`, `lastMessage`, `recentMessages` để đội ngũ nắm ngữ cảnh trước khi gọi.

## Luồng xử lý

1. `POST /webhook` trả `200 EVENT_RECEIVED` ngay, xử lý tiếp bằng `ctx.waitUntil`.
2. Bỏ qua tin nhắn echo của chính Page, sự kiện `delivery`/`read`, tin không có text.
3. Gửi `sender_action: "typing_on"`.
4. Đọc 6 lượt hội thoại gần nhất từ `chat:<psid>`.
5. Gọi Gemini 2.5 Flash với persona Phở Kim + kiến thức COGS/mặt bằng/hòa vốn + phễu 3 tầng.
6. Phát hiện SĐT Việt Nam (10 số đầu `03/05/07/08/09`, hỗ trợ `+84`, dấu cách/chấm/gạch) → lưu `lead:*`.
7. Gửi trả lời qua Graph API, tự tách tin nếu dài quá 1.800 ký tự.

## Nạp secrets

```bash
cd messenger-bot

npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put FB_PAGE_ACCESS_TOKEN
npx wrangler secret put FB_VERIFY_TOKEN        # giá trị: phokim_messenger_2026

# Khuyến nghị: xác thực chữ ký webhook
npx wrangler secret put FB_APP_SECRET
```

Nạp không tương tác từ file:

```bash
cat ~/.fb_page_token | npx wrangler secret put FB_PAGE_ACCESS_TOKEN
printf '%s' 'phokim_messenger_2026' | npx wrangler secret put FB_VERIFY_TOKEN
```

## Deploy

```bash
cd messenger-bot
npx wrangler deploy
```

URL production dạng:

```text
https://pho-messenger-bot.<account-subdomain>.workers.dev/webhook
```

## Cấu hình webhook trên Meta

1. Vào **Meta for Developers → App của bạn → Messenger → Settings**.
2. **Callback URL**: `https://pho-messenger-bot.<account-subdomain>.workers.dev/webhook`
3. **Verify Token**: `phokim_messenger_2026`
4. Bấm **Verify and Save**, sau đó subscribe Page với các trường:
   - `messages`
   - `messaging_postbacks` (tùy chọn)
5. Kiểm tra Fanpage đã được chọn đúng Page ID `1402352619636386`.

## Chạy local

```bash
cd messenger-bot
cp .dev.vars.example .dev.vars   # điền giá trị thật
npm install
npm run dev
```

## Test

```bash
cd messenger-bot
npm test
```

Test giả lập bằng `node:test`, không gọi mạng thật:

- `GET /webhook` đúng/sai verify token.
- `POST /webhook`: thứ tự typing_on → Gemini → gửi tin.
- Bỏ qua echo và delivery/read.
- Phát hiện SĐT, lưu `lead:*` với `source: "messenger-bot"`, chống trùng.
- Tách tin dài ≤ 1.800 ký tự.
- Chống xử lý trùng `mid`.
- Xác thực `X-Hub-Signature-256` khi có `FB_APP_SECRET`.

## Lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách xử lý |
|---|---|---|
| Meta báo không verify được webhook | `FB_VERIFY_TOKEN` không khớp | Đặt lại secret đúng `phokim_messenger_2026` |
| Bot không trả lời | Thiếu quyền `pages_messaging` hoặc Page chưa subscribe app | Kiểm tra Messenger Settings và token |
| Graph API lỗi 190 | Page Access Token hết hạn | Cấp token dài hạn mới, nạp lại secret |
| Gemini lỗi 400/403 | Sai key hoặc sai model | Kiểm tra `GEMINI_API_KEY`, `GEMINI_MODEL` |
| Khách báo bot im lặng sau tin dài | Graph từ chối tin > 2000 ký tự | Code đã tự tách ở 1.800 ký tự; xem log `graph_send_failed` |
| Webhook bị người lạ gọi | Chưa đặt `FB_APP_SECRET` | Nạp App Secret để bật kiểm tra chữ ký |
