# Task 004 — M4 GitHub Action

## Status

`CLOSED`

## Mode

`BOUNDED_ACTION_ADAPTER`

## Goal

把既有的單次 `executeVerification` 放進 GitHub pull request check；Action 只負責傳入明確輸入、投影 canonical `VerifyResult` 與讓非 PASS check 變紅，不建立第二套驗證語意。

## Baseline

- Source commit：`2108fcf0588fe78e09b2d5ddff6fff511a05f86e`
- Local branch：`codex/m4-github-action`
- Baseline gate：103 tests、101 pass、0 fail、2 個既有 Windows skips、0 todo。
- Repository：private；GitHub Actions enabled。
- Private repository ruleset / required status check：目前方案不提供；不得為本任務改成 public 或升級方案。

## Write Allowlist

只允許新增或修改：

- `tasks/004-github-action.md`
- `docs/DECISIONS.md`
- `action.yml`
- `src/github-action.ts`
- `scripts/build-action.mjs`
- `scripts/create-action-smoke-fixture.mjs`
- `action-dist/**`
- `tests/verify.test.mjs`
- `package.json`
- `package-lock.json`
- `.github/workflows/m4-action-smoke.yml`
- `.gitattributes`
- `README.md`
- `docs/PROJECT-STATE.md`

其他路徑全部唯讀。若實作必須修改 `src/cli.ts`、`src/verify.ts`、`src/validate.ts`、`src/report.ts`、`schemas/**` 或既有 fixture，先停止並更新本 packet，不自行擴大白名單。

## Law

- Action 恰好執行一次既有 `executeVerification`；不得先跑 validate、再跑 verify。
- `VerifyResult` 是唯一 status、priority、issues 與 exit-code owner；Action 不重算四態、不實作 path grammar，也不建立第三個 verdict。
- 五個 required inputs 與 CLI 一對一：`build-pack`、`repository`、`base`、`head`、`evidence`；空值 fail closed。
- PR workflow 使用事件 payload 的 `pull_request.base.sha` 與 `pull_request.head.sha`；不得用 `github.sha`、merge ref、branch name、`HEAD^` 或 fallback ref 取代。
- Action 不執行 consumer 的 tests / build、不建立 Evidence Manifest、不把 artifact status 填成 passed，也不驗證 producer 或 approver 身分。
- Action runtime 不得執行 `npm ci`、build 或 registry access；程式、npm dependencies 與五份 schemas 必須預先 bundle 並以 tracked artifact 執行。
- 非 PASS 的 canonical exit `1/2/3` 全部必須讓 GitHub step failure；不得使用 `continue-on-error` 或把 BLOCKED / OPERATIONAL_ERROR 改成綠燈。
- Workflow 只使用 `pull_request`、GitHub-hosted runner 與 `permissions: contents: read`；不得使用 `pull_request_target`、secrets、write token 或 self-hosted runner。
- 第三方 Actions 必須 pin 到 full commit SHA；checkout 必須 `persist-credentials: false` 並讓明確 base/head OID 可解析。
- Annotation 只是固定的畫面投影；不可把 issue / stderr 原字串拼成 raw workflow command。
- 四個 outputs 的完整投影合計不得超過 512 KiB UTF-16 safety budget；超限時不得發布 partial outputs，必須以固定 infrastructure diagnostic fail closed、exit `2`。
- `uses: ./` 只算本 repo 的無 secrets integration receipt，不是 hostile-PR tamper-resistance 證據。
- 若要把 Action 當安全 gate，consumer 必須 pin Action full SHA，並從 trusted base 或另一個受保護來源提供 frozen Build Pack；直接信任 PR head 可修改的 contract 不足以建立此保證。

## Guidance

- 採標準 JavaScript Action（Node 24）與 `@vercel/ncc` bundle；不要建立 Docker Action、service、cache 或發布 pipeline。
- 整組投影不超過 512 KiB UTF-16 safety budget 時，Action outputs 完整包含 `status`、`safe-build-exit-code`、canonical `result-json` 與 `trace-json`；超限時四個都不發布。
- M4 live receipt 只需 Ubuntu GitHub-hosted runner；Windows 已由本機同 fixture parity 覆蓋，不宣稱其他 runner。
- Source CI 可以 `npm ci`、build 與驗 bundle freshness；consumer Action runtime 不可以。

## Decisions Made Without Another Prompt

- Packaging：預先 bundle，而非 consumer runtime install。若錯，成本是 tracked bundle 與一個標準 dev dependency；好處是每次驗證不依賴 npm registry。
- Annotation：每次非 PASS 只產生一條固定 `::error`，完整 canonical issues 放在 structured output / log。若錯，成本是 GitHub 畫面沒有逐檔 annotation，但不影響 verdict integrity。
- Enforcement：本輪以真實 check red → green 作 M4 證據；不宣稱能阻止 Merge，因 private repo 目前沒有 required-check 功能。
- Smoke fixture：workflow 前置步驟建立純 synthetic Evidence，只用來驗 Action plumbing；它不是正式 Evidence producer 範例。

## Acceptance Gates

- Action 與直接呼叫 verifier 對同一 fixture 的 `status`、exit code、ordered issues 與 resolved base/head OIDs 一致。
- PASS / FAIL / OPERATIONAL_ERROR / BLOCKED 分別保留 `0/1/2/3`；後三者均為 Action failure。
- Missing / empty input 在 verifier 啟動前 fail closed，使用獨立 `SAFE_BUILD_ACTION_FAILED` diagnostic。
- 超過 structured-output budget 時在任何 output 寫入前 fail closed；不得由 runner 截斷成不完整 JSON。
- Bundle 從 repo 外的隔離目錄執行成功；不得讀取 repo `node_modules` 或 runtime 安裝依賴。
- `action.yml` 明定五個 required inputs、四個 outputs、Node 24 bundle entry。
- Source build 後 tracked bundle 無 freshness diff，bundle 內包含五份 schemas。
- `action-dist/**` 固定以 LF checkout，Windows 與 Ubuntu 重建後都必須維持 clean worktree。
- Action 前後 repository、Build Pack、Evidence 與 refs 不變。
- 本機 focused tests 先 RED 後 GREEN；完整 gate 至少 103 tests、0 fail、最多 2 個既有 Windows skips、0 todo。
- GitHub PR 先以故意損壞 artifact hash 得到真實 red check，再還原得到 green check；保存 run URL / commit / conclusion。
- `git diff --check`、fresh checkout `npm ci`、full test 與 bundle freshness 全部通過。

## Anti-gaming

- 不得刪除、skip、todo 或放寬既有測試與 assertions。
- 不得 mock `executeVerification`、偽造 Action output、以 `|| true` / `continue-on-error` 吞掉非零 exit，或把 workflow 自身成功當 verifier PASS。
- 不得把 synthetic smoke 的自產 Evidence 描述成可信 provenance。
- 不得用 head-controlled Build Pack 或 `uses: ./` 的 smoke 宣稱 hostile PR 無法放寬 contract。

## Non-goals

- 自動修碼、自動部署、代管 Agent、另一套 cloud verifier。
- Evidence producer、簽章、provenance、身份驗證或 branch-protection 管理。
- Merge queue、push event、fork policy、self-hosted runner、Docker Action 或 Marketplace 發布。
- Pi、Harness、review panel、dashboard、Web Platform 或 M5 public release。

## Stop Conditions

- 需要 Action 自己產生 Evidence 或判定測試是否真的執行。
- 需要 `pull_request_target`、secret、write token、權限變更、billing 或 repo public 化。
- Action runtime 仍需 registry / install / build，或 bundle 無法攜帶 schemas。
- 明確 base/head OID 不存在而準備改用 merge ref / branch fallback。
- 無法取得真實 PR red → green receipt。
- 要宣稱 failure 阻止 Merge，但 required status check 尚未存在。

## Exit

Acceptance Gates 已有以下 receipts：

- local baseline：103 tests、101 pass、0 fail、2 個既有 Windows skips。
- local M4 full gate：110 tests、108 pass、0 fail、2 個既有 Windows skips、0 todo。
- local bundle freshness reverse check：故意改 Action source 後 `git diff --quiet -- action-dist` exit 1；精確還原並重建後 exit 0。
- cross-platform fresh clone：commit `70d9885` 從 GitHub 全新 clone 後，`npm ci`、110 tests、再次 `build:action` 全過；`git status --porcelain=v2` 空白。`action-dist/**` 以 LF checkout，避免 Windows／Ubuntu 重建產生假 dirty state。
- final boundary review：合法 PASS 的 structured projection 超過 512 KiB UTF-16 budget 時，Action 在任何 output 寫入前以 `SAFE_BUILD_ACTION_FAILED`／exit `2` fail closed；負向邊界與正常四態 focused tests 8/8，完整 gate 111 tests、109 pass、0 fail、2 個既有 Windows skips。Builder 連跑前後 legacy staging count 都是 9，不再新增 UUID staging；既有 ignored cache 未獲刪除授權，保持不動。
- isolated bundle：從 repo 外 temp directory 執行，沒有 repo `node_modules`，四態與 canonical execution 一致。
- first GitHub cross-platform run：run `33224643843` 在 Action 前被 bundle gate 擋下；原因是 Windows／Ubuntu schema 換行造成 relocated asset hash 不同。修正為 action-only LF normalization，沒有把這張誤算成 Action canary。
- GitHub red receipt：commit `6f62f78`、run `33224780094`；source gates、bundle freshness 與 fixture setup 全過，Action 因 deliberate `ARTIFACT_HASH_MISMATCH` 回 FAIL／1，job failure。
- GitHub green receipt：commit `2963a41`、run `33224845542`；移除 canary 後所有 steps success，Action outputs PASS／0。
- GitHub permissions：workflow 只有 `contents: read`、無 secrets、GitHub-hosted runner、`pull_request`、pinned external Actions。
- repository enforcement boundary：private repository 目前方案不提供 ruleset / required status check；因此只宣稱「非 PASS check 不會錯誤綠燈」，不宣稱阻止 Merge。

M4 可在目前權限與產品邊界內完成的範圍已關閉；下一個產品里程碑是 M5 Public Release。
