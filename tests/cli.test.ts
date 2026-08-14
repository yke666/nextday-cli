import assert from "node:assert/strict";
import test from "node:test";

import { parseArgs, run } from "../src/cli.ts";

test("parses the weekday flag and json switch", () => {
  const options = parseArgs(["2024-03-01", "--weekday", "fri", "--json"]);
  assert.equal(options.date, "2024-03-01");
  assert.equal(options.weekday, "fri");
  assert.equal(options.json, true);
});

test("rejects missing weekday", () => {
  assert.throws(() => parseArgs(["2024-03-01"]), /missing --weekday/);
});

test("rejects extra positional arguments", () => {
  assert.throws(
    () => parseArgs(["2024-03-01", "2024-03-02", "--weekday", "fri"]),
    /expected one date argument/,
  );
});

test("returns 2 for malformed arguments", () => {
  assert.equal(run(["not-a-date", "--weekday", "fri"]), 1);
  assert.equal(run(["2024-03-01"]), 2);
});

test("returns 1 for unknown weekdays", () => {
  assert.equal(run(["2024-03-01", "--weekday", "fryday"]), 1);
});
