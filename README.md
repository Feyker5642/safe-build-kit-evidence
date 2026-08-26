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
→ PASS / FAIL / BLOCKED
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
- M1 提供確定性的 validate；後續里程碑再提供 verify 與靜態報告能力。
- 以清楚的 PASS、FAIL、BLOCKED 語意呈現結果。

M0 已凍結文件、Schema、模板與 Synthetic Example；M1 已實作 `safe-build validate`，尚未實作 verify 或 report。

## M1 使用方式

在全新 checkout 中執行：

```powershell
npm ci
npm run build
node .\dist\cli.js validate .\examples\quote-intake\.safe-build
```

成功時輸出 `PASS` 並回傳 exit code 0。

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
- `schemas/`：四份 Build Pack JSON Schema。
- `examples/quote-intake/`：不含真實客戶資料的完整 Synthetic Example。
- `src/`：M1 validate CLI 與確定性驗證邏輯。
- `tests/`：有效、無效與安全邊界測試。
- `scripts/`：建置時複製固定 Schema 的必要腳本。
- `tasks/001-foundation.md`：M0 工作範圍與驗收狀態。

## 專案狀態

M0 Foundation Commit：`35e0d67`。M1 validate 已實作，等待唯讀複審與 M1 Commit；尚未建立 GitHub Remote。
