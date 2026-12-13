/**
 * Holy days and festivals that follow from the calendar alone: days keyed by
 * (Myanmar month, moon phase). Only uncontroversial entries ship here. There are no
 * doctrinal descriptions, and government public holidays are not included because
 * they are set by decree.
 */
import type { MonthKey, MoonPhase, MyanmarDate } from "./types.js";

export interface HolyDay {
  /** Stable identifier. */
  readonly id: string;
  readonly month: MonthKey;
  readonly moonPhase: MoonPhase;
  /** Plain names: the month and the phase only. */
  readonly names: { readonly en: string; readonly my: string };
}

/**
 * The shipped table. `waso` is the (second) Waso, so in a watat year the First Waso
 * full moon is not listed.
 */
export const HOLY_DAYS: readonly HolyDay[] = [
  {
    id: "kason-full-moon",
    month: "kason",
    moonPhase: "full",
    names: { en: "Kason full moon", my: "ကဆုန်လပြည့်" },
  },
  {
    id: "waso-full-moon",
    month: "waso",
    moonPhase: "full",
    names: { en: "Waso full moon", my: "ဝါဆိုလပြည့်" },
  },
  {
    id: "thadingyut-full-moon",
    month: "thadingyut",
    moonPhase: "full",
    names: { en: "Thadingyut full moon", my: "သီတင်းကျွတ်လပြည့်" },
  },
  {
    id: "tazaungmon-full-moon",
    month: "tazaungmon",
    moonPhase: "full",
    names: { en: "Tazaungmon full moon", my: "တန်ဆောင်မုန်းလပြည့်" },
  },
  {
    id: "tabaung-full-moon",
    month: "tabaung",
    moonPhase: "full",
    names: { en: "Tabaung full moon", my: "တပေါင်းလပြည့်" },
  },
];

/** Holy days that fall on `date`, from `table` (the shipped table by default). */
export function holyDaysOn(date: MyanmarDate, table: readonly HolyDay[] = HOLY_DAYS): HolyDay[] {
  return table.filter((h) => h.month === date.month && h.moonPhase === date.moonPhase);
}
