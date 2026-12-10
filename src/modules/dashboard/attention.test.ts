import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { computeAttentionItems, type AttentionEvent } from "./attention";

const now = new Date("2027-03-10T12:00:00Z");

function event(overrides: Partial<AttentionEvent> = {}): AttentionEvent {
  return { id: "e1", name: "TechFest", status: "PUBLISHED", date: new Date("2027-04-20T00:00:00Z"), registrationEnd: null, ticketCategoryCount: 2, registrationCount: 10, capacity: 100, ...overrides };
}

const keys = (events: AttentionEvent[]) => computeAttentionItems(events, now).map((item) => item.key);

describe("computeAttentionItems", () => {
  it("has nothing to say about a healthy event", () => {
    assert.deepEqual(keys([event()]), []);
  });

  it("flags drafts without ticket categories, and nothing else for them", () => {
    assert.deepEqual(keys([event({ status: "DRAFT", ticketCategoryCount: 0 })]), ["e1-tickets"]);
    assert.deepEqual(keys([event({ status: "DRAFT", ticketCategoryCount: 1 })]), []);
  });

  it("flags events that are almost full or sold out", () => {
    assert.deepEqual(keys([event({ registrationCount: 92 })]), ["e1-full"]);
    const [sold] = computeAttentionItems([event({ registrationCount: 100 })], now);
    assert.match(sold.message, /sold out/);
  });

  it("flags registration windows that close within three days", () => {
    assert.deepEqual(keys([event({ registrationEnd: new Date("2027-03-12T12:00:00Z") })]), ["e1-closing"]);
    assert.deepEqual(keys([event({ registrationEnd: new Date("2027-03-20T12:00:00Z") })]), []);
    assert.deepEqual(keys([event({ registrationEnd: new Date("2027-03-09T12:00:00Z") })]), []);
  });

  it("flags events starting within a week with no registrations", () => {
    assert.deepEqual(keys([event({ date: new Date("2027-03-14T00:00:00Z"), registrationCount: 0 })]), ["e1-empty"]);
  });

  it("points to check-in when the event is today or tomorrow", () => {
    assert.deepEqual(keys([event({ date: new Date("2027-03-10T00:00:00Z") })]), ["e1-checkin"]);
    assert.deepEqual(keys([event({ date: new Date("2027-03-11T00:00:00Z") })]), ["e1-checkin"]);
  });

  it("ignores past, closed and cancelled events", () => {
    assert.deepEqual(keys([event({ date: new Date("2027-03-01T00:00:00Z"), registrationCount: 0 })]), []);
    assert.deepEqual(keys([event({ status: "CLOSED", registrationCount: 99 })]), []);
    assert.deepEqual(keys([event({ status: "CANCELLED", registrationCount: 99 })]), []);
  });
});
