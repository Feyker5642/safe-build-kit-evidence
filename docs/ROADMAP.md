# Safe Build Kit Roadmap

## M0 — Foundation

- **目標**：凍結產品邊界、Build Pack 契約與第一個完整 Synthetic Example。
- **交付**：README、Blueprint、Decisions、Roadmap、Compiler Skill、四份 JSON Schema、四份模板及 quote-intake Example。
- **Exit Gate**：所有指定檔案存在；Schema 可解析；Example YAML 合法；範圍掃描沒有實作越界；完成唯讀審查準備。
- **Non-goals**：CLI、依賴安裝、執行服務、GitHub 整合與公開發布。

## M1 — safe-build validate

- **目標**：提供本機命令，確定性驗證四份 Build Pack 的語法、Schema 與必要交叉一致性。
- **交付**：`safe-build validate`、錯誤訊息、有效與無效 fixtures、最小測試。
- **Exit Gate**：同一輸入可重現相同結果；四檔缺漏、Schema 錯誤與關聯錯誤會明確失敗；CLI 可在全新 checkout 執行。
- **Non-goals**：執行 Coding Agent、驗證建置產物、產生報告或連接 GitHub。

## M2 — safe-build verify

- **目標**：依 Build Pack 唯讀檢查 Commit 對 Commit 的 Git 範圍、交付狀態與必要 Evidence。
- **交付**：`safe-build verify`、Evidence Manifest Schema、PASS／FAIL／BLOCKED／OPERATIONAL_ERROR 判定、Path／Hash／status 檢查及受控模式隔離證據 Gate。
- **Exit Gate**：refs 固定為 Commit OID；缺少必要 Manifest entry 不能通過；Manifest 指向的檔案損壞會停止；明確違規回傳 FAIL；controlled 缺少實際隔離或人工接受 Evidence 回傳 BLOCKED；相同輸入結果可重現且不修改輸入。
- **Non-goals**：執行 Agent、測試、Build、命令或 Artifact；提供 Sandbox；驗證 Evidence 來源身分或內容真實；替使用者核准動作；修改正式系統。

## M3 — safe-build report

- **目標**：把 validate 與 verify 結果輸出成可保存、可閱讀的靜態報告。
- **交付**：`safe-build report`、機器可讀結果與單一靜態報告格式。
- **Exit Gate**：報告可追溯到 Build Pack、檢查結果及證據；不改寫原始判定；離線可閱讀。
- **Non-goals**：dashboard、Web Platform、帳號系統、歷史資料服務或協作編輯。

## M4 — GitHub Action

- **目標**：在 GitHub pull request 流程中重用同一套 validate 與 verify 語意。
- **交付**：可重用 Action、最小範例與失敗註解輸出。
- **Exit Gate**：本機與 Action 對相同 fixture 產生相同判定；權限最小化；失敗會阻止錯誤的綠燈。
- **Non-goals**：自動修碼、自動部署、代管 Agent 或另一套雲端驗證服務。

## M5 — Public Release

- **目標**：把已通過前述 Exit Gate 的 Safe Build Kit 整理成可公開使用的版本。
- **交付**：公開 Repo、安裝與使用說明、版本標記、授權與最小範例。
- **Exit Gate**：全新環境可依文件完成 validate、verify 與 report；公開內容不含秘密或私人資料；核心案例可重現。
- **Non-goals**：未經驗證的功能擴張、服務代管、企業控制台或承諾未建立的整合。
