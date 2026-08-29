import * as core from "@actions/core";
import { executeVerification } from "./verify.js";

function requiredInput(name: string): string {
  const value = core.getInput(name, {
    required: true,
    trimWhitespace: true,
  });
  if (value.length === 0) throw new Error("ACTION_INPUT_EMPTY");
  return value;
}

export async function runGitHubAction(): Promise<void> {
  try {
    const execution = await executeVerification({
      buildPackDirectory: requiredInput("build-pack"),
      repository: requiredInput("repository"),
      baseRef: requiredInput("base"),
      headRef: requiredInput("head"),
      evidenceDirectory: requiredInput("evidence"),
    });
    const result = execution.verifyResult;

    core.setOutput("status", result.status);
    core.setOutput("safe-build-exit-code", String(result.exitCode));
    core.setOutput("result-json", JSON.stringify(result));
    core.setOutput("trace-json", JSON.stringify(execution.trace));
    core.info(
      JSON.stringify({
        status: result.status,
        exitCode: result.exitCode,
        issues: result.issues,
        trace: execution.trace,
      }),
    );

    if (result.exitCode !== 0) {
      core.error(
        `Safe Build verification did not PASS; canonical exit code ${result.exitCode}.`,
        { title: "Safe Build" },
      );
    }
    process.exitCode = result.exitCode;
  } catch {
    core.error("SAFE_BUILD_ACTION_FAILED", { title: "Safe Build Action" });
    process.exitCode = 2;
  }
}

await runGitHubAction();
