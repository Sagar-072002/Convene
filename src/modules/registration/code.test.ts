import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { generateRegistrationCode, maskEmail } from "./code";

describe("generateRegistrationCode", () => {
  it("uses the CNV- prefix and only unambiguous characters", () => {
    for (let index = 0; index < 200; index++) {
      assert.match(generateRegistrationCode(), /^CNV-[2-9A-HJKMNP-Z]{8}$/);
    }
  });

  it("does not repeat in a realistic batch", () => {
    const codes = new Set(Array.from({ length: 2000 }, generateRegistrationCode));
    assert.equal(codes.size, 2000);
  });
});

describe("maskEmail", () => {
  it("hides most of the address", () => {
    assert.equal(maskEmail("alice@example.com"), "a***@example.com");
  });

  it("copes with malformed input", () => {
    assert.equal(maskEmail("not-an-email"), "***");
  });
});
