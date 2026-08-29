# Task 005 — M5 Public Release

## Status

`M5B_COMPLETED`

## Mode

`M5B_PUBLIC_RELEASE`

## Goal

把已通過 M5A 的 M0–M4 產品樹發布為 Safe Build Kit `v0.1.0` GitHub source release。M5B 先在 private 邊界完成已選定 MIT license 的一致性、fresh-clone gate 與 opened / synchronize identity canary，再依已選定的 GitHub Free bounded-risk override 短暫公開，立即建立 governance boundary 並證明 required check 真實阻擋紅燈、放行綠燈；每顆 GitHub synthetic commit 都即時稽核 identity，全部通過後才建立 annotated tag、公開 Release 與未登入 exact-tag clone。

## M5A Baseline（historical）

- Source commit：`f537a808375d318bf3b9d2ef84060f1fa4a8f3a5`
- Local branch：`codex/m5-public-release`
- Repository：當時的 `Feyker5642/safe-build-kit`，`PRIVATE`
- Tags / GitHub Releases：當時為零
- Package version：`0.1.0`
- Package distribution：`"private": true`；M5 V0.1 不發布 npm package
- Existing full gate：111 tests、109 pass、0 fail、2 個既有 Windows skips、0 todo
- Project license：當時缺少頂層 `LICENSE`；GitHub `licenseInfo=null`

## Public-Surface Preflight

已完成的 read-only audit：

- 官方 Gitleaks `v8.30.1` Windows x64 archive SHA-256 與 GitHub release digest `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e` 一致。
- tracked tree：0 secret findings。
- 所有 reachable Git history（38 commits）：0 secret findings。
- 8 份 GitHub Actions logs：0 secret findings；Actions artifacts：0。
- PR #1 body、1 comment、1 review：未命中 credential、private-key、Windows user path、local username 或 personal-email pattern。
- 所有歷史 commits 使用同一個非 GitHub-noreply Gmail 地址；若公開既有 repository，該 email 會隨 38 commits 永久公開。
- HEAD 與歷史未發現 `C:\Users\...`、本機 account name、AppData、`.codex` 或 `.claude` path。
- 現有 tree 仍含私人工作台脈絡：`docs/AUTOMATION.md`、`docs/BOOTSTRAP.md`、`docs/PROJECT-STATE.md` 後半與 D010／D011。內容沒有 credential，但會公開 Local MCP ports、工具路線與實驗紀錄。
- Dependencies audit：0 vulnerabilities；dependency licenses 為 MIT、BSD-3-Clause、Apache-2.0、ISC。

## Public Route Gate

公開前必須由 Feyker 在以下路線中裁定：

1. `EXISTING_REPO_PUBLIC`：接受既有 commit Gmail 與完整 automation/history 公開，直接把現有 repo 改 public。
2. `CLEAN_PUBLIC_REPO`（推薦）：現有 repo 保持 private 作完整施工與 evidence authority；從驗證過的 RC tree 選取產品檔案，建立單一初始 commit、GitHub noreply author 的乾淨 public repo。
3. `NO_PUBLIC_RELEASE`：完成 private RC，但不公開。

將 public 再改回 private 不是 rollback：外界 clone 與 public forks 無法收回。未取得 Gate 前，不改 visibility、不建立或重新命名 remote repo、不建立 tag／Release、不刪除或改寫歷史。

## License Gate

- License 是法律授權，不由 Agent 默猜。
- 推薦 `MIT`，copyright holder 建議使用公開身分 `Feyker5642`；必須由 Feyker 確認後才建立 `LICENSE`。
- `LICENSE`、`package.json` license metadata 與 README 必須完全一致。
- M5A 只完成 dependency inventory 與 MIT 候選相容性預檢，不會宣稱 Feyker 已選定 project license。Gate 通過後，先在 private 邊界寫入並重跑 consistency / scan，再進入任何 M5B external mutation。

### Gate Result — 2026-08-29

- Feyker 明確選定 `MIT + CLEAN_PUBLIC_REPO`。
- Copyright：`Copyright (c) 2026 Feyker5642`。
- Existing private repo target：`Feyker5642/safe-build-kit-evidence`。
- Canonical public repo target：`Feyker5642/safe-build-kit`。
- M5B attempt 1 已執行到 public / enforcement / anonymous receipts，但 final review 發現 GitHub synthetic merge commit 公開私人 email；已把該 attempt 改回 private 並改名保存。Attempt 1 closeout 當時尚未建立 canonical public target；最終 attempt 2 結果記於下方 completion receipts。
- Feyker 於 2026-08-29 明確選定免費 bounded-risk 路線：授權只開啟 GitHub account 的 `Keep my email addresses private`，並接受公開 enforcement 產生新 synthetic commits 時仍存在 GitHub 未保證的短暫曝露風險。這取代本輪 strict / paid 路線，但不放寬 noreply identity、secret scan 或任何其他硬停條件。

## Write Allowlist — M5A

只允許新增或修改：

- `tasks/005-public-release.md`
- `tasks/001-foundation.md`
- `docs/DECISIONS.md`
- `docs/PROJECT-STATE.md`
- `docs/BLUEPRINT.md`
- `README.md`
- `package.json`
- `package-lock.json`
- `LICENSE`（只有 License Gate 通過後）
- `scripts/run-release-example.mjs`
- `tests/release.test.mjs`

其他路徑全部唯讀。若 public audit 證明另一個路徑必須修改，先更新本 packet，不自行擴大白名單。

## Recommended Clean Public File Set

若 Public Route Gate 選擇 `CLEAN_PUBLIC_REPO`，M5B 只從已驗證 RC commit 複製以下產品檔案；這是白名單，不因 private source repo 日後新增檔案而自動擴大：

- `.gitattributes`
- `.gitignore`
- `.github/workflows/m4-action-smoke.yml`
- `README.md`
- `LICENSE`（License Gate 通過後）
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `action.yml`
- `action-dist/**`
- `docs/BLUEPRINT.md`
- `examples/**`
- `schemas/**`
- `scripts/build-action.mjs`
- `scripts/copy-schemas.mjs`
- `scripts/create-action-smoke-fixture.mjs`
- `scripts/run-release-example.mjs`
- `skills/safe-build-compiler/**`
- `src/**`
- `tests/**`

不公開 private evidence / construction records：`docs/AUTOMATION.md`、`docs/BOOTSTRAP.md`、`docs/CONSTITUTION.md`、`docs/DECISIONS.md`、`docs/PROJECT-STATE.md`、`docs/ROADMAP.md`、`tasks/**`。這不是刪除；原檔與完整 Git history 繼續保留在 private evidence repo。M5A 會先把精確白名單輸出到本機暫存 staging，跑完 full gate 並保留 receipt；M5B 不得臨時多帶檔案。

## External-State Allowlist — M5B Only

只有 Public Route Gate 與 License Gate 均通過，且 M5A acceptance 全綠後，才允許精確執行選定路線需要的：

- 把 private PR #2 切換 ready 並 merge；保留 merge SHA 與 evidence repository ID
- 把現有 private repository 改名為 `safe-build-kit-evidence`；立即把本機 `origin` 改成新 URL 並 read-back
- 以 private bootstrap 建立新的 canonical `safe-build-kit`，只推 public root `main`，驗證後才改為 public visibility
- 只開啟 GitHub account 的 `Keep my email addresses private`；其他 account email / security / billing 設定保持不動，且必須有正向 read-back
- public repository description 與 homepage metadata
- `main` branch ruleset / required `Safe Build M4` status check
- external-fork workflow approval policy 固定為 `all_external_contributors`
- public repository secret scanning 與 push protection
- 在 PRIVATE canonical repo 建立 `codex/m5-enforcement-canary`：opened commit 只在 `.github/workflows/m4-action-smoke.yml` 末尾新增 `# M5B identity canary: opened`；取得 green 並讀回 synthetic author / committer 後，synchronize commit 只把該行改成 `# M5B identity canary: synchronize`，再次取得 green 並讀回新 synthetic identity
- private opened / synchronize identity 都是 noreply 後才可公開；公開後於同 PR 套用已驗證的 5-line tamper 觸發真實 FAIL / `BLOCKED`，每顆新 synthetic commit 立即稽核，最後把 workflow 精確還原為 public `main` blob並取得 PASS / `CLEAN` / `MERGEABLE`；關閉 PR、保留 branch、不刪除
- annotated tag `v0.1.0`
- draft 後公開 GitHub Release `v0.1.0`

不在此白名單的 GitHub 設定保持不動。

## Law

- M5 不改 `src/**`、`schemas/**`、`action.yml`、`action-dist/**` 的產品語意；若 release gate 需要核心修改，停止並另立任務。
- M5 V0.1 是 GitHub source / Action release；保留 `"private": true`，不發布 npm、Marketplace、binary、SBOM 或自建 attestation。
- Public prerequisite 使用 Node 24 LTS；baseline package 的 `>=20` 曾包含已 EOL 的 Node 20，M5A 已收斂為 `>=24 <25`，不暗示未驗證的 future-major support。
- Release example 重用既有 synthetic Build Pack / Evidence 機制，恰好實跑 validate、verify、report；不得建立第二套 verdict 或假裝 Evidence producer 可信。
- README 的 Action consumer 仍須 pin full commit SHA；以 `git ls-remote` 將 annotated `v0.1.0` tag 解成實際 commit SHA，避免要求 release commit 在自己的內容裡預寫自己的 hash。版本 tag 只作可解析的版本邊界，不升格為 hostile-PR trust guarantee。
- `v0.1.0` 必須指向實際通過 M5 gates 的 exact commit；不得事後移動 tag。
- Required status check 是 repository enforcement，不得改寫成 Action 自己提供的能力。
- Private repo rename 後，必須立刻把本機 `origin` 明確改為 `https://github.com/Feyker5642/safe-build-kit-evidence.git` 並 read-back；在此之前不得建立新的 canonical `safe-build-kit`，避免舊 remote redirect 悄悄指到 public repo。
- Public initial commit、canary commits 與 annotated tag 必須固定 `272388542+Feyker5642@users.noreply.github.com`；以 `git cat-file -p` read-back author、committer、tagger，不讓 private Git identity 進 public history。
- Clean-public identity 也涵蓋 GitHub 自動產生的 PR synthetic merge commit。Feyker 已選定 GitHub Free bounded-risk 路線並另行授權 account privacy / 接受公開 residual risk：attempt 2 先保持 private，完成 opened / synchronize 兩次 identity canary；兩顆 synthetic commit 的 author / committer 都是 noreply 後才可公開。Required rules 只在 public 啟用；公開後 deliberate FAIL 與 restore 每產生一顆 synthetic commit 都立即 read-back，任何非 noreply 立刻停止並改回 private，但不得把這描述成可收回既有短暫曝露。
- Licensed private source RC 與無 parent 的 public root commit 必然是不同 commit OID；不得宣稱二者是同一 commit。以排序後的 `mode / blob OID / path` manifest 證明 public 52-file tree 與 private RC 的同一白名單逐檔一致，並在 public root commit 重新跑完整 gate。
- 加入 `LICENSE` 後，private evidence tree 預期 61 個 tracked files；clean public root 精確為 52 個 files。任何多帶、漏帶或 blob manifest 差異都停止發布。
- Enforcement canary 唯一可暫時偏離 release tree 的路徑是 canonical canary branch 上的 `.github/workflows/m4-action-smoke.yml`：private opened / synchronize 只改 packet 指定的無害註解；公開後重用已驗證的 5-line deliberate tamper，restore commit 必須把該檔精確還原成 public `main` blob。Canary PR 關閉但 branch 不刪除。
- 最終「單一乾淨 root commit」只描述 public `main` 與 `v0.1.0` 可達 history；保留的 canary branch 會另外含 noreply canary / restore commits，不得把整個 public repository 說成只有一個 reachable commit。
- 新 repo 一開始沒有可選作 required check 的近期成功紀錄。本輪固定順序：private initial `main` → non-draft benign opened / synchronize canary 取得 `Safe Build M4` PASS、GitHub Actions integration 與兩次 synthetic noreply receipt → 公開前全 refs / metadata 本機 scan 0 → public visibility → 立即啟用 native secret scanning / push protection 與 active no-bypass ruleset → 同 PR deliberate FAIL `BLOCKED` → workflow 還原為 `main` blob且 PASS / `CLEAN` / `MERGEABLE` → 每次 synthetic identity read-back → close without merge → native alerts 0 → annotated tag / Release。Enforcement 與 alerts 尚未證明前不得發布 `v0.1.0`。
- 若任何 reachable history 或 GitHub metadata 含秘密，先停止；不先刪除、改寫 history、force push、刪 branch/run/artifact 或假裝只修 HEAD 就安全。
- 不刪除任何檔案或資料夾；若選定 existing-repo route 且需移除私人工作台文件，先取得 Feyker 的精確刪除／封存裁定。

## Guidance

- M5A 使用現有 `create-action-smoke-fixture.mjs` 的 synthetic contract / Evidence，新增一個使用者可直接執行的 release example runner；不複製 fixtures。
- README 只承諾 annotated `v0.1.0` exact-tag checkout、`npm ci`、validate / verify / report quick start、PASS 邊界與 tag-to-full-SHA Action pinning。M5A 尚無 tag，改以 exact candidate commit 驗相同步驟；M5B 才能證明 README 的匿名 tag clone。
- Node support 先收斂到已驗證的 Node 24 LTS，engine range 使用 `>=24 <25`；若未來有真實 Node 22 或 future-major 使用需求，再用同一 gate 擴大支援。
- 本輪已選定 GitHub Free bounded-risk：private 只完成 opened / synchronize identity canary；公開後立即以 ruleset 要求 PR、唯一 `Safe Build M4` status check、禁止 force push 與 deletion，再實跑 red → blocked → green、逐顆 identity receipt 與 close-without-merge。GitHub 自動 source archives 已足夠，不另造 asset。

## Decisions Made Without Another Prompt

- Phase split：先 M5A private RC，再一次 human public Gate。猜錯成本是多一個文件 checkpoint；好處是公開前仍完全可逆。
- Distribution：GitHub source / Action only，不做 npm。猜錯成本是未提供 `npm install`；避免憑證、名稱 ownership、prepack 與供應鏈範圍擴張。
- Runtime：Node 24 LTS。依 [Node.js 官方 release table](https://nodejs.org/en/about/previous-releases)，Node 20 已 EOL，Node 24 是 LTS；猜錯成本是先不支援較舊 Node。
- Preferred public route：clean public repo。猜錯成本是保留兩個 repo 的 provenance link；換取不公開 Gmail 與私人工作台歷史，也不必 rewrite 既有 evidence history。

## Acceptance Gates — M5A Private RC

- Public-surface receipt 涵蓋 tracked tree、全部 reachable history、commit identity、PR/comments/reviews、Actions logs 與 artifacts。
- Dependency vulnerability audit 0；license inventory 已完成，推薦的 MIT project license 預檢沒有已知衝突，但尚未冒充 Feyker 的法律選擇。
- README 明列 Node 24 LTS、exact `v0.1.0` tag source checkout、三命令 quick start、synthetic Evidence 與 PASS 不證明事項。
- Release example 一個命令依序實跑 validate、verify、report，並確認 `report.json` / `report.html` 存在。
- Deliberate artifact tamper 使 verify 精確 exit `1`；還原後同一流程 PASS `0`。
- `tasks/001-foundation.md`、README、PROJECT-STATE 的 status、test counts、M4 scope 與 M5 stage 一致；private commit receipts 不放進 public README。
- `npm ci`、`npm audit`、完整 tests、bundle freshness、`git diff --check` 全綠；不得降低 111-test baseline 或增加 skips/todo。
- 從 private remote 的 exact candidate commit 全新 clone 可重跑 README 的 install / build / example 步驟；唯一尚不能執行的是尚未建立的 public `v0.1.0` tag fetch。source worktree 保持 clean。
- 推薦的 clean-public 白名單已在 repo 外暫存 staging 通過 `npm ci`、完整 tests、bundle freshness 與一鍵 release example；沒有依賴未公開的 private records。
- 獨立 reviewer 檢查 public file set、release instructions、license-Gate sequencing 與不誇大的 trust boundary。
- M5A 進入 `READY_FOR_HUMAN_GATE` 時 live repo 仍須為 private、零 tag、零 Release；不把尚未選定的 license 算成失敗，也不把 M5A 說成已公開完成。

## Acceptance Gates — M5B Public Release

- GitHub API 顯示選定 public repository 為 `PUBLIC`。
- Feyker 選定的 `LICENSE`、`package.json` license metadata 與 README 已先在 private 邊界通過相容性、一致性與 secret scan。
- Licensed private source RC 的 52-file sorted path/blob manifest 與 public root commit 完全一致；public root 自身的 install、full tests、audit、bundle freshness、release example 與 secret scan 全綠。
- 未登入條件下可由 HTTPS clone；不得用現有 authenticated checkout 冒充 anonymous access。
- 匿名 clone exact `v0.1.0` 後，依 README 完成 validate、verify、report。
- Annotated `v0.1.0` 指向已驗證的 public root commit；該 commit 以 manifest 對應 licensed private source RC，GitHub Release 公開可讀，使用 `--verify-tag` 建立。此旗標只驗證既有 tag 被使用，不宣稱 tag 具有 cryptographic signature。
- Public repository secret scanning 已啟用，0 open alerts。
- `main` ruleset 要求唯一 `Safe Build M4` check；failure 真實 blocked，還原 PASS 後才 mergeable。
- Public URL、release archive，以及 README 的 tag-to-full-SHA 指令可由未登入 client 解析到 tagged release commit。
- 最終 secret scan 涵蓋 public root、保留的 canary commits、canary PR / Actions logs、annotated tag 與 Release metadata；不得只掃 `main`。

## Anti-gaming

- 不得只掃 HEAD、忽略 remote branch、PR、comment、review、Actions log 或 commit author metadata。
- 不得用登入中的本機 checkout 冒充 anonymous clone。
- 不得刪除、skip、todo、放寬 assertion、降低 test floor、修改 detector threshold 或用 `|| true` 吞失敗。
- 不得用預先產生的 report 冒充 release example 現場執行。
- 不得把 synthetic artifact 的 `status: passed` 描述成真實測試證據。
- 不得用 Action 變紅代替 required rule 確實阻擋 Merge。
- 公開前本機全 refs / metadata secret scan 必須為 0；公開後立即啟用 GitHub native secret scanning / push protection，native alerts API 回 200 且 open alerts 為 0 前不得建立 tag / Release。
- 不得在 release 後移動既有 tag。

## Non-goals

- npm package、GitHub Marketplace、binary installer、container image、hosted service。
- 新 verifier 語意、新 Evidence provenance、身份驗證、Agent runtime 或 Web Platform。
- M6、automation prototype、multi-model orchestration 或私人工作台重構。
- Git history rewrite、force push、branch/run/artifact cleanup。

## Stop Conditions

- Account privacy 尚無正向 read-back，或 private opened / synchronize identity canary 任一 synthetic author / committer 不是 noreply。
- 任一 secret / private-data finding 未獲處理，或 public FAIL / restore synthetic identity 任一不是 noreply。
- 修復需要刪除、history rewrite、force push、credential rotation 或 billing。
- Fresh-environment三命令、exact-tag anonymous clone 或 required-check enforcement 無法證明。
- M5 需要修改核心 verifier／Action semantics。

## M5A Receipts

- Product RC：`87bdebdebe6bf2ac7fd5f2478b24004822d863af`，已推送 `origin/codex/m5-public-release`；這是 51-file public allowlist 的凍結 tree，後續 closeout 只改不會輸出的 private receipts。private draft PR #2 在該 product RC 的 run `33228172149` 成功；`main` 仍停在 M4 merge `f537a80`。
- Runtime：Windows Node `v24.14.1`、npm `11.11.0`；package / lockfile engine 均為 `>=24 <25`。
- Full gate：原工作區、GitHub `--no-local` private fresh clone、以及 51-file clean-public staging 各自完成 `npm ci`、115 tests、113 pass、0 fail、2 個既有 Windows skips、0 todo；Action bundle 重建後 tracked diff 空白。
- Dependency gate：`npm audit` 為 0 vulnerabilities；installed dependency licenses 為 MIT、BSD-3-Clause、Apache-2.0、ISC。MIT 是無已知衝突的推薦候選，但尚未冒充 Feyker 的法律選擇。
- Release example：focused 4/4；一個命令只在真實 child commands 依序 PASS 後輸出 `steps=["validate","verify","report"]`，並確認非空 `report.json` / `report.html`。父層存在 `GITHUB_OUTPUT` 時仍 PASS，且 fixture child 不寫入該檔。
- Red / green：故意竄改 synthetic Artifact 後，真實 verify 回 `ARTIFACT_HASH_MISMATCH`、FAIL／exit 1；不刪除舊 fixture，另建唯一 fixture 後恢復 PASS／0。
- Exact-tag rehearsal：在 repo 外 51-file staging 建立本機 annotated `v0.1.0`；`refs/tags/v0.1.0^{}` 可解析為單一 40 字元 commit SHA，exact-tag clone 後 `npm ci`、build、release example 全綠。這只證明 tag / README mechanics，不冒充 M5B 的 public anonymous receipt。
- GitHub-hosted gate：private PR #2 run `33228172149` 在 exact RC commit 成功；`Safe Build M4` conclusion `success`，PR read-back 為 draft、`MERGEABLE`／`CLEAN`。
- Public scan：baseline tree / 38-commit history / 8 個舊 Actions logs / PR #1 surface 皆 0 findings；RC 時 `git rev-list --all` 為 43 reachable commits，官方 Gitleaks 以 `--all --full-history` 回報 `41 commits scanned`、0 findings。51-file staging tree / 單一 staged commit、PR #2 surface 與 run `33228172149` log 也都是 0 findings；artifacts 仍為 0。
- Public identity / file set：推薦 staging 使用 GitHub noreply author，沒有帶入 private evidence / construction records；公開白名單沒有 runtime/test dependency 漏失，也沒有 private-path / Local MCP reference。
- Independent review：第一輪找出 `GITHUB_OUTPUT`、三步 false-green、exact-tag、Node range、license sequencing、full-SHA self-reference 共 6 項；修正後第二輪逐項 resolved，最終 `No issues found.`
- M5A closeout snapshot：product RC、origin branch 與 fresh clone 均 clean；當時 repository 是 `PRIVATE`、頂層 `LICENSE` / GitHub `licenseInfo` 缺失、local / remote tag 0、GitHub Release 0。Feyker 後續已通過 D015 的 MIT + clean-public Gate。

## M5B Attempt 1 Receipts（not a completed release）

- Private license gate：licensed source RC `f9276d1e96300a3cf1d5ab47a741852e0bea7b71`；PR #2 run `33230432553` success，merge commit `f3fe46b28d888b899755ac368344f8cd33239536`。Private fresh clone 為 115 tests、113 pass、0 fail、2 個既有 Windows skips、0 todo；audit 0、bundle clean、release example PASS；MIT template、`LICENSE`、package、lockfile、README 四處一致。Evidence repo 政名後保留 ID `1347946232`，本機 `origin` 已固定為 `safe-build-kit-evidence.git`。
- Attempt provenance：release attempt repo ID `1350234165` 的 root `8824c7d3e41c2c7ed6c4d60239fcbddb213fb5e4` 無 parent、精確 52 files，tree `7e39189fd7109d442a2713bb536f5a1a13dc7cf1`。它與 private source RC 的排序 `mode / blob OID / path` manifest 52/52 相同、delta 0，manifest SHA-256 `b5d32fb54f155f659faf74204f3c5917c9188a59cf26b4c384e65db37af93624`。Final privacy finding 後已改為 PRIVATE 並改名 `safe-build-kit-release-attempt-1`；attempt 1 closeout 當時 canonical `Feyker5642/safe-build-kit` 名稱未占用。
- Public root gate：`npm ci`、115 tests（113 pass、0 fail、2 個既有 Windows skips、0 todo）、audit 0、bundle freshness、release example、MIT consistency、Gitleaks current tree / history 全綠。Root 與三個 canary commits 的 author / committer，以及 tagger，全部使用 `272388542+Feyker5642@users.noreply.github.com`。
- Enforcement：ruleset `21781926` active、no bypass、PR required、0 required reviews、strict `Safe Build M4` context / GitHub Actions integration `15368`、禁止 default branch deletion / non-fast-forward。Canary PR #1 的 bootstrap run `33231007805` success；commit `d2642de` / run `33231108938` 真實 FAIL／1 且 PR `BLOCKED`；restore commit `4ada187` / run `33231167698` success，tree 精確等於 main，PR `CLEAN / MERGEABLE`。PR 已 close without merge；`codex/m5-enforcement-canary` branch 依 non-delete boundary 保留。
- Release rehearsal on live GitHub：annotated tag `v0.1.0` object `c5e8db3a54057cbc70ed98adc58631f0c49fd675`，peeled target 是 root `8824c7d`；Release ID `378861466` 曾公開、非 draft、非 prerelease。`main` / tag history 只有單一 root commit；整個 attempt repo 另有保留的 canary evidence commits。
- Anonymous rehearsal：在 attempt 公開期間，關閉 credential helper / askpass 後，HTTPS `--no-local --branch v0.1.0 --single-branch` clone 成功；detached HEAD / peeled tag 都是 `8824c7d`，52 tracked files、clean。README 的 `npm ci`、build、release example、完整 tests、audit、bundle freshness 全綠；source archive HTTP 200。這些 receipts 不抵銷後續 privacy blocker。
- Secret boundary：attempt 公開期間 GitHub Secret scanning / Push protection 都是 enabled；alerts API HTTP 200、open alerts 0。`scan-history` 為 `NOT_APPLICABLE / ENTITLEMENT_UNAVAILABLE`，因該遙測 endpoint 另需 GHAS license；不把 404 當零警示，也不為此擴權付費。官方 Gitleaks 對 public 4 commits、3 份 Actions logs、PR / tag / Release metadata 都是 0 findings；零 findings 不擴張為「任何 detector 都不可能找到秘密」。
- Final identity blocker：GitHub 為 PR #1 自動產生的 synthetic merge commit `4a7b858a20be0ed581b03ec173725d24ccdf905f` 使用私人 email 作 author；attempt 公開時匿名 commits API / HTML 都可讀。關閉 PR 後 merge ref 消失，但物件仍可憑 SHA 讀取；刪 branch 也無法修復。已立即把 repo 改回 PRIVATE 並改名，匿名 repo / commit API 現為 404；已被外界複製的資料仍無法收回。
- Repo-level alternative review：GitHub 官方沒有承諾 synthetic test-merge 的 author / committer email 選擇規則，也沒有 API 可指定或改寫。Status / Checks、ruleset Evaluate、direct-push rejection、merge queue 都不能等價證明同一 PR 的 required-check `BLOCKED → MERGEABLE`。Actions bot PR 雖可 bounded experiment，但需另開 repo Actions 寫入 / 建 PR 權限、留下 control ref，且 bot-created PR workflow 每次需 write 使用者批准，synthetic identity 仍無官方保證；本輪判為 `evaluate_later`，不拿來繞過 clean-public gate。
- Private enforcement read-back：attempt 1 維持 PRIVATE 時，ruleset 與 classic branch-protection API 均回 HTTP 403：`Upgrade to GitHub Pro or make this repository public to enable this feature.` 因此目前不能在不可公開邊界內取得真實 required-check `BLOCKED → MERGEABLE` receipt。
- Private enforcement reverse probe：只重用 attempt 1 的既有 canary branch / PR。Red `62f7d10` / run `33233285317` 真實 FAIL／exit 1，但 GitHub 回 `UNSTABLE / MERGEABLE`，沒有 required-rule `BLOCKED`；synthetic `74278dc` author 不是 noreply。Restore `bb6e451` / run `33233349478` success，branch tree 精確等於 `main`，PR `CLEAN / MERGEABLE`；synthetic `e0bc231` author仍不是 noreply。PR 已 close without merge、branch 保留、repo 持續 PRIVATE；全程未輸出實際 email。這直接拒絕 public-create-rule → private-enforce workaround。

## M5B Attempt 2 Completion Receipts

- **Account / risk Gate**：GitHub Emails 畫面先讀回 `Keep my email addresses private = Off`，依 Feyker 精確授權切為 `On`，畫面明列 web-based Git operations 使用 `272388542+Feyker5642@users.noreply.github.com`。本輪接受的是 GitHub Free 公開 enforcement 的 bounded residual risk，不改寫成官方 synthetic identity 保證。
- **Canonical repository**：`Feyker5642/safe-build-kit`，repo ID `1350281265`。建立時為 PRIVATE / empty，未由 GitHub 自動加入 README、LICENSE 或 `.gitignore`；通過 private identity canary 後才改為 PUBLIC。
- **Root provenance**：parentless root `2e6abe2bdf6ee31f4f2ca6ea84f0e367ca48090b`，tree `7e39189fd7109d442a2713bb536f5a1a13dc7cf1`，精確 52 files、author / committer 都是 numeric GitHub noreply。Tree 與 attempt 1 已驗證 product tree 相同，因此也沿用 licensed private RC 的 52/52、manifest delta 0 與 SHA-256 `b5d32fb54f155f659faf74204f3c5917c9188a59cf26b4c384e65db37af93624`；attempt 2 root 本身仍重新跑完整 gate。
- **Private root gate**：`npm ci`、115 tests（113 pass、0 fail、2 個既有 Windows skips、0 todo）、audit 0、bundle freshness clean、release example `validate → verify → report` PASS、MIT 四處一致；Gitleaks 1 commit / 0 findings。
- **Private identity canary**：opened head `d62ff87` / run `33234720739` success / synthetic `9d4c247`；synchronize head `9ea0c50` / run `33234771353` success / synthetic `825511a`。兩顆 synthetic 都是 account-noreply author + GitHub-noreply committer，PR 當時 `CLEAN / MERGEABLE`。
- **Public governance**：Secret scanning / Push protection enabled；external-fork approval policy `all_external_contributors`。Ruleset `21785280` active、0 bypass、default branch、PR required、0 reviews、strict 唯一 `Safe Build M4` / integration `15368`，並禁止 deletion / non-fast-forward；完整 API read-back 相符。
- **Required-check red / green**：exact 5-line tamper head `cdc9c2e` / run `33234941672` 真實 `failure`、canonical exit 1，PR `BLOCKED`；synthetic `1cc84f0` 兩端 noreply。Restore head `6d6fb52` / run `33235008489` success，workflow blob 與 branch tree 都精確等於 `main`，PR `CLEAN / MERGEABLE`；synthetic `0303135` 兩端 noreply。PR #1 已 close without merge，canary branch 保留、不刪除。
- **Public identity surface**：未登入 GitHub API 對 5 顆 agent commits 與 4 顆 synthetic commits 全部 HTTP 200；9/9 author / committer 都落在 account-noreply 或 GitHub-noreply 類別。這是本次實測 receipt，不擴張為 GitHub 對未來 synthetic identity 的契約。
- **Tag / Release**：annotated tag object `b3f3131b08e2b6eecd5495ab394f93eeb7d4f9c7`，tagger numeric noreply，peeled target 精確為 root `2e6abe2`。GitHub Release ID `378880444` 已由 draft 發布為公開 `v0.1.0`，非 prerelease，published at `2026-08-29T05:00:31Z`；repo、Release、ZIP 與 tar.gz 匿名 HTTP 均為 200。
- **Anonymous exact-tag gate**：完全停用 credential helper / askpass / interactive login 後，`v0.1.0` tag object 與 peeled commit 均可解析；fresh clone 是 detached HEAD `2e6abe2`、52 files、clean。該 clone 重新通過 `npm ci`、115 / 113 / 0 / 2、audit 0、bundle freshness、release example PASS、MIT consistency 與 Gitleaks 1 commit / 0 findings。
- **Final secret boundary**：公開 5 個內容 commits、PR metadata、4 份 Actions logs、annotated tag、Release 與 repo metadata 均由官方 Gitleaks `8.30.1` 掃描為 0 findings；GitHub alerts API 成功且 open alerts 0。四顆 synthetic merge commit 的 tree 均實測精確等於各自對應的 PR head tree，因此內容已由上述 5 個 head / root content scans 覆蓋；四顆 identity 另以 authenticated / anonymous API 逐 SHA 稽核。

## Exit

M5B `COMPLETED`，M5 Public Release 可關閉。Canonical public `v0.1.0`、required-check red / green、公開 Release、final secret boundary 與匿名 exact-tag fresh-clone gate 均已實證；private evidence repo 與 attempt 1 保留，不刪除。下一個有價值的證據是真實 external consumer pilot，不是再跑一次 release / Harness rehearsal。
