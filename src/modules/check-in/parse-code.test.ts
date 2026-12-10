import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseRegistrationCode } from "./parse-code";

describe("parseRegistrationCode", () => {
  it("accepts a bare code in any case", () => {
    assert.equal(parseRegistrationCode("CNV-7K3M9QXA"), "CNV-7K3M9QXA");
    assert.equal(parseRegistrationCode("  cnv-7k3m9qxa "), "CNV-7K3M9QXA");
  });

  it("extracts the code from a scanned confirmation link", () => {
    assert.equal(parseRegistrationCode("https://convene.app/event/techfest/registered/CNV-7K3M9QXA"), "CNV-7K3M9QXA");
    assert.equal(parseRegistrationCode("http://localhost:3000/event/x/registered/cnv-abcd2345?ref=qr"), "CNV-ABCD2345");
  });

  it("rejects text without a valid code", () => {
    assert.equal(parseRegistrationCode(""), null);
    assert.equal(parseRegistrationCode("hello world"), null);
    assert.equal(parseRegistrationCode("CNV-SHORT"), null);
    // 0, O, 1 and I never appear in generated codes, so they are not accepted.
    assert.equal(parseRegistrationCode("CNV-0O1IIIII"), null);
  });
});
