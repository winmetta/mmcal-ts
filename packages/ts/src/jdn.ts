import { CalendarRangeError, type GregorianDate } from "./types.js";

/** First supported Gregorian year. */
export const MIN_YEAR = 1900;
/** Last supported Gregorian year. */
export const MAX_YEAR = 2100;

/**
 * Julian Day Number of a proleptic Gregorian date (integer, the day that starts at
 * the preceding midnight). Pure integer arithmetic: no `Date`, so no time zone drift.
 * Same formula as mmcal's `w2j` for dates after 1752.
 */
export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Proleptic Gregorian date of a Julian Day Number (same algorithm as mmcal's `j2w`). */
export function jdnToGregorian(jdn: number): GregorianDate {
  let j = jdn - 1721119;
  let y = Math.floor((4 * j - 1) / 146097);
  j = 4 * j - 1 - 146097 * y;
  let d = Math.floor(j / 4);
  j = Math.floor((4 * d + 3) / 1461);
  d = 4 * d + 3 - 1461 * j;
  d = Math.floor((d + 4) / 4);
  let m = Math.floor((5 * d - 3) / 153);
  d = 5 * d - 3 - 153 * m;
  d = Math.floor((d + 5) / 5);
  y = 100 * y + j;
  if (m < 10) {
    m += 3;
  } else {
    m -= 9;
    y += 1;
  }
  return { year: y, month: m, day: d };
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Throws `CalendarRangeError` unless `date` is a real Gregorian date within 1900 to 2100. */
export function assertSupportedGregorian(date: GregorianDate): void {
  const { year, month, day } = date;
  if (![year, month, day].every(Number.isInteger)) {
    throw new CalendarRangeError("Year, month and day must be integers.");
  }
  if (year < MIN_YEAR || year > MAX_YEAR) {
    throw new CalendarRangeError(
      `Year ${year} is outside the supported range ${MIN_YEAR} to ${MAX_YEAR}.`,
    );
  }
  const lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > lengths[month - 1]!) {
    throw new CalendarRangeError(`${year}-${month}-${day} is not a valid Gregorian date.`);
  }
}
