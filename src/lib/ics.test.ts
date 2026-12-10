import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildIcs, escapeIcsText, foldIcsLine } from "./ics";

const base = {
  uid: "evt-1@convene",
  title: "TechFest 2027",
  date: new Date("2027-02-08T00:00:00Z"),
  startTime: "10:00",
  endTime: "17:30",
  now: new Date("2027-01-01T08:30:00.000Z"),
};

describe("buildIcs", () => {
  it("builds a valid calendar with the event times", () => {
    const ics = buildIcs({ ...base, location: "Hall A, Bengaluru", url: "http://localhost:3000/event/techfest" });
    assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
    assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
    assert.ok(ics.includes("DTSTART:20270208T100000\r\n"));
    assert.ok(ics.includes("DTEND:20270208T173000\r\n"));
    assert.ok(ics.includes("DTSTAMP:20270101T083000Z\r\n"));
    assert.ok(ics.includes("UID:evt-1@convene\r\n"));
    assert.ok(ics.includes("LOCATION:Hall A\\, Bengaluru\r\n"));
  });

  it("omits optional fields that are not set", () => {
    const ics = buildIcs(base);
    assert.ok(!ics.includes("LOCATION:"));
    assert.ok(!ics.includes("DESCRIPTION:"));
  });

  it("cannot be broken out of by user text", () => {
    const ics = buildIcs({ ...base, title: "Fest\r\nEND:VEVENT\r\nBEGIN:VEVENT", description: "a;b,c\\d" });
    // Escaped line breaks stay inside the SUMMARY line, so no extra BEGIN:VEVENT line can appear.
    assert.equal(ics.split("\r\n").filter((line) => line === "BEGIN:VEVENT").length, 1);
    assert.ok(ics.includes("DESCRIPTION:a\\;b\\,c\\\\d"));
  });
});

describe("escapeIcsText", () => {
  it("escapes the characters iCalendar reserves", () => {
    assert.equal(escapeIcsText("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
  });
});

describe("foldIcsLine", () => {
  it("leaves short lines alone", () => {
    assert.equal(foldIcsLine("SUMMARY:Short"), "SUMMARY:Short");
  });

  it("folds long lines at 75 octets, with continuation lines indented by one space", () => {
    const folded = foldIcsLine(`DESCRIPTION:${"x".repeat(200)}`);
    const lines = folded.split("\r\n");
    assert.ok(lines.length > 2);
    assert.ok(lines.every((line) => new TextEncoder().encode(line).length <= 75));
    assert.ok(lines.slice(1).every((line) => line.startsWith(" ")));
    assert.equal(folded.replaceAll("\r\n ", ""), `DESCRIPTION:${"x".repeat(200)}`);
  });

  it("never splits a multi-byte character", () => {
    const folded = foldIcsLine(`SUMMARY:${"é".repeat(80)}`);
    assert.equal(folded.replaceAll("\r\n ", ""), `SUMMARY:${"é".repeat(80)}`);
  });
});
