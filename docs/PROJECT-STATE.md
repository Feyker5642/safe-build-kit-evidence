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

### Proven

以下能力已由實際 end-to-end evidence 證明：

```text
ChatGPT
→ OpenAI Secure Tunnel
→ tunnel-client http-streamable
→ http://127.0.0.1:43123/mcp
→ local read-only MCP
```

已驗證：

- local MCP `initialize` / `tools/list`
- Tunnel `/readyz` = HTTP 200
- `readonly_smoke` = `READ_ONLY_OK`
- `repo_status` = PASS
- `repo_read docs/BOOTSTRAP.md` = PASS
- `codex_readonly` short smoke = `CODEX_HTTP_OK`，且 wrapper 驗證 model / effort / approval / sandbox
- `claude_readonly` short smoke = `CLAUDE_HTTP_OK`，且主 inference 驗證為 `claude-fable-5`
- deterministic Bootstrap：`repo_status → repo_read → committed docs`

舊 stdio transport 曾重複進入 `client_internal 502` failure state；目前不再作為預設 runtime path。

### Not Proven / Paused

**Multi-model long-review orchestration 尚未 PROVEN，且自建路徑目前 PAUSED。**

實驗性 async review prototype 曾證明：

- `start → jobId → poll` 可以避開 Tunnel 同步 response deadline
- dedicated 15-minute worker 可以完成一次 Codex repo-backed Review A
- Claude 也能完成長時間 background execution

但整體 reviewer system 仍不成立，因為：

- synchronous smoke 不等於真實長 review
- Claude 一次 blind review 引用了目前 HEAD 不存在的檔案 / contract，review evidence 無法和 deterministic repo facts 對齊，因此該 review 必須視為 INVALID
- grounding、citation verification、consensus / disagreement、detached-job persistence 等已開始形成通用 review infrastructure
- 外部 landscape search 顯示這類 multi-model review / council / detached-job orchestration 已有現成工具可評估

依 D011，**不得繼續擴充自建 async reviewer，直到完成 Reuse-First 比較並決定 ADOPT / ADAPT / BUILD。**

本機 43124 async prototype 只算 spike evidence，不是正式 product / automation dependency，也不是 M3 Exit Gate。

## Current Automation Boundary

已可依賴：

- repo 狀態 deterministic read
- repo 內 UTF-8 文件 deterministic read
- 不依賴模型的 Bootstrap / context recovery
- Codex / Claude 的短同步 read-only tool access
- Local MCP Streamable HTTP transport

尚不可宣稱已完成：

- reliable long-running Codex reviewer orchestration
- reliable long-running Claude reviewer orchestration
- Codex ↔ Claude blind review / disagreement resolution
- reviewer citation / grounding validation pipeline
- persistent async review job system
- Codex writer path
- Claude writer path

不要為了補 automation gap 而削弱 read-only 邊界，也不要把 automation spike 變成 Safe Build 的產品主線。

## Current Risks / Known Boundaries

- `safe-build validate` 尚未執行完整 M2 path grammar；`verify` 會執法，這是已知 V0.1 enforcement split。
- M2 Evidence hash / filesystem checks 降低 replacement 風險，但不提供 kernel-level immutable snapshot，也不證明 producer 或 human identity。
- Claude Code 的 Fable `max` effort 目前透過固定 CLI 參數要求；JSON 結果不直接回報 effort，因此無法從結果 payload 二次證明 effort 值，只能 fail on CLI rejection。
- Developer MCP 只能在支援該 App 的 ChatGPT 對話使用；新的對話必須依 `docs/BOOTSTRAP.md`，用 `repo_status + repo_read` 恢復狀態。
- HTTP adapter 是獨立本機 process；必須先於 `tunnel-client --mcp.server-url ...` 啟動並保持可用。
- HTTP adapter 目前只綁定 loopback；不要擴大 listen address，除非另立 auth / trust boundary。
- Reviewer 自述「已讀 repo」不是 grounding 證據；finding 的關鍵 repo citation 必須能由 deterministic evidence 對齊。

## Next

M3 仍是產品主線；automation 不是新的 Milestone。

下一步：

1. 對 multi-model review orchestration 做 Reuse-First 比較，優先評估成熟既有工具；在有比較結論前，不再擴充 43124 async prototype。
2. 保留已驗證的 `43123` Streamable HTTP read-only / Bootstrap path。
3. M3 設計與施工不得被 automation spike 無限阻塞；若 reviewer orchestration 尚未選定，可用人工或現成工具完成 bounded review。
4. 進入 M3 設計時依 `docs/ROADMAP.md` 確認 scope、deliverables、Exit Gate 與 Non-goals。
5. 若 M3 需要重大產品設計變更，先更新 `docs/DECISIONS.md`；不要因 review tooling 需求改寫產品邊界。
