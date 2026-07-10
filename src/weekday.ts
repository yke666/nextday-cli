export const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export type WeekdayName = (typeof WEEKDAYS)[number];

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export interface NextWeekdayResult {
  date: DateParts;
  weekday: WeekdayName;
  daysAhead: number;
}

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse a strict YYYY-MM-DD string and reject impossible calendar dates. */
export function parseISODate(input: string): DateParts {
  const match = ISO_PATTERN.exec(input.trim());
  if (!match) {
    throw new Error(`expected YYYY-MM-DD, received "${input}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`invalid calendar date "${input}"`);
  }
  return { year, month, day };
}

/** Render date parts back into the canonical ISO form. */
export function formatISODate(parts: DateParts): string {
  const year = String(parts.year).padStart(4, "0");
  const month = String(parts.month).padStart(2, "0");
  const day = String(parts.day).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Convert to a UTC Date so day arithmetic never depends on the host zone. */
export function toUTC(parts: DateParts): Date {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
}

/** Report which weekday a calendar date falls on. */
export function weekdayOf(parts: DateParts): WeekdayName {
  return WEEKDAYS[toUTC(parts).getUTCDay()];
}

/** Resolve a weekday name or three-letter abbreviation to an index. */
export function weekdayIndex(name: string): number {
  const cleaned = name.trim().toLowerCase();
  const full = WEEKDAYS.findIndex((day) => day === cleaned);
  if (full !== -1) {
    return full;
  }
  const short = WEEKDAYS.findIndex((day) => day.slice(0, 3) === cleaned);
  if (short !== -1) {
    return short;
  }
  throw new Error(`unknown weekday "${name}"`);
}

/** Shift a date by a whole number of days. */
export function addDays(parts: DateParts, amount: number): DateParts {
  if (!Number.isInteger(amount)) {
    throw new Error("day offset must be an integer");
  }
  const shifted = toUTC(parts);
  shifted.setUTCDate(shifted.getUTCDate() + amount);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

/**
 * Find the first date strictly after `from` that lands on the target weekday.
 * If `from` already matches, the answer is seven days later.
 */
export function nextWeekday(from: DateParts, target: string): NextWeekdayResult {
  const targetIndex = weekdayIndex(target);
  const startIndex = toUTC(from).getUTCDay();
  let daysAhead = (targetIndex - startIndex + 7) % 7;
  if (daysAhead === 0) {
    daysAhead = 7;
  }
  return {
    date: addDays(from, daysAhead),
    weekday: WEEKDAYS[targetIndex],
    daysAhead,
  };
}
