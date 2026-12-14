# How the calendar engine works

This is our own description of the algorithm in `packages/ts/src/engine.ts` and `packages/ts/src/era.ts`, written so the method can be understood without the original article. It is not a copy of that article.

The algorithm is by Dr Yan Naing Aye: the [mmcal](https://github.com/yan9a/mmcal) code (MIT) and the [Cool-Emerald write-up](http://cool-emerald.blogspot.com/2013/06/algorithm-program-and-calculation-of.html), which explains the reasoning in full. The era data in mmcal thanks Myo Zarny and Wunna Ko. If this page and the code ever disagree, the code and its tests are right. If you find a mistake here, please open an issue.

## The idea

The Myanmar calendar is lunisolar. A common year has twelve lunar months (354 days). To keep the months in step with the seasons, some years add an intercalary month, a second Waso. Such a year is a **watat** year. The algorithm answers two questions for any Myanmar Era (ME) year:

1. Is it a watat year?
2. On which day does the Waso full moon fall?

Everything else (the first day of the year, month lengths, the date of any day) follows from those two answers. All arithmetic uses whole **Julian Day Numbers** (JDN): a day count with no clock time. That is why the package takes a calendar date and never a timestamp. The Myanmar civil day is taken to start at midnight Myanmar time.

## Constants

| Name              | Value                 | Meaning                                             |
| ----------------- | --------------------- | --------------------------------------------------- |
| `SOLAR_YEAR`      | 1577917828 / 4320000  | 365.2587565 days                                    |
| `LUNAR_MONTH`     | 1577917828 / 53433336 | 29.53058795 days                                    |
| `ZERO_YEAR_EPOCH` | 1954168.050623        | the start of 0 ME, as a Julian date with a fraction |

## Eras

The rules changed over history, so the year number picks one of five **eras**. Each era has a watat offset (WO), a number of months (NM), a list of **full-moon exceptions** (years whose full moon is moved by a day) and a list of **watat exceptions** (years whose watat flag is flipped). These tables record how the calendar was actually kept, and they are ported unchanged in `era.ts`.

| Era | Years (ME)     | WO    | NM  | Watat rule    |
| --- | -------------- | ----- | --- | ------------- |
| 3   | 1312 and later | -0.5  | 8   | excess days   |
| 2   | 1217 to 1311   | -1    | 4   | excess days   |
| 1.3 | 1100 to 1216   | -0.85 | -1  | 19-year cycle |
| 1.2 | 798 to 1099    | -1.1  | -1  | 19-year cycle |
| 1.1 | before 798     | -1.1  | -1  | 19-year cycle |

A full-moon exception adds its value to WO for that one year. A watat exception flips the watat flag for that one year.

## Step 1: watat year and Waso full moon (`calculateWatat`)

For a year `y` with the era constants above:

1. Take the excess days: `(SOLAR_YEAR × (y + 3739)) mod LUNAR_MONTH`. This measures how far the solar year has drifted from a whole number of lunar months.
2. If the excess is below a threshold, `(SOLAR_YEAR / 12 − LUNAR_MONTH) × (12 − NM)`, add one lunar month to it.
3. The Waso full moon is the rounded value of `SOLAR_YEAR × y + ZERO_YEAR_EPOCH − excess + 4.5 × LUNAR_MONTH + WO`.
4. The watat flag depends on the era:
   - **Eras 2 and 3:** the year is watat if the excess days are at least `LUNAR_MONTH − (SOLAR_YEAR / 12 − LUNAR_MONTH) × NM`.
   - **Era 1 (all three):** a fixed 19-year cycle. Compute `(7y + 2) mod 19`; the year is watat if that is 12 or more. That makes 7 watat years in every 19.
5. Apply the watat exception, if the year has one.

## Step 2: year type and first day of the year (`calculateYear`)

A year's start depends on the previous watat year, so this step looks back up to three years for one.

- Let `previous` be the nearest earlier watat year, `yd` years back.
- The first day of Tagu is `previous full moon + 354 × yd − 102`.
- A common year takes its full moon from the same count: `previous full moon + 354 × yd`.
- A watat year measures the gap `(full moon − previous full moon) mod 354`. A gap of 30 days means a **little watat** (year type 1) and 31 means a **big watat** (year type 2). Any other gap is reported as `watatDiscrepancy`, which means the rules and the exception tables disagree for that year. It does not happen for ME 1261 to 1462.

| Year type | Name         | Days |
| --------- | ------------ | ---- |
| 0         | common       | 354  |
| 1         | little watat | 384  |
| 2         | big watat    | 385  |

## Step 3: months and days

Months have 29 or 30 days, alternating, and the engine numbers them with a **month code**:

| Code | Month                   | Code | Month      |
| ---- | ----------------------- | ---- | ---------- |
| 0    | First Waso (watat only) | 8    | Tazaungmon |
| 1    | Tagu                    | 9    | Nadaw      |
| 2    | Kason                   | 10   | Pyatho     |
| 3    | Nayon                   | 11   | Tabodwe    |
| 4    | Waso                    | 12   | Tabaung    |
| 5    | Wagaung                 | 13   | Late Tagu  |
| 6    | Tawthalin               | 14   | Late Kason |
| 7    | Thadingyut              |      |            |

- An even code has 30 days and an odd code has 29 (`monthLength`).
- In a big watat year, Nayon (code 3) has 30 days instead of 29.
- A little or big watat year adds a 30-day First Waso before Waso.

**The year number changes at Thingyan, not on 1 Tagu.** Tagu and Kason days that come before the new year starts belong to the previous year. The engine calls them **Late Tagu** and **Late Kason** (codes 13 and 14) of that previous year.

`jdnToMyanmar` finds the year from `(JDN − 0.5 − ZERO_YEAR_EPOCH) / SOLAR_YEAR`, counts days from the first day of Tagu, and converts that count to a month and day with the lengths above. `myanmarToJdn` does the reverse. A round trip over every supported day returns the same date.

## Moon phase and weekday

- A day of the month from 1 to 30 maps to a **moon phase**: waxing (1 to 14 of the first half), full moon (15), waning (the second half) and new moon (the last day). A month of 29 days has its new moon on day 29. The **fortnight day** is the day counted within its half, 1 to 15.
- The weekday comes from the JDN: `(JDN + 1) mod 7`, with 0 = Sunday. mmcal counts from Saturday, so the port shifts its value by one.

## Thingyan

Thingyan, the water festival, comes from the solar year alone. The start of the new solar year (the moment of Atat) is `SOLAR_YEAR × y + ZERO_YEAR_EPOCH`. Akya, the first main day of the festival, is a fixed distance before it: 2.169918982 days from ME 1312, and 2.1675 days before that. Both values are rounded to a whole day. The Akyat days are the days between Akya and Atat (there may be none), Akyo is the day before Akya, and New Year's Day is the day after Atat. The result is a set of dates, not clock times.

## What the algorithm does not do

- It does not follow any single published almanac. It models how the calendar has been kept, plus a rule that predicts the future.
- For years after the present, the watat decision is a prediction. The Myanmar Calendar Advisory Board has never published a precise rule for adding the intercalary month, so a prediction can differ from the almanac when that year comes.
- It does not decide public holidays, Sabbath days or holy days. Those are separate, configurable layers on top (`sabbath.ts`, `holydays.ts`). The Sabbath layer defaults to the four-day rule (fortnight days 8, 15, 23 and the last day of the month). That default follows a Win Metta decision, and teachers may still change it by passing another rule.

See `docs/oracle.md` for what the port has been checked against and where it disagrees with outside sources.
