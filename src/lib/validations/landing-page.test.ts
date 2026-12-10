import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { landingPageConfigSchema } from "./landing-page";

function validConfig() {
  return {
    template: "classic",
    hero: { heading: "Heading", subheading: "", imageUrl: "" },
    theme: { primaryColor: "#4f46e5", font: "sans", appearance: "light" },
    sections: [{ id: "a", type: "SPONSORS", title: "Sponsors", content: { items: [{ name: "Acme", websiteUrl: "https://acme.example", logoUrl: "" }] } }],
  };
}

function accepts(mutate: (config: ReturnType<typeof validConfig>) => void): boolean {
  const config = validConfig();
  mutate(config);
  return landingPageConfigSchema.safeParse(config).success;
}

describe("landingPageConfigSchema", () => {
  it("accepts a valid page", () => assert.equal(accepts(() => undefined), true));

  it("accepts images this app stored itself", () => {
    assert.equal(accepts((c) => (c.hero.imageUrl = "/uploads/11111111-2222-3333-4444-555555555555.png")), true);
  });

  it("accepts this app's own Cloudinary images and rejects other Cloudinary paths", () => {
    const own = "https://res.cloudinary.com/demo/image/upload/v1700000000/convene/11111111-2222-3333-4444-555555555555.png";
    assert.equal(accepts((c) => (c.hero.imageUrl = own)), true);
    assert.equal(accepts((c) => (c.hero.imageUrl = "https://res.cloudinary.com/demo/image/upload/sample.jpg")), false);
    assert.equal(accepts((c) => (c.hero.imageUrl = "https://res.cloudinary.com.evil.example/demo/image/upload/convene/11111111-2222-3333-4444-555555555555.png")), false);
  });

  it("rejects javascript: links", () => {
    assert.equal(accepts((c) => ((c.sections[0].content as { items: { websiteUrl: string }[] }).items[0].websiteUrl = "javascript:alert(1)")), false);
  });

  it("rejects external image URLs", () => {
    assert.equal(accepts((c) => (c.hero.imageUrl = "https://evil.example/x.png")), false);
  });

  it("rejects colors that are not plain hex codes (CSS injection)", () => {
    assert.equal(accepts((c) => (c.theme.primaryColor = "red; background:url(x)")), false);
  });

  it("rejects an unknown font", () => {
    assert.equal(accepts((c) => (c.theme.font = "comic")), false);
  });

  it("rejects the same section type twice", () => {
    assert.equal(accepts((c) => c.sections.push({ ...c.sections[0], id: "b" })), false);
  });
});
