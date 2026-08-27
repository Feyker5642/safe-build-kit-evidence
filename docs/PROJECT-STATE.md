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

Status：PROVEN for deterministic bootstrap + read/review path over Streamable HTTP.

本機 Secure MCP Tunnel 已驗證：

```text
ChatGPT
→ OpenAI Secure Tunnel
→ tunnel-client http-streamable
→ http://127.0.0.1:43123/mcp
→ local read-only MCP
```

Available tools：

- `readonly_smoke`
- `repo_status`
- `repo_read`
- `codex_readonly`
- `claude_readonly`

### Transport validation

HTTP MCP adapter 與 Tunnel 已完成：

- local `initialize`：PASS
- local `tools/list`：PASS
- local `tools/call readonly_smoke`：PASS
- local `repo_status`：PASS
- `tunnel-client` startup：`mcp_target_kind=http-streamable`
- MCP session initialized：protocol `2025-11-25` / server `feyker-local-readonly-mcp` `0.3.0`
- Tunnel `/readyz`：HTTP 200
- ChatGPT end-to-end `readonly_smoke`：`READ_ONLY_OK`
- ChatGPT end-to-end `repo_status`：PASS
- ChatGPT end-to-end `repo_read docs/BOOTSTRAP.md`：PASS
- ChatGPT end-to-end `codex_readonly`：`CODEX_HTTP_OK`
- ChatGPT end-to-end `claude_readonly`：`CLAUDE_HTTP_OK`

舊 stdio transport 曾重複進入 `client_internal 502` failure state；目前不再作為預設 runtime path。

### repo_status

Deterministic Git tool；不經 LLM。

目前已驗證能直接回傳：

- branch
- HEAD
- clean / dirty
- `git status --short`

### repo_read

Deterministic repo file reader；不經 LLM、shell 或 network。

目前已驗證能直接讀取 `docs/BOOTSTRAP.md`。Bootstrap 現在以：

```text
repo_status
→ repo_read
→ committed project docs
```

恢復專案狀態，不再把 Codex / Claude 當作讀取專案正本的必要依賴。

### codex_readonly

Hard requirements：

- model = `gpt-5.6-sol`
- reasoning effort = `ultra`
- approval = `never`
- sandbox = `read-only`
- no silent fallback

HTTP end-to-end smoke：PASS，回傳 `CODEX_HTTP_OK`，且 wrapper 驗證 runtime header 符合上述設定。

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

HTTP end-to-end smoke：PASS，回傳 `CLAUDE_HTTP_OK`。

Claude Code 的 `modelUsage` 同時觀察到 `claude-haiku-4-5-20251001` 輔助 call 與 `claude-fable-5`；主 inference 已由 wrapper 驗證為 `claude-fable-5`。

## Current Automation Boundary

已自動化：

- repo 狀態讀取
- repo 內 UTF-8 文件 deterministic read
- 不依賴模型的 Bootstrap / context recovery
- Codex 唯讀技術分析
- Claude 唯讀獨立 review
- ChatGPT coordinator 可在兩者間自行來回
- Local MCP 透過 Streamable HTTP 與 OpenAI Secure Tunnel 連接

尚未自動化：

- Codex writer path
- Claude writer path

不要為了補 writer gap 而削弱既有 read-only 邊界。需要 writer automation 時必須另立設計與安全 Gate。

## Current Risks / Known Boundaries

- `safe-build validate` 尚未執行完整 M2 path grammar；`verify` 會執法，這是已知 V0.1 enforcement split。
- M2 Evidence hash / filesystem checks 降低 replacement 風險，但不提供 kernel-level immutable snapshot，也不證明 producer 或 human identity。
- Claude Code 的 Fable `max` effort 目前透過固定 CLI 參數要求；JSON 結果不直接回報 effort，因此無法從結果 payload 二次證明 effort 值，只能 fail on CLI rejection。
- Developer MCP 只能在支援該 App 的 ChatGPT 對話使用；新的對話必須依 `docs/BOOTSTRAP.md`，用 `repo_status + repo_read` 恢復狀態。
- Model read/review path 不是 Bootstrap dependency；若 Codex / Claude 暫時不可用，不應阻止 deterministic context recovery。
- HTTP adapter 是獨立本機 process；必須先於 `tunnel-client --mcp.server-url ...` 啟動並保持可用。
- HTTP adapter 目前只綁定 loopback；不要擴大 listen address，除非另立 auth / trust boundary。

## Next

進入 M3 前，先做：

1. 依 `docs/ROADMAP.md` 重新確認 M3 scope、deliverables、Exit Gate 與 Non-goals。
2. 使用 `repo_status` 確認 repo 真實狀態。
3. 使用 `repo_read` deterministic 讀取 Bootstrap 與專案正本，完成 context recovery。
4. 由 ChatGPT coordinator 視需要調度 `codex_readonly` 與 `claude_readonly` 互相審查 M3 設計。
5. 不重新發明產品邊界；若 M3 需要重大設計變更，先更新 `docs/DECISIONS.md`。
