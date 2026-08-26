# Task 001 — Foundation

## Status

`READY_FOR_READONLY_REVIEW`

## Mode

`DOCS_AND_CONTRACTS_ONLY`

## Goal

建立 Safe Build Kit 的產品邊界、Build Pack 格式、Compiler Skill、四份小型 Schema 與一個完整 Synthetic Example，作為 M1 的凍結輸入。

## Deliverables

- 產品 README、Blueprint、Decisions 與 Roadmap。
- Safe Build Compiler Skill、格式參考與四份 Build Pack 模板。
- Quest、Policy、Acceptance、Artifact Contract JSON Schema。
- quote-intake Synthetic Example 與四份 `.safe-build/` 文件。

## Acceptance Gates

- 指定檔案樹完整，沒有 M1 實作檔案。
- 四份 Schema 可由 JSON Parser 讀取。
- 四份 Example YAML 可由本機既有 YAML Parser 讀取。
- 關鍵字掃描只在 README 或明確的 Non-goals 說明中命中排除項目。
- `git diff --check` 通過。
- Repo 保持零 commit、零 remote，供下一位 reviewer 唯讀檢查。

## Non-goals

- 不建立 CLI、`package.json`、`src/`、GitHub Action 或任何執行服務。
- 不安裝依賴，不呼叫外部 API，不建立 Agent Runtime、OAuth、Sandbox、dashboard 或 multi-agent 系統。
- 不接 DSH、Pi、Codex CLI 或 Claude Code Runtime。
- 不 commit、不 push、不建立 GitHub Remote。

## Exit

所有 Acceptance Gates 通過後，M0 只進入唯讀審查；不得因文件完成而宣稱 M1 已開始。
