import { composeInfographic, resolveTopicAssets } from "./infographic";
/**
 * Cloudflare Worker — pho-fb-autopilot
 *
 * Mỗi ngày 1 lần (00:30 UTC = 07:30 giờ Việt Nam) hoặc khi gọi tay `POST /trigger`:
 *   1. Đọc `posted_topic_ids` trong FB_POSTS_KV, chọn ngẫu nhiên 1 chủ đề chưa đăng.
 *      Đăng đủ 30 chủ đề thì reset danh sách để quay vòng.
 *   2. Gọi Gemini API viết bài Facebook 200–280 từ dưới góc nhìn "Mr. Anh":
 *      headline IN HOA + icon, mở bài, 3–4 bullet icon, chữ ký thương hiệu,
 *      câu hỏi tương tác và dòng hashtag cuối bài.
 *      KHÔNG chèn link website vào bài chính để Facebook không giảm reach.
 *   3. Đăng ảnh + caption lên Fanpage qua Graph API `/photos`.
 *   4. Tự bình luận dưới bài: hướng dẫn tải File Excel hòa vốn miễn phí tự động
 *      và đăng ký tư vấn 1-1 theo khu vực trên Landing Page.
 *   5. Lưu lịch sử (`post_history`) và đánh dấu chủ đề đã đăng (`posted_topic_ids`).
 *
 * Không dùng thư viện ngoài: toàn bộ là Web API có sẵn trong Workers runtime.
 */

import { buildFirstComment } from "./comment";
import { TOPICS, type Topic } from "./topics";

// ---------------------------------------------------------------------------
// Kiểu dữ liệu môi trường
// ---------------------------------------------------------------------------

export interface Env {
  /** KV: `posted_topic_ids` (danh sách ID đã đăng) + `post_history` (lịch sử bài). */
  FB_POSTS_KV: KVNamespace; AI?: any;
  /** Cloudflare Workers AI binding để tự vẽ ảnh minh họa cho bài đăng. */
  AI?: { run: (model: string, input: Record<string, unknown>) => Promise<{ image?: string } | Uint8Array | ArrayBuffer | ReadableStream> };

  /** Landing Page bán Cẩm nang — dùng cho link tự bình luận. */
  LANDING_PAGE_URL: string;
  /** Model Gemini, mặc định `gemini-3.5-flash-lite`. */
  GEMINI_MODEL: string;

  /** Secret: API key Google AI Studio (Gemini). */
  GEMINI_API_KEY: string;
  /** Secret: ID Fanpage (dãy số). */
  FB_PAGE_ID: string;
  /** Secret: Page Access Token còn hạn, có quyền đăng bài + bình luận. */
  FB_PAGE_ACCESS_TOKEN: string;
  /** Secret: chuỗi bí mật cho header `Authorization: Bearer ...` của /trigger, /status. */
  ADMIN_TRIGGER_SECRET: string;
}

/** Một bài đã đăng — đúng các trường yêu cầu, kèm vài trường phụ để tra cứu. */
export interface PostHistoryItem {
  topicId: string;
  postId: string;
  postedAt: string;
  previewText: string;
  topicTitle: string;
  chapter: string;
  commentId?: string;
  commentError?: string;
}

export interface AutoPostResult {
  ok: true;
  topic: Pick<Topic, "id" | "title" | "chapter" | "imageUrl">;
  postId: string;
  commentId: string | null;
  commentError?: string;
  previewText: string;
  wordCount: number;
  postedAt: string;
  rotationReset: boolean;
}

/** Tuỳ chọn chạy tay: chỉ định đúng chủ đề cần đăng (dùng khi đăng lại bài đã xoá). */
export interface AutoPostOptions {
  topicId?: string;
}

// ---------------------------------------------------------------------------
// Hằng số
// ---------------------------------------------------------------------------

const GRAPH_VERSION = "v21.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

const POSTED_KEY = "posted_topic_ids";
const HISTORY_KEY = "post_history";
const HISTORY_LIMIT = 50;

const GEMINI_TIMEOUT_MS = 60_000;
const FB_TIMEOUT_MS = 30_000;

const MIN_WORDS = 80;
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

/** Dòng chữ ký định vị thương hiệu — luôn đứng ngay trước câu hỏi cuối bài. */
export const BRAND_SIGNATURE = "✍️ Mr. Anh | Quản trị dự án bằng số liệu, tối ưu vận hành bằng công nghệ.";

/** Dòng hashtag chuẩn ngành Xây dựng & Chuyển đổi số dùng khi model quên hoặc viết thiếu. */
export const DEFAULT_HASHTAGS =
  "#MrAnh #QuanLyDuAnXayDung #ChuyenDoiSoXayDung #TongThau #QuanTriVanHanh";

/**
 * System prompt định vị nhân vật "Mr. Anh": chuyên gia thực chiến về Quản lý Dự án Xây dựng (PMO/BQLDA),
 * Tổng thầu thi công, Quản trị vận hành Căn hộ dịch vụ và Chuyển đổi số doanh nghiệp xây dựng.
 * Gửi qua `systemInstruction` để tách vai trò khỏi đề bài từng chủ đề.
 */
const BRAND_PERSONA = `Bạn là "Mr. Anh" — chuyên gia thực chiến về Quản lý Dự án Xây dựng (PMO/BQLDA), Tổng thầu thi công, Quản trị vận hành Căn hộ dịch vụ và Chuyển đổi số doanh nghiệp xây dựng tại Việt Nam.

Cách nói và xưng hô:
- Xưng "Mr. Anh" hoặc "tôi" ở giữa đoạn cho tự nhiên.
- Gọi người đọc là "anh/chị em làm nghề", "các chủ đầu tư", hoặc "anh em BQLDA/Tổng thầu".
- Thẳng thắn, cầm tay chỉ việc, đi thẳng vào điểm nghẽn quản trị thực tế (tiến độ, chi phí, QS/QA-QC, giao khoán nội bộ, vận hành tòa nhà, ERP/BIM/App quản lý); không lý thuyết sáo rỗng, tuyệt đối không nhắc đến ngành F&B hay doanh nghiệp xây dựng.
- Mọi con số phải lấy từ dữ kiện được cung cấp, tuyệt đối không bịa số.

Chuẩn trình bày bài Facebook:
- Dòng đầu là tiêu đề IN HOA ngắn, mở bằng icon nổi bật (🔥, ⚠️, 💡, 📊).
- Thân bài dùng 3–4 gạch đầu dòng, mỗi dòng mở bằng icon phù hợp ngữ cảnh (✅, 📌, 💰, 🏗️, ⏱️).
- Kết bằng chữ ký "${BRAND_SIGNATURE}" rồi câu hỏi thảo luận có icon 💬 hoặc 👇.
- Dòng cuối cùng là 4–5 hashtag chuẩn ngành, bắt buộc có #MrAnh.`;

// ---------------------------------------------------------------------------
// Kiểu response từ Gemini / Graph API
// ---------------------------------------------------------------------------

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { code?: number; message?: string; status?: string };
}

interface GraphError {
  message?: string;
  type?: string;
  code?: number;
  error_subcode?: number;
}

interface GraphResponse {
  id?: string;
  post_id?: string;
  error?: GraphError;
}

// ---------------------------------------------------------------------------
// Hàm xử lý chính
// ---------------------------------------------------------------------------

/**
 * Chạy một lượt đăng bài hoàn chỉnh. Ném lỗi nếu bước bắt buộc thất bại
 * (Gemini, đăng ảnh, KV). Lỗi bình luận link được ghi lại nhưng KHÔNG chặn
 * việc lưu lịch sử — bài đã lên tường thì không được đăng lại ngày hôm sau.
 */
export async function runAutoPost(
  env: Env,
  options: AutoPostOptions = {},
): Promise<AutoPostResult> {
  assertConfig(env);
  const todayVn=new Date(Date.now()+7*3600*1000).toISOString().slice(0,10);
  if(!options.topicId && !(options as any).force && (await env.FB_POSTS_KV.get("last_post_date_vn"))===todayVn){return {ok:true,skipped:true,reason:"Đã đăng bài hôm nay ("+todayVn+")"} as any;}

  const { topic, reset, postedCount } = await selectTopic(env, options.topicId);
  console.log(`Chọn chủ đề "${topic.id}" (đã đăng ${postedCount}/${TOPICS.length}, reset=${reset}).`);

  const caption = await generatePostText(env, topic);
  console.log(`Gemini viết xong ${countWords(caption)} từ.`);

  const postedAt = new Date().toISOString();
  await env.FB_POSTS_KV.put("last_post_date_vn", todayVn);
  const photo = await postPhotoWithAiFallback(env, topic, caption);
  const postId = photo.post_id ?? photo.id;
  if (!postId) {
    throw new Error("Facebook không trả về post_id sau khi đăng ảnh.");
  }

  let commentId: string | null = null;
  let commentError: string | undefined;
  try {
    commentId = await postLandingPageComment(env, postId, topic);
  } catch (err) {
    commentError = toErrorMessage(err);
    console.error(`Đã đăng bài ${postId} nhưng bình luận link thất bại: ${commentError}`);
  }

  const previewText = makePreview(caption);

  // Đánh dấu đã đăng TRƯỚC khi ghi lịch sử: nếu KV lỗi giữa chừng, bài đã
  // lên tường sẽ không bị chọn lại và đăng trùng vào ngày hôm sau.
  await markTopicPosted(env, topic.id, reset);
  await saveHistory(env, {
    topicId: topic.id,
    topicTitle: topic.title,
    chapter: topic.chapter,
    postId,
    postedAt,
    previewText,
    ...(commentId ? { commentId } : {}),
    ...(commentError ? { commentError } : {}),
  });

  return {
    ok: true,
    topic: {
      id: topic.id,
      title: topic.title,
      chapter: topic.chapter,
      imageUrl: topic.imageUrl,
    },
    postId,
    commentId,
    ...(commentError ? { commentError } : {}),
    previewText,
    wordCount: countWords(caption),
    postedAt,
    rotationReset: reset,
  };
}

/** Trạng thái hiện tại: số chủ đề đã đăng, còn lại, các bài gần đây. */
export async function getStatus(env: Env): Promise<Record<string, unknown>> {
  const validIds = new Set(TOPICS.map((t) => t.id));
  const postedIds = (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter((id) =>
    validIds.has(id),
  );
  const history = await readHistory(env.FB_POSTS_KV);

  return {
    ok: true,
    topicsTotal: TOPICS.length,
    postedCount: postedIds.length,
    remaining: TOPICS.length - postedIds.length,
    rotationResetAt: postedIds.length >= TOPICS.length ? "lượt đăng kế tiếp sẽ quay vòng" : null,
    schedule: "00:30 UTC hằng ngày (07:30 giờ Việt Nam)",
    recentPosts: history.slice(0, 10),
  };
}

// ---------------------------------------------------------------------------
// Chọn chủ đề & quản lý KV
// ---------------------------------------------------------------------------

interface TopicSelection {
  topic: Topic;
  reset: boolean;
  postedCount: number;
}

async function selectTopic(env: Env, forcedTopicId?: string): Promise<TopicSelection> {
  const validIds = new Set(TOPICS.map((t) => t.id));
  const postedIds = (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter((id) =>
    validIds.has(id),
  );

  // Chạy tay có chỉ định chủ đề: đăng đúng bài đó, kể cả khi đã nằm trong
  // danh sách đã đăng (trường hợp xoá bài trên Fanpage rồi đăng lại).
  if (forcedTopicId) {
    const topic = TOPICS.find((t) => t.id === forcedTopicId);
    if (!topic) {
      throw new Error(`Không tìm thấy chủ đề "${forcedTopicId}".`);
    }
    return { topic, reset: false, postedCount: postedIds.length };
  }

  const posted = new Set(postedIds);
  let pool = TOPICS.filter((t) => !posted.has(t.id));
  const reset = pool.length === 0;
  if (reset) {
    // Đã đăng đủ 30 chủ đề — quay vòng từ đầu theo thứ tự ngẫu nhiên mới.
    pool = [...TOPICS];
    console.log("Đã đăng đủ toàn bộ chủ đề — reset danh sách để quay vòng.");
  }

  return {
    topic: pool[randomInt(pool.length)],
    reset,
    postedCount: postedIds.length,
  };
}

/**
 * Bỏ một chủ đề khỏi `posted_topic_ids` — dùng khi bài cũ đã bị xoá trên
 * Fanpage và cần đăng lại mà không muốn chờ hết vòng quay 30 bài.
 * Lịch sử `post_history` giữ nguyên để đối chiếu.
 */
async function forgetPostedTopic(
  env: Env,
  topicId: string,
): Promise<{ topicId: string; removed: boolean; postedCount: number }> {
  const validIds = new Set(TOPICS.map((t) => t.id));
  if (!validIds.has(topicId)) {
    throw new Error(`Không tìm thấy chủ đề "${topicId}".`);
  }

  const current = (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter((id) =>
    validIds.has(id),
  );
  const next = current.filter((id) => id !== topicId);
  const removed = next.length !== current.length;

  if (removed) {
    await env.FB_POSTS_KV.put(POSTED_KEY, JSON.stringify(next));
  }
  return { topicId, removed, postedCount: next.length };
}

async function markTopicPosted(env: Env, topicId: string, reset: boolean): Promise<void> {
  const validIds = new Set(TOPICS.map((t) => t.id));
  const current = reset
    ? []
    : (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter((id) => validIds.has(id));

  const next = Array.from(new Set([...current, topicId]));
  await env.FB_POSTS_KV.put(POSTED_KEY, JSON.stringify(next));
}

async function saveHistory(env: Env, item: PostHistoryItem): Promise<void> {
  const history = await readHistory(env.FB_POSTS_KV);
  // Mới nhất lên đầu, giới hạn HISTORY_LIMIT bản ghi để KV không phình mãi.
  const next = [item, ...history].slice(0, HISTORY_LIMIT);
  await env.FB_POSTS_KV.put(HISTORY_KEY, JSON.stringify(next));
}

async function readHistory(kv: KVNamespace): Promise<PostHistoryItem[]> {
  const raw = await kv.get(HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PostHistoryItem[]) : [];
  } catch {
    console.error(`Key ${HISTORY_KEY} không phải JSON hợp lệ — coi như rỗng.`);
    return [];
  }
}

async function readStringArray(kv: KVNamespace, key: string): Promise<string[]> {
  const raw = await kv.get(key);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    console.error(`Key ${key} không phải JSON hợp lệ — coi như rỗng.`);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Gemini: sinh nội dung bài đăng
// ---------------------------------------------------------------------------

async function generatePostText(env: Env, topic: Topic): Promise<string> {
  const model = env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const url = `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`;

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Gửi key qua header thay vì query string để key không lọt vào log URL.
        "x-goog-api-key": env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: BRAND_PERSONA }] },
        contents: [{ role: "user", parts: [{ text: buildPrompt(topic) }] }],
        generationConfig: {
          temperature: 0.9,
          // Gemini 2.5 tính cả token "suy nghĩ" vào hạn mức này — để rộng tay
          // cho bài 200–280 từ, tránh bị cắt cụt giữa chừng.
          maxOutputTokens: 8192,
        },
      }),
    },
    GEMINI_TIMEOUT_MS,
  );

  const data = (await res.json().catch(() => ({}))) as GeminiResponse;
  if (!res.ok) {
    throw new Error(
      `Gemini API lỗi HTTP ${res.status}: ${data.error?.message ?? "không rõ nguyên nhân"}`,
    );
  }
  if (data.promptFeedback?.blockReason) {
    throw new Error(`Gemini chặn nội dung: ${data.promptFeedback.blockReason}`);
  }

  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    const reason = data.candidates?.[0]?.finishReason ?? "không có ứng viên";
    throw new Error(`Gemini trả về nội dung rỗng (${reason}).`);
  }

  const caption = postProcess(text);
  const words = countWords(caption);
  if (words < MIN_WORDS) {
    throw new Error(`Bài Gemini quá ngắn (${words} từ, tối thiểu ${MIN_WORDS}) — không đăng.`);
  }
  return caption;
}

function buildPrompt(topic: Topic): string {
  return `Viết MỘT bài đăng Facebook bằng tiếng Việt về chủ đề sau, dưới góc nhìn "Mr. Anh":

- Tiêu đề: ${topic.title}
- Chuyên đề: ${topic.chapter} trong hệ thống Quản trị Dự án Xây dựng, Vận hành Bất động sản & Chuyển đổi số.
- Dữ kiện cần dùng (chỉ dùng đúng các số này, KHÔNG bịa thêm số): ${topic.brief}

Bố cục bắt buộc:
1. Dòng 1 — TIÊU ĐỀ IN HOA (Hook Headline): đúng MỘT câu 8–14 từ, VIẾT IN HOA TOÀN BỘ, mở đầu bằng MỘT icon nổi bật (🔥, ⚠️, 💡 hoặc 📊) đánh thẳng vào con số hoặc nỗi đau đội chi phí, trượt tiến độ. Sau dòng tiêu đề là MỘT dòng trống.
2. Đoạn mở bài (2–3 câu): dẫn dắt thực tế từ kinh nghiệm điều hành dự án, quản trị tổng thầu và chuyển đổi số của Mr. Anh.
3. Thân bài: 3–4 gạch đầu dòng, mỗi dòng mở đầu bằng MỘT icon phù hợp ngữ cảnh (✅, 📌, 💰, 🏗️, ⏱️...) thay cho dấu chấm tròn, nêu rõ định lượng và cách làm thực chiến.
4. Chữ ký thương hiệu: đúng MỘT dòng "${BRAND_SIGNATURE}" đặt ngay TRƯỚC câu hỏi tương tác.
5. Câu hỏi tương tác: đúng MỘT câu, mở đầu bằng icon 💬 hoặc 👇, gợi "anh/chị em làm nghề", "các chủ đầu tư" hoặc "anh em BQLDA/Tổng thầu" bình luận chia sẻ.
6. Sau câu hỏi cách MỘT dòng trống, dòng CUỐI CÙNG là 4–5 hashtag, bắt buộc có #MrAnh và các tag ngành như ${DEFAULT_HASHTAGS} (được đổi 1–2 tag cho khớp chủ đề).

Ràng buộc bắt buộc:
- Độ dài 200–280 từ.
- TUYỆT ĐỐI KHÔNG chèn link, URL, tên miền, số điện thoại hay lời mời nhắn tin vào bài.
- Không dùng markdown "*" hay tiêu đề "#": ký tự "#" CHỈ được xuất hiện trong dòng hashtag cuối cùng. Được dùng emoji thoải mái.
- Chỉ trả về nội dung bài đăng, không giải thích, không đặt trong ngoặc kép.`;
}

/**
 * Hậu xử lý toàn bộ bài đăng: dọn markdown/link, tách dòng hashtag, bảo đảm
 * chữ ký thương hiệu nằm ngay trước câu hỏi và dòng hashtag luôn ở cuối bài.
 */
export function postProcess(raw: string): string {
  const cleaned = sanitizePostText(raw);

  // Gom mọi hashtag (kể cả lỡ nằm trong câu) để dồn về đúng dòng cuối.
  const rawHashtags = cleaned.match(/#[^\s#]+/g) ?? [];

  // Bỏ hashtag khỏi nội dung chính: dòng chỉ có hashtag bị xoá cả dòng,
  // hashtag nằm trong câu bị bóc token và dọn lại khoảng trắng.
  const body = cleaned
    .replace(/^[ \t]*#\S+(?:[ \t]+#\S+)*[ \t]*$/gm, "")
    .replace(/#[^\s#]+/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const withSignature = ensureBrandSignature(body);
  const hashtags = normalizeHashtags(rawHashtags.length > 0 ? rawHashtags.join(" ") : null);
  return `${withSignature}\n\n${hashtags}`;
}

/**
 * Bảo đảm bài đăng LUÔN có đúng dòng chữ ký thương hiệu, đặt ngay trước câu
 * hỏi gợi mở cuối bài. Model có thể quên hoặc viết sai định dạng — chèn lại
 * bằng code thay vì tin hoàn toàn vào prompt.
 */
function ensureBrandSignature(text: string): string {
  const lines = text.split("\n");
  const signatureLine = /^\s*(?:✍️?\s*)?(?:[—–-]\s*)?Mr. Anh\s*\|.*$/im;

  // Chuẩn hóa dòng chữ ký nếu model đã viết (dù sai icon/dấu gạch).
  let hasSignature = false;
  for (let i = 0; i < lines.length; i++) {
    if (signatureLine.test(lines[i])) {
      lines[i] = BRAND_SIGNATURE;
      hasSignature = true;
      break;
    }
  }

  // Tìm dòng có nội dung cuối cùng.
  let lastIndex = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].trim()) {
      lastIndex = i;
      break;
    }
  }

  // Câu hỏi tương tác cuối bài phải mở đầu bằng 💬 hoặc 👇.
  if (lastIndex >= 0) {
    const lastLine = lines[lastIndex].trim();
    if (lastLine.endsWith("?") && !/^(?:💬|👇)/u.test(lastLine)) {
      lines[lastIndex] = `👇 ${lastLine}`;
    }
  }

  const endsWithQuestion = lastIndex >= 0 && lines[lastIndex].trim().endsWith("?");
  const closingQuestion = "👇 Anh/chị em làm nghề đang gặp điểm nghẽn nào lớn nhất trong quản trị dự án & chi phí?";
  const body = lines.join("\n").trim();

  if (hasSignature) {
    const withQuestion = endsWithQuestion ? body : `${body}\n\n${closingQuestion}`;
    return withQuestion.replace(/\n{3,}/g, "\n\n").trim();
  }

  if (endsWithQuestion) {
    lines.splice(lastIndex, 0, BRAND_SIGNATURE, "");
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  return body
    ? `${body}\n\n${BRAND_SIGNATURE}\n\n${closingQuestion}`
    : `${BRAND_SIGNATURE}\n\n${closingQuestion}`;
}

/**
 * Chuẩn hóa dòng hashtag: luôn có #MrAnh, bù tag ngành nếu thiếu, tối đa 5 tag.
 * Giữ 1–2 tag riêng theo chủ đề mà model đã viết.
 */
function normalizeHashtags(raw: string | null): string {
  const defaults = DEFAULT_HASHTAGS.split(" ");
  const tags = raw ? (raw.match(/#[^\s#]+/g) ?? []) : [];

  const unique: string[] = [];
  for (const tag of tags) {
    if (!unique.some((t) => t.toLowerCase() === tag.toLowerCase())) unique.push(tag);
  }
  if (!unique.some((t) => t.toLowerCase() === "#mranh")) unique.unshift("#MrAnh");
  for (const tag of defaults) {
    if (unique.length >= 5) break;
    if (!unique.some((t) => t.toLowerCase() === tag.toLowerCase())) unique.push(tag);
  }
  return unique.slice(0, 5).join(" ");
}

/**
 * Dọn văn bản Gemini trả về: bỏ link lọt vào bài chính (Facebook giảm reach),
 * bỏ ký hiệu markdown còn sót, chuẩn hóa dòng trống.
 * Giữ nguyên emoji và dấu "#" của dòng hashtag cuối bài.
 */
function sanitizePostText(raw: string): string {
  let text = raw.trim();
  // Bỏ cặp nháy bao quanh nếu model tự bọc cả bài.
  text = text.replace(/^["'“”‘’]+/, "").replace(/["'“”‘’]+$/, "").trim();
  // Chặn link: bài chính tuyệt đối không chứa URL.
  text = text.replace(/https?:\/\/\S+/gi, "").replace(/[ \t]+([.,!?;:])/g, "$1");
  // Bỏ markdown in đậm / nghiêng; chỉ bỏ "#" của tiêu đề markdown ("# "),
  // KHÔNG đụng tới hashtag (#MrAnh) và giữ nguyên emoji.
  text = text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^#{1,6}[ \t]+/gm, "")
    .replace(/^[ \t]*\*[ \t]+/gm, "• ")
    .replace(/\*/g, "");
  // Chuẩn hóa khoảng trắng cuối dòng và dòng trống liên tiếp.
  text = text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text;
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

// ---------------------------------------------------------------------------
// Facebook Graph API: đăng ảnh + tự bình luận link Landing Page
// ---------------------------------------------------------------------------

async function postPhoto(
  env: Env,
  imageUrl: string,
  caption: string,
): Promise<GraphResponse> {
  return graphPost(
    `${encodeURIComponent(env.FB_PAGE_ID)}/photos`,
    new URLSearchParams({
      url: imageUrl,
      caption,
      access_token: env.FB_PAGE_ACCESS_TOKEN,
    }),
    FB_TIMEOUT_MS,
  );
}

async function postLandingPageComment(env: Env, postId: string, topic?: Topic): Promise<string> {
  const asset = topic ? resolveTopicAssets(topic.id, topic.title) : { docId: "tl-01", badge: "TẶNG BỘ TÀI LIỆU QUẢN TRỊ DỰ ÁN" };
  const docUrl = "https://construction-dx-autopilot.kimlongholdings-ltd.workers.dev/tai-lieu?doc=" + asset.docId;
  const message = "🎁 " + asset.badge + " (File Excel/Word chuẩn thực chiến):\n👉 Tải miễn phí tại đây: " + docUrl + "\n\n🌐 Tìm hiểu hệ thống quản trị dự án MXOS™: " + env.LANDING_PAGE_URL;

  const data = await graphPost(
    `${encodeURIComponent(postId)}/comments`,
    new URLSearchParams({ message, access_token: env.FB_PAGE_ACCESS_TOKEN }),
    FB_TIMEOUT_MS,
  );

  if (!data.id) {
    throw new Error("Facebook không trả về id bình luận.");
  }
  return data.id;
}

async function graphPost(
  path: string,
  params: URLSearchParams,
  timeoutMs: number,
): Promise<GraphResponse> {
  const res = await fetchWithTimeout(
    `${GRAPH_BASE}/${path}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    },
    timeoutMs,
  );

  const data = (await res.json().catch(() => null)) as GraphResponse | null;
  if (!res.ok || data?.error) {
    const err = data?.error;
    const codeText = err?.code ? ` (code ${err.code}${err.error_subcode ? `/${err.error_subcode}` : ""})` : "";
    throw new Error(
      `Facebook API lỗi HTTP ${res.status}${codeText}: ${err?.message ?? "không rõ nguyên nhân"}`,
    );
  }
  if (!data) {
    throw new Error("Facebook trả về dữ liệu rỗng.");
  }
  return data;
}

// ---------------------------------------------------------------------------
// HTTP handler
// ---------------------------------------------------------------------------


async function handleTemplateDownload(docParam: string, part: string): Promise<Response> {
  const m = docParam.toLowerCase().match(/tl-?0?(\d+)/) || docParam.toLowerCase().match(/(\d+)/);
  const num = m ? m[1].padStart(2, "0") : "01";
  const files = {"11":["Tai_Lieu_11_Ma_Tran_Chien_Luoc_Goi_Thau_Hop_Dong.xlsx"],"12":["Tai_Lieu_12_Thiet_Ke_Thanh_Toan_Can_Doi_Dong_Tien.xlsx"],"13":["Tai_Lieu_13_Bang_Tinh_Dieu_Chinh_Gia_2_Chieu.xlsx","Tai_Lieu_13_Mau_Dieu_Khoan_Dieu_Chinh_Gia_Hop_Dong.docx"],"14":["Tai_Lieu_14_Theo_Doi_Thanh_Quyet_Toan_Nha_Thau_IPC.xlsx"],"15":["Tai_Lieu_15_So_Theo_Doi_Phat_Hanh_Ban_Ve.xlsx"],"01":["Tai_Lieu_01_Bo_Chi_So_KPI_Dieu_Hanh_Tong_Thau_BQLDA.xlsx"],"04":["Tai_Lieu_04_Kiem_Soat_Ngan_Sach_Du_Phong_VO.xlsx"],"08":["Tai_Lieu_08_Mau_Quy_Dinh_Trien_Khai_BIM_BEP_Template_V2.docx"]}[num] || {"11":["Tai_Lieu_11_Ma_Tran_Chien_Luoc_Goi_Thau_Hop_Dong.xlsx"],"12":["Tai_Lieu_12_Thiet_Ke_Thanh_Toan_Can_Doi_Dong_Tien.xlsx"],"13":["Tai_Lieu_13_Bang_Tinh_Dieu_Chinh_Gia_2_Chieu.xlsx","Tai_Lieu_13_Mau_Dieu_Khoan_Dieu_Chinh_Gia_Hop_Dong.docx"],"14":["Tai_Lieu_14_Theo_Doi_Thanh_Quyet_Toan_Nha_Thau_IPC.xlsx"],"01":["Tai_Lieu_01_Bo_Chi_So_KPI_Dieu_Hanh_Tong_Thau_BQLDA.xlsx"],"04":["Tai_Lieu_04_Kiem_Soat_Ngan_Sach_Du_Phong_VO.xlsx"],"08":["Tai_Lieu_08_Mau_Quy_Dinh_Trien_Khai_BIM_BEP_Template_V2.docx"]}["01"];
  const fileName = (part === "docx" ? files.find((x: string) => x.endsWith(".docx")) : null) || files[0];
  const rawUrl = "https://raw.githubusercontent.com/kimlongholdingsltd/pho-operation-manual/main/construction-dx-autopilot/templates/" + encodeURIComponent(fileName);
  const raw = await fetch(rawUrl, { headers: { "User-Agent": "mxos-autopilot" } });
  if (!raw.ok) return new Response("Raw fetch failed (" + raw.status + "): " + rawUrl, { status: 404 });
  return new Response(raw.body, { headers: { "Content-Type": raw.headers.get("content-type") || "application/octet-stream", "Content-Disposition": "attachment; filename=\"" + fileName + "\"" } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
      const DOCS_MAP: any = {"tl-01":{"title":"Tài liệu #1: Bộ Chỉ số KPI Điều hành Tổng thầu & BQLDA","format":"File Excel (.xlsx) — 5 Sheet tự động","desc":"Theo dõi 4 trục Tiến độ (SPI) – Sản lượng treo (WIP) – Chi phí (CPI/EAC) – Dòng tiền ròng.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-04":{"title":"Tài liệu #4: Bảng tính Kiểm soát Ngân sách Dự phòng & VO","format":"File Excel (.xlsx) — 4 Sheet & Khóa cứng trượt giá","desc":"Kiểm soát hạn mức dự phòng từng gói thầu, trừ quỹ ngay khi VO đang treo và khóa cứng trượt giá.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-08":{"title":"Tài liệu #8: Mẫu Quy định Triển khai BIM (BEP Template)","format":"File Word (.docx) — Chuẩn ISO 19650 & Phụ lục LOD","desc":"Quy định hệ tọa độ, ma trận RACI, CDE 4 vùng trạng thái, đặt tên file và tham số MXOS™.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-11":{"title":"Tài liệu #11: Ma trận Chiến lược Gói thầu & Hợp đồng","format":"File Excel (.xlsx) — 4 Sheet chấm điểm & phân bổ rủi ro","desc":"Khung quyết định D&B vs. tách gói, chọn Trọn gói / Đơn giá / Điều chỉnh giá và Ma trận giao diện.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-12":{"title":"Tài liệu #12: Thiết kế Cấu trúc Thanh toán & Dòng tiền","format":"File Excel (.xlsx) — 3 Sheet mô phỏng Milestone & Cashflow","desc":"Thiết kế tạm ứng, mốc thanh toán Milestone, giữ lại bảo hành 5% và đối chiếu dòng tiền bán hàng.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-13":{"title":"Tài liệu #13: Điều khoản & Bảng tính Điều chỉnh Giá 2 Chiều","format":"File Word (.docx) + Excel (.xlsx) — Ngưỡng ±5%","desc":"Điều khoản hợp đồng mẫu và file tính chênh lệch giá vật tư chủ lực kèm chế tài chậm tiến độ.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-14":{"title":"Tài liệu #14: Theo dõi Hồ sơ Thanh Quyết Toán (IPC)","format":"File Excel (.xlsx) — 3 Sheet cổng kiểm soát 3 lớp","desc":"Kiểm soát hồ sơ IPC qua 3 lớp (BIM/BOQ – QA/QC – QS), tự động khấu trừ tạm ứng và bảo hành.","driveUrl":"/tai-lieu/download?doc=__DOC__"},"tl-15":{"title":"Tài liệu #15: Sổ Theo Dõi Phát Hành Bản Vẽ & Cảnh Báo Trễ Hạn","format":"File Excel (.xlsx) — 3 Sheet tự động tính Need-by Date & Cảnh báo 14 ngày","desc":"Liên kết mã công việc đường găng, tự động tính hạn cần bản vẽ (Need-by Date) theo thời gian đặt hàng/trình duyệt và bật cờ cảnh báo ĐỎ/VÀNG/XANH.","driveUrl":"/tai-lieu/download?doc=__DOC__"}};
      const GATE_HTML = "<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Nhận Tài Liệu | Mr. Anh & MXOS™</title>\n<style>body{font-family:sans-serif;background:#f1f5f9;color:#1e293b;margin:0;padding:20px;display:flex;justify-content:center;align-items:center;min-height:100vh}.card{background:#fff;max-width:480px;width:100%;border-radius:12px;box-shadow:0 8px 20px rgba(0,0,0,.08);overflow:hidden}.hdr{background:#1b365d;color:#fff;padding:22px}.hdr h1{font-size:19px;margin:0 0 6px}.hdr p{font-size:13px;color:#cbd5e1;margin:0}.body{padding:22px}.desc{background:#f8fafc;border-left:4px solid #0f766e;padding:10px 12px;font-size:13.5px;margin-bottom:16px}label{display:block;font-size:13px;font-weight:600;margin-bottom:5px}input,select{width:100%;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:12px}button{width:100%;background:#0f766e;color:#fff;border:none;padding:12px;font-size:14px;font-weight:700;border-radius:6px;cursor:pointer}#res{display:none;text-align:center;padding:14px;background:#ecfdf5;border-radius:8px;margin-top:12px}.btn{display:inline-block;margin-top:10px;background:#1b365d;color:#fff;text-decoration:none;padding:10px 18px;border-radius:6px;font-weight:700}</style></head>\n<body><div class=\"card\"><div class=\"hdr\"><h1 id=\"t\">__TITLE__</h1><p id=\"f\">__FORMAT__</p></div><div class=\"body\"><div class=\"desc\" id=\"d\">__DESC__</div>\n<form id=\"fm\"><label>Họ và tên *</label><input id=\"n\" required placeholder=\"Nguyễn Văn A\"><label>Email nhận file *</label><input type=\"email\" id=\"e\" required placeholder=\"ten@congty.vn\"><label>Vai trò</label><select id=\"r\"><option>Chủ đầu tư / Ban QLDA</option><option>Tổng thầu / Chỉ huy trưởng</option><option>Kỹ sư QS / Đấu thầu / Hợp đồng</option><option>Kiến trúc sư / Kỹ sư BIM</option></select><button type=\"submit\">NHẬN LINK TẢI TÀI LIỆU NGAY</button></form>\n<div id=\"res\"><b>✅ Đã ghi nhận! Bấm nút dưới để tải file:</b><br><a class=\"btn\" href=\"/tai-lieu/download?doc=__DOC__\" target=\"_blank\">⬇️ TẢI TÀI LIỆU VỀ MÁY</a></div></div></div>\n<script>document.getElementById(\"fm\").onsubmit=async(ev)=>{ev.preventDefault();await fetch(\"/tai-lieu\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({doc:\"__DOC__\",name:n.value,email:e.value,role:r.value})});fm.style.display=\"none\";res.style.display=\"block\";};</script></body></html>\n";
      if (url.pathname === "/overlay.png") { const { png } = await buildTransparentOverlayPng(url.searchParams.get("id") || "", url.searchParams.get("title") || ""); return new Response(png, { headers: { "Content-Type": "image/png" } }); } if (url.pathname === "/tai-lieu/download") return await handleTemplateDownload(url.searchParams.get("doc") || "tl-01", url.searchParams.get("part") || "");
      if (url.pathname === "/tai-lieu" && request.method === "GET") {
        const k = url.searchParams.get("doc") || "tl-01";
        const it = DOCS_MAP[k] || DOCS_MAP["tl-01"];
        const html = GATE_HTML.replace("__TITLE__", it.title).replace("__FORMAT__", it.format).replace("__DESC__", it.desc).replace("__URL__", it.driveUrl).replace("__DOC__", k);
        return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
      if (url.pathname === "/tai-lieu" && request.method === "POST") {
        const body: any = await request.json();
        const rec = { ...body, at: new Date().toISOString() };
        const raw = await env.FB_POSTS_KV.get("ALL_LEADS");
        const arr = raw ? JSON.parse(raw) : [];
        arr.unshift(rec);
        await env.FB_POSTS_KV.put("ALL_LEADS", JSON.stringify(arr.slice(0, 1000)));
        return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
      }
      if (url.pathname === "/leads") {
        if ((request.headers.get("Authorization") || "") !== "Bearer Mr.Anh@2026") return new Response("Unauthorized", { status: 401 });
        return new Response((await env.FB_POSTS_KV.get("ALL_LEADS")) || "[]", { headers: { "Content-Type": "application/json; charset=utf-8" } });
      }

      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
        return json(200, {
          ok: true,
          worker: "pho-fb-autopilot",
          topicsTotal: TOPICS.length,
          schedule: "00:30 UTC hằng ngày (07:30 giờ Việt Nam)",
          endpoints: {
            "POST /trigger": "Đăng ngay 1 bài ngẫu nhiên (yêu cầu Bearer ADMIN_TRIGGER_SECRET)",
            "POST /trigger?topicId=...": "Đăng đúng 1 chủ đề chỉ định, kể cả bài đã đăng lại",
            "GET /status": "Xem tiến độ 30 chủ đề + bài gần đây (yêu cầu Bearer)",
            "POST /admin/forget-topic?topicId=...":
              "Bỏ 1 chủ đề khỏi danh sách đã đăng để đăng lại (yêu cầu Bearer)",
          },
        });
      }

      if (request.method === "POST" && url.pathname === "/trigger") {
        if (!isAuthorized(request, env)) {
          return json(401, { ok: false, error: "unauthorized" });
        }
        const topicId = url.searchParams.get("topicId")?.trim() || undefined;
        const force = url.searchParams.get("force") === "1";
        const result = await runAutoPost(env, { ...(topicId ? { topicId } : {}), ...(force ? { force } : {}) } as any);
        return json(200, result);
      }

      if (request.method === "POST" && url.pathname === "/admin/forget-topic") {
        if (!isAuthorized(request, env)) {
          return json(401, { ok: false, error: "unauthorized" });
        }
        const topicId = url.searchParams.get("topicId")?.trim();
        if (!topicId) {
          return json(400, { ok: false, error: "missing_topicId" });
        }
        return json(200, { ok: true, ...(await forgetPostedTopic(env, topicId)) });
      }

      if (request.method === "GET" && url.pathname === "/status") {
        if (!isAuthorized(request, env)) {
          return json(401, { ok: false, error: "unauthorized" });
        }
        return json(200, await getStatus(env));
      }

      return json(404, { ok: false, error: "not_found" });
    } catch (err) {
      console.error("Xử lý request thất bại:", toErrorMessage(err));
      return json(500, { ok: false, error: toErrorMessage(err) });
    }
  },

  async scheduled(
    _controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    ctx.waitUntil(
      runAutoPost(env)
        .then((result) => {
          console.log(
            "Cron đăng bài thành công:",
            JSON.stringify({
              topicId: result.topic.id,
              postId: result.postId,
              commentId: result.commentId,
              wordCount: result.wordCount,
            }),
          );
        })
        .catch((err: unknown) => {
          console.error("Cron đăng bài thất bại:", toErrorMessage(err));
          throw err;
        }),
    );
  },
} satisfies ExportedHandler<Env>;

// ---------------------------------------------------------------------------
// Tiện ích
// ---------------------------------------------------------------------------

function assertConfig(env: Env): void {
  const missing: string[] = [];
  if (!env.FB_POSTS_KV) missing.push("FB_POSTS_KV (KV binding)");
  if (!env.LANDING_PAGE_URL) missing.push("LANDING_PAGE_URL");
  if (!env.GEMINI_API_KEY) missing.push("GEMINI_API_KEY");
  if (!env.FB_PAGE_ID) missing.push("FB_PAGE_ID");
  if (!env.FB_PAGE_ACCESS_TOKEN) missing.push("FB_PAGE_ACCESS_TOKEN");
  if (missing.length > 0) {
    throw new Error(`Thiếu cấu hình: ${missing.join(", ")}`);
  }
}

function isAuthorized(request: Request, env: Env): boolean {
  if (!env.ADMIN_TRIGGER_SECRET) return false;
  const expected = `Bearer ${env.ADMIN_TRIGGER_SECRET}`;
  return timingSafeEqual(request.headers.get("Authorization") ?? "", expected);
}

/** So sánh chuỗi thời gian không đổi để không lộ độ dài/tiền tố của secret. */
function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  if (left.byteLength !== right.byteLength) return false;

  let diff = 0;
  for (let i = 0; i < left.byteLength; i++) {
    diff |= left[i] ^ right[i];
  }
  return diff === 0;
}

function randomInt(maxExclusive: number): number {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] % maxExclusive;
}

function makePreview(text: string): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  return oneLine.length > 160 ? `${oneLine.slice(0, 160)}…` : oneLine;
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error(`Hết thời gian chờ sau ${Math.round(timeoutMs / 1000)} giây.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function buildRealisticPhotoPrompt(topic: Topic): string {
  const ch = (topic.chapter || "").toLowerCase();
  let scene =
    "Candid editorial photograph of a Vietnamese senior construction project manager in a crisp white button-up shirt and yellow hard hat standing at an active high-rise building site in Ho Chi Minh City, reviewing structural rebar and concrete formwork, soft overcast morning daylight, shallow depth of field";

  if (ch.includes("chuyển đổi số") || ch.includes("mxos")) {
    scene =
      "Candid corporate documentary photograph inside a modern Vietnamese construction company war room, two civil engineers in smart-casual shirts looking at a clean large wall monitor showing project schedule Gantt charts and cost dashboards, warm natural window light, subtle bokeh background";
  } else if (ch.includes("đấu thầu") || ch.includes("hợp đồng") || ch.includes("dòng tiền")) {
    scene = "Candid corporate documentary photograph in a modern Vietnamese project management boardroom, a senior commercial director and contract manager reviewing tender comparison spreadsheets and project cashflow charts on a sleek laptop and printed contract binder, natural daylight through floor-to-ceiling windows, shallow depth of field";
  } else if (ch.includes("bqlda") || ch.includes("chủ đầu tư")) {
    scene =
      "Candid editorial photograph in a glass-walled architectural meeting room in Vietnam, an experienced Vietnamese project director discussing rolled architectural blueprints on an oak table with a colleague, natural daylight, authentic candid posture, shallow depth of field";
  } else if (ch.includes("căn hộ") || ch.includes("chung cư")) {
    scene =
      "Architectural interior photography of a newly completed modern serviced apartment studio in Vietnam, warm natural morning sunlight through large windows, clean minimalist oak furniture, indoor plants, high dynamic range, crisp architectural lines";
  }

  return (
    scene +
    ". Shot on Sony A7R V, 50mm f/1.8 lens, natural skin texture, realistic fabric folds, authentic film grain, balanced color grading, zero text overlay, no watermark, no distorted hands."
  );
}


async function uploadInfographicBinary(env: Env, png: Uint8Array, caption: string): Promise<GraphResponse> {
  const fd = new FormData();
  fd.append("source", new Blob([png], { type: "image/png" }), "infographic.png");
  fd.append("caption", caption);
  fd.append("access_token", env.FB_PAGE_ACCESS_TOKEN);
  const res = await fetchWithTimeout(`${GRAPH_BASE}/${encodeURIComponent(env.FB_PAGE_ID)}/photos`, { method: "POST", body: fd }, FB_TIMEOUT_MS);
  const data = (await res.json().catch(() => null)) as GraphResponse | null;
  if (!res.ok || data?.error || !data) throw new Error(data?.error?.message ?? "Lỗi upload ảnh Infographic");
  return data;
}

async function postPhotoWithAiFallback(env: Env, topic: Topic, caption: string): Promise<GraphResponse> {
  try {
    const { png } = await composeInfographic(topic.id, topic.title, topic.imageUrl);
    return await uploadInfographicBinary(env, png, caption);
  } catch (e) { console.error("Infographic err:", toErrorMessage(e)); }
  return postPhoto(env, topic.imageUrl, caption);
}
