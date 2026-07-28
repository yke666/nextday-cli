# nextday-cli

A small command-line utility for a narrow question: given a calendar date,
which date is the next friday (or monday, or any other weekday)?

## Why this exists

Shell date arithmetic differs across platforms, and the usual `date -d`
tricks are not portable. This project keeps the rule explicit and testable.
The calculation is pure UTC arithmetic, so no timezone surprises leak in.

## Behaviour

- Input dates use `YYYY-MM-DD` and are validated as real calendar dates.
- Weekdays accept full names and three-letter abbreviations, case-insensitive.
- A matching weekday on the input date counts as "today", so the result is
  always strictly after the given date (one full week ahead in that case).
- Month and year rollovers are handled by UTC date shifting.

## Usage

```
node --experimental-strip-types src/cli.ts 2024-03-01 --weekday fri
```

Output:

```
Next friday after 2024-03-01 is 2024-03-08 (7 days).
```

Add `--json` for a machine-readable object instead of the sentence.

## Exit codes

- `0` the calculation succeeded.
- `1` the date or weekday was rejected.
- `2` the arguments were malformed.

## Caveats

- Dates before 1000-01-01 are accepted syntactically but not a design goal.
- Only the Gregorian calendar is considered.
- No locale-aware weekday names; English only.

## Tests

```
npm test
```

The suite uses the Node test runner and covers parsing, rollover, and the
strictly-after rule.
