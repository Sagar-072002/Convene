import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { EventStatus } from "@prisma/client";

import { canTransition } from "./status";

const allowed: [EventStatus, EventStatus][] = [
  ["DRAFT", "PUBLISHED"],
  ["PUBLISHED", "DRAFT"],
  ["PUBLISHED", "CLOSED"],
  ["CLOSED", "PUBLISHED"],
  ["CLOSED", "DRAFT"],
  ["DRAFT", "CANCELLED"],
  ["PUBLISHED", "CANCELLED"],
  ["CLOSED", "CANCELLED"],
];
const blocked: [EventStatus, EventStatus][] = [
  ["DRAFT", "CLOSED"],
  ["PUBLISHED", "PUBLISHED"],
  ["CANCELLED", "PUBLISHED"],
  ["CANCELLED", "DRAFT"],
  ["TAKEN_DOWN", "PUBLISHED"],
  ["TAKEN_DOWN", "DRAFT"],
];

describe("canTransition", () => {
  for (const [from, to] of allowed) it(`allows ${from} -> ${to}`, () => assert.equal(canTransition(from, to), true));
  for (const [from, to] of blocked) it(`blocks ${from} -> ${to}`, () => assert.equal(canTransition(from, to), false));
});
