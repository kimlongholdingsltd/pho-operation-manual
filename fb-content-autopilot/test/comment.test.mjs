import assert from "node:assert/strict";
import { test } from "node:test";

import { buildLandingPageComment } from "../src/comment.ts";

const LANDING_URL = "https://cam-nang-quan-pho.pages.dev";

test("bình luận đầu tiên chứa đúng 3 kênh liên hệ của Phở Kim", () => {
  const comment = buildLandingPageComment(LANDING_URL);

  assert.equal(
    comment,
    "👉 Xem chi tiết Cẩm nang Mở & Vận hành Quán Phở (6 chương) kèm bộ file Excel " +
      `tính giá vốn & điểm hòa vốn thực chiến tại: ${LANDING_URL}\n\n` +
      "💬 Cần tư vấn trực tiếp hoặc nhận mẫu file tính thử cho quán của anh/chị:\n" +
      "• Nhắn tin Fanpage: https://m.me/1402352619636386\n" +
      "• Zalo / Hotline Phở Kim: 0938.983.385",
  );
});

test("bình luận dùng đúng LANDING_PAGE_URL được truyền vào", () => {
  const customUrl = "https://example.com/cam-nang";
  const comment = buildLandingPageComment(customUrl);

  assert.ok(comment.includes(`tại: ${customUrl}`));
  assert.ok(comment.includes("https://m.me/1402352619636386"));
  assert.ok(comment.includes("0938.983.385"));
});
