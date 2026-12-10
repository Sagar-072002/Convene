import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isOwnCloudinaryUrl, publicIdFromUrl, signCloudinaryParams } from "./cloudinary-utils";

const UUID = "11111111-2222-3333-4444-555555555555";

describe("signCloudinaryParams", () => {
  it("matches the signature example in Cloudinary's documentation", () => {
    const signature = signCloudinaryParams(
      { eager: "w_400,h_300,c_pad|w_260,h_200,c_crop", public_id: "sample_image", timestamp: 1315060510 },
      "abcd",
    );
    assert.equal(signature, "bfd09f95f331f558cbd1320e67aa8d488770583e");
  });

  it("does not depend on the order the parameters were written in", () => {
    assert.equal(signCloudinaryParams({ b: "2", a: "1" }, "s"), signCloudinaryParams({ a: "1", b: "2" }, "s"));
  });

  it("changes when the secret changes", () => {
    assert.notEqual(signCloudinaryParams({ a: "1" }, "one"), signCloudinaryParams({ a: "1" }, "two"));
  });
});

describe("publicIdFromUrl", () => {
  it("extracts the public ID, with or without a version segment", () => {
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/demo/image/upload/v1700000000/convene/${UUID}.png`, "demo"), `convene/${UUID}`);
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/demo/image/upload/convene/${UUID}.webp`, "demo"), `convene/${UUID}`);
  });

  it("refuses other accounts, other folders and local paths", () => {
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/other/image/upload/convene/${UUID}.png`, "demo"), null);
    assert.equal(publicIdFromUrl(`https://res.cloudinary.com/demo/image/upload/somewhere/${UUID}.png`, "demo"), null);
    assert.equal(publicIdFromUrl(`/uploads/${UUID}.png`, "demo"), null);
  });
});

describe("isOwnCloudinaryUrl", () => {
  it("only accepts URLs from the configured account", () => {
    assert.equal(isOwnCloudinaryUrl(`https://res.cloudinary.com/demo/image/upload/v1/convene/${UUID}.png`, "demo"), true);
    assert.equal(isOwnCloudinaryUrl(`https://res.cloudinary.com/other/image/upload/v1/convene/${UUID}.png`, "demo"), false);
    assert.equal(isOwnCloudinaryUrl("https://evil.example/x.png", "demo"), false);
  });
});
