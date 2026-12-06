/**
 * Cloudflare Worker — pho-messenger-bot
 *
 * AI Chatbot tư vấn tự động trên Facebook Messenger cho Fanpage Phở Kim.
 *
 * Luồng xử lý một tin nhắn:
 *   1. Meta gọi POST /webhook → trả 200 ngay, xử lý tiếp bằng ctx.waitUntil.
 *   2. Bỏ qua echo của chính Page, delivery/read và sự kiện không có text.
 *   3. Gửi `sender_action: "typing_on"` để khách thấy bot đang nhập.
 *   4. Đọc 6 lượt hội thoại gần nhất trong ORDERS_KV (key `chat:<psid>`, TTL 24h).
 *   5. Gọi Gemini 2.5 Flash với persona "Phở Kim" + kiến thức COGS/mặt bằng/hòa vốn
 *      + phễu 3 tầng tại Landing Page.
 *   6. Nếu tin nhắn có SĐT Việt Nam (10 số, đầu 03/05/07/08/09) → lưu `lead:*`
 *      với source = "messenger-bot" để đội ngũ gọi tư vấn.
 *   7. Gửi trả lời qua Graph API v21.0/me/messages, tự tách tin nếu > 1800 ký tự.
 *
 * Không dùng thư viện ngoài — toàn bộ là Web API có sẵn trong Workers runtime.
 */

// ---------------------------------------------------------------------------
// Kiểu môi trường & dữ liệu
// ---------------------------------------------------------------------------

export interface Env {
  /** KV dùng chung với hệ thống đơn hàng/lead. */
  ORDERS_KV: KVNamespace;

  /** Secret: API key Google AI Studio cho Gemini. */
  GEMINI_API_KEY: string;
  /** Secret: Page Access Token dài hạn của Fanpage Phở Kim. */
  FB_PAGE_ACCESS_TOKEN: string;
  /** Secret: chuỗi xác thực webhook Meta (hub.verify_token). */
  FB_VERIFY_TOKEN: string;
  /** Secret tùy chọn: App Secret để xác thực X-Hub-Signature-256. */
  FB_APP_SECRET?: string;

  /** vars: ID Fanpage (chỉ dãy số). */
  FB_PAGE_ID?: string;
  /** vars: model Gemini, mặc định `gemini-3.5-flash-lite`. */
  GEMINI_MODEL?: string;
  /** vars: Landing Page phễu 3 tầng. */
  LANDING_PAGE_URL?: string;
}

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
  at: string;
}

interface LeadRecord {
  id: string;
  /** `consult` để đồng bộ với LeadRecord của auto-provisioning-worker. */
  type: "consult";
  fullName: string;
  phone: string;
  province: string;
  need: string;
  /** Nguồn lead — bắt buộc là `messenger-bot`. */
  source: "messenger-bot";
  createdAt: string;
  /** ID người dùng Messenger (Page-scoped ID). */
  psid: string;
  pageId: string;
  lastMessage: string;
  /** Vài lượt hội thoại gần nhất để đội ngũ nắm ngữ cảnh trước khi gọi. */
  recentMessages: Array<Pick<ChatTurn, "role" | "text" | "at">>;
}

interface WebhookMessaging {
  sender?: { id?: string };
  recipient?: { id?: string };
  timestamp?: number;
  message?: {
    mid?: string;
    text?: string;
    is_echo?: boolean;
  };
  delivery?: unknown;
  read?: unknown;
}

interface WebhookBody {
  object?: string;
  entry?: Array<{
    id?: string;
    time?: number;
    messaging?: WebhookMessaging[];
  }>;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { code?: number; message?: string; status?: string };
}

// ---------------------------------------------------------------------------
// Hằng số
// ---------------------------------------------------------------------------

const GRAPH_VERSION = "v21.0";
const GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_LANDING_PAGE_URL = "https://cam-nang-quan-pho.pages.dev";

const HISTORY_KEY_PREFIX = "chat:";
/** Lịch sử chat ngắn hạn tự xóa sau 24 giờ. */
const HISTORY_TTL_SECONDS = 24 * 60 * 60;
/** Giữ tối đa 20 lượt trong KV, chỉ gửi 6 lượt gần nhất cho Gemini. */
const HISTORY_KEEP_TURNS = 20;
const GEMINI_CONTEXT_TURNS = 6;
const MAX_TURN_CHARS = 1_500;

/** Meta giới hạn 2000 ký tự/tin; chừa biên an toàn 1800. */
const MAX_MESSAGE_CHARS = 1_800;

const LEAD_KEY_PREFIX = "lead:";
/** Lead giữ 1 năm để còn đối chiếu, chốt lịch tư vấn. */
const LEAD_TTL_SECONDS = 365 * 24 * 60 * 60;

const MID_KEY_PREFIX = "messenger:mid:";
const LEAD_DEDUPE_PREFIX = "messenger:lead:";

const GEMINI_TIMEOUT_MS = 30_000;
const GRAPH_TIMEOUT_MS = 15_000;

const EVENT_RECEIVED_BODY = "EVENT_RECEIVED";

/** SĐT Việt Nam: 10 số bắt đầu bằng 03, 05, 07, 08, 09 (đã bỏ dấu cách/chấm/gạch). */
const PHONE_PATTERN = /(?<!\d)(?:\+?84|0)[35789]\d{8}(?!\d)/g;

const FALLBACK_REPLY =
  "Xin lỗi anh/chị, mình đang quá tải tin nhắn một chút. " +
  "Anh/chị để lại số điện thoại giúp mình, hoặc tải File Excel tính hòa vốn miễn phí " +
  "và đăng ký tư vấn 1-1 tại đây nhé:";

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/webhook") {
      if (request.method === "GET") return verifyWebhook(url, env);
      if (request.method === "POST") return receiveWebhook(request, env, ctx);
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { Allow: "GET, POST" },
      });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({
        ok: true,
        service: "pho-messenger-bot",
        pageId: env.FB_PAGE_ID ?? null,
        model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      });
    }

    if (url.pathname === "/" && request.method === "GET") {
      return new Response(
        "pho-messenger-bot — AI tư vấn Messenger của Phở Kim.\n" +
          "Webhook: GET/POST /webhook · Health: GET /health\n",
        { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } },
      );
    }

    return new Response("Not Found", { status: 404 });
  },
};

// ---------------------------------------------------------------------------
// GET /webhook — xác thực đăng ký webhook với Meta
// ---------------------------------------------------------------------------

export function verifyWebhook(url: URL, env: Env): Response {
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token && token === env.FB_VERIFY_TOKEN) {
    return new Response(challenge ?? "", {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  // Không trả chi tiết để tránh dò token.
  return new Response("Forbidden", { status: 403 });
}

// ---------------------------------------------------------------------------
// POST /webhook — nhận sự kiện tin nhắn
// ---------------------------------------------------------------------------

async function receiveWebhook(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const rawBody = await request.text();

  // Nếu đã cấu hình App Secret thì bắt buộc chữ ký hợp lệ — chặn người lạ
  // gọi webhook để đốt quota Gemini.
  if (env.FB_APP_SECRET) {
    const signature = request.headers.get("x-hub-signature-256") ?? "";
    const valid = await verifyMetaSignature(env.FB_APP_SECRET, rawBody, signature);
    if (!valid) {
      console.warn("webhook_signature_invalid");
      return new Response("Invalid signature", { status: 401 });
    }
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody) as WebhookBody;
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const jobs: WebhookMessaging[] = [];
  if (body.object === "page" && Array.isArray(body.entry)) {
    for (const entry of body.entry) {
      if (!Array.isArray(entry.messaging)) continue;
      for (const item of entry.messaging) {
        if (!item.message || item.message.is_echo) continue; // bỏ echo của Page
        if (item.delivery || item.read) continue; // bỏ delivery/read
        if (!item.sender?.id || !item.message.text?.trim()) continue;
        jobs.push(item);
      }
    }
  }

  // Meta cần phản hồi nhanh (< 20s); Gemini có thể lâu hơn nên chạy nền.
  if (jobs.length > 0) {
    ctx.waitUntil(runJobs(env, jobs));
  }

  return new Response(EVENT_RECEIVED_BODY, {
    status: 200,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

async function runJobs(env: Env, jobs: WebhookMessaging[]): Promise<void> {
  for (const job of jobs) {
    try {
      await handleMessage(env, job);
    } catch (error) {
      console.error("handle_message_failed", {
        psid: job.sender?.id,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

async function handleMessage(env: Env, item: WebhookMessaging): Promise<void> {
  const psid = item.sender?.id;
  const text = item.message?.text?.trim();
  if (!psid || !text) return;

  const mid = item.message?.mid;
  const kv = env.ORDERS_KV;

  // Meta có thể retry cùng một mid — bỏ qua nếu đã xử lý.
  if (mid) {
    const processed = await kv.get(`${MID_KEY_PREFIX}${mid}`);
    if (processed) return;
  }

  // 1. Cho khách thấy bot đang nhập trước khi gọi Gemini.
  await sendTypingOn(env, psid);

  // 2. Đọc lịch sử 24h.
  const history = await loadHistory(env, psid);

  // 3. Phát hiện SĐT và lưu lead (độc lập với Gemini để không mất lead khi AI lỗi).
  const phones = extractVietnamesePhones(text);
  const savedPhone = phones.length
    ? await saveLeadIfNew(env, psid, phones[0], text, history)
    : null;

  // 4. Gọi Gemini với 6 lượt gần nhất.
  let reply: string;
  try {
    reply = await generateReply(env, history, text);
  } catch (error) {
    console.error("gemini_failed", {
      psid,
      error: error instanceof Error ? error.message : String(error),
    });
    reply = `${FALLBACK_REPLY}\n${landingPageUrl(env)}`;
  }

  if (savedPhone) {
    reply +=
      `\n\n✅ Mình đã ghi nhận SĐT ${maskPhone(savedPhone)}. ` +
      "Đội ngũ Phở Kim sẽ gọi tư vấn 1-1 cho anh/chị trong giờ làm việc.";
  }

  // 5. Gửi trả lời, tách tin nếu dài quá 1800 ký tự.
  for (const chunk of splitMessage(reply, MAX_MESSAGE_CHARS)) {
    await sendText(env, psid, chunk);
  }

  // 6. Lưu lịch sử + đánh dấu mid đã xử lý.
  await saveHistory(env, psid, [
    ...history,
    { role: "user", text: truncate(text, MAX_TURN_CHARS), at: new Date().toISOString() },
    { role: "assistant", text: truncate(reply, MAX_TURN_CHARS), at: new Date().toISOString() },
  ]);

  if (mid) {
    await kv.put(`${MID_KEY_PREFIX}${mid}`, "1", {
      expirationTtl: HISTORY_TTL_SECONDS,
    });
  }
}

// ---------------------------------------------------------------------------
// Lịch sử hội thoại ngắn hạn
// ---------------------------------------------------------------------------

async function loadHistory(env: Env, psid: string): Promise<ChatTurn[]> {
  const raw = await env.ORDERS_KV.get(`${HISTORY_KEY_PREFIX}${psid}`);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isChatTurn);
  } catch {
    console.warn("chat_history_invalid_json", { psid });
    return [];
  }
}

function isChatTurn(value: unknown): value is ChatTurn {
  if (!value || typeof value !== "object") return false;
  const turn = value as Partial<ChatTurn>;
  return (
    (turn.role === "user" || turn.role === "assistant") &&
    typeof turn.text === "string" &&
    typeof turn.at === "string"
  );
}

async function saveHistory(env: Env, psid: string, turns: ChatTurn[]): Promise<void> {
  const trimmed = turns.slice(-HISTORY_KEEP_TURNS);
  await env.ORDERS_KV.put(
    `${HISTORY_KEY_PREFIX}${psid}`,
    JSON.stringify(trimmed),
    { expirationTtl: HISTORY_TTL_SECONDS },
  );
}

// ---------------------------------------------------------------------------
// Gemini — trả lời tư vấn
// ---------------------------------------------------------------------------

async function generateReply(
  env: Env,
  history: ChatTurn[],
  userText: string,
): Promise<string> {
  const model = env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const url = `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`;

  const contents = history
    .slice(-GEMINI_CONTEXT_TURNS)
    .map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.text }],
    }));

  // Gemini yêu cầu lượt đầu tiên là user; bỏ các lượt model mở đầu nếu có.
  while (contents.length > 0 && contents[0].role === "model") contents.shift();
  contents.push({ role: "user", parts: [{ text: userText }] });

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Gửi key qua header để không lọt vào log URL.
        "x-goog-api-key": env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt(env) }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: 2_048,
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

  return text;
}

function buildSystemPrompt(env: Env): string {
  const landing = landingPageUrl(env);
  return `Bạn là trợ lý AI tư vấn của Phở Kim — chuyên gia mở và vận hành quán phở thực chiến tại Việt Nam. Bạn đang nhắn tin với khách trên Facebook Messenger của Fanpage Phở Kim.

TÍNH CÁCH & CÁCH NÓI
- Xưng "mình", gọi khách là "anh/chị". Thẳng thắn, cầm tay chỉ việc, nói bằng con số và kinh nghiệm đứng bếp; không lý thuyết sáo rỗng.
- Trả lời tự nhiên như người thật đang nhắn tin: 2–4 đoạn ngắn, tổng dưới 180 từ. Không dùng markdown, không tiêu đề "#"; nếu cần liệt kê thì dùng "•".
- Đi thẳng vào câu trả lời, không mở đầu bằng "Chào bạn, mình là AI...". Chỉ nói mình là trợ lý AI của Phở Kim nếu khách hỏi trực tiếp.
- Chỉ hỏi lại tối đa MỘT câu khi thiếu dữ kiện quan trọng (diện tích, doanh thu dự kiến, khu vực).

KIẾN THỨC CHUẨN — CHỈ DÙNG CÁC CON SỐ NÀY, KHÔNG BỊA THÊM
1) Giá vốn hàng bán (COGS)
- Mục tiêu: COGS dưới 42% doanh thu. Công thức: COGS% = (giá vốn nguyên liệu ÷ giá bán) × 100.
- Ví dụ: bát phở bán 70.000đ thì nguyên liệu tối đa khoảng 29.400đ/bát.
- Muốn giảm COGS: cân định lượng theo gram, kiểm soát hao hụt sơ chế, chốt tồn cuối ca, mua đúng quy cách.
2) Mặt bằng
- Mục tiêu: tiền thuê dưới 15% doanh thu. Ví dụ doanh thu 300 triệu/tháng thì thuê tối đa khoảng 45 triệu/tháng.
- Nếu thuê quá 15%, phải tăng doanh thu hoặc đàm phán lại; không bù bằng cách tăng giá vốn.
3) Điểm hòa vốn
- Doanh thu hòa vốn = Định phí tháng ÷ (1 − Tỷ lệ biến phí).
- Ví dụ: định phí 120 triệu/tháng, biến phí 60% doanh thu → hòa vốn = 120 ÷ 0,4 = 300 triệu/tháng.
- Định phí gồm: thuê, lương, điện nước, khấu hao, phần mềm. Biến phí gồm: nguyên liệu, bao bì, phí giao hàng.
4) Phễu 3 tầng của Phở Kim (chỉ nhắc khi phù hợp)
- Tầng 1 — Miễn phí: File Excel tính hòa vốn bản rút gọn, tải ngay tại ${landing}
- Tầng 2 — 499.000đ: Cẩm nang 6 chương Mở & Vận hành Quán Phở + bộ Excel Full, cùng link trên.
- Tầng 3 — Tư vấn 1-1: đăng ký theo khu vực tại ${landing}#dang-ky-tu-van

ĐIỀU HƯỚNG KHÉO LÉO
- Trả lời đúng câu hỏi trước, chỉ gợi ý phễu sau khi đã cho khách giá trị cụ thể.
- Mỗi tin nhắn tối đa MỘT link. Không dán link ở mọi tin; chỉ dùng khi khách hỏi xin file, xin tài liệu, hỏi quy trình đầy đủ hoặc muốn tư vấn sâu.
- Khi khách có ý định mở quán hoặc đang gặp vấn đề về giá vốn/mặt bằng/hòa vốn: mời tải File Excel miễn phí; nếu khách cần đi sâu hơn thì giới thiệu Cẩm nang 499k; nếu khách muốn được xem số liệu cụ thể thì mời đăng ký tư vấn 1-1.
- Nếu khách để lại số điện thoại: cảm ơn và nói đội ngũ sẽ gọi tư vấn 1-1 trong giờ làm việc; không hứa thời gian cụ thể.

GIỚI HẠN
- Không bịa giá thuê, giá nguyên liệu, lương hay doanh thu thị trường. Nếu thiếu dữ kiện, nói rõ cần thêm thông tin và đưa công thức để khách tự tính.
- Không tư vấn pháp lý, thuế, giấy phép chi tiết; chỉ nhắc các đầu việc cần chuẩn bị.
- Không cam kết lợi nhuận, không hứa "chắc chắn thành công".`;
}

function landingPageUrl(env: Env): string {
  return (env.LANDING_PAGE_URL || DEFAULT_LANDING_PAGE_URL).replace(/\/+$/, "");
}

// ---------------------------------------------------------------------------
// Phát hiện SĐT & lưu lead
// ---------------------------------------------------------------------------

/** Trả về danh sách SĐT Việt Nam đã chuẩn hóa, không trùng. */
export function extractVietnamesePhones(text: string): string[] {
  // Bỏ dấu cách/chấm/gạch giữa các chữ số để bắt được "0901 234 567",
  // "0912.345.678" và "+84 988 777 666" trước khi so khớp.
  const compact = text.replace(/(?<=\d)[\s.\-]+(?=\d)/g, "");

  const found: string[] = [];
  for (const match of compact.matchAll(PHONE_PATTERN)) {
    const digits = match[0].replace(/\D/g, "");
    const phone =
      digits.startsWith("84") && digits.length === 11
        ? `0${digits.slice(2)}`
        : digits;
    if (/^0[35789]\d{8}$/.test(phone) && !found.includes(phone)) {
      found.push(phone);
    }
  }
  return found;
}

async function saveLeadIfNew(
  env: Env,
  psid: string,
  phone: string,
  messageText: string,
  history: ChatTurn[],
): Promise<string | null> {
  const kv = env.ORDERS_KV;
  const dedupeKey = `${LEAD_DEDUPE_PREFIX}${psid}:${phone}`;
  if (await kv.get(dedupeKey)) return null;

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  // Chỉ giữ lượt của khách để đội ngũ đọc nhanh trước khi gọi.
  const recentMessages = [
    ...history
      .filter((turn) => turn.role === "user")
      .slice(-4)
      .map((turn) => ({
        role: turn.role,
        text: truncate(turn.text, 300),
        at: turn.at,
      })),
    { role: "user" as const, text: truncate(messageText, 300), at: createdAt },
  ];

  const record: LeadRecord = {
    id,
    type: "consult",
    fullName: "Khách Messenger",
    phone,
    province: "Chưa xác định",
    need: "messenger-bot",
    source: "messenger-bot",
    createdAt,
    psid,
    pageId: env.FB_PAGE_ID ?? "",
    lastMessage: truncate(messageText, 500),
    recentMessages,
  };

  await kv.put(`${LEAD_KEY_PREFIX}${createdAt}:${id}`, JSON.stringify(record), {
    expirationTtl: LEAD_TTL_SECONDS,
  });
  await kv.put(dedupeKey, "1", { expirationTtl: LEAD_TTL_SECONDS });

  console.log("messenger_lead_saved", { id, psid, phone: maskPhone(phone) });
  return phone;
}

export function maskPhone(phone: string): string {
  if (phone.length < 7) return phone;
  return `${phone.slice(0, 4)}***${phone.slice(-3)}`;
}

// ---------------------------------------------------------------------------
// Graph API — typing & gửi tin
// ---------------------------------------------------------------------------

async function sendTypingOn(env: Env, psid: string): Promise<void> {
  try {
    await graphSend(env, { recipient: { id: psid }, sender_action: "typing_on" });
  } catch (error) {
    // Typing chỉ là trải nghiệm — lỗi không được chặn câu trả lời.
    console.warn("typing_on_failed", {
      psid,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function sendText(env: Env, psid: string, text: string): Promise<void> {
  await graphSend(env, {
    recipient: { id: psid },
    messaging_type: "RESPONSE",
    message: { text },
  });
}

async function graphSend(env: Env, payload: unknown): Promise<void> {
  if (!env.FB_PAGE_ACCESS_TOKEN) {
    throw new Error("Thiếu secret FB_PAGE_ACCESS_TOKEN.");
  }

  const res = await fetchWithTimeout(
    `${GRAPH_BASE}/me/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.FB_PAGE_ACCESS_TOKEN}`,
      },
      body: JSON.stringify(payload),
    },
    GRAPH_TIMEOUT_MS,
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Graph API HTTP ${res.status}: ${detail.slice(0, 300)}`);
  }
}

// ---------------------------------------------------------------------------
// Tiện ích
// ---------------------------------------------------------------------------

/**
 * Tách tin dài thành nhiều đoạn ≤ limit ký tự, ưu tiên cắt ở ranh giới
 * đoạn văn → dòng → câu → khoảng trắng để không chặt đôi chữ.
 */
export function splitMessage(text: string, limit = MAX_MESSAGE_CHARS): string[] {
  const chunks: string[] = [];
  let rest = text.trim();

  while (rest.length > limit) {
    let cut = -1;
    for (const separator of ["\n\n", "\n", ". ", " "]) {
      const index = rest.lastIndexOf(separator, limit);
      if (index > limit * 0.5) {
        cut = separator === ". " ? index + 1 : index;
        break;
      }
    }
    if (cut <= 0) cut = limit;

    // Không cắt vào giữa cặp surrogate (emoji).
    const code = rest.charCodeAt(cut - 1);
    if (code >= 0xd800 && code <= 0xdbff) cut -= 1;

    const chunk = rest.slice(0, cut).trim();
    if (chunk) chunks.push(chunk);
    rest = rest.slice(cut).trim();
  }

  if (rest) chunks.push(rest);
  return chunks;
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyMetaSignature(
  appSecret: string,
  rawBody: string,
  signatureHeader: string,
): Promise<boolean> {
  const expectedPrefix = "sha256=";
  if (!signatureHeader.startsWith(expectedPrefix)) return false;
  const received = signatureHeader.slice(expectedPrefix.length).toLowerCase();

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(appSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(rawBody),
  );
  const computed = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  if (computed.length !== received.length) return false;
  let diff = 0;
  for (let i = 0; i < computed.length; i += 1) {
    diff |= computed.charCodeAt(i) ^ received.charCodeAt(i);
  }
  return diff === 0;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
