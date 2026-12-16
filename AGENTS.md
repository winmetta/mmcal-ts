# AGENTS.md: Win Metta Myanmar calendar (`winmetta/mmcal-ts`)

This repository holds `@winmetta/myanmar-calendar`, a TypeScript port of the Myanmar calendar engine from Yan Naing Aye's [mmcal](https://github.com/yan9a/mmcal) (MIT). It will power a client-side "Sabbath and holy days" mini app in `winmetta-platform`. Read `../AGENTS.md` (workspace rules) first. Repo rules override it.

## Layout

- `packages/ts/src/engine.ts`, `era.ts`: the algorithm and the era and exception tables, ported unchanged. **Do not change constants or tables** without an almanac or the mmcal source as justification. `tests/mmcal-reference.test.ts` pins every day 1900 to 2100 to mmcal's output.
- `packages/ts/src/calendar.ts`: public API (`fromGregorian`, `toGregorian`, `yearInfo`, `thingyan`, range checks). Range is 1900 to 2100 CE.
- `packages/ts/src/sabbath.ts`, `holydays.ts`: conventions, kept out of the engine. The Sabbath rule defaults to the four-day `RULE_MMCAL` (a Win Metta decision, 2026-12-14), and callers can pass another rule; teachers may still change the convention. Holy-day entries are only uncontroversial (month, moon phase) pairs, with no doctrinal descriptions, and no government public holidays.
- `packages/ts/src/names.ts`: English and Myanmar Unicode names. Follow the `burmese-pali-orthography` skill and the "Myanmar, not Burma" rule in `../AGENTS.md`.
- `docs/oracle.md`: what has been checked against outside sources and what disagrees.

## Commands

`just` lists recipes. Underneath, in `packages/ts/`: `npm ci`, `npm test`, `npm run typecheck`, `npm run build`. `just check` runs what CI runs. Node is pinned in `mise.toml`.

## Conventions

- Input is a calendar date, never a timestamp or `new Date()`. No runtime dependencies. ESM only.
- Say "calculated, not official": future years are predictions; the Advisory Board never published a precise intercalation rule.
- Keep the licence and credits to Yan Naing Aye and the Cool-Emerald article in `LICENSE`, `README.md` and source headers.
- Oracle data is partial and secondary until a printed almanac is used; do not describe the calendar as verified.
- Conventional Commits; run `local-change-review` before committing. Publishing to npm, repo settings and rulesets need the user's explicit confirmation.
- Releases: a `v<version>` tag runs `.github/workflows/release.yml`, which stages the package with npm trusted publishing, and a maintainer approves it with 2FA. The steps and the one-time npm setup are in `docs/releasing.md`. No `just` recipe publishes.
