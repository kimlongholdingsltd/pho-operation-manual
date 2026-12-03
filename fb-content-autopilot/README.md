# pho-fb-autopilot — Worker tự động đăng bài Fanpage quán phở

Cloudflare Worker chạy **mỗi ngày 1 lần lúc 00:30 UTC (07:30 giờ Việt Nam)**:

1. Chọn ngẫu nhiên 1 chủ đề chưa đăng trong kho **30 chủ đề** phủ đủ 6 chương Cẩm nang.
   Đăng hết 30 bài thì tự reset danh sách để quay vòng.
2. Gọi **Gemini** (`gemini-3.5-flash-lite`) viết bài Facebook 200–280 từ dưới góc nhìn
   **"Phở Kim"** — chủ quán thực chiến, quản quán bằng số. Bố cục chuẩn Facebook:
   dòng 1 là **tiêu đề IN HOA** 8–14 từ kèm icon (🔥/⚠️/💡/📊) → đoạn mở bài 2–3 câu →
   3–4 gạch đầu dòng mở bằng icon ngữ cảnh (✅/📌/💰/🍲/⏱️) → chữ ký
   `✍️ Phở Kim | Nấu phở bằng tâm, quản quán bằng số.` → câu hỏi tương tác (💬/👇) →
   dòng cuối là 4–5 hashtag chuẩn ngành. Bài chính **không chèn link**; link chỉ nằm
   ở bình luận đầu tiên.
3. Đăng **ảnh + caption** lên Fanpage qua Graph API `POST /{page-id}/photos`.
4. Tự **bình luận** dưới bài để điều hướng khách về Landing Page theo 2 luồng tự động:
   tải **File Excel Tính Hòa Vốn miễn phí** (nhận file ngay) và **đăng ký tư vấn 1-1
   theo khu vực** (neo `#dang-ky-tu-van`). Bình luận không dùng lời kêu gọi gọi điện
   hay Hotline.
5. Lưu lịch sử vào Cloudflare KV.

Có thêm HTTP endpoint để chạy tay và kiểm tra, không cần chờ Cron.

---

## 1. Cấu trúc

```
fb-content-autopilot/
├── src/
│   ├── index.ts          # runAutoPost(), Cron handler, /trigger, /status
│   └── topics.ts         # 30 chủ đề + ảnh minh họa tương ứng
├── wrangler.toml         # Cron 30 0 * * *, KV binding FB_POSTS_KV, [vars]
├── package.json          # typecheck / build / deploy
├── tsconfig.json
└── .dev.vars.example     # mẫu biến cho chạy local — KHÔNG chứa giá trị thật
```

---

## 2. Chuẩn bị

| Thành phần | Cần có |
|---|---|
| Google AI Studio | **API key Gemini** (`GEMINI_API_KEY`) |
| Facebook | **Fanpage** + ứng dụng Facebook có quyền `pages_manage_posts`, `pages_read_engagement`, `pages_manage_engagement`; **Page Access Token dài hạn**; **Page ID** |
| Cloudflare | Quyền tạo **KV Namespace** và deploy Worker |
| Máy local | Node.js ≥ 20, npm |

> Page Access Token lấy từ Graph API Explorer / Facebook App Dashboard. Token lấy
> bằng user token ngắn hạn sẽ hết hạn sau ~1–2 giờ — phải đổi sang **long-lived page
> token** trước khi dán vào Secret, nếu không Cron hôm sau sẽ lỗi `code 190`.

---

## 3. KV namespace

Worker dùng namespace `FB_POSTS_KV` với ID `a2f6766ef33b437e92dbfb732322f05a`,
đã khai báo sẵn trong `wrangler.toml`.

Chỉ khi chuyển sang tài khoản Cloudflare khác mới cần tạo lại namespace:

```bash
cd fb-content-autopilot
npx wrangler kv namespace create FB_POSTS_KV
```

Lệnh in ra dạng:

```toml
[[kv_namespaces]]
binding = "FB_POSTS_KV"
id = "0123456789abcdef0123456789abcdef"
```

Copy phần `id` mới dán vào `wrangler.toml`.

---

## 4. Nạp Secrets

Chạy trong thư mục `fb-content-autopilot/`, mỗi lệnh sẽ hỏi giá trị (dán vào, không hiện lại):

```bash
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put FB_PAGE_ID
npx wrangler secret put FB_PAGE_ACCESS_TOKEN
npx wrangler secret put ADMIN_TRIGGER_SECRET
```

- `FB_PAGE_ID`: chỉ dãy số, ví dụ `1029384756`.
- `ADMIN_TRIGGER_SECRET`: chuỗi ngẫu nhiên mạnh, ví dụ sinh bằng
  `openssl rand -hex 32`. Dùng cho header `Authorization: Bearer ...`.
- `LANDING_PAGE_URL` và `GEMINI_MODEL` đã khai báo trong `[vars]`, **không** cần nạp Secret.
  Khi cần đổi, có thể ghi đè bằng Secret cùng tên trên Dashboard.

Có thể nạp thay bằng Dashboard: **Worker → Settings → Variables and Secrets →
Add → Secret**, nhập đúng tên biến như trên.

Kiểm tra danh sách secret hiện có:

```bash
npx wrangler secret list
```

---

## 5. Kiểm tra & deploy

```bash
npm install
npm run typecheck        # tsc --noEmit
npm run build            # wrangler deploy --dry-run (kiểm tra bundle)
npm run deploy           # deploy thật
```

Sau khi deploy, Worker có URL dạng
`https://pho-fb-autopilot.<tài-khoản>.workers.dev` và Cron `30 0 * * *` được gắn tự động.

Chạy tay ngay 1 bài để kiểm tra toàn luồng:

```bash
export ADMIN_TRIGGER_SECRET="chuoi_bi_mat_cua_ban"
export WORKER_URL="https://pho-fb-autopilot.<tai-khoan>.workers.dev"

curl -X POST "$WORKER_URL/trigger" \
  -H "Authorization: Bearer $ADMIN_TRIGGER_SECRET"
```

Xem tiến độ 30 chủ đề và 10 bài gần nhất:

```bash
curl "$WORKER_URL/status" \
  -H "Authorization: Bearer $ADMIN_TRIGGER_SECRET"
```

Đăng lại **đúng một chủ đề** sau khi đã xoá bài cũ trên Fanpage (không chờ hết
vòng 30 bài). Bước 1 bỏ chủ đề khỏi danh sách đã đăng, bước 2 đăng lại:

```bash
curl -X POST "$WORKER_URL/admin/forget-topic?topicId=bao-quan-thit-chin-48h" \
  -H "Authorization: Bearer $ADMIN_TRIGGER_SECRET"

curl -X POST "$WORKER_URL/trigger?topicId=bao-quan-thit-chin-48h" \
  -H "Authorization: Bearer $ADMIN_TRIGGER_SECRET"
```

Theo dõi log realtime khi Cron chạy:

```bash
npx wrangler tail
```

Kết quả `/trigger` thành công trả về `postId`, `commentId`, `previewText`, `wordCount`.
Nếu bình luận link thất bại, bài vẫn được lưu lịch sử và phản hồi có `commentError`
(bài đã lên tường thì **không** đăng lại) — vào Fanpage bình luận tay link Landing Page.

---

## 6. Chạy local (tuỳ chọn)

```bash
cp .dev.vars.example .dev.vars
# điền giá trị thật vào .dev.vars (file này đã nằm trong .gitignore)
npm run dev
```

Không cần khai báo KV trong `.dev.vars`: binding `FB_POSTS_KV` lấy từ `wrangler.toml`,
Wrangler tự tạo namespace local khi chạy `dev`.

---

## 7. Dữ liệu lưu trong KV

| Key | Nội dung |
|---|---|
| `posted_topic_ids` | Mảng ID chủ đề đã đăng, dùng để chọn bài chưa đăng và reset vòng |
| `post_history` | Mảng bài đã đăng (mới nhất trước, tối đa 50): `topicId`, `postId`, `postedAt`, `previewText`, kèm `topicTitle`, `chapter`, `commentId`/`commentError` |

Muốn đăng lại từ đầu (reset thủ công), xoá key:

```bash
npx wrangler kv key delete posted_topic_ids --binding FB_POSTS_KV
```

---

## 8. Lỗi thường gặp

| Hiện tượng | Nguyên nhân & cách xử lý |
|---|---|
| `Facebook API lỗi ... (code 190)` | Page Access Token hết hạn/không hợp lệ. Tạo long-lived page token mới, `wrangler secret put FB_PAGE_ACCESS_TOKEN` lại |
| `code 200` / `code 10` | Token thiếu quyền. Cần `pages_manage_posts`, `pages_read_engagement`, `pages_manage_engagement`; kiểm tra app đã được cấp quyền cho Page chưa |
| `code 100` khi đăng ảnh | Graph API không tải được ảnh từ `imageUrl`, hoặc ảnh sai định dạng. Kiểm tra URL `.jpg` mở được bằng trình duyệt ẩn danh |
| `code 4` / `32` / `613` | Chạm giới hạn tần suất Graph API. Chờ vài phút rồi gọi lại |
| `Gemini API lỗi HTTP 400` | Model sai hoặc key sai. Kiểm tra `GEMINI_MODEL` trong `[vars]` và `GEMINI_API_KEY` |
| `Gemini API lỗi HTTP 429` | Hết hạn mức/rate limit. Chờ hoặc nâng quota Google AI Studio |
| `Bài Gemini quá ngắn` | Model trả về cụt do hết token. Tăng `maxOutputTokens` trong `src/index.ts` hoặc đổi model |
| Build báo lỗi KV id | `id` trong `[[kv_namespaces]]` đã bị xoá/sai. Dán lại ID namespace `FB_POSTS_KV` (mục 3) |
| `/trigger` trả `401` | Thiếu/sai header `Authorization: Bearer <ADMIN_TRIGGER_SECRET>` hoặc chưa nạp secret |

---

## 9. Ghi chú thiết kế

- **Link chỉ nằm ở bình luận đầu tiên**, không nằm trong caption — giữ reach tự nhiên.
  Bình luận trỏ thẳng tới 2 luồng tự động trên Landing Page: tải File Excel miễn phí và
  đăng ký tư vấn theo khu vực (`#dang-ky-tu-van`), không kêu gọi gọi điện.
- **Ảnh dùng file `.jpg`** trong `https://cam-nang-quan-pho.pages.dev/assets/optimized/`
  (`anh-1-hero-1200.jpg`, `anh-2-cogs-1200.jpg`, `anh-3-ipad-1200.jpg`,
  `anh-4-lo-trinh-1400.jpg`). Graph API không nhận WebP và cần URL tải trực tiếp.
- **Nội dung có số liệu thật** từ cẩm nang (food cost 35–38%/42–45%, mẻ 100L,
  20kg xương bò + 5kg heo, 60g tái + 40g chín, ninh 20 tiếng...). Prompt yêu cầu
  Gemini chỉ dùng số trong `brief`, không bịa thêm.
- **Số liệu gửi Gemini là dữ kiện tham chiếu**, không phải lời khuyên tài chính cho
  từng quán; giá nguyên liệu thực tế thay đổi theo chợ và mùa.
