import assert from "node:assert/strict";
import { test } from "node:test";

import { buildLandingPageComment } from "../src/comment.ts";

const LANDING_URL = "https://cam-nang-quan-pho.pages.dev";

test("bình luận điều hướng đúng 2 luồng: tải Excel miễn phí + đăng ký tư vấn theo khu vực", () => {
  const comment = buildLandingPageComment(LANDING_URL);

  assert.equal(
    comment,
    "🎁 Tải miễn phí File Excel Tính Hòa Vốn (bản rút gọn) — nhận file ngay, không cần chờ:\n" +
      `${LANDING_URL}\n\n` +
      "📍 Cần tư vấn 1-1 theo khu vực? Đăng ký tại mục \"Tư vấn 1-1 & Setup quán phở\":\n" +
      `${LANDING_URL}#dang-ky-tu-van\n\n` +
      "👉 Xem trọn bộ Cẩm nang Mở & Vận hành Quán Phở (6 chương) + bộ Excel Full tại link trên.",
  );
});

test("bình luận dùng đúng LANDING_PAGE_URL được truyền vào", () => {
  const customUrl = "https://example.com/cam-nang";
  const comment = buildLandingPageComment(customUrl);

  assert.ok(comment.includes(customUrl));
  assert.ok(comment.includes(`${customUrl}#dang-ky-tu-van`));
  assert.ok(comment.includes("File Excel Tính Hòa Vốn"));
  assert.ok(comment.includes("tư vấn 1-1 theo khu vực"));
});

test("không chứa lời kêu gọi gọi điện trực tiếp hoặc Hotline", () => {
  const comment = buildLandingPageComment(LANDING_URL);

  assert.ok(!/tel:/i.test(comment));
  assert.ok(!/hotline/i.test(comment));
  assert.ok(!/gọi điện/i.test(comment));
  assert.ok(!/0938\.?983\.?385/i.test(comment));
  assert.ok(!/m\.me\//i.test(comment));
});

test("bỏ dấu gạch chéo cuối URL để không tạo link kép", () => {
  const comment = buildLandingPageComment("https://cam-nang-quan-pho.pages.dev/");

  assert.ok(comment.includes("https://cam-nang-quan-pho.pages.dev\n"));
  assert.ok(comment.includes("https://cam-nang-quan-pho.pages.dev#dang-ky-tu-van"));
  assert.ok(!comment.includes(".dev//#"));
});
