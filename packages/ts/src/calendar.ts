import {
  calculateYear,
  fortnightDay,
  jdnToMyanmar,
  monthLength,
  moonPhaseCode,
  myanmarToJdn,
  thingyanTimes,
  yearLength,
} from "./engine.js";
import {
  assertSupportedGregorian,
  gregorianToJdn,
  jdnToGregorian,
  MAX_YEAR,
  MIN_YEAR,
} from "./jdn.js";
import {
  CalendarRangeError,
  type GregorianDate,
  type MonthKey,
  type MoonPhase,
  type MyanmarDate,
  type MyanmarYearInfo,
  type Thingyan,
  type Weekday,
  type YearType,
} from "./types.js";

/** Month keys indexed by mmcal's month code (0 to 14). */
export const MONTH_KEYS: readonly MonthKey[] = [
  "first-waso",
  "tagu",
  "kason",
  "nayon",
  "waso",
  "wagaung",
  "tawthalin",
  "thadingyut",
  "tazaungmon",
  "nadaw",
  "pyatho",
  "tabodwe",
  "tabaung",
  "late-tagu",
  "late-kason",
];

const MOON_PHASES: readonly MoonPhase[] = ["waxing", "full", "waning", "new"];
const YEAR_TYPES: readonly YearType[] = ["common", "little-watat", "big-watat"];

/** The supported Gregorian year range, inclusive. */
export const SUPPORTED_RANGE = { minYear: MIN_YEAR, maxYear: MAX_YEAR } as const;

/** Sasana year conventions. `sun` (mmcal default) is Myanmar year + 1182. */
export type SasanaConvention = "sun" | "tagu" | "kason-full-moon";

/**
 * Sasana (Buddhist Era) year of a Myanmar date (mmcal `my2sy`).
 * - `sun`: the year depends only on the sun (changes at Thingyan). The default.
 * - `tagu`: the Sasana year starts on 1 Tagu, so Late Tagu and Late Kason belong to the next year.
 * - `kason-full-moon`: the Sasana year starts on the Kason full moon day.
 */
export function sasanaYear(
  myanmarYear: number,
  month: MonthKey,
  day: number,
  convention: SasanaConvention = "sun",
): number {
  let offset = 1182;
  if (convention === "tagu") {
    if (month === "late-tagu" || month === "late-kason") offset = 1183;
  } else if (convention === "kason-full-moon") {
    if (month === "tagu" || (month === "kason" && day < 15)) offset = 1181;
  }
  return myanmarYear + offset;
}

/**
 * Myanmar date facts for a Gregorian calendar date.
 * @throws CalendarRangeError outside 1900 to 2100 or for a date that does not exist.
 */
export function fromGregorian(year: number, month: number, day: number): MyanmarDate {
  assertSupportedGregorian({ year, month, day });
  return fromJdnUnchecked(gregorianToJdn(year, month, day));
}

/** Like `fromGregorian`, taking a `GregorianDate` object. */
export function fromGregorianDate(date: GregorianDate): MyanmarDate {
  return fromGregorian(date.year, date.month, date.day);
}

/** The Myanmar date for a Julian Day Number inside the supported range. */
export function fromJdn(jdn: number): MyanmarDate {
  if (!Number.isInteger(jdn)) throw new CalendarRangeError("The Julian Day Number must be an integer.");
  const g = jdnToGregorian(jdn);
  assertSupportedGregorian(g);
  return fromJdnUnchecked(jdn);
}

/** Internal: no range check (used for the day after the last supported day). */
export function fromJdnUnchecked(jdn: number): MyanmarDate {
  const m = jdnToMyanmar(jdn);
  const length = monthLength(m.monthCode, m.yearType);
  const phase = moonPhaseCode(m.day, m.monthCode, m.yearType);
  return {
    myanmarYear: m.myanmarYear,
    sasanaYear: sasanaYear(m.myanmarYear, MONTH_KEYS[m.monthCode]!, m.day),
    yearType: YEAR_TYPES[m.yearType]!,
    isWatat: m.yearType > 0,
    month: MONTH_KEYS[m.monthCode]!,
    monthCode: m.monthCode,
    day: m.day,
    monthLength: length,
    fortnightDay: fortnightDay(m.day),
    moonPhase: MOON_PHASES[phase]!,
    weekday: ((jdn + 1) % 7) as Weekday,
    julianDayNumber: jdn,
    gregorian: jdnToGregorian(jdn),
  };
}

/**
 * Gregorian date of a Myanmar date.
 * @throws CalendarRangeError if the month does not exist in that year, the day is outside the
 *   month, or the result is outside 1900 to 2100.
 */
export function toGregorian(myanmarYear: number, month: MonthKey, day: number): GregorianDate {
  const code = MONTH_KEYS.indexOf(month);
  if (code < 0) throw new CalendarRangeError(`Unknown month "${month}".`);
  if (!Number.isInteger(myanmarYear) || !Number.isInteger(day)) {
    throw new CalendarRangeError("Year and day must be integers.");
  }
  const jdn = myanmarToJdn(myanmarYear, code, day);
  const g = jdnToGregorian(jdn);
  assertSupportedGregorian(g);
  // Round trip: reject months that do not exist in this year (for example First Waso in a common year).
  const back = jdnToMyanmar(jdn);
  if (back.myanmarYear !== myanmarYear || back.monthCode !== code || back.day !== day) {
    throw new CalendarRangeError(`${month} ${day} does not exist in Myanmar year ${myanmarYear}.`);
  }
  return g;
}

/**
 * Facts about a Myanmar year. The year must overlap 1900 to 2100 (ME 1261 to 1462). The first
 * year's dates (1 Tagu) may fall in 1899 and the last year's may fall after 2100.
 */
export function yearInfo(myanmarYear: number): MyanmarYearInfo {
  if (!Number.isInteger(myanmarYear)) throw new CalendarRangeError("The year must be an integer.");
  const y = calculateYear(myanmarYear);
  const first = jdnToGregorian(y.firstDayOfTagu);
  if (first.year < MIN_YEAR - 1 || first.year > MAX_YEAR) {
    throw new CalendarRangeError(`Myanmar year ${myanmarYear} is outside the supported range.`);
  }
  return {
    myanmarYear,
    sasanaYear: myanmarYear + 1182,
    yearType: YEAR_TYPES[y.yearType]!,
    isWatat: y.yearType > 0,
    yearLength: yearLength(y.yearType),
    firstDayOfTagu: first,
    wasoFullMoon: jdnToGregorian(y.fullMoon),
    watatDiscrepancy: y.watatDiscrepancy,
  };
}

/** Gregorian date of the (second) Waso full moon of a Myanmar year. */
export function wasoFullMoon(myanmarYear: number): GregorianDate {
  return yearInfo(myanmarYear).wasoFullMoon;
}

/**
 * Thingyan days that begin Myanmar year `myanmarYear` (calculated; the government
 * announces the public holidays separately by decree).
 */
export function thingyan(myanmarYear: number): Thingyan {
  if (!Number.isInteger(myanmarYear)) throw new CalendarRangeError("The year must be an integer.");
  const t = thingyanTimes(myanmarYear);
  const akya = Math.round(t.akya);
  const atat = Math.round(t.atat);
  const g = (jdn: number): GregorianDate => {
    const date = jdnToGregorian(jdn);
    assertSupportedGregorian(date);
    return date;
  };
  const akyat: GregorianDate[] = [];
  for (let j = akya + 1; j < atat; j++) akyat.push(g(j));
  return {
    myanmarYear,
    akyo: g(akya - 1),
    akya: g(akya),
    akyat,
    atat: g(atat),
    newYearDay: g(atat + 1),
  };
}

/** The date `days` after `date` (negative for before). Stays within the supported range. */
export function addDays(date: MyanmarDate, days: number): MyanmarDate {
  return fromJdn(date.julianDayNumber + days);
}

/** Every day of a Gregorian month as Myanmar dates, in order. */
export function gregorianMonth(year: number, month: number): MyanmarDate[] {
  assertSupportedGregorian({ year, month, day: 1 });
  const start = gregorianToJdn(year, month, 1);
  const next = month === 12 ? gregorianToJdn(year + 1, 1, 1) : gregorianToJdn(year, month + 1, 1);
  const days: MyanmarDate[] = [];
  for (let j = start; j < next; j++) days.push(fromJdn(j));
  return days;
}
