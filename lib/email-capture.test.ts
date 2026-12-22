import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  EMAIL_CAPTURE_SITE,
  isValidEmail,
  normalizeCapturePath,
} from "./email-capture.ts";

describe("email capture tags", () => {
  it("tags the site as netpaytool", () => {
    assert.equal(EMAIL_CAPTURE_SITE, "netpaytool");
  });

  it("keeps the current page path and falls back to home", () => {
    assert.equal(normalizeCapturePath("/120000/ca"), "/120000/ca");
    assert.equal(normalizeCapturePath(""), "/");
    assert.equal(normalizeCapturePath(undefined), "/");
  });

  it("rejects empty or incomplete emails", () => {
    assert.equal(isValidEmail(""), false);
    assert.equal(isValidEmail("not-an-email"), false);
    assert.equal(isValidEmail("reader@example.com"), true);
  });
});
