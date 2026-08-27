# Safe Build Kit Project State

這份文件是目前施工狀態的唯一正本。新的 coordinator 先讀 `docs/BOOTSTRAP.md`，再以本文件確認目前里程碑、已驗證結果與下一步。

## Current Milestone

- **Current milestone**：M3 — `safe-build report`
- **Previous milestone**：M2 — `safe-build verify`
- **M2 status**：CLOSED

## Repository

- Repository：`Feyker5642/safe-build-kit`
- Visibility：Private
- Local branch：`main`
- Remote branch：`origin/main`
- M2 closing commit：`0356bad2c441be923ef62cc9287ce20caf175e5f`
- Commit message：`fix: harden verify diagnostics and documentation`

## M2 Closing Evidence

M2 在本機完成以下關閉驗證：

- tests：89
- pass：87
- fail：0
- skipped：2（Windows 平台無法可靠表示的 fixture）
- `npm run build`：PASS
- worktree：clean
- `feat/m2-verify`：已 fast-forward 進 `main` 後刪除
- `origin/main`：已同步至 `0356bad2c441be923ef62cc9287ce20caf175e5f`

## Implemented Product Capabilities

### M1 — validate

`safe-build validate <build-pack>` 已實作：

- 固定四份 Build Pack 檔案檢查
- YAML 安全解析
- JSON Schema validation
- 交叉一致性規則
- field-level deterministic diagnostics
- Windows path with spaces
- canonical control-character escaping

### M2 — verify

`safe-build verify <build-pack> --repo <repo> --base <git-ref> --head <git-ref> --evidence <dir>` 已實作：

- Commit-to-Commit only
- refs 解析為不可變 Commit OID
- changed-path policy checks
- forbidden path wins
- Evidence Manifest schema
- required / optional artifact semantics
- SHA-256 verification
- Build Pack hash framing
- controlled isolation / human acceptance gates
- deterministic PASS / FAIL / BLOCKED / OPERATIONAL_ERROR
- read-only verification；不執行測試、Build、Agent、命令或 Artifact

Exit codes：

- PASS = 0
- FAIL = 1
- OPERATIONAL_ERROR = 2
- BLOCKED = 3

## Automation Spike v1

目的：消除 ChatGPT ↔ Codex / Claude 的人工複製貼上，但不建立通用 Agent Harness。

Status：PROVEN for read/review path.

本機 Secure MCP Tunnel 已驗證：

```text
ChatGPT
→ OpenAI Secure Tunnel
→ local read-only MCP
```

Available tools：

- `repo_status`
- `codex_readonly`
- `claude_readonly`

### repo_status

Deterministic Git tool；不經 LLM。

目前已驗證能直接回傳：

- branch
- HEAD
- clean / dirty
- `git status --short`

### codex_readonly

Hard requirements：

- model = `gpt-5.6-sol`
- reasoning effort = `ultra`
- approval = `never`
- sandbox = `read-only`
- no silent fallback

Smoke test：PASS，回傳 `CODEX_OK`，且 wrapper 驗證 runtime header 符合上述設定。

### claude_readonly

Hard requirements：

- requested model = `fable`
- requested effort = `max`
- main inference = `claude-fable-5`
- safe mode
- no built-in tools in initial smoke path
- strict MCP config
- no session persistence
- no configured fallback

Smoke test：PASS，回傳 `CLAUDE_OK`。

Claude Code 的 `modelUsage` 可能同時出現內部 `claude-haiku-4-5-*` 輔助 call；目前允許此內部 call，但主 inference 必須被 wrapper 驗證為 `claude-fable-5`。

## Current Automation Boundary

已自動化：

- repo 狀態讀取
- Codex 唯讀技術分析
- Claude 唯讀獨立 review
- ChatGPT coordinator 可在兩者間自行來回

尚未自動化：

- Codex writer path
- Claude writer path

不要為了補 writer gap 而削弱既有 read-only 邊界。需要 writer automation 時必須另立設計與安全 Gate。

## Current Risks / Known Boundaries

- `safe-build validate` 尚未執行完整 M2 path grammar；`verify` 會執法，這是已知 V0.1 enforcement split。
- M2 Evidence hash / filesystem checks 降低 replacement 風險，但不提供 kernel-level immutable snapshot，也不證明 producer 或 human identity。
- Claude Code 的 Fable `max` effort 目前透過固定 CLI 參數要求；JSON 結果不直接回報 effort，因此無法從結果 payload 二次證明 effort 值，只能 fail on CLI rejection。
- Developer MCP 只能在支援該 App 的 ChatGPT 對話使用；新的對話必須依 `docs/BOOTSTRAP.md` 恢復狀態。

## Next

進入 M3 前，先做：

1. 依 `docs/ROADMAP.md` 重新確認 M3 scope、deliverables、Exit Gate 與 Non-goals。
2. 使用 `repo_status` 確認 repo 真實狀態。
3. 由 ChatGPT coordinator 視需要調度 `codex_readonly` 與 `claude_readonly` 互相審查 M3 設計。
4. 不重新發明產品邊界；若 M3 需要重大設計變更，先更新 `docs/DECISIONS.md`。
