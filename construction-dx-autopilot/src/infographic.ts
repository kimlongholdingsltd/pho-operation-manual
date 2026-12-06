import { Resvg } from "@cf-wasm/resvg";
let cachedFont: Uint8Array | null = null;

export function resolveTopicAssets(topicId: string, topicTitle: string) {
  const t = (topicId + " " + topicTitle).toLowerCase();
  if (t.includes("bim") || t.includes("19650") || t.includes("lod"))
    return { docId: "tl-08", badge: "TẶNG MẪU QUY ĐỊNH BIM (BEP WORD)", scene: "modern 3D BIM architectural structural building model glowing on a large screen in a construction command center, dramatic lighting, dark moody left side for text copy space, photorealistic, 8k" };
  if (t.includes("thép") || t.includes("giá") || t.includes("trượt") || t.includes("commercial-06"))
    return { docId: "tl-13", badge: "TẶNG FILE TÍNH BÙ/GIẢM GIÁ 2 CHIỀU ±5%", scene: "dramatic construction site with steel rebar bundles, tower cranes at golden hour sunset, dark gradient shadow on the left side for typography space, high contrast architectural photography" };
  if (t.includes("dòng tiền") || t.includes("thanh toán") || t.includes("milestone") || t.includes("commercial-04") || t.includes("commercial-07"))
    return { docId: "tl-12", badge: "TẶNG BẢNG CÂN ĐỐI DÒNG TIỀN GÓI THẦU", scene: "executive construction project management desk with architectural blueprints, financial cashflow charts on a tablet, golden helmet, dark moody left background for text space, photorealistic" };
  if (t.includes("ipc") || t.includes("quyết toán") || t.includes("nghiệm thu") || t.includes("commercial-08") || t.includes("commercial-09") || t.includes("commercial-10"))
    return { docId: "tl-14", badge: "TẶNG BẢNG KIỂM SOÁT HỒ SƠ IPC 3 LỚP", scene: "senior construction engineer inspecting high-rise concrete structure with digital tablet on site, moody dark left side for headline overlay, cinematic lighting" };
  if (t.includes("gói thầu") || t.includes("hợp đồng") || t.includes("d&b") || t.includes("commercial"))
    return { docId: "tl-11", badge: "TẶNG MA TRẬN PHÂN CHIA GÓI THẦU & HĐ", scene: "high-rise commercial building under construction with glass facade and cranes, dark slate gradient area on the left side for bold title text, corporate engineering style" };
  if (t.includes("phát sinh") || t.includes("vo") || t.includes("dự phòng"))
    return { docId: "tl-04", badge: "TẶNG FILE KIỂM SOÁT NGÂN SÁCH & VO", scene: "architectural engineering blueprint review with red markups and digital tablet on a dark oak table, dramatic spotlight on the right, dark clean left side for text" };
  return { docId: "tl-01", badge: "TẶNG BỘ CHỈ SỐ KPI ĐIỀU HÀNH DỰ ÁN", scene: "panoramic aerial view of a large modern skyscraper construction site with tower cranes at dusk, moody dark navy shadow on the left side for headline text, ultra sharp" };
}

function escXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function splitHeadline(rawTitle: string): { line1: string; line2: string; highlight: string } {
  const clean = rawTitle.replace(/^[^\p{L}\p{N}]+/gu, "").toUpperCase().trim();
  const words = clean.split(/\s+/);
  if (words.length <= 4) return { line1: words.slice(0, 2).join(" "), line2: "", highlight: words.slice(2).join(" ") || "THỰC CHIẾN" };
  const cut = Math.min(3, Math.ceil(words.length * 0.35));
  const highlight = words.slice(-cut).join(" ");
  const rest = words.slice(0, -cut);
  const mid = Math.ceil(rest.length / 2);
  return { line1: rest.slice(0, mid).join(" "), line2: rest.slice(mid).join(" "), highlight };
}

export async function buildInfographicPng(ai: any, topicId: string, topicTitle: string): Promise<{ png: Uint8Array; docId: string; badge: string }> {
  const { docId, badge, scene } = resolveTopicAssets(topicId, topicTitle);
  const aiRes = await ai.run("@cf/black-forest-labs/flux-1-schnell", { prompt: scene, steps: 4 });
  const b64 = aiRes?.image;
  if (!b64) throw new Error("Workers AI không trả về dữ liệu ảnh.");

    if (!cachedFont) {
    const fRes = await fetch("https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-ExtraBold.ttf");
    cachedFont = new Uint8Array(await fRes.arrayBuffer());
  }

  const { line1, line2, highlight } = splitHeadline(topicTitle);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <defs>
      <linearGradient id="ov" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0f172a" stop-opacity="0.95"/>
        <stop offset="56%" stop-color="#1b365d" stop-opacity="0.80"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.16"/>
      </linearGradient>
    </defs>
    <image href="data:image/png;base64,${b64}" width="1200" height="900" preserveAspectRatio="xMidYMid slice"/>
    <rect width="1200" height="900" fill="url(#ov)"/>
    <rect x="64" y="64" width="250" height="44" rx="22" fill="#0f766e"/>
    <text x="189" y="93" font-family="Be Vietnam Pro" font-size="20" font-weight="800" fill="#ffffff" text-anchor="middle">MR. ANH • MXOS™</text>
    <text x="64" y="250" font-family="Be Vietnam Pro" font-size="62" font-weight="800" fill="#ffffff">${escXml(line1)}</text>
    <text x="64" y="335" font-family="Be Vietnam Pro" font-size="62" font-weight="800" fill="#ffffff">${escXml(line2)}</text>
    <text x="64" y="435" font-family="Be Vietnam Pro" font-size="74" font-weight="800" fill="#facc15">${escXml(highlight)}</text>
    <rect x="64" y="540" width="8" height="110" fill="#facc15"/>
    <text x="90" y="585" font-family="Be Vietnam Pro" font-size="28" font-weight="800" fill="#f8fafc">QUẢN TRỊ DỰ ÁN XÂY DỰNG &amp; CHUYỂN ĐỔI SỐ</text>
    <text x="90" y="628" font-family="Be Vietnam Pro" font-size="25" font-weight="800" fill="#cbd5e1">Kinh nghiệm thực chiến từ BQLDA &amp; Tổng thầu</text>
    <rect x="64" y="700" width="690" height="64" rx="10" fill="#f59e0b"/>
    <text x="409" y="741" font-family="Be Vietnam Pro" font-size="25" font-weight="800" fill="#0f172a" text-anchor="middle">🎁 ${escXml(badge)}</text>
  </svg>`;

  const resvg = new Resvg(svg, { font: { fontBuffers: [cachedFont], defaultFontFamily: "Be Vietnam Pro" } });
  return { png: resvg.render().asPng(), docId, badge };
}
