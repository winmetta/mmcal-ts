import { describe, expect, it } from "vitest";
import {
  fortnightLabel,
  fromGregorian,
  HOLY_DAYS,
  monthName,
  moonPhaseName,
  toMyanmarDigits,
  weekdayName,
  type MonthKey,
} from "../src/index.js";

const MONTHS: MonthKey[] = [
  "first-waso", "tagu", "kason", "nayon", "waso", "wagaung", "tawthalin", "thadingyut",
  "tazaungmon", "nadaw", "pyatho", "tabodwe", "tabaung", "late-tagu", "late-kason",
];

describe("names", () => {
  it("every Burmese name is NFC Myanmar block text, with no Zawgyi range", () => {
    const all: string[] = [];
    for (const m of MONTHS) all.push(monthName(m, "my"));
    all.push(monthName("waso", "my", true));
    for (const p of ["waxing", "full", "waning", "new"] as const) all.push(moonPhaseName(p, "my"));
    for (let w = 0; w < 7; w++) all.push(weekdayName(w as 0, "my"));
    for (const h of HOLY_DAYS) all.push(h.names.my);
    for (const s of all) {
      expect(s.normalize("NFC")).toBe(s);
      expect(s).toMatch(/^[က-႟]+$/u);
      expect(s).not.toMatch(/[ၠ-႗]/u);
      expect(s).not.toMatch(/ေ[က-အ]/u); // e-vowel before a consonant (visual order)
    }
  });

  it("formats Myanmar digits", () => {
    expect(toMyanmarDigits(2024)).toBe("၂၀၂၄");
    expect(toMyanmarDigits(8)).toBe("၈");
  });

  it("labels fortnight days", () => {
    const waxing8 = fromGregorian(2024, 7, 13);
    expect(fortnightLabel(waxing8, "en")).toBe("Waxing 8");
    expect(fortnightLabel(waxing8, "my")).toBe("လဆန်း ၈ ရက်");
    expect(fortnightLabel(fromGregorian(2024, 7, 20), "en")).toBe("Full moon");
  });
});
