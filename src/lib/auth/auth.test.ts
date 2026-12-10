import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

// The token module reads validated environment variables when it loads.
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.DIRECT_URL = "postgresql://test:test@localhost:5432/test";
process.env.AUTH_SECRET = "test-secret-test-secret-test-secret-123456";

let hashPassword: typeof import("./password").hashPassword;
let verifyPassword: typeof import("./password").verifyPassword;
let signSessionToken: typeof import("./token").signSessionToken;
let verifySessionToken: typeof import("./token").verifySessionToken;

before(async () => {
  ({ hashPassword, verifyPassword } = await import("./password"));
  ({ signSessionToken, verifySessionToken } = await import("./token"));
});

describe("passwords", () => {
  it("hashes with bcrypt and never stores the plain text", async () => {
    const hash = await hashPassword("Correct1Horse");
    assert.match(hash, /^\$2[aby]\$12\$/);
    assert.ok(!hash.includes("Correct1Horse"));
  });

  it("verifies the right password and rejects the wrong one", async () => {
    const hash = await hashPassword("Correct1Horse");
    assert.equal(await verifyPassword("Correct1Horse", hash), true);
    assert.equal(await verifyPassword("wrong-password", hash), false);
  });

  it("rejects when there is no account, after doing equivalent work", async () => {
    assert.equal(await verifyPassword("anything", null), false);
  });
});

describe("session tokens", () => {
  it("round-trips the subject and role", async () => {
    const token = await signSessionToken({ sub: "org_1", role: "ORGANIZER" });
    assert.deepEqual(await verifySessionToken(token), { sub: "org_1", role: "ORGANIZER" });
  });

  it("rejects missing, malformed and tampered tokens", async () => {
    assert.equal(await verifySessionToken(undefined), null);
    assert.equal(await verifySessionToken("abc.def.ghi"), null);

    const token = await signSessionToken({ sub: "org_1", role: "ORGANIZER" });
    const [header, , signature] = token.split(".");
    const forgedPayload = Buffer.from(JSON.stringify({ sub: "org_1", role: "ADMIN" })).toString("base64url");
    assert.equal(await verifySessionToken(`${header}.${forgedPayload}.${signature}`), null);
  });
});
