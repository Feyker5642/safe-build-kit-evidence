import type { VerifyExecution } from "./verify.js";

export interface ReportRecord {
  kind: "safe-build-report";
  version: "0.1";
  semantics: {
    primaryVerdictRef: "results.verify";
    validationVerdictRef: "results.validate";
  };
  results: {
    validate: VerifyExecution["validationResult"];
    verify: VerifyExecution["verifyResult"];
  };
  trace: VerifyExecution["trace"];
}

export function buildReportRecord(execution: VerifyExecution): ReportRecord {
  return {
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
  };
}

export function serializeReportRecord(report: ReportRecord): string {
  return JSON.stringify(report) + "\n";
}
