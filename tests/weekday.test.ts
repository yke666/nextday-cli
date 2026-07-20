import assert from "node:assert/strict";
import test from "node:test";

import {
  addDays,
  formatISODate,
  nextWeekday,
  parseISODate,
  weekdayIndex,
  weekdayOf,
} from "../src/weekday.ts";

test("parses a valid ISO date", () => {
  const parts = parseISODate("2024-03-01");
  assert.deepEqual(parts, { year: 2024, month: 3, day: 1 });
  assert.equal(formatISODate(parts), "2024-03-01");
});

test("rejects malformed and impossible dates", () => {
  assert.throws(() => parseISODate("2024-3-1"), /expected YYYY-MM-DD/);
  assert.throws(() => parseISODate("2024-02-30"), /invalid calendar date/);
  assert.throws(() => parseISODate("2023-02-29"), /invalid calendar date/);
});

test("accepts leap day in a leap year", () => {
  const parts = parseISODate("2024-02-29");
  assert.equal(parts.day, 29);
  assert.equal(weekdayOf(parts), "thursday");
});

test("resolves full names and abbreviations", () => {
  assert.equal(weekdayIndex("friday"), 5);
  assert.equal(weekdayIndex("Fri"), 5);
  assert.equal(weekdayIndex("  MON "), 1);
  assert.throws(() => weekdayIndex("fryday"), /unknown weekday/);
});

test("finds the next friday after a friday", () => {
  const start = parseISODate("2024-03-01");
  const result = nextWeekday(start, "fri");
  assert.equal(formatISODate(result.date), "2024-03-08");
  assert.equal(result.weekday, "friday");
  assert.equal(result.daysAhead, 7);
});

test("finds the next weekday inside the same week", () => {
  const result = nextWeekday(parseISODate("2024-03-01"), "sunday");
  assert.equal(formatISODate(result.date), "2024-03-03");
  assert.equal(result.daysAhead, 2);
});

test("crosses month and year boundaries", () => {
  const monthEnd = nextWeekday(parseISODate("2024-03-29"), "monday");
  assert.equal(formatISODate(monthEnd.date), "2024-04-01");
  const yearEnd = nextWeekday(parseISODate("2024-12-31"), "wednesday");
  assert.equal(formatISODate(yearEnd.date), "2025-01-01");
});

test("adds negative and positive offsets", () => {
  const base = parseISODate("2024-03-01");
  assert.equal(formatISODate(addDays(base, 1)), "2024-03-02");
  assert.equal(formatISODate(addDays(base, -1)), "2024-02-29");
  assert.throws(() => addDays(base, 1.5), /integer/);
});
