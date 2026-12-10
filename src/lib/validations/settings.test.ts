import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { changePasswordSchema, profileSchema } from "./settings";

describe("profileSchema", () => {
  it("accepts a valid profile and normalises the phone number", () => {
    const result = profileSchema.safeParse({ name: "  Demo Club ", phone: "98765 43210", description: "" });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.name, "Demo Club");
      assert.equal(result.data.phone, "9876543210");
    }
  });

  it("rejects a short name and a bad phone number", () => {
    assert.equal(profileSchema.safeParse({ name: "A", phone: "9876543210" }).success, false);
    assert.equal(profileSchema.safeParse({ name: "Demo", phone: "12" }).success, false);
  });
});

describe("changePasswordSchema", () => {
  const valid = { currentPassword: "OldPass123", newPassword: "NewPass456", confirmPassword: "NewPass456" };

  it("accepts a strong new password", () => {
    assert.equal(changePasswordSchema.safeParse(valid).success, true);
  });

  it("requires the confirmation to match", () => {
    assert.equal(changePasswordSchema.safeParse({ ...valid, confirmPassword: "Different789" }).success, false);
  });

  it("enforces the password rules", () => {
    for (const newPassword of ["short1", "onlyletters", "12345678"]) {
      assert.equal(changePasswordSchema.safeParse({ ...valid, newPassword, confirmPassword: newPassword }).success, false, newPassword);
    }
  });

  it("rejects reusing the current password", () => {
    assert.equal(changePasswordSchema.safeParse({ currentPassword: "SamePass123", newPassword: "SamePass123", confirmPassword: "SamePass123" }).success, false);
  });
});
