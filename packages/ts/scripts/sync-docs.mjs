// Copies the repo-root README.md and LICENSE into packages/ts/ so `npm pack` ships them.
// The copies are git-ignored; edit the root files.
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, "..");
const root = join(pkg, "..", "..");
for (const name of ["README.md", "LICENSE"]) {
  copyFileSync(join(root, name), join(pkg, name));
}
