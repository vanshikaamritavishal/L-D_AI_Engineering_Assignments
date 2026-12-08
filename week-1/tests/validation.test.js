import test from "node:test";
import assert from "node:assert/strict";
import { validateSupportRequest } from "../01-customer-support/validation.js";
import { validateEvaluateRequest } from "../02-interview-feedback/validation.js";
import { hasValidScore } from "../02-interview-feedback/prompt.js";
import { validateCareerRequest } from "../03-career-research/validation.js";
import { validatePromptBody } from "../shared/validate.js";

const support = { customerName: "Rahul", complaint: "I received a damaged product yesterday.", tone: "professional" };

test("01: valid request passes, tone is normalised", () => {
  const r = validateSupportRequest({ ...support, tone: " Friendly " });
  assert.equal(r.errors.length, 0);
  assert.equal(r.value.tone, "friendly");
});

test("01: empty / blank / non-string complaint is rejected", () => {
  for (const complaint of ["", "   ", 42, null, undefined]) {
    assert.ok(validateSupportRequest({ ...support, complaint }).errors.length > 0);
  }
});

test("01: unsupported tone, missing fields and non-object body are rejected", () => {
  assert.ok(validateSupportRequest({ ...support, tone: "angry" }).errors.length > 0);
  assert.ok(validateSupportRequest({ complaint: "x" }).errors.length >= 2);
  assert.ok(validateSupportRequest(undefined).errors.length > 0);
  assert.ok(validateSupportRequest([]).errors.length > 0);
});

const interview = {
  topic: "JavaScript",
  difficulty: "beginner",
  question: "What is a closure?",
  candidateAnswer: "A function inside a function.",
};

test("02: valid request passes; optional referenceAnswer works", () => {
  assert.equal(validateEvaluateRequest(interview).errors.length, 0);
  assert.equal(validateEvaluateRequest({ ...interview, referenceAnswer: "ref" }).value.referenceAnswer, "ref");
});

test("02: empty or whitespace-only answer is rejected, bad referenceAnswer is rejected", () => {
  assert.ok(validateEvaluateRequest({ ...interview, candidateAnswer: "" }).errors.length > 0);
  assert.ok(validateEvaluateRequest({ ...interview, candidateAnswer: "   " }).errors.length > 0);
  assert.ok(validateEvaluateRequest({ ...interview, referenceAnswer: 5 }).errors.length > 0);
});

test("02: score format check", () => {
  assert.equal(hasValidScore("Score: 4/10\nVerdict: Partially correct"), true);
  assert.equal(hasValidScore("Score: 11/10"), false);
  assert.equal(hasValidScore("no score here"), false);
});

const career = { targetRole: "Backend Developer", currentSkills: ["JavaScript", "Node.js"], experienceLevel: "Fresher", location: "India" };

test("03: valid request passes and empty skills array is allowed", () => {
  assert.equal(validateCareerRequest(career).errors.length, 0);
  assert.equal(validateCareerRequest({ ...career, currentSkills: [] }).errors.length, 0);
});

test("03: missing role, non-array skills, non-string skill items are rejected", () => {
  assert.ok(validateCareerRequest({ ...career, targetRole: undefined }).errors.length > 0);
  assert.ok(validateCareerRequest({ ...career, currentSkills: "JavaScript" }).errors.length > 0);
  assert.ok(validateCareerRequest({ ...career, currentSkills: ["JS", 5] }).errors.length > 0);
  assert.ok(validateCareerRequest({ ...career, currentSkills: undefined }).errors.length > 0);
});

test("03 bonus: weeksAvailable must be an integer 1-52", () => {
  assert.equal(validateCareerRequest({ ...career, weeksAvailable: 8 }).value.weeksAvailable, 8);
  for (const w of [0, -1, 2.5, "4", 100]) {
    assert.ok(validateCareerRequest({ ...career, weeksAvailable: w }).errors.length > 0);
  }
});

test("04-06: prompt body validation", () => {
  assert.equal(validatePromptBody({ prompt: "hello" }).errors.length, 0);
  for (const bad of [{}, { prompt: "" }, { prompt: "  " }, { prompt: 5 }, null, "text"]) {
    assert.ok(validatePromptBody(bad).errors.length > 0);
  }
});
