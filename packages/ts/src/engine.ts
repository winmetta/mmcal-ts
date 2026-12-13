/**
 * Myanmar calendar engine: the year, month and day calculations of mmcal's
 * `ceMmDateTime` (Yan Naing Aye, MIT licence), ported to TypeScript.
 * Algorithm: http://cool-emerald.blogspot.com/2013/06/algorithm-program-and-calculation-of.html
 *
 * All functions work on integer Julian Day Numbers, never on timestamps. The Myanmar
 * civil day starts at midnight (Myanmar time, UTC+6:30), so a calendar date is enough.
 * These low-level functions accept any year; the public entry points in `calendar.ts`
 * restrict the range.
 */
import { getEraConstants } from "./era.js";

/** Solar year in days (365.2587565). */
export const SOLAR_YEAR = 1577917828.0 / 4320000.0;
/** Lunar month in days (29.53058795). */
export const LUNAR_MONTH = 1577917828.0 / 53433336.0;
/** Beginning of 0 ME for Myanmar time (as a Julian Day Number with fraction). */
export const ZERO_YEAR_EPOCH = 1954168.050623;

export interface WatatResult {
  /** Full moon day of the (second) Waso as a Julian Day Number (only meaningful in a watat year). */
  readonly fullMoon: number;
  readonly watat: 0 | 1;
}

/** Is this Myanmar year a watat year, and when is its Waso full moon (mmcal `cal_watat`). */
export function calculateWatat(myanmarYear: number): WatatResult {
  const c = getEraConstants(myanmarYear);
  const thresholdToAdjust = (SOLAR_YEAR / 12 - LUNAR_MONTH) * (12 - c.numberOfMonths);
  let excessDays = (SOLAR_YEAR * (myanmarYear + 3739)) % LUNAR_MONTH;
  if (excessDays < thresholdToAdjust) excessDays += LUNAR_MONTH;
  const fullMoon = Math.round(
    SOLAR_YEAR * myanmarYear + ZERO_YEAR_EPOCH - excessDays + 4.5 * LUNAR_MONTH + c.watatOffset,
  );
  let watat: number;
  if (c.eraId >= 2) {
    // Second era or later: watat from the excess days.
    const thresholdWatat = LUNAR_MONTH - (SOLAR_YEAR / 12 - LUNAR_MONTH) * c.numberOfMonths;
    watat = excessDays >= thresholdWatat ? 1 : 0;
  } else {
    // First era: 19-year Metonic cycle, watat if the remainder is 2, 5, 7, 10, 13, 15 or 18.
    watat = (myanmarYear * 7 + 2) % 19;
    if (watat < 0) watat += 19;
    watat = Math.floor(watat / 12);
  }
  watat ^= c.watatException;
  return { fullMoon, watat: watat as 0 | 1 };
}

export interface YearResult {
  /** 0 = common, 1 = little watat, 2 = big watat. */
  readonly yearType: 0 | 1 | 2;
  /** First day of Tagu as a Julian Day Number. */
  readonly firstDayOfTagu: number;
  /** Full moon day of the (second) Waso as a Julian Day Number. */
  readonly fullMoon: number;
  /** mmcal's `werr`: true if the watat calculation is inconsistent with the previous watat year. */
  readonly watatDiscrepancy: boolean;
}

/** Year type, first day of Tagu and Waso full moon of a Myanmar year (mmcal `cal_my`). */
export function calculateYear(myanmarYear: number): YearResult {
  const thisYear = calculateWatat(myanmarYear);
  let yearType: number = thisYear.watat;
  let yd = 0;
  let previous: WatatResult;
  do {
    yd++;
    previous = calculateWatat(myanmarYear - yd);
  } while (previous.watat === 0 && yd < 3);
  let discrepancy = false;
  let fullMoon: number;
  if (yearType) {
    const nd = (thisYear.fullMoon - previous.fullMoon) % 354;
    yearType = (Math.floor(nd / 31) + 1) as 1 | 2;
    fullMoon = thisYear.fullMoon;
    if (nd !== 30 && nd !== 31) discrepancy = true;
  } else {
    fullMoon = previous.fullMoon + 354 * yd;
  }
  const firstDayOfTagu = previous.fullMoon + 354 * yd - 102;
  return { yearType: yearType as 0 | 1 | 2, firstDayOfTagu, fullMoon, watatDiscrepancy: discrepancy };
}

/** Length of a month: 29 or 30 days (mmcal `cal_mml`). `code` is mmcal's month code. */
export function monthLength(code: number, yearType: number): 29 | 30 {
  let length = 30 - (code % 2);
  if (code === 3) length += Math.floor(yearType / 2); // Nayon in a big watat year
  return length as 29 | 30;
}

/** Year length in days: 354, 384 or 385 (mmcal `cal_myl`). */
export function yearLength(yearType: number): 354 | 384 | 385 {
  return (354 + (1 - Math.floor(1 / (yearType + 1))) * 30 + Math.floor(yearType / 2)) as
    | 354
    | 384
    | 385;
}

/** Moon phase code 0 = waxing, 1 = full, 2 = waning, 3 = new (mmcal `cal_mp`). */
export function moonPhaseCode(day: number, code: number, yearType: number): 0 | 1 | 2 | 3 {
  const length = monthLength(code, yearType);
  return (Math.floor((day + 1) / 16) + Math.floor(day / 16) + Math.floor(day / length)) as
    | 0
    | 1
    | 2
    | 3;
}

/** Fortnight day 1 to 15 from the day of the month (mmcal `cal_mf`). */
export function fortnightDay(day: number): number {
  return day - 15 * Math.floor(day / 16);
}

export interface MyanmarFields {
  readonly yearType: 0 | 1 | 2;
  readonly myanmarYear: number;
  /** mmcal month code, 0 to 14. */
  readonly monthCode: number;
  readonly day: number;
}

/** Julian Day Number to Myanmar date (mmcal `j2m`). */
export function jdnToMyanmar(jdn: number): MyanmarFields {
  const myanmarYear = Math.floor((jdn - 0.5 - ZERO_YEAR_EPOCH) / SOLAR_YEAR);
  const yo = calculateYear(myanmarYear);
  let dd = jdn - yo.firstDayOfTagu + 1; // day count
  const b = Math.floor(yo.yearType / 2);
  const c = Math.floor(1 / (yo.yearType + 1)); // 1 in a common year
  const myl = 354 + (1 - c) * 30 + b; // year length
  const mmt = Math.floor((dd - 1) / myl); // 1 for the late months, else 0
  dd -= mmt * myl;
  const a = Math.floor((dd + 423) / 512);
  let mm = Math.floor((dd - b * a + c * a * 30 + 29.26) / 29.544);
  const e = Math.floor((mm + 12) / 16);
  const f = Math.floor((mm + 11) / 16);
  const md = dd - Math.floor(29.544 * mm - 29.26) - b * e + c * f * 30;
  mm += f * 3 - e * 4 + 12 * mmt;
  return { yearType: yo.yearType, myanmarYear, monthCode: mm, day: md };
}

/** Myanmar date to Julian Day Number (mmcal `m2j`). */
export function myanmarToJdn(myanmarYear: number, monthCode: number, day: number): number {
  const yo = calculateYear(myanmarYear);
  const mmt = Math.floor(monthCode / 13);
  let mm = (monthCode % 13) + mmt;
  const b = Math.floor(yo.yearType / 2);
  const c = 1 - Math.floor((yo.yearType + 1) / 2);
  mm += 4 - Math.floor((mm + 15) / 16) * 4 + Math.floor((mm + 12) / 16);
  let dd =
    day +
    Math.floor(29.544 * mm - 29.26) -
    c * Math.floor((mm + 11) / 16) * 30 +
    b * Math.floor((mm + 12) / 16);
  const myl = 354 + (1 - c) * 30 + b;
  dd += mmt * myl;
  return dd + yo.firstDayOfTagu - 1;
}

/** Thingyan times for a Myanmar year as unrounded Julian dates (mmcal `cal_holiday`). */
export function thingyanTimes(myanmarYear: number): { akya: number; atat: number } {
  const atat = SOLAR_YEAR * myanmarYear + ZERO_YEAR_EPOCH;
  const akya = atat - (myanmarYear >= 1312 ? 2.169918982 : 2.1675);
  return { akya, atat };
}

/** Weekday in mmcal's order: 0 = Saturday, 1 = Sunday, ..., 6 = Friday. */
export function weekdayCodeMmcal(jdn: number): number {
  return (jdn + 2) % 7;
}
