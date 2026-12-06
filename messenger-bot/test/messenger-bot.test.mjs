import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { afterEach, test } from "node:test";

import worker, {
  extractVietnamesePhones,
  maskPhone,
  splitMessage,
} from "../src/index.ts";

// ---------------------------------------------------------------------------
// Harness
// ---------------------------------------------------------------------------

const VERIFY_TOKEN = "phokim_messenger_2026";
const LANDING_URL = "https://cam-nang-quan-pho.pages.dev";
const originalFetch = globalThis.fetch;

class MockKV {
  constructor() {
    this.data = new Map();
  }

  async get(key) {
    const entry = this.data.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.data.delete(key);
      return null;
    }
    return entry.value;
  }

  async put(key, value, options = {}) {
    this.data.set(key, {
      value,
      options,
      expiresAt: options.expirationTtl
        ? Date.now() + options.expirationTtl * 1000
        : 0,
    });
  }

  keysWithPrefix(prefix) {
    return [...this.data.keys()].filter((key) => key.startsWith(prefix));
  }
}

function makeEnv(overrides = {}) {
  return {
    ORDERS_KV: new MockKV(),
    GEMINI_API_KEY: "test-gemini-key",
    FB_PAGE_ACCESS_TOKEN: "test-page-token",
    FB_VERIFY_TOKEN: VERIFY_TOKEN,
    FB_PAGE_ID: "1402352619636386",
    GEMINI_MODEL: "gemini-2.5-flash",
    LANDING_PAGE_URL: LANDING_URL,
    ...overrides,
  };
}

function makeContext() {
  const pending = [];
  return {
    pending,
    ctx: { waitUntil: (promise) => pending.push(promise) },
  };
}

/** Gắn fetch giả lập, trả về mảng call để kiểm tra thứ tự. */
function installMockFetch({ reply = "Dạ, mình tư vấn ngay đây." } = {}) {
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    const body = init.body ? JSON.parse(init.body) : undefined;
    const call = { url, method: init.method ?? "GET", headers: init.headers ?? {}, body };
    calls.push(call);

    if (url.includes("generativelanguage.googleapis.com")) {
      return jsonResponse({
        candidates: [{ content: { parts: [{ text: reply }] }, finishReason: "STOP" }],
      });
    }
    if (url.includes("graph.facebook.com")) {
      return jsonResponse({ recipient_id: "psid", message_id: `m_${calls.length}` });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  };
  return calls;
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function postWebhookBody(text, { mid = "mid_1", psid = "psid_1", isEcho = false } = {}) {
  return {
    object: "page",
    entry: [
      {
        id: "1402352619636386",
        time: Date.now(),
        messaging: [
          {
            sender: { id: psid },
            recipient: { id: "1402352619636386" },
            timestamp: Date.now(),
            message: { mid, text, ...(isEcho ? { is_echo: true } : {}) },
          },
        ],
      },
    ],
  };
}

async function callWebhook(env, body) {
  const context = makeContext();
  const response = await worker.fetch(
    new Request("https://bot.example.com/webhook", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    env,
    context.ctx,
  );
  await Promise.all(context.pending);
  return response;
}

const graphCalls = (calls) => calls.filter((c) => c.url.includes("graph.facebook.com"));
const geminiCalls = (calls) => calls.filter((c) => c.url.includes("generativelanguage"));

afterEach(() => {
  globalThis.fetch = originalFetch;
});

// ---------------------------------------------------------------------------
// GET /webhook
// ---------------------------------------------------------------------------

test("GET /webhook trả đúng hub.challenge khi mode và verify_token khớp", async () => {
  const env = makeEnv();
  const url = new URL("https://bot.example.com/webhook");
  url.searchParams.set("hub.mode", "subscribe");
  url.searchParams.set("hub.verify_token", VERIFY_TOKEN);
  url.searchParams.set("hub.challenge", "challenge_abc_123");

  const response = await worker.fetch(new Request(url), env, makeContext().ctx);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), "challenge_abc_123");
});

test("GET /webhook từ chối 403 khi sai verify_token hoặc sai mode", async () => {
  const env = makeEnv();

  const wrongToken = new URL("https://bot.example.com/webhook");
  wrongToken.searchParams.set("hub.mode", "subscribe");
  wrongToken.searchParams.set("hub.verify_token", "sai_token");
  wrongToken.searchParams.set("hub.challenge", "x");
  assert.equal(
    (await worker.fetch(new Request(wrongToken), env, makeContext().ctx)).status,
    403,
  );

  const wrongMode = new URL("https://bot.example.com/webhook");
  wrongMode.searchParams.set("hub.mode", "unsubscribe");
  wrongMode.searchParams.set("hub.verify_token", VERIFY_TOKEN);
  assert.equal(
    (await worker.fetch(new Request(wrongMode), env, makeContext().ctx)).status,
    403,
  );
});

// ---------------------------------------------------------------------------
// POST /webhook
// ---------------------------------------------------------------------------

test("POST /webhook: typing_on trước, gọi Gemini với 6 lượt gần nhất rồi mới gửi tin", async () => {
  const env = makeEnv();
  const calls = installMockFetch();
  const response = await callWebhook(env, postWebhookBody("Giá vốn quán phở nên bao nhiêu?"));
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "EVENT_RECEIVED");

  const graph = graphCalls(calls);
  assert.equal(graph.length, 2);
  assert.equal(graph[0].body.sender_action, "typing_on");
  assert.equal(graph[1].body.message.text, "Dạ, mình tư vấn ngay đây.");
  assert.equal(geminiCalls(calls).length, 1);

  // Thứ tự: typing → Gemini → gửi tin.
  const typingIndex = calls.findIndex((c) => c.body?.sender_action === "typing_on");
  const geminiIndex = calls.findIndex((c) => c.url.includes("generativelanguage"));
  const sendIndex = calls.findIndex((c) => c.body?.message?.text);
  assert.ok(typingIndex < geminiIndex);
  assert.ok(geminiIndex < sendIndex);

  const history = JSON.parse(env.ORDERS_KV.data.get("chat:psid_1").value);
  assert.equal(history.length, 2);
  assert.equal(history[0].role, "user");
  assert.equal(history[1].role, "assistant");
  assert.equal(env.ORDERS_KV.data.get("chat:psid_1").options.expirationTtl, 86_400);
});

test("POST /webhook: bỏ qua tin nhắn echo của chính Page và delivery/read", async () => {
  const env = makeEnv();
  const calls = installMockFetch();

  await callWebhook(env, postWebhookBody("Page tự trả lời", { isEcho: true }));
  assert.equal(calls.length, 0);

  const delivery = {
    object: "page",
    entry: [{ id: "page", delivery: { mids: ["x"] }, read: { watermark: 1 } }],
  };
  await callWebhook(env, delivery);
  assert.equal(calls.length, 0);
});

test("POST /webhook: phát hiện SĐT Việt Nam và lưu lead source messenger-bot", async () => {
  const env = makeEnv();
  installMockFetch();

  await callWebhook(
    env,
    postWebhookBody("Cho mình hỏi, số của mình là 0901 234 567 nhé"),
    { mid: "mid_phone" },
  );

  const leadKeys = env.ORDERS_KV.keysWithPrefix("lead:");
  assert.equal(leadKeys.length, 1);

  const entry = env.ORDERS_KV.data.get(leadKeys[0]);
  const lead = JSON.parse(entry.value);
  assert.equal(lead.phone, "0901234567");
  assert.equal(lead.source, "messenger-bot");
  assert.equal(lead.type, "consult");
  assert.equal(lead.psid, "psid_1");
  assert.equal(lead.pageId, "1402352619636386");
  assert.equal(entry.options.expirationTtl, 365 * 24 * 60 * 60);
});

test("POST /webhook: tin nhắn xác nhận SĐT được gửi kèm câu trả lời", async () => {
  const env = makeEnv();
  const calls = installMockFetch();

  await callWebhook(env, postWebhookBody("SĐT mình 0912.345.678"), { mid: "mid_phone_2" });

  const texts = graphCalls(calls)
    .map((c) => c.body?.message?.text)
    .filter(Boolean);
  assert.equal(texts.length, 1);
  assert.ok(texts[0].includes("0912***678"));
  assert.ok(texts[0].includes("gọi tư vấn 1-1"));
});

test("POST /webhook: không lưu trùng lead khi khách gửi cùng SĐT nhiều lần", async () => {
  const env = makeEnv();
  installMockFetch();

  await callWebhook(env, postWebhookBody("SĐT 0901234567", { mid: "mid_a" }));
  await callWebhook(env, postWebhookBody("SĐT vẫn là 0901234567", { mid: "mid_b" }));

  assert.equal(env.ORDERS_KV.keysWithPrefix("lead:").length, 1);
});

test("POST /webhook: tách câu trả lời dài thành nhiều tin, mỗi tin ≤ 1800 ký tự", async () => {
  const env = makeEnv();
  const longReply = "Đây là câu tư vấn rất dài. ".repeat(400); // ~10.800 ký tự
  const calls = installMockFetch({ reply: longReply });

  await callWebhook(env, postWebhookBody("Tư vấn giúp mình", { mid: "mid_long" }));

  const texts = graphCalls(calls)
    .map((c) => c.body?.message?.text)
    .filter(Boolean);
  assert.ok(texts.length >= 6);
  for (const text of texts) {
    assert.ok(text.length <= 1_800, `Tin dài ${text.length} ký tự`);
  }
});

test("POST /webhook: Meta retry cùng mid thì chỉ xử lý một lần", async () => {
  const env = makeEnv();
  const calls = installMockFetch();
  const body = postWebhookBody("Tư vấn giúp mình", { mid: "mid_retry" });

  await callWebhook(env, body);
  const firstCount = calls.length;
  await callWebhook(env, body);

  assert.equal(calls.length, firstCount);
});

test("POST /webhook: từ chối chữ ký sai khi đã cấu hình FB_APP_SECRET", async () => {
  const env = makeEnv({ FB_APP_SECRET: "app-secret" });
  const calls = installMockFetch();
  const rawBody = JSON.stringify(postWebhookBody("Xin tư vấn"));

  const bad = await worker.fetch(
    new Request("https://bot.example.com/webhook", {
      method: "POST",
      headers: { "content-type": "application/json", "x-hub-signature-256": "sha256=deadbeef" },
      body: rawBody,
    }),
    env,
    makeContext().ctx,
  );
  assert.equal(bad.status, 401);
  assert.equal(calls.length, 0);

  const goodSignature = `sha256=${createHmac("sha256", "app-secret").update(rawBody).digest("hex")}`;
  const context = makeContext();
  const good = await worker.fetch(
    new Request("https://bot.example.com/webhook", {
      method: "POST",
      headers: { "content-type": "application/json", "x-hub-signature-256": goodSignature },
      body: rawBody,
    }),
    env,
    context.ctx,
  );
  await Promise.all(context.pending);
  assert.equal(good.status, 200);
  assert.ok(calls.length > 0);
});

// ---------------------------------------------------------------------------
// Hàm thuần
// ---------------------------------------------------------------------------

test("extractVietnamesePhones nhận đúng đầu số 03/05/07/08/09 và chuẩn hóa +84", () => {
  assert.deepEqual(
    extractVietnamesePhones("Gọi 0901234567 hoặc 0912.345.678 hay +84 988 777 666"),
    ["0901234567", "0912345678", "0988777666"],
  );
  assert.deepEqual(extractVietnamesePhones("Mã đơn 1234567890 không phải SĐT"), []);
  assert.deepEqual(extractVietnamesePhones("SĐT 0241234567 là số bàn"), []);
});

test("splitMessage ưu tiên cắt ở đoạn văn và không vượt giới hạn", () => {
  const chunks = splitMessage(`${"a".repeat(1_200)}\n\n${"b".repeat(1_200)}`);
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0], "a".repeat(1_200));
  assert.equal(chunks[1], "b".repeat(1_200));
});

test("maskPhone che phần giữa nhưng vẫn đủ nhận diện", () => {
  assert.equal(maskPhone("0901234567"), "0901***567");
});
