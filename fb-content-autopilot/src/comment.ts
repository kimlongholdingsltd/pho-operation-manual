/**
 * Nội dung bình luận đầu tiên dưới mỗi bài đăng Fanpage.
 *
 * Điều hướng khách về Landing Page theo đúng 2 luồng tự động:
 *   1. Tải miễn phí File Excel Tính Hòa Vốn (bản rút gọn) — nhận file ngay.
 *   2. Đăng ký tư vấn 1-1 theo khu vực — Phở Kim phân bổ người phụ trách vùng.
 *
 * Tuyệt đối không dùng lời kêu gọi gọi điện/Hotline trong bình luận. Tách riêng
 * khỏi Worker để unit test kiểm tra chính xác từng ký tự mà không cần Graph API.
 */
export function buildLandingPageComment(landingPageUrl: string): string {
  const baseUrl = landingPageUrl.replace(/\/+$/, "");
  return (
    "🎁 Tải miễn phí File Excel Tính Hòa Vốn (bản rút gọn) — nhận file ngay, không cần chờ:\n" +
    `${baseUrl}\n\n` +
    "📍 Cần tư vấn 1-1 theo khu vực? Đăng ký tại mục \"Tư vấn 1-1 & Setup quán phở\":\n" +
    `${baseUrl}#dang-ky-tu-van\n\n` +
    "👉 Xem trọn bộ Cẩm nang Mở & Vận hành Quán Phở (6 chương) + bộ Excel Full tại link trên."
  );
}
