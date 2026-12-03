/**
 * Cloudflare Worker — pho-auto-provisioning
 *
 * Giải pháp 2 — tự động hóa 100% qua mã đơn gắn với Email + VietQR động.
 *
 * Luồng tạo đơn: Landing Page gọi `POST /api/orders` với email + số điện thoại
 *   → sinh mã `CNPHOxxxx` duy nhất, lưu `order:CNPHOxxxx` vào `ORDERS_KV` (TTL 7 ngày)
 *   → trả về mã QR VietQR động (đúng số tiền + đúng nội dung chuyển khoản).
 *
 * Luồng thanh toán: SePay.vn gọi webhook khi có biến động số dư
 *   → xác thực API key
 *   → lọc giao dịch tiền vào đạt ngưỡng
 *   → trích xuất mã đơn `CNPHO[A-Z0-9]{4}` từ nội dung chuyển khoản
 *   → tra `ORDERS_KV` lấy email khách
 *   → thêm email vào Cloudflare Zero Trust Access Policy
 *   → gửi email hướng dẫn đăng nhập qua Resend
 *   → đánh dấu đơn `completed`.
 *   → Không khớp mã đơn: gửi email cảnh báo cho admin để xử lý tay.
 *
 * Không dùng thư viện ngoài: toàn bộ là Web API có sẵn trong Workers runtime.
 */

interface Env {
  /** API key SePay gửi ở header `Authorization: Apikey <key>`. */
  SEPAY_API_KEY: string;
  /** Ngưỡng tiền vào tối thiểu (VNĐ). Mặc định lấy `ORDER_AMOUNT`, rồi 499000. */
  MIN_AMOUNT?: string;

  /** KV lưu đơn hàng chờ thanh toán, key `order:CNPHOxxxx`, TTL 7 ngày. */
  ORDERS_KV: KVNamespace;

  /**
   * Webhook tùy chọn nhận dữ liệu đăng ký (Form Excel miễn phí + Form tư vấn).
   * Nếu khai báo, Worker POST JSON sang URL này sau khi đã lưu KV. Lỗi webhook
   * được ghi log nhưng không làm hỏng trải nghiệm tải file của khách.
   */
  LEAD_WEBHOOK_URL?: string;

  /** Mã ngân hàng chuẩn VietQR (MB, VCB, TCB, ACB...). */
  BANK_CODE?: string;
  /** Số tài khoản nhận tiền. */
  BANK_ACCOUNT_NO?: string;
  /** Tên chủ tài khoản hiển thị. */
  BANK_ACCOUNT_NAME?: string;
  /** Số tiền thanh toán mặc định (VNĐ), mặc định 499000. */
  ORDER_AMOUNT?: string;

  /** Cloudflare API token có quyền Access: Apps and Policies — Edit. */
  CF_API_TOKEN: string;
  CF_ACCOUNT_ID: string;
  CF_ACCESS_APP_ID: string;
  CF_ACCESS_POLICY_ID: string;

  /** Resend API key có quyền gửi mail. */
  RESEND_API_KEY: string;
  /**
   * Địa chỉ gửi BẮT BUỘC thuộc tên miền đã xác thực trên Resend (ví dụ `mxos.vn`).
   * Ví dụ: `Cẩm Nang Quán Phở - Kim Long Holdings <sale@mxos.vn>`.
   * Không đặt email Gmail ở đây: Resend sẽ từ chối vì Gmail không phải domain
   * của bạn. Thư trả lời của khách được điều hướng bằng `reply_to` bên dưới.
   */
  SENDER_EMAIL?: string;
  /** Email quản trị: nhận BCC đối soát + cảnh báo giao dịch cần xử lý tay. */
  ADMIN_EMAIL?: string;
}

interface SePayPayload {
  id?: number | string;
  gateway?: string;
  transactionDate?: string;
  accountNumber?: string;
  content?: string;
  transferType?: string;
  transferAmount?: number | string;
  referenceCode?: string;
  [key: string]: unknown;
}

interface AccessPolicy {
  name?: string;
  decision?: string;
  precedence?: number;
  include?: Array<Record<string, any>>;
  exclude?: Array<Record<string, any>>;
  require?: Array<Record<string, any>>;
  approval_groups?: Array<Record<string, any>>;
  isolation_required?: boolean;
  session_duration?: string;
  purpose_justification_required?: boolean;
  purpose_justification_prompt?: string;
  [key: string]: unknown;
}

interface CloudflareApiResponse<T> {
  success: boolean;
  errors?: Array<{ code?: number; message?: string }>;
  messages?: Array<{ code?: number; message?: string }>;
  result?: T;
}

interface OrderRecord {
  email: string;
  phone: string;
  status: 'pending' | 'completed';
  createdAt: string;
  completedAt?: string;
}

/** Hai luồng đăng ký trên Landing Page: tải Excel miễn phí và đặt lịch tư vấn. */
type LeadType = 'excel' | 'consult';

interface LeadRecord {
  id: string;
  type: LeadType;
  fullName: string;
  phone: string;
  /** Tỉnh/Thành phố hoặc địa chỉ khu vực mở quán — dùng để phân bổ nhân sự. */
  province: string;
  /** Địa chỉ chi tiết (tùy chọn, form tư vấn có thể gửi kèm). */
  address?: string;
  /** Nhu cầu tư vấn (tùy chọn) — giá trị slug từ ô chọn trên Landing Page. */
  need?: string;
  source: 'landing-page';
  createdAt: string;
}

const WEBHOOK_PATH = '/webhook/sepay';
const ORDERS_API_PATH = '/api/orders';
const LEADS_API_PATH = '/api/leads';
const ADMIN_PATH = '/admin';
const ADMIN_PROVISION_PATH = '/admin/provision';
const DEFAULT_MIN_AMOUNT = 499_000;
const DEFAULT_ORDER_AMOUNT = 499_000;
const ORDER_KEY_PREFIX = 'order:';
const ORDER_PREFIX = 'CNPHO';
/** Lead giữ 1 năm để đội ngũ còn đối chiếu, chốt lịch tư vấn về sau. */
const LEAD_KEY_PREFIX = 'lead:';
const LEAD_TTL_SECONDS = 365 * 24 * 60 * 60;
/** Mã đơn: CNPHO + 4 ký tự số/chữ in hoa. */
const ORDER_CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ORDER_CODE_SUFFIX_LENGTH = 4;
/** Đơn hàng tự hết hạn sau 7 ngày kể từ lúc tạo. */
const ORDER_TTL_SECONDS = 7 * 24 * 60 * 60;

/** Domain được phép gọi `POST /api/orders` từ trình duyệt. */
const CORS_ORIGIN_RULES: RegExp[] = [
  /^https:\/\/cam-nang-quan-pho\.pages\.dev$/,
  /^https?:\/\/localhost(?::\d{2,5})?$/,
  /^https?:\/\/127\.0\.0\.1(?::\d{2,5})?$/,
];

// Sender phải nằm trên tên miền đã xác thực với Resend (mxos.vn), KHÔNG dùng Gmail.
const DEFAULT_SENDER =
  'Cẩm Nang Quán Phở - Kim Long Holdings <sale@mxos.vn>';
const DOCS_URL = 'https://pho-operation-manual.kimlongholdings-ltd.workers.dev';
// Email liên hệ hiển thị cho khách + địa chỉ nhận thư khi khách bấm Reply.
const SUPPORT_EMAIL = 'kimlongholdings.ltd@gmail.com';
const SUPPORT_ZALO = '0938983385';
const WELCOME_SUBJECT =
  '[Kim Long Holdings] Kích hoạt thành công quyền truy cập Cẩm Nang Mở & Vận Hành Quán Phở';

// ---------------------------------------------------------------------------
// Tiện ích HTTP
// ---------------------------------------------------------------------------

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

/** So sánh chuỗi theo thời gian hằng định (hash trước để che độ dài). */
async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const va = new Uint8Array(ha);
  const vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

function requireEnv(env: Env, key: keyof Env): string {
  const value = env[key];
  if (!isNonEmptyString(value)) {
    throw new Error(`Thiếu biến môi trường bắt buộc: ${String(key)}`);
  }
  return value.trim();
}

// ---------------------------------------------------------------------------
// CORS cho Landing Page (chỉ domain công khai + localhost)
// ---------------------------------------------------------------------------

function allowedCorsOrigin(request: Request): string | null {
  const origin = request.headers.get('Origin');
  if (!origin) return null;
  return CORS_ORIGIN_RULES.some((rule) => rule.test(origin)) ? origin : null;
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    // Trả đúng Origin thay vì `*` để tương thích cả Safari iOS khi preflight.
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type',
    'access-control-expose-headers': 'Content-Type',
    'access-control-max-age': '86400',
    vary: 'Origin',
  };
}

/** Gắn CORS vào response (chỉ khi Origin nằm trong danh sách cho phép). */
function withCors(request: Request, response: Response): Response {
  const origin = allowedCorsOrigin(request);
  if (!origin) return response;
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(corsHeaders(origin))) {
    headers.set(key, value);
  }
  return new Response(response.body, { status: response.status, headers });
}

// ---------------------------------------------------------------------------
// Đơn hàng: sinh mã, chuẩn hóa dữ liệu, cấu hình ngân hàng
// ---------------------------------------------------------------------------

function resolveOrderAmount(env: Env): number {
  const parsed = Number(env.ORDER_AMOUNT);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : DEFAULT_ORDER_AMOUNT;
}

function resolveMinAmount(env: Env): number {
  const raw = env.MIN_AMOUNT ?? env.ORDER_AMOUNT;
  if (raw === undefined) return DEFAULT_MIN_AMOUNT;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MIN_AMOUNT;
}

interface BankConfig {
  bankCode: string;
  bankAccountNo: string;
  bankAccountName: string;
  amount: number;
}

/** Đọc cấu hình ngân hàng từ biến môi trường; null nếu thiếu. */
function resolveBankConfig(env: Env): BankConfig | null {
  const bankCode = env.BANK_CODE?.trim();
  const bankAccountNo = env.BANK_ACCOUNT_NO?.trim();
  const bankAccountName = env.BANK_ACCOUNT_NAME?.trim();
  if (!bankCode || !bankAccountNo || !bankAccountName) return null;
  return { bankCode, bankAccountNo, bankAccountName, amount: resolveOrderAmount(env) };
}

/** Sinh mã đơn `CNPHOxxxx` (4 ký tự A–Z/0–9 ngẫu nhiên bảo mật). */
function generateOrderCode(): string {
  const bytes = new Uint8Array(ORDER_CODE_SUFFIX_LENGTH);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (const byte of bytes) {
    suffix += ORDER_CODE_ALPHABET[byte % ORDER_CODE_ALPHABET.length];
  }
  return `${ORDER_PREFIX}${suffix}`;
}

/** Sinh mã chưa tồn tại trong KV; thử tối đa 8 lần. */
async function generateUniqueOrderCode(kv: KVNamespace): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = generateOrderCode();
    const existing = await kv.get(`${ORDER_KEY_PREFIX}${code}`);
    if (existing === null) return code;
  }
  throw new Error('Không sinh được mã đơn duy nhất sau 8 lần thử');
}

/** Chuẩn hóa SĐT Việt Nam: bỏ khoảng trắng/dấu, +84 → 0, yêu cầu 10 số bắt đầu bằng 0. */
function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let digits = raw.trim().replace(/[\s.\-()]/g, '');
  if (!digits) return null;
  if (digits.startsWith('+84')) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith('84') && digits.length === 11) digits = `0${digits.slice(2)}`;
  if (!/^0\d{9}$/.test(digits)) return null;
  return digits;
}

// ---------------------------------------------------------------------------
// Trích xuất mã đơn từ nội dung chuyển khoản
// ---------------------------------------------------------------------------

const ORDER_CODE_SOURCE = `${ORDER_PREFIX}[A-Z0-9]{${ORDER_CODE_SUFFIX_LENGTH}}`;

/**
 * Trích xuất mọi mã đơn `CNPHOxxxx` (không phân biệt hoa/thường) trong nội dung.
 * Bỏ qua chuỗi dài hơn để tránh cắt nhầm mã khác (ví dụ `CNPHO8492ABC`).
 */
function extractOrderCodes(content: string): string[] {
  if (typeof content !== 'string' || content.length === 0) return [];
  const upper = content.toUpperCase();
  const re = new RegExp(ORDER_CODE_SOURCE, 'g');
  const codes = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = re.exec(upper)) !== null) {
    const index = match.index;
    const before = index > 0 ? upper[index - 1] : '';
    const after = upper[index + match[0].length] ?? '';
    if (/[A-Z0-9]/.test(before) || /[A-Z0-9]/.test(after)) continue;
    codes.add(match[0]);
  }
  return [...codes];
}

// ---------------------------------------------------------------------------
// Trích xuất & chuẩn hóa email từ nội dung chuyển khoản
// ---------------------------------------------------------------------------

/**
 * Bỏ dấu tiếng Việt + chuyển chữ thường để so khớp từ khóa ổn định.
 * Ngân hàng thường gửi nội dung không dấu, nhưng khách có thể gõ có dấu.
 */
function foldText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

/** Chuẩn RFC-ish: local 1–64 ký tự, domain có ít nhất một dấu chấm + TLD ≥ 2 ký tự. */
const EMAIL_RE =
  /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;

const KNOWN_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];

/** Các đuôi miền phổ biến để ghép lại khi ngân hàng xóa dấu chấm. */
const TLD_TOKENS = new Set([
  'com',
  'net',
  'org',
  'vn',
  'io',
  'co',
  'info',
  'biz',
  'edu',
  'gov',
  'dev',
  'app',
  'store',
  'shop',
  'me',
  'ai',
  'xyz',
  'online',
  'site',
  'com.vn',
  'edu.vn',
  'gov.vn',
  'net.vn',
  'org.vn',
]);

/** Từ khóa rác thường xuất hiện cạnh nội dung chuyển khoản — chỉ cắt ở hai đầu. */
const NOISE_WORDS = new Set([
  'chuyen',
  'khoan',
  'ck',
  'sdt',
  'dienthoai',
  'phone',
  'gd',
  'giaodich',
  'magiaodich',
]);

/** Token kiểu số điện thoại / mã giao dịch thuần số → loại bỏ. */
function isDigitNoise(token: string): boolean {
  return /^\d{8,}$/.test(token) || /^\+?\d{9,}$/.test(token);
}

function cleanToken(token: string): string {
  return token
    .replace(/[^a-z0-9._%+-]/g, '')
    .replace(/^[._%+-]+/, '')
    .replace(/[._%+-]+$/, '');
}

function trimNoise(tokens: string[]): string[] {
  const out = tokens.filter((token) => token.length > 0);
  while (out.length > 0 && NOISE_WORDS.has(out[0])) out.shift();
  while (out.length > 0 && NOISE_WORDS.has(out[out.length - 1])) out.pop();
  return out;
}

/** Ghép local-part từ các token ngân hàng tách rời: `lan caotn` → `lan.caotn`. */
function buildLocalPart(raw: string): string {
  const tokens = raw
    .split(/\s+/)
    .map(cleanToken)
    .filter((token) => token.length > 0 && !/^\d+$/.test(token));
  return trimNoise(tokens)
    .join('.')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;

/** Sửa domain bị mất dấu chấm: `gmailcom` → `gmail.com`, `congtyvn` → `congty.vn`. */
function repairDomain(candidate: string): string | null {
  const domain = candidate
    .toLowerCase()
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '');
  if (!domain) return null;
  if (DOMAIN_RE.test(domain)) return domain;

  // Domain đã có dấu chấm nhưng sai cấu trúc → không đoán bừa.
  if (domain.includes('.')) return null;

  for (const known of KNOWN_DOMAINS) {
    const dotless = known.replace(/\./g, '');
    if (domain === dotless) return known;
    if (domain.endsWith(dotless) && domain.length > dotless.length) {
      return `${domain.slice(0, -dotless.length)}.${known}`;
    }
  }

  // Ưu tiên đuôi 2 cấp trước (comvn, netvn, …), rồi mới tới đuôi 1 cấp.
  const twoLevel = ['comvn', 'netvn', 'orgvn', 'eduvn', 'govvn'];
  for (const suffix of twoLevel) {
    if (domain.endsWith(suffix) && domain.length > suffix.length) {
      const head = domain.slice(0, -suffix.length);
      return `${head}.${suffix.slice(0, 3)}.${suffix.slice(3)}`;
    }
  }

  const suffixes = [
    'com',
    'net',
    'org',
    'info',
    'online',
    'store',
    'shop',
    'site',
    'dev',
    'app',
    'vn',
    'io',
    'co',
    'ai',
    'me',
    'xyz',
  ];
  for (const suffix of suffixes) {
    if (domain.endsWith(suffix) && domain.length > suffix.length + 1) {
      return `${domain.slice(0, -suffix.length)}.${suffix}`;
    }
  }
  return null;
}

/** Ghép domain từ các token sau dấu `@`, chịu được ngân hàng chèn khoảng trắng. */
function buildDomain(raw: string): string | null {
  const tokens = raw
    .split(/\s+/)
    .map((token) => token.toLowerCase().replace(/[^a-z0-9.-]/g, ''))
    .filter((token) => token.length > 0 && !isDigitNoise(token));
  for (let take = 1; take <= tokens.length; take++) {
    const candidate = tokens.slice(0, take).join('.');
    const repaired = repairDomain(candidate);
    if (!repaired) continue;
    // `congty com vn` → đừng dừng ở `congty.com`, ghép luôn `.vn`.
    if (tokens[take] === 'vn' && /\.(?:com|net|org|edu|gov)$/.test(repaired)) {
      return `${repaired}.vn`;
    }
    return repaired;
  }
  return null;
}

function finalizeEmail(candidate: string): string | null {
  const email = candidate.toLowerCase().replace(/\.+$/, '');
  if (email.length > 254) return null;
  const at = email.lastIndexOf('@');
  if (at <= 0) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.length === 0 || local.length > 64) return null;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return null;
  if (domain.startsWith('.') || domain.includes('..')) return null;
  return EMAIL_RE.test(email) ? email : null;
}

/** Tìm vị trí tiền tố `KLH` (không phân biệt hoa thường, không dính chữ cái). */
function findKlhIndex(folded: string): number {
  let from = 0;
  while (from < folded.length) {
    const index = folded.indexOf('klh', from);
    if (index === -1) return -1;
    const before = index === 0 ? '' : folded[index - 1];
    const after = index + 3 >= folded.length ? '' : folded[index + 3];
    if (!/[a-z]/.test(before) && !/[a-z]/.test(after)) return index;
    from = index + 3;
  }
  return -1;
}

/**
 * Trích xuất email từ `content` chuyển khoản.
 *
 * Hỗ trợ:
 *  - `KLH lan.caotn@gmail.com`
 *  - `KLH lan caotn gmail com` (ngân hàng xóa @ và .)
 *  - `KLH lan.caotn AT gmail DOT com`
 *  - `KLH lan caotn AT gmail DOT com 0938983385`
 *  - mã giao dịch ngân hàng đứng trước hoặc sau KLH
 */
function parseTail(tail: string): string | null {
  // ---- Nhánh 1: nội dung còn dấu @ ----
  if (tail.includes('@')) {
    // Dồn khoảng trắng quanh @ và . để xử lý `lan caotn @ gmail . com`.
    const dense = tail.replace(/\s*@\s*/g, '@').replace(/\s*\.\s*/g, '.');
    const at = dense.indexOf('@');
    const local = buildLocalPart(dense.slice(0, at));
    const domain = buildDomain(dense.slice(at + 1));
    if (local && domain) {
      const email = finalizeEmail(`${local}@${domain}`);
      if (email) return email;
    }
  }

  // ---- Nhánh 2: ngân hàng đã xóa @ (và có thể xóa cả dấu chấm) ----
  const tokens = tail
    .split(/\s+/)
    .map(cleanToken)
    .filter((token) => token.length > 0 && !isDigitNoise(token));

  // 2a. Nhận diện đuôi email phổ biến: `… gmail com` / `… gmailcom`.
  for (let i = 0; i < tokens.length; i++) {
    const joined = tokens.slice(i).join('');
    for (const known of KNOWN_DOMAINS) {
      const dotless = known.replace(/\./g, '');
      if (!joined.startsWith(known) && !joined.startsWith(dotless)) continue;
      const local = buildLocalPart(tokens.slice(0, i).join(' '));
      if (!local) continue;
      const email = finalizeEmail(`${local}@${known}`);
      if (email) return email;
    }
  }

  // 2b. Tên miền 2 cấp đứng cuối chuỗi: `… congty vn` hoặc `… congty com vn`.
  if (tokens.length >= 3) {
    const last = tokens[tokens.length - 1];
    const prev = tokens[tokens.length - 2];
    if (TLD_TOKENS.has(last) && prev.length >= 2 && !/^\d/.test(prev) && !prev.includes('@')) {
      let domain = `${prev}.${last}`;
      let localTokens = tokens.slice(0, tokens.length - 2);

      if (last === 'vn' && ['com', 'edu', 'gov', 'net', 'org'].includes(prev) && tokens.length >= 4) {
        const third = tokens[tokens.length - 3];
        if (third.length >= 2 && !/^\d/.test(third)) {
          domain = `${third}.${prev}.${last}`;
          localTokens = tokens.slice(0, tokens.length - 3);
        }
      }

      const local = buildLocalPart(localTokens.join(' '));
      if (local) {
        const email = finalizeEmail(`${local}@${domain}`);
        if (email) return email;
      }
    }
  }

  return null;
}

export function extractAndNormalizeEmail(content: string): string | null {
  if (typeof content !== 'string' || content.trim().length === 0) return null;

  const folded = foldText(content);
  const klhIndex = findKlhIndex(folded);
  if (klhIndex === -1) return null;

  const rawTail = folded.slice(klhIndex + 3);

  // Ưu tiên địa chỉ đã có @ thật — tránh biến email `at@gmail.com` thành rác.
  if (rawTail.includes('@')) {
    const direct = parseTail(rawTail);
    if (direct) return direct;
  }

  // Ngân hàng / khách hay viết AT, DOT thay cho @ và dấu chấm.
  const normalizedTail = rawTail.replace(/\bat\b/g, '@').replace(/\bdot\b/g, '.');
  return parseTail(normalizedTail);
}

/** Chuẩn hóa email nhập tay: bỏ khoảng trắng, chữ thường, kiểm tra cấu trúc. */
function normalizeCustomerEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return finalizeEmail(trimmed);
}

// ---------------------------------------------------------------------------
// Cloudflare Zero Trust Access Policy
// ---------------------------------------------------------------------------

interface PolicyUpdateResult {
  email: string;
  alreadyPresent: boolean;
}

function describeCfErrors(body: CloudflareApiResponse<unknown>): string {
  const errors = body.errors ?? [];
  if (errors.length === 0) return 'Cloudflare API trả về lỗi không có mô tả';
  return errors.map((e) => `${e.code ?? '?'}: ${e.message ?? 'unknown'}`).join('; ');
}

/**
 * Bảo đảm email nằm trong Access Policy.
 * GET policy hiện tại → nếu chưa có thì PUT lại với mảng include cũ + email mới.
 */
async function ensureAccessEmail(env: Env, email: string): Promise<PolicyUpdateResult> {
  const accountId = requireEnv(env, 'CF_ACCOUNT_ID');
  const appId = requireEnv(env, 'CF_ACCESS_APP_ID');
  const policyId = requireEnv(env, 'CF_ACCESS_POLICY_ID');
  const token = requireEnv(env, 'CF_API_TOKEN');

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/access/apps/${appId}/policies/${policyId}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    'content-type': 'application/json',
  };

  const getRes = await fetch(url, { headers });
  const getBody = (await getRes.json()) as CloudflareApiResponse<AccessPolicy>;
  if (!getRes.ok || !getBody.success || !getBody.result) {
    throw new Error(`Không đọc được Access Policy (HTTP ${getRes.status}): ${describeCfErrors(getBody)}`);
  }

  const policy = getBody.result;
  const include = Array.isArray(policy.include) ? policy.include : [];
  const alreadyPresent = include.some((item) => {
    const itemEmail = item?.email?.email;
    return typeof itemEmail === 'string' && itemEmail.toLowerCase() === email;
  });

  if (alreadyPresent) return { email, alreadyPresent: true };

  if (!isNonEmptyString(policy.name) || !isNonEmptyString(policy.decision)) {
    throw new Error('Access Policy thiếu `name` hoặc `decision` — không thể cập nhật an toàn');
  }

  const payload: Record<string, unknown> = {
    name: policy.name,
    decision: policy.decision,
    include: [...include, { email: { email } }],
    exclude: Array.isArray(policy.exclude) ? policy.exclude : [],
    require: Array.isArray(policy.require) ? policy.require : [],
  };
  if (typeof policy.precedence === 'number') payload.precedence = policy.precedence;

  // Giữ nguyên các cấu hình nâng cao nếu policy đang dùng.
  for (const key of [
    'approval_groups',
    'isolation_required',
    'session_duration',
    'purpose_justification_required',
    'purpose_justification_prompt',
  ] as const) {
    if (policy[key] !== undefined) payload[key] = policy[key];
  }

  const putRes = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });
  const putBody = (await putRes.json()) as CloudflareApiResponse<AccessPolicy>;
  if (!putRes.ok || !putBody.success) {
    throw new Error(`Cập nhật Access Policy thất bại (HTTP ${putRes.status}): ${describeCfErrors(putBody)}`);
  }

  return { email, alreadyPresent: false };
}

// ---------------------------------------------------------------------------
// Resend
// ---------------------------------------------------------------------------

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
}

async function resendSend(env: Env, payload: Record<string, unknown>): Promise<string> {
  const apiKey = requireEnv(env, 'RESEND_API_KEY');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Resend API thất bại (HTTP ${res.status}): ${text.slice(0, 300)}`);
  }
  return text;
}

interface WelcomeContext {
  email: string;
  /** Bỏ trống khi kích hoạt tay — không có giao dịch để đối chiếu số tiền. */
  amount?: number;
  referenceCode?: string;
  transactionDate?: string;
  /** Mã đơn CNPHOxxxx khi khách mua qua luồng QR động. */
  orderCode?: string;
}

function buildWelcomeText(ctx: WelcomeContext): string {
  const ref = ctx.referenceCode ? `\nMã tham chiếu: ${ctx.referenceCode}` : '';
  const orderLine = ctx.orderCode ? `\nMã đơn: ${ctx.orderCode}` : '';
  const paidLine =
    ctx.amount !== undefined
      ? `Chúng tôi đã nhận được thanh toán ${formatVnd(ctx.amount)} của bạn.${orderLine}${ref}`
      : `Chúng tôi đã nhận được thanh toán của bạn.${orderLine}${ref}`;
  return [
    'CÔNG TY TNHH KIM LONG HOLDINGS xin chân thành cảm ơn bạn đã tin tưởng đặt mua',
    'Bộ Cẩm Nang Mở & Vận Hành Quán Phở.',
    '',
    paidLine,
    'Quyền truy cập Web Docs đã được kích hoạt cho địa chỉ email này.',
    '',
    `Truy cập: ${DOCS_URL}`,
    '',
    'HƯỚNG DẪN ĐĂNG NHẬP (3 bước):',
    '1. Mở link trên và nhập đúng địa chỉ email đã dùng khi chuyển khoản.',
    '2. Bấm "Send me a code".',
    '3. Mở hộp thư (kiểm tra cả Spam/Quảng cáo), lấy mã OTP 6 số và nhập vào để truy cập.',
    '',
    'Bạn sẽ đọc trọn đời 28 tài liệu chuyên sâu và tải Bộ Công Cụ Tài Chính Excel.',
    '',
    `Cần xuất hóa đơn VAT hoặc hỗ trợ kỹ thuật: Zalo ${SUPPORT_ZALO} · Email ${SUPPORT_EMAIL}`,
    '',
    'Trân trọng,',
    'CÔNG TY TNHH KIM LONG HOLDINGS',
  ].join('\n');
}

function buildWelcomeHtml(ctx: WelcomeContext): string {
  const safeEmail = escapeHtml(ctx.email);
  const safeRef = ctx.referenceCode ? escapeHtml(ctx.referenceCode) : '';
  const refLine = safeRef
    ? `<tr><td style="padding:4px 0;color:#57534E;font-size:14px;">Mã tham chiếu</td><td align="right" style="padding:4px 0;color:#1C1917;font-size:14px;font-weight:600;">${safeRef}</td></tr>`
    : '';
  const safeOrder = ctx.orderCode ? escapeHtml(ctx.orderCode) : '';
  const orderLine = safeOrder
    ? `<tr><td style="padding:4px 0;color:#57534E;font-size:14px;">Mã đơn</td><td align="right" style="padding:4px 0;color:#1C1917;font-size:14px;font-weight:600;">${safeOrder}</td></tr>`
    : '';
  const amountRow =
    ctx.amount !== undefined
      ? `<tr>
                          <td style="padding:4px 0;color:#57534E;font-size:14px;">Số tiền đã nhận</td>
                          <td align="right" style="padding:4px 0;color:#B45309;font-size:16px;font-weight:700;">${formatVnd(ctx.amount)}</td>
                        </tr>`
      : '';

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kích hoạt quyền truy cập Cẩm nang Quán Phở</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1C1917;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF8F5;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E7E0D6;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#B45309;padding:28px 32px;">
              <div style="color:#FFF7ED;font-size:13px;letter-spacing:2px;text-transform:uppercase;">Kim Long Holdings</div>
              <div style="color:#FFFFFF;font-size:24px;font-weight:700;margin-top:6px;line-height:1.3;">Kích hoạt thành công quyền truy cập</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Chào bạn,</p>
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;">
                <strong>CÔNG TY TNHH KIM LONG HOLDINGS</strong> xin chân thành cảm ơn bạn đã tin tưởng đặt mua
                <strong>Bộ Cẩm Nang Mở &amp; Vận Hành Quán Phở</strong>.
              </p>
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;">
                Chúng tôi đã nhận được khoản thanh toán của bạn và <strong>kích hoạt quyền truy cập</strong>
                cho email <strong>${safeEmail}</strong>.
              </p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF8F5;border:1px solid #E7E0D6;border-radius:12px;margin-bottom:28px;">
                <tr>
                  <td style="padding:18px 20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      ${amountRow}
                      ${orderLine}
                      ${refLine}
                      <tr>
                        <td style="padding:4px 0;color:#57534E;font-size:14px;">Trạng thái</td>
                        <td align="right" style="padding:4px 0;color:#15803D;font-size:14px;font-weight:600;">Đã kích hoạt</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 28px;">
                <tr>
                  <td align="center" style="border-radius:10px;background-color:#B45309;">
                    <a href="${DOCS_URL}" target="_blank" rel="noopener"
                       style="display:inline-block;padding:16px 36px;color:#FFFFFF;font-size:17px;font-weight:700;text-decoration:none;border-radius:10px;">
                      Truy cập Cẩm Nang Ngay
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top:10px;color:#78716C;font-size:12px;word-break:break-all;">
                    ${DOCS_URL}
                  </td>
                </tr>
              </table>

              <div style="border-top:1px solid #E7E0D6;padding-top:24px;">
                <h2 style="margin:0 0 16px;font-size:18px;color:#1C1917;">Hướng dẫn đăng nhập 3 bước</h2>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
                  <tr>
                    <td valign="top" style="padding:0 12px 0 0;">
                      <div style="width:26px;height:26px;line-height:26px;border-radius:50%;background-color:#B45309;color:#FFFFFF;text-align:center;font-size:14px;font-weight:700;">1</div>
                    </td>
                    <td style="font-size:15px;line-height:1.6;padding-bottom:12px;">
                      Nhập <strong>đúng địa chỉ email đã đăng ký</strong> (email nhận thư này) vào ô đăng nhập.
                    </td>
                  </tr>
                  <tr>
                    <td valign="top" style="padding:0 12px 0 0;">
                      <div style="width:26px;height:26px;line-height:26px;border-radius:50%;background-color:#B45309;color:#FFFFFF;text-align:center;font-size:14px;font-weight:700;">2</div>
                    </td>
                    <td style="font-size:15px;line-height:1.6;padding-bottom:12px;">
                      Bấm <strong>Send me a code</strong> để hệ thống gửi mã đăng nhập.
                    </td>
                  </tr>
                  <tr>
                    <td valign="top" style="padding:0 12px 0 0;">
                      <div style="width:26px;height:26px;line-height:26px;border-radius:50%;background-color:#B45309;color:#FFFFFF;text-align:center;font-size:14px;font-weight:700;">3</div>
                    </td>
                    <td style="font-size:15px;line-height:1.6;">
                      Kiểm tra hộp thư — <strong>kể cả mục Spam/Quảng cáo</strong> — lấy <strong>mã OTP 6 số</strong>
                      và nhập vào để đọc trọn đời <strong>28 tài liệu chuyên sâu</strong> cùng
                      <strong>Bộ Công Cụ Tài Chính Excel</strong>.
                    </td>
                  </tr>
                </table>
              </div>

              <div style="background-color:#FAF8F5;border-left:4px solid #B45309;border-radius:8px;padding:16px 18px;margin-top:8px;">
                <p style="margin:0;font-size:14px;line-height:1.7;color:#57534E;">
                  Cần <strong>xuất hóa đơn VAT</strong> hoặc hỗ trợ kỹ thuật? Liên hệ Zalo
                  <a href="https://zalo.me/${SUPPORT_ZALO}" target="_blank" rel="noopener" style="color:#B45309;font-weight:600;text-decoration:none;">${SUPPORT_ZALO}</a>
                  hoặc Email
                  <a href="mailto:${SUPPORT_EMAIL}" style="color:#B45309;font-weight:600;text-decoration:none;">${SUPPORT_EMAIL}</a>.
                </p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#FAF8F5;border-top:1px solid #E7E0D6;padding:20px 32px;text-align:center;">
              <p style="margin:0;color:#78716C;font-size:12px;line-height:1.6;">
                CÔNG TY TNHH KIM LONG HOLDINGS<br>
                Email hỗ trợ: ${SUPPORT_EMAIL} · Zalo: ${SUPPORT_ZALO}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendWelcomeEmail(env: Env, ctx: WelcomeContext): Promise<void> {
  const from = env.SENDER_EMAIL?.trim() || DEFAULT_SENDER;
  const admin = env.ADMIN_EMAIL?.trim();
  const payload: Record<string, unknown> = {
    from,
    to: [ctx.email],
    // Khách bấm Reply → thư về thẳng hòm thư hỗ trợ, không quay lại địa chỉ gửi
    // trên tên miền đã xác thực (mxos.vn).
    reply_to: SUPPORT_EMAIL,
    subject: WELCOME_SUBJECT,
    html: buildWelcomeHtml(ctx),
    text: buildWelcomeText(ctx),
  };
  // BCC admin để đối soát; reply_to vẫn luôn là hòm thư hỗ trợ.
  if (admin && admin.toLowerCase() !== ctx.email.toLowerCase()) {
    payload.bcc = [admin];
  }
  await resendSend(env, payload);
}

/** Cảnh báo quản trị khi không trích xuất được email — không được làm hỏng webhook. */
async function sendManualReviewAlert(env: Env, payload: SePayPayload, reason: string): Promise<void> {
  const admin = env.ADMIN_EMAIL?.trim();
  if (!admin) return;
  const from = env.SENDER_EMAIL?.trim() || DEFAULT_SENDER;
  const content = typeof payload.content === 'string' ? payload.content : '(trống)';
  const amount = Number(payload.transferAmount);
  const rows = [
    ['Lý do', reason],
    ['Nội dung chuyển khoản', content],
    ['Số tiền', Number.isFinite(amount) ? formatVnd(amount) : String(payload.transferAmount ?? '?')],
    ['Mã giao dịch SePay', String(payload.id ?? '?')],
    ['Mã tham chiếu', String(payload.referenceCode ?? '?')],
    ['Ngân hàng', String(payload.gateway ?? '?')],
    ['Thời điểm', String(payload.transactionDate ?? '?')],
  ];
  const table = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#57534E;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#1C1917;font-weight:600;">${escapeHtml(String(value))}</td></tr>`,
    )
    .join('');

  await resendSend(env, {
    from,
    to: [admin],
    reply_to: SUPPORT_EMAIL,
    subject: '[Kim Long Holdings] Cần xử lý tay: chuyển khoản chưa khớp mã đơn',
    html: `<div style="font-family:Arial,sans-serif;color:#1C1917;line-height:1.6;">
      <h2 style="color:#B45309;margin:0 0 12px;">Chuyển khoản cần xử lý tay</h2>
      <p style="margin:0 0 16px;">Worker <strong>pho-auto-provisioning</strong> nhận được tiền vào nhưng không khớp được mã đơn <strong>CNPHOxxxx</strong> trong hệ thống. Vui lòng đối soát, cấp quyền thủ công trong Cloudflare Zero Trust và gửi hướng dẫn cho khách.</p>
      <table style="border-collapse:collapse;font-size:14px;">${table}</table>
    </div>`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
  });
}

// ---------------------------------------------------------------------------
// Trang quản trị kích hoạt tay (mô hình Hybrid)
// ---------------------------------------------------------------------------

const HTML_SECURITY_HEADERS: Record<string, string> = {
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'x-content-type-options': 'nosniff',
  'content-security-policy':
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

function htmlResponse(markup: string, status = 200): Response {
  return new Response(markup, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      ...HTML_SECURITY_HEADERS,
    },
  });
}

const ADMIN_STYLES = `
:root{--cream:#FAF8F5;--bronze:#B45309;--ink:#1C1917;--muted:#57534E;--line:#E7E0D6;--card:#FFFFFF}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{background:var(--cream);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
.wrap{max-width:480px;margin:0 auto;padding:28px 16px calc(36px + env(safe-area-inset-bottom))}
.brand{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--bronze);font-weight:700}
h1{font-size:25px;line-height:1.25;margin:8px 0 6px;letter-spacing:-.01em}
.sub{color:var(--muted);font-size:14px;margin:0 0 20px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;box-shadow:0 1px 2px rgba(28,25,23,.04)}
label{display:block;font-size:14px;font-weight:700;margin:0 0 8px}
.field{margin-bottom:16px}
input{width:100%;font-size:16px;line-height:1.3;padding:14px;border:1.5px solid var(--line);border-radius:10px;background:#FFFDFA;color:var(--ink);outline:none;-webkit-appearance:none;appearance:none;transition:border-color .15s,box-shadow .15s}
input:focus{border-color:var(--bronze);box-shadow:0 0 0 3px rgba(180,83,9,.15)}
.hint{font-size:12px;color:var(--muted);margin:6px 0 0}
.hint code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;background:#F5F1EA;border-radius:4px;padding:1px 4px}
.btn{display:block;width:100%;border:0;border-radius:12px;background:var(--bronze);color:#fff;font-size:17px;font-weight:700;line-height:1.3;padding:16px;cursor:pointer;margin-top:8px;box-shadow:0 6px 16px rgba(180,83,9,.22);-webkit-tap-highlight-color:transparent}
.btn:active{transform:translateY(1px);box-shadow:0 3px 10px rgba(180,83,9,.22)}
.btn[disabled]{opacity:.65;cursor:wait;transform:none}
.alert{border-radius:12px;padding:14px 16px;font-size:14px;margin:0 0 18px;border:1px solid}
.alert strong{display:block;font-size:16px;margin-bottom:2px}
.alert-ok{background:#F0FDF4;border-color:#BBF7D0;color:#14532D}
.alert-err{background:#FEF2F2;border-color:#FECACA;color:#7F1D1D}
.alert-warn{background:#FFFBEB;border-color:#FDE68A;color:#78350F}
.meta{font-size:14px;color:var(--muted);margin:0 0 8px}
.meta:last-child{margin-bottom:0}
.meta strong{color:var(--ink)}
.note{font-size:12.5px;color:var(--muted);background:#FFFDFA;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;margin:16px 0 0}
.section-label{font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:24px 0 10px}
pre.msg{white-space:pre-wrap;word-break:break-word;background:#FFFDFA;border:1px solid var(--line);border-radius:12px;padding:14px;font-size:14px;font-family:inherit;line-height:1.6;margin:0 0 12px}
a.back{display:block;text-align:center;color:var(--bronze);font-weight:600;font-size:14px;margin-top:18px;text-decoration:none;padding:10px}
`;

function adminDocument(title: string, body: string, script = ''): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex, nofollow">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#FAF8F5">
  <title>${escapeHtml(title)}</title>
  <style>${ADMIN_STYLES}</style>
</head>
<body>
${body}
${script ? `<script>${script}</script>` : ''}
</body>
</html>`;
}

interface AdminPageOptions {
  email?: string;
  error?: string;
}

function renderAdminPage(options: AdminPageOptions = {}): string {
  const emailValue = options.email ? escapeHtml(options.email) : '';
  const errorBlock = options.error
    ? `<div class="alert alert-err" role="alert"><strong>Không thực hiện được</strong>${escapeHtml(options.error)}</div>`
    : '';

  const body = `<main class="wrap">
  <div class="brand">Kim Long Holdings</div>
  <h1>Kích hoạt quyền truy cập</h1>
  <p class="sub">Dành cho chủ quán: đã nhận tiền Techcombank → nhập email khách → kích hoạt Web Docs và gửi email hướng dẫn trong một lần bấm.</p>
  ${errorBlock}
  <form class="card" id="activation-form" method="POST" action="${ADMIN_PROVISION_PATH}" autocomplete="off">
    <div class="field">
      <label for="customer-email">Email khách hàng</label>
      <input id="customer-email" name="email" type="email" value="${emailValue}" placeholder="khachhang@gmail.com" required autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" autocomplete="email">
    </div>
    <div class="field">
      <label for="admin-password">Mã bảo mật Admin</label>
      <input id="admin-password" name="password" type="password" placeholder="••••••••" required autocomplete="current-password">
      <p class="hint">Mã bảo mật chính là giá trị <code>SEPAY_API_KEY</code> đã cấu hình trên Worker.</p>
    </div>
    <button class="btn" id="activation-submit" type="submit">Kích hoạt quyền truy cập &amp; Gửi Email</button>
    <p class="note">Chỉ bấm sau khi đã đối soát tiền vào. Hệ thống thêm email vào Cloudflare Zero Trust và gửi email hướng dẫn mỗi lần bấm.</p>
  </form>
</main>`;

  const script = `(function(){
  var form=document.getElementById('activation-form');
  var button=document.getElementById('activation-submit');
  if(!form||!button) return;
  form.addEventListener('submit',function(){
    if(!form.checkValidity()) return;
    button.disabled=true;
    button.textContent='Đang kích hoạt…';
  });
})();`;

  return adminDocument('Kích hoạt tay · Kim Long Holdings', body, script);
}

/** Tin nhắn soạn sẵn để chủ quán dán vào Zalo trả lời khách. */
function buildZaloReply(email: string): string {
  return [
    'Chào anh/chị,',
    '',
    `Kim Long Holdings đã kích hoạt quyền truy cập Cẩm Nang Mở & Vận Hành Quán Phở cho email: ${email}`,
    '',
    `Truy cập: ${DOCS_URL}`,
    '',
    'Hướng dẫn đăng nhập (3 bước):',
    '1. Mở link trên và nhập đúng địa chỉ email này.',
    '2. Bấm "Send me a code".',
    '3. Mở hộp thư (kiểm tra cả Spam/Quảng cáo), lấy mã OTP 6 số và nhập vào.',
    '',
    `Cần hỗ trợ: Zalo ${SUPPORT_ZALO} · Email ${SUPPORT_EMAIL}`,
    '',
    'Trân trọng,',
    'CÔNG TY TNHH KIM LONG HOLDINGS',
  ].join('\n');
}

interface ProvisionOutcome {
  email: string;
  alreadyPresent: boolean;
  emailSent: boolean;
  emailError?: string;
}

function renderProvisionResult(outcome: ProvisionOutcome): string {
  const alertClass = outcome.emailSent ? 'alert-ok' : 'alert-warn';
  const heading = outcome.emailSent ? 'Kích hoạt thành công' : 'Đã cấp quyền — chưa gửi được email';
  const policyLine = outcome.alreadyPresent
    ? '<strong>Access Policy:</strong> email này đã có quyền từ trước, hệ thống không thêm trùng.'
    : '<strong>Access Policy:</strong> đã thêm email vào Cloudflare Zero Trust.';
  const mailLine = outcome.emailSent
    ? '<strong>Email:</strong> đã gửi hướng dẫn đăng nhập qua Resend.'
    : `<strong>Email:</strong> gửi thất bại — ${escapeHtml(outcome.emailError ?? 'không rõ lỗi')}. Khách vẫn đăng nhập được bằng email này; hãy dùng tin nhắn Zalo bên dưới.`;

  const body = `<main class="wrap">
  <div class="brand">Kim Long Holdings</div>
  <h1>Kết quả kích hoạt</h1>
  <div class="alert ${alertClass}" role="status">
    <strong>${heading}</strong>
    ${escapeHtml(outcome.email)}
  </div>
  <div class="card">
    <p class="meta">${policyLine}</p>
    <p class="meta">${mailLine}</p>
  </div>
  <p class="section-label">Tin nhắn phản hồi Zalo cho khách</p>
  <pre class="msg" id="zalo-msg">${escapeHtml(buildZaloReply(outcome.email))}</pre>
  <button class="btn" id="copy-zalo" type="button">Copy tin nhắn phản hồi Zalo cho khách</button>
  <a class="back" href="${ADMIN_PATH}">← Kích hoạt email khác</a>
</main>`;

  const script = `(function(){
  var button=document.getElementById('copy-zalo');
  var box=document.getElementById('zalo-msg');
  if(!button||!box) return;
  var original=button.textContent;
  function done(label){
    button.textContent=label;
    window.setTimeout(function(){button.textContent=original;},4000);
  }
  function fallbackCopy(text){
    var area=document.createElement('textarea');
    area.value=text;
    area.setAttribute('readonly','');
    area.style.position='fixed';
    area.style.top='0';
    area.style.opacity='0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0,text.length);
    var ok=false;
    try{ok=document.execCommand('copy');}catch(e){ok=false;}
    document.body.removeChild(area);
    return ok;
  }
  button.addEventListener('click',async function(){
    var text=box.textContent||'';
    try{
      if(navigator.clipboard&&window.isSecureContext){
        await navigator.clipboard.writeText(text);
        done('Đã copy ✓ — dán vào Zalo');
        return;
      }
      if(fallbackCopy(text)){
        done('Đã copy ✓ — dán vào Zalo');
        return;
      }
      throw new Error('copy_failed');
    }catch(e){
      var range=document.createRange();
      range.selectNodeContents(box);
      var selection=window.getSelection();
      if(selection){
        selection.removeAllRanges();
        selection.addRange(range);
      }
      done('Đã bôi đen tin nhắn — giữ để copy');
    }
  });
})();`;

  return adminDocument('Kết quả kích hoạt · Kim Long Holdings', body, script);
}

interface AdminInput {
  email: string;
  password: string;
}

async function readAdminInput(request: Request): Promise<AdminInput> {
  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > 8_192) {
    throw new Error('body_too_large');
  }

  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  if (contentType.includes('application/json')) {
    const body = (await request.json()) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') throw new Error('invalid_body');
    return {
      email: typeof body.email === 'string' ? body.email : '',
      password: typeof body.password === 'string' ? body.password : '',
    };
  }

  const form = await request.formData();
  const email = form.get('email');
  const password = form.get('password');
  return {
    email: typeof email === 'string' ? email : '',
    password: typeof password === 'string' ? password : '',
  };
}

async function handleAdminProvision(request: Request, env: Env): Promise<Response> {
  let input: AdminInput;
  try {
    input = await readAdminInput(request);
  } catch {
    return htmlResponse(
      renderAdminPage({ error: 'Dữ liệu gửi lên không hợp lệ. Vui lòng thử lại.' }),
      400,
    );
  }

  let expectedPassword: string;
  try {
    expectedPassword = requireEnv(env, 'SEPAY_API_KEY');
  } catch {
    return htmlResponse(
      renderAdminPage({
        email: input.email,
        error: 'Máy chủ chưa cấu hình SEPAY_API_KEY nên không thể xác thực.',
      }),
      500,
    );
  }

  if (!(await timingSafeEqual(input.password.trim(), expectedPassword))) {
    return htmlResponse(
      renderAdminPage({
        email: input.email,
        error: 'Mã bảo mật Admin không đúng. Vui lòng kiểm tra lại.',
      }),
      401,
    );
  }

  const email = normalizeCustomerEmail(input.email);
  if (!email) {
    return htmlResponse(
      renderAdminPage({
        email: input.email,
        error: 'Email khách hàng không hợp lệ. Ví dụ đúng: khachhang@gmail.com',
      }),
      400,
    );
  }

  let alreadyPresent: boolean;
  try {
    const policyResult = await ensureAccessEmail(env, email);
    alreadyPresent = policyResult.alreadyPresent;
  } catch (error) {
    console.error('admin_access_policy_failed', error);
    const detail = error instanceof Error ? error.message : 'Lỗi không xác định';
    return htmlResponse(
      renderAdminPage({ email, error: `Chưa cấp được quyền truy cập: ${detail}` }),
      502,
    );
  }

  let emailSent = false;
  let emailError: string | undefined;
  try {
    await sendWelcomeEmail(env, { email });
    emailSent = true;
  } catch (error) {
    console.error('admin_welcome_email_failed', error);
    emailError = error instanceof Error ? error.message : 'Lỗi không xác định';
  }

  console.log('admin_provisioned', { email, alreadyPresent, emailSent });
  return htmlResponse(renderProvisionResult({ email, alreadyPresent, emailSent, emailError }));
}

// ---------------------------------------------------------------------------
// API tạo đơn hàng (Landing Page gọi)
// ---------------------------------------------------------------------------

const MAX_ORDER_BODY_BYTES = 4_096;

async function readOrderBody(request: Request): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_ORDER_BODY_BYTES) {
    throw new Error('body_too_large');
  }
  const text = await request.text();
  if (text.length > MAX_ORDER_BODY_BYTES) throw new Error('body_too_large');
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('invalid_body');
  }
  return parsed as Record<string, unknown>;
}

async function handleCreateOrder(request: Request, env: Env): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await readOrderBody(request);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === 'body_too_large';
    return json(
      {
        status: tooLarge ? 'body_too_large' : 'invalid_json',
        message: tooLarge
          ? 'Dữ liệu gửi lên quá lớn.'
          : 'Body phải là JSON hợp lệ dạng { "email": "...", "phone": "..." }.',
      },
      tooLarge ? 413 : 400,
    );
  }

  const email = normalizeCustomerEmail(body.email);
  if (!email) {
    return json(
      {
        status: 'invalid_email',
        message: 'Email không hợp lệ. Ví dụ đúng: khachhang@gmail.com',
      },
      400,
    );
  }

  const phone = normalizePhone(body.phone);
  if (!phone) {
    return json(
      {
        status: 'invalid_phone',
        message: 'Số điện thoại không hợp lệ. Vui lòng nhập 10 số, ví dụ: 0912345678.',
      },
      400,
    );
  }

  const bank = resolveBankConfig(env);
  if (!bank) {
    console.error('bank_config_missing');
    return json(
      {
        status: 'bank_not_configured',
        message: 'Hệ thống chưa cấu hình tài khoản nhận tiền. Vui lòng liên hệ Zalo 0938983385.',
      },
      500,
    );
  }

  const kv = env.ORDERS_KV;
  if (!kv) {
    console.error('orders_kv_missing');
    return json(
      {
        status: 'orders_kv_not_configured',
        message: 'Hệ thống chưa cấu hình kho đơn hàng. Vui lòng liên hệ Zalo 0938983385.',
      },
      500,
    );
  }

  const orderCode = await generateUniqueOrderCode(kv);
  const record: OrderRecord = {
    email,
    phone,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  await kv.put(`${ORDER_KEY_PREFIX}${orderCode}`, JSON.stringify(record), {
    expirationTtl: ORDER_TTL_SECONDS,
  });

  const qrUrl =
    `https://img.vietqr.io/image/${encodeURIComponent(bank.bankCode)}-${encodeURIComponent(bank.bankAccountNo)}-compact2.png` +
    `?amount=${bank.amount}` +
    `&addInfo=${encodeURIComponent(orderCode)}` +
    `&accountName=${encodeURIComponent(bank.bankAccountName)}`;

  console.log('order_created', { orderCode });
  return json(
    {
      orderCode,
      bankCode: bank.bankCode,
      bankAccountNo: bank.bankAccountNo,
      bankAccountName: bank.bankAccountName,
      amount: bank.amount,
      qrUrl,
    },
    201,
  );
}

// ---------------------------------------------------------------------------
// API nhận đăng ký từ Landing Page (Excel miễn phí + tư vấn theo khu vực)
// ---------------------------------------------------------------------------

const MAX_LEAD_BODY_BYTES = 8_192;

/** Chuẩn hóa họ tên: gộp khoảng trắng, chặn ký tự điều khiển, 2–80 ký tự. */
function normalizeFullName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const name = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 80) return null;
  if (!/^[\p{L}\p{M} .'-]+$/u.test(name)) return null;
  return name;
}

/** Chuẩn hóa tỉnh/thành hoặc địa chỉ khu vực: 2–120 ký tự, không xuống dòng. */
function normalizeRegion(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const value = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().replace(/\s+/g, ' ');
  if (value.length < 2 || value.length > 120) return null;
  return value;
}

/** Ghi chú tự do (địa chỉ chi tiết, nhu cầu): tối đa 200 ký tự, có thể bỏ trống. */
function normalizeOptionalText(raw: unknown, maxLength: number): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const value = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().replace(/\s+/g, ' ');
  if (!value) return undefined;
  return value.slice(0, maxLength);
}

async function readLeadBody(request: Request): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_LEAD_BODY_BYTES) {
    throw new Error('body_too_large');
  }
  const text = await request.text();
  if (text.length > MAX_LEAD_BODY_BYTES) throw new Error('body_too_large');
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('invalid_body');
  }
  return parsed as Record<string, unknown>;
}

/** POST webhook tùy chọn, có timeout; lỗi chỉ ghi log để không chặn khách tải file. */
async function forwardLeadWebhook(env: Env, record: LeadRecord): Promise<void> {
  const url = env.LEAD_WEBHOOK_URL?.trim();
  if (!url) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(record),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 200);
      console.error('lead_webhook_failed', res.status, detail);
    }
  } catch (error) {
    console.error('lead_webhook_error', error instanceof Error ? error.message : error);
  } finally {
    clearTimeout(timer);
  }
}

async function handleCreateLead(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await readLeadBody(request);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === 'body_too_large';
    return json(
      {
        status: tooLarge ? 'body_too_large' : 'invalid_json',
        message: tooLarge
          ? 'Dữ liệu gửi lên quá lớn.'
          : 'Body phải là JSON hợp lệ dạng { "type", "fullName", "phone", "province" }.',
      },
      tooLarge ? 413 : 400,
    );
  }

  const type = body.type === 'excel' || body.type === 'consult' ? body.type : null;
  if (!type) {
    return json(
      { status: 'invalid_type', message: 'Loại đăng ký phải là "excel" hoặc "consult".' },
      400,
    );
  }

  const fullName = normalizeFullName(body.fullName);
  if (!fullName) {
    return json(
      { status: 'invalid_full_name', message: 'Họ tên không hợp lệ. Vui lòng nhập từ 2–80 ký tự.' },
      400,
    );
  }

  const phone = normalizePhone(body.phone);
  if (!phone) {
    return json(
      {
        status: 'invalid_phone',
        message: 'Số điện thoại không hợp lệ. Vui lòng nhập 10 số, ví dụ: 0912345678.',
      },
      400,
    );
  }

  const province = normalizeRegion(body.province);
  if (!province) {
    return json(
      {
        status: 'invalid_province',
        message: 'Vui lòng nhập Tỉnh/Thành phố hoặc khu vực mở quán.',
      },
      400,
    );
  }

  const address = normalizeOptionalText(body.address, 200);
  const need = normalizeOptionalText(body.need, 160);

  const kv = env.ORDERS_KV;
  if (!kv) {
    console.error('leads_kv_missing');
    return json(
      {
        status: 'leads_kv_not_configured',
        message: 'Hệ thống chưa cấu hình kho đăng ký. Vui lòng liên hệ Zalo 0938983385.',
      },
      500,
    );
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const record: LeadRecord = {
    id,
    type,
    fullName,
    phone,
    province,
    ...(address ? { address } : {}),
    ...(need ? { need } : {}),
    source: 'landing-page',
    createdAt,
  };

  await kv.put(`${LEAD_KEY_PREFIX}${createdAt}:${id}`, JSON.stringify(record), {
    expirationTtl: LEAD_TTL_SECONDS,
  });

  // Webhook và các tích hợp bên ngoài chạy nền — khách nhận file ngay, không chờ.
  ctx.waitUntil(forwardLeadWebhook(env, record));

  console.log('lead_created', { id, type, province });
  return json(
    {
      status: 'ok',
      leadId: id,
      message: 'Đã ghi nhận thông tin đăng ký.',
    },
    200,
  );
}

// ---------------------------------------------------------------------------
// Webhook handler
// ---------------------------------------------------------------------------

async function handleSePayWebhook(request: Request, env: Env): Promise<Response> {
  const authHeader = (request.headers.get('Authorization') ?? '').trim();
  const expected = `Apikey ${requireEnv(env, 'SEPAY_API_KEY')}`;
  if (!(await timingSafeEqual(authHeader, expected))) {
    return json({ status: 'unauthorized', message: 'API key không hợp lệ' }, 401);
  }

  let payload: SePayPayload;
  try {
    payload = (await request.json()) as SePayPayload;
  } catch {
    return json({ status: 'invalid_json', message: 'Body phải là JSON hợp lệ' }, 400);
  }
  if (!payload || typeof payload !== 'object') {
    return json({ status: 'invalid_json', message: 'Payload rỗng' }, 400);
  }

  // 1. Chỉ xử lý tiền vào.
  if (payload.transferType !== 'in') {
    return json({ status: 'ignored', reason: 'not_incoming_transfer' });
  }

  const amount = Number(payload.transferAmount);
  if (!Number.isFinite(amount)) {
    return json({ status: 'ignored', reason: 'invalid_transfer_amount' });
  }

  const minAmount = resolveMinAmount(env);
  if (amount < minAmount) {
    return json({
      status: 'ignored',
      reason: 'amount_below_minimum',
      minimum: minAmount,
      received: amount,
    });
  }

  // 2. Ưu tiên mã đơn CNPHOxxxx trong nội dung chuyển khoản.
  const content = typeof payload.content === 'string' ? payload.content : '';
  const orderCodes = extractOrderCodes(content);
  const kv = env.ORDERS_KV;

  let matchedOrder: { code: string; key: string; record: OrderRecord } | null = null;
  if (orderCodes.length > 0) {
    if (!kv) {
      console.error('orders_kv_missing_on_webhook');
    } else {
      for (const code of orderCodes) {
        const key = `${ORDER_KEY_PREFIX}${code}`;
        const raw = await kv.get(key);
        if (!raw) continue;
        try {
          const record = JSON.parse(raw) as OrderRecord;
          if (isNonEmptyString(record?.email)) {
            matchedOrder = { code, key, record };
            break;
          }
          console.error('order_record_missing_email', code);
        } catch (error) {
          console.error('order_record_invalid_json', code, error);
        }
      }
    }
  }

  if (matchedOrder) {
    const { code, key, record } = matchedOrder;

    // SePay có thể gửi lại webhook: đơn đã xong thì không cấp quyền/gửi mail lần nữa.
    if (record.status === 'completed') {
      return json({
        status: 'already_completed',
        order_code: code,
        email: record.email,
        transaction_id: payload.id ?? null,
        amount,
      });
    }

    // 3. Cấp quyền Zero Trust (lỗi ở đây → 500 để SePay gửi lại webhook).
    const policyResult = await ensureAccessEmail(env, record.email);

    // 4. Gửi email hướng dẫn (kể cả khi email đã có trong policy).
    await sendWelcomeEmail(env, {
      email: record.email,
      amount,
      orderCode: code,
      referenceCode:
        typeof payload.referenceCode === 'string' ? payload.referenceCode : undefined,
      transactionDate:
        typeof payload.transactionDate === 'string' ? payload.transactionDate : undefined,
    });

    // 5. Đánh dấu đơn hoàn tất. Lỗi KV không được làm SePay gửi lại
    // (quyền đã cấp + email đã gửi; retry sẽ gửi trùng cho khách).
    try {
      const completed: OrderRecord = {
        ...record,
        status: 'completed',
        completedAt: new Date().toISOString(),
      };
      await kv.put(key, JSON.stringify(completed), { expirationTtl: ORDER_TTL_SECONDS });
    } catch (error) {
      console.error('order_status_update_failed', code, error);
    }

    return json({
      status: 'provisioned',
      order_code: code,
      email: record.email,
      already_present: policyResult.alreadyPresent,
      transaction_id: payload.id ?? null,
      reference_code: payload.referenceCode ?? null,
      amount,
    });
  }

  // 6. Tương thích cú pháp cũ `KLH <email>` khi không có mã đơn.
  const legacyEmail = extractAndNormalizeEmail(content);
  if (legacyEmail) {
    const policyResult = await ensureAccessEmail(env, legacyEmail);
    await sendWelcomeEmail(env, {
      email: legacyEmail,
      amount,
      referenceCode:
        typeof payload.referenceCode === 'string' ? payload.referenceCode : undefined,
      transactionDate:
        typeof payload.transactionDate === 'string' ? payload.transactionDate : undefined,
    });
    return json({
      status: 'provisioned',
      email: legacyEmail,
      already_present: policyResult.alreadyPresent,
      transaction_id: payload.id ?? null,
      reference_code: payload.referenceCode ?? null,
      amount,
    });
  }

  // 7. Không khớp mã đơn nào → cảnh báo admin xử lý tay.
  const reason =
    orderCodes.length > 0
      ? `Mã đơn ${orderCodes.join(', ')} không tìm thấy trong ORDERS_KV (sai mã, đơn quá 7 ngày hoặc nội dung bị ngân hàng cắt).`
      : 'Không tìm thấy mã đơn CNPHOxxxx trong nội dung chuyển khoản và không có email KLH hợp lệ.';
  try {
    await sendManualReviewAlert(env, payload, reason);
  } catch (error) {
    console.error('manual_review_alert_failed', error);
  }
  return json({
    status: 'manual_review_needed',
    reason,
    order_codes: orderCodes,
    content,
    transaction_id: payload.id ?? null,
    reference_code: payload.referenceCode ?? null,
    amount,
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      // CORS preflight cho các API từ Landing Page. Trả 200 (không phải 204) để
    // Safari iOS xử lý ổn định; header vẫn đầy đủ cho cả /api/orders và /api/leads.
    if (request.method === 'OPTIONS') {
      const origin = allowedCorsOrigin(request);
      if (!origin) {
        return json({ status: 'cors_forbidden', message: 'Origin không được phép' }, 403);
      }
      return new Response(null, { status: 200, headers: corsHeaders(origin) });
    }

    if (path === ADMIN_PATH) {
      if (request.method !== 'GET') {
        return json(
          { status: 'method_not_allowed', message: 'Trang quản trị chỉ chấp nhận GET' },
          405,
          { Allow: 'GET' },
        );
      }
      return htmlResponse(renderAdminPage());
    }

    if (path === ADMIN_PROVISION_PATH) {
      if (request.method !== 'POST') {
        return json(
          { status: 'method_not_allowed', message: 'Kích hoạt chỉ chấp nhận POST' },
          405,
          { Allow: 'POST' },
        );
      }
      try {
        return await handleAdminProvision(request, env);
      } catch (error) {
        console.error('admin_provision_failed', error);
        return htmlResponse(
          renderAdminPage({ error: 'Lỗi hệ thống khi kích hoạt. Xem log Worker để biết chi tiết.' }),
          500,
        );
      }
    }

    if (path === LEADS_API_PATH) {
      if (request.method !== 'POST') {
        return withCors(
          request,
          json(
            { status: 'method_not_allowed', message: 'Đăng ký chỉ chấp nhận POST' },
            405,
            { Allow: 'POST' },
          ),
        );
      }
      try {
        return withCors(request, await handleCreateLead(request, env, ctx));
      } catch (error) {
        console.error('create_lead_failed', error);
        return withCors(
          request,
          json(
            {
              status: 'error',
              message:
                'Không ghi nhận được thông tin. Vui lòng thử lại hoặc liên hệ Zalo 0938983385.',
            },
            500,
          ),
        );
      }
    }

    if (path === ORDERS_API_PATH) {
      if (request.method !== 'POST') {
        return withCors(
          request,
          json(
            { status: 'method_not_allowed', message: 'Tạo đơn hàng chỉ chấp nhận POST' },
            405,
            { Allow: 'POST' },
          ),
        );
      }
      try {
        return withCors(request, await handleCreateOrder(request, env));
      } catch (error) {
        console.error('create_order_failed', error);
        return withCors(
          request,
          json(
            {
              status: 'error',
              message:
                'Không tạo được mã đơn. Vui lòng thử lại hoặc liên hệ Zalo 0938983385.',
            },
            500,
          ),
        );
      }
    }

    if (path !== WEBHOOK_PATH) {
      // Gắn CORS cả với 404: Safari iOS sẽ báo "Load failed" nếu response lỗi
      // thiếu Access-Control-Allow-Origin, che mất nguyên nhân thật.
      return withCors(request, json({ status: 'not_found' }, 404));
    }

    if (request.method !== 'POST') {
      return withCors(
        request,
        json({ status: 'method_not_allowed', message: 'Chỉ chấp nhận POST' }, 405, {
          Allow: 'POST',
        }),
      );
    }

      try {
        return await handleSePayWebhook(request, env);
      } catch (error) {
        console.error('webhook_processing_failed', error);
        return withCors(
          request,
          json(
            {
              status: 'error',
              message: 'Không xử lý được giao dịch. SePay sẽ thử lại theo cấu hình.',
            },
            500,
          ),
        );
      }
    } catch (error) {
      // Lưới an toàn cuối cùng: mọi lỗi bất ngờ vẫn trả CORS để Safari đọc được lỗi.
      console.error('unhandled_request_error', error);
      return withCors(
        request,
        json(
          {
            status: 'error',
            message: 'Lỗi hệ thống. Vui lòng thử lại hoặc liên hệ Zalo 0938983385.',
          },
          500,
        ),
      );
    }
  },
} satisfies ExportedHandler<Env>;
