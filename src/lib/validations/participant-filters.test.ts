import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseParticipantFilters } from "./participant-filters";

describe("parseParticipantFilters", () => {
  it("defaults to the first page with no filters", () => {
    const filters = parseParticipantFilters({});
    assert.equal(filters.page, 1);
    assert.deepEqual([filters.q, filters.category, filters.from, filters.to], [undefined, undefined, undefined, undefined]);
  });

  it("reads valid filters", () => {
    assert.deepEqual(parseParticipantFilters({ q: " ali ", category: "c1", from: "2027-01-01", to: "2027-01-31", page: "3" }), {
      q: "ali",
      category: "c1",
      from: "2027-01-01",
      to: "2027-01-31",
      page: 3,
    });
  });

  it("ignores garbage instead of failing", () => {
    assert.equal(parseParticipantFilters({ from: "yesterday" }).from, undefined);
    assert.equal(parseParticipantFilters({ to: "2027-13-45" }).to, undefined);
    assert.equal(parseParticipantFilters({ page: "abc" }).page, 1);
    assert.equal(parseParticipantFilters({ page: "-4" }).page, 1);
  });

  it("uses the first value of a repeated parameter", () => {
    assert.equal(parseParticipantFilters({ q: ["x", "y"] }).q, "x");
  });
});
