#!/usr/bin/env node

import { validateBuildPack, type ValidationIssue } from "./validate.js";

function formatIssue(issue: ValidationIssue): string {
  return `${issue.file} ${issue.path} ${issue.reason}`;
}

async function main(): Promise<void> {
  const [command, directory, ...extra] = process.argv.slice(2);

  if (
    command !== "validate" ||
    directory === undefined ||
    directory.trim().length === 0 ||
    extra.length > 0
  ) {
    console.error("OPERATIONAL_ERROR");
    console.error("usage: safe-build validate <directory>");
    process.exitCode = 2;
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

await main();
