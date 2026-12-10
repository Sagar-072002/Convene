import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormFieldConfig } from "./form-builder";
import { fieldInputName, readRawAnswers, validateRegistrationAnswers } from "./registration-answers";

function field(id: string, type: FormFieldConfig["type"], extra: Partial<FormFieldConfig> = {}): FormFieldConfig {
  return { id, presetKey: null, label: id, type, required: false, options: [], validation: {}, ...extra };
}

const fields: FormFieldConfig[] = [
  field("name", "SHORT_TEXT", { required: true, validation: { minLength: 3, maxLength: 10 } }),
  field("mail", "EMAIL", { required: true }),
  field("tel", "PHONE"),
  field("age", "NUMBER", { validation: { min: 16, max: 60 } }),
  field("year", "DROPDOWN", { options: ["1st", "2nd"] }),
  field("sex", "RADIO", { options: ["F", "M"], required: true }),
  field("skills", "CHECKBOX", { options: ["a", "b", "c"], required: true }),
  field("dob", "DATE"),
  field("bio", "LONG_TEXT"),
];

const good = { name: " Alice ", mail: "ALICE@Example.com", tel: "98765 43210", age: "21", year: "2nd", sex: "F", skills: ["a", "c"], dob: "2004-05-06", bio: "" };

function errorsFor(raw: Record<string, string | string[] | undefined>) {
  const result = validateRegistrationAnswers(fields, raw);
  assert.equal(result.ok, false);
  return result.ok ? {} : result.errors;
}

describe("validateRegistrationAnswers", () => {
  it("accepts a valid submission and normalises values", () => {
    const result = validateRegistrationAnswers(fields, good);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.deepEqual(result.answers, { name: "Alice", mail: "alice@example.com", tel: "9876543210", age: 21, year: "2nd", sex: "F", skills: ["a", "c"], dob: "2004-05-06" });
    }
  });

  it("requires mandatory fields", () => {
    assert.deepEqual(Object.keys(errorsFor({ ...good, name: "", mail: "", sex: undefined, skills: [] })).sort(), ["mail", "name", "sex", "skills"]);
  });

  it("skips optional fields that are empty", () => {
    assert.equal(validateRegistrationAnswers(fields, { name: "Alice", mail: "a@b.co", sex: "M", skills: ["b"] }).ok, true);
  });

  it("rejects a bad email and a bad phone number", () => {
    assert.deepEqual(Object.keys(errorsFor({ ...good, mail: "not-an-email" })), ["mail"]);
    assert.deepEqual(Object.keys(errorsFor({ ...good, tel: "12ab" })), ["tel"]);
  });

  it("enforces minimum and maximum text length", () => {
    assert.deepEqual(Object.keys(errorsFor({ ...good, name: "Al" })), ["name"]);
    assert.deepEqual(Object.keys(errorsFor({ ...good, name: "A very long name indeed" })), ["name"]);
  });

  it("enforces number range and rejects non-numbers", () => {
    assert.equal(errorsFor({ ...good, age: "12" }).age, "Must be at least 16");
    assert.equal(errorsFor({ ...good, age: "abc" }).age, "Enter a number");
  });

  it("only accepts configured options", () => {
    assert.deepEqual(Object.keys(errorsFor({ ...good, year: "9th" })), ["year"]);
    assert.deepEqual(Object.keys(errorsFor({ ...good, skills: ["a", "zzz"] })), ["skills"]);
  });

  it("rejects impossible dates", () => {
    assert.deepEqual(Object.keys(errorsFor({ ...good, dob: "2004-13-45" })), ["dob"]);
  });
});

describe("readRawAnswers", () => {
  it("reads checkbox groups as arrays and ignores unknown inputs", () => {
    const formData = new FormData();
    formData.append(fieldInputName("name"), "Alice");
    formData.append(fieldInputName("skills"), "a");
    formData.append(fieldInputName("skills"), "b");
    formData.append("injected", "x");

    const raw = readRawAnswers(fields, formData);
    assert.equal(raw.name, "Alice");
    assert.deepEqual(raw.skills, ["a", "b"]);
    assert.ok(!("injected" in raw));
  });
});
