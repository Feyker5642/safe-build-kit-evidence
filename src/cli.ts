#!/usr/bin/env node

import { validateBuildPack, type ValidationIssue } from "./validate.js";
import {
  verifyDelivery,
  type VerifyOptions,
  type VerifyResult,
} from "./verify.js";

const validateUsage = "usage: safe-build validate <directory>";
const verifyUsage =
  "usage: safe-build verify <build-pack-directory> --repo <repository> --base <git-ref> --head <git-ref> --evidence <evidence-directory>";

function formatIssue(issue: ValidationIssue): string {
  return `${issue.file} ${issue.path} ${issue.reason}`;
}

function operationalUsage(usage: string): void {
  console.error("OPERATIONAL_ERROR");
  console.error(usage);
  process.exitCode = 2;
}

function outputResult(result: VerifyResult): void {
  const output = result.status === "PASS" ? console.log : console.error;
  output(result.status);
  for (const issue of result.issues) output(formatIssue(issue));
  process.exitCode = result.exitCode;
}

function parseVerifyOptions(arguments_: string[]): VerifyOptions | null {
  const [buildPackDirectory, ...optionArguments] = arguments_;
  if (
    buildPackDirectory === undefined ||
    buildPackDirectory.trim().length === 0 ||
    optionArguments.length !== 8
  ) {
    return null;
  }

  const values = new Map<string, string>();
  const allowedOptions = new Set(["--repo", "--base", "--head", "--evidence"]);
  for (let index = 0; index < optionArguments.length; index += 2) {
    const option = optionArguments[index];
    const value = optionArguments[index + 1];
    if (
      option === undefined ||
      value === undefined ||
      !allowedOptions.has(option) ||
      values.has(option) ||
      value.trim().length === 0
    ) {
      return null;
    }
    values.set(option, value);
  }

  const repository = values.get("--repo");
  const baseRef = values.get("--base");
  const headRef = values.get("--head");
  const evidenceDirectory = values.get("--evidence");
  if (
    repository === undefined ||
    baseRef === undefined ||
    headRef === undefined ||
    evidenceDirectory === undefined
  ) {
    return null;
  }
  return {
    buildPackDirectory,
    repository,
    baseRef,
    headRef,
    evidenceDirectory,
  };
}

async function main(): Promise<void> {
  const [command, ...arguments_] = process.argv.slice(2);

  if (command === "verify") {
    const options = parseVerifyOptions(arguments_);
    if (options === null) {
      operationalUsage(verifyUsage);
      return;
    }
    outputResult(await verifyDelivery(options));
    return;
  }

  const [directory, ...extra] = arguments_;
  if (
    command !== "validate" ||
    directory === undefined ||
    directory.trim().length === 0 ||
    extra.length > 0
  ) {
    operationalUsage(validateUsage);
    return;
  }
  const result = await validateBuildPack(directory);
  const output = result.status === "PASS" ? console.log : console.error;

  output(result.status);
  for (const issue of result.issues) {
    output(formatIssue(issue));
  }

  process.exitCode = result.exitCode;
}

try {
  await main();
} catch {
  console.error("OPERATIONAL_ERROR");
  console.error("<internal> <root> INTERNAL_ERROR");
  process.exitCode = 2;
}
