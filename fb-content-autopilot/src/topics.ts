/**
 * Kho 30 chủ đề thực chiến phủ đủ 6 chương của bộ Cẩm nang Mở & Vận hành Quán Phở.
 *
 * Mỗi chủ đề:
 *   - id:       khóa ổn định lưu vào KV (đổi id = coi như chủ đề mới, sẽ đăng lại).
 *   - title:    tiêu đề gửi cho Gemini làm đề bài.
 *   - chapter:  chương tương ứng trong cẩm nang (hiển thị ở /status).
 *   - brief:    dữ kiện thật (định lượng, ngưỡng, con số) để Gemini không bịa số.
 *   - imageUrl: ảnh JPEG fallback trên Landing Page — Graph API tải ổn định nhất.
 *
 * Lưu ý: ảnh phải là file .jpg công khai, dung lượng vừa phải; Graph API không
 * nhận WebP và tải ảnh từ URL nên trang phải trả 200 trực tiếp (không qua JS).
 */

export interface Topic {
  id: string;
  title: string;
  chapter: string;
  brief: string;
  imageUrl: string;
}

/** Thư mục ảnh đã nén sẵn trên Landing Page. */
export const IMAGE_BASE = "https://cam-nang-quan-pho.pages.dev/assets/optimized";

/** Ảnh JPEG fallback 1200–1400px — Facebook tải nhanh, không bị chặn định dạng. */
export const IMAGES = {
  /** Tô phở + iPad mở cẩm nang trong quán: ảnh chung, vận hành, ra tô, thương hiệu. */
  hero: `${IMAGE_BASE}/anh-1-hero-1200.jpg`,
  /** Bếp phở + bảng COGS trên tablet: tài chính, nguyên liệu, bếp, thất thoát. */
  cogs: `${IMAGE_BASE}/anh-2-cogs-1200.jpg`,
  /** Bảng định lượng 35.963đ và Food Cost 35,9%: bài toán giá vốn, dữ liệu, app. */
  spreadsheet: `${IMAGE_BASE}/anh-3-ipad-1200.jpg`,
  /** Lộ trình 6 bước mở quán: mặt bằng, thiết bị, marketing, khai trương. */
  roadmap: `${IMAGE_BASE}/anh-4-lo-trinh-1400.jpg`,
} as const;

const CHUONG_1 = "01 · Tài chính";
const CHUONG_2 = "02 · Mở quán & Mặt bằng";
const CHUONG_3 = "03 · Quy trình vận hành";
const CHUONG_4 = "04 · Nhân sự & Đào tạo";
const CHUONG_5 = "05 · Marketing & Khai trương";
const CHUONG_6 = "06 · Ứng dụng quản lý";

export const TOPICS: Topic[] = [
  // -------------------------------------------------------------------------
  // Chương 01 — Tài chính (5 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "food-cost-45k-vs-100k",
    title: "Bán tô phở 45.000đ mà giá vốn đã 35.963đ: tiền lãi đi đâu?",
    chapter: CHUONG_1,
    brief:
      "Giá vốn thực tế 35.963đ/tô (đã gồm hao hụt, gas, điện, nước) tương đương 79,9% giá bán 45.000đ. Cùng định lượng đó, nếu bán 100.000đ thì food cost 35,9% — nằm trong ngưỡng mục tiêu. Bài toán không phải bán đắt hơn bằng mọi giá, mà là chọn đúng định lượng, đúng giá bán và đúng tệp khách.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "bon-khoan-von-mo-quan",
    title: "4 khoản vốn phải tách riêng trước khi ký hợp đồng thuê quán",
    chapter: CHUONG_1,
    brief:
      "Tách rõ: tiền cọc, tiền trả trước, dự phòng CAPEX 5–10% và quỹ tiền mặt đủ 3 tháng chi phí cố định. Quán chết yểu thường không phải vì món dở mà vì dồn hết vốn vào sửa chữa, không còn tiền chịu 2–3 tháng đầu vắng khách.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "diem-hoa-von-lai-dong-gop",
    title: "Tính điểm hòa vốn theo lãi đóng góp, đừng tính theo lãi gộp",
    chapter: CHUONG_1,
    brief:
      "Lãi đóng góp mỗi tô = giá bán − giá vốn nguyên liệu − biến phí kênh (bao bì, phí sàn giao đồ ăn, khuyến mãi). Số tô hòa vốn mỗi ngày = chi phí cố định tháng ÷ lãi đóng góp bình quân ÷ số ngày bán. Giá bán trừ nguyên liệu chưa phải lợi nhuận.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "nguong-food-cost-35-38",
    title: "Vì sao ngưỡng food cost nên là 35–38%, không phải 30%?",
    chapter: CHUONG_1,
    brief:
      "Ngưỡng mục tiêu toàn menu 35–38% (bình quân có trọng số theo doanh số). Món chủ lực nhiều thịt như tái nạm được phép tới trần 42–45% để giữ khách, nhưng tuyệt đối không vượt trần. Đặt mục tiêu 30% cho mọi món sẽ dẫn tới cắt định lượng — khách ăn một lần rồi thôi.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "dong-tien-13-tuan-300-trieu",
    title: "Quyết định đầu tư 300 triệu: nhìn dòng tiền 13 tuần, đừng nhìn doanh thu",
    chapter: CHUONG_1,
    brief:
      "Dựng 3 kịch bản xấu – cơ sở – tốt cho 13 tuần đầu. Với giá bán bình quân 45.000đ/tô, giá vốn khoảng 18.000đ và biến phí kênh 3.000đ, phải tính số tô cần bán để bù 4,96 triệu đồng chi phí cố định mỗi tuần. Doanh thu đẹp trên giấy không trả được tiền chợ.",
    imageUrl: IMAGES.cogs,
  },

  // -------------------------------------------------------------------------
  // Chương 02 — Mở quán & Mặt bằng (5 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "loi-chon-mat-bang-vang-khach",
    title: "5 lỗi chọn mặt bằng khiến quán phở mở ra là vắng khách",
    chapter: CHUONG_2,
    brief:
      "Sai lầm phổ biến: ham mặt bằng rẻ trong hẻm sâu, không đếm lưu lượng khách thực tế, ngược chiều di chuyển buổi sáng, thiếu chỗ đậu xe, hợp đồng thuê không có điều khoản gia hạn. Phở là món ăn sáng nhanh — khách không vì ngon mà đi vòng 500m.",
    imageUrl: IMAGES.roadmap,
  },
  {
    id: "dieu-kien-tien-quyet-truoc-khi-thue",
    title: "Điều kiện tiên quyết phải kiểm tra trước khi đặt cọc mặt bằng",
    chapter: CHUONG_2,
    brief:
      "Kiểm tra: pháp lý sử dụng đất, khả năng đăng ký kinh doanh tại địa chỉ, công suất điện (bếp điện, nồi 6kW), đường cấp thoát nước, giới hạn giờ mở cửa và tiếng ồn. Ký cọc rồi mới phát hiện không đủ điện là mất luôn tiền cọc.",
    imageUrl: IMAGES.roadmap,
  },
  {
    id: "thiet-bi-mua-moi-hay-thanh-ly",
    title: "Thiết bị nào nên mua mới, thiết bị nào mua thanh lý cho quán phở?",
    chapter: CHUONG_2,
    brief:
      "Nồi ninh, bàn sơ chế inox, tủ mát nên mua mới hoặc hàng lý lịch rõ ràng vì ảnh hưởng vệ sinh và độ bền. Bàn ghế, kệ trưng bày, thiết bị phụ có thể mua thanh lý. Nguyên tắc: thiết bị tiếp xúc trực tiếp thực phẩm là nơi không nên tiết kiệm.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "thiet-ke-bep-mot-chieu",
    title: "Thiết kế bếp 1 chiều: tiết kiệm nhân công, chặn nhiễm chéo",
    chapter: CHUONG_2,
    brief:
      "Bố trí theo một chiều: nhận hàng → sơ chế → nấu/ninh → ra tô → rửa → thoát rác, không cho luồng bẩn cắt ngang luồng sạch. Bếp 1 chiều giúp 1 người làm được việc của 2 người giờ cao điểm và giảm rủi ro an toàn thực phẩm.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "nhuong-quyen-hay-tu-lam",
    title: "Nhượng quyền hay tự xây thương hiệu: chọn theo năng lực nào?",
    chapter: CHUONG_2,
    brief:
      "Nhượng quyền đổi tiền lấy hệ thống có sẵn: công thức, nhận diện, quy trình — phù hợp người mới, ít thời gian, nhưng bị ràng buộc phí và định lượng. Tự làm rẻ hơn nhưng phải tự xây công thức và thử sai. Người mới nên cân nhắc kỹ dòng tiền 6 tháng đầu trước khi chọn.",
    imageUrl: IMAGES.roadmap,
  },

  // -------------------------------------------------------------------------
  // Chương 03 — Quy trình vận hành (13 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "nuoc-dung-bi-duc",
    title: "Nước dùng bị đục: nguyên nhân và cách xử lý ngay trong ca",
    chapter: CHUONG_3,
    brief:
      "Đục thường do ninh sôi sùng sục, không vớt bọt đợt đầu, xương không chần rửa sạch hoặc châm nước lạnh khi nồi đang sôi. Cách chạy đúng: chần rửa xương trước, vớt sạch bọt ngay khi nổi, duy trì mặt nước sôi lăn tăn suốt quá trình ninh.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "nuoc-dung-bi-chua",
    title: "Nước dùng bị chua: xử lý trong ca và phòng ngừa từ mẻ sau",
    chapter: CHUONG_3,
    brief:
      "Nguyên nhân: ninh quá lâu không vớt xác, thảo mộc thả trực tiếp vào nồi rồi ngâm quá lâu, để nước dùng ấm qua đêm. Phòng ngừa: dùng hộp inox lưới cho quế – hồi – thảo quả, nhấc ra sau khoảng 45 phút; bảo quản lạnh đúng cách, không giữ nồi ấm qua đêm.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "dinh-luong-xuong-me-100l",
    title: "Định lượng xương cho mẻ 100L: 20kg xương bò + 5kg xương heo",
    chapter: CHUONG_3,
    brief:
      "Mẻ chuẩn 100L dùng tổng 25kg xương (20kg bò + 5kg heo), tỷ lệ xác xương thu hồi vật lý khoảng 0,45. Cân xương trước và sau ninh để phát hiện hao hụt bất thường; chênh lệch lớn là dấu hiệu mua thiếu cân hoặc thất thoát trong kho.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "thao-moc-hop-inox-45-phut",
    title: "Quế, thảo quả, hoa hồi: cho vào hộp inox và nhấc ra sau 45 phút",
    chapter: CHUONG_3,
    brief:
      "Định lượng mẻ dầu hương vị 5L: quế 100g, thảo quả 70g, hoa hồi 70g, gừng 1,5kg, hành tím 900g, tỏi 200g. Toàn bộ thảo mộc cho vào hộp inox lưới nhúng trong nồi, không thả trực tiếp; nhấc hộp ra sau khoảng 45 phút để nước thanh, không nồng hay đắng mùi quế hồi.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "ninh-xuong-20-tieng",
    title: "Ninh xương 20 tiếng: duy trì sôi liu riu và châm nước sôi",
    chapter: CHUONG_3,
    brief:
      "Ninh khoảng 20 tiếng với mặt nước sôi lăn tăn, không sôi sùng sục; cạn dưới xương thì châm bù bằng nước sôi, tuyệt đối không châm nước lạnh. Nồi điện 100L công suất 6kW — phải tính điện năng vào giá vốn chứ không coi là chi phí phụ.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "luoc-nam-gau-lam-nguoi-fda",
    title: "Luộc nạm/gầu 2,5–3 giờ và làm nguội nhanh theo chuẩn FDA",
    chapter: CHUONG_3,
    brief:
      "Cho thịt vào ngay sau khi vớt sạch bọt đợt đầu, luộc 2,5–3 giờ đến chín mềm rồi vớt, không cộng vào 20 giờ ninh. Làm nguội nhanh: khay nông ≤5cm, từ 57°C xuống 21°C trong ≤2 giờ, xuống ≤5°C tổng cộng ≤6 giờ. Làm nguội chậm là ổ vi khuẩn.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "chon-banh-pho",
    title: "Chọn bánh phở: dẻo, dai, không bở khi gặp nước sôi",
    chapter: CHUONG_3,
    brief:
      "Bánh phở đạt chuẩn phải dẻo, đàn hồi nhẹ, không bở nát khi trần nước sôi. Trước khi nhập cả lô, trần thử một nắm và kiểm tra độ dai, mùi chua, màu sắc. Bánh bở làm tô phở nát ngay khi chan nước — khách đánh giá cả quán qua một tô.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "chon-thit-tai-nam-gau",
    title: "Chuẩn cảm quan chọn thịt tái, nạm, gầu trước khi nhận hàng",
    chapter: CHUONG_3,
    brief:
      "Thớ thịt nhỏ mịn, ấn nhẹ có độ đàn hồi tốt, bề mặt khô ráo, không nhớt, không rỉ nước bất thường, màu sắc và mùi phải đạt. Người nhận hàng có quyền từ chối cả lô nếu sai chuẩn — không nhận vì nể quan hệ rồi bán cho khách.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "kiem-soat-that-thoat-cuoi-ca",
    title: "Bảng kiểm soát thất thoát thịt/bánh phở cuối ca",
    chapter: CHUONG_3,
    brief:
      "Cuối ca cân đối chiếu: số nhập đầu ca − số bán theo hóa đơn − tồn thực tế. Lệch quá ngưỡng cho phép phải ghi biên bản ngay trong ca, không để sang hôm sau. Thất thoát nhỏ mỗi ngày cộng lại lớn hơn cả tiền điện một tháng.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "he-so-thu-hoi-yield-factor",
    title: "Hệ số thu hồi sau sơ chế: cân trước và cân sau luộc",
    chapter: CHUONG_3,
    brief:
      "yield_factor = khối lượng thu hồi ÷ khối lượng mua vào. Mỗi lô thịt phải có biểu mẫu cân trước/sau luộc để tính đúng giá vốn thực. Dùng hệ số chung cho mọi lô là cách tự lừa mình về food cost: lô hao nhiều sẽ đội giá vốn mà không ai thấy.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "bao-quan-thit-chin-48h",
    title: "Bảo quản thịt chín: ngăn đông mềm −1 đến −3°C, tối đa 48 giờ",
    chapter: CHUONG_3,
    brief:
      "Thịt chín chia túi/hộp, dán nhãn giờ và ngày. Ngăn đông mềm −1°C đến −3°C chỉ giữ tối đa 48 giờ, bán hôm sau; muốn để lâu phải cấp đông ≤−18°C. Thịt để quá 48h trong ngăn mát vẫn có thể hỏng dù chưa có mùi rõ rệt.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "so-che-xuong-3-buoc",
    title: "Sơ chế xương 3 bước: khử mùi, chần rửa, nướng 200–230°C",
    chapter: CHUONG_3,
    brief:
      "Bước 1: chà muối + rượu trắng hoặc ngâm nước vỏ chanh 15–20 phút. Bước 2: chần qua nước sôi rồi rửa sạch. Bước 3: nướng 200–230°C trong 15–20 phút tới cháy xém, chảy mỡ thừa. Bỏ bước nào cũng làm nước dùng mất độ trong hoặc bị hôi.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "ra-to-chuan-60g-tai-40g-chin",
    title: "Ra tô chuẩn: 60g tái + 40g chín và thứ tự xếp tô",
    chapter: CHUONG_3,
    brief:
      "Định lượng chuẩn mỗi tô: 60g thịt tái + 40g thịt chín. Trần bánh vừa chín tới, xếp thịt, rắc hành ngò rồi chan nước dùng nóng. Sai định lượng vài gram mỗi tô là thất thoát không thấy trên sổ — và cũng là lý do tô hôm nay ngon, hôm sau nhạt.",
    imageUrl: IMAGES.hero,
  },

  // -------------------------------------------------------------------------
  // Chương 04 — Nhân sự & Đào tạo (2 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "tuyen-dung-dao-tao-7-ngay",
    title: "Tuyển và đào tạo nhân viên phở: lộ trình thực chiến 7 ngày",
    chapter: CHUONG_4,
    brief:
      "Tuyển theo tiêu chí chịu được ca sớm và chịu áp lực giờ cao điểm. Đào tạo 7 ngày theo thứ tự: vệ sinh và an toàn thực phẩm → sơ chế xương → trần bánh, ra tô → pha nước chấm, chuẩn bị rau → đóng ca, kiểm kho. Mỗi ngày có checklist đánh giá để người mới biết mình đạt hay chưa.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "cham-cong-theo-ca",
    title: "Chấm công theo ca vận hành: chặn thất thoát giờ công",
    chapter: CHUONG_4,
    brief:
      "Gắn chấm công với đầu việc từng ca: mở quán, cao điểm sáng, dọn trưa, đóng quán. Đối chiếu giờ công với số tô bán ra để phát hiện dư người hoặc thiếu người. Trả lương theo giờ mà không có đầu việc rõ ràng là mở cửa cho cả thất thoát tiền và thất thoát chất lượng.",
    imageUrl: IMAGES.roadmap,
  },

  // -------------------------------------------------------------------------
  // Chương 05 — Marketing & Khai trương (4 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "chon-gio-ban-hang",
    title: "Chọn giờ bán hàng: chỉ bán buổi sáng hay bán cả ngày?",
    chapter: CHUONG_5,
    brief:
      "Quyết định theo lưu lượng khách thực đo tại mặt bằng, không theo cảm tính. Bán cả ngày cần thêm ca, thêm chi phí cố định và điểm hòa vốn cao hơn nhiều so với ca sáng. Nhiều quán mới mở 6h–22h trong khi 80% doanh thu đến trước 10h — mở thêm giờ chỉ đốt điện và lương.",
    imageUrl: IMAGES.roadmap,
  },
  {
    id: "thiet-ke-menu-dinh-gia",
    title: "Thiết kế menu và định giá: nguyên tắc chọn món chủ lực",
    chapter: CHUONG_5,
    brief:
      "Chọn 1–2 món chủ lực nhiều thịt (tái nạm, tái đặc biệt) để kéo khách, được phép tới trần food cost 42–45%; các món còn lại giữ 35–38%. Giá bán tính ngược từ giá vốn cộng biến phí kênh, không đoán theo quán bên cạnh. Menu càng dài, bếp càng chậm và hao hụt càng khó kiểm.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "ban-online-offline-phi-san",
    title: "Bán online – offline: phí sàn ăn thẳng vào biên lợi nhuận",
    chapter: CHUONG_5,
    brief:
      "Biến phí kênh gồm bao bì, phí sàn giao đồ ăn và khuyến mãi. Phải trừ các khoản này khỏi lãi đóng góp trước khi tính điểm hòa vốn. Bán qua app doanh thu tăng nhưng lãi mỗi tô có thể giảm một nửa — nhìn doanh thu để quyết định là bẫy phổ biến.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "chua-co-thuong-hieu",
    title: "Chưa có thương hiệu: làm gì trước ngày khai trương?",
    chapter: CHUONG_5,
    brief:
      "Chốt tên quán, bộ nhận diện tối thiểu (bảng hiệu, menu, màu chủ đạo), chụp ảnh món thật đẹp, đặt lịch đăng bài đều trước khai trương 2 tuần. Khách nhớ quán vì món ăn ổn định và vị trí dễ tìm chứ không vì logo đẹp. Đừng đợi có thương hiệu mới bắt đầu bán.",
    imageUrl: IMAGES.roadmap,
  },

  // -------------------------------------------------------------------------
  // Chương 06 — Ứng dụng quản lý (1 chủ đề)
  // -------------------------------------------------------------------------
  {
    id: "chuan-hoa-du-lieu-6-bang",
    title: "Chuẩn hóa dữ liệu để chuyển thành app: 6 bảng cốt lõi",
    chapter: CHUONG_6,
    brief:
      "Bảng nguyên liệu cần đủ trường: name, unit, qty_raw, price_per_unit, yield_factor, qty_net, cost. Kèm các bảng công thức, giá vốn, hòa vốn, ca làm và thất thoát. Dữ liệu có trường rõ ràng thì app mới tính đúng; ghi chú tay rải rác trong sổ là lý do mọi phần mềm nhập vào đều ra số sai.",
    imageUrl: IMAGES.spreadsheet,
  },

  {
    id: "tinh-diem-hoa-von-theo-ngay",
    title: "Cách tính điểm hòa vốn theo ngày: Quán phở phải bán bao nhiêu tô mới không lỗ?",
    chapter: "Chương 1: Mô hình tài chính & Điểm hòa vốn",
    brief:
      "Công thức quy đổi định phí tháng (mặt bằng, lương cứng, điện nước, khấu hao) chia cho 30 ngày, rồi chia cho lãi gộp trên mỗi tô (giá bán trừ COGS 35-42%). Ví dụ: định phí 3,6 triệu/ngày, bán 50k/tô, COGS 20k (lãi gộp 30k) thì điểm hòa vốn là 120 tô/ngày. Dưới ngưỡng này là ăn vào vốn lưu động.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "quy-du-phong-van-hanh-3-thang",
    title: "Đừng dồn 100% vốn vào sửa quán: Quy tắc giữ quỹ dự phòng vận hành 90 ngày",
    chapter: "Chương 1: Mô hình tài chính & Điểm hòa vốn",
    brief:
      "Phân bổ vốn chuẩn khi mở quán thời kỳ thắt chặt: tối đa 60-65% cho thuê nhà, cọc và trang thiết bị; giữ lại 35-40% tiền mặt làm quỹ dự phòng bù lỗ 3 tháng đầu khi khách chưa ổn định. Quán đóng cửa sớm thường vì cạn tiền mặt thanh toán tiền thịt hàng ngày chứ không phải vì phở dở.",
    imageUrl: IMAGES.roadmap,
  },
  {
    id: "dam-phan-giam-gia-thue-mat-bang",
    title: "Cách đàm phán giãn hoặc giảm tiền thuê mặt bằng mùa vắng khách bằng số liệu",
    chapter: "Chương 2: Mặt bằng & Thiết lập quán",
    brief:
      "Giữ chi phí mặt bằng dưới 12-15% doanh thu mục tiêu. Khi thị trường trầm lắng, không xin giảm cảm tính mà trình bày bảng kê doanh thu 60 ngày gần nhất và đề xuất 3 phương án: giảm 15-20% trong 3-6 tháng, chuyển từ đóng 6 tháng sang đóng từng tháng, hoặc giãn thời gian cấn trừ tiền cọc.",
    imageUrl: IMAGES.roadmap,
  },
  {
    id: "kiem-soat-hao-hut-thit-bo-xuong",
    title: "Chặn lỗ hổng 5-10% tiền thịt mỗi ngày: Quy trình cân đối soát 3 thời điểm",
    chapter: "Chương 3: Quy trình vận hành & Kiểm soát chất lượng",
    brief:
      "Thịt bò là khoản chiếm tỷ trọng lớn nhất trong giá vốn. Bắt buộc cân ghi sổ 3 lần: (1) khi nhận hàng tươi từ nhà cung cấp, (2) sau khi lọc gân/luộc chín làm nguội (đối chiếu hệ số thu hồi yield factor chuẩn), và (3) cân thịt tồn cuối ca đối chiếu với số tô bán ra trên POS.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "toi-uu-chi-phi-nhien-lieu-ninh-xuong",
    title: "Nồi phở điện hay bếp gas tiết kiệm hơn khi ninh xương 18-20 tiếng?",
    chapter: "Chương 3: Quy trình vận hành & Kiểm soát chất lượng",
    brief:
      "So sánh chi phí năng lượng thực tế cho bộ 3 nồi (trần, nước dùng, ninh xương 100L): nồi điện có rơ-le tự ngắt duy trì chế độ ủ liu riu sau khi sôi giúp tiết kiệm 20-30% chi phí so với đun gas liên tục, đồng thời giảm thất thoát nhiệt và dễ kiểm soát định mức kWh từng ngày.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "dat-hang-ton-kho-theo-par-level",
    title: "Đặt hàng nguyên liệu theo mức Par-level: Không để cuối ngày đổ bỏ bánh phở, rau thơm",
    chapter: "Chương 3: Quy trình vận hành & Kiểm soát chất lượng",
    brief:
      "Tách định mức nhập hàng theo 2 nhóm ngày: thứ 2-thứ 5 (lượng khách nền) và thứ 6-Chủ nhật (tăng 20-30%). Bánh phở tươi và rau gia vị chỉ nhập đủ bán trong ngày với biên dự phòng tối đa 8-10%, tránh tâm lý nhập dư gây hỏng cuối ca làm đội COGS thêm 3-5%.",
    imageUrl: IMAGES.cogs,
  },
  {
    id: "tang-gia-tri-don-hang-bang-mon-them",
    title: "Không tăng giá tô phở vẫn tăng lãi: Cách bán kèm quẩy, trứng chần, thịt thêm",
    chapter: "Chương 5: Marketing, Định giá & Mở rộng",
    brief:
      "Khách hàng rất nhạy cảm nếu tăng giá tô phở cơ bản từ 45k lên 50k, nhưng sẵn sàng gọi thêm quẩy (5-10k), trứng chần (8-10k) hoặc đĩa thịt thêm (25-35k). Các món phụ này có biên lãi gộp 60-70% và không tốn thêm mặt bằng hay nhân sự nấu.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "tinh-gia-ban-tren-app-giao-do-an",
    title: "Bẫy doanh thu ảo trên App giao đồ ăn: Công thức định giá để không lỗ phí sàn",
    chapter: "Chương 5: Marketing, Định giá & Mở rộng",
    brief:
      "Chiết khấu sàn giao đồ ăn cộng phí marketing thường chiếm 22-28% giá trị đơn. Nếu giữ nguyên giá bán tại quán (COGS 40%), chủ quán chỉ còn lại 32% để trả lương, mặt bằng và bao bì mang đi. Phải tách menu riêng trên app với giá cao hơn 15-20% hoặc thiết kế combo độc quyền.",
    imageUrl: IMAGES.spreadsheet,
  },
  {
    id: "sap-xep-ca-gay-giam-quy-luong",
    title: "Sắp xếp ca gãy theo khung giờ vàng để giữ quỹ lương dưới 18% doanh thu",
    chapter: "Chương 4: Nhân sự & Đào tạo",
    brief:
      "Quán phở dồn 70-80% lượng khách vào khung 06:30-09:30 sáng và 11:30-13:30 trưa. Thay vì thuê toàn bộ nhân viên full-time ngồi rảnh buổi chiều, chỉ giữ 1-2 người nòng cốt trực bếp và bổ sung nhân sự bán thời gian (part-time) theo ca gãy 4 tiếng giờ cao điểm.",
    imageUrl: IMAGES.hero,
  },
  {
    id: "5-dau-hieu-quan-sap-mat-thanh-khoan",
    title: "5 dấu hiệu cảnh báo sớm quán phở đang lỗ ngầm trước khi cạn sạch vốn",
    chapter: "Chương 6: Chuẩn hóa dữ liệu & Quản trị rủi ro",
    brief:
      "Nhận diện sớm từ tháng thứ 2: (1) phải lấy tiền bán hàng hôm nay để trả nợ tiền thịt hôm qua, (2) COGS vượt quá 43% doanh thu, (3) khách quay lại lần 2 dưới 30%, (4) lượng hàng hủy cuối ngày vượt 5%, và (5) chủ quán tự làm mọi việc nhưng không trích lương cho chính mình.",
    imageUrl: IMAGES.spreadsheet,
  },
];
