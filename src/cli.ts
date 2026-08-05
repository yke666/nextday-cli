import { pathToFileURL } from "node:url";

import {
  formatISODate,
  nextWeekday,
  parseISODate,
  weekdayOf,
} from "./weekday.ts";

export interface Options {
  date: string;
  weekday: string;
  json: boolean;
}

const USAGE = "usage: nextday YYYY-MM-DD --weekday NAME [--json]";

export function parseArgs(argv: string[]): Options {
  const rest: string[] = [];
  let weekday = "";
  let json = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === "--weekday" || token === "-w") {
      weekday = argv[index + 1] ?? "";
      index += 1;
    } else if (token === "--json") {
      json = true;
    } else if (token === "--help" || token === "-h") {
      throw new Error(USAGE);
    } else {
      rest.push(token);
    }
  }

  if (rest.length !== 1) {
    throw new Error(`expected one date argument. ${USAGE}`);
  }
  if (!weekday) {
    throw new Error(`missing --weekday. ${USAGE}`);
  }
  return { date: rest[0], weekday, json };
}

export function run(argv: string[]): number {
  let options: Options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error((error as Error).message);
    return 2;
  }

  try {
    const start = parseISODate(options.date);
    const result = nextWeekday(start, options.weekday);
    if (options.json) {
      console.log(
        JSON.stringify({
          from: formatISODate(start),
          fromWeekday: weekdayOf(start),
          target: result.weekday,
          date: formatISODate(result.date),
          daysAhead: result.daysAhead,
        }),
      );
    } else {
      console.log(
        `Next ${result.weekday} after ${formatISODate(start)} is ` +
          `${formatISODate(result.date)} (${result.daysAhead} days).`,
      );
    }
    return 0;
  } catch (error) {
    const message = (error as Error).message;
    console.error(message);
    return message.startsWith("unknown weekday") ? 1 : 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = run(process.argv.slice(2));
}
