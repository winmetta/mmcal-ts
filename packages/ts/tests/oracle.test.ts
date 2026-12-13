/**
 * Oracle: independent full-moon dates.
 *
 * STATUS: PARTIAL AND UNVERIFIED. No printed almanac has been used yet.
 * Sources, both secondary:
 *  - timeanddate.com holiday pages for the Waso and Thadingyut full moon days, which say
 *    "some of the information ... may be preliminary" (checked 2026-12-13);
 *  - the Myanmar Customs page https://www.maccs.gov.mm/National%20Holidays, which lists
 *    the 2025 public holidays (checked 2026-12-13).
 * Only dates that were checked by hand (weekday consistent, agreeing with the port) are
 * listed here, not the sources' tables. Dates where the sources disagree with the port
 * are in docs/oracle.md, not here. Replace this file's data with an almanac when available.
 */
import { describe, expect, it } from "vitest";
import { fromGregorian, toGregorian, wasoFullMoon, weekdayName } from "../src/index.js";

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
