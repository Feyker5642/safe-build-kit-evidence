import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFile,
  cp,
  mkdtemp,
  readFile,
  symlink,
  unlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse, stringify } from "yaml";

import { validateBuildPack } from "../dist/validate.js";

const testDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(testDirectory, "..");
const exampleBuildPack = resolve(
  projectRoot,
  "examples",
  "quote-intake",
  ".safe-build",
);
const cliPath = resolve(projectRoot, "dist", "cli.js");

async function copyExampleBuildPack() {
  const temporaryRoot = await mkdtemp(join(tmpdir(), "safe-build-kit m1 "));
  const buildPackDirectory = join(temporaryRoot, "pack with spaces");
  await cp(exampleBuildPack, buildPackDirectory, { recursive: true });
  return buildPackDirectory;
}

async function hashBuildPack(buildPackDirectory) {
  const hash = createHash("sha256");
  for (const file of [
    "quest.yaml",
    "policy.yaml",
    "acceptance.yaml",
    "artifact-contract.yaml",
  ]) {
    hash.update(file);
    hash.update(await readFile(join(buildPackDirectory, file)));
  }
  return hash.digest("hex");
}

async function updateDocument(buildPackDirectory, file, update) {
  const path = join(buildPackDirectory, file);
  const document = parse(await readFile(path, "utf8"));
  update(document);
  await writeFile(path, stringify(document), "utf8");
}

function requiredArtifact(id, type) {
  return {
    id,
    type,
    description: `Required ${type} evidence`,
    required: true,
  };
}

async function makeControlledPack(
  buildPackDirectory,
  {
    isolationEvidenceRequired = true,
    includeIsolationEvidence = true,
    includeHumanAcceptance = true,
  } = {},
) {
  await updateDocument(buildPackDirectory, "quest.yaml", (quest) => {
    quest.profile = "controlled";
  });
  await updateDocument(buildPackDirectory, "policy.yaml", (policy) => {
    policy.isolationEvidenceRequired = isolationEvidenceRequired;
  });
  await updateDocument(
    buildPackDirectory,
    "artifact-contract.yaml",
    (artifactContract) => {
      if (includeIsolationEvidence) {
        artifactContract.required.push(
          requiredArtifact("isolation-proof", "isolation_evidence"),
        );
      }
      if (includeHumanAcceptance) {
        artifactContract.required.push(
          requiredArtifact("human-approval", "human_acceptance"),
        );
      }
    },
  );
}

function runCli(args) {
  return new Promise((resolveResult) => {
    execFile(
      process.execPath,
      [cliPath, ...args],
      { encoding: "utf8" },
      (error, stdout, stderr) => {
        resolveResult({
          exitCode: error ? error.code : 0,
          stdout,
          stderr,
        });
      },
    );
  });
}

test("quote-intake passes without modifying the Build Pack", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  const before = await hashBuildPack(buildPackDirectory);

  const firstResult = await validateBuildPack(buildPackDirectory);
  const secondResult = await validateBuildPack(buildPackDirectory);

  assert.deepEqual(firstResult, { status: "PASS", exitCode: 0, issues: [] });
  assert.deepEqual(secondResult, firstResult);
  assert.equal(await hashBuildPack(buildPackDirectory), before);
});

test("missing quest.yaml is an operational error", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await unlink(join(buildPackDirectory, "quest.yaml"));

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "OPERATIONAL_ERROR");
  assert.equal(result.exitCode, 2);
  assert.deepEqual(result.issues, [
    {
      file: "quest.yaml",
      path: "<root>",
      reason: "file does not exist",
    },
  ]);
});

test("invalid YAML is an operational error", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await writeFile(join(buildPackDirectory, "quest.yaml"), "version: [\n", "utf8");

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "OPERATIONAL_ERROR");
  assert.equal(result.exitCode, 2);
  assert.equal(result.issues.length, 1);
  assert.equal(result.issues[0].file, "quest.yaml");
  assert.equal(result.issues[0].path, "<root>");
  assert.match(result.issues[0].reason, /^YAML parse error:/);
});

test("a missing required field is a validation failure", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await updateDocument(buildPackDirectory, "quest.yaml", (quest) => {
    delete quest.goal;
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "quest.yaml" &&
        issue.path === "/goal" &&
        issue.reason.includes("required"),
    ),
  );
});

test("an unknown field reports its exact path", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await updateDocument(buildPackDirectory, "quest.yaml", (quest) => {
    quest.unexpectedField = true;
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "quest.yaml" &&
        issue.path === "/unexpectedField" &&
        issue.reason.includes("additional properties"),
    ),
  );
});

test("an unsupported profile is a validation failure", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await updateDocument(buildPackDirectory, "quest.yaml", (quest) => {
    quest.profile = "enterprise";
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "quest.yaml" &&
        issue.path === "/profile" &&
        issue.reason.includes("allowed values"),
    ),
  );
});

test("an isolation policy flag requires isolation evidence for any profile", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await updateDocument(buildPackDirectory, "policy.yaml", (policy) => {
    policy.isolationEvidenceRequired = true;
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "artifact-contract.yaml" &&
        issue.path === "/required" &&
        issue.reason.includes("isolation_evidence"),
    ),
  );
});

test("a personal profile may require isolation evidence when the artifact is present", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await updateDocument(buildPackDirectory, "policy.yaml", (policy) => {
    policy.isolationEvidenceRequired = true;
  });
  await updateDocument(
    buildPackDirectory,
    "artifact-contract.yaml",
    (artifactContract) => {
      artifactContract.required.push(
        requiredArtifact("isolation-proof", "isolation_evidence"),
      );
    },
  );

  const result = await validateBuildPack(buildPackDirectory);

  assert.deepEqual(result, { status: "PASS", exitCode: 0, issues: [] });
});

test("a controlled profile requires the isolation policy flag", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await makeControlledPack(buildPackDirectory, {
    isolationEvidenceRequired: false,
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "policy.yaml" &&
        issue.path === "/isolationEvidenceRequired" &&
        issue.reason.includes("must be true"),
    ),
  );
});

test("a controlled profile requires isolation evidence", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await makeControlledPack(buildPackDirectory, {
    includeIsolationEvidence: false,
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "artifact-contract.yaml" &&
        issue.path === "/required" &&
        issue.reason.includes("isolation_evidence"),
    ),
  );
});

test("a controlled profile requires human acceptance", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await makeControlledPack(buildPackDirectory, {
    includeHumanAcceptance: false,
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "artifact-contract.yaml" &&
        issue.path === "/required" &&
        issue.reason.includes("human_acceptance"),
    ),
  );
});

test("identical in-scope and out-of-scope entries conflict", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  let duplicatedScope;
  await updateDocument(buildPackDirectory, "quest.yaml", (quest) => {
    duplicatedScope = quest.scope.in[0];
    quest.scope.out.push(duplicatedScope);
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "quest.yaml" &&
        issue.path === "/scope/in/0" &&
        issue.reason.includes(JSON.stringify(duplicatedScope)),
    ),
  );
});

test("identical allowed and forbidden paths conflict", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  let duplicatedPath;
  await updateDocument(buildPackDirectory, "policy.yaml", (policy) => {
    duplicatedPath = policy.allowedPaths[0];
    policy.forbiddenPaths.push(duplicatedPath);
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "policy.yaml" &&
        issue.path === "/allowedPaths/0" &&
        issue.reason.includes(JSON.stringify(duplicatedPath)),
    ),
  );
});

test("acceptance case ids must be unique", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  let duplicateIndex;
  let duplicatedId;
  await updateDocument(buildPackDirectory, "acceptance.yaml", (acceptance) => {
    duplicateIndex = acceptance.cases.length;
    const duplicate = structuredClone(acceptance.cases[0]);
    duplicatedId = duplicate.id;
    duplicate.expected = { duplicate: true };
    acceptance.cases.push(duplicate);
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "acceptance.yaml" &&
        issue.path === `/cases/${duplicateIndex}/id` &&
        issue.reason.includes(JSON.stringify(duplicatedId)),
    ),
  );
});

test("artifact ids must be unique", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  let duplicateIndex;
  let duplicatedId;
  await updateDocument(
    buildPackDirectory,
    "artifact-contract.yaml",
    (artifactContract) => {
      duplicateIndex = artifactContract.required.length;
      const duplicate = structuredClone(artifactContract.required[0]);
      duplicatedId = duplicate.id;
      duplicate.description = "A different artifact with the same id";
      artifactContract.required.push(duplicate);
    },
  );

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "VALIDATION_FAIL");
  assert.equal(result.exitCode, 1);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "artifact-contract.yaml" &&
        issue.path === `/required/${duplicateIndex}/id` &&
        issue.reason.includes(JSON.stringify(duplicatedId)),
    ),
  );
});

test("Build Pack files cannot be symbolic links outside the directory", async (t) => {
  const buildPackDirectory = await copyExampleBuildPack();
  const outsideQuest = join(dirname(buildPackDirectory), "outside-quest.yaml");
  const questPath = join(buildPackDirectory, "quest.yaml");
  await copyFile(questPath, outsideQuest);
  await unlink(questPath);

  try {
    await symlink(outsideQuest, questPath, "file");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "EPERM") {
      t.skip("Windows did not permit creating the test symbolic link");
      return;
    }
    throw error;
  }

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "OPERATIONAL_ERROR");
  assert.equal(result.exitCode, 2);
  assert.ok(
    result.issues.some(
      (issue) =>
        issue.file === "quest.yaml" &&
        issue.path === "<root>" &&
        issue.reason === "symbolic links are not allowed",
    ),
  );
});

test("policy.allowedCommands is treated as data and never executed", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  const marker = join(dirname(buildPackDirectory), "allowed-command-ran.txt");
  await updateDocument(buildPackDirectory, "policy.yaml", (policy) => {
    policy.allowedCommands = [
      `${JSON.stringify(process.execPath)} -e ${JSON.stringify(
        `require('node:fs').writeFileSync(${JSON.stringify(marker)}, 'ran')`,
      )}`,
    ];
  });

  const result = await validateBuildPack(buildPackDirectory);

  assert.equal(result.status, "PASS");
  await assert.rejects(readFile(marker), { code: "ENOENT" });
});

test("the dist CLI validates a Windows path containing spaces", async () => {
  const buildPackDirectory = await copyExampleBuildPack();

  const result = await runCli(["validate", buildPackDirectory]);

  assert.equal(result.exitCode, 0);
  assert.equal(result.stdout.trim(), "PASS");
  assert.equal(result.stderr, "");
});

test("the dist CLI returns exit code 1 with field-level validation details", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await updateDocument(buildPackDirectory, "quest.yaml", (quest) => {
    quest.profile = "enterprise";
  });

  const result = await runCli(["validate", buildPackDirectory]);

  assert.equal(result.exitCode, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /^VALIDATION_FAIL\r?\n/);
  assert.match(result.stderr, /quest\.yaml \/profile .*allowed values/);
});

test("the dist CLI returns exit code 2 for a missing fixed file", async () => {
  const buildPackDirectory = await copyExampleBuildPack();
  await unlink(join(buildPackDirectory, "quest.yaml"));

  const result = await runCli(["validate", buildPackDirectory]);

  assert.equal(result.exitCode, 2);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /^OPERATIONAL_ERROR\r?\n/);
  assert.match(result.stderr, /quest\.yaml <root> file does not exist/);
});

test("the dist CLI returns usage for a missing directory argument", async () => {
  const result = await runCli([]);

  assert.equal(result.exitCode, 2);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /^OPERATIONAL_ERROR\r?\n/);
  assert.match(result.stderr, /usage: safe-build validate <directory>/);
});

test("the dist CLI rejects an empty directory argument", async () => {
  const result = await runCli(["validate", ""]);

  assert.equal(result.exitCode, 2);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /^OPERATIONAL_ERROR\r?\n/);
  assert.match(result.stderr, /usage: safe-build validate <directory>/);
  assert.doesNotMatch(result.stderr, /quest\.yaml/);
});
