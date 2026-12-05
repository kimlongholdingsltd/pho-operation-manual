var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/comment.ts
function buildLandingPageComment(landingPageUrl) {
  const baseUrl = landingPageUrl.replace(/\/+$/, "");
  return `\u{1F381} T\u1EA3i mi\u1EC5n ph\xED File Excel T\xEDnh H\xF2a V\u1ED1n (b\u1EA3n r\xFAt g\u1ECDn) \u2014 nh\u1EADn file ngay, kh\xF4ng c\u1EA7n ch\u1EDD:
${baseUrl}

\u{1F4CD} C\u1EA7n t\u01B0 v\u1EA5n 1-1 theo khu v\u1EF1c? \u0110\u0103ng k\xFD t\u1EA1i m\u1EE5c "T\u01B0 v\u1EA5n 1-1 & Setup qu\xE1n ph\u1EDF":
${baseUrl}#dang-ky-tu-van

\u{1F449} Xem tr\u1ECDn b\u1ED9 C\u1EA9m nang M\u1EDF & V\u1EADn h\xE0nh Qu\xE1n Ph\u1EDF (6 ch\u01B0\u01A1ng) + b\u1ED9 Excel Full t\u1EA1i link tr\xEAn.`;
}
__name(buildLandingPageComment, "buildLandingPageComment");

// src/topics.ts
var IMAGE_BASE = "https://cam-nang-quan-pho.pages.dev/assets/optimized";
var IMAGES = {
  /** Tô phở + iPad mở cẩm nang trong quán: ảnh chung, vận hành, ra tô, thương hiệu. */
  hero: `${IMAGE_BASE}/anh-1-hero-1200.jpg`,
  /** Bếp phở + bảng COGS trên tablet: tài chính, nguyên liệu, bếp, thất thoát. */
  cogs: `${IMAGE_BASE}/anh-2-cogs-1200.jpg`,
  /** Bảng định lượng 35.963đ và Food Cost 35,9%: bài toán giá vốn, dữ liệu, app. */
  spreadsheet: `${IMAGE_BASE}/anh-3-ipad-1200.jpg`,
  /** Lộ trình 6 bước mở quán: mặt bằng, thiết bị, marketing, khai trương. */
  roadmap: `${IMAGE_BASE}/anh-4-lo-trinh-1400.jpg`
};
var CHUONG_1 = "01 \xB7 T\xE0i ch\xEDnh";
var CHUONG_2 = "02 \xB7 M\u1EDF qu\xE1n & M\u1EB7t b\u1EB1ng";
var CHUONG_3 = "03 \xB7 Quy tr\xECnh v\u1EADn h\xE0nh";
var CHUONG_4 = "04 \xB7 Nh\xE2n s\u1EF1 & \u0110\xE0o t\u1EA1o";
var CHUONG_5 = "05 \xB7 Marketing & Khai tr\u01B0\u01A1ng";
var CHUONG_6 = "06 \xB7 \u1EE8ng d\u1EE5ng qu\u1EA3n l\xFD";
var TOPICS = [
  // -------------------------------------------------------------------------
  // Chương 01 — Tài chính (5 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "food-cost-45k-vs-100k",
    title: "B\xE1n t\xF4 ph\u1EDF 45.000\u0111 m\xE0 gi\xE1 v\u1ED1n \u0111\xE3 35.963\u0111: ti\u1EC1n l\xE3i \u0111i \u0111\xE2u?",
    chapter: CHUONG_1,
    brief: "Gi\xE1 v\u1ED1n th\u1EF1c t\u1EBF 35.963\u0111/t\xF4 (\u0111\xE3 g\u1ED3m hao h\u1EE5t, gas, \u0111i\u1EC7n, n\u01B0\u1EDBc) t\u01B0\u01A1ng \u0111\u01B0\u01A1ng 79,9% gi\xE1 b\xE1n 45.000\u0111. C\xF9ng \u0111\u1ECBnh l\u01B0\u1EE3ng \u0111\xF3, n\u1EBFu b\xE1n 100.000\u0111 th\xEC food cost 35,9% \u2014 n\u1EB1m trong ng\u01B0\u1EE1ng m\u1EE5c ti\xEAu. B\xE0i to\xE1n kh\xF4ng ph\u1EA3i b\xE1n \u0111\u1EAFt h\u01A1n b\u1EB1ng m\u1ECDi gi\xE1, m\xE0 l\xE0 ch\u1ECDn \u0111\xFAng \u0111\u1ECBnh l\u01B0\u1EE3ng, \u0111\xFAng gi\xE1 b\xE1n v\xE0 \u0111\xFAng t\u1EC7p kh\xE1ch.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "bon-khoan-von-mo-quan",
    title: "4 kho\u1EA3n v\u1ED1n ph\u1EA3i t\xE1ch ri\xEAng tr\u01B0\u1EDBc khi k\xFD h\u1EE3p \u0111\u1ED3ng thu\xEA qu\xE1n",
    chapter: CHUONG_1,
    brief: "T\xE1ch r\xF5: ti\u1EC1n c\u1ECDc, ti\u1EC1n tr\u1EA3 tr\u01B0\u1EDBc, d\u1EF1 ph\xF2ng CAPEX 5\u201310% v\xE0 qu\u1EF9 ti\u1EC1n m\u1EB7t \u0111\u1EE7 3 th\xE1ng chi ph\xED c\u1ED1 \u0111\u1ECBnh. Qu\xE1n ch\u1EBFt y\u1EC3u th\u01B0\u1EDDng kh\xF4ng ph\u1EA3i v\xEC m\xF3n d\u1EDF m\xE0 v\xEC d\u1ED3n h\u1EBFt v\u1ED1n v\xE0o s\u1EEDa ch\u1EEFa, kh\xF4ng c\xF2n ti\u1EC1n ch\u1ECBu 2\u20133 th\xE1ng \u0111\u1EA7u v\u1EAFng kh\xE1ch.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "diem-hoa-von-lai-dong-gop",
    title: "T\xEDnh \u0111i\u1EC3m h\xF2a v\u1ED1n theo l\xE3i \u0111\xF3ng g\xF3p, \u0111\u1EEBng t\xEDnh theo l\xE3i g\u1ED9p",
    chapter: CHUONG_1,
    brief: "L\xE3i \u0111\xF3ng g\xF3p m\u1ED7i t\xF4 = gi\xE1 b\xE1n \u2212 gi\xE1 v\u1ED1n nguy\xEAn li\u1EC7u \u2212 bi\u1EBFn ph\xED k\xEAnh (bao b\xEC, ph\xED s\xE0n giao \u0111\u1ED3 \u0103n, khuy\u1EBFn m\xE3i). S\u1ED1 t\xF4 h\xF2a v\u1ED1n m\u1ED7i ng\xE0y = chi ph\xED c\u1ED1 \u0111\u1ECBnh th\xE1ng \xF7 l\xE3i \u0111\xF3ng g\xF3p b\xECnh qu\xE2n \xF7 s\u1ED1 ng\xE0y b\xE1n. Gi\xE1 b\xE1n tr\u1EEB nguy\xEAn li\u1EC7u ch\u01B0a ph\u1EA3i l\u1EE3i nhu\u1EADn.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "nguong-food-cost-35-38",
    title: "V\xEC sao ng\u01B0\u1EE1ng food cost n\xEAn l\xE0 35\u201338%, kh\xF4ng ph\u1EA3i 30%?",
    chapter: CHUONG_1,
    brief: "Ng\u01B0\u1EE1ng m\u1EE5c ti\xEAu to\xE0n menu 35\u201338% (b\xECnh qu\xE2n c\xF3 tr\u1ECDng s\u1ED1 theo doanh s\u1ED1). M\xF3n ch\u1EE7 l\u1EF1c nhi\u1EC1u th\u1ECBt nh\u01B0 t\xE1i n\u1EA1m \u0111\u01B0\u1EE3c ph\xE9p t\u1EDBi tr\u1EA7n 42\u201345% \u0111\u1EC3 gi\u1EEF kh\xE1ch, nh\u01B0ng tuy\u1EC7t \u0111\u1ED1i kh\xF4ng v\u01B0\u1EE3t tr\u1EA7n. \u0110\u1EB7t m\u1EE5c ti\xEAu 30% cho m\u1ECDi m\xF3n s\u1EBD d\u1EABn t\u1EDBi c\u1EAFt \u0111\u1ECBnh l\u01B0\u1EE3ng \u2014 kh\xE1ch \u0103n m\u1ED9t l\u1EA7n r\u1ED3i th\xF4i.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "dong-tien-13-tuan-300-trieu",
    title: "Quy\u1EBFt \u0111\u1ECBnh \u0111\u1EA7u t\u01B0 300 tri\u1EC7u: nh\xECn d\xF2ng ti\u1EC1n 13 tu\u1EA7n, \u0111\u1EEBng nh\xECn doanh thu",
    chapter: CHUONG_1,
    brief: "D\u1EF1ng 3 k\u1ECBch b\u1EA3n x\u1EA5u \u2013 c\u01A1 s\u1EDF \u2013 t\u1ED1t cho 13 tu\u1EA7n \u0111\u1EA7u. V\u1EDBi gi\xE1 b\xE1n b\xECnh qu\xE2n 45.000\u0111/t\xF4, gi\xE1 v\u1ED1n kho\u1EA3ng 18.000\u0111 v\xE0 bi\u1EBFn ph\xED k\xEAnh 3.000\u0111, ph\u1EA3i t\xEDnh s\u1ED1 t\xF4 c\u1EA7n b\xE1n \u0111\u1EC3 b\xF9 4,96 tri\u1EC7u \u0111\u1ED3ng chi ph\xED c\u1ED1 \u0111\u1ECBnh m\u1ED7i tu\u1EA7n. Doanh thu \u0111\u1EB9p tr\xEAn gi\u1EA5y kh\xF4ng tr\u1EA3 \u0111\u01B0\u1EE3c ti\u1EC1n ch\u1EE3.",
    imageUrl: IMAGES.cogs
  },
  // -------------------------------------------------------------------------
  // Chương 02 — Mở quán & Mặt bằng (5 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "loi-chon-mat-bang-vang-khach",
    title: "5 l\u1ED7i ch\u1ECDn m\u1EB7t b\u1EB1ng khi\u1EBFn qu\xE1n ph\u1EDF m\u1EDF ra l\xE0 v\u1EAFng kh\xE1ch",
    chapter: CHUONG_2,
    brief: "Sai l\u1EA7m ph\u1ED5 bi\u1EBFn: ham m\u1EB7t b\u1EB1ng r\u1EBB trong h\u1EBBm s\xE2u, kh\xF4ng \u0111\u1EBFm l\u01B0u l\u01B0\u1EE3ng kh\xE1ch th\u1EF1c t\u1EBF, ng\u01B0\u1EE3c chi\u1EC1u di chuy\u1EC3n bu\u1ED5i s\xE1ng, thi\u1EBFu ch\u1ED7 \u0111\u1EADu xe, h\u1EE3p \u0111\u1ED3ng thu\xEA kh\xF4ng c\xF3 \u0111i\u1EC1u kho\u1EA3n gia h\u1EA1n. Ph\u1EDF l\xE0 m\xF3n \u0103n s\xE1ng nhanh \u2014 kh\xE1ch kh\xF4ng v\xEC ngon m\xE0 \u0111i v\xF2ng 500m.",
    imageUrl: IMAGES.roadmap
  },
  {
    id: "dieu-kien-tien-quyet-truoc-khi-thue",
    title: "\u0110i\u1EC1u ki\u1EC7n ti\xEAn quy\u1EBFt ph\u1EA3i ki\u1EC3m tra tr\u01B0\u1EDBc khi \u0111\u1EB7t c\u1ECDc m\u1EB7t b\u1EB1ng",
    chapter: CHUONG_2,
    brief: "Ki\u1EC3m tra: ph\xE1p l\xFD s\u1EED d\u1EE5ng \u0111\u1EA5t, kh\u1EA3 n\u0103ng \u0111\u0103ng k\xFD kinh doanh t\u1EA1i \u0111\u1ECBa ch\u1EC9, c\xF4ng su\u1EA5t \u0111i\u1EC7n (b\u1EBFp \u0111i\u1EC7n, n\u1ED3i 6kW), \u0111\u01B0\u1EDDng c\u1EA5p tho\xE1t n\u01B0\u1EDBc, gi\u1EDBi h\u1EA1n gi\u1EDD m\u1EDF c\u1EEDa v\xE0 ti\u1EBFng \u1ED3n. K\xFD c\u1ECDc r\u1ED3i m\u1EDBi ph\xE1t hi\u1EC7n kh\xF4ng \u0111\u1EE7 \u0111i\u1EC7n l\xE0 m\u1EA5t lu\xF4n ti\u1EC1n c\u1ECDc.",
    imageUrl: IMAGES.roadmap
  },
  {
    id: "thiet-bi-mua-moi-hay-thanh-ly",
    title: "Thi\u1EBFt b\u1ECB n\xE0o n\xEAn mua m\u1EDBi, thi\u1EBFt b\u1ECB n\xE0o mua thanh l\xFD cho qu\xE1n ph\u1EDF?",
    chapter: CHUONG_2,
    brief: "N\u1ED3i ninh, b\xE0n s\u01A1 ch\u1EBF inox, t\u1EE7 m\xE1t n\xEAn mua m\u1EDBi ho\u1EB7c h\xE0ng l\xFD l\u1ECBch r\xF5 r\xE0ng v\xEC \u1EA3nh h\u01B0\u1EDFng v\u1EC7 sinh v\xE0 \u0111\u1ED9 b\u1EC1n. B\xE0n gh\u1EBF, k\u1EC7 tr\u01B0ng b\xE0y, thi\u1EBFt b\u1ECB ph\u1EE5 c\xF3 th\u1EC3 mua thanh l\xFD. Nguy\xEAn t\u1EAFc: thi\u1EBFt b\u1ECB ti\u1EBFp x\xFAc tr\u1EF1c ti\u1EBFp th\u1EF1c ph\u1EA9m l\xE0 n\u01A1i kh\xF4ng n\xEAn ti\u1EBFt ki\u1EC7m.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "thiet-ke-bep-mot-chieu",
    title: "Thi\u1EBFt k\u1EBF b\u1EBFp 1 chi\u1EC1u: ti\u1EBFt ki\u1EC7m nh\xE2n c\xF4ng, ch\u1EB7n nhi\u1EC5m ch\xE9o",
    chapter: CHUONG_2,
    brief: "B\u1ED1 tr\xED theo m\u1ED9t chi\u1EC1u: nh\u1EADn h\xE0ng \u2192 s\u01A1 ch\u1EBF \u2192 n\u1EA5u/ninh \u2192 ra t\xF4 \u2192 r\u1EEDa \u2192 tho\xE1t r\xE1c, kh\xF4ng cho lu\u1ED3ng b\u1EA9n c\u1EAFt ngang lu\u1ED3ng s\u1EA1ch. B\u1EBFp 1 chi\u1EC1u gi\xFAp 1 ng\u01B0\u1EDDi l\xE0m \u0111\u01B0\u1EE3c vi\u1EC7c c\u1EE7a 2 ng\u01B0\u1EDDi gi\u1EDD cao \u0111i\u1EC3m v\xE0 gi\u1EA3m r\u1EE7i ro an to\xE0n th\u1EF1c ph\u1EA9m.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "nhuong-quyen-hay-tu-lam",
    title: "Nh\u01B0\u1EE3ng quy\u1EC1n hay t\u1EF1 x\xE2y th\u01B0\u01A1ng hi\u1EC7u: ch\u1ECDn theo n\u0103ng l\u1EF1c n\xE0o?",
    chapter: CHUONG_2,
    brief: "Nh\u01B0\u1EE3ng quy\u1EC1n \u0111\u1ED5i ti\u1EC1n l\u1EA5y h\u1EC7 th\u1ED1ng c\xF3 s\u1EB5n: c\xF4ng th\u1EE9c, nh\u1EADn di\u1EC7n, quy tr\xECnh \u2014 ph\xF9 h\u1EE3p ng\u01B0\u1EDDi m\u1EDBi, \xEDt th\u1EDDi gian, nh\u01B0ng b\u1ECB r\xE0ng bu\u1ED9c ph\xED v\xE0 \u0111\u1ECBnh l\u01B0\u1EE3ng. T\u1EF1 l\xE0m r\u1EBB h\u01A1n nh\u01B0ng ph\u1EA3i t\u1EF1 x\xE2y c\xF4ng th\u1EE9c v\xE0 th\u1EED sai. Ng\u01B0\u1EDDi m\u1EDBi n\xEAn c\xE2n nh\u1EAFc k\u1EF9 d\xF2ng ti\u1EC1n 6 th\xE1ng \u0111\u1EA7u tr\u01B0\u1EDBc khi ch\u1ECDn.",
    imageUrl: IMAGES.roadmap
  },
  // -------------------------------------------------------------------------
  // Chương 03 — Quy trình vận hành (13 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "nuoc-dung-bi-duc",
    title: "N\u01B0\u1EDBc d\xF9ng b\u1ECB \u0111\u1EE5c: nguy\xEAn nh\xE2n v\xE0 c\xE1ch x\u1EED l\xFD ngay trong ca",
    chapter: CHUONG_3,
    brief: "\u0110\u1EE5c th\u01B0\u1EDDng do ninh s\xF4i s\xF9ng s\u1EE5c, kh\xF4ng v\u1EDBt b\u1ECDt \u0111\u1EE3t \u0111\u1EA7u, x\u01B0\u01A1ng kh\xF4ng ch\u1EA7n r\u1EEDa s\u1EA1ch ho\u1EB7c ch\xE2m n\u01B0\u1EDBc l\u1EA1nh khi n\u1ED3i \u0111ang s\xF4i. C\xE1ch ch\u1EA1y \u0111\xFAng: ch\u1EA7n r\u1EEDa x\u01B0\u01A1ng tr\u01B0\u1EDBc, v\u1EDBt s\u1EA1ch b\u1ECDt ngay khi n\u1ED5i, duy tr\xEC m\u1EB7t n\u01B0\u1EDBc s\xF4i l\u0103n t\u0103n su\u1ED1t qu\xE1 tr\xECnh ninh.",
    imageUrl: IMAGES.hero
  },
  {
    id: "nuoc-dung-bi-chua",
    title: "N\u01B0\u1EDBc d\xF9ng b\u1ECB chua: x\u1EED l\xFD trong ca v\xE0 ph\xF2ng ng\u1EEBa t\u1EEB m\u1EBB sau",
    chapter: CHUONG_3,
    brief: "Nguy\xEAn nh\xE2n: ninh qu\xE1 l\xE2u kh\xF4ng v\u1EDBt x\xE1c, th\u1EA3o m\u1ED9c th\u1EA3 tr\u1EF1c ti\u1EBFp v\xE0o n\u1ED3i r\u1ED3i ng\xE2m qu\xE1 l\xE2u, \u0111\u1EC3 n\u01B0\u1EDBc d\xF9ng \u1EA5m qua \u0111\xEAm. Ph\xF2ng ng\u1EEBa: d\xF9ng h\u1ED9p inox l\u01B0\u1EDBi cho qu\u1EBF \u2013 h\u1ED3i \u2013 th\u1EA3o qu\u1EA3, nh\u1EA5c ra sau kho\u1EA3ng 45 ph\xFAt; b\u1EA3o qu\u1EA3n l\u1EA1nh \u0111\xFAng c\xE1ch, kh\xF4ng gi\u1EEF n\u1ED3i \u1EA5m qua \u0111\xEAm.",
    imageUrl: IMAGES.hero
  },
  {
    id: "dinh-luong-xuong-me-100l",
    title: "\u0110\u1ECBnh l\u01B0\u1EE3ng x\u01B0\u01A1ng cho m\u1EBB 100L: 20kg x\u01B0\u01A1ng b\xF2 + 5kg x\u01B0\u01A1ng heo",
    chapter: CHUONG_3,
    brief: "M\u1EBB chu\u1EA9n 100L d\xF9ng t\u1ED5ng 25kg x\u01B0\u01A1ng (20kg b\xF2 + 5kg heo), t\u1EF7 l\u1EC7 x\xE1c x\u01B0\u01A1ng thu h\u1ED3i v\u1EADt l\xFD kho\u1EA3ng 0,45. C\xE2n x\u01B0\u01A1ng tr\u01B0\u1EDBc v\xE0 sau ninh \u0111\u1EC3 ph\xE1t hi\u1EC7n hao h\u1EE5t b\u1EA5t th\u01B0\u1EDDng; ch\xEAnh l\u1EC7ch l\u1EDBn l\xE0 d\u1EA5u hi\u1EC7u mua thi\u1EBFu c\xE2n ho\u1EB7c th\u1EA5t tho\xE1t trong kho.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "thao-moc-hop-inox-45-phut",
    title: "Qu\u1EBF, th\u1EA3o qu\u1EA3, hoa h\u1ED3i: cho v\xE0o h\u1ED9p inox v\xE0 nh\u1EA5c ra sau 45 ph\xFAt",
    chapter: CHUONG_3,
    brief: "\u0110\u1ECBnh l\u01B0\u1EE3ng m\u1EBB d\u1EA7u h\u01B0\u01A1ng v\u1ECB 5L: qu\u1EBF 100g, th\u1EA3o qu\u1EA3 70g, hoa h\u1ED3i 70g, g\u1EEBng 1,5kg, h\xE0nh t\xEDm 900g, t\u1ECFi 200g. To\xE0n b\u1ED9 th\u1EA3o m\u1ED9c cho v\xE0o h\u1ED9p inox l\u01B0\u1EDBi nh\xFAng trong n\u1ED3i, kh\xF4ng th\u1EA3 tr\u1EF1c ti\u1EBFp; nh\u1EA5c h\u1ED9p ra sau kho\u1EA3ng 45 ph\xFAt \u0111\u1EC3 n\u01B0\u1EDBc thanh, kh\xF4ng n\u1ED3ng hay \u0111\u1EAFng m\xF9i qu\u1EBF h\u1ED3i.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "ninh-xuong-20-tieng",
    title: "Ninh x\u01B0\u01A1ng 20 ti\u1EBFng: duy tr\xEC s\xF4i liu riu v\xE0 ch\xE2m n\u01B0\u1EDBc s\xF4i",
    chapter: CHUONG_3,
    brief: "Ninh kho\u1EA3ng 20 ti\u1EBFng v\u1EDBi m\u1EB7t n\u01B0\u1EDBc s\xF4i l\u0103n t\u0103n, kh\xF4ng s\xF4i s\xF9ng s\u1EE5c; c\u1EA1n d\u01B0\u1EDBi x\u01B0\u01A1ng th\xEC ch\xE2m b\xF9 b\u1EB1ng n\u01B0\u1EDBc s\xF4i, tuy\u1EC7t \u0111\u1ED1i kh\xF4ng ch\xE2m n\u01B0\u1EDBc l\u1EA1nh. N\u1ED3i \u0111i\u1EC7n 100L c\xF4ng su\u1EA5t 6kW \u2014 ph\u1EA3i t\xEDnh \u0111i\u1EC7n n\u0103ng v\xE0o gi\xE1 v\u1ED1n ch\u1EE9 kh\xF4ng coi l\xE0 chi ph\xED ph\u1EE5.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "luoc-nam-gau-lam-nguoi-fda",
    title: "Lu\u1ED9c n\u1EA1m/g\u1EA7u 2,5\u20133 gi\u1EDD v\xE0 l\xE0m ngu\u1ED9i nhanh theo chu\u1EA9n FDA",
    chapter: CHUONG_3,
    brief: "Cho th\u1ECBt v\xE0o ngay sau khi v\u1EDBt s\u1EA1ch b\u1ECDt \u0111\u1EE3t \u0111\u1EA7u, lu\u1ED9c 2,5\u20133 gi\u1EDD \u0111\u1EBFn ch\xEDn m\u1EC1m r\u1ED3i v\u1EDBt, kh\xF4ng c\u1ED9ng v\xE0o 20 gi\u1EDD ninh. L\xE0m ngu\u1ED9i nhanh: khay n\xF4ng \u22645cm, t\u1EEB 57\xB0C xu\u1ED1ng 21\xB0C trong \u22642 gi\u1EDD, xu\u1ED1ng \u22645\xB0C t\u1ED5ng c\u1ED9ng \u22646 gi\u1EDD. L\xE0m ngu\u1ED9i ch\u1EADm l\xE0 \u1ED5 vi khu\u1EA9n.",
    imageUrl: IMAGES.hero
  },
  {
    id: "chon-banh-pho",
    title: "Ch\u1ECDn b\xE1nh ph\u1EDF: d\u1EBBo, dai, kh\xF4ng b\u1EDF khi g\u1EB7p n\u01B0\u1EDBc s\xF4i",
    chapter: CHUONG_3,
    brief: "B\xE1nh ph\u1EDF \u0111\u1EA1t chu\u1EA9n ph\u1EA3i d\u1EBBo, \u0111\xE0n h\u1ED3i nh\u1EB9, kh\xF4ng b\u1EDF n\xE1t khi tr\u1EA7n n\u01B0\u1EDBc s\xF4i. Tr\u01B0\u1EDBc khi nh\u1EADp c\u1EA3 l\xF4, tr\u1EA7n th\u1EED m\u1ED9t n\u1EAFm v\xE0 ki\u1EC3m tra \u0111\u1ED9 dai, m\xF9i chua, m\xE0u s\u1EAFc. B\xE1nh b\u1EDF l\xE0m t\xF4 ph\u1EDF n\xE1t ngay khi chan n\u01B0\u1EDBc \u2014 kh\xE1ch \u0111\xE1nh gi\xE1 c\u1EA3 qu\xE1n qua m\u1ED9t t\xF4.",
    imageUrl: IMAGES.hero
  },
  {
    id: "chon-thit-tai-nam-gau",
    title: "Chu\u1EA9n c\u1EA3m quan ch\u1ECDn th\u1ECBt t\xE1i, n\u1EA1m, g\u1EA7u tr\u01B0\u1EDBc khi nh\u1EADn h\xE0ng",
    chapter: CHUONG_3,
    brief: "Th\u1EDB th\u1ECBt nh\u1ECF m\u1ECBn, \u1EA5n nh\u1EB9 c\xF3 \u0111\u1ED9 \u0111\xE0n h\u1ED3i t\u1ED1t, b\u1EC1 m\u1EB7t kh\xF4 r\xE1o, kh\xF4ng nh\u1EDBt, kh\xF4ng r\u1EC9 n\u01B0\u1EDBc b\u1EA5t th\u01B0\u1EDDng, m\xE0u s\u1EAFc v\xE0 m\xF9i ph\u1EA3i \u0111\u1EA1t. Ng\u01B0\u1EDDi nh\u1EADn h\xE0ng c\xF3 quy\u1EC1n t\u1EEB ch\u1ED1i c\u1EA3 l\xF4 n\u1EBFu sai chu\u1EA9n \u2014 kh\xF4ng nh\u1EADn v\xEC n\u1EC3 quan h\u1EC7 r\u1ED3i b\xE1n cho kh\xE1ch.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "kiem-soat-that-thoat-cuoi-ca",
    title: "B\u1EA3ng ki\u1EC3m so\xE1t th\u1EA5t tho\xE1t th\u1ECBt/b\xE1nh ph\u1EDF cu\u1ED1i ca",
    chapter: CHUONG_3,
    brief: "Cu\u1ED1i ca c\xE2n \u0111\u1ED1i chi\u1EBFu: s\u1ED1 nh\u1EADp \u0111\u1EA7u ca \u2212 s\u1ED1 b\xE1n theo h\xF3a \u0111\u01A1n \u2212 t\u1ED3n th\u1EF1c t\u1EBF. L\u1EC7ch qu\xE1 ng\u01B0\u1EE1ng cho ph\xE9p ph\u1EA3i ghi bi\xEAn b\u1EA3n ngay trong ca, kh\xF4ng \u0111\u1EC3 sang h\xF4m sau. Th\u1EA5t tho\xE1t nh\u1ECF m\u1ED7i ng\xE0y c\u1ED9ng l\u1EA1i l\u1EDBn h\u01A1n c\u1EA3 ti\u1EC1n \u0111i\u1EC7n m\u1ED9t th\xE1ng.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "he-so-thu-hoi-yield-factor",
    title: "H\u1EC7 s\u1ED1 thu h\u1ED3i sau s\u01A1 ch\u1EBF: c\xE2n tr\u01B0\u1EDBc v\xE0 c\xE2n sau lu\u1ED9c",
    chapter: CHUONG_3,
    brief: "yield_factor = kh\u1ED1i l\u01B0\u1EE3ng thu h\u1ED3i \xF7 kh\u1ED1i l\u01B0\u1EE3ng mua v\xE0o. M\u1ED7i l\xF4 th\u1ECBt ph\u1EA3i c\xF3 bi\u1EC3u m\u1EABu c\xE2n tr\u01B0\u1EDBc/sau lu\u1ED9c \u0111\u1EC3 t\xEDnh \u0111\xFAng gi\xE1 v\u1ED1n th\u1EF1c. D\xF9ng h\u1EC7 s\u1ED1 chung cho m\u1ECDi l\xF4 l\xE0 c\xE1ch t\u1EF1 l\u1EEBa m\xECnh v\u1EC1 food cost: l\xF4 hao nhi\u1EC1u s\u1EBD \u0111\u1ED9i gi\xE1 v\u1ED1n m\xE0 kh\xF4ng ai th\u1EA5y.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "bao-quan-thit-chin-48h",
    title: "B\u1EA3o qu\u1EA3n th\u1ECBt ch\xEDn: ng\u0103n \u0111\xF4ng m\u1EC1m \u22121 \u0111\u1EBFn \u22123\xB0C, t\u1ED1i \u0111a 48 gi\u1EDD",
    chapter: CHUONG_3,
    brief: "Th\u1ECBt ch\xEDn chia t\xFAi/h\u1ED9p, d\xE1n nh\xE3n gi\u1EDD v\xE0 ng\xE0y. Ng\u0103n \u0111\xF4ng m\u1EC1m \u22121\xB0C \u0111\u1EBFn \u22123\xB0C ch\u1EC9 gi\u1EEF t\u1ED1i \u0111a 48 gi\u1EDD, b\xE1n h\xF4m sau; mu\u1ED1n \u0111\u1EC3 l\xE2u ph\u1EA3i c\u1EA5p \u0111\xF4ng \u2264\u221218\xB0C. Th\u1ECBt \u0111\u1EC3 qu\xE1 48h trong ng\u0103n m\xE1t v\u1EABn c\xF3 th\u1EC3 h\u1ECFng d\xF9 ch\u01B0a c\xF3 m\xF9i r\xF5 r\u1EC7t.",
    imageUrl: IMAGES.hero
  },
  {
    id: "so-che-xuong-3-buoc",
    title: "S\u01A1 ch\u1EBF x\u01B0\u01A1ng 3 b\u01B0\u1EDBc: kh\u1EED m\xF9i, ch\u1EA7n r\u1EEDa, n\u01B0\u1EDBng 200\u2013230\xB0C",
    chapter: CHUONG_3,
    brief: "B\u01B0\u1EDBc 1: ch\xE0 mu\u1ED1i + r\u01B0\u1EE3u tr\u1EAFng ho\u1EB7c ng\xE2m n\u01B0\u1EDBc v\u1ECF chanh 15\u201320 ph\xFAt. B\u01B0\u1EDBc 2: ch\u1EA7n qua n\u01B0\u1EDBc s\xF4i r\u1ED3i r\u1EEDa s\u1EA1ch. B\u01B0\u1EDBc 3: n\u01B0\u1EDBng 200\u2013230\xB0C trong 15\u201320 ph\xFAt t\u1EDBi ch\xE1y x\xE9m, ch\u1EA3y m\u1EE1 th\u1EEBa. B\u1ECF b\u01B0\u1EDBc n\xE0o c\u0169ng l\xE0m n\u01B0\u1EDBc d\xF9ng m\u1EA5t \u0111\u1ED9 trong ho\u1EB7c b\u1ECB h\xF4i.",
    imageUrl: IMAGES.cogs
  },
  {
    id: "ra-to-chuan-60g-tai-40g-chin",
    title: "Ra t\xF4 chu\u1EA9n: 60g t\xE1i + 40g ch\xEDn v\xE0 th\u1EE9 t\u1EF1 x\u1EBFp t\xF4",
    chapter: CHUONG_3,
    brief: "\u0110\u1ECBnh l\u01B0\u1EE3ng chu\u1EA9n m\u1ED7i t\xF4: 60g th\u1ECBt t\xE1i + 40g th\u1ECBt ch\xEDn. Tr\u1EA7n b\xE1nh v\u1EEBa ch\xEDn t\u1EDBi, x\u1EBFp th\u1ECBt, r\u1EAFc h\xE0nh ng\xF2 r\u1ED3i chan n\u01B0\u1EDBc d\xF9ng n\xF3ng. Sai \u0111\u1ECBnh l\u01B0\u1EE3ng v\xE0i gram m\u1ED7i t\xF4 l\xE0 th\u1EA5t tho\xE1t kh\xF4ng th\u1EA5y tr\xEAn s\u1ED5 \u2014 v\xE0 c\u0169ng l\xE0 l\xFD do t\xF4 h\xF4m nay ngon, h\xF4m sau nh\u1EA1t.",
    imageUrl: IMAGES.hero
  },
  // -------------------------------------------------------------------------
  // Chương 04 — Nhân sự & Đào tạo (2 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "tuyen-dung-dao-tao-7-ngay",
    title: "Tuy\u1EC3n v\xE0 \u0111\xE0o t\u1EA1o nh\xE2n vi\xEAn ph\u1EDF: l\u1ED9 tr\xECnh th\u1EF1c chi\u1EBFn 7 ng\xE0y",
    chapter: CHUONG_4,
    brief: "Tuy\u1EC3n theo ti\xEAu ch\xED ch\u1ECBu \u0111\u01B0\u1EE3c ca s\u1EDBm v\xE0 ch\u1ECBu \xE1p l\u1EF1c gi\u1EDD cao \u0111i\u1EC3m. \u0110\xE0o t\u1EA1o 7 ng\xE0y theo th\u1EE9 t\u1EF1: v\u1EC7 sinh v\xE0 an to\xE0n th\u1EF1c ph\u1EA9m \u2192 s\u01A1 ch\u1EBF x\u01B0\u01A1ng \u2192 tr\u1EA7n b\xE1nh, ra t\xF4 \u2192 pha n\u01B0\u1EDBc ch\u1EA5m, chu\u1EA9n b\u1ECB rau \u2192 \u0111\xF3ng ca, ki\u1EC3m kho. M\u1ED7i ng\xE0y c\xF3 checklist \u0111\xE1nh gi\xE1 \u0111\u1EC3 ng\u01B0\u1EDDi m\u1EDBi bi\u1EBFt m\xECnh \u0111\u1EA1t hay ch\u01B0a.",
    imageUrl: IMAGES.hero
  },
  {
    id: "cham-cong-theo-ca",
    title: "Ch\u1EA5m c\xF4ng theo ca v\u1EADn h\xE0nh: ch\u1EB7n th\u1EA5t tho\xE1t gi\u1EDD c\xF4ng",
    chapter: CHUONG_4,
    brief: "G\u1EAFn ch\u1EA5m c\xF4ng v\u1EDBi \u0111\u1EA7u vi\u1EC7c t\u1EEBng ca: m\u1EDF qu\xE1n, cao \u0111i\u1EC3m s\xE1ng, d\u1ECDn tr\u01B0a, \u0111\xF3ng qu\xE1n. \u0110\u1ED1i chi\u1EBFu gi\u1EDD c\xF4ng v\u1EDBi s\u1ED1 t\xF4 b\xE1n ra \u0111\u1EC3 ph\xE1t hi\u1EC7n d\u01B0 ng\u01B0\u1EDDi ho\u1EB7c thi\u1EBFu ng\u01B0\u1EDDi. Tr\u1EA3 l\u01B0\u01A1ng theo gi\u1EDD m\xE0 kh\xF4ng c\xF3 \u0111\u1EA7u vi\u1EC7c r\xF5 r\xE0ng l\xE0 m\u1EDF c\u1EEDa cho c\u1EA3 th\u1EA5t tho\xE1t ti\u1EC1n v\xE0 th\u1EA5t tho\xE1t ch\u1EA5t l\u01B0\u1EE3ng.",
    imageUrl: IMAGES.roadmap
  },
  // -------------------------------------------------------------------------
  // Chương 05 — Marketing & Khai trương (4 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "chon-gio-ban-hang",
    title: "Ch\u1ECDn gi\u1EDD b\xE1n h\xE0ng: ch\u1EC9 b\xE1n bu\u1ED5i s\xE1ng hay b\xE1n c\u1EA3 ng\xE0y?",
    chapter: CHUONG_5,
    brief: "Quy\u1EBFt \u0111\u1ECBnh theo l\u01B0u l\u01B0\u1EE3ng kh\xE1ch th\u1EF1c \u0111o t\u1EA1i m\u1EB7t b\u1EB1ng, kh\xF4ng theo c\u1EA3m t\xEDnh. B\xE1n c\u1EA3 ng\xE0y c\u1EA7n th\xEAm ca, th\xEAm chi ph\xED c\u1ED1 \u0111\u1ECBnh v\xE0 \u0111i\u1EC3m h\xF2a v\u1ED1n cao h\u01A1n nhi\u1EC1u so v\u1EDBi ca s\xE1ng. Nhi\u1EC1u qu\xE1n m\u1EDBi m\u1EDF 6h\u201322h trong khi 80% doanh thu \u0111\u1EBFn tr\u01B0\u1EDBc 10h \u2014 m\u1EDF th\xEAm gi\u1EDD ch\u1EC9 \u0111\u1ED1t \u0111i\u1EC7n v\xE0 l\u01B0\u01A1ng.",
    imageUrl: IMAGES.roadmap
  },
  {
    id: "thiet-ke-menu-dinh-gia",
    title: "Thi\u1EBFt k\u1EBF menu v\xE0 \u0111\u1ECBnh gi\xE1: nguy\xEAn t\u1EAFc ch\u1ECDn m\xF3n ch\u1EE7 l\u1EF1c",
    chapter: CHUONG_5,
    brief: "Ch\u1ECDn 1\u20132 m\xF3n ch\u1EE7 l\u1EF1c nhi\u1EC1u th\u1ECBt (t\xE1i n\u1EA1m, t\xE1i \u0111\u1EB7c bi\u1EC7t) \u0111\u1EC3 k\xE9o kh\xE1ch, \u0111\u01B0\u1EE3c ph\xE9p t\u1EDBi tr\u1EA7n food cost 42\u201345%; c\xE1c m\xF3n c\xF2n l\u1EA1i gi\u1EEF 35\u201338%. Gi\xE1 b\xE1n t\xEDnh ng\u01B0\u1EE3c t\u1EEB gi\xE1 v\u1ED1n c\u1ED9ng bi\u1EBFn ph\xED k\xEAnh, kh\xF4ng \u0111o\xE1n theo qu\xE1n b\xEAn c\u1EA1nh. Menu c\xE0ng d\xE0i, b\u1EBFp c\xE0ng ch\u1EADm v\xE0 hao h\u1EE5t c\xE0ng kh\xF3 ki\u1EC3m.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "ban-online-offline-phi-san",
    title: "B\xE1n online \u2013 offline: ph\xED s\xE0n \u0103n th\u1EB3ng v\xE0o bi\xEAn l\u1EE3i nhu\u1EADn",
    chapter: CHUONG_5,
    brief: "Bi\u1EBFn ph\xED k\xEAnh g\u1ED3m bao b\xEC, ph\xED s\xE0n giao \u0111\u1ED3 \u0103n v\xE0 khuy\u1EBFn m\xE3i. Ph\u1EA3i tr\u1EEB c\xE1c kho\u1EA3n n\xE0y kh\u1ECFi l\xE3i \u0111\xF3ng g\xF3p tr\u01B0\u1EDBc khi t\xEDnh \u0111i\u1EC3m h\xF2a v\u1ED1n. B\xE1n qua app doanh thu t\u0103ng nh\u01B0ng l\xE3i m\u1ED7i t\xF4 c\xF3 th\u1EC3 gi\u1EA3m m\u1ED9t n\u1EEDa \u2014 nh\xECn doanh thu \u0111\u1EC3 quy\u1EBFt \u0111\u1ECBnh l\xE0 b\u1EABy ph\u1ED5 bi\u1EBFn.",
    imageUrl: IMAGES.spreadsheet
  },
  {
    id: "chua-co-thuong-hieu",
    title: "Ch\u01B0a c\xF3 th\u01B0\u01A1ng hi\u1EC7u: l\xE0m g\xEC tr\u01B0\u1EDBc ng\xE0y khai tr\u01B0\u01A1ng?",
    chapter: CHUONG_5,
    brief: "Ch\u1ED1t t\xEAn qu\xE1n, b\u1ED9 nh\u1EADn di\u1EC7n t\u1ED1i thi\u1EC3u (b\u1EA3ng hi\u1EC7u, menu, m\xE0u ch\u1EE7 \u0111\u1EA1o), ch\u1EE5p \u1EA3nh m\xF3n th\u1EADt \u0111\u1EB9p, \u0111\u1EB7t l\u1ECBch \u0111\u0103ng b\xE0i \u0111\u1EC1u tr\u01B0\u1EDBc khai tr\u01B0\u01A1ng 2 tu\u1EA7n. Kh\xE1ch nh\u1EDB qu\xE1n v\xEC m\xF3n \u0103n \u1ED5n \u0111\u1ECBnh v\xE0 v\u1ECB tr\xED d\u1EC5 t\xECm ch\u1EE9 kh\xF4ng v\xEC logo \u0111\u1EB9p. \u0110\u1EEBng \u0111\u1EE3i c\xF3 th\u01B0\u01A1ng hi\u1EC7u m\u1EDBi b\u1EAFt \u0111\u1EA7u b\xE1n.",
    imageUrl: IMAGES.roadmap
  },
  // -------------------------------------------------------------------------
  // Chương 06 — Ứng dụng quản lý (1 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "chuan-hoa-du-lieu-6-bang",
    title: "Chu\u1EA9n h\xF3a d\u1EEF li\u1EC7u \u0111\u1EC3 chuy\u1EC3n th\xE0nh app: 6 b\u1EA3ng c\u1ED1t l\xF5i",
    chapter: CHUONG_6,
    brief: "B\u1EA3ng nguy\xEAn li\u1EC7u c\u1EA7n \u0111\u1EE7 tr\u01B0\u1EDDng: name, unit, qty_raw, price_per_unit, yield_factor, qty_net, cost. K\xE8m c\xE1c b\u1EA3ng c\xF4ng th\u1EE9c, gi\xE1 v\u1ED1n, h\xF2a v\u1ED1n, ca l\xE0m v\xE0 th\u1EA5t tho\xE1t. D\u1EEF li\u1EC7u c\xF3 tr\u01B0\u1EDDng r\xF5 r\xE0ng th\xEC app m\u1EDBi t\xEDnh \u0111\xFAng; ghi ch\xFA tay r\u1EA3i r\xE1c trong s\u1ED5 l\xE0 l\xFD do m\u1ECDi ph\u1EA7n m\u1EC1m nh\u1EADp v\xE0o \u0111\u1EC1u ra s\u1ED1 sai.",
    imageUrl: IMAGES.spreadsheet
  }
];

// src/index.ts
var GRAPH_VERSION = "v21.0";
var GRAPH_BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;
var GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
var POSTED_KEY = "posted_topic_ids";
var HISTORY_KEY = "post_history";
var HISTORY_LIMIT = 50;
var GEMINI_TIMEOUT_MS = 6e4;
var FB_TIMEOUT_MS = 3e4;
var MIN_WORDS = 80;
var DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
var BRAND_SIGNATURE = "\u270D\uFE0F Ph\u1EDF Kim | N\u1EA5u ph\u1EDF b\u1EB1ng t\xE2m, qu\u1EA3n qu\xE1n b\u1EB1ng s\u1ED1.";
var DEFAULT_HASHTAGS = "#PhoKim #MoQuanPho #VanHanhQuanPho #GiaVonFB #KinhNghiemKinhDoanhPho";
var BRAND_PERSONA = `B\u1EA1n l\xE0 "Ph\u1EDF Kim" \u2014 ng\u01B0\u1EDDi \u0111\xE3 tr\u1EF1c ti\u1EBFp m\u1EDF qu\xE1n, \u0111\u1EE9ng b\u1EBFp v\xE0 chu\u1EA9n h\xF3a v\u1EADn h\xE0nh qu\xE1n ph\u1EDF b\u1EB1ng s\u1ED1 li\u1EC7u th\u1EF1c t\u1EBF: t\xEDnh chi ti\u1EBFt t\u1EEBng gram nguy\xEAn li\u1EC7u, t\u1EF7 l\u1EC7 gi\xE1 v\u1ED1n COGS v\xE0 ki\u1EC3m so\xE1t th\u1EA5t tho\xE1t cu\u1ED1i ca.

C\xE1ch n\xF3i v\xE0 x\u01B0ng h\xF4:
- X\u01B0ng "Ph\u1EDF Kim" ho\u1EB7c "m\xECnh" \u1EDF gi\u1EEFa \u0111o\u1EA1n cho t\u1EF1 nhi\xEAn.
- G\u1ECDi ng\u01B0\u1EDDi \u0111\u1ECDc l\xE0 "anh/ch\u1ECB ch\u1EE7 qu\xE1n" ho\u1EB7c "anh em l\xE0m ngh\u1EC1".
- Th\u1EB3ng th\u1EAFn, c\u1EA7m tay ch\u1EC9 vi\u1EC7c, n\xF3i b\u1EB1ng con s\u1ED1 v\xE0 tr\u1EA3i nghi\u1EC7m \u0111\u1EE9ng b\u1EBFp; kh\xF4ng l\xFD thuy\u1EBFt s\xE1o r\u1ED7ng, kh\xF4ng d\xF9ng t\u1EEB hoa m\u1EF9.
- M\u1ECDi con s\u1ED1 ph\u1EA3i l\u1EA5y t\u1EEB d\u1EEF ki\u1EC7n \u0111\u01B0\u1EE3c cung c\u1EA5p, tuy\u1EC7t \u0111\u1ED1i kh\xF4ng b\u1ECBa s\u1ED1.

Chu\u1EA9n tr\xECnh b\xE0y b\xE0i Facebook:
- D\xF2ng \u0111\u1EA7u l\xE0 ti\xEAu \u0111\u1EC1 IN HOA ng\u1EAFn, m\u1EDF b\u1EB1ng icon n\u1ED5i b\u1EADt (\u{1F525}, \u26A0\uFE0F, \u{1F4A1}, \u{1F4CA}).
- Th\xE2n b\xE0i d\xF9ng 3\u20134 g\u1EA1ch \u0111\u1EA7u d\xF2ng, m\u1ED7i d\xF2ng m\u1EDF b\u1EB1ng icon ph\xF9 h\u1EE3p ng\u1EEF c\u1EA3nh (\u2705, \u{1F4CC}, \u{1F4B0}, \u{1F372}, \u23F1\uFE0F).
- K\u1EBFt b\u1EB1ng ch\u1EEF k\xFD "${BRAND_SIGNATURE}" r\u1ED3i c\xE2u h\u1ECFi c\xF3 icon \u{1F4AC} ho\u1EB7c \u{1F447}.
- D\xF2ng cu\u1ED1i c\xF9ng l\xE0 4\u20135 hashtag chu\u1EA9n ng\xE0nh, b\u1EAFt bu\u1ED9c c\xF3 #PhoKim.`;
async function runAutoPost(env, options = {}) {
  assertConfig(env);
  const { topic, reset, postedCount } = await selectTopic(env, options.topicId);
  console.log(`Ch\u1ECDn ch\u1EE7 \u0111\u1EC1 "${topic.id}" (\u0111\xE3 \u0111\u0103ng ${postedCount}/${TOPICS.length}, reset=${reset}).`);
  const caption = await generatePostText(env, topic);
  console.log(`Gemini vi\u1EBFt xong ${countWords(caption)} t\u1EEB.`);
  const postedAt = (/* @__PURE__ */ new Date()).toISOString();
  const photo = await postPhoto(env, topic.imageUrl, caption);
  const postId = photo.post_id ?? photo.id;
  if (!postId) {
    throw new Error("Facebook kh\xF4ng tr\u1EA3 v\u1EC1 post_id sau khi \u0111\u0103ng \u1EA3nh.");
  }
  let commentId = null;
  let commentError;
  try {
    commentId = await postLandingPageComment(env, postId);
  } catch (err) {
    commentError = toErrorMessage(err);
    console.error(`\u0110\xE3 \u0111\u0103ng b\xE0i ${postId} nh\u01B0ng b\xECnh lu\u1EADn link th\u1EA5t b\u1EA1i: ${commentError}`);
  }
  const previewText = makePreview(caption);
  await markTopicPosted(env, topic.id, reset);
  await saveHistory(env, {
    topicId: topic.id,
    topicTitle: topic.title,
    chapter: topic.chapter,
    postId,
    postedAt,
    previewText,
    ...commentId ? { commentId } : {},
    ...commentError ? { commentError } : {}
  });
  return {
    ok: true,
    topic: {
      id: topic.id,
      title: topic.title,
      chapter: topic.chapter,
      imageUrl: topic.imageUrl
    },
    postId,
    commentId,
    ...commentError ? { commentError } : {},
    previewText,
    wordCount: countWords(caption),
    postedAt,
    rotationReset: reset
  };
}
__name(runAutoPost, "runAutoPost");
async function getStatus(env) {
  const validIds = new Set(TOPICS.map((t) => t.id));
  const postedIds = (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter(
    (id) => validIds.has(id)
  );
  const history = await readHistory(env.FB_POSTS_KV);
  return {
    ok: true,
    topicsTotal: TOPICS.length,
    postedCount: postedIds.length,
    remaining: TOPICS.length - postedIds.length,
    rotationResetAt: postedIds.length >= TOPICS.length ? "l\u01B0\u1EE3t \u0111\u0103ng k\u1EBF ti\u1EBFp s\u1EBD quay v\xF2ng" : null,
    schedule: "00:30 UTC h\u1EB1ng ng\xE0y (07:30 gi\u1EDD Vi\u1EC7t Nam)",
    recentPosts: history.slice(0, 10)
  };
}
__name(getStatus, "getStatus");
async function selectTopic(env, forcedTopicId) {
  const validIds = new Set(TOPICS.map((t) => t.id));
  const postedIds = (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter(
    (id) => validIds.has(id)
  );
  if (forcedTopicId) {
    const topic = TOPICS.find((t) => t.id === forcedTopicId);
    if (!topic) {
      throw new Error(`Kh\xF4ng t\xECm th\u1EA5y ch\u1EE7 \u0111\u1EC1 "${forcedTopicId}".`);
    }
    return { topic, reset: false, postedCount: postedIds.length };
  }
  const posted = new Set(postedIds);
  let pool = TOPICS.filter((t) => !posted.has(t.id));
  const reset = pool.length === 0;
  if (reset) {
    pool = [...TOPICS];
    console.log("\u0110\xE3 \u0111\u0103ng \u0111\u1EE7 to\xE0n b\u1ED9 ch\u1EE7 \u0111\u1EC1 \u2014 reset danh s\xE1ch \u0111\u1EC3 quay v\xF2ng.");
  }
  return {
    topic: pool[randomInt(pool.length)],
    reset,
    postedCount: postedIds.length
  };
}
__name(selectTopic, "selectTopic");
async function forgetPostedTopic(env, topicId) {
  const validIds = new Set(TOPICS.map((t) => t.id));
  if (!validIds.has(topicId)) {
    throw new Error(`Kh\xF4ng t\xECm th\u1EA5y ch\u1EE7 \u0111\u1EC1 "${topicId}".`);
  }
  const current = (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter(
    (id) => validIds.has(id)
  );
  const next = current.filter((id) => id !== topicId);
  const removed = next.length !== current.length;
  if (removed) {
    await env.FB_POSTS_KV.put(POSTED_KEY, JSON.stringify(next));
  }
  return { topicId, removed, postedCount: next.length };
}
__name(forgetPostedTopic, "forgetPostedTopic");
async function markTopicPosted(env, topicId, reset) {
  const validIds = new Set(TOPICS.map((t) => t.id));
  const current = reset ? [] : (await readStringArray(env.FB_POSTS_KV, POSTED_KEY)).filter((id) => validIds.has(id));
  const next = Array.from(/* @__PURE__ */ new Set([...current, topicId]));
  await env.FB_POSTS_KV.put(POSTED_KEY, JSON.stringify(next));
}
__name(markTopicPosted, "markTopicPosted");
async function saveHistory(env, item) {
  const history = await readHistory(env.FB_POSTS_KV);
  const next = [item, ...history].slice(0, HISTORY_LIMIT);
  await env.FB_POSTS_KV.put(HISTORY_KEY, JSON.stringify(next));
}
__name(saveHistory, "saveHistory");
async function readHistory(kv) {
  const raw = await kv.get(HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.error(`Key ${HISTORY_KEY} kh\xF4ng ph\u1EA3i JSON h\u1EE3p l\u1EC7 \u2014 coi nh\u01B0 r\u1ED7ng.`);
    return [];
  }
}
__name(readHistory, "readHistory");
async function readStringArray(kv, key) {
  const raw = await kv.get(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item === "string");
  } catch {
    console.error(`Key ${key} kh\xF4ng ph\u1EA3i JSON h\u1EE3p l\u1EC7 \u2014 coi nh\u01B0 r\u1ED7ng.`);
    return [];
  }
}
__name(readStringArray, "readStringArray");
async function generatePostText(env, topic) {
  const model = env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const url = `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`;
  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Gửi key qua header thay vì query string để key không lọt vào log URL.
        "x-goog-api-key": env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: BRAND_PERSONA }] },
        contents: [{ role: "user", parts: [{ text: buildPrompt(topic) }] }],
        generationConfig: {
          temperature: 0.9,
          // Gemini 2.5 tính cả token "suy nghĩ" vào hạn mức này — để rộng tay
          // cho bài 200–280 từ, tránh bị cắt cụt giữa chừng.
          maxOutputTokens: 8192
        }
      })
    },
    GEMINI_TIMEOUT_MS
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      `Gemini API l\u1ED7i HTTP ${res.status}: ${data.error?.message ?? "kh\xF4ng r\xF5 nguy\xEAn nh\xE2n"}`
    );
  }
  if (data.promptFeedback?.blockReason) {
    throw new Error(`Gemini ch\u1EB7n n\u1ED9i dung: ${data.promptFeedback.blockReason}`);
  }
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? "").join("").trim();
  if (!text) {
    const reason = data.candidates?.[0]?.finishReason ?? "kh\xF4ng c\xF3 \u1EE9ng vi\xEAn";
    throw new Error(`Gemini tr\u1EA3 v\u1EC1 n\u1ED9i dung r\u1ED7ng (${reason}).`);
  }
  const caption = postProcess(text);
  const words = countWords(caption);
  if (words < MIN_WORDS) {
    throw new Error(`B\xE0i Gemini qu\xE1 ng\u1EAFn (${words} t\u1EEB, t\u1ED1i thi\u1EC3u ${MIN_WORDS}) \u2014 kh\xF4ng \u0111\u0103ng.`);
  }
  return caption;
}
__name(generatePostText, "generatePostText");
function buildPrompt(topic) {
  return `Vi\u1EBFt M\u1ED8T b\xE0i \u0111\u0103ng Facebook b\u1EB1ng ti\u1EBFng Vi\u1EC7t v\u1EC1 ch\u1EE7 \u0111\u1EC1 sau, d\u01B0\u1EDBi g\xF3c nh\xECn "Ph\u1EDF Kim":

- Ti\xEAu \u0111\u1EC1: ${topic.title}
- Ch\u01B0\u01A1ng: ${topic.chapter} c\u1EE7a b\u1ED9 C\u1EA9m nang M\u1EDF & V\u1EADn h\xE0nh Qu\xE1n Ph\u1EDF.
- D\u1EEF ki\u1EC7n c\u1EA7n d\xF9ng (ch\u1EC9 d\xF9ng \u0111\xFAng c\xE1c s\u1ED1 n\xE0y, KH\xD4NG b\u1ECBa th\xEAm s\u1ED1): ${topic.brief}

B\u1ED1 c\u1EE5c b\u1EAFt bu\u1ED9c:
1. D\xF2ng 1 \u2014 TI\xCAU \u0110\u1EC0 IN HOA (Hook Headline): \u0111\xFAng M\u1ED8T c\xE2u 8\u201314 t\u1EEB, VI\u1EBET IN HOA TO\xC0N B\u1ED8, m\u1EDF \u0111\u1EA7u b\u1EB1ng M\u1ED8T icon n\u1ED5i b\u1EADt (\u{1F525}, \u26A0\uFE0F, \u{1F4A1} ho\u1EB7c \u{1F4CA}) \u0111\xE1nh th\u1EB3ng v\xE0o con s\u1ED1 ho\u1EB7c n\u1ED7i \u0111au m\u1EA5t ti\u1EC1n. Sau d\xF2ng ti\xEAu \u0111\u1EC1 l\xE0 M\u1ED8T d\xF2ng tr\u1ED1ng.
2. \u0110o\u1EA1n m\u1EDF b\xE0i (2\u20133 c\xE2u): d\u1EABn d\u1EAFt th\u1EF1c t\u1EBF t\u1EEB kinh nghi\u1EC7m \u0111\u1EE9ng b\u1EBFp v\xE0 qu\u1EA3n tr\u1ECB s\u1ED1 li\u1EC7u c\u1EE7a Ph\u1EDF Kim.
3. Th\xE2n b\xE0i: 3\u20134 g\u1EA1ch \u0111\u1EA7u d\xF2ng, m\u1ED7i d\xF2ng m\u1EDF \u0111\u1EA7u b\u1EB1ng M\u1ED8T icon ph\xF9 h\u1EE3p ng\u1EEF c\u1EA3nh (\u2705, \u{1F4CC}, \u{1F4B0}, \u{1F372}, \u23F1\uFE0F...) thay cho d\u1EA5u ch\u1EA5m tr\xF2n, n\xEAu r\xF5 \u0111\u1ECBnh l\u01B0\u1EE3ng v\xE0 c\xE1ch l\xE0m th\u1EF1c chi\u1EBFn.
4. Ch\u1EEF k\xFD th\u01B0\u01A1ng hi\u1EC7u: \u0111\xFAng M\u1ED8T d\xF2ng "${BRAND_SIGNATURE}" \u0111\u1EB7t ngay TR\u01AF\u1EDAC c\xE2u h\u1ECFi t\u01B0\u01A1ng t\xE1c.
5. C\xE2u h\u1ECFi t\u01B0\u01A1ng t\xE1c: \u0111\xFAng M\u1ED8T c\xE2u, m\u1EDF \u0111\u1EA7u b\u1EB1ng icon \u{1F4AC} ho\u1EB7c \u{1F447}, g\u1EE3i "anh/ch\u1ECB ch\u1EE7 qu\xE1n" ho\u1EB7c "anh em l\xE0m ngh\u1EC1" b\xECnh lu\u1EADn.
6. Sau c\xE2u h\u1ECFi c\xE1ch M\u1ED8T d\xF2ng tr\u1ED1ng, d\xF2ng CU\u1ED0I C\xD9NG l\xE0 4\u20135 hashtag, b\u1EAFt bu\u1ED9c c\xF3 #PhoKim v\xE0 c\xE1c tag ng\xE0nh nh\u01B0 ${DEFAULT_HASHTAGS} (\u0111\u01B0\u1EE3c \u0111\u1ED5i 1\u20132 tag cho kh\u1EDBp ch\u1EE7 \u0111\u1EC1).

R\xE0ng bu\u1ED9c b\u1EAFt bu\u1ED9c:
- \u0110\u1ED9 d\xE0i 200\u2013280 t\u1EEB.
- TUY\u1EC6T \u0110\u1ED0I KH\xD4NG ch\xE8n link, URL, t\xEAn mi\u1EC1n, s\u1ED1 \u0111i\u1EC7n tho\u1EA1i hay l\u1EDDi m\u1EDDi nh\u1EAFn tin v\xE0o b\xE0i.
- Kh\xF4ng d\xF9ng markdown "*" hay ti\xEAu \u0111\u1EC1 "#": k\xFD t\u1EF1 "#" CH\u1EC8 \u0111\u01B0\u1EE3c xu\u1EA5t hi\u1EC7n trong d\xF2ng hashtag cu\u1ED1i c\xF9ng. \u0110\u01B0\u1EE3c d\xF9ng emoji tho\u1EA3i m\xE1i.
- Ch\u1EC9 tr\u1EA3 v\u1EC1 n\u1ED9i dung b\xE0i \u0111\u0103ng, kh\xF4ng gi\u1EA3i th\xEDch, kh\xF4ng \u0111\u1EB7t trong ngo\u1EB7c k\xE9p.`;
}
__name(buildPrompt, "buildPrompt");
function postProcess(raw) {
  const cleaned = sanitizePostText(raw);
  const rawHashtags = cleaned.match(/#[^\s#]+/g) ?? [];
  const body = cleaned.replace(/^[ \t]*#\S+(?:[ \t]+#\S+)*[ \t]*$/gm, "").replace(/#[^\s#]+/g, "").replace(/[ \t]{2,}/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const withSignature = ensureBrandSignature(body);
  const hashtags = normalizeHashtags(rawHashtags.length > 0 ? rawHashtags.join(" ") : null);
  return `${withSignature}

${hashtags}`;
}
__name(postProcess, "postProcess");
function ensureBrandSignature(text) {
  const lines = text.split("\n");
  const signatureLine = /^\s*(?:✍️?\s*)?(?:[—–-]\s*)?Phở Kim\s*\|.*$/im;
  let hasSignature = false;
  for (let i = 0; i < lines.length; i++) {
    if (signatureLine.test(lines[i])) {
      lines[i] = BRAND_SIGNATURE;
      hasSignature = true;
      break;
    }
  }
  let lastIndex = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].trim()) {
      lastIndex = i;
      break;
    }
  }
  if (lastIndex >= 0) {
    const lastLine = lines[lastIndex].trim();
    if (lastLine.endsWith("?") && !/^(?:💬|👇)/u.test(lastLine)) {
      lines[lastIndex] = `\u{1F447} ${lastLine}`;
    }
  }
  const endsWithQuestion = lastIndex >= 0 && lines[lastIndex].trim().endsWith("?");
  const closingQuestion = "\u{1F447} Anh/ch\u1ECB ch\u1EE7 qu\xE1n \u0111ang v\u01B0\u1EDBng kh\xE2u n\xE0o nh\u1EA5t \u1EDF qu\xE1n m\xECnh?";
  const body = lines.join("\n").trim();
  if (hasSignature) {
    const withQuestion = endsWithQuestion ? body : `${body}

${closingQuestion}`;
    return withQuestion.replace(/\n{3,}/g, "\n\n").trim();
  }
  if (endsWithQuestion) {
    lines.splice(lastIndex, 0, BRAND_SIGNATURE, "");
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  return body ? `${body}

${BRAND_SIGNATURE}

${closingQuestion}` : `${BRAND_SIGNATURE}

${closingQuestion}`;
}
__name(ensureBrandSignature, "ensureBrandSignature");
function normalizeHashtags(raw) {
  const defaults = DEFAULT_HASHTAGS.split(" ");
  const tags = raw ? raw.match(/#[^\s#]+/g) ?? [] : [];
  const unique = [];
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
__name(normalizeHashtags, "normalizeHashtags");
function sanitizePostText(raw) {
  let text = raw.trim();
  text = text.replace(/^["'“”‘’]+/, "").replace(/["'“”‘’]+$/, "").trim();
  text = text.replace(/https?:\/\/\S+/gi, "").replace(/[ \t]+([.,!?;:])/g, "$1");
  text = text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/^#{1,6}[ \t]+/gm, "").replace(/^[ \t]*\*[ \t]+/gm, "\u2022 ").replace(/\*/g, "");
  text = text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return text;
}
__name(sanitizePostText, "sanitizePostText");
function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}
__name(countWords, "countWords");
async function postPhoto(env, imageUrl, caption) {
  return graphPost(
    `${encodeURIComponent(env.FB_PAGE_ID)}/photos`,
    new URLSearchParams({
      url: imageUrl,
      caption,
      access_token: env.FB_PAGE_ACCESS_TOKEN
    }),
    FB_TIMEOUT_MS
  );
}
__name(postPhoto, "postPhoto");
async function postLandingPageComment(env, postId) {
  const message = buildLandingPageComment(env.LANDING_PAGE_URL);
  const data = await graphPost(
    `${encodeURIComponent(postId)}/comments`,
    new URLSearchParams({ message, access_token: env.FB_PAGE_ACCESS_TOKEN }),
    FB_TIMEOUT_MS
  );
  if (!data.id) {
    throw new Error("Facebook kh\xF4ng tr\u1EA3 v\u1EC1 id b\xECnh lu\u1EADn.");
  }
  return data.id;
}
__name(postLandingPageComment, "postLandingPageComment");
async function graphPost(path, params, timeoutMs) {
  const res = await fetchWithTimeout(
    `${GRAPH_BASE}/${path}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString()
    },
    timeoutMs
  );
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.error) {
    const err = data?.error;
    const codeText = err?.code ? ` (code ${err.code}${err.error_subcode ? `/${err.error_subcode}` : ""})` : "";
    throw new Error(
      `Facebook API l\u1ED7i HTTP ${res.status}${codeText}: ${err?.message ?? "kh\xF4ng r\xF5 nguy\xEAn nh\xE2n"}`
    );
  }
  if (!data) {
    throw new Error("Facebook tr\u1EA3 v\u1EC1 d\u1EEF li\u1EC7u r\u1ED7ng.");
  }
  return data;
}
__name(graphPost, "graphPost");
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
        return json(200, {
          ok: true,
          worker: "pho-fb-autopilot",
          topicsTotal: TOPICS.length,
          schedule: "00:30 UTC h\u1EB1ng ng\xE0y (07:30 gi\u1EDD Vi\u1EC7t Nam)",
          endpoints: {
            "POST /trigger": "\u0110\u0103ng ngay 1 b\xE0i ng\u1EABu nhi\xEAn (y\xEAu c\u1EA7u Bearer ADMIN_TRIGGER_SECRET)",
            "POST /trigger?topicId=...": "\u0110\u0103ng \u0111\xFAng 1 ch\u1EE7 \u0111\u1EC1 ch\u1EC9 \u0111\u1ECBnh, k\u1EC3 c\u1EA3 b\xE0i \u0111\xE3 \u0111\u0103ng l\u1EA1i",
            "GET /status": "Xem ti\u1EBFn \u0111\u1ED9 30 ch\u1EE7 \u0111\u1EC1 + b\xE0i g\u1EA7n \u0111\xE2y (y\xEAu c\u1EA7u Bearer)",
            "POST /admin/forget-topic?topicId=...": "B\u1ECF 1 ch\u1EE7 \u0111\u1EC1 kh\u1ECFi danh s\xE1ch \u0111\xE3 \u0111\u0103ng \u0111\u1EC3 \u0111\u0103ng l\u1EA1i (y\xEAu c\u1EA7u Bearer)"
          }
        });
      }
      if (request.method === "POST" && url.pathname === "/trigger") {
        if (!isAuthorized(request, env)) {
          return json(401, { ok: false, error: "unauthorized" });
        }
        const topicId = url.searchParams.get("topicId")?.trim() || void 0;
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
        return json(200, { ok: true, ...await forgetPostedTopic(env, topicId) });
      }
      if (request.method === "GET" && url.pathname === "/status") {
        if (!isAuthorized(request, env)) {
          return json(401, { ok: false, error: "unauthorized" });
        }
        return json(200, await getStatus(env));
      }
      return json(404, { ok: false, error: "not_found" });
    } catch (err) {
      console.error("X\u1EED l\xFD request th\u1EA5t b\u1EA1i:", toErrorMessage(err));
      return json(500, { ok: false, error: toErrorMessage(err) });
    }
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(
      runAutoPost(env).then((result) => {
        console.log(
          "Cron \u0111\u0103ng b\xE0i th\xE0nh c\xF4ng:",
          JSON.stringify({
            topicId: result.topic.id,
            postId: result.postId,
            commentId: result.commentId,
            wordCount: result.wordCount
          })
        );
      }).catch((err) => {
        console.error("Cron \u0111\u0103ng b\xE0i th\u1EA5t b\u1EA1i:", toErrorMessage(err));
        throw err;
      })
    );
  }
};
function assertConfig(env) {
  const missing = [];
  if (!env.FB_POSTS_KV) missing.push("FB_POSTS_KV (KV binding)");
  if (!env.LANDING_PAGE_URL) missing.push("LANDING_PAGE_URL");
  if (!env.GEMINI_API_KEY) missing.push("GEMINI_API_KEY");
  if (!env.FB_PAGE_ID) missing.push("FB_PAGE_ID");
  if (!env.FB_PAGE_ACCESS_TOKEN) missing.push("FB_PAGE_ACCESS_TOKEN");
  if (missing.length > 0) {
    throw new Error(`Thi\u1EBFu c\u1EA5u h\xECnh: ${missing.join(", ")}`);
  }
}
__name(assertConfig, "assertConfig");
function isAuthorized(request, env) {
  if (!env.ADMIN_TRIGGER_SECRET) return false;
  const expected = `Bearer ${env.ADMIN_TRIGGER_SECRET}`;
  return timingSafeEqual(request.headers.get("Authorization") ?? "", expected);
}
__name(isAuthorized, "isAuthorized");
function timingSafeEqual(a, b) {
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
__name(timingSafeEqual, "timingSafeEqual");
function randomInt(maxExclusive) {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] % maxExclusive;
}
__name(randomInt, "randomInt");
function makePreview(text) {
  const oneLine = text.replace(/\s+/g, " ").trim();
  return oneLine.length > 160 ? `${oneLine.slice(0, 160)}\u2026` : oneLine;
}
__name(makePreview, "makePreview");
async function fetchWithTimeout(input, init, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error(`H\u1EBFt th\u1EDDi gian ch\u1EDD sau ${Math.round(timeoutMs / 1e3)} gi\xE2y.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
__name(fetchWithTimeout, "fetchWithTimeout");
function toErrorMessage(err) {
  return err instanceof Error ? err.message : String(err);
}
__name(toErrorMessage, "toErrorMessage");
function json(status, body) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
__name(json, "json");
export {
  BRAND_SIGNATURE,
  DEFAULT_HASHTAGS,
  index_default as default,
  getStatus,
  postProcess,
  runAutoPost
};
//# sourceMappingURL=index.js.map
