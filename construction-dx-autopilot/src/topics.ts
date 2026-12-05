  export interface Topic {
  id: string;
  title: string;
  chapter: string;
  brief: string;
  imageUrl: string;
}

const IMAGES = {
  contractor: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80",
  pmo: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
  investor: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
  servicedApt: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
};

export const TOPICS: Topic[] = [
  // =========================================================================
  // TRỤ CỘT 1: QUẢN TRỊ TỔNG THẦU & NHÀ THẦU THÀNH VIÊN (10 CHỦ ĐỀ)
  // =========================================================================
  {
    id: "giao-khoan-noi-bo-tong-thau-thanh-vien",
    title: "Giao khoán nội bộ giữa Công ty mẹ (CĐT) và Nhà thầu thành viên: Tránh bẫy ỷ lại và đội chi phí",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Thiết lập cơ chế giao khoán minh bạch theo từng gói thầu giữa Tập đoàn BĐS (CĐT) và công ty xây dựng thành viên: tách bạch định mức chi phí trực tiếp, chi phí quản lý chung (overhead 5-8%) và tỷ lệ lợi nhuận định mức. Ràng buộc thưởng phạt tiến độ - chất lượng ngang bằng nhà thầu độc lập để tạo động lực tự chủ.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "kiem-soat-hao-hut-vat-tu-cong-truong",
    title: "Chặn thất thoát 3-7% vật tư tại công trường bằng quy trình đối soát định mức 3 lớp",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "So sánh khối lượng vật tư thực xuất kho với định mức thiết kế (BOQ) và khối lượng nghiệm thu thực tế theo từng tuần cho thép, bê tông thương phẩm, gạch xây và vật tư MEP. Thiết lập ngưỡng cảnh báo hao hụt cho phép (ví dụ thép 1.5-2%, bê tông 2-3%) để quy trách nhiệm trực tiếp tới Ban chỉ huy công trường.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "so-hoa-nhat-ky-thi-cong-nghiem-thu",
    title: "Số hóa nhật ký thi công và nghiệm thu nội bộ: Chấm dứt cảnh thất lạc hồ sơ khi quyết toán",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Chuyển dịch từ sổ nhật ký viết tay và ảnh gửi rời rạc trên Zalo sang biểu mẫu số hóa chuẩn: gắn thẻ vị trí (tầng/trục), thời gian thực, biên bản nghiệm thu nội bộ và danh sách lỗi (punch-list) trước khi mời Tư vấn giám sát nghiệm thu.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "quan-tri-dong-tien-theo-cong-trinh",
    title: "Trúng nhiều gói thầu lớn nhưng vẫn thiếu tiền mặt: Bài toán quản trị dòng tiền theo từng dự án",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Tách bạch dòng tiền thu - chi của từng công trình thay vì gộp chung vào một quỹ công ty dẫn đến lấy dự án sau bù lỗ dự án trước. Lập biểu đồ dòng tiền (Project Cashflow) đối chiếu tiến độ giải ngân của CĐT với lịch thanh toán cho tổ đội, nhà cung cấp vật tư.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "danh-gia-phan-loai-nha-thau-phu-to-doi",
    title: "Bộ tiêu chí chấm điểm và phân loại Nhà thầu phụ / Tổ đội thi công sau mỗi dự án",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Xây dựng thang điểm 100 đánh giá tổ đội nhân công và nhà thầu phụ dựa trên 4 nhóm chỉ số: tuân thủ tiến độ (35%), chất lượng nghiệm thu lần đầu (30%), an toàn lao động & vệ sinh (20%), và năng lực tài chính / phối hợp hồ sơ (15%) để phân hạng ưu tiên giao thầu.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "kiem-soat-chi-phi-may-thi-cong-thiet-bi",
    title: "Quản trị chi phí máy thi công và thiết bị: Khi nào nên đầu tư mua sắm, khi nào nên thuê ngoài?",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Phân tích điểm hòa vốn sử dụng thiết bị (cẩu tháp, vận thăng, cốp pha nhôm, giàn giáo) dựa trên hệ số huy động máy thực tế trong năm. Quy trình nhật trình ca máy và bảo dưỡng định kỳ tránh dừng máy đột xuất làm gãy tiến độ đường găng.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "xu-ly-phat-sinh-ngoai-hop-dong-nha-thau",
    title: "Quy trình lập hồ sơ phát sinh (Variation Order) cho nhà thầu để không bị cắt giảm khi quyết toán",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Nguyên tắc vàng 48 giờ: phát hành thông báo phát sinh bằng văn bản ngay khi có chỉ thị thay đổi từ CĐT/TVGS, chốt xác nhận khối lượng hiện trường trước khi che khuất và tách riêng bảng tính đơn giá phát sinh thay vì dồn lại đến cuối công trình.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "chuyen-doi-so-phong-ke-hoach-ky-thuat",
    title: "Lộ trình chuyển đổi số phòng Kế hoạch - Kỹ thuật Tổng thầu trong 90 ngày không gây sốc nhân sự",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Triển khai theo 3 giai đoạn: Tháng 1 chuẩn hóa danh mục công việc (WBS) và biểu mẫu Excel dùng chung; Tháng 2 đưa dữ liệu tiến độ, khối lượng và vật tư lên hệ thống quản lý tập trung; Tháng 3 tự động hóa báo cáo lãi gộp công trình theo tuần.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "quan-tri-rui-ro-an-toan-lao-dong",
    title: "Chi phí ẩn khi công trường bị đình chỉ vì mất an toàn: Checklist kiểm soát đầu ca 15 phút",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Một ngày dừng thi công do sự cố an toàn gây thiệt hại cả định phí nhân sự, máy móc lẫn phạt tiến độ. Thiết lập quy trình Toolbox Meeting đầu giờ sáng, kiểm soát giấy phép làm việc trên cao/hàn cắt và nhật ký giám sát HSE số hóa.",
    imageUrl: IMAGES.contractor,
  },
  {
    id: "co-cau-thuong-phat-kpi-ban-chi-huy",
    title: "Thiết kế cơ chế lương thưởng KPI cho Ban chỉ huy công trường gắn trực tiếp với biên lợi nhuận",
    chapter: "Mảng 1: Quản trị hoạt động Tổng thầu & Nhà thầu thành viên",
    brief:
      "Gắn thu nhập biến đổi của Chỉ huy trưởng và đội ngũ kỹ sư công trường vào 3 trụ cột định lượng: đạt mốc tiến độ đường găng (40%), kiểm soát giá thành dưới ngân sách giao khoán (40%), và tỷ lệ nghiệm thu đạt ngay lần đầu (20%).",
    imageUrl: IMAGES.contractor,
  },

  // =========================================================================
  // TRỤ CỘT 2: QUẢN LÝ DỰ ÁN — BQLDA CHỦ ĐẦU TƯ & TƯ VẤN QLDA (10 CHỦ ĐỀ)
  // =========================================================================
  {
    id: "phan-dinh-quyen-han-bqlda-va-tvqlda",
    title: "Phân định ranh giới quyền hạn giữa BQLDA Chủ đầu tư và Tư vấn QLDA bằng ma trận RACI",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Xử lý tình trạng chồng chéo trách nhiệm khiến mọi vướng mắc kỹ thuật tại công trường đều bị đẩy lên lãnh đạo cấp cao. Thiết lập ma trận RACI rõ ràng cho 5 nhóm việc: phê duyệt thiết kế, thay đổi khối lượng, gia hạn tiến độ, nghiệm thu chất lượng và xác nhận thanh toán.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "thiet-lap-moi-truong-du-lieu-chung-cde",
    title: "Xây dựng Môi trường dữ liệu chung (CDE): Chấm dứt thảm họa thi công nhầm bản vẽ cũ",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Tổ chức cấu trúc thư mục 4 trạng thái chuẩn (Work in Progress - Shared - Published - Archived) cùng quy tắc đặt tên file thống nhất cho bản vẽ, RFI và trình duyệt vật liệu. Đảm bảo công trường chỉ tiếp cận duy nhất bộ bản vẽ đã đóng dấu phát hành thi công.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "bao-cao-dieu-hanh-du-an-1-trang",
    title: "Báo cáo điều hành dự án 1 trang (Executive Dashboard) cho Lãnh đạo Tập đoàn",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Thay thế các tập báo cáo dài 40-50 trang toàn chữ bằng bảng điều khiển 1 trang tập trung vào 4 khối thông tin: tiến độ thực tế so với kế hoạch gốc (Baseline), giải ngân so với ngân sách, top 5 điểm nghẽn đang treo và đề xuất quyết định cụ thể cần phê duyệt.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "kiem-soat-xung-dot-thiet-ke-shopdrawing",
    title: "Kiểm soát xung đột thiết kế và Shopdrawing trước khi thi công để giảm 80% chi phí đục phá",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Quy trình chồng bản vẽ kiến trúc - kết cấu - cơ điện (MEP) trước khi triển khai ngoài hiện trường, đặc biệt tại các khu vực kỹ thuật phức tạp như tầng hầm, trục kỹ thuật và trần hành lang, kèm thời hạn phản hồi tối đa 5-7 ngày làm việc.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "quan-tri-rui-ro-phap-ly-chuan-bi-dau-tu",
    title: "Checklist rà soát pháp lý giai đoạn chuẩn bị đầu tư để dự án không bị ách tắc giữa chừng",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Đồng bộ tiến độ thẩm định thiết kế cơ sở, thẩm duyệt PCCC, đánh giá tác động môi trường (ĐTM) và giấy phép xây dựng theo đúng trình tự luật định, tránh tình trạng khởi công xong phải dừng chờ điều chỉnh hồ sơ pháp lý.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "dieu-phoi-cuoc-hop-giao-ban-cong-truong",
    title: "Tái cấu trúc cuộc họp giao ban công trường: Từ 3 tiếng tranh cãi xuống 45 phút chốt việc",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Áp dụng quy tắc họp dựa trên dữ liệu: gửi báo cáo cập nhật trước giờ họp 4 tiếng, trong cuộc họp chỉ rà soát các đầu việc chậm tiến độ hoặc vướng mắc liên bên, chốt rõ người chịu trách nhiệm (1 đầu mối duy nhất) và thời hạn hoàn thành.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "quan-ly-nghiem-thu-vat-lieu-dau-vao",
    title: "Quy trình kiểm soát trình duyệt mẫu vật liệu (Material Submittal) và thí nghiệm đầu vào",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Thiết lập bảng theo dõi thời gian đặt hàng dài hạn (Long-lead items như thang máy, máy phát điện, chiller, kính mặt dựng) ngược từ mốc hoàn thành để yêu cầu nhà thầu trình mẫu trước 60-90 ngày, ngăn chặn hàng sai quy cách vào công trường.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "ung-dung-bim-thuc-dung-cho-bqlda",
    title: "Ứng dụng BIM thực dụng cho BQLDA vừa và nhỏ: Tập trung vào bóc khối lượng và kiểm tra va chạm",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Không chạy theo các tiêu chuẩn BIM hàn lâm tốn kém khi nhân sự chưa sẵn sàng; bắt đầu bằng việc yêu cầu tư vấn thiết kế bàn giao mô hình 3D để BQLDA kiểm soát khối lượng BOQ chính xác và phát hiện xung đột đường ống trước khi thi công.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "kiem-soat-ngan-sach-du-phong-du-an",
    title: "Quy tắc quản trị Quỹ dự phòng dự án (Contingency Fund) để không đội tổng mức đầu tư",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Phân tách quỹ dự phòng khối lượng và quỹ dự phòng trượt giá; thiết lập hạn mức phê duyệt theo cấp độ (Giám đốc BQLDA, Phó TGĐ Xây dựng, Tổng Giám đốc) và bù trừ các khoản tiết kiệm từ đấu thầu trước khi trích dùng dự phòng.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "quy-trinh-ban-giao-sang-quan-ly-van-hanh",
    title: "Quy trình bàn giao công trình từ BQLDA sang Ban quản lý vận hành: Giảm thiểu khiếu nại cư dân",
    chapter: "Mảng 2: Quản lý Dự án (BQLDA Chủ đầu tư & Tư vấn QLDA)",
    brief:
      "Kích hoạt đội ngũ vận hành tham gia kiểm tra chạy thử hệ thống (Testing & Commissioning) trước ngày bàn giao 60 ngày, chuẩn hóa bộ hồ sơ hoàn công số, hướng dẫn vận hành thiết bị (O&M Manual) và quy trình xử lý bảo hành 24/7.",
    imageUrl: IMAGES.pmo,
  },

  // =========================================================================
  // TRỤ CỘT 3: KHỐI XÂY DỰNG CHỦ ĐẦU TƯ — TIẾN ĐỘ, ĐẤU THẦU, THANH TOÁN (10 CHỦ ĐỀ)
  // =========================================================================
  {
    id: "chuan-hoa-quy-trinh-dau-thau-noi-bo",
    title: "Chuẩn hóa quy trình Đấu thầu của Chủ đầu tư: Loại bỏ bẫy chọn nhà thầu giá rẻ rồi bỏ cuộc",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Thiết lập hệ thống chấm điểm hai vòng độc lập: đánh giá năng lực kỹ thuật, biện pháp thi công và dòng tiền thực tế trước khi mở hồ sơ thương mại. Kiểm tra các đơn giá bỏ thầu thấp bất thường (dưới 80% dự toán) để ngăn ngừa rủi ro nhà thầu ngưng thi công giữa chừng.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "5-lo-hong-trong-ho-so-moi-thau-boq",
    title: "5 lỗ hổng kinh điển trong Hồ sơ mời thầu (HSMT) và BOQ khiến Chủ đầu tư bị đội vốn",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Rà soát sự thiếu đồng bộ giữa bản vẽ thiết kế, chỉ dẫn kỹ thuật (Specification) và tiên lượng mời thầu (BOQ); quy định rõ ranh giới công việc (Interface) giữa các gói thầu để tránh đùn đẩy trách nhiệm và phát sinh chi phí giao thoa.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "rut-ngan-thoi-gian-duyet-thanh-toan",
    title: "Số hóa luồng duyệt hồ sơ thanh toán: Rút ngắn từ 30 ngày xuống còn 7-10 ngày làm việc",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Loại bỏ quy trình ký giấy tuần tự qua 6-7 phòng ban với các bước kiểm tra khối lượng trùng lặp; thiết lập luồng duyệt song song trên nền tảng số kèm SLA (thời hạn xử lý tối đa 24-48h/bộ phận) để nhà thầu có dòng tiền đẩy nhanh tiến độ.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "quan-tri-tam-ung-va-bao-lanh-hop-dong",
    title: "Quản trị chặt chẽ tiền tạm ứng và chứng thư bảo lãnh hợp đồng bằng hệ thống cảnh báo tự động",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Thiết lập công thức thu hồi tạm ứng tự động qua từng kỳ thanh toán khối lượng hoàn thành để đảm bảo thu hồi đủ 100% khi đạt 80% giá trị hợp đồng, đồng thời cảnh báo trước 30 ngày các chứng thư bảo lãnh sắp hết hạn.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "kiem-soat-tien-do-theo-duong-gang-cpm",
    title: "Quản lý tiến độ theo đường găng (CPM): Tập trung nguồn lực vào 20% đầu việc quyết định dự án",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Phân tách tiến độ tổng thể (Master Schedule) thành tiến độ chi tiết 4 tuần cuốn chiếu (4-Week Lookahead). Theo dõi sát các công tác có dự trữ toàn phần bằng 0 (Total Float = 0) để tháo gỡ ngay mặt bằng, bản vẽ và vật tư.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "he-thong-canh-bao-som-cham-tien-do",
    title: "Thiết lập hệ thống cảnh báo sớm chậm tiến độ (Vàng - Đỏ) và quy trình lập biện pháp bù tiến độ",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Quy định ngưỡng báo động tự động: chậm 3-5% so với đường găng kích hoạt cảnh báo Vàng; chậm trên 5% kích hoạt cảnh báo Đỏ, buộc nhà thầu trình kế hoạch tăng ca, bổ sung mũi thi công và tổ chức nghiệm thu bù trong vòng 14 ngày.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "quyet-toan-hop-dong-xay-dung-cuon-chieu",
    title: "Quyết toán cuốn chiếu theo từng giai đoạn: Chấm dứt cảnh tồn đọng hồ sơ 2-3 năm sau bàn giao",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Thay vì chờ hoàn thành toàn bộ công trình mới đối chiếu khối lượng, tổ chức chốt dứt điểm khối lượng hoàn thành theo từng phân khu hoặc từng hạng mục (phần ngầm, phần thân, hoàn thiện) ngay trong quá trình thi công.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "xay-dung-thu-vien-don-gia-noi-bo-cdt",
    title: "Xây dựng Thư viện đơn giá và suất đầu tư nội bộ cho Khối Xây dựng Chủ đầu tư",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Tổng hợp dữ liệu giá trúng thầu thực tế từ các dự án đã triển khai của doanh nghiệp để tạo cơ sở dữ liệu đơn giá chuẩn theo từng loại hình công trình, giúp thẩm định nhanh dự toán và rút ngắn 50% thời gian đàm phán hợp đồng.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "dong-bo-khoi-xay-dung-va-kinh-doanh",
    title: "Đồng bộ nhịp độ giữa Khối Xây dựng và Khối Kinh doanh: Bảo vệ uy tín cam kết với khách hàng",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Gắn các mốc tiến độ kỹ thuật (cất nóc, hoàn thiện mặt ngoài, nhà mẫu, đủ điều kiện mở bán) với kế hoạch dòng tiền bán hàng và lịch bàn giao trên hợp đồng mua bán, tránh rủi ro phạt chậm bàn giao.",
    imageUrl: IMAGES.investor,
  },
  {
    id: "bo-chi-so-kpi-do-luong-khoi-xay-dung",
    title: "Bộ chỉ số KPI đánh giá hiệu quả vận hành của Khối Xây dựng Chủ đầu tư bằng số liệu thực",
    chapter: "Mảng 3: Khối Xây dựng Chủ đầu tư (Tiến độ – Đấu thầu – Thanh toán)",
    brief:
      "Đo lường năng lực thực thi của các ban chuyên môn qua 5 KPI cốt lõi: tỷ lệ gói thầu ký đúng kế hoạch, tỷ lệ tiết kiệm so với ngân sách duyệt, tỷ lệ phát sinh hợp đồng (<3-5%), thời gian xử lý thanh toán bình quân và tỷ lệ đạt tiến độ các mốc chính.",
    imageUrl: IMAGES.investor,
  },

  // =========================================================================
  // TRỤ CỘT 4: TƯ VẤN ĐẦU TƯ & QUẢN LÝ CĂN HỘ DỊCH VỤ / CHUNG CƯ MINI (10 CHỦ ĐỀ)
  // =========================================================================
  {
    id: "bai-toan-tai-chinh-dau-tu-can-ho-dich-vu",
    title: "Bài toán tài chính cho chủ đất làm Căn hộ dịch vụ: Tính đúng CAPEX, OPEX và thời gian hoàn vốn",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Phân tích cấu trúc dòng tiền thực tế trước khi xuống tiền xây dựng: tổng mức đầu tư xây dựng & nội thất (CAPEX), chi phí vận hành hằng tháng (OPEX chiếm 20-28% doanh thu), hệ số lấp đầy kỳ vọng (85-92%) và bài toán hoàn vốn chuẩn 6-8 năm.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "toi-uu-mat-bang-tang-dien-tich-khai-thac",
    title: "Tối ưu thiết kế mặt bằng để tăng 15-20% diện tích khai thác cho thuê trên lô đất phố",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Giải pháp bố trí lõi thang máy, cầu thang thoát hiểm, hành lang và giếng trời thông minh để tối đa hóa diện tích hữu dụng (NFA/GFA đạt 72-78%), thiết kế cơ cấu phòng Studio (22-28m2) và 1PN (35-42m2) khớp với nhu cầu thuê thực tế.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "tieu-chuan-pccc-bat-buoc-cho-can-ho-dich-vu",
    title: "Tiêu chuẩn PCCC bắt buộc cho nhà ở nhiều căn hộ hiện nay: Những hạng mục không được cắt giảm",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Cập nhật các yêu cầu an toàn PCCC cốt lõi ngay từ khâu thiết kế: buồng thang thoát nạn kín/lối thoát nạn thứ 2, cửa ngăn cháy căn hộ, hệ thống báo cháy địa chỉ, chữa cháy vách tường và giải pháp ngăn cháy khu vực để xe tầng 1.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "kiem-soat-suat-dau-tu-xay-dung-hoan-thien",
    title: "Kiểm soát suất đầu tư xây dựng Căn hộ dịch vụ: Tránh phát sinh vượt 25-30% ngân sách ban đầu",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Phân bổ ngân sách khoa học theo tỷ trọng chuẩn: phần thô & kết cấu (45-50%), cơ điện MEP & thang máy & PCCC (25-30%), hoàn thiện & nội thất rời (20-25%). Chốt bảng chủng loại vật tư chi tiết trước khi ký hợp đồng trọn gói.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "mo-hinh-hop-tac-quan-ly-cho-chu-dat",
    title: "Chủ đất có tài sản nhưng không có thời gian vận hành: Chọn mô hình hợp tác khai thác nào?",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "So sánh 3 phương án khai thác cho chủ đất: (1) thuê đơn vị quản lý vận hành chuyên nghiệp theo phí quản lý 8-12% doanh thu, (2) khoán thuê trọn gói cố định cho đơn vị thứ 3, và (3) hợp tác đầu tư phân chia lợi nhuận.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "chon-vat-lieu-thiet-bi-ben-bi-cho-thue",
    title: "Đầu tư vật liệu hoàn thiện và thiết bị bền bỉ: Bí quyết giảm 50% chi phí bảo trì 5 năm đầu",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Ưu tiên ngân sách cho các hạng mục âm tường khó sửa chữa như chống thấm sàn vệ sinh, ống cấp thoát nước chịu nhiệt, thiết bị vệ sinh và điều hòa inverter; tiết chế các chi tiết trang trí rườm rà dễ xuống cấp khi thay đổi khách thuê.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "7-moc-nghiem-thu-thi-cong-cho-chu-dat",
    title: "7 mốc nghiệm thu bắt buộc chủ đất phải kiểm soát trước khi giải ngân cho nhà thầu xây dựng",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Hướng dẫn chủ đất không chuyên về xây dựng kiểm soát chất lượng tại 7 điểm dừng kỹ thuật then chốt: móng & cọc, thép sàn các tầng, thử áp lực đường ống cấp nước, ngâm nước chống thấm vệ sinh/mái, hệ thống PCCC và nghiệm thu hoàn thiện.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "phap-ly-cap-phep-xay-dung-can-ho-cho-thue",
    title: "Lưu ý pháp lý cấp phép xây dựng và hoàn công để tòa nhà căn hộ dịch vụ giữ trọn giá trị tài sản",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Tuân thủ đúng chỉ giới đường đỏ, mật độ xây dựng, chiều cao tầng và số lượng căn hộ theo quy hoạch được duyệt. Tránh xây sai phép hoặc cơi nới tum thang dẫn đến không thể hoàn công và gặp rủi ro pháp lý khi vận hành.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "toi-da-doanh-thu-bang-dich-vu-gia-tang",
    title: "Thiết kế gói tiện ích và dịch vụ gia tăng để nâng giá thuê phòng cao hơn mặt bằng 10-15%",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Tích hợp các tiện ích chi phí đầu tư thấp nhưng giá trị cảm nhận cao đối với người thuê trẻ và chuyên gia: khu giặt sấy tự động dùng chung, khóa vân tay thông minh, camera an ninh 24/7, internet cáp quang riêng từng tầng và dịch vụ dọn phòng định kỳ.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "lap-quy-bao-tri-tai-dau-tu-toa-nha",
    title: "Quy tắc trích lập Quỹ bảo trì 3-5% doanh thu hằng tháng để giữ tỷ lệ lấp đầy luôn trên 90%",
    chapter: "Mảng 4: Tư vấn đầu tư & Quản lý Căn hộ dịch vụ (Chung cư mini)",
    brief:
      "Tòa nhà cho thuê sau 3-4 năm sẽ xuống cấp nếu chủ đầu tư rút sạch dòng tiền mà không tái đầu tư. Lập quỹ bảo trì định kỳ cho thang máy, máy bơm, hệ thống PCCC và sơn sửa làm mới phòng mỗi khi khách trả nhà để duy trì giá thuê tốt.",
    imageUrl: IMAGES.servicedApt,
  },
  {
    id: "tong-thau-nhieu-phan-mem-van-mu-du-lieu",
    title: "Bẫy 'thừa phần mềm, thiếu hệ điều hành' của Tổng thầu xây dựng: Khi Primavera, BIM, MISA và Base không nói chuyện với nhau",
    chapter: "Mảng 3: Chuyển đổi số & Lớp vận hành thông minh (MXOS)",
    brief:
      "Phân tích thực trạng nhiều tổng thầu chi tiền mua đủ ERP, Primavera P6, BIM, MISA, Base nhưng mỗi phòng ban giữ một ốc đảo dữ liệu riêng. Ban điều hành cuối tháng vẫn phải chờ nhân sự xuất Excel tổng hợp thủ công nên quyết định luôn đi sau công trường 2-3 tuần. Giải pháp không phải mua thêm phần mềm mới mà là xây dựng một lớp vận hành thông minh hợp nhất dữ liệu ra quyết định.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "lech-pha-tien-do-p6-va-dong-tien-ke-toan",
    title: "Tại sao báo cáo tiến độ Primavera P6 luôn 'đẹp' nhưng dòng tiền dự án lại âm? Lỗ hổng đứt gãy giữa Kỹ thuật và Tài chính",
    chapter: "Mảng 3: Chuyển đổi số & Lớp vận hành thông minh (MXOS)",
    brief:
      "Chỉ ra điểm mù chết người của tổng thầu: Phòng Kế hoạch - Kỹ thuật theo dõi tiến độ trên MS Project/Primavera P6 và khối lượng BIM, còn Phòng Kế toán ghi nhận chi phí - công nợ trên MISA/ERP theo hóa đơn về muộn. Khi hai luồng dữ liệu không nối với nhau theo thời gian thực, dự án dễ rơi vào cảnh làm càng nhanh lỗ càng sâu mà Ban giám đốc không phát hiện sớm.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "dung-mua-them-phan-mem-khi-chua-do-muc-san-sang-so",
    title: "3 dấu hiệu cho thấy Tổng thầu đang số hóa sai cách: Mua công cụ theo phong trào trước khi đo mức độ sẵn sàng vận hành",
    chapter: "Mảng 3: Chuyển đổi số & Lớp vận hành thông minh (MXOS)",
    brief:
      "Chia sẻ 3 sai lầm phổ biến khi doanh nghiệp xây dựng chuyển đổi số: (1) Số hóa từng bộ phận rời rạc thiếu chuẩn mã chi phí/công việc thống nhất, (2) Ép công trường nhập liệu trùng lặp lên 3-4 hệ thống gây phản ứng ngược, (3) Không đo lường điểm xuất phát trước khi đầu tư. Nhấn mạnh tầm quan trọng của việc tự chấm điểm mức độ sẵn sàng vận hành số trước khi mở rộng hệ thống.",
    imageUrl: IMAGES.pmo,
  },
  {
    id: "lop-van-hanh-thong-minh-mxos-cho-ban-dieu-hanh",
    title: "Lớp vận hành thông minh cho Tổng thầu: Làm sao để Ban điều hành nhìn xuyên suốt 10 công trường trên một màn hình ra quyết định?",
    chapter: "Mảng 3: Chuyển đổi số & Lớp vận hành thông minh (MXOS)",
    brief:
      "Giải thích tư duy kiến trúc lớp vận hành thông minh (như mô hình MXOS): giữ nguyên các công cụ chuyên môn mà kỹ sư và kế toán đang dùng quen (BIM, P6, Base, MISA, ERP), chỉ đặt một lớp kết nối phía trên để chuẩn hóa và tổng hợp 4 chỉ số sống còn (Tiến độ thực - Sản lượng nghiệm thu - Chi phí thực tế - Dòng tiền thu/chi) phục vụ Ban điều hành ra quyết định tức thì.",
    imageUrl: IMAGES.pmo,
  },
];
