import assert from "node:assert/strict";
import test from "node:test";

const { buildReportRecord, serializeReportRecord } = await import(
  "../dist/report.js",
);

const execution = {
  validationResult: {
    status: "PASS",
    exitCode: 0,
    issues: [],
  },
  verifyResult: {
    status: "FAIL",
    exitCode: 1,
    issues: [
      {
        file: "policy.yaml",
        path: "/allowedPaths/0",
        reason: "PATH_OUTSIDE_ALLOWLIST",
      },
    ],
  },
  trace: {
    buildPack: { hash: "build-pack-hash" },
    repository: {
      requestedBaseRef: "base-ref",
      requestedHeadRef: "head-ref",
      baseCommit: "base-commit",
      headCommit: "head-commit",
      changedPaths: ["src/file.ts"],
    },
    evidence: {
      manifestHash: "manifest-hash",
      artifacts: [
        {
          id: "test-results",
          path: "artifacts/test-results.txt",
          declaredHash: "declared-hash",
          observedHash: "observed-hash",
          status: "passed",
        },
      ],
    },
  },
};

Object.freeze(execution.trace.evidence.artifacts[0]);
Object.freeze(execution.trace.evidence.artifacts);
Object.freeze(execution.trace.evidence);
Object.freeze(execution.trace.repository.changedPaths);
Object.freeze(execution.trace.repository);
Object.freeze(execution.trace.buildPack);
Object.freeze(execution.trace);
Object.freeze(execution.validationResult.issues);
Object.freeze(execution.validationResult);
Object.freeze(execution.verifyResult.issues[0]);
Object.freeze(execution.verifyResult.issues);
Object.freeze(execution.verifyResult);
Object.freeze(execution);

test("buildReportRecord projects one execution without a third verdict", () => {
  const report = buildReportRecord(execution);

  assert.deepEqual(report, {
    kind: "safe-build-report",
    version: "0.1",
    semantics: {
      primaryVerdictRef: "results.verify",
      validationVerdictRef: "results.validate",
    },
    results: {
      validate: execution.validationResult,
      verify: execution.verifyResult,
    },
    trace: execution.trace,
  });
  for (const forbidden of [
    "overallStatus",
    "reportVerdict",
    "finalStatus",
    "severity",
  ]) {
    assert.equal(forbidden in report, false, `unexpected ${forbidden}`);
  }
});

test("buildReportRecord preserves every authoritative result status", () => {
  for (const [validationStatus, verifyStatus, verifyExitCode] of [
    ["VALIDATION_FAIL", "FAIL", 1],
    ["PASS", "BLOCKED", 3],
    ["OPERATIONAL_ERROR", "OPERATIONAL_ERROR", 2],
  ]) {
    const input = structuredClone(execution);
    input.validationResult.status = validationStatus;
    input.validationResult.exitCode = validationStatus === "PASS" ? 0 : validationStatus === "VALIDATION_FAIL" ? 1 : 2;
    input.verifyResult.status = verifyStatus;
    input.verifyResult.exitCode = verifyExitCode;

    const report = buildReportRecord(input);

    assert.deepEqual(report.results, {
      validate: input.validationResult,
      verify: input.verifyResult,
    });
    assert.equal("overallStatus" in report, false);
    assert.equal("reportVerdict" in report, false);
    assert.equal("finalStatus" in report, false);
    assert.equal("severity" in report, false);
  }
});

test("serializeReportRecord is deterministic JSON with one trailing newline", () => {
  const first = serializeReportRecord(buildReportRecord(structuredClone(execution)));
  const second = serializeReportRecord(buildReportRecord(structuredClone(execution)));

  assert.equal(first, second);
  assert.equal(first.endsWith("\n"), true);
  assert.equal(first.endsWith("\n\n"), false);
  assert.doesNotMatch(first, /[A-Za-z]:[\\\\/]/);
  assert.doesNotMatch(first, /(?:timestamp|createdAt|updatedAt|random|uuid)/i);
});
