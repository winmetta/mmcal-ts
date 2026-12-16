# @winmetta/myanmar-calendar

Myanmar calendar calculations in strict TypeScript, with no runtime dependencies: Myanmar and Sasana (Buddhist Era) year, watat (intercalary) years, month, fortnight day, moon phase, Thingyan, the Waso full moon, and a configurable Sabbath and holy-day layer. It is the engine for Win Metta's "Sabbath and holy days" calendar.

> **Calculated, not official.** Everything here is computed by an algorithm. Past years follow the published rules and exceptions; **future years are predictions**, because the Myanmar Calendar Advisory Board has never published a precise rule for adding the intercalary month. Official public holidays are set by government decree and are **not** included. Check a printed almanac or your teacher before relying on a date.

The supported range is **1 January 1900 to 31 December 2100** (Gregorian). Outside it, functions throw `CalendarRangeError`.

This is a limit of this package, not of the algorithm. The mmcal algorithm and its era tables reach much further back and ahead. The package stops at these years because they are the years that are verified: the port is compared with mmcal on every day from 1900 to 2100, and the dates checked against outside sources are all from recent years. Dates later than 2100 are not refused because they are impossible, but because nothing here checks them, and predictions get less reliable the further ahead they go. The range is two constants (`MIN_YEAR` and `MAX_YEAR` in `packages/ts/src/jdn.ts`); if you need other years, open an issue.

## Install and use

`npm install @winmetta/myanmar-calendar`. To build from a checkout instead: `cd packages/ts && npm ci && npm run build`.

```ts
import {
  fromGregorian,
  isSabbath,
  isSabbathEve,
  monthNameOf,
  RULE_MMCAL,
  wasoFullMoon,
} from "@winmetta/myanmar-calendar";

const d = fromGregorian(2024, 7, 20); // a calendar date, never a timestamp
d.myanmarYear; // 1386
d.sasanaYear; // 2568
d.month; // "waso"
monthNameOf(d, "my"); // "ဝါဆို"
d.moonPhase; // "full"
d.fortnightDay; // 15
isSabbath(d); // true: the default is the four-day rule (RULE_MMCAL); pass a rule to change it
wasoFullMoon(1386); // { year: 2024, month: 7, day: 20 }
```

Input is always a calendar date (year, month, day), never a `Date` or timestamp, so there is no time zone drift. Myanmar time is UTC+6:30 and days start at midnight; to get today's date, take it in Myanmar time yourself and pass the three numbers.

### What it reports

`fromGregorian(y, m, d)` returns a `MyanmarDate` with facts only: `myanmarYear`, `sasanaYear`, `yearType` (`common`, `little-watat`, `big-watat`), `isWatat`, `month` (with `first-waso`, `waso` (called Second Waso in a watat year, see `monthNameOf`), `late-tagu`, `late-kason`), `day`, `monthLength`, `fortnightDay` (1 to 15), `moonPhase` (`waxing`, `full`, `waning`, `new`), `weekday` (0 is Sunday), `julianDayNumber` and `gregorian`.

The Myanmar year number changes at Thingyan (New Year's Day), not on 1 Tagu, so the days of Tagu and Kason before it are `late-tagu` and `late-kason` of the old year, as in mmcal.

Other functions: `toGregorian(year, month, day)`, `yearInfo(year)`, `wasoFullMoon(year)`, `thingyan(year)`, `gregorianMonth(year, month)`, `addDays`, `sasanaYear(...)` with the three year-start conventions mmcal offers, and the name helpers `monthName`, `moonPhaseName`, `weekdayName`, `fortnightLabel` and `toMyanmarDigits` (English and Myanmar Unicode).

### Sabbath and holy days are separate from the engine

The engine does not know what a Sabbath is. `isSabbath(date, rule?)` and `isSabbathEve(date, rule?)` take an optional rule table (`SabbathRule`). When you leave it out, the default is `RULE_MMCAL`: fortnight days 8, 15, 23 and the last day of the month, four days a month, as in mmcal. The default follows a Win Metta decision; teachers may still choose another convention by passing their own rule. A second preset, `RULE_WITH_FOURTEENTH`, adds the 14th of each fortnight (not in mmcal).

`HOLY_DAYS` is a data table keyed by (month, moon phase) with plain names only: the Kason, Waso, Thadingyut, Tazaungmon and Tabaung full moons. It has no doctrinal descriptions. Pass your own table to `holyDaysOn(date, table)` to change it.

## Accuracy and testing

The port agrees with Yan Naing Aye's reference implementation on every day from 1900 to 2100 (`tests/mmcal-reference.test.ts`). That shows the port is faithful, not that the algorithm is right. `docs/algorithm.md` explains how the engine works in our own words, so the method stays documented even if the original article goes offline. `docs/oracle.md` records what has been compared with outside sources and where they disagree. No almanac has been used yet; two printed wall calendars (moon dates of 2026 and 2027 only) agree with the port, but they are not independent of the algorithm.

## Licence and credits

MIT. The algorithm and the reference implementation are by Dr Yan Naing Aye: [mmcal](https://github.com/yan9a/mmcal) (MIT, Copyright (c) 2018 Yan Naing Aye) and the [Cool-Emerald write-up](http://cool-emerald.blogspot.com/2013/06/algorithm-program-and-calculation-of.html). The era data credit in mmcal thanks Myo Zarny and Wunna Ko. This is a TypeScript port by Win Metta, adding types, range checks and the separate Sabbath and holy-day layer.
