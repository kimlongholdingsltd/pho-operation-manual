import { Resvg } from "@cf-wasm/resvg";

let cachedFont: Uint8Array | null = null;

export function resolveTopicAssets(topicId: string, topicTitle: string) {
  const t = (topicId + " " + topicTitle).toLowerCase();
  if (t.includes("bim") || t.includes("19650") || t.includes("lod"))
    return { docId: "tl-08", badge: "TẶNG MẪU QUY ĐỊNH BIM (BEP WORD)", scene: "3D BIM architectural structural building model glowing on screen in construction office, photorealistic, 8k", fallbackImg: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?fm=png&fit=crop&w=820&h=900&q=80" };
  if (t.includes("thép") || t.includes("giá") || t.includes("trượt") || t.includes("commercial-06"))
    return { docId: "tl-13", badge: "TẶNG FILE TÍNH BÙ/GIẢM GIÁ 2 CHIỀU ±5%", scene: "construction site with steel rebar bundles and tower cranes at sunset, high contrast architectural photography", fallbackImg: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?fm=png&fit=crop&w=820&h=900&q=80" };
  if (t.includes("dòng tiền") || t.includes("thanh toán") || t.includes("milestone") || t.includes("commercial-04") || t.includes("commercial-07"))
    return { docId: "tl-12", badge: "TẶNG BẢNG CÂN ĐỐI DÒNG TIỀN GÓI THẦU", scene: "construction project management desk with architectural blueprints and financial charts on tablet, photorealistic", fallbackImg: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?fm=png&fit=crop&w=820&h=900&q=80" };
  if (t.includes("ipc") || t.includes("quyết toán") || t.includes("nghiệm thu") || t.includes("commercial-08") || t.includes("commercial-09") || t.includes("commercial-10"))
    return { docId: "tl-14", badge: "TẶNG BẢNG KIỂM SOÁT HỒ SƠ IPC 3 LỚP", scene: "senior construction engineer inspecting high-rise concrete structure with digital tablet on site, cinematic lighting", fallbackImg: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?fm=png&fit=crop&w=820&h=900&q=80" };
  if (t.includes("căn hộ") || t.includes("suất đầu tư") || t.includes("chung cư"))
    return { docId: "tl-04", badge: "TẶNG BẢNG KIỂM SOÁT NGÂN SÁCH & SUẤT ĐẦU TƯ", scene: "modern boutique serviced apartment building exterior architectural visualization, warm evening lighting, 8k", fallbackImg: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?fm=png&fit=crop&w=820&h=900&q=80" };
  if (t.includes("gói thầu") || t.includes("hợp đồng") || t.includes("d&b") || t.includes("commercial"))
    return { docId: "tl-11", badge: "TẶNG MA TRẬN PHÂN CHIA GÓI THẦU & HĐ", scene: "high-rise commercial building under construction with glass facade and cranes, corporate engineering style", fallbackImg: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?fm=png&fit=crop&w=820&h=900&q=80" };
  if (t.includes("phát sinh") || t.includes("vo") || t.includes("dự phòng"))
    return { docId: "tl-04", badge: "TẶNG FILE KIỂM SOÁT NGÂN SÁCH & VO", scene: "architectural engineering blueprint review with digital tablet on desk, dramatic lighting", fallbackImg: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?fm=png&fit=crop&w=820&h=900&q=80" };
  return { docId: "tl-01", badge: "TẶNG BỘ CHỈ SỐ KPI ĐIỀU HÀNH DỰ ÁN", scene: "panoramic view of a modern skyscraper construction site with tower cranes at dusk, ultra sharp", fallbackImg: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?fm=png&fit=crop&w=820&h=900&q=80" };
}

function escXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrapHeadline(rawTitle: string): { whiteLines: string[]; yellowLine: string } {
  const clean = rawTitle.replace(/^[^\p{L}\p{N}]+/gu, "").replace(/[:–—-]+/g, " ").toUpperCase().trim();
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= 19) {
      cur = (cur + " " + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  const capped = lines.slice(0, 4);
  if (capped.length === 1) return { whiteLines: [capped[0]], yellowLine: "GIẢI PHÁP THỰC CHIẾN" };
  return { whiteLines: capped.slice(0, -1), yellowLine: capped[capped.length - 1] };
}

async function fetchBase64Image(url: string): Promise<{ b64: string; mime: string } | null> {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const mime = r.headers.get("content-type") || "image/jpeg";
    const buf = new Uint8Array(await r.arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i += 8192) {
      bin += String.fromCharCode(...buf.subarray(i, i + 8192));
    }
    return { b64: btoa(bin), mime };
  } catch {
    return null;
  }
}

export async function buildInfographicPng(ai: any, topicId: string, topicTitle: string, topicImageUrl?: string): Promise<{ png: Uint8Array; docId: string; badge: string }> {
  const { docId, badge, scene, fallbackImg } = resolveTopicAssets(topicId, topicTitle);
  let imgDataUri = "";

  if (ai) {
    try {
      const aiRes = await ai.run("@cf/black-forest-labs/flux-1-schnell", { prompt: scene, steps: 4 });
      if (aiRes?.image) imgDataUri = `data:image/png;base64,${aiRes.image}`;
    } catch {}
  }

  if (!imgDataUri) {
    const fetched = await fetchBase64Image(fallbackImg);
    if (fetched) imgDataUri = `data:${fetched.mime};base64,${fetched.b64}`;
  }

  if (!cachedFont) {
    const fRes = await fetch("https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-ExtraBold.ttf");
    cachedFont = new Uint8Array(await fRes.arrayBuffer());
  }

  const { whiteLines, yellowLine } = wrapHeadline(topicTitle);
  const startY = 205;
  const lineGap = 62;
  const whiteSvg = whiteLines
    .map((ln, idx) => `<text x="60" y="${startY + idx * lineGap}" font-family="Be Vietnam Pro" font-size="48" font-weight="800" fill="#ffffff">${escXml(ln)}</text>`)
    .join("\n    ");
  const yellowY = startY + whiteLines.length * lineGap + 10;

  const bgTag = imgDataUri
    ? `<image href="${imgDataUri}" xlink:href="${imgDataUri}" x="380" y="0" width="820" height="900" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="380" y="0" width="820" height="900" fill="#1e293b"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="900" viewBox="0 0 1200 900">
    <defs>
      <linearGradient id="leftFade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0f172a" stop-opacity="1"/>
        <stop offset="48%" stop-color="#1b365d" stop-opacity="0.98"/>
        <stop offset="72%" stop-color="#1b365d" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.10"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="900" fill="#0f172a"/>
    ${bgTag}
    <rect width="1200" height="900" fill="url(#leftFade)"/>
    <rect x="60" y="56" width="250" height="44" rx="22" fill="#0f766e"/>
    <text x="185" y="85" font-family="Be Vietnam Pro" font-size="20" font-weight="800" fill="#ffffff" text-anchor="middle">MR. ANH • MXOS™</text>
    ${whiteSvg}
    <text x="60" y="${yellowY}" font-family="Be Vietnam Pro" font-size="54" font-weight="800" fill="#facc15">${escXml(yellowLine)}</text>
    <rect x="60" y="535" width="8" height="105" fill="#facc15"/>
    <text x="86" y="578" font-family="Be Vietnam Pro" font-size="26" font-weight="800" fill="#f8fafc">QUẢN TRỊ DỰ ÁN XÂY DỰNG &amp; CHUYỂN ĐỔI SỐ</text>
    <text x="86" y="620" font-family="Be Vietnam Pro" font-size="23" font-weight="800" fill="#cbd5e1">Kinh nghiệm thực chiến từ BQLDA &amp; Tổng thầu</text>
    <rect x="60" y="695" width="670" height="64" rx="10" fill="#f59e0b"/>
    <text x="395" y="736" font-family="Be Vietnam Pro" font-size="23" font-weight="800" fill="#0f172a" text-anchor="middle">🎁 ${escXml(badge)}</text>
  </svg>`;

  const resvg = new Resvg(svg, { font: { fontBuffers: [cachedFont], defaultFontFamily: "Be Vietnam Pro" } });
  return { png: resvg.render().asPng(), docId, badge };
}
