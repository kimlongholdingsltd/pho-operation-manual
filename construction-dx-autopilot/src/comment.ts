export function buildFirstComment(landingPageUrl: string): string {
  return [
    "📌 Bộ biểu mẫu chuẩn hóa Quản lý Dự án (Tiến độ – Đấu thầu – Thanh toán) & File Excel tính điểm hòa vốn Căn hộ dịch vụ miễn phí tại:",
    `👉 ${landingPageUrl}`,
    "",
    "Nếu anh/chị đang vận hành Tổng thầu, BQLDA hoặc chuẩn bị đầu tư Căn hộ dịch vụ cần rà soát quy trình & suất đầu tư, nhắn trực tiếp cho Page để trao đổi cùng Mr. Anh.",
  ].join("\n");
}
