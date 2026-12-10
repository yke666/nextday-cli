import assert from "node:assert/strict";
import test from "node:test";

import { formatISODate, nextWeekday, parseISODate } from "../src/weekday.ts";

test("leap day followed by monday", () => {
  const result = nextWeekday(parseISODate("2024-02-29"), "mon");
  assert.equal(formatISODate(result.date), "2024-03-04");
  assert.equal(result.daysAhead, 4);
});

test("search crosses into the next year", () => {
  const result = nextWeekday(parseISODate("2024-12-28"), "thursday");
  assert.equal(formatISODate(result.date), "2025-01-02");
});
