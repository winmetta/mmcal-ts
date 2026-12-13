import { describe, expect, it } from "vitest";
import {
  calculateWatat,
  CalendarRangeError,
  fromGregorian,
  fromJdn,
  getEraConstants,
  gregorianMonth,
  gregorianToJdn,
  jdnToGregorian,
  monthNameOf,
  sasanaYear,
  thingyan,
  toGregorian,
  wasoFullMoon,
  weekdayName,
  yearInfo,
} from "../src/index.js";

describe("era tables (ported unchanged from mmcal)", () => {
  it("era boundaries", () => {
    expect(getEraConstants(1312).eraId).toBe(3);
    expect(getEraConstants(1311).eraId).toBe(2);
    expect(getEraConstants(1217).eraId).toBe(2);
    expect(getEraConstants(1216).eraId).toBe(1.3);
    expect(getEraConstants(1100).eraId).toBe(1.3);
    expect(getEraConstants(1099).eraId).toBe(1.2);
    expect(getEraConstants(798).eraId).toBe(1.2);
    expect(getEraConstants(797).eraId).toBe(1.1);
    expect(getEraConstants(0).eraId).toBe(1.1);
  });

  it("era 3: full moon exception 1377 and watat exceptions 1344, 1345", () => {
    expect(getEraConstants(1376).watatOffset).toBe(-0.5);
    expect(getEraConstants(1377).watatOffset).toBe(0.5);
    expect(getEraConstants(1343).watatException).toBe(0);
    expect(getEraConstants(1344).watatException).toBe(1);
    expect(getEraConstants(1345).watatException).toBe(1);
    expect(getEraConstants(1346).watatException).toBe(0);
  });

  it("era 2: full moon exceptions 1234 (+1) and 1261 (-1), watat exceptions 1263, 1264", () => {
    expect(getEraConstants(1233).watatOffset).toBe(-1);
    expect(getEraConstants(1234).watatOffset).toBe(0);
    expect(getEraConstants(1261).watatOffset).toBe(-2);
    expect(getEraConstants(1262).watatOffset).toBe(-1);
    expect(getEraConstants(1262).watatException).toBe(0);
    expect(getEraConstants(1263).watatException).toBe(1);
    expect(getEraConstants(1264).watatException).toBe(1);
    expect(getEraConstants(1265).watatException).toBe(0);
  });

  it("era 1.3: watat exceptions 1201, 1202 and the five full moon exceptions", () => {
    expect(getEraConstants(1200).watatException).toBe(0);
    expect(getEraConstants(1201).watatException).toBe(1);
    expect(getEraConstants(1202).watatException).toBe(1);
    expect(getEraConstants(1203).watatException).toBe(0);
    const offsets = [1120, 1126, 1150, 1172, 1207].map((y) => getEraConstants(y).watatOffset + 0.85);
    expect(offsets).toEqual([1, -1, 1, -1, 1]);
  });

  it("era 1.1 and 1.2 exception tables", () => {
    expect(getEraConstants(653).watatOffset).toBeCloseTo(-1.1 + 2);
    expect(getEraConstants(767).watatOffset).toBeCloseTo(-1.1 - 1);
    expect(getEraConstants(1039).watatOffset).toBeCloseTo(-1.1 - 1);
    expect(getEraConstants(813).watatOffset).toBeCloseTo(-1.1 - 1);
  });
});

describe("watat years", () => {
  it("applies the watat exception flip in 1344 and 1345", () => {
    // Golden values from running the mmcal reference (ceMmDateTime.js, 2026-09-09 version).
    expect(calculateWatat(1344).watat).toBe(1);
    expect(calculateWatat(1345).watat).toBe(0);
    expect(calculateWatat(1343).watat).toBe(0);
  });

  it("reports year types", () => {
    expect(yearInfo(1380).yearType).toBe("little-watat"); // 2018
    expect(yearInfo(1385).yearType).toBe("big-watat"); // 2023
    expect(yearInfo(1386).yearType).toBe("common"); // 2024
    expect(yearInfo(1385).yearLength).toBe(385);
    expect(yearInfo(1380).yearLength).toBe(384);
    expect(yearInfo(1386).yearLength).toBe(354);
  });

  it("finds no watat discrepancy in the supported range", () => {
    for (let my = 1261; my <= 1462; my++) expect(yearInfo(my).watatDiscrepancy).toBe(false);
  });
});

describe("First and Second Waso", () => {
  it("2018 (little watat) has First Waso then Second Waso", () => {
    const first = fromGregorian(2018, 6, 28);
    expect(first.month).toBe("first-waso");
    expect(monthNameOf(first, "en")).toBe("First Waso");
    expect(monthNameOf(first, "my")).toBe("ပထမဝါဆို");
    const second = fromGregorian(2018, 7, 27);
    expect(second.month).toBe("waso");
    expect(second.moonPhase).toBe("full");
    expect(monthNameOf(second, "en")).toBe("Second Waso");
    expect(monthNameOf(second, "my")).toBe("ဒုတိယဝါဆို");
  });

  it("a common year has no First Waso and plain Waso", () => {
    const d = fromGregorian(2024, 7, 20);
    expect(d.month).toBe("waso");
    expect(monthNameOf(d, "en")).toBe("Waso");
    expect(() => toGregorian(1386, "first-waso", 1)).toThrow(CalendarRangeError);
  });

  it("big watat makes Nayon 30 days", () => {
    const nayon = gregorianMonth(2023, 5).concat(gregorianMonth(2023, 6)).filter((d) => d.month === "nayon");
    expect(nayon).toHaveLength(30);
    expect(nayon[0]!.monthLength).toBe(30);
    const g = toGregorian(1384, "nayon", 1); // common year
    expect(fromGregorian(g.year, g.month, g.day).monthLength).toBe(29);
  });

  it("Waso full moon of a watat year is the Second Waso full moon", () => {
    expect(wasoFullMoon(1380)).toEqual({ year: 2018, month: 7, day: 27 });
    expect(toGregorian(1380, "waso", 15)).toEqual({ year: 2018, month: 7, day: 27 });
  });
});

describe("dates and conversions", () => {
  it("2000-01-01 is a Saturday, ME 1361 Nadaw waning 10", () => {
    const d = fromGregorian(2000, 1, 1);
    expect(d.weekday).toBe(6);
    expect(weekdayName(d.weekday, "en")).toBe("Saturday");
    expect(d.myanmarYear).toBe(1361);
    expect(d.sasanaYear).toBe(2543);
    expect(d.month).toBe("nadaw");
    expect(d.day).toBe(25);
    expect(d.moonPhase).toBe("waning");
    expect(d.fortnightDay).toBe(10);
  });

  it("round-trips every day of the supported range", () => {
    const start = gregorianToJdn(1900, 1, 1);
    const end = gregorianToJdn(2100, 12, 31);
    for (let j = start; j <= end; j++) {
      const d = fromJdn(j);
      expect(d.gregorian).toEqual(jdnToGregorian(j));
      expect(gregorianToJdn(d.gregorian.year, d.gregorian.month, d.gregorian.day)).toBe(j);
      const back = toGregorian(d.myanmarYear, d.month, d.day);
      if (back.year !== d.gregorian.year || back.month !== d.gregorian.month || back.day !== d.gregorian.day) {
        throw new Error(`round trip failed at JDN ${j}`);
      }
    }
  });

  it("weekday advances by one each day", () => {
    let previous = fromGregorian(1900, 1, 1);
    for (let i = 0; i < 400; i++) {
      const next = fromJdn(previous.julianDayNumber + 1);
      expect(next.weekday).toBe((previous.weekday + 1) % 7);
      previous = next;
    }
  });

  it("moon phases and fortnight days fit the month", () => {
    for (const d of gregorianMonth(2024, 7)) {
      expect(d.fortnightDay).toBeGreaterThanOrEqual(1);
      expect(d.fortnightDay).toBeLessThanOrEqual(15);
      if (d.moonPhase === "full") expect(d.day).toBe(15);
      if (d.moonPhase === "new") expect(d.day).toBe(d.monthLength);
    }
  });

  it("Sasana year conventions", () => {
    expect(sasanaYear(1386, "tagu", 1)).toBe(2568);
    expect(sasanaYear(1386, "late-tagu", 3, "tagu")).toBe(2569);
    expect(sasanaYear(1386, "kason", 14, "kason-full-moon")).toBe(2567);
    expect(sasanaYear(1386, "kason", 15, "kason-full-moon")).toBe(2568);
  });
});

describe("Thingyan", () => {
  it("ME 1386 (2024) and ME 1387 (2025) match the published holiday spans", () => {
    // Government holiday span 13 to 21 April 2025 starts with Akyo on 13 April.
    const t = thingyan(1387);
    expect(t.akyo).toEqual({ year: 2025, month: 4, day: 13 });
    expect(t.akya).toEqual({ year: 2025, month: 4, day: 14 });
    expect(t.akyat).toEqual([{ year: 2025, month: 4, day: 15 }]);
    expect(t.atat).toEqual({ year: 2025, month: 4, day: 16 });
    expect(t.newYearDay).toEqual({ year: 2025, month: 4, day: 17 });
    expect(thingyan(1386).atat).toEqual({ year: 2024, month: 4, day: 16 });
  });

  it("the Myanmar year number changes on New Year's Day", () => {
    const t = thingyan(1387);
    expect(fromGregorian(t.atat.year, t.atat.month, t.atat.day).myanmarYear).toBe(1386);
    expect(fromGregorian(t.newYearDay.year, t.newYearDay.month, t.newYearDay.day).myanmarYear).toBe(1387);
  });
});

describe("range and validation", () => {
  it("accepts the first and last supported days", () => {
    expect(fromGregorian(1900, 1, 1).myanmarYear).toBe(1261);
    expect(fromGregorian(2100, 12, 31).myanmarYear).toBe(1462);
  });

  it("rejects dates outside 1900 to 2100", () => {
    expect(() => fromGregorian(1899, 12, 31)).toThrow(CalendarRangeError);
    expect(() => fromGregorian(2101, 1, 1)).toThrow(CalendarRangeError);
    expect(() => fromJdn(gregorianToJdn(2101, 1, 1))).toThrow(CalendarRangeError);
  });

  it("rejects dates that do not exist", () => {
    expect(() => fromGregorian(1900, 2, 29)).toThrow(CalendarRangeError); // 1900 is not a leap year
    expect(() => fromGregorian(2100, 2, 29)).toThrow(CalendarRangeError);
    expect(() => fromGregorian(2000, 2, 29)).not.toThrow();
    expect(() => fromGregorian(2024, 4, 31)).toThrow(CalendarRangeError);
    expect(() => fromGregorian(2024, 13, 1)).toThrow(CalendarRangeError);
    expect(() => fromGregorian(2024, 1, 1.5)).toThrow(CalendarRangeError);
  });

  it("rejects Myanmar dates that do not exist", () => {
    expect(() => toGregorian(1386, "tagu", 30)).toThrow(CalendarRangeError); // Tagu has 29 days
    expect(() => toGregorian(1386, "kason", 0)).toThrow(CalendarRangeError);
  });
});
