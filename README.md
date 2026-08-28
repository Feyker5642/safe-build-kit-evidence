# Safe Build Kit

A portable build-contract compiler and verification kit for AI coding agents.

把模糊的 AI 建置需求轉成可驗收契約，再用確定性檢查驗證 Agent 交付。

## 核心流程

```text
Request
→ Safe Build Compiler
→ Build Pack
→ Coding Agent
→ Deterministic Verification
→ PASS / FAIL / BLOCKED / OPERATIONAL_ERROR
```

Safe Build Kit 不執行 Agent，不提供模型，不提供 Sandbox，不管理 OAuth，也不自行修改正式系統。

## Build Pack

每份 Build Pack 固定包含四個檔案：

- `quest.yaml`：目標、使用者、範圍、輸入、輸出與成功條件。
- `policy.yaml`：路徑、命令、網路、憑證、人工核准與隔離證據政策。
- `acceptance.yaml`：可重現的功能、負向與安全驗收案例。
- `artifact-contract.yaml`：Coding Agent 必須交付的證據。

聊天內容可以協助形成契約，但不是唯一正本；凍結後的 Build Pack 才是審查與驗證依據。

## V0.1 做什麼

- 用 Safe Build Compiler Skill 把模糊需求整理成 Build Pack。
- 支援 `personal` 與 `controlled` 兩種 Profile。
- 以小型 JSON Schema 定義四份契約格式。
- M1 提供確定性的 validate；M2 提供 Commit 對 Commit 的唯讀 verify；M3 把同一次 verify execution 投影成機器可讀 JSON 與離線 HTML。
- 以清楚的 PASS、FAIL、BLOCKED、OPERATIONAL_ERROR 語意呈現結果。

M0 已凍結文件、Schema、模板與 Synthetic Example；M1 已實作 `safe-build validate`；M2 已實作 `safe-build verify`；M3 已實作 `safe-build report`。

## M1 使用方式

在全新 checkout 中執行：

```powershell
npm ci
npm run build
node .\dist\cli.js validate .\examples\quote-intake\.safe-build
```

成功時輸出 `PASS` 並回傳 exit code 0。

## M2 使用方式

`verify` 只讀取兩個 Commit、Build Pack 與已存在的 Evidence，不執行測試、Build、命令或 Artifact：

```powershell
node .\dist\cli.js verify .\.safe-build `
  --repo . `
  --base <git-ref> `
  --head <git-ref> `
  --evidence <evidence-directory>
```

Evidence 目錄必須包含 `evidence-manifest.yaml`。CLI 先把兩個 ref 固定成不可變 Commit OID，再檢查 Git changed paths、必要 Artifact、檔案邊界、SHA-256 與結構化 status。

結果與 exit code：

- `PASS`：0
- `FAIL`：1
- `OPERATIONAL_ERROR`：2
- `BLOCKED`：3

`PASS` 只證明指定 Commit 範圍與 Evidence Package 內部一致；它不證明測試真的執行、隔離證據真實、Artifact 產生者可信，或核准者身分已驗證。

## M3 使用方式

`report` 使用與 `verify` 相同的輸入，只執行一次 verification，並把該次 `ValidationResult`、`VerifyResult` 與追溯資料投影成兩個檔案：

```powershell
node .\dist\cli.js report .\.safe-build `
  --repo . `
  --base <git-ref> `
  --head <git-ref> `
  --evidence <evidence-directory> `
  --out .\.safe-build-report
```

`--out` 的父目錄必須已存在，指定的最終目錄必須尚不存在。成功後該目錄只包含：

- `report.json`：機器可讀的原始結果與 trace。
- `report.html`：完全離線、無 JavaScript 或外部資源的靜態報告；內含 `report.json` 精確 bytes 的 SHA-256。

只要兩檔成功發布，command exit code 就直接沿用同一個 `VerifyResult` 的 `0/1/2/3`。產報本身失敗時不改寫 verifier result、不覆寫既有輸出，stderr 輸出 `REPORT_GENERATION_FAILED` 並回傳 exit code 2。這和「verifier 本身判定 `OPERATIONAL_ERROR`，但報告成功產生」是兩種不同情況。

## V0.1 不做什麼

- 不提供 Agent Runtime、Agent Loop 或多 Agent Orchestration。
- 不提供模型 Provider 或 model API。
- 不建立 Sandbox Engine、OAuth 或憑證管理。
- 不建立 Web Platform、dashboard 或 Workflow Editor。
- 不提供長期記憶、自動部署或正式系統寫入能力。
- 不整合 DSH、Pi、Codex CLI 或 Claude Code Runtime。

## Repo 導覽

- `docs/`：產品藍圖、決策與施工路線。
- `skills/safe-build-compiler/`：需求編譯 Skill、格式參考與 Build Pack 模板。
- `schemas/`：四份 Build Pack JSON Schema 與一份 Evidence Manifest Schema。
- `examples/quote-intake/`：不含真實客戶資料的完整 Synthetic Example。
- `src/`：M1 validate、M2 verify 與 M3 report 的確定性 CLI 邏輯。
- `tests/`：validate／verify／report 的有效、無效與安全邊界測試。
- `scripts/`：建置時複製固定 Schema 的必要腳本。
- `tasks/001-foundation.md`：M0 工作範圍與驗收狀態。

## 專案狀態

M0 Foundation Commit：`35e0d67`。M1 validate 基準 Commit：`e53710c`。M2 closing Commit：`0356bad`。M3 單次 execution／machine core／report command 的實作 Commits：`34fade2`、`c33840d`、`8615540`。Repository 已有 private GitHub Remote。
