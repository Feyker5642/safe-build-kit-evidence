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
