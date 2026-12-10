import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { toCsv, toCsvCell } from "./csv";

describe("toCsvCell", () => {
  it("leaves plain text alone", () => {
    assert.equal(toCsvCell("Alice"), "Alice");
  });

  it("quotes commas, quotes and newlines", () => {
    assert.equal(toCsvCell("Doe, Jane"), '"Doe, Jane"');
    assert.equal(toCsvCell('say "hi"'), '"say ""hi"""');
    assert.equal(toCsvCell("a\nb"), '"a\nb"');
  });

  for (const value of ["=SUM(A1)", "+1+1", "-2+3", "@cmd", "\tfoo"]) {
    it(`neutralises the formula-like value ${JSON.stringify(value)}`, () => {
      assert.ok(toCsvCell(value).replace(/^"/, "").startsWith("'"));
    });
  }

  it("joins arrays and blanks out missing values", () => {
    assert.equal(toCsvCell(["a", "b"]), "a; b");
    assert.equal(toCsvCell(null), "");
    assert.equal(toCsvCell(undefined), "");
  });
});

describe("toCsv", () => {
  it("joins rows with CRLF", () => {
    assert.equal(toCsv([["a", "b"], [1, "x,y"]]), 'a,b\r\n1,"x,y"');
  });
});
