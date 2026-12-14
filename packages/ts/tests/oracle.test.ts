/**
 * Oracle: independent full-moon and new-moon dates.
 *
 * STATUS: PARTIAL AND UNVERIFIED. No almanac has been used yet. Sources:
 *  - timeanddate.com holiday pages for the Waso and Thadingyut full moon days, which say
 *    "some of the information ... may be preliminary" (checked 2026-12-13), secondary;
 *  - the Myanmar Customs page https://www.maccs.gov.mm/National%20Holidays, which lists
 *    the 2025 public holidays (checked 2026-12-13), secondary;
 *  - two printed Myanmar wall calendars for 2026 and 2027, photos shared by Facebook users;
 *    the moon dates were transcribed by hand from the photos and the publishers are
 *    unknown (transcribed 2026-12-14). They cover moon dates only, and the 2026 and 2027
 *    years only. They are not independent of the algorithm: print calendars are usually
 *    produced with the same family of calculations.
 * Only dates that were checked by hand (weekday consistent, agreeing with the port) are
 * listed here, not the sources' tables. Dates where the sources disagree with the port
 * are in docs/oracle.md, not here. Replace this file's data with an almanac when available.
 */
import { describe, expect, it } from "vitest";
import {
  fromGregorian,
  gregorianMonth,
  monthNameOf,
  toGregorian,
  wasoFullMoon,
  weekdayName,
  type MoonPhase,
} from "../src/index.js";

describe("oracle: Waso full moon (timeanddate.com; 2025 also the Customs page)", () => {
  const cases: [number, number, number, number, string][] = [
    // [Myanmar year, Gregorian y, m, d, weekday]
    [1377, 2015, 7, 31, "Friday"],
    [1380, 2018, 7, 27, "Friday"], // Second Waso in a watat year
    [1383, 2021, 7, 23, "Friday"],
    [1385, 2023, 8, 1, "Tuesday"], // big watat
    [1387, 2025, 7, 9, "Wednesday"], // also on the Customs page
  ];
  it.each(cases)("ME %i: Waso full moon is %i-%i-%i (%s)", (my, y, m, d, weekday) => {
    expect(wasoFullMoon(my)).toEqual({ year: y, month: m, day: d });
    expect(weekdayName(fromGregorian(y, m, d).weekday, "en")).toBe(weekday);
  });
});

describe("oracle: Thadingyut full moon (timeanddate.com)", () => {
  const cases: [number, number, number, number][] = [
    [1377, 2015, 10, 28],
    [1378, 2016, 10, 16],
    [1383, 2021, 10, 20],
    [1384, 2022, 10, 9],
    [1385, 2023, 10, 29],
    [1386, 2024, 10, 17],
  ];
  it.each(cases)("ME %i: Thadingyut full moon is %i-%i-%i", (my, y, m, d) => {
    expect(toGregorian(my, "thadingyut", 15)).toEqual({ year: y, month: m, day: d });
    expect(fromGregorian(y, m, d).moonPhase).toBe("full");
  });
});

describe("oracle: 2025 public holiday spans (maccs.gov.mm)", () => {
  // The government gives a span of days around each full moon; the full moon day lies inside it.
  it("Thadingyut full moon is inside 5 to 7 October 2025", () => {
    expect(toGregorian(1387, "thadingyut", 15)).toEqual({ year: 2025, month: 10, day: 6 });
  });
  it("Tabaung full moon is inside 12 to 14 March 2025", () => {
    expect(toGregorian(1386, "tabaung", 15)).toEqual({ year: 2025, month: 3, day: 13 });
  });
  it("Tazaungmon full moon is inside 3 to 4 November 2025", () => {
    const g = toGregorian(1387, "tazaungmon", 15);
    expect(g.year === 2025 && g.month === 11 && g.day >= 3 && g.day <= 5).toBe(true);
  });
});

describe("oracle: printed wall calendars, moon dates of 2026 and 2027", () => {
  const FULL_MOONS = (
    "2026-01-02 2026-02-01 2026-03-02 2026-04-01 2026-04-30 2026-05-30 2026-06-29 2026-07-29 " +
    "2026-08-28 2026-09-26 2026-10-26 2026-11-24 2026-12-24 2027-01-22 2027-02-21 2027-03-22 " +
    "2027-04-21 2027-05-20 2027-06-19 2027-07-18 2027-08-17 2027-09-15 2027-10-15 2027-11-13 " +
    "2027-12-13"
  ).split(" ");
  const NEW_MOONS = (
    "2026-01-17 2026-02-15 2026-03-17 2026-04-15 2026-05-15 2026-06-14 2026-07-14 2026-08-13 " +
    "2026-09-11 2026-10-11 2026-11-09 2026-12-09 2027-01-07 2027-02-06 2027-03-07 2027-04-06 " +
    "2027-05-05 2027-06-04 2027-07-03 2027-08-02 2027-08-31 2027-09-30 2027-10-29 2027-11-28 " +
    "2027-12-27"
  ).split(" ");

  const pad = (n: number) => String(n).padStart(2, "0");
  function datesWithPhase(phase: MoonPhase): string[] {
    const found: string[] = [];
    for (const year of [2026, 2027]) {
      for (let month = 1; month <= 12; month++) {
        for (const d of gregorianMonth(year, month)) {
          if (d.moonPhase === phase) {
            found.push(`${year}-${pad(month)}-${pad(d.gregorian.day)}`);
          }
        }
      }
    }
    return found;
  }

  it("the port's full moon days are exactly the 25 printed ones", () => {
    expect(datesWithPhase("full")).toEqual(FULL_MOONS);
  });

  it("the port's new moon days are exactly the 25 printed ones", () => {
    expect(datesWithPhase("new")).toEqual(NEW_MOONS);
  });

  it("the Thadingyut full moons of 2026 and 2027 are on the printed dates", () => {
    // timeanddate.com is one day earlier for both (see docs/oracle.md).
    expect(toGregorian(1388, "thadingyut", 15)).toEqual({ year: 2026, month: 10, day: 26 });
    expect(toGregorian(1389, "thadingyut", 15)).toEqual({ year: 2027, month: 10, day: 15 });
  });

  describe("leap-month labels in the 2026 print (a watat year) and the 2027 print", () => {
    // [date, expected month key, moon phase, label printed on that day (Myanmar Unicode)]
    const cases: [string, string, MoonPhase, string][] = [
      ["2026-06-29", "first-waso", "full", "ပထမဝါဆိုလပြည့်နေ့"],
      ["2026-07-14", "first-waso", "new", "ပထမဝါဆိုလကွယ်"],
      ["2026-07-29", "waso", "full", "ဒုတိယဝါဆိုလပြည့်နေ့"],
      ["2027-07-18", "waso", "full", "ဝါဆိုလပြည့်နေ့"],
    ];
    it.each(cases)("%s is %s %s (printed: %s)", (iso, month, phase, printed) => {
      const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
      const date = fromGregorian(y, m, d);
      expect(date.month).toBe(month);
      expect(date.moonPhase).toBe(phase);
      // The print writes the month name, then "လပြည့်နေ့" (full moon day) or "လကွယ်" (new moon).
      const suffix = phase === "full" ? "လပြည့်နေ့" : "လကွယ်";
      expect(`${monthNameOf(date, "my")}${suffix}`).toBe(printed);
    });
  });
});
