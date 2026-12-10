import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formBuilderSchema, type FormFieldConfig } from "./form-builder";

function field(id: string, overrides: Partial<FormFieldConfig> = {}): FormFieldConfig {
  return { id: `${id}-12345678`, presetKey: null, label: id, type: "SHORT_TEXT", required: false, options: [], validation: {}, ...overrides };
}

const name = field("name", { presetKey: "fullName", required: true });
const email = field("email", { presetKey: "email", type: "EMAIL", required: true });

describe("formBuilderSchema", () => {
  it("accepts a form that keeps the required name and email fields", () => {
    assert.equal(formBuilderSchema.safeParse([name, email, field("college")]).success, true);
  });

  it("rejects a form without the email field, or with it made optional", () => {
    assert.equal(formBuilderSchema.safeParse([name]).success, false);
    assert.equal(formBuilderSchema.safeParse([name, { ...email, required: false }]).success, false);
  });

  it("needs at least two distinct options on choice fields", () => {
    assert.equal(formBuilderSchema.safeParse([name, email, field("pick", { type: "DROPDOWN", options: ["only"] })]).success, false);
    assert.equal(formBuilderSchema.safeParse([name, email, field("pick", { type: "RADIO", options: ["a", "a"] })]).success, false);
    assert.equal(formBuilderSchema.safeParse([name, email, field("pick", { type: "CHECKBOX", options: ["a", "b"] })]).success, true);
  });

  it("rejects an inverted length or number range", () => {
    assert.equal(formBuilderSchema.safeParse([name, email, field("x", { validation: { minLength: 10, maxLength: 5 } })]).success, false);
    assert.equal(formBuilderSchema.safeParse([name, email, field("y", { type: "NUMBER", validation: { min: 9, max: 1 } })]).success, false);
  });

  it("rejects duplicate field ids", () => {
    assert.equal(formBuilderSchema.safeParse([name, email, { ...name }]).success, false);
  });
});
