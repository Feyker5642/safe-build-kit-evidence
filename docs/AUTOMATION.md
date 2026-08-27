# Safe Build Kit Automation Rules

這份文件規定 ChatGPT coordinator、deterministic tools、Codex 與 Claude 的協作方式。目標是消除人工搬運，不把 Safe Build 擴張成通用 Harness。

## 1. Coordinator

ChatGPT 是 coordinator：負責恢復專案狀態、拆解問題、選擇 deterministic tool 或 reviewer、整合分歧並做最終判斷。

ChatGPT 不應要求使用者在 Codex 與 Claude 之間人工複製貼上，除非 Developer MCP 不可用或工具失敗。

## 2. Deterministic before Agent

開始任何 repo 工作前，先用 `repo_status` 確認真實狀態。

能由 Git、Schema、Hash、Exit Code 或固定程式直接回答的問題，優先使用 deterministic tool；不要先問模型。

## 3. codex_readonly

用途：

- implementation analysis
- architecture reasoning
- code inspection
- technical challenge
- review deterministic evidence

Hard requirements：

- model = `gpt-5.6-sol`
- reasoning effort = `ultra`
- approval = `never`
- sandbox = `read-only`
- no silent fallback

如果 wrapper 無法驗證任一設定，工具必須 fail closed。

## 4. claude_readonly

用途：

- independent review
- adversarial critique
- second opinion
- challenge Codex assumptions

Hard requirements：

- requested model = `fable`
- requested effort = `max`
- verified main inference = `claude-fable-5`
- safe mode
- no configured fallback
- no session persistence
- reviewer tools 最小化

Claude Code 內部可能額外出現 Haiku 輔助 call；可以記錄，但主 inference 必須驗證為 Fable 5，否則 FAIL。

## 5. Significant Decision Flow

重大設計或高風險判斷，優先採：

```text
repo_status
→ Codex analysis
→ Claude independent challenge
→ optional Codex response to Claude critique
→ ChatGPT final judgment
```

不是每個小問題都需要雙模型。只有當分歧、風險、範圍或不可逆性值得額外審查時才啟動第二模型。

## 6. Writer Boundary

目前 MCP automation 只證明 read/review path。

- `codex_readonly` 不得被繞過成 writer。
- `claude_readonly` 不得取得不必要寫入能力。
- 若未來新增 writer path，必須另立 capability、scope、approval 與 deterministic post-check Gate。

不要透過 `--ignore-rules`、danger-full-access 或廣泛 subprocess 白名單來偷渡 writer 能力。

## 7. Single Writer Principle

未來若正式開啟自動 writer，原則上 Codex 是單一程式寫入者；Claude 保持 reviewer。不要讓多模型同時改同一工作樹。

## 8. Evidence Handling

Agent 的回答只算 proposal / review evidence，不算產品 PASS。

正式 milestone 關閉必須回到 repo、tests、build、Git status、CLI exit code 與 committed artifacts。

## 9. Fail Closed

遇到以下情況立即停止，不自行降級：

- 指定模型不可用
- effort 不支援
- sandbox / approval 不符
- repo 狀態與 `PROJECT-STATE.md` 衝突
- 必要檔案缺失
- deterministic check 失敗
- reviewer 實際主模型不是指定模型

## 10. Context Handoff

新的 ChatGPT 對話不得假設知道歷史。依 `docs/BOOTSTRAP.md` 恢復狀態後再工作。

任何重要新決策、完成狀態或 automation 邊界變更，都要寫回 repo，避免聊天成為唯一正本。
