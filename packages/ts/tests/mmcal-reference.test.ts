import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { fromJdn, gregorianToJdn, isSabbath, isSabbathEve, RULE_MMCAL } from "../src/index.js";

describe("agreement with the mmcal reference", () => {
  it("matches mmcal's j2m for every day from 1900-01-01 to 2100-12-31", () => {
    // The digest was computed from Yan Naing Aye's ceMmDateTime.js (version 20260909,
    // https://github.com/yan9a/mmcal, commit 9bd2349f) over the lines
    // `${jdn}:${my}:${mm}:${md}:${myt}:${mp}:${mf}:${wd}:${sabbath}\n`
    // (mp = cal_mp, mf = cal_mf, wd = (jdn + 2) % 7 with 0 = Saturday, sabbath = cal_sabbath: 1 day, 2 eve). It checks the port, not the real calendar.
    const hash = createHash("sha256");
    for (let j = gregorianToJdn(1900, 1, 1); j <= gregorianToJdn(2100, 12, 31); j++) {
      const m = fromJdn(j);
      const myt = ["common", "little-watat", "big-watat"].indexOf(m.yearType);
      const mp = ["waxing", "full", "waning", "new"].indexOf(m.moonPhase);
      const sabbath = isSabbath(m, RULE_MMCAL) ? 1 : isSabbathEve(m, RULE_MMCAL) ? 2 : 0;
      hash.update(
        `${j}:${m.myanmarYear}:${m.monthCode}:${m.day}:${myt}:${mp}:${m.fortnightDay}:${(m.weekday + 1) % 7}:${sabbath}\n`,
      );
    }
    expect(hash.digest("hex")).toBe("6e986094bde87b93e960c6130a156f3370be185ca35bd6c387c561d5e68d6c08");
  });
});
