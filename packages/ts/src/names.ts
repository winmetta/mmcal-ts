import type { MonthKey, MoonPhase, MyanmarDate, Weekday } from "./types.js";

/** Display languages: English and Myanmar (Burmese) Unicode. */
export type Language = "en" | "my";

const MONTH_NAMES: Record<MonthKey, Record<Language, string>> = {
  "first-waso": { en: "First Waso", my: "ပထမဝါဆို" },
  tagu: { en: "Tagu", my: "တန်ခူး" },
  kason: { en: "Kason", my: "ကဆုန်" },
  nayon: { en: "Nayon", my: "နယုန်" },
  waso: { en: "Waso", my: "ဝါဆို" },
  wagaung: { en: "Wagaung", my: "ဝါခေါင်" },
  tawthalin: { en: "Tawthalin", my: "တော်သလင်း" },
  thadingyut: { en: "Thadingyut", my: "သီတင်းကျွတ်" },
  tazaungmon: { en: "Tazaungmon", my: "တန်ဆောင်မုန်း" },
  nadaw: { en: "Nadaw", my: "နတ်တော်" },
  pyatho: { en: "Pyatho", my: "ပြာသို" },
  tabodwe: { en: "Tabodwe", my: "တပို့တွဲ" },
  tabaung: { en: "Tabaung", my: "တပေါင်း" },
  "late-tagu": { en: "Late Tagu", my: "နှောင်းတန်ခူး" },
  "late-kason": { en: "Late Kason", my: "နှောင်းကဆုန်" },
};

const SECOND_WASO: Record<Language, string> = { en: "Second Waso", my: "ဒုတိယဝါဆို" };

const PHASE_NAMES: Record<MoonPhase, Record<Language, string>> = {
  waxing: { en: "Waxing", my: "လဆန်း" },
  full: { en: "Full moon", my: "လပြည့်" },
  waning: { en: "Waning", my: "လဆုတ်" },
  new: { en: "New moon", my: "လကွယ်" },
};

// Index 0 = Sunday, the same order as `Weekday`.
const WEEKDAY_NAMES: readonly Record<Language, string>[] = [
  { en: "Sunday", my: "တနင်္ဂနွေ" },
  { en: "Monday", my: "တနင်္လာ" },
  { en: "Tuesday", my: "အင်္ဂါ" },
  { en: "Wednesday", my: "ဗုဒ္ဓဟူး" },
  { en: "Thursday", my: "ကြာသပတေး" },
  { en: "Friday", my: "သောကြာ" },
  { en: "Saturday", my: "စနေ" },
];

const DAY_WORD: Record<Language, string> = { en: "day", my: "ရက်" };

/**
 * Name of a month. In a watat year, `waso` is called Second Waso: pass `isWatat`
 * (or use `monthNameOf` with a `MyanmarDate`).
 */
export function monthName(month: MonthKey, language: Language, isWatat = false): string {
  if (month === "waso" && isWatat) return SECOND_WASO[language];
  return MONTH_NAMES[month][language];
}

/** Month name of a date, with Second Waso handled. */
export function monthNameOf(date: MyanmarDate, language: Language): string {
  return monthName(date.month, language, date.isWatat);
}

export function moonPhaseName(phase: MoonPhase, language: Language): string {
  return PHASE_NAMES[phase][language];
}

export function weekdayName(weekday: Weekday, language: Language): string {
  return WEEKDAY_NAMES[weekday]![language];
}

/** Myanmar digits (၀ to ၉) for a non-negative integer. */
export function toMyanmarDigits(value: number): string {
  return String(value).replace(/\d/g, (d) => String.fromCharCode(0x1040 + Number(d)));
}

/**
 * Label of the day within its fortnight, for example "Waxing 8" or "လဆန်း ၈ ရက်".
 * Full moon and new moon days are labelled by their phase alone.
 */
export function fortnightLabel(date: MyanmarDate, language: Language): string {
  if (date.moonPhase === "full" || date.moonPhase === "new") {
    return moonPhaseName(date.moonPhase, language);
  }
  const phase = moonPhaseName(date.moonPhase, language);
  return language === "my"
    ? `${phase} ${toMyanmarDigits(date.fortnightDay)} ${DAY_WORD.my}`
    : `${phase} ${date.fortnightDay}`;
}
