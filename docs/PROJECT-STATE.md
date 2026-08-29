# Safe Build Kit Project State

這份文件是目前施工狀態的唯一正本。新的 coordinator 先讀 `docs/BOOTSTRAP.md`，再以本文件確認目前里程碑、已驗證結果與下一步。

## Current Milestone

- **Current milestone**：M5 — Public Release
- **Current phase**：M5B — Completed
- **M5 status**：COMPLETED
- **M5A status**：COMPLETED
- **M5B status**：COMPLETED
- **Previous milestone**：M4 — GitHub Action
- **M4 status**：CLOSED

## Repository

- Canonical public repository：`Feyker5642/safe-build-kit`（PUBLIC，repo ID `1350281265`；root / tag target `2e6abe2bdf6ee31f4f2ca6ea84f0e367ca48090b`；Release `v0.1.0`）
- Private release attempt：`Feyker5642/safe-build-kit-release-attempt-1`（PRIVATE，repo ID `1350234165`；root / tag target `8824c7d3e41c2c7ed6c4d60239fcbddb213fb5e4`）
- Private evidence repository：`Feyker5642/safe-build-kit-evidence`（PRIVATE，repo ID `1347946232`）
- Local branch：`main`
- Local `origin`：`https://github.com/Feyker5642/safe-build-kit-evidence.git`
- M2 closing commit：`0356bad2c441be923ef62cc9287ce20caf175e5f`
- M3 contract / execution / report core / report command commits：`e767264`、`34fade2`、`c33840d`、`8615540`
- M4 全部 commits：`7fce5d3`、`2b3a8e7`、`cb3ac25`、`1e635f7`、`6f62f78`、`2963a41`、`5cb44ee`、`70d9885`、`8e0965d`、`3f600cd`、`b717a06`；merge commit：`f537a80`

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

## M3 Closing Evidence

M3 在 Windows 本機完成以下關閉驗證：

- focused report tests：11 pass、0 fail
- deliberate reverse check：暫時移除 `report.html` 寫入後，11 tests 中 5 fail、process exit 1；還原後 11 pass
- full suite：103 tests、101 pass、0 fail、2 skipped（既有 Windows 平台限制 fixtures）
- `npm run build`：PASS
- fresh pinned Pi read-only review：`No issues found.`
- successful report：`report.json` 與 `report.html` 位元可重現；HTML 完全離線並以 SHA-256 綁定 exact JSON bytes
- result coverage：PASS / FAIL / BLOCKED / verifier OPERATIONAL_ERROR 均成功產生完整 bundle，command exit 精確鏡射原始 `VerifyResult`
- report-generation failure：`REPORT_GENERATION_FAILED`、exit 2、既有 output 不覆寫、沒有 partial final directory
- input integrity：report 前後 repository、Build Pack 與 Evidence content hashes 不變

## M4 Closing Evidence

M4 在 Windows 本機與 GitHub-hosted Ubuntu runner 完成以下關閉驗證：

- final local / fresh-main full suite：111 tests、109 pass、0 fail、2 skipped（既有 Windows 平台限制 fixtures）、0 todo
- Action focused tests：PASS / FAIL / OPERATIONAL_ERROR / BLOCKED、empty-input fail-closed、metadata contract 與 repo 外 isolated bundle 全部通過
- runtime packaging：tracked Node 24 bundle 內含固定 dependencies 與五份 schemas；consumer runtime 不執行 install、build 或 registry access
- bundle freshness reverse check：故意改 source 後 freshness exit 1；還原重建後 exit 0
- first cross-platform gate：GitHub run `33224643843` 抓到 Windows／Ubuntu schema line-ending asset drift；修正 action-only LF normalization 後 bundle gate 通過
- deliberate GitHub red：commit `6f62f78`、run `33224780094`；Action 讀到被竄改的 synthetic artifact，canonical `ARTIFACT_HASH_MISMATCH`、FAIL／1、job failure
- restored GitHub green：commit `2963a41`、run `33224845542`；同一 PR 移除 canary 後 source gates、bundle freshness、Action 與 PASS output assertions 全部 success
- workflow boundary：`pull_request`、GitHub-hosted runner、`permissions: contents: read`、no secrets、checkout 不保存 credentials、external Actions pin full SHA
- input integrity：Action 前後 repository、Build Pack、Evidence 與 HEAD hashes / refs 不變
- structured-output boundary：合法 PASS 投影超過 512 KiB UTF-16 safety budget 時，在任何 partial output 前固定 fail closed、exit 2
- bundle staging：builder 不再建立累積的 UUID staging；Windows / Ubuntu 重建皆維持 tracked bundle clean
- final PR / main：PR #1 merge commit `f537a80`；最新 GitHub run `33225952521` success；從 `origin/main` 全新 clone 後完整 gate 與 bundle freshness 全綠，worktree clean

## M5A Public-Surface Preflight（historical）

M5A 當時尚未公開 repository，也尚未建立 tag / Release；以下是 Gate 前 snapshot：

- 官方 Gitleaks `v8.30.1` archive checksum 對齊 GitHub release；截至 M5 baseline `f537a80` 的 tracked tree、全部 38 commits 與 8 份 Actions logs 都是 0 findings
- PR #1 body / comment / review 未命中 credential、private key、local user path 或 personal-email pattern；Actions artifacts 0
- dependency audit：0 vulnerabilities；dependency licenses inventory 已完成
- 當時的 project release blockers：頂層 `LICENSE` 缺失；GitHub `licenseInfo=null`
- public identity boundary：38 commits 使用同一個非 GitHub-noreply Gmail；若直接公開現有 repo，該 email 與歷史無法收回
- public-content boundary：現有 history 含 Local MCP / automation 工作台紀錄，無 credential，但不是純產品內容
- route recommendation：現有 repo 保持 private 作 evidence authority，另建立 product-only clean public repo；最終 route 與 license 仍待 Feyker Gate

## M5A Release Candidate Evidence

- product RC：`87bdebdebe6bf2ac7fd5f2478b24004822d863af`；private draft PR #2，GitHub-hosted run `33228172149` success
- full gate：source、GitHub `--no-local` fresh clone、51-file clean-public staging 都是 115 tests、113 pass、0 fail、2 個既有 Windows skips、0 todo；bundle freshness clean
- release example：真跑 validate → verify → report；父層 `GITHUB_OUTPUT` 不再污染 fixture stdout；tamper 是 `ARTIFACT_HASH_MISMATCH`／FAIL／1，fresh fixture 恢復 PASS／0
- dependency / scan：npm audit 0；dependency licenses inventory 完成；RC history、clean staging、PR #2 與新 Actions log 都是 0 Gitleaks findings
- exact-tag rehearsal：本機 annotated tag 可解析 peeled full SHA；tag clone 後 install、build、example 全綠，但不替代公開後 anonymous receipt
- independent closeout：首輪 6 個 findings 全數修正，第二輪 `No issues found.`
- M5A closeout snapshot：當時 repo 仍 private、`LICENSE` 缺失、tag 0、Release 0；Feyker 後續已通過 D015 的 MIT + clean-public Gate

## M5B Attempt 1 Evidence and Blocker

- License / route：Feyker 選定 `MIT + CLEAN_PUBLIC_REPO`；licensed private RC `f9276d1`、PR #2 run `33230432553` success、merge `f3fe46b`，private fresh clone 全綠
- Provenance：attempt root `8824c7d` 是 52-file、無 parent、GitHub noreply commit；與 private RC 的 path / mode / blob manifest delta 0。`main` / tag 只有此 root；保留的 canary branch 另有三個 noreply evidence commits
- Public gate：115 tests、113 pass、0 fail、2 個既有 Windows skips、0 todo；audit 0、bundle clean、release example PASS、MIT 四處一致、Gitleaks tree / history 0 findings
- Enforcement：ruleset `21781926` active、no bypass、PR required、0 reviews、strict `Safe Build M4` / integration `15368`、default branch deletion / force-push blocked。Run `33231108938` 真實 FAIL 時 PR #1 `BLOCKED`；restore run `33231167698` success 後 `CLEAN / MERGEABLE`；PR closed without merge，branch 保留
- Release rehearsal：annotated `v0.1.0` tag object `c5e8db3` 指向 `8824c7d`；GitHub Release ID `378861466` 曾公開、非 prerelease；現隨 attempt repo 保持 private
- Anonymous rehearsal：attempt 公開期間，完全停用 credential helper / askpass 的 exact-tag HTTPS clone 成功；detached HEAD `8824c7d`，README install / build / example 與完整 tests / audit / bundle 全綠；source archive HTTP 200
- Secret boundary：attempt 公開期間 Secret scanning / Push protection enabled，alerts API HTTP 200 / open alerts 0；scan-history 因無 GHAS entitlement 記為 NOT_APPLICABLE。Public 4 commits、3 份 Actions logs、PR / tag / Release metadata 的官方 Gitleaks scan 皆 0 findings
- Final blocker：PR #1 的 GitHub synthetic merge commit `4a7b858` 以私人 email 作 author，且 attempt 公開時可匿名讀取；這使 `CLEAN_PUBLIC_REPO` 身分門檻失敗。Repo 已立即改回 private、改名保存，匿名 repo / commit API 現為 404；外界既有 clone 無法收回
- Continuation research：GitHub 官方沒有公開 synthetic test-merge 的 email 選擇規則，也沒有可強制 noreply 的 repository-level 欄位。Ruleset / status / Checks / direct-push 或 merge queue 都不能等價取代真實 PR required-check receipt；Actions bot route 另需 repo write 權限、控制 ref與每次人工批准，仍無 synthetic identity 保證，因此 M5B 不採用。Attempt 1 維持 PRIVATE 時，ruleset 與 classic branch-protection API 都回 HTTP 403，要求升級 GitHub Pro 或改為 public。既有 private PR #1 的 red probe commit `62f7d10` / run `33233285317` 真實 FAIL／1，但 PR 仍 `MERGEABLE`、僅 `UNSTABLE`；restore `bb6e451` / run `33233349478` success、tree 等於 `main`，PR `CLEAN / MERGEABLE` 後已關閉。兩次 synthetic author 都不是 noreply。Public-rule-then-private workaround 因此也被實證排除。

## M5B Attempt 2 Authorization（historical entry gate）

- Feyker 於 2026-08-29 明確選定 GitHub Free bounded-risk 路線，授權只開啟 account `Keep my email addresses private`，並接受 public enforcement 階段仍有 GitHub 未保證的 synthetic identity 短暫曝露風險。
- Strict / paid private-enforcement 路線不再是本輪 next action；authority blocker 當時已解除。其後 account privacy 正向 read-back 與完整執行均已通過，結果見下節。
- 固定執行序：private 52-file parentless root → opened / synchronize 兩次 benign identity canary → 公開前全 refs / metadata scan 0 → public → native secret scanning / push protection + no-bypass ruleset → FAIL `BLOCKED` → restore `CLEAN / MERGEABLE` → tag / Release → anonymous exact-tag clone。每顆 synthetic commit 立即稽核 author / committer；任一非 noreply 立即改回 private，但不宣稱短暫曝露可收回。

## M5B Attempt 2 Completion Evidence

- Root / provenance：parentless `2e6abe2`、tree `7e39189`、52 files，與 licensed private RC product manifest 52/52、delta 0；root author / committer numeric noreply。
- Private identity canary：opened `d62ff87` / run `33234720739` / synthetic `9d4c247`；synchronize `9ea0c50` / run `33234771353` / synthetic `825511a`；兩次 check success，synthetic author / committer 均 noreply。
- Public governance：Secret scanning / Push protection enabled、open alerts 0、fork approval `all_external_contributors`；ruleset `21785280` active / 0 bypass / strict 唯一 `Safe Build M4` / integration `15368` / 0 reviews / no deletion / no non-fast-forward。
- Enforcement：red `cdc9c2e` / run `33234941672` failure / exit 1 / PR `BLOCKED` / synthetic `1cc84f0` noreply；restore `6d6fb52` / run `33235008489` success / tree = main / PR `CLEAN / MERGEABLE` / synthetic `0303135` noreply。PR #1 closed without merge，branch 保留。
- Public identity：未登入 API 讀回 5 顆 agent commits + 4 顆 synthetic commits，共 9/9 HTTP 200 且 author / committer 全為 noreply 類別；仍只算本次實測，不是平台未來保證。
- Release：annotated tag object `b3f3131` → root `2e6abe2`；public Release ID `378880444`、非 draft / prerelease、published `2026-08-29T05:00:31Z`。匿名 repo / Release / ZIP / tar.gz 均 HTTP 200。
- Anonymous exact-tag clone：credential helper / askpass / interactive login 全停用；detached HEAD / peeled tag = `2e6abe2`、52 files、clean；115 tests、113 pass、0 fail、2 skips、audit 0、bundle clean、release example PASS、MIT 一致、Gitleaks 0。
- Final scan：public 5 個內容 commits、PR metadata、4 份 Actions logs、tag、Release、repo metadata 皆 0 Gitleaks findings；GitHub open alerts 0。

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

### M3 — report

`safe-build report <build-pack> --repo <repo> --base <git-ref> --head <git-ref> --evidence <dir> --out <new-directory>` 已實作：

- 恰好一個 `VerifyExecution`；report 不重跑 validate 或 verify
- `VerifyResult` 仍是唯一 delivery verdict、priority 與 exit-code owner
- deterministic `report.json` 與 fully offline `report.html`
- HTML escaping 與 exact JSON SHA-256 binding
- 同父目錄 staging 完整寫入後，以單次 directory rename 發布
- final output 必須不存在；既有 file、directory、symlink 或 junction 不覆寫
- 成功發布時 exit 鏡射 PASS 0 / FAIL 1 / OPERATIONAL_ERROR 2 / BLOCKED 3
- 產報失敗時使用獨立 `REPORT_GENERATION_FAILED` diagnostic 與 exit 2，不建立第三個 verdict

### M4 — GitHub Action

Repository root 的 `action.yml` 已實作：

- 恰好一次 `executeVerification`；不先重跑 validate、不重作 path grammar 或 verdict priority
- required inputs：Build Pack、repository、明確 base/head OID、既有 Evidence directory
- outputs：canonical status、exit code、ordered result JSON 與 trace JSON
- PASS 0 為 success；FAIL 1 / OPERATIONAL_ERROR 2 / BLOCKED 3 保留原 exit 並成為 failure
- fixed safe annotation；不把 untrusted issue text 拼入 workflow command
- prebuilt isolated bundle；runtime 不依賴 consumer `node_modules` 或 npm registry
- minimal read-only PR smoke 與真實 red → green receipt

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
- M3 原子發布保證是「final 目錄不存在或完整」；它不是斷電安全的 filesystem transaction，也不承諾 network filesystem 或跨 volume 行為。
- M3 若在 staging 寫入或 rename 中途失敗，未發布的唯一 staging 目錄可能保留作為 failure evidence；目前不自動刪除、不重試，也不阻止之後以新的唯一 staging 再次執行。
- M4 Action PASS 仍受 D009 信任邊界限制：不證明 Evidence producer、測試執行或 approver 身分；hostile-PR gate 必須 pin Action full SHA 並使用 trusted frozen Build Pack。
- Attempt 1 的 active ruleset 曾證明 FAIL blocked → restored PASS mergeable，但該 repo 因 identity blocker 已改回 private；它本身不算 canonical public release evidence。這份歷史 receipt 不改寫 D009 的 Evidence producer / approver trust boundary。
- Attempt 2 已完成 canonical public release；四次 synthetic identity 都是 noreply 只證明本次 GitHub 行為，不是官方未來契約。Feyker 已接受此 GitHub Free bounded residual risk；若未來再次建立 PR evidence，仍須逐 SHA read-back。

## Next

M5 Public Release 已關閉；automation 不是新的 Milestone。

下一步：

1. 下一個有價值的證據是從另一個真實 repository 使用 public `v0.1.0` 的 external consumer pilot；Action 仍先解析 tag，再 pin exact full SHA `2e6abe2bdf6ee31f4f2ca6ea84f0e367ca48090b`。
2. Pilot 另立小任務與變更白名單；不得以更多 release rehearsal、Dashboard 或 Harness 代替真實使用。
3. Attempt 1 與 `safe-build-kit-evidence` 保持 private，不刪除；public tag 不移動，Release 不重建。
4. 只有真實 consumer evidence 暴露產品缺口時才立下一個產品里程碑；不預先啟動 M6。
