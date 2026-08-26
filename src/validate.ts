import { lstat, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import {
  type AnySchema,
  type ErrorObject,
  type ValidateFunction,
} from "ajv";
import { Ajv2020 } from "ajv/dist/2020.js";
import { LineCounter, parseDocument } from "yaml";

export type ValidationStatus =
  | "PASS"
  | "VALIDATION_FAIL"
  | "OPERATIONAL_ERROR";

export interface ValidationIssue {
  file: string;
  path: string;
  reason: string;
}

export interface ValidationResult {
  status: ValidationStatus;
  exitCode: 0 | 1 | 2;
  issues: ValidationIssue[];
}

const buildPackFiles = [
  "quest.yaml",
  "policy.yaml",
  "acceptance.yaml",
  "artifact-contract.yaml",
] as const;

type BuildPackFile = (typeof buildPackFiles)[number];

interface QuestDocument {
  profile: "personal" | "controlled";
  scope: {
    in: string[];
    out: string[];
  };
}

interface PolicyDocument {
  allowedPaths: string[];
  forbiddenPaths: string[];
  isolationEvidenceRequired: boolean;
}

interface AcceptanceDocument {
  cases: Array<{
    id: string;
  }>;
}

interface ArtifactContractDocument {
  required: Array<{
    id: string;
    type: string;
    required: boolean;
  }>;
}

const schemaFiles: Record<BuildPackFile, string> = {
  "quest.yaml": "quest.schema.json",
  "policy.yaml": "policy.schema.json",
  "acceptance.yaml": "acceptance.schema.json",
  "artifact-contract.yaml": "artifact-contract.schema.json",
};

let validatorsPromise:
  | Promise<Record<BuildPackFile, ValidateFunction>>
  | undefined;

function operationalError(issues: ValidationIssue[]): ValidationResult {
  return {
    status: "OPERATIONAL_ERROR",
    exitCode: 2,
    issues,
  };
}

function validationFailure(issues: ValidationIssue[]): ValidationResult {
  return {
    status: "VALIDATION_FAIL",
    exitCode: 1,
    issues,
  };
}

async function createValidators(): Promise<
  Record<BuildPackFile, ValidateFunction>
> {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  const validators = {} as Record<BuildPackFile, ValidateFunction>;

  for (const file of buildPackFiles) {
    const schemaUrl = new URL(`./schemas/${schemaFiles[file]}`, import.meta.url);
    const schema = JSON.parse(
      await readFile(schemaUrl, "utf8"),
    ) as AnySchema;
    validators[file] = ajv.compile(schema);
  }

  return validators;
}

function getValidators(): Promise<Record<BuildPackFile, ValidateFunction>> {
  validatorsPromise ??= createValidators();
  return validatorsPromise;
}

function escapeJsonPointer(value: string): string {
  return value.replaceAll("~", "~0").replaceAll("/", "~1");
}

function issuePath(error: ErrorObject): string {
  if (
    error.keyword === "required" &&
    "missingProperty" in error.params &&
    typeof error.params.missingProperty === "string"
  ) {
    return `${error.instancePath}/${escapeJsonPointer(error.params.missingProperty)}`;
  }

  if (
    error.keyword === "additionalProperties" &&
    "additionalProperty" in error.params &&
    typeof error.params.additionalProperty === "string"
  ) {
    return `${error.instancePath}/${escapeJsonPointer(error.params.additionalProperty)}`;
  }

  return error.instancePath || "<root>";
}

function addDuplicateIdIssues(
  items: Array<{ id: string }>,
  file: string,
  basePath: string,
  issues: ValidationIssue[],
): void {
  const firstIndexById = new Map<string, number>();

  items.forEach((item, index) => {
    const firstIndex = firstIndexById.get(item.id);
    if (firstIndex === undefined) {
      firstIndexById.set(item.id, index);
      return;
    }

    issues.push({
      file,
      path: `${basePath}/${index}/id`,
      reason: `duplicate id ${JSON.stringify(item.id)}; first declared at ${basePath}/${firstIndex}/id`,
    });
  });
}

export async function validateBuildPack(
  directory: string,
): Promise<ValidationResult> {
  const buildPackDirectory = resolve(directory);
  const issues: ValidationIssue[] = [];
  const documents = {} as Record<BuildPackFile, unknown>;

  for (const file of buildPackFiles) {
    try {
      const fileStatus = await lstat(join(buildPackDirectory, file));
      if (fileStatus.isSymbolicLink()) {
        issues.push({
          file,
          path: "<root>",
          reason: "symbolic links are not allowed",
        });
      } else if (!fileStatus.isFile()) {
        issues.push({
          file,
          path: "<root>",
          reason: "path is not a regular file",
        });
      }
    } catch (error: unknown) {
      const reason =
        error instanceof Error && "code" in error && error.code === "ENOENT"
          ? "file does not exist"
          : "file cannot be read";
      issues.push({ file, path: "<root>", reason });
    }
  }

  if (issues.length > 0) {
    return operationalError(issues);
  }

  for (const file of buildPackFiles) {
    let content: string;
    try {
      content = await readFile(join(buildPackDirectory, file), "utf8");
    } catch {
      issues.push({
        file,
        path: "<root>",
        reason: "file cannot be read",
      });
      continue;
    }

    try {
      const lineCounter = new LineCounter();
      const document = parseDocument(content, {
        lineCounter,
        prettyErrors: false,
        schema: "core",
      });
      const diagnostics = [...document.errors, ...document.warnings].sort(
        (left, right) => {
          const positionOrder =
            left.pos[0] - right.pos[0] || left.pos[1] - right.pos[1];
          if (positionOrder !== 0) return positionOrder;
          return left.code < right.code ? -1 : left.code > right.code ? 1 : 0;
        },
      );

      if (diagnostics.length > 0) {
        for (const diagnostic of diagnostics) {
          const { line, col } =
            diagnostic.pos[0] < 0
              ? { line: 0, col: 0 }
              : lineCounter.linePos(diagnostic.pos[0]);
          issues.push({
            file,
            path: `line ${line}, column ${col}`,
            reason: `YAML ${diagnostic.code}`,
          });
        }
        continue;
      }

      documents[file] = document.toJS() as unknown;
    } catch {
      issues.push({
        file,
        path: "<root>",
        reason: "YAML PARSER_FAILURE",
      });
    }
  }

  if (issues.length > 0) {
    return operationalError(issues);
  }

  let validators: Record<BuildPackFile, ValidateFunction>;
  try {
    validators = await getValidators();
  } catch {
    return operationalError([
      {
        file: "<schemas>",
        path: "<root>",
        reason: "validator schemas cannot be loaded",
      },
    ]);
  }

  for (const file of buildPackFiles) {
    const validator = validators[file];
    if (!validator(documents[file])) {
      for (const error of validator.errors ?? []) {
        issues.push({
          file,
          path: issuePath(error),
          reason: error.message ?? "schema validation failed",
        });
      }
    }
  }

  if (issues.length > 0) {
    return validationFailure(issues);
  }

  const quest = documents["quest.yaml"] as QuestDocument;
  const policy = documents["policy.yaml"] as PolicyDocument;
  const acceptance = documents["acceptance.yaml"] as AcceptanceDocument;
  const artifactContract = documents[
    "artifact-contract.yaml"
  ] as ArtifactContractDocument;

  if (quest.profile === "controlled" && !policy.isolationEvidenceRequired) {
    issues.push({
      file: "policy.yaml",
      path: "/isolationEvidenceRequired",
      reason: "must be true when quest.profile is controlled",
    });
  }

  if (
    policy.isolationEvidenceRequired &&
    !artifactContract.required.some(
      (artifact) =>
        artifact.type === "isolation_evidence" && artifact.required,
    )
  ) {
    issues.push({
      file: "artifact-contract.yaml",
      path: "/required",
      reason:
        "must include a required isolation_evidence artifact when policy.isolationEvidenceRequired is true",
    });
  }

  if (
    quest.profile === "controlled" &&
    !artifactContract.required.some(
      (artifact) => artifact.type === "human_acceptance" && artifact.required,
    )
  ) {
    issues.push({
      file: "artifact-contract.yaml",
      path: "/required",
      reason:
        "must include a required human_acceptance artifact when quest.profile is controlled",
    });
  }

  const outOfScope = new Set(quest.scope.out);
  quest.scope.in.forEach((entry, index) => {
    if (outOfScope.has(entry)) {
      issues.push({
        file: "quest.yaml",
        path: `/scope/in/${index}`,
        reason: `also appears in scope.out: ${JSON.stringify(entry)}`,
      });
    }
  });

  const forbiddenPaths = new Set(policy.forbiddenPaths);
  policy.allowedPaths.forEach((entry, index) => {
    if (forbiddenPaths.has(entry)) {
      issues.push({
        file: "policy.yaml",
        path: `/allowedPaths/${index}`,
        reason: `also appears in forbiddenPaths: ${JSON.stringify(entry)}`,
      });
    }
  });

  addDuplicateIdIssues(
    acceptance.cases,
    "acceptance.yaml",
    "/cases",
    issues,
  );
  addDuplicateIdIssues(
    artifactContract.required,
    "artifact-contract.yaml",
    "/required",
    issues,
  );

  if (issues.length > 0) {
    return validationFailure(issues);
  }

  return {
    status: "PASS",
    exitCode: 0,
    issues: [],
  };
}
