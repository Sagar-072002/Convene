import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { landingPageConfigSchema } from "@/lib/validations/landing-page";
import { collectUploadedImageUrls, createDefaultLandingPage, stripUploadedImages } from "./defaults";

const IMAGE = "/uploads/11111111-2222-3333-4444-555555555555.png";

describe("stripUploadedImages", () => {
  it("removes every uploaded image and keeps the rest of the page", () => {
    const base = createDefaultLandingPage({ name: "Fest", description: "A fine event for all", contactEmail: "a@b.co", contactPhone: null });
    const config = landingPageConfigSchema.parse({
      ...base,
      hero: { ...base.hero, imageUrl: IMAGE },
      sections: [
        ...base.sections,
        { id: "sp", type: "SPEAKERS", title: "Speakers", content: { items: [{ name: "Asha", role: "", bio: "", imageUrl: IMAGE }] } },
        { id: "so", type: "SPONSORS", title: "Sponsors", content: { items: [{ name: "Acme", websiteUrl: "", logoUrl: IMAGE }] } },
      ],
    });
    assert.equal(collectUploadedImageUrls(config).length, 3);

    const stripped = stripUploadedImages(config);
    assert.deepEqual(collectUploadedImageUrls(stripped), []);
    assert.equal(stripped.sections.length, config.sections.length);
    assert.equal(stripped.hero.heading, config.hero.heading);
    assert.equal(landingPageConfigSchema.safeParse(stripped).success, true);
  });

  it("does not modify the original config", () => {
    const base = createDefaultLandingPage({ name: "Fest", description: "A fine event for all", contactEmail: "a@b.co", contactPhone: null });
    const config = { ...base, hero: { ...base.hero, imageUrl: IMAGE } };
    stripUploadedImages(config);
    assert.equal(config.hero.imageUrl, IMAGE);
  });
});
