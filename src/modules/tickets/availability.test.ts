import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getRegistrationAvailability, type AvailabilityInput } from "./availability";

const now = new Date("2027-01-10T12:00:00Z");

function input(overrides: Partial<AvailabilityInput> = {}): AvailabilityInput {
  return {
    status: "PUBLISHED",
    eventDate: new Date("2027-02-01T00:00:00Z"),
    registrationStart: null,
    registrationEnd: null,
    maxRegistrations: null,
    categories: [
      { id: "general", name: "General", quantity: 10, registered: 4 },
      { id: "vip", name: "VIP", quantity: 5, registered: 5 },
    ],
    now,
    ...overrides,
  };
}

describe("getRegistrationAvailability", () => {
  it("reports remaining seats per category and overall", () => {
    const result = getRegistrationAvailability(input());
    assert.equal(result.isOpen, true);
    assert.deepEqual(result.categories.map((category) => category.remaining), [6, 0]);
    assert.deepEqual(result.categories.map((category) => category.isAvailable), [true, false]);
    assert.equal(result.totalRemaining, 6);
  });

  it("lets the event-wide limit cap every category", () => {
    const result = getRegistrationAvailability(input({ maxRegistrations: 12 }));
    assert.equal(result.categories[0].remaining, 3);
    assert.equal(result.totalRemaining, 3);
  });

  it("is sold out when the event limit is reached", () => {
    const result = getRegistrationAvailability(input({ maxRegistrations: 9 }));
    assert.equal(result.isOpen, false);
    assert.equal(result.closedReason, "SOLD_OUT");
    assert.equal(result.totalRemaining, 0);
  });

  it("is sold out when every category is full", () => {
    const full = input().categories.map((category) => ({ ...category, registered: category.quantity }));
    assert.equal(getRegistrationAvailability(input({ categories: full })).closedReason, "SOLD_OUT");
  });

  it("never reports negative seats when over-subscribed", () => {
    assert.equal(getRegistrationAvailability(input({ maxRegistrations: 3 })).totalRemaining, 0);
  });

  for (const status of ["DRAFT", "CANCELLED", "TAKEN_DOWN"] as const) {
    it(`is not open for ${status} events`, () => {
      assert.equal(getRegistrationAvailability(input({ status })).closedReason, "NOT_PUBLISHED");
    });
  }

  it("reports closed events as closed", () => {
    assert.equal(getRegistrationAvailability(input({ status: "CLOSED" })).closedReason, "CLOSED");
  });

  it("respects the registration window", () => {
    assert.equal(getRegistrationAvailability(input({ registrationStart: new Date("2027-01-11T00:00:00Z") })).closedReason, "NOT_STARTED");
    assert.equal(getRegistrationAvailability(input({ registrationEnd: new Date("2027-01-10T11:59:59Z") })).closedReason, "ENDED");
    assert.equal(getRegistrationAvailability(input({ registrationEnd: new Date("2027-01-10T12:00:00Z") })).isOpen, true);
  });

  it("ends once the event day is over, but not during it", () => {
    assert.equal(getRegistrationAvailability(input({ now: new Date("2027-02-02T00:00:00Z") })).closedReason, "ENDED");
    assert.equal(getRegistrationAvailability(input({ now: new Date("2027-02-01T20:00:00Z") })).isOpen, true);
  });
});
