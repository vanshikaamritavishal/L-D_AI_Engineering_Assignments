import test from "node:test";
import assert from "node:assert/strict";
import { lookupUniversityInformation } from "../04-university-helpdesk/lookup.js";

test("04: exact, case-insensitive and padded topics match", () => {
  for (const t of ["library", "LIBRARY", "  Library  "]) {
    const r = lookupUniversityInformation(t);
    assert.equal(r.found, true);
    assert.match(r.results[0].information, /8 AM to 10 PM/);
  }
});

test("04: loose matches (exam, fee, attendance policy)", () => {
  assert.equal(lookupUniversityInformation("exam").results[0].topic, "examination");
  assert.equal(lookupUniversityInformation("fee").results[0].topic, "fees");
  assert.equal(lookupUniversityInformation("attendance policy").results[0].topic, "attendance");
});

test("04: unknown or empty topic returns not-found with available topics", () => {
  for (const t of ["hostel wifi", "", "  ", undefined]) {
    const r = lookupUniversityInformation(t);
    assert.equal(r.found, false);
    assert.equal(r.availableTopics.length, 6);
  }
});
