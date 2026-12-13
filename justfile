# Task runner for mmcal-ts (https://just.systems; installed by the org bootstrap).
# Run `just` with no arguments to list every recipe. Recipes run from the repo root and wrap
# the npm scripts in packages/ts/package.json.
#
# Deliberately NOT here: `npm publish` and anything else that changes live systems.

set quiet

# Show this help (the default when you type `just`).
[private]
default:
    echo "mmcal-ts: common tasks"
    echo
    echo "Usage: just <recipe> [args]      Example: just test"
    echo "       just --show <recipe>      Show what a recipe runs"
    echo
    just --list --unsorted --list-heading '' --list-prefix '  '

# Install locked dependencies (npm ci) and the git hooks (lefthook install).
[group('setup')]
setup:
    npm ci --prefix packages/ts
    lefthook install

# Run the Vitest suite once.
[group('quality')]
test:
    npm test --prefix packages/ts

# Type-check sources and tests (tsc --noEmit).
[group('quality')]
typecheck:
    npm run typecheck --prefix packages/ts

# Compile to packages/ts/dist.
[group('develop')]
build:
    npm run build --prefix packages/ts

# Everything CI runs, in CI's order: test, typecheck, build.
[group('quality')]
check: test typecheck build

# Scan staged changes for secrets (needs gitleaks).
[group('quality')]
secrets:
    gitleaks git --staged --redact
