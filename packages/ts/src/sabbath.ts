/**
 * Sabbath (uposatha) days. This is a convention, not a fact of the calendar, so it
 * lives apart from the engine, as a rule table you can replace. When no rule is passed,
 * the four-day rule `RULE_MMCAL` is used: that default follows a Win Metta
 * decision, and teachers may still choose another rule, such as `RULE_WITH_FOURTEENTH`.
 */
import { fromJdnUnchecked } from "./calendar.js";
import type { MyanmarDate } from "./types.js";

/**
 * A Sabbath rule, in fortnight days. The full moon and the new moon (the last day of
 * the month) are listed by flag.
 */
export interface SabbathRule {
  /** Fortnight days of the waxing half (1 to 14) that are Sabbath days, e.g. `[8]`. */
  readonly waxingDays: readonly number[];
  /** Fortnight days of the waning half (1 to 14) that are Sabbath days, e.g. `[8]`. */
  readonly waningDays: readonly number[];
  readonly fullMoon: boolean;
  /** The last day of the month (29th or 30th). */
  readonly newMoon: boolean;
}

/**
 * mmcal's rule (Cool-Emerald): waxing 8, full moon, waning 8 and the last day of the month
 * (day 8, 15, 23 and the month's last day). Four days a month. This is the default rule.
 */
export const RULE_MMCAL: SabbathRule = {
  waxingDays: [8],
  waningDays: [8],
  fullMoon: true,
  newMoon: true,
};

/**
 * Six-day variant: mmcal's days plus the 14th of each fortnight (waxing 14 and waning 14).
 * Not in mmcal; ships as an option only. In a 29-day month, waning 14 is the last day.
 */
export const RULE_WITH_FOURTEENTH: SabbathRule = {
  waxingDays: [8, 14],
  waningDays: [8, 14],
  fullMoon: true,
  newMoon: true,
};

/** True if `date` is a Sabbath day under `rule` (`RULE_MMCAL` if omitted). */
export function isSabbath(date: MyanmarDate, rule: SabbathRule = RULE_MMCAL): boolean {
  switch (date.moonPhase) {
    case "full":
      return rule.fullMoon;
    case "new":
      return rule.newMoon;
    case "waxing":
      return rule.waxingDays.includes(date.fortnightDay);
    case "waning":
      return rule.waningDays.includes(date.fortnightDay);
  }
}

/** True if the day after `date` is a Sabbath day (the Sabbath eve), under `rule` (`RULE_MMCAL` if omitted). */
export function isSabbathEve(date: MyanmarDate, rule: SabbathRule = RULE_MMCAL): boolean {
  return isSabbath(fromJdnUnchecked(date.julianDayNumber + 1), rule);
}
