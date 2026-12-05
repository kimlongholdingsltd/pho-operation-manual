/**
 * Tạo nội dung bình luận đầu tiên tự động dưới mỗi bài đăng Facebook của Mr. Anh.
 * Đặt link ở bình luận thay vì trong bài viết chính để tránh Facebook bóp tương tác (reach).
 */
export function buildFirstComment(landingPageUrl: string): string {
  const cleanUrl = landingPageUrl.trim();
  return [
    "📌 Anh/chị em làm nghề muốn trao đổi sâu hơn về quy trình Quản trị Dự án Xây dựng, kiểm soát chi phí QS/QA-QC, giao khoán nội bộ hoặc giải pháp Chuyển đổi số doanh nghiệp xây dựng:",
    "",
    `👉 Kết nối trực tiếp và xem thêm chia sẻ thực chiến từ Mr. Anh tại đây: ${cleanUrl}`,
    "",
    "💬 Hoặc để lại bình luận ngay bên dưới bài viết, Mr. Anh sẽ phản hồi chi tiết từng bài toán thực tế của anh/chị!",
  ].join("\n");
}
