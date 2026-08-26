# Safe Build Pack Format

Use this reference when producing or reviewing the four files under `.safe-build/`. The JSON Schemas in the repository are the structural authority; this document explains how to fill the fields without inventing facts.

## Shared rules

- Use `version: 0.1` for this format.
- Use stable lowercase kebab-case identifiers.
- Keep source wording when precision matters. For example, preserve `約 3000` as approximate rather than converting it to an exact commitment.
- Put unavailable facts in `unknowns` or describe them as missing. Do not infer them from convention.
- Use relative paths when the target project is known.
- Keep each Build Pack specific to one build request.
- A Build Pack remains `DRAFT` until a human confirms the Compiler summary.

## quest.yaml

Defines what should be built and what success means.

- `version`: Build Pack format version.
- `id`: Stable task identifier.
- `title`: Short reviewable name.
- `goal`: Smallest useful outcome for the intended users.
- `users`: People who benefit from the result.
- `profile`: `personal` or `controlled`.
- `scope.in`: Explicitly included behavior and deliverables.
- `scope.out`: Explicit exclusions that prevent scope growth.
- `inputs`: Source material the build may rely on.
- `outputs`: Expected user-visible or machine-readable results.
- `successCriteria`: Observable statements that must all hold.
- `assumptions`: Optional claims currently treated as true and needing human review.
- `unknowns`: Optional missing facts that must remain unknown until supplied.

## policy.yaml

Defines what an implementation attempt may and may not do.

- `version`: Build Pack format version.
- `allowedPaths`: Paths where changes are permitted.
- `forbiddenPaths`: Paths that must remain untouched.
- `allowedCommands`: Commands explicitly permitted by the contract. Use an empty list when none have been confirmed.
- `forbiddenActions`: Side effects or behaviors that must not occur.
- `network`: `forbidden`, `restricted`, or `allowed`.
- `credentials`: `forbidden`, `environment-only`, or `organization-managed`.
- `humanApproval`: Actions or freeze points requiring a human decision.
- `isolationEvidenceRequired`: `true` only when the delivery must prove an isolation boundary. It must be `true` for `controlled`.

Whenever `isolationEvidenceRequired` is `true`, the artifact contract must require `isolation_evidence`.

Do not put a secret value in this file. A credential mode describes policy, not credential content.

## acceptance.yaml

Defines deterministic cases used to judge the result.

Each item in `cases` contains:

- `id`: Stable case identifier.
- `type`: `functional`, `negative`, or `security`.
- `input`: Exact fixture, condition, or operation being checked.
- `expected`: Observable output or absence of a forbidden effect.
- `deterministic`: Must be `true` when the case belongs in a frozen Build Pack.

Use `negative` for forbidden behavior and missing-information handling. Use `security` only when the expected result checks a real security boundary; do not relabel ordinary validation as security.

## artifact-contract.yaml

Defines evidence required from the Coding Agent delivery. Each entry in `required` contains:

- `id`: Stable artifact identifier.
- `type`: One supported artifact type.
- `description`: What the evidence must demonstrate.
- `required`: Whether absence prevents acceptance.

Supported `type` values:

- `git_diff`
- `changed_files`
- `test_results`
- `build_results`
- `known_limitations`
- `source_traceability`
- `isolation_evidence`
- `human_acceptance`

For `controlled`, require both `isolation_evidence` and `human_acceptance`.

## Human confirmation summary

Before freeze, show:

1. Worth-building judgment and smallest useful outcome.
2. Goal and intended users.
3. Selected Profile and why.
4. In-scope and out-of-scope lists.
5. Assumptions and unknowns.
6. Network, credential, approval, and isolation policy.
7. Acceptance case IDs and expected outcomes.
8. Required artifact IDs.

Ask the human to confirm or revise this summary. Confirmation freezes the four files; it does not mean the future implementation is correct or accepted.

## Non-goals

The Build Pack format does not describe Runtime, Session, OAuth, Model, Agent Loop, provider routing, dashboards, or orchestration state. Those concepts must not be added to the four Schema files without a concrete product decision.
