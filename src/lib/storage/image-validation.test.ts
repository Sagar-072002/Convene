import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detectImageExtension, validateImageFile } from "./image-validation";
import { UploadError } from "./types";

const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
const JPEG = Buffer.from("ffd8ffe000104a46494600", "hex");
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBPVP8 ")]);

describe("detectImageExtension", () => {
  it("recognises PNG, JPEG and WebP by their file signature", () => {
    assert.equal(detectImageExtension(PNG), "png");
    assert.equal(detectImageExtension(JPEG), "jpg");
    assert.equal(detectImageExtension(WEBP), "webp");
  });

  it("rejects SVG, HTML, PDF and empty data", () => {
    for (const text of ["<svg xmlns='http://www.w3.org/2000/svg'></svg>", "<html><script>alert(1)</script></html>", "%PDF-1.7 fake"]) {
      assert.equal(detectImageExtension(Buffer.from(text)), null);
    }
    assert.equal(detectImageExtension(Buffer.alloc(0)), null);
  });
});

describe("validateImageFile", () => {
  it("returns null when no file was chosen", async () => {
    assert.equal(await validateImageFile(null, "logo"), null);
    assert.equal(await validateImageFile(new File([], "empty.png"), "logo"), null);
  });

  it("accepts a real image and reports its true type", async () => {
    const result = await validateImageFile(new File([PNG], "x.png", { type: "image/png" }), "logo");
    assert.equal(result?.extension, "png");
  });

  it("ignores the file name and declared type: a script renamed .png is rejected", async () => {
    const fake = new File([Buffer.from("<script>alert(1)</script>")], "photo.png", { type: "image/png" });
    await assert.rejects(() => validateImageFile(fake, "logo"), UploadError);
  });

  it("enforces the size limit for each kind of image", async () => {
    const big = new File([Buffer.concat([PNG, Buffer.alloc(3 * 1024 * 1024)])], "big.png", { type: "image/png" });
    await assert.rejects(() => validateImageFile(big, "logo"), UploadError);
    assert.equal((await validateImageFile(big, "banner"))?.extension, "png");
  });
});
