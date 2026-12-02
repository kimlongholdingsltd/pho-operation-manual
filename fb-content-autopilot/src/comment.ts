/**
 * Nội dung bình luận đầu tiên dưới mỗi bài đăng Fanpage.
 *
 * Tách riêng khỏi Worker để unit test kiểm tra chính xác từng ký tự
 * (link Landing Page, Messenger, Zalo/Hotline) mà không cần chạy Graph API.
 */
export function buildLandingPageComment(landingPageUrl: string): string {
  return (
    "👉 Xem chi tiết Cẩm nang Mở & Vận hành Quán Phở (6 chương) kèm bộ file Excel " +
    "tính giá vốn & điểm hòa vốn thực chiến tại: " +
    `${landingPageUrl}\n\n` +
    "💬 Cần tư vấn trực tiếp hoặc nhận mẫu file tính thử cho quán của anh/chị:\n" +
    "• Nhắn tin Fanpage: https://m.me/1402352619636386\n" +
    "• Zalo / Hotline Phở Kim: 0938.983.385"
  );
}
