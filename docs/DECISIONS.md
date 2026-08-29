# Safe Build Kit Decisions

## D001 — Safe Build 不提供 Harness

- **Decision**：Safe Build Kit 只負責建立與驗證 Build Pack，不提供或包裝 Agent Harness。
- **Reason**：產品價值在可攜契約與確定性驗證；執行環境應由使用者既有工具負責。
- **Tradeoff**：無法單獨完成建置，必須與外部 Coding Agent 配合。
- **Revisit trigger**：只有當契約驗證無法在主流 Coding Agent 之間保持可攜時，才重新檢查整合邊界；不因此預設建立 Harness。

## D002 — Compiler 是短生命 Skill，不是長期 Agent

- **Decision**：Safe Build Compiler 在需求編譯完成並經人類確認後結束。
- **Reason**：短生命流程容易審查，也避免需求整理逐步擴張成持續執行系統。
- **Tradeoff**：需求改變時必須重新執行 Compiler 並重新凍結 Build Pack。
- **Revisit trigger**：若真實使用顯示跨輪修訂無法由版本化 Build Pack 清楚承接，再評估修訂流程，不先建立常駐 Agent。

## D003 — Build Pack 是正式契約

- **Decision**：凍結的四份 Build Pack 文件是正式正本；聊天內容不是唯一正本。
- **Reason**：檔案可被版本控制、Schema 驗證、審查及重現，聊天內容則容易散落或失去上下文。
- **Tradeoff**：每次重要變更都必須寫回檔案並重新確認。
- **Revisit trigger**：若未來出現同等可版本化、可驗證且可攜的契約載體，再比較是否支援另一種格式。

## D004 — Agent 產出不等於 PASS

- **Decision**：Agent 聲稱完成或產生檔案都不構成 PASS；必須由 CLI 依 Build Pack 與證據做確定性驗證。
- **Reason**：交付內容、測試結果與安全邊界必須能由相同輸入重現，而不是依賴自我陳述。
- **Tradeoff**：需要額外保存測試、diff 與追溯證據，交付流程較嚴格。
- **Revisit trigger**：只在出現能提供等價、可重現且可稽核保證的新驗證機制時重新比較。

## D005 — Controlled 缺少 Isolation Evidence 必須 BLOCKED

- **Decision**：`controlled` Profile 若缺少契約要求的 isolation evidence，不得降級為警告，結果必須是 BLOCKED。
- **Reason**：受控模式的隔離不能靠聲稱成立；缺少證據時無法判斷安全條件是否真的存在。
- **Tradeoff**：部分功能正確的交付仍可能無法繼續驗收。
- **Revisit trigger**：當執行環境提供新的原生、可驗證隔離證據格式時，可擴充可接受的證據種類，但不取消要求。

## D006 — V0.1 不建立 Web Platform

- **Decision**：V0.1 使用檔案、CLI、靜態報告與 GitHub Action，不建立 Web Platform。
- **Reason**：先證明契約格式與確定性驗證有用，再承擔平台營運與介面成本。
- **Tradeoff**：早期使用者需在本機與版本控制流程中操作。
- **Revisit trigger**：當公開使用已證明多人檢視、權限或歷史查詢無法由現有工具滿足時，再評估獨立平台。

## D007 — M2 只驗證 Commit 對 Commit

- **Decision**：M2 V0.1 要求明確的 Base 與 Head Git ref，先各自解析成不可變 Commit OID，再以兩個 OID 取得 changed paths；不支援 Working Tree、staged 或 untracked 模式。
- **Reason**：固定 Commit tree 能讓本機與後續 GitHub Action 使用同一套輸入與判定，避免驗證途中 Working Tree 改變。
- **Tradeoff**：尚未 Commit 的本機修改不能由 M2 驗證。
- **Revisit trigger**：只有當 Commit 模式已穩定，而真實使用明確需要提交前檢查時，才另行設計 Working Tree 模式，不把兩種語意混在 V0.1。

## D008 — Policy Path 使用可攜的 Git 路徑語意

- **Decision**：`allowedPaths` 與 `forbiddenPaths` 大小寫敏感，只接受 repository-relative UTF-8 Git path 與 `/` 分隔符；結尾 `/` 表示目錄前綴，其餘為精確檔案。V0.1 拒絕 Glob。
- **Reason**：Git tree 才是 Commit 驗證的正本；不依賴 Windows 或其他 Host 檔案系統的大小寫與分隔符行為。
- **Tradeoff**：使用者不能用 `**` 等簡寫，且 Windows 使用者仍須在 Build Pack 內寫 `/`。
- **V0.1 enforcement split**：完整 path grammar 目前只由 `safe-build verify` 執法；`safe-build validate` 尚未檢查這套 grammar，因此同一份 Build Pack 可能 `validate PASS`，但在 `verify` 因 path grammar 而 `FAIL`。這是已知的 V0.1 執法分界。
- **Revisit trigger**：當 M3／M4 需要單一 canonical Build Pack validation，或出現第二個 consumer 必須重新實作相同 grammar 時，另開獨立決策評估是否搬入 `inspectBuildPack`；本決策不直接引入 Glob 或 Host shell 規則。只有在 exact／prefix 無法合理描述真實 Build Pack 時，才以獨立 Schema 決策評估受限 Glob。

## D009 — Evidence Hash 證明一致性，不證明來源真實

- **Decision**：Evidence Manifest 以 `baseCommit`、`headCommit`、Build Pack Hash、Artifact path、SHA-256 與封閉 status 綁定一次交付；Verifier 自行重算 Hash，但不驗證 Artifact 產生者或核准者身分。
- **Reason**：M2 能確定性證明指定檔案與 Manifest 一致，卻不能在不執行測試、不管理憑證及不加入簽章系統的邊界內證明內容真實。
- **Risk reduction**：Verifier 以 `lstat` 檢查 Evidence 根目錄與每個路徑片段、以 `realpath` 確認 containment、以開啟檔案前後的 size／mtime／ctime 檢查與 Hash 重算偵測讀取期間變更，並在驗證尾端重新讀取 Build Pack inputs 核對 Hash。
- **Tradeoff**：上述措施降低輸入在驗證期間被替換的風險，但不能完全消除 filesystem TOCTOU race；`PASS` 也不是測試確實執行、隔離真實存在或人類身分可信的證明。
- **V0.1 boundary**：不提供 kernel-level immutable snapshot、`openat2 RESOLVE_BENEATH`、filesystem transaction，或 cryptographically authenticated evidence producer。
- **Revisit trigger**：若未來有明確的 provenance 或簽章產品需求，另立里程碑與信任模型，不擴張 M2 的 PASS 語意。

## D010 — Local MCP 預設使用 Streamable HTTP，不使用 stdio

- **Decision**：ChatGPT ↔ Local MCP 的預設 runtime transport 使用 `tunnel-client --mcp.server-url` 指向 loopback Streamable HTTP MCP；stdio 不再作為預設路徑。
- **Reason**：stdio transport 已重複出現 `client_internal 502`、`upstream_response_received=false`、`initialize` / `tools/call` 連續失敗且 process 仍存活的狀態；failure mode 與 OpenAI `tunnel-client` 公開 issue #46 高度一致。Streamable HTTP 路徑已完成 `/readyz`、deterministic tools、Codex 與 Claude 的 ChatGPT end-to-end 驗證。
- **Boundary**：HTTP adapter 只負責 transport，保留既有 read-only tool implementation；只綁定 `127.0.0.1`，不新增外部服務、帳號、Dashboard、Agent orchestration 或 writer 能力。
- **Tradeoff**：本機需要同時維持 HTTP adapter 與 `tunnel-client` 兩個 process；啟動順序與健康檢查比單一 stdio child 多一步。
- **Revisit trigger**：只有當 `tunnel-client` stdio 已有明確修復版本且在本機完成長時間與 failure-recovery 驗證，或目前 HTTP adapter 造成明確維運成本時，才重新比較 transport；不得只因 stdio 啟動較短而退回。

## D011 — 非核心 Infrastructure 採 Reuse-First；複雜度膨脹會讓 BUILD 決策過期

- **Decision**：對 multi-model review orchestration、background jobs、queue / persistence、retry / health / timeout lifecycle、auth、transport、generic workflow coordination 等 commodity infrastructure，預設流程為 `SEARCH → COMPARE → ADOPT / ADAPT / BUILD`。只有在可信現成方案無法滿足明確硬限制時，才自建。
- **Reason**：本機 multi-model review spike 從「消除 Codex / Claude 人工複製貼上」逐步膨脹到 transport、async job lifecycle、dedicated worker、timeout、encoding 與 reviewer grounding；各步驟局部合理，但直到後段才重新搜尋，才發現外部已有成熟的 multi-model review / council / detached-job 工具。這證明「先查」若只是建議而不是 Gate，容易在局部最佳化中重新實作 commodity tooling。
- **Build requirement**：若選擇 BUILD，必須留下簡短的主要候選方案與拒絕理由；不得只以 sunk cost、已經做了一半、或自己寫比較快作為理由。
- **Complexity recheck**：若施工途中開始需要 job lifecycle、queue / persistence、第二個以上輔助 process、retry / health / timeout 管理，或因底層限制連續改 architecture / transport，原 BUILD 決策即失效，必須停止並重新做 landscape search。
- **Boundary**：這不適用於 Safe Build 自身的產品特有 deterministic semantics，例如 Build Pack hashing、Evidence Gate、verdict priority / integrity；這些仍由 Safe Build 自己定義與驗證。
- **Tradeoff**：會增加少量前置搜尋成本，也可能淘汰已投入的 prototype；換取的是避免把產品開發時間消耗在已有成熟解法的通用 plumbing 上。
- **Revisit trigger**：只有當外部方案持續無法滿足已驗證需求，且至少兩個真實 Safe Build 使用案例反覆需要同一通用能力時，才評估把它升格為自有 infrastructure。

## D012 — M3 Report 只投影單一 VerifyExecution

- **Decision**：M3 V0.1 report 由恰好一個 `VerifyExecution` 建立；`executeVerification` 恰好執行一次 `inspectBuildPack` 與一次 verification pass，並保留同一個 `ValidationResult` 與 `VerifyResult`。`verify` CLI 只投影 `verifyResult`，report renderer 消費已建立的 execution，不重新執行 validate 或 verify。M3 V0.1 沒有獨立的 validate-only report；validation result 包含於 `VerifyExecution`。
- **Reason**：以單一 execution 固定驗證輸入、結果與報告的來源，避免 CLI 或 renderer 重跑造成結果漂移，並讓 Build Pack validation 與交付 verdict 的責任邊界清楚可追溯。
- **Tradeoff**：report 必須依賴完整的 `VerifyExecution` 生命週期，不能獨立重算或補做驗證；`ValidationResult` 負責 Build Pack validation，`VerifyResult` 仍是唯一的 delivery verdict 以及 priority／exit owner。report 不建立第三個 top-level verdict，不重新計算 status、priority 或 `exitCode`，並必須複製 canonical ordered unclassified issues，不得從 reason string 推斷 category。Machine-readable 與 static output 都是同一 execution 的 projection，且必須追溯至其 Build Pack、resolved base/head commit OIDs 與 Evidence input。
- **Exit and failure boundary**：當兩個 report artifacts 都成功產生時，command exit code 必須完全鏡射該 execution 的 `verifyResult.exitCode`（`0/1/2/3`），包括成功 render 的 `OPERATIONAL_ERROR` verdict。Report-generation failure 是 command-layer failure，不得建立或改寫新的 `VerifyResult`：保留原始 result、不發布任何 partial report artifacts、以獨立 diagnostic `REPORT_GENERATION_FAILED` 輸出，不將其當作 `VerifyStatus` token，並 exit `2`。
- **Revisit trigger**：只有當未來明確需要多次驗證、獨立 validate-only 報告或不同 execution 的聚合，且能另行定義不破壞 canonical result、traceability 與 exit semantics 的契約時，才重新檢查本決策；不得為了 renderer 便利而重跑 validate 或 verify。

## D013 — M4 GitHub Action 是預先打包的單次 verification adapter

- **Decision**：M4 V0.1 Action 直接呼叫恰好一次既有 `executeVerification`，接收明確的 Build Pack、repository、base commit OID、head commit OID 與 Evidence directory，並投影該 execution 的 canonical `VerifyResult`。Action 不先獨立執行 validate、不重算 status／priority／issues／exit code、不實作 path grammar，也不建立第三個 verdict。
- **PR ref contract**：`pull_request` consumer 使用事件 payload 的 `base.sha` 與 `head.sha`，不得把 `github.sha`、synthetic merge ref、branch name、`HEAD^` 或自動 fallback 當成相同語意。Caller 必須讓兩個明確 OID 已存在於 repository；解析失敗沿用 verifier `OPERATIONAL_ERROR`，Action 不自行 fetch 或換 ref。
- **Trust ingress**：Action 不產生 Evidence、不執行 consumer tests / build，也不驗證 Evidence producer、approver 或內容真實；D009 的 PASS 邊界保持不變。要把 Action 作為 hostile-PR gate 時，consumer 必須以 full commit SHA pin Action，並從 trusted base 或另一個受保護來源提供 frozen Build Pack。`uses: ./` 與 PR head 可修改的 Build Pack 只可證明 integration mechanics，不能單獨證明 contract 沒被放寬。
- **Packaging and permissions**：Action runtime 使用 tracked prebuilt bundle，內含固定 npm dependencies 與五份 schemas；runtime 不執行 install、build 或 registry access。官方 workflow 使用 GitHub-hosted runner、`pull_request`、`permissions: contents: read`、無 secrets、無 write token，第三方 Actions pin full commit SHA，且不得使用 `pull_request_target`。
- **Exit and presentation**：Action outputs 在整組投影不超過 512 KiB UTF-16 safety budget 時，直接複製 canonical status、exit code、ordered issues/result 與 trace；超限時不發布 partial outputs，固定 fail closed、exit `2`。一般 PASS `0` 為 GitHub success，FAIL `1`、OPERATIONAL_ERROR `2`、BLOCKED `3` 全部保留原 exit 並成為 failure。固定 GitHub annotation 只負責畫面提示，不是 verdict owner，也不得把 untrusted issue text 拼成 raw workflow command。Action infrastructure failure 使用獨立 `SAFE_BUILD_ACTION_FAILED` diagnostic，不合成 `VerifyResult`。
- **Enforcement boundary**：Action 能證明非 PASS check 不是綠燈；只有 repository 另行把該唯一 check 設為 required status check，才能宣稱 failure 阻止 Merge。M4 不自行修改 branch protection、ruleset、billing 或 repository visibility。
- **Tradeoff**：tracked bundle 增加 repository 體積與 freshness gate；換取 consumer runtime 不依賴 npm registry，並把供應鏈變更集中在 source build / review。GitHub check UI 仍把四態壓成 success / failure；正常 bounded execution 的完整四態保留在 outputs 與 canonical result，超限則明確成為 Action infrastructure failure。
- **Revisit trigger**：只有當公開使用證明 bundle 體積、啟動時間、Node runtime、annotation 數量或 Action distribution 無法由此薄 adapter 合理承接時，才評估不同 packaging；Evidence provenance、身份驗證、merge queue 或 hosted verification 必須另立信任模型與里程碑，不得偷偷擴進 M4。

## D014 — M5 分成 private release candidate 與 public human gate

- **Decision**：M5 先在 private repository 內完成內容掃描、dependency license inventory、推薦 license 的相容性預檢、source-checkout 文件、三命令 release example、fresh-environment gate 與獨立 review，產生 `READY_FOR_HUMAN_GATE`。Feyker 選定 project license 與 public route 後，先在 private 邊界寫入 license metadata 並重跑一致性 gate；全綠才執行 visibility／new repo、exact tag、GitHub Release 與 required-check enforcement。
- **Reason**：repository visibility 可再改回 private，但公開內容、外部 clone 與 public fork 無法收回。現有 38 個 commit 會公開一個非 noreply Gmail，repo 也含私人工作台 automation 歷史；先完成可逆 RC 能讓 Feyker 看見精確公開面，再選擇接受既有 history 或建立乾淨 public repo。
- **Distribution boundary**：V0.1 是 GitHub source / Action release，保留 package `"private": true`，不發布 npm、Marketplace、binary 或自建 release automation。README 只承諾 Node 24 LTS 的 exact-tag source checkout；Action consumer 由 annotated tag 解析實際 commit，再 pin full SHA，避免 release commit 的自我參照。
- **Enforcement boundary**：Public release 後的 branch ruleset / required status check 是 repository 設定，必須以真實 FAIL blocked → PASS mergeable receipt 證明；不得把它描述成 Action 自身能力。
- **Tradeoff**：M5 多一個 private checkpoint，也可能選擇保留 private evidence repo 與乾淨 public product repo 兩個 provenance 角色；換取的是不以不可回收的公開變更作測試，也不為了清理外觀 rewrite 已驗證 history。
- **Revisit trigger**：只有當 private RC 為 `READY_FOR_HUMAN_GATE`、Feyker 已選定 license 與公開路線，而且選定 license 的 private consistency gate 全綠，才進入 M5B；若未來有真實 npm distribution 需求，另立 packaging / registry trust 任務。

## D015 — M5B 採 MIT 與乾淨 public repository

- **Decision**：Feyker 於 2026-08-29 明確選定 `MIT + CLEAN_PUBLIC_REPO`。Project license 使用官方 MIT template，`Copyright (c) 2026 Feyker5642`；現有 private repository 政名為 `safe-build-kit-evidence`，保留完整施工 history / receipts；canonical public repository 使用 `Feyker5642/safe-build-kit`。
- **Public tree boundary**：public 初始 commit 只取 `tasks/005-public-release.md` 的 52-file product allowlist；使用 GitHub noreply author，private commit Gmail、tasks 與工作台文件不進 public history。Licensed private source RC 與無 parent 的 public root commit 不會共用 commit OID；二者以排序後的 path / blob manifest 證明逐檔相同，public root 仍須獨立重跑完整 gate。
- **Release boundary**：先在 private 邊界完成 LICENSE / package metadata / README 一致性、full gate 與 secret scan。Private repo 政名後，必須先把本機 `origin` 明確改到 `safe-build-kit-evidence.git` 並 read-back，才建立 canonical repository；它的 initial `main`、canary commits 與 annotated tag 的 author / committer / tagger 全部固定 GitHub noreply identity。新 repo 先以 non-draft benign canary PR 取得 `Safe Build M4` green 與 GitHub Actions integration；required ruleset 的 visibility / enforcement 精確順序由 D016 收緊。通過真實 FAIL blocked → workflow 精確還原後 PASS mergeable，才建立不可移動的 `v0.1.0` 與使用既有 tag 的 GitHub Release；本任務不簽署 tag，也不把 `--verify-tag` 描述成 cryptographic verification。External fork workflow policy 固定為 `all_external_contributors`。Canary PR 關閉但 branch 保留；所以單一 root commit 邊界只描述 public `main` / tag，不描述所有 refs。
- **Tradeoff**：維持 private evidence repo 與 public product repo 兩個 provenance 角色；換取 canonical public URL 不暴露私人施工 identity / history，也不 rewrite 已驗證 evidence history。
- **Non-goals**：不發布 npm / Marketplace / binary，不簽署 tag，不改 verifier / Action semantics，不刪除 private history 或 branches。

## D016 — Clean-public identity 必須涵蓋 GitHub synthetic merge commit

- **Decision**：`CLEAN_PUBLIC_REPO` 的 noreply identity gate 不只掃 local branches / tags，也必須在公開前讀回 GitHub 為 PR 產生的 synthetic merge commit。M5B attempt 1 因該 commit 使用私人 email 作 author 而失敗；repo 已立即改回 private 並改名 `safe-build-kit-release-attempt-1` 保存，當時暫不建立 canonical `safe-build-kit`。最終 attempt 2 結果見本決策的 Outcome。
- **Reason**：PR 關閉後 merge ref 可消失，但 synthetic commit 仍可能憑 SHA 匿名讀取；只掃 `git ls-remote`、public branch history 或 agent-created commits 會漏掉 GitHub-owned identity surface。縮小「all public identities」的定義無法滿足 Feyker 已選定的 clean-public 目的。
- **Selected route / authority**：Feyker 於 2026-08-29 選定 GitHub Free bounded-risk 路線，明確授權只開啟 account 的 `Keep my email addresses private`，並接受公開 enforcement 新產生的 synthetic commits 仍有 GitHub 未文件化 identity 所留下的短暫曝露風險。這取代本輪 GitHub Pro / organization strict 路線；不放寬 clean-public identity gate。Attempt 2 必須先在 private 覆蓋 PR opened / synchronize，兩顆 synthetic author / committer 都是 noreply 才可公開；公開後每顆新 synthetic commit 仍須立即 read-back，任何非 noreply 立刻停止並改回 private，但已公開的短暫資料可能無法收回。
- **Outcome**：Attempt 2 依此路線完成。Account privacy read-back 為 On；private opened / synchronize 與 public red / restore 共四顆 synthetic commits 都是 account-noreply author + GitHub-noreply committer。Ruleset `21785280` 真實證明 FAIL / exit 1 時 PR `BLOCKED`、restore success 時 `CLEAN / MERGEABLE`；`v0.1.0` 與公開 Release、匿名 exact-tag clone全綠。這是四次觀測，不是 GitHub 對未來 synthetic commit 的官方 identity 契約。
- **Platform evidence**：GitHub 官方只承諾 `refs/pull/N/merge` 是由 GitHub 建立的 temporary simulated merge commit，沒有公開其 author / committer email 選擇規則，也沒有 repository API 可指定或改寫該 identity。Account privacy 對 GitHub.com 建立的 commit 有明確 noreply 行為，但官方未把 synthetic test-merge 單獨列為保證範圍；因此即使取得 account-setting 授權，private PR read-back 仍是不可省略的實測 gate。
- **Private enforcement availability**：在 attempt 1 已回到 PRIVATE 後，GitHub ruleset 與 classic branch-protection API 均精確回 `403 Upgrade to GitHub Pro or make this repository public to enable this feature`。另以既有 private canary PR 做反向驗證：red commit `62f7d10` / run `33233285317` 真實 FAIL／1，但 PR 是 `UNSTABLE` 且仍 `MERGEABLE`，不是 ruleset 應產生的 `BLOCKED`；restore commit `bb6e451` / run `33233349478` success、tree 精確等於 `main`，PR 回到 `CLEAN / MERGEABLE` 後已關閉。兩次 private synthetic merge author 都不是 noreply。這證明「先在 public 建 rule、轉 private 後再 enforcement」也不成立，目前不能先在 private 完成真實 enforcement receipt 再公開。
- **Rejected repo-level substitutes**：commit status / Checks API、ruleset Evaluate、direct-push rejection 都不能替代真實 PR 的 required-check `BLOCKED → MERGEABLE`；merge queue 仍以 PR 為前提且另產生 `merge_group` synthetic commit；public-rule-then-private probe 已由上述 red receipt 實證失效。`GITHUB_TOKEN` bot-owned PR 只列為 `evaluate_later`：它需要另開「Allow GitHub Actions to create and approve pull requests」、write-token workflow / control ref，bot-created PR workflow 每次還需 write 使用者批准，且 GitHub 沒有保證其 synthetic identity；M5B 不為繞過 account gate 擴張公開 refs、權限或信任面。
- **Tradeoff**：多保留一個 private attempt repo，且已短暫公開的資料無法保證從外部 clone 收回；換取的是停止持續曝光、不刪 evidence，也不把 privacy failure 包裝成完成。
- **Non-goals**：不改 `Keep my email addresses private` 以外的 account / billing / security 設定，不讀取或代輸入密碼，不刪 repo / branch / PR、不 rewrite history、不接受私人 email 作為 clean-public 的例外。
