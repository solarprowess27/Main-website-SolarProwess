import assert from "node:assert/strict";
import test from "node:test";
import {
  createSubmissionSignature,
  FIELD_LIMITS,
  validateLeadForm,
  validateQuoteForm,
} from "../lib/validation.ts";

test("validateLeadForm validates all fields, whitespace-only, Unicode names, phone, PIN, category, and limits", () => {
  const blank = validateLeadForm({
    name: "   ",
    phone: "   ",
    email: "   ",
    pincode: "   ",
    category: "",
    details: "   ",
  });
  assert.equal(blank.isValid, false);
  assert.ok(blank.errors.name);
  assert.ok(blank.errors.phone);
  assert.ok(blank.errors.email);
  assert.ok(blank.errors.pincode);
  assert.ok(blank.errors.category);
  assert.ok(blank.errors.details);

  const invalid = validateLeadForm({
    name: "1234",
    phone: "1234567890",
    email: "invalid@domain",
    pincode: "012345",
    category: "Space Solar",
    details: "a",
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.pincode);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.details);

  const tooLong = validateLeadForm({
    name: "A".repeat(FIELD_LIMITS.nameMax + 1),
    phone: "+91 9876543210123456",
    email: `${"a".repeat(250)}@example.com`,
    pincode: "400001",
    category: "Residential Solar",
    details: "x".repeat(FIELD_LIMITS.detailsMax + 1),
  });
  assert.equal(tooLong.isValid, false);
  assert.ok(tooLong.errors.name);
  assert.ok(tooLong.errors.phone);
  assert.ok(tooLong.errors.email);
  assert.ok(tooLong.errors.details);

  const valid = validateLeadForm({
    name: "  Rohan Deshmukh-Patil  ",
    phone: "+91 98765-43210",
    email: " rohan@example.in ",
    pincode: " 400001 ",
    category: "Residential Solar",
    details: " 5 kW rooftop solar system for bungalow ",
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
  assert.equal(valid.normalized.name, "Rohan Deshmukh-Patil");
  assert.equal(valid.normalized.pincode, "400001");
});

test("validateLeadForm rejects honeypot submissions", () => {
  const bot = validateLeadForm({
    name: "Jane Anderson",
    phone: "9876543210",
    email: "jane@example.com",
    pincode: "400001",
    category: "Commercial Solar",
    details: "10 kW office rooftop",
    website: "https://spam.example",
  });
  assert.equal(bot.honeypotTriggered, true);
  assert.equal(bot.isValid, false);
});

test("validateQuoteForm validates Unicode name/city, email, mobile, non-negative 2-decimal bill, and honeypot", () => {
  const validUnicode = validateQuoteForm({
    name: "José Álvarez",
    email: "jose@example.com",
    mobile: "09876543210",
    city: "München",
    bill: "3200.50",
  });
  assert.equal(validUnicode.isValid, true);
  assert.deepEqual(validUnicode.errors, {});

  const zeroBill = validateQuoteForm({
    name: "Ananya Rao",
    email: "ananya@example.in",
    mobile: "9876543210",
    city: "Bengaluru",
    bill: "0",
  });
  assert.equal(zeroBill.isValid, true);

  const badBills = ["-10", "123.456", "NaN", "Infinity", "abc", "   "];
  for (const bill of badBills) {
    const res = validateQuoteForm({
      name: "Ananya Rao",
      email: "ananya@example.in",
      mobile: "9876543210",
      city: "Bengaluru",
      bill,
    });
    assert.equal(res.isValid, false, `Expected bill ${JSON.stringify(bill)} to fail`);
    assert.ok(res.errors.bill);
  }

  const badCityAndEmail = validateQuoteForm({
    name: "Ananya Rao",
    email: "not-an-email",
    mobile: "9876543210",
    city: "12345",
    bill: "5000",
  });
  assert.equal(badCityAndEmail.isValid, false);
  assert.ok(badCityAndEmail.errors.email);
  assert.ok(badCityAndEmail.errors.city);

  const bot = validateQuoteForm({
    name: "Ananya Rao",
    email: "ananya@example.in",
    mobile: "9876543210",
    city: "Bengaluru",
    bill: "5000",
    website: "bot",
  });
  assert.equal(bot.honeypotTriggered, true);
  assert.equal(bot.isValid, false);
});

test("createSubmissionSignature normalizes whitespace for duplicate-submission prevention", () => {
  const sigA = createSubmissionSignature({
    name: "  Jane Anderson ",
    email: "jane@example.com",
  });
  const sigB = createSubmissionSignature({
    email: " jane@example.com ",
    name: "Jane Anderson",
  });
  const sigC = createSubmissionSignature({
    name: "Jane Anderson",
    email: "jane2@example.com",
  });

  assert.equal(sigA, sigB);
  assert.notEqual(sigA, sigC);
});
