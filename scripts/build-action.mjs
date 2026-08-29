// What: bundle the M4 JavaScript Action and copy its runtime schemas.
// Run: npm run build:action
// Needs: npm ci completed; no network, credentials, or repository write outside action-dist/.

import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDirectory, "..");
const sourcePath = join(projectRoot, "dist", "github-action.js");
const outputDirectory = join(projectRoot, "action-dist");
const stagingDirectory = join(
  projectRoot,
  "node_modules",
  ".cache",
  `safe-build-action-${randomUUID()}`,
);
const schemaSourceDirectory = join(projectRoot, "schemas");
const compiledSchemaDirectory = join(projectRoot, "dist", "schemas");
const schemaOutputDirectory = join(outputDirectory, "schemas");
const nccCli = join(
  projectRoot,
  "node_modules",
  "@vercel",
  "ncc",
  "dist",
  "ncc",
  "cli.js",
);
const schemaFilenames = [
  "acceptance.schema.json",
  "artifact-contract.schema.json",
  "evidence-manifest.schema.json",
  "policy.schema.json",
  "quest.schema.json",
];
const execFileAsync = promisify(execFile);

async function normalizedSchema(filename) {
  return (await readFile(join(schemaSourceDirectory, filename), "utf8")).replace(
    /\r\n?/gu,
    "\n",
  );
}

await mkdir(compiledSchemaDirectory, { recursive: true });
for (const filename of schemaFilenames) {
  await writeFile(
    join(compiledSchemaDirectory, filename),
    await normalizedSchema(filename),
    "utf8",
  );
}

await execFileAsync(
  process.execPath,
  [
    nccCli,
    "build",
    sourcePath,
    "--out",
    stagingDirectory,
    "--minify",
    "--no-cache",
    "--license",
    "licenses.txt",
  ],
  { cwd: projectRoot },
);

const stagingEntries = (await readdir(stagingDirectory)).sort();
const relocatedSchemas = stagingEntries.filter((entry) =>
  /^[0-9a-f]{20}\.json$/u.test(entry),
);
const expectedStagingEntries = [
  relocatedSchemas[0],
  "index.js",
  "licenses.txt",
  "package.json",
].sort();
if (
  relocatedSchemas.length !== 1 ||
  JSON.stringify(stagingEntries) !== JSON.stringify(expectedStagingEntries)
) {
  throw new Error(`ACTION_BUNDLE_STAGING_UNEXPECTED ${stagingEntries.join(",")}`);
}

const expectedRootEntries = [...stagingEntries, "schemas"].sort();
let existingRootEntries = [];
try {
  existingRootEntries = (await readdir(outputDirectory)).sort();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const staleEntries = existingRootEntries.filter(
  (entry) => !expectedRootEntries.includes(entry),
);
if (staleEntries.length > 0) {
  throw new Error(
    `ACTION_BUNDLE_STALE_ASSET stale=${staleEntries.join(",")} expected=${expectedRootEntries.join(",")}`,
  );
}

await mkdir(outputDirectory, { recursive: true });
for (const filename of stagingEntries) {
  await copyFile(join(stagingDirectory, filename), join(outputDirectory, filename));
}
await mkdir(schemaOutputDirectory, { recursive: true });
for (const filename of schemaFilenames) {
  await writeFile(
    join(schemaOutputDirectory, filename),
    await normalizedSchema(filename),
    "utf8",
  );
}

const rootEntries = (await readdir(outputDirectory)).sort();
if (JSON.stringify(rootEntries) !== JSON.stringify(expectedRootEntries)) {
  throw new Error(`ACTION_BUNDLE_ROOT_UNEXPECTED ${rootEntries.join(",")}`);
}
const schemaEntries = (await readdir(schemaOutputDirectory)).sort();
if (JSON.stringify(schemaEntries) !== JSON.stringify(schemaFilenames)) {
  throw new Error(`ACTION_BUNDLE_SCHEMAS_UNEXPECTED ${schemaEntries.join(",")}`);
}
