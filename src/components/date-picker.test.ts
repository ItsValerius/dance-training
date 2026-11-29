import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultDue } from "./date-picker.tsx";

const now = new Date(2026, 10, 29, 15, 30); // Sun 29 Nov 2026, afternoon

test("a copy is due a week after the original", () => {
  assert.equal(defaultDue(7, now, "2026-12-06"), "2026-12-13");
});

test("a week after the original still counts when it is today", () => {
  assert.equal(defaultDue(7, now, "2026-11-22"), "2026-11-29");
});

test("a copy of an old plan falls back to a week from today, never into the past", () => {
  assert.equal(defaultDue(7, now, "2026-10-01"), "2026-12-06");
});

test("a new plan is due a week from today, across the month end", () => {
  assert.equal(defaultDue(7, now), "2026-12-06");
});
