/**
 * Cloudflare Worker — pho-fb-autopilot
 *
 * Mỗi ngày 1 lần (00:30 UTC = 07:30 giờ Việt Nam) hoặc khi gọi tay `POST /trigger`:
 *   1. Đọc `posted_topic_ids` trong FB_POSTS_KV, chọn ngẫu nhiên 1 chủ đề chưa đăng.
 *      Đăng đủ 30 chủ đề thì reset danh sách để quay vòng.
 *   2. Gọi Gemini API viết bài Facebook 200–280 từ dưới góc nhìn "Phở Kim":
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

import { buildLandingPageComment } from "./comment";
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
export const BRAND_SIGNATURE = "✍️ Phở Kim | Nấu phở bằng tâm, quản quán bằng số.";

/** Dòng hashtag chuẩn ngành F&B dùng khi model quên hoặc viết thiếu. */
export const DEFAULT_HASHTAGS =
  "#PhoKim #MoQuanPho #VanHanhQuanPho #GiaVonFB #KinhNghiemKinhDoanhPho";

/**
 * System prompt định vị nhân vật "Phở Kim": chủ quán thực chiến, đứng bếp và
 * chuẩn hóa vận hành bằng số liệu (gram nguyên liệu, COGS, thất thoát cuối ca).
 * Gửi qua `systemInstruction` để tách vai trò khỏi đề bài từng chủ đề.
 */
const BRAND_PERSONA = `Bạn là "Phở Kim" — người đã trực tiếp mở quán, đứng bếp và chuẩn hóa vận hành quán phở bằng số liệu thực tế: tính chi tiết từng gram nguyên liệu, tỷ lệ giá vốn COGS và kiểm soát thất thoát cuối ca.

Cách nói và xưng hô:
- Xưng "Phở Kim" hoặc "mình" ở giữa đoạn cho tự nhiên.
- Gọi người đọc là "anh/chị chủ quán" hoặc "anh em làm nghề".
- Thẳng thắn, cầm tay chỉ việc, nói bằng con số và trải nghiệm đứng bếp; không lý thuyết sáo rỗng, không dùng từ hoa mỹ.
- Mọi con số phải lấy từ dữ kiện được cung cấp, tuyệt đối không bịa số.

Chuẩn trình bày bài Facebook:
- Dòng đầu là tiêu đề IN HOA ngắn, mở bằng icon nổi bật (🔥, ⚠️, 💡, 📊).
- Thân bài dùng 3–4 gạch đầu dòng, mỗi dòng mở bằng icon phù hợp ngữ cảnh (✅, 📌, 💰, 🍲, ⏱️).
- Kết bằng chữ ký "${BRAND_SIGNATURE}" rồi câu hỏi có icon 💬 hoặc 👇.
- Dòng cuối cùng là 4–5 hashtag chuẩn ngành, bắt buộc có #PhoKim.`;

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
  if(!options.topicId && (await env.FB_POSTS_KV.get("last_post_date_vn"))===todayVn){return {ok:true,skipped:true,reason:"Đã đăng bài hôm nay ("+todayVn+")"} as any;}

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
    commentId = await postLandingPageComment(env, postId);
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
  return `Viết MỘT bài đăng Facebook bằng tiếng Việt về chủ đề sau, dưới góc nhìn "Phở Kim":

- Tiêu đề: ${topic.title}
- Chương: ${topic.chapter} của bộ Cẩm nang Mở & Vận hành Quán Phở.
- Dữ kiện cần dùng (chỉ dùng đúng các số này, KHÔNG bịa thêm số): ${topic.brief}

Bố cục bắt buộc:
1. Dòng 1 — TIÊU ĐỀ IN HOA (Hook Headline): đúng MỘT câu 8–14 từ, VIẾT IN HOA TOÀN BỘ, mở đầu bằng MỘT icon nổi bật (🔥, ⚠️, 💡 hoặc 📊) đánh thẳng vào con số hoặc nỗi đau mất tiền. Sau dòng tiêu đề là MỘT dòng trống.
2. Đoạn mở bài (2–3 câu): dẫn dắt thực tế từ kinh nghiệm đứng bếp và quản trị số liệu của Phở Kim.
3. Thân bài: 3–4 gạch đầu dòng, mỗi dòng mở đầu bằng MỘT icon phù hợp ngữ cảnh (✅, 📌, 💰, 🍲, ⏱️...) thay cho dấu chấm tròn, nêu rõ định lượng và cách làm thực chiến.
4. Chữ ký thương hiệu: đúng MỘT dòng "${BRAND_SIGNATURE}" đặt ngay TRƯỚC câu hỏi tương tác.
5. Câu hỏi tương tác: đúng MỘT câu, mở đầu bằng icon 💬 hoặc 👇, gợi "anh/chị chủ quán" hoặc "anh em làm nghề" bình luận.
6. Sau câu hỏi cách MỘT dòng trống, dòng CUỐI CÙNG là 4–5 hashtag, bắt buộc có #PhoKim và các tag ngành như ${DEFAULT_HASHTAGS} (được đổi 1–2 tag cho khớp chủ đề).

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
  const signatureLine = /^\s*(?:✍️?\s*)?(?:[—–-]\s*)?Phở Kim\s*\|.*$/im;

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
  const closingQuestion = "👇 Anh/chị chủ quán đang vướng khâu nào nhất ở quán mình?";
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
 * Chuẩn hóa dòng hashtag: luôn có #PhoKim, bù tag ngành nếu thiếu, tối đa 5 tag.
 * Giữ 1–2 tag riêng theo chủ đề mà model đã viết.
 */
function normalizeHashtags(raw: string | null): string {
  const defaults = DEFAULT_HASHTAGS.split(" ");
  const tags = raw ? (raw.match(/#[^\s#]+/g) ?? []) : [];

  const unique: string[] = [];
  for (const tag of tags) {
    if (!unique.some((t) => t.toLowerCase() === tag.toLowerCase())) unique.push(tag);
  }
  if (!unique.some((t) => t.toLowerCase() === "#phokim")) unique.unshift("#PhoKim");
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
  // KHÔNG đụng tới hashtag (#PhoKim) và giữ nguyên emoji.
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

async function postLandingPageComment(env: Env, postId: string): Promise<string> {
  const message = buildLandingPageComment(env.LANDING_PAGE_URL);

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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    try {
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
        const result = await runAutoPost(env, topicId ? { topicId } : {});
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

function buildPhoScenePrompt(topic){const g=[["Vietnamese pho restaurant dining room in warm morning light, wooden tables, clean counter, realistic photography, no text, no watermark"],["commercial stainless steel restaurant kitchen prep station with fresh herbs, lime, chili, rice noodles, natural light, photorealistic, no text"],["large stainless steel stockpot simmering clear bone broth in a Vietnamese kitchen, soft steam, clean kitchen, photorealistic, no text"],["restaurant owner reviewing cost notebook and daily inventory at a clean Vietnamese eatery counter, documentary photo, no text"]];const k=String((topic&&(topic.id||topic.title))||"");let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;return g[h%g.length][0]+". Topic: "+String((topic&&topic.title)||"");}
async function postPhotoWithAiFallback(env:Env,topic:Topic,caption:string):Promise<GraphResponse>{try{if(env.AI){const r:any=await env.AI.run("@cf/black-forest-labs/flux-1-schnell",{prompt:"Authentic steaming bowl of Hanoi beef pho with clear golden broth, fresh herbs, clean Vietnamese pho restaurant kitchen, natural daylight, photorealistic, no text. Theme: "+topic.title,steps:4});if(r?.image){const b=Uint8Array.from(atob(r.image),c=>c.charCodeAt(0));const f=new FormData();f.append("source",new Blob([b],{type:"image/jpeg"}),topic.id+".jpg");f.append("caption",caption);f.append("access_token",env.FB_PAGE_ACCESS_TOKEN);const res=await fetchWithTimeout(GRAPH_BASE+"/"+encodeURIComponent(env.FB_PAGE_ID)+"/photos",{method:"POST",body:f},FB_TIMEOUT_MS);const d=await res.json().catch(()=>null) as GraphResponse|null;if(res.ok&&d&&!d.error)return d;}}}catch(e){console.warn("AI fallback:",toErrorMessage(e))}return postPhoto(env,topic.imageUrl,caption);}
