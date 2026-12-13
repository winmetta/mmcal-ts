/** A calendar date in the proleptic Gregorian calendar. Never a timestamp. */
export interface GregorianDate {
  readonly year: number;
  /** 1 to 12. */
  readonly month: number;
  /** 1 to 31. */
  readonly day: number;
}

/**
 * Myanmar month keys. The numeric code in `MONTH_CODES` is the one used by
 * Cool-Emerald's mmcal (Tagu = 1, Kason = 2, Nayon = 3, First Waso = 0, Waso = 4, ...).
 *
 * `waso` is the (second) Waso: in a watat (intercalary) year the extra month is
 * `first-waso`, and `waso` is then called Second Waso. `late-tagu` and `late-kason`
 * are the days of Tagu and Kason that still belong to the old Myanmar year, because the
 * year number changes at Thingyan and not on 1 Tagu.
 */
export type MonthKey =
  | "first-waso"
  | "tagu"
  | "kason"
  | "nayon"
  | "waso"
  | "wagaung"
  | "tawthalin"
  | "thadingyut"
  | "tazaungmon"
  | "nadaw"
  | "pyatho"
  | "tabodwe"
  | "tabaung"
  | "late-tagu"
  | "late-kason";

/** Moon phase of a day: waxing (လဆန်း), full, waning (လဆုတ်) or new (the last day of the month). */
export type MoonPhase = "waxing" | "full" | "waning" | "new";

/** Year type: a common year, or a watat year with a little (30 day) or big (31 day) Waso. */
export type YearType = "common" | "little-watat" | "big-watat";

/** Weekday, 0 = Sunday to 6 = Saturday (the same order as `Date#getUTCDay`). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** The facts about one Myanmar date. Nothing here depends on religious convention. */
export interface MyanmarDate {
  /** Myanmar Era (Sakarat) year. It changes at Thingyan, not on 1 Tagu. */
  readonly myanmarYear: number;
  /** Sasana (Buddhist Era) year, counted as Myanmar year + 1182 (see `sasanaYear` for variants). */
  readonly sasanaYear: number;
  readonly yearType: YearType;
  /** True in a watat year (a year with an intercalary month, First Waso). */
  readonly isWatat: boolean;
  readonly month: MonthKey;
  /** mmcal's numeric month code (0 to 14). */
  readonly monthCode: number;
  /** Day of the month, 1 to 30. */
  readonly day: number;
  /** Days in this month: 29 or 30. */
  readonly monthLength: 29 | 30;
  /** Day within the fortnight, 1 to 15. For the full moon this is 15; for the new moon 15, or 14 in a 29-day month. */
  readonly fortnightDay: number;
  readonly moonPhase: MoonPhase;
  readonly weekday: Weekday;
  /** Julian Day Number (integer, noon-based) of this civil day. */
  readonly julianDayNumber: number;
  readonly gregorian: GregorianDate;
}

/** Facts about one Myanmar year. */
export interface MyanmarYearInfo {
  readonly myanmarYear: number;
  readonly sasanaYear: number;
  readonly yearType: YearType;
  readonly isWatat: boolean;
  /** Length of the lunar year in days: 354, 384 or 385. */
  readonly yearLength: 354 | 384 | 385;
  /** Gregorian date of 1 Tagu (start of the lunar year). */
  readonly firstDayOfTagu: GregorianDate;
  /** Gregorian date of the (second) Waso full moon. */
  readonly wasoFullMoon: GregorianDate;
  /** True if the watat calculation disagrees with the neighbouring years (mmcal's `werr`). */
  readonly watatDiscrepancy: boolean;
}

/** Thingyan (water festival) days at the start of a Myanmar year. */
export interface Thingyan {
  readonly myanmarYear: number;
  /** Akyo, the day before Akya. */
  readonly akyo: GregorianDate;
  /** Akya, the first main day of the festival. */
  readonly akya: GregorianDate;
  /** The Akyat days between Akya and Atat (possibly none). */
  readonly akyat: readonly GregorianDate[];
  /** Atat, the last day of the old year. */
  readonly atat: GregorianDate;
  /** Myanmar New Year's Day, the day after Atat. */
  readonly newYearDay: GregorianDate;
}

/** Thrown for dates outside the supported range or invalid dates. */
export class CalendarRangeError extends RangeError {
  constructor(message: string) {
    super(message);
    this.name = "CalendarRangeError";
  }
}
