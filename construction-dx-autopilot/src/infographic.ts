import { Resvg } from "@cf-wasm/resvg";
import { PhotonImage, watermark, SamplingFilter, resize } from "@cf-wasm/photon";
let cachedFont: Uint8Array | null = null;

export function resolveTopicAssets(topicId: string, topicTitle: string) {
  const t = (topicId + " " + topicTitle).toLowerCase();
  if (t.includes("bim") || t.includes("19650") || t.includes("lod"))
    return { docId: "tl-08", badge: "TẶNG MẪU QUY ĐỊNH BIM (BEP WORD)", bgUrl: "images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&h=900&fit=crop&q=85" };
  if (t.includes("thép") || t.includes("giá") || t.includes("trượt"))
    return { docId: "tl-13", badge: "TẶNG FILE TÍNH BÙ/GIẢM GIÁ ±5%", bgUrl: "images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&h=900&fit=crop&q=85" };
  if (t.includes("dòng tiền") || t.includes("thanh toán"))
    return { docId: "tl-12", badge: "TẶNG BẢNG CÂN ĐỐI DÒNG TIỀN", bgUrl: "images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=900&fit=crop&q=85" };
  if (t.includes("ipc") || t.includes("quyết toán"))
    return { docId: "tl-14", badge: "TẶNG BẢNG KIỂM SOÁT IPC 3 LỚP", bgUrl: "images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&h=900&fit=crop&q=85" };
  if (t.includes("vật liệu") || t.includes("thiết bị") || t.includes("hoàn thiện"))
    return { docId: "tl-04", badge: "TẶNG BẢNG KIỂM SOÁT NGÂN SÁCH VẬT TƯ", bgUrl: "images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=900&fit=crop&q=85" };
  if (t.includes("căn hộ") || t.includes("suất đầu tư"))
    return { docId: "tl-04", badge: "TẶNG BẢNG KIỂM SOÁT NGÂN SÁCH", bgUrl: "images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=900&fit=crop&q=85" };
  if (t.includes("gói thầu") || t.includes("hợp đồng"))
    return { docId: "tl-11", badge: "TẶNG MA TRẬN GÓI THẦU & HĐ", bgUrl: "images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=900&fit=crop&q=85" };
  return { docId: "tl-01", badge: "TẶNG BỘ CHỈ SỐ KPI ĐIỀU HÀNH", bgUrl: "images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&h=900&fit=crop&q=85" };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function formatPosterHeadline(raw: string) {
  let core = raw.replace(/^[^\p{L}\p{N}]+/gu, "").replace(/\([^)]*\)/g, "").split(/[:–—]/)[0].trim();
  core = core.replace(/^(quy trình|hướng dẫn|cách|bí quyết|chiến lược|giải pháp|đầu tư)\s+/i, "").trim();
  const words = core.toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length <= 2) return { white: [words.join(" ") || "QUẢN TRỊ DỰ ÁN"], yellow: "CHUẨN THỰC CHIẾN" };
  const kept = words.slice(0, Math.min(words.length, 6));
  const lines: string[] = [];
  let cur = "";
  for (const w of kept) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= 15) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  const finalLines = lines.slice(0, 3);
  if (finalLines.length === 1) return { white: [finalLines[0]], yellow: "CHUẨN THỰC CHIẾN" };
  return { white: finalLines.slice(0, -1), yellow: finalLines[finalLines.length - 1] };
}
export async function buildTransparentOverlayPng(id: string, title: string) {
  const { docId, badge, bgUrl } = resolveTopicAssets(id, title);
  if (!cachedFont) cachedFont = new Uint8Array(await (await fetch("https://github.com/google/fonts/raw/main/ofl/bevietnampro/BeVietnamPro-ExtraBold.ttf")).arrayBuffer());
  const { white, yellow } = formatPosterHeadline(title);
  const startY = white.length === 1 ? 240 : 215;
  const wSvg = white.map((ln, i) => `<text x="60" y="${startY + i * 66}" font-family="Be Vietnam Pro" font-size="50" font-weight="800" fill="#fff">${esc(ln)}</text>`).join("");
  const yY = startY + white.length * 66 + 12;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#0f172a" stop-opacity="0.98"/><stop offset="52%" stop-color="#1b365d" stop-opacity="0.90"/><stop offset="78%" stop-color="#1b365d" stop-opacity="0.25"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="900" fill="url(#g)"/><rect x="60" y="56" width="250" height="44" rx="22" fill="#0f766e"/><text x="185" y="85" font-family="Be Vietnam Pro" font-size="20" font-weight="800" fill="#fff" text-anchor="middle">MR. ANH • MXOS™</text>${wSvg}<text x="60" y="${yY}" font-family="Be Vietnam Pro" font-size="${headlineFontSize}" font-weight="800" fill="#facc15">${esc(yellow)}</text><rect x="60" y="535" width="8" height="105" fill="#facc15"/><text x="86" y="578" font-family="Be Vietnam Pro" font-size="26" font-weight="800" fill="#f8fafc">QUẢN TRỊ DỰ ÁN XÂY DỰNG &amp; CHUYỂN ĐỔI SỐ</text><text x="86" y="620" font-family="Be Vietnam Pro" font-size="23" font-weight="800" fill="#cbd5e1">Kinh nghiệm thực chiến từ BQLDA &amp; Tổng thầu</text><rect x="60" y="695" width="670" height="64" rx="10" fill="#f59e0b"/><text x="395" y="736" font-family="Be Vietnam Pro" font-size="23" font-weight="800" fill="#0f172a" text-anchor="middle">🎁 ${esc(badge)}</text></svg>`;
  return { png: new Resvg(svg, { font: { fontBuffers: [cachedFont], defaultFontFamily: "Be Vietnam Pro" } }).render().asPng(), docId, badge, bgUrl };
}


function buildHeadlineRender(rawTitle: string, startY = 205) {
  const pairs = [
    "DÒNG TIỀN", "NGÂN SÁCH", "HỢP ĐỒNG", "QUYẾT TOÁN", "NGHIỆM THU",
    "GÓI THẦU", "CHUYỂN ĐỔI SỐ", "ĐIỀU HÀNH", "PHÁT SINH", "BẢN VẼ",
    "TỔNG THẦU", "CHỦ ĐẦU TƯ", "CĂN HỘ", "DỊCH VỤ", "KIỂM SOÁT",
    "BÁO CÁO", "KẾ HOẠCH", "TIẾN ĐỘ", "VẬT TƯ", "CHI PHÍ", "RỦI RO"
  ];
  let t = String(rawTitle || "").replace(/^[^\p{L}\p{N}]+/gu, "").replace(/\s+/g, " ").trim();
  if (t.length > 82) {
    t = t.replace(/^(quy trình|hướng dẫn|cách|bí quyết|chiến lược|giải pháp)\s+/i, "").trim();
  }
  if (t.length > 76 && /[–—:]/.test(t)) {
    const head = t.split(/[–—:]/)[0].trim();
    if (head.length >= 18) t = head;
  }
  let upper = t.toUpperCase();
  for (const p of pairs) {
    upper = upper.split(p).join(p.replace(/\s+/g, "\u00A0"));
  }
  const tokens = upper.split(/\s+/).map((x) => x.replace(/\u00A0/g, " "));
  const lines: string[] = [];
  let cur = "";
  for (const tok of tokens) {
    const cand = cur ? cur + " " + tok : tok;
    if (cand.length <= 24 || !cur) {
      cur = cand;
    } else {
      lines.push(cur);
      cur = tok;
    }
  }
  if (cur) lines.push(cur);
  const finalLines = lines.slice(0, 4);
  const maxLen = Math.max(1, ...finalLines.map((x) => x.length));
  const fontSize = maxLen > 22 ? 38 : maxLen > 18 ? 43 : 48;
  const lineGap = fontSize + 12;
  const whiteLines = finalLines.length > 1 ? finalLines.slice(0, -1) : [];
  const yellowLine = finalLines[finalLines.length - 1] || "";
  const whiteSvg = whiteLines
    .map((ln, i) => `<text x="60" y="${startY + i * lineGap}" font-family="Be Vietnam Pro" font-size="${fontSize}" font-weight="800" fill="#ffffff">${escXml(ln)}</text>`)
    .join("\n    ");
  const yellowY = startY + whiteLines.length * lineGap + 6;
  const yellowSvg = yellowLine
    ? `<text x="60" y="${yellowY}" font-family="Be Vietnam Pro" font-size="${fontSize}" font-weight="800" fill="#facc15">${escXml(yellowLine)}</text>`
    : "";
  return { whiteSvg, yellowSvg, yellowY, fontSize, lineGap };
}

export async function composeInfographic(id: string, title: string, fallbackUrl?: string) {
  const { png: ovPng, docId, badge, bgUrl } = await buildTransparentOverlayPng(id, title);
  const res = await fetch("https://" + bgUrl);
  if (!res.ok) return { png: ovPng, docId, badge };
  const rawBg = PhotonImage.new_from_byteslice(new Uint8Array(await res.arrayBuffer()));
  const bg = resize(rawBg, 1200, 900, SamplingFilter.Lanczos3);
  const ov = PhotonImage.new_from_byteslice(ovPng);
  watermark(bg, ov, 0n, 0n);
  const out = bg.get_bytes_jpeg(90);
  rawBg.free(); bg.free(); ov.free();
  return { png: out, docId, badge };
}
