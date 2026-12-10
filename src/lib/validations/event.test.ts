import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { eventSchema, eventUpdateSchema } from "./event";

const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

function base(overrides: Record<string, string> = {}) {
  return {
    name: "TechFest",
    description: "A great event for everyone",
    category: "Conference",
    date: tomorrow,
    startTime: "10:00",
    endTime: "12:00",
    mode: "OFFLINE",
    venue: "Hall 1",
    organizerName: "Organizer",
    contactEmail: "Org@Example.com",
    contactPhone: "",
    ...overrides,
  };
}

describe("eventSchema", () => {
  it("accepts a valid event and normalises it", () => {
    const result = eventSchema.safeParse(base());
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.contactEmail, "org@example.com");
      assert.equal(result.data.contactPhone, undefined);
      assert.equal(result.data.date.toISOString(), `${tomorrow}T00:00:00.000Z`);
    }
  });

  it("requires the end time to be after the start time", () => {
    assert.equal(eventSchema.safeParse(base({ endTime: "09:00" })).success, false);
  });

  it("requires a venue for offline events but not online ones", () => {
    assert.equal(eventSchema.safeParse(base({ venue: "" })).success, false);
    assert.equal(eventSchema.safeParse(base({ venue: "", mode: "ONLINE" })).success, true);
  });

  it("rejects an unknown category and a malformed phone number", () => {
    assert.equal(eventSchema.safeParse(base({ category: "Nonsense" })).success, false);
    assert.equal(eventSchema.safeParse(base({ contactPhone: "123" })).success, false);
  });

  it("rejects past dates when creating but allows them when editing", () => {
    const past = base({ date: "2020-01-01" });
    assert.equal(eventSchema.safeParse(past).success, false);
    assert.equal(eventUpdateSchema.safeParse(past).success, true);
  });
});
