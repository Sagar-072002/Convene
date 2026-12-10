import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { axisTicks, fillDailyCounts, niceAxisMax } from "./chart";

describe("fillDailyCounts", () => {
  const now = new Date("2027-03-10T15:00:00Z");

  it("fills missing days with zero, oldest first, ending today", () => {
    const result = fillDailyCounts([{ date: "2027-03-08", count: 4 }, { date: "2027-03-10", count: 2 }], 5, now);
    assert.deepEqual(result.map((day) => day.date), ["2027-03-06", "2027-03-07", "2027-03-08", "2027-03-09", "2027-03-10"]);
    assert.deepEqual(result.map((day) => day.count), [0, 0, 4, 0, 2]);
  });

  it("ignores rows outside the window", () => {
    assert.ok(!fillDailyCounts([{ date: "2027-02-01", count: 9 }], 5, now).some((day) => day.count === 9));
  });

  it("crosses month boundaries", () => {
    const days = fillDailyCounts([], 3, new Date("2027-03-01T01:00:00Z")).map((day) => day.date);
    assert.deepEqual(days, ["2027-02-27", "2027-02-28", "2027-03-01"]);
  });
});

describe("axis helpers", () => {
  const cases: [number, number][] = [[0, 5], [7, 10], [12, 20], [23, 50], [51, 100], [100, 100], [1234, 2000]];
  for (const [value, expected] of cases) {
    it(`niceAxisMax(${value}) is ${expected}`, () => {
      assert.equal(niceAxisMax(value), expected);
    });
  }

  it("produces whole-number ticks from 0 to the maximum", () => {
    assert.deepEqual(axisTicks(5), [0, 1, 2, 3, 4, 5]);
    assert.deepEqual(axisTicks(20), [0, 5, 10, 15, 20]);
    assert.deepEqual(axisTicks(10), [0, 2, 4, 6, 8, 10]);
    assert.deepEqual(axisTicks(50), [0, 10, 20, 30, 40, 50]);
    assert.ok(axisTicks(50).every(Number.isInteger));
  });
});
