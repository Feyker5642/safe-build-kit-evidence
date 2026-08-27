# Safe Build Kit Constitution

這份文件描述 Safe Build Kit 不應因單次實作、Agent 偏好或工具變動而被輕易改寫的核心原則。若實作、聊天內容或臨時工作流與本文件衝突，先停止並重新對齊；重大修改必須在 `docs/DECISIONS.md` 留下明確決策。

## 1. 產品定位

Safe Build Kit 是 **portable build-contract compiler + deterministic verifier for AI coding agents**。

核心流程：

```text
Human request
→ Safe Build Compiler
→ frozen Build Pack
→ external Coding Agent
→ deterministic verification
→ PASS / FAIL / BLOCKED / OPERATIONAL_ERROR
```

Safe Build 不執行 Agent、不提供模型、不提供 Sandbox、不管理 OAuth、不建立常駐 Agent Runtime，也不因方便而擴張成通用 Harness 或 Web Platform。

## 2. 正本在 Artifact，不在 Agent 腦中

凍結後的 Build Pack 是建置契約的正式正本。專案的重要狀態、決策與施工規則必須寫入可版本控制的檔案，而不是只存在聊天紀錄、Agent memory 或單一 session。

專案層級正本：

- `docs/CONSTITUTION.md`：長期原則與不可任意破壞的邊界。
- `docs/PROJECT-STATE.md`：目前做到哪、已驗證到哪、下一步是什麼。
- `docs/DECISIONS.md`：重要決策、理由、取捨與 revisit trigger。
- `docs/ROADMAP.md`：里程碑與 Exit Gate。
- `docs/AUTOMATION.md`：ChatGPT、Codex、Claude 與 deterministic tools 的協作規則。
- `docs/BOOTSTRAP.md`：新的 coordinator 如何恢復專案狀態。

## 3. AI 提案，程式裁決

Agent 的自我陳述不是 PASS。能以確定性程式檢查的事項，不交給模型做最後裁決。

優先順序：

```text
deterministic check
→ bounded agent analysis
→ independent review
→ human decision when required
```

模型可以提出方案、解讀程式、找風險與互相反駁；正式驗證仍由 CLI、Git、Schema、Hash、固定 Exit Code 與可重現 Evidence 完成。

## 4. Deterministic-first

新增功能前先問：這件事能否用固定程式、Schema、Git 或 Hash 直接判斷？

如果可以，優先實作 deterministic tool；不要因為已有 Agent 就把可確定判斷改成 prompt。

## 5. 短生命角色

Safe Build Compiler 是短生命 Skill：完成需求編譯、取得人類確認、凍結 Build Pack 後結束。

Reviewer 也應是任務型角色，而不是無限延伸的常駐自治 Agent。需要重新分析時重新啟動受限角色，並以 repo 正本恢復上下文。

## 6. 不為單一問題蓋平台；通用能力先 Reuse

遇到新需求時，先補最薄的一層能力；不要因為一次整合需求就建立新的 Agent Tower、Workflow Editor、Dashboard、記憶系統或通用 Orchestrator。

對 orchestration、background jobs、queue / persistence、retry、auth、transport、multi-model review 等**非產品核心的通用能力**，施工前必須先做 Reuse-First 檢查：

```text
SEARCH
→ COMPARE
→ ADOPT / ADAPT / BUILD
```

只有在可信的現成方案確實無法滿足硬限制時，才選擇自建；自建時要能說明拒絕主要候選方案的具體理由，而不是只因為「自己寫比較快」。

Build 決策不是永久有效。若施工過程的複雜度明顯膨脹，例如開始新增 job lifecycle、queue / persistence、第二個輔助 process、retry / health / timeout 管理，或因底層限制連續改架構，原本的 Build 決策即視為過期，必須停止並重新搜尋現有方案。

產品特有的 deterministic semantics（例如 Build Pack hash、Evidence Gate、verdict integrity）不因此外包；Reuse-First 針對的是 commodity plumbing，不是產品核心。

只有當多個已驗證使用案例反覆需要同一能力，且現有成熟工具無法合理承接時，才評估抽象化。

## 7. 執行與審查分離

目前協作方向：

- ChatGPT：coordinator、需求與結果整合、最終判斷。
- Codex：主要技術分析；未來若開啟 writer path，原則上作為單一程式寫入者。
- Claude：獨立 reviewer / adversarial second opinion。
- deterministic tools：Git、validate、verify 等可確定裁決工作。

Reviewer 不應因審查便利而取得不必要的寫入權限。

## 8. Fail closed，不偷偷降級

安全邊界、模型等級、Sandbox、Approval、Profile、Evidence 或必要 Artifact 無法確認時，停止或回傳 BLOCKED / ERROR；不得為了完成任務偷偷降低要求。

目前本機 review automation 的模型硬規格見 `docs/AUTOMATION.md`。

## 9. Milestone 必須有 Exit Gate

每個 Milestone 先定義交付、Non-goals 與 Exit Gate，再開始施工。只有 Exit Gate 有實際證據通過，才標記 CLOSED。

完成後應更新 `docs/PROJECT-STATE.md`；若核心設計改變，同時更新 `docs/DECISIONS.md` 或本文件。

## 10. 避免上下文漂移

新的 ChatGPT / Codex / Claude session 不得依賴「應該記得之前聊過什麼」。必須依 `docs/BOOTSTRAP.md` 從 repo 重建狀態。

若 repo 狀態與聊天摘要衝突，以 Git / committed files / deterministic evidence 為優先；不確定時停止並回報差異。
