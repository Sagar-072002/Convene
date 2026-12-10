import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildQrMatrix } from "@/lib/qr";
import { buildTicketSvg, type TicketData } from "./ticket-svg";

const ticket: TicketData = {
  eventName: "TechFest",
  fullName: "Alice",
  ticketCategoryName: "VIP",
  registrationCode: "CNV-ABCD2345",
  eventDate: new Date("2027-03-01T00:00:00Z"),
  startTime: "09:00",
  endTime: "17:00",
  where: "Hall 1",
  qrValue: "http://localhost:3000/event/techfest/registered/CNV-ABCD2345",
};

describe("buildQrMatrix", () => {
  it("returns a square code with a quiet zone and drawable path data", () => {
    const qr = buildQrMatrix(ticket.qrValue);
    assert.ok(qr.size > 21);
    assert.match(qr.pathData, /^M\d+ \d+h1v1h-1z/);
  });

  it("is deterministic for the same text and different for different text", () => {
    assert.equal(buildQrMatrix("a").pathData, buildQrMatrix("a").pathData);
    assert.notEqual(buildQrMatrix("a").pathData, buildQrMatrix("b").pathData);
  });
});

describe("buildTicketSvg", () => {
  it("produces a complete SVG with the key details", () => {
    const svg = buildTicketSvg(ticket);
    assert.ok(svg.startsWith("<?xml"));
    assert.ok(svg.trimEnd().endsWith("</svg>"));
    for (const text of ["CNV-ABCD2345", "VIP", "1 Mar 2027", "Alice", "Hall 1"]) assert.ok(svg.includes(text), text);
  });

  it("escapes user-supplied text so it cannot inject markup", () => {
    const svg = buildTicketSvg({ ...ticket, eventName: "Fest <script>alert(1)</script> & \"Co\"", fullName: "Eve </text><image href=x onerror=y>" });
    assert.ok(!svg.includes("<script"));
    assert.ok(!svg.includes("<image"));
    assert.ok(svg.includes("&lt;script&gt;"));
  });

  it("truncates very long names so the layout holds", () => {
    const svg = buildTicketSvg({ ...ticket, eventName: "x".repeat(200), fullName: "y".repeat(200), where: "w".repeat(300) });
    assert.ok(!svg.includes("x".repeat(60)));
    assert.ok(svg.includes("…"));
  });
});
