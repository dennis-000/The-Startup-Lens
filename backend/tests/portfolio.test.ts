import assert from "node:assert/strict";
import { test } from "node:test";
import { ADMIN_ENTITIES } from "../src/modules/admin/adminRoutes.js";
import { parseImageUpload, MAX_ADMIN_IMAGE_BYTES } from "../src/modules/media/mediaRoutes.js";

test("portfolio is an admin-managed entity with delivered items", () => {
  const config = ADMIN_ENTITIES.portfolio;
  assert.ok(config);
  assert.equal(config.table, "portfolio_items");
  assert.ok(config.createFields?.delivered_items);
  assert.ok(config.patchFields.image_url);
  assert.equal(config.deletable, true);
});

test("admin image upload validates type, bytes and size", () => {
  // Minimal JPEG magic bytes
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]).toString("base64");
  assert.equal(parseImageUpload("image/jpeg", jpeg, MAX_ADMIN_IMAGE_BYTES, "Image").length, 6);
  assert.throws(() => parseImageUpload("image/gif", jpeg, MAX_ADMIN_IMAGE_BYTES, "Image"));
  assert.throws(() => parseImageUpload("image/png", jpeg, MAX_ADMIN_IMAGE_BYTES, "Image"));
});
