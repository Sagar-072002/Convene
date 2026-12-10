import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { randomSlugSuffix, slugify } from "./slug";

describe("slugify", () => {
  it("makes readable lowercase slugs", () => {
    assert.equal(slugify("TechFest 2027!"), "techfest-2027");
  });

  it("removes accents and collapses separators", () => {
    assert.equal(slugify("  Café  Déjà-vu "), "cafe-deja-vu");
  });

  it("falls back to 'event' when nothing usable is left", () => {
    assert.equal(slugify("!!!"), "event");
  });

  it("caps the length without leaving a trailing dash", () => {
    const slug = slugify("word ".repeat(40));
    assert.ok(slug.length <= 60);
    assert.ok(!slug.endsWith("-"));
  });
});

describe("randomSlugSuffix", () => {
  it("returns four hex characters", () => {
    assert.match(randomSlugSuffix(), /^[0-9a-f]{4}$/);
  });
});
