import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildConfirmationEmail } from "@/modules/registration/confirmation-email";
import { escapeHtml } from "./escape";

describe("escapeHtml", () => {
  it("escapes the characters that matter in HTML", () => {
    assert.equal(escapeHtml(`<a href="x" onclick='y'>&</a>`), "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  });
});

describe("buildConfirmationEmail", () => {
  const base = {
    to: "alice@example.com",
    fullName: "Alice",
    registrationCode: "CNV-ABCD2345",
    ticketCategoryName: "General",
    eventName: "TechFest",
    eventDate: new Date("2027-03-01T00:00:00Z"),
    startTime: "09:00",
    endTime: "17:00",
    mode: "OFFLINE" as const,
    venue: "Hall 1",
    confirmationUrl: "http://localhost:3000/event/techfest/registered/CNV-ABCD2345",
  };

  it("includes the registration ID and event details in both formats", () => {
    const mail = buildConfirmationEmail(base);
    assert.equal(mail.to, "alice@example.com");
    for (const body of [mail.html, mail.text]) {
      assert.ok(body.includes("CNV-ABCD2345"));
      assert.ok(body.includes("TechFest"));
      assert.ok(body.includes("Hall 1"));
    }
  });

  it("escapes participant-supplied text in the HTML body", () => {
    const mail = buildConfirmationEmail({ ...base, fullName: "<img src=x onerror=alert(1)>", eventName: "<b>Fest</b>" });
    assert.ok(!mail.html.includes("<img src=x"));
    assert.ok(!mail.html.includes("<b>Fest</b>"));
    assert.ok(mail.html.includes("&lt;img"));
  });

  it("says Online for online events", () => {
    assert.ok(buildConfirmationEmail({ ...base, mode: "ONLINE", venue: null }).text.includes("Where: Online"));
  });
});
