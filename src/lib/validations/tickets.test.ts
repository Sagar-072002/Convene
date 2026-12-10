import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ticketsPayloadSchema } from "./tickets";

const settings = { maxRegistrations: null, registrationStart: null, registrationEnd: null };
const category = (id: string, name: string, quantity: number) => ({ id: `${id}-123456789`, name, quantity });

describe("ticketsPayloadSchema", () => {
  it("accepts valid categories", () => {
    assert.equal(ticketsPayloadSchema.safeParse({ settings, categories: [category("a", "General", 100), category("b", "VIP", 5)] }).success, true);
  });

  it("requires at least one category", () => {
    assert.equal(ticketsPayloadSchema.safeParse({ settings, categories: [] }).success, false);
  });

  it("rejects zero, fractional and negative quantities", () => {
    for (const quantity of [0, 1.5, -3]) {
      assert.equal(ticketsPayloadSchema.safeParse({ settings, categories: [category("a", "General", quantity)] }).success, false);
    }
  });

  it("rejects duplicate category names regardless of case", () => {
    assert.equal(ticketsPayloadSchema.safeParse({ settings, categories: [category("a", "VIP", 5), category("b", "vip", 5)] }).success, false);
  });

  it("requires registration to end after it starts", () => {
    const window = { ...settings, registrationStart: "2027-01-02T00:00:00.000Z", registrationEnd: "2027-01-01T00:00:00.000Z" };
    assert.equal(ticketsPayloadSchema.safeParse({ settings: window, categories: [category("a", "General", 5)] }).success, false);
  });
});
