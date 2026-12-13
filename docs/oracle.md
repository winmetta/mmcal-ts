# Oracle and cross-check status

Checked 2026-12-13. **No printed almanac has been used yet**, so nothing here verifies the calendar itself. Treat every result as "agrees with" or "disagrees with" another computer program or a secondary web source.

## Faithfulness to mmcal

The port reproduces Yan Naing Aye's `ceMmDateTime.js` (mmcal, version 20260909, commit `9bd2349f`) on all 73,414 days from 1900-01-01 to 2100-12-31: Myanmar year, month code, day, year type, moon phase, fortnight day, weekday, and the Sabbath rule and its eve; `tests/mmcal-reference.test.ts` keeps a digest of that output. The `m2j` conversion was also compared once with the reference (outside the repo); the repo's round-trip test covers it for the port. No `watatDiscrepancy` (mmcal's `werr`) occurs for ME 1261 to 1462.

## Secondary sources (`tests/oracle.test.ts`)

Sources: the timeanddate.com holiday pages for Waso and Thadingyut full moon days (2015 to 2027, no 2017 or 2020 rows for some pages; the pages say they "may be preliminary") and the Myanmar Customs page <https://www.maccs.gov.mm/National%20Holidays> (2025 public holidays only). Their tables are not copied into the repo; only dates checked by hand are in the tests.

- **Waso full moon:** all 11 dates on the timeanddate.com page (2015, 2016, 2018, 2019, 2021 to 2027) agree with the port. The Customs page gives Wednesday 9 July 2025, which also agrees.
- **Thadingyut full moon:** the port agrees for 2015, 2016, 2021, 2022, 2023 and 2024. It disagrees with timeanddate.com in these years:

  | Year | Port   | timeanddate.com | Likely reason (unconfirmed)                                                        |
  | ---- | ------ | --------------- | ---------------------------------------------------------------------------------- |
  | 2018 | 24 Oct | 23 Oct          | the page may list the first day of the holiday span, not the full moon             |
  | 2019 | 13 Oct | 12 Oct          | same                                                                               |
  | 2020 | 31 Oct | 1 Oct           | 1 Oct is an astronomical full moon; the Myanmar date is a month later (watat year) |
  | 2026 | 26 Oct | 25 Oct          | may be the first day of the holiday span                                           |
  | 2027 | 15 Oct | 14 Oct          | same                                                                               |

  The Customs page lists a three-day Thadingyut span, 5 to 7 October 2025; the port puts the full moon on 6 October, in the middle. A one-day-early listing is therefore plausible, but this needs an almanac to settle.

- **Other 2025 spans on the Customs page:** the port puts the Tabaung full moon on 13 March 2025 (span 12 to 14 March) and the Tazaungmon full moon on 4 November 2025 (span 3 to 4 November), both inside the listed spans. Thingyan: Akyo 13, Akya 14, Akyat 15, Atat 16, New Year's Day 17 April 2025, matching the listed 13 to 21 April span.

## Other npm packages (throwaway scripts outside the repo, not dependencies)

Compared for every day from 1900-01-01 to 2100-12-31 with `thetkarit` 1.0.12 and `mycal` 2.2.0.

- **`thetkarit`:** agrees on Myanmar year, Sasana year, month, day of the month and moon phase for all 73,414 days. The only difference is naming: it calls the second Waso of a watat year "Waso" (2,220 days, exactly the Second Waso days). Its unexplained extra watat years for ME 1370 to 1386 produce **no difference** in dates within this range.
- **`mycal`:** disagrees on many days, and the disagreements look like `mycal` defects, not port errors:
  - Its weekday is wrong for every day (for example 1900-01-01, a Monday, is reported as Saturday).
  - Its fortnight day on waxing days is two lower than the port's, and it skips days before the full moon: on 2 March 2026 it reports Tabaung waxing 13 where the port, and the full moon, say 15. This is the "off by one near Feb/Mar 2026" worry, and it is in fact up to two days. About 25,000 days differ in all.
  - On 16 April of leap years (1904, 1908, ...) it reports the previous Myanmar year and Sasana year, one day late at Thingyan (49 days).

## What would settle it

A printed almanac (for example from a monastery or a published Myanmar almanac) covering a few Waso, Thadingyut and Thingyan dates in different years, in particular the Thadingyut years above and the 2018 to 2020 watat years.
