# Releasing `@winmetta/myanmar-calendar`

This is a maintainer guide. A release is public and needs a maintainer's approval each time. It is the same design as `winmetta/mlr`: a version tag stages the release through npm trusted publishing, and a maintainer approves it with 2FA. No npm token is stored in GitHub, and nothing in `just` publishes.

## How it works

`.github/workflows/release.yml` runs when a tag `v*` is pushed:

1. The `checks` job refuses a tag that does not match `version` in `packages/ts/package.json` or is not on `main`, then runs what CI runs: the pre-commit checks on every file, the secret scan of the history, the tests and the build.
2. The `stage` job (the only one with `id-token: write`) runs `npm stage publish --access public --provenance`. npm accepts GitHub's OIDC token (trusted publishing) and records provenance. The release is only **staged**: it is not installable until a maintainer approves it, and the workflow's token cannot approve.

## One-time setup (an owner of the `@winmetta` npm scope)

On npmjs.com, open the package `@winmetta/myanmar-calendar`, then Settings, then Trusted Publisher, choose GitHub Actions and enter:

- Organization or user: `winmetta`
- Repository: `mmcal-ts`
- Workflow filename: `release.yml`
- Environment: leave empty (the workflow uses none)
- Leave "Allow `npm publish`" and "Allow `npm dist-tag`" unticked, so the workflow can only stage.

Save it (npm asks for 2FA).

## Releasing

1. In a PR, raise `version` in `packages/ts/package.json` (and `package-lock.json`: `npm version <x.y.z> --no-git-tag-version` in `packages/ts/` does both). Use a patch version for fixes, a minor version for new features and, while the version is `0.x`, for breaking changes. Merge it.
2. From an up-to-date `main`, push the tag (the version below is an example):

   ```bash
   git switch main && git pull --ff-only
   git tag v0.1.1
   git push origin v0.1.1
   ```

3. Wait for the `Release` workflow to finish (GitHub, Actions).
4. Review and approve the staged version, after npm's validation scan has finished:

   ```bash
   npm stage list @winmetta/myanmar-calendar
   npm stage view <stage-id>
   npm stage approve <stage-id>
   ```

   or use the package's Staged Packages tab on npmjs.com. Approval asks for 2FA. To discard a staged version, run `npm stage reject <stage-id>`.

5. Check `npm view @winmetta/myanmar-calendar version` and that the package page shows the provenance badge.

If a run fails after the tag was pushed, fix the cause in a PR, delete the tag (`git push origin :refs/tags/v0.1.1` and `git tag -d v0.1.1`) and tag the new `main` commit, as long as nothing was approved on npm. A published version can never be reused.
