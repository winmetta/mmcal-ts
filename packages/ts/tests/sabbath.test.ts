import { describe, expect, it } from "vitest";
import {
  fromGregorian,
  gregorianMonth,
  HOLY_DAYS,
  holyDaysOn,
  isSabbath,
  isSabbathEve,
  RULE_MMCAL,
  RULE_WITH_FOURTEENTH,
  toGregorian,
  type SabbathRule,
} from "../src/index.js";

function sabbathDays(rule: SabbathRule, year: number, month: number): number[] {
  return gregorianMonth(year, month)
    .filter((d) => isSabbath(d, rule))
    .map((d) => d.gregorian.day);
}

describe("Sabbath rule (mmcal: days 8, 15, 23 and the last day of the month)", () => {
  it("marks exactly the mmcal days in a 30-day month", () => {
    // Waso ME 1386 (Jul 2024) has 30 days: full moon 15 = 2024-07-20.
    const waso = (day: number) => toGregorian(1386, "waso", day);
    for (let day = 1; day <= 30; day++) {
      const g = waso(day);
      const d = fromGregorian(g.year, g.month, g.day);
      expect(isSabbath(d, RULE_MMCAL), `Waso ${day}`).toBe([8, 15, 23, 30].includes(day));
      expect(isSabbathEve(d, RULE_MMCAL), `Waso ${day} eve`).toBe([7, 14, 22, 29].includes(day));
    }
  });

  it("uses the 29th as the last day of a 29-day month", () => {
    const wagaung = (day: number) => {
      const g = toGregorian(1386, "wagaung", day);
      return fromGregorian(g.year, g.month, g.day);
    };
    expect(wagaung(29).monthLength).toBe(29);
    expect(isSabbath(wagaung(29), RULE_MMCAL)).toBe(true);
    expect(isSabbathEve(wagaung(28), RULE_MMCAL)).toBe(true);
  });

  it("the Sabbath of the 2024-07-20 Waso full moon, and its eve", () => {
    expect(isSabbath(fromGregorian(2024, 7, 20), RULE_MMCAL)).toBe(true);
    expect(isSabbathEve(fromGregorian(2024, 7, 19), RULE_MMCAL)).toBe(true);
    expect(isSabbathEve(fromGregorian(2024, 7, 20), RULE_MMCAL)).toBe(false);
  });

  it("gives four Sabbath days in most months", () => {
    for (let month = 1; month <= 12; month++) {
      const n = sabbathDays(RULE_MMCAL, 2024, month).length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
    }
  });

  it("eve works on the last supported day", () => {
    expect(() => isSabbathEve(fromGregorian(2100, 12, 31), RULE_MMCAL)).not.toThrow();
  });
});

describe("default rule", () => {
  it("is the four-day rule (RULE_MMCAL) when no rule is passed", () => {
    for (const month of [1, 7, 10]) {
      for (const d of gregorianMonth(2024, month)) {
        expect(isSabbath(d), `${d.gregorian.month}-${d.gregorian.day}`).toBe(isSabbath(d, RULE_MMCAL));
        expect(isSabbathEve(d)).toBe(isSabbathEve(d, RULE_MMCAL));
      }
    }
  });

  it("can be overridden: the 14th is a Sabbath only with the six-day rule", () => {
    const g = toGregorian(1386, "waso", 14);
    const d = fromGregorian(g.year, g.month, g.day);
    expect(isSabbath(d)).toBe(false);
    expect(isSabbath(d, RULE_WITH_FOURTEENTH)).toBe(true);
  });
});

describe("configurable rules", () => {
  it("the six-day variant adds the 14th of each fortnight to mmcal's days", () => {
    const g = toGregorian(1386, "waso", 14);
    const waxing14 = fromGregorian(g.year, g.month, g.day);
    expect(isSabbath(waxing14, RULE_MMCAL)).toBe(false);
    expect(isSabbath(waxing14, RULE_WITH_FOURTEENTH)).toBe(true);
    const g2 = toGregorian(1386, "waso", 29);
    const waning14 = fromGregorian(g2.year, g2.month, g2.day);
    expect(waning14.fortnightDay).toBe(14);
    expect(isSabbath(waning14, RULE_MMCAL)).toBe(false);
    expect(isSabbath(waning14, RULE_WITH_FOURTEENTH)).toBe(true);
  });

  it("an eve may also be a Sabbath in the six-day variant", () => {
    const g = toGregorian(1386, "waso", 14);
    const d = fromGregorian(g.year, g.month, g.day);
    expect(isSabbath(d, RULE_WITH_FOURTEENTH)).toBe(true);
    expect(isSabbathEve(d, RULE_WITH_FOURTEENTH)).toBe(true);
  });

  it("a custom rule is honoured,", () => {
    const fullMoonOnly: SabbathRule = { waxingDays: [], waningDays: [], fullMoon: true, newMoon: false };
    expect(sabbathDays(fullMoonOnly, 2024, 7)).toEqual([20]);
  });
});

describe("holy days", () => {
  it("lists the Waso full moon of 2024-07-20", () => {
    expect(holyDaysOn(fromGregorian(2024, 7, 20)).map((h) => h.id)).toEqual(["waso-full-moon"]);
  });

  it("does not list the First Waso full moon of a watat year", () => {
    expect(holyDaysOn(fromGregorian(2018, 6, 27))).toEqual([]); // First Waso full moon
    expect(holyDaysOn(fromGregorian(2018, 7, 27)).map((h) => h.id)).toEqual(["waso-full-moon"]);
  });

  it("every entry has Myanmar-block Burmese text and an English name", () => {
    for (const h of HOLY_DAYS) {
      expect(h.names.en.length).toBeGreaterThan(0);
      expect(h.names.my).toMatch(/^[က-႟]+$/u);
    }
  });

  it("ordinary days have none", () => {
    expect(holyDaysOn(fromGregorian(2024, 7, 21))).toEqual([]);
  });
});
