/**
 * Era constants and exception tables, ported unchanged from mmcal's `GetMyConst`.
 * Thanks to Myo Zarny and Wunna Ko for the earlier Myanmar years data (per mmcal).
 */

export interface EraConstants {
  /** Era id: 1.1, 1.2, 1.3, 2 or 3. Methods and constants depend on the era. */
  readonly eraId: number;
  /** Watat offset to compensate (WO), after the full-moon exceptions. */
  readonly watatOffset: number;
  /** Number of months used to find excess days (NM). */
  readonly numberOfMonths: number;
  /** 1 if this year's watat flag is flipped by the watat exception table (EW), else 0. */
  readonly watatException: 0 | 1;
}

interface EraDefinition {
  readonly fromYear: number;
  readonly eraId: number;
  readonly watatOffset: number;
  readonly numberOfMonths: number;
  /** Full moon day exceptions (fme): [Myanmar year, offset added to the watat offset]. */
  readonly fullMoonExceptions: readonly (readonly [number, number])[];
  /** Watat exceptions (wte): years whose watat flag is flipped. */
  readonly watatExceptions: readonly number[];
}

// Ordered from the newest era to the oldest; the first definition with `fromYear <= year` applies.
const ERAS: readonly EraDefinition[] = [
  {
    // Third era: after Independence, 1312 ME and later.
    fromYear: 1312,
    eraId: 3,
    watatOffset: -0.5,
    numberOfMonths: 8,
    fullMoonExceptions: [[1377, 1]],
    watatExceptions: [1344, 1345],
  },
  {
    // Second era: under British rule, 1217 to 1311 ME.
    fromYear: 1217,
    eraId: 2,
    watatOffset: -1,
    numberOfMonths: 4,
    fullMoonExceptions: [
      [1234, 1],
      [1261, -1],
    ],
    watatExceptions: [1263, 1264],
  },
  {
    // First era, Thandeikta system: 1100 to 1216 ME.
    fromYear: 1100,
    eraId: 1.3,
    watatOffset: -0.85,
    numberOfMonths: -1,
    fullMoonExceptions: [
      [1120, 1],
      [1126, -1],
      [1150, 1],
      [1172, -1],
      [1207, 1],
    ],
    watatExceptions: [1201, 1202],
  },
  {
    // First era, Makaranta system 2: 798 to 1099 ME.
    fromYear: 798,
    eraId: 1.2,
    watatOffset: -1.1,
    numberOfMonths: -1,
    fullMoonExceptions: [
      [813, -1],
      [849, -1],
      [851, -1],
      [854, -1],
      [927, -1],
      [933, -1],
      [936, -1],
      [938, -1],
      [949, -1],
      [952, -1],
      [963, -1],
      [968, -1],
      [1039, -1],
    ],
    watatExceptions: [],
  },
  {
    // First era, Makaranta system 1: 0 to 797 ME (and anything earlier).
    fromYear: Number.NEGATIVE_INFINITY,
    eraId: 1.1,
    watatOffset: -1.1,
    numberOfMonths: -1,
    fullMoonExceptions: [
      [205, 1],
      [246, 1],
      [471, 1],
      [572, -1],
      [651, 1],
      [653, 2],
      [656, 1],
      [672, 1],
      [729, 1],
      [767, -1],
    ],
    watatExceptions: [],
  },
];

/** Constants for a Myanmar year (mmcal's `GetMyConst`). */
export function getEraConstants(myanmarYear: number): EraConstants {
  const era = ERAS.find((e) => myanmarYear >= e.fromYear)!;
  const exception = era.fullMoonExceptions.find(([year]) => year === myanmarYear);
  return {
    eraId: era.eraId,
    watatOffset: era.watatOffset + (exception ? exception[1] : 0),
    numberOfMonths: era.numberOfMonths,
    watatException: era.watatExceptions.includes(myanmarYear) ? 1 : 0,
  };
}
