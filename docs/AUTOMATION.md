# Safe Build Kit Automation Rules

這份文件規定 ChatGPT coordinator、deterministic tools、Codex 與 Claude 的協作方式。目標是消除人工搬運，不把 Safe Build 擴張成通用 Harness。

## 1. Coordinator

ChatGPT 是 coordinator：負責恢復專案狀態、拆解問題、選擇 deterministic tool 或 reviewer、整合分歧並做最終判斷。

ChatGPT 不應要求使用者在 Codex 與 Claude 之間人工複製貼上，除非 Developer MCP 不可用或工具失敗。

## 2. Deterministic before Agent

開始任何 repo 工作前，先用 `repo_status` 確認真實狀態。

讀取 repo 內已存在的狀態、決策與文件時，使用 `repo_read`；不要為單純讀檔先啟動 Codex 或 Claude。

能由 Git、檔案讀取、Schema、Hash、Exit Code 或固定程式直接回答的問題，優先使用 deterministic tool；不要先問模型。

## 3. repo_read

用途：

- Bootstrap / context handoff
- 讀取 repo 內 committed project docs
- 讀取不需要模型推理的 UTF-8 文字檔
- 在模型服務不可用時仍能恢復專案狀態

Hard requirements：

- repository-relative path only
- resolved target 必須留在指定 repo 內
- regular file only
- valid UTF-8 only
- bounded file size
- no shell
- no model
- no network
- read-only

`repo_read` 與 `repo_status` 是 Bootstrap dependency；`codex_readonly` 與 `claude_readonly` 不是。

## 4. codex_readonly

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

## 5. claude_readonly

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

## 6. Significant Decision Flow

重大設計或高風險判斷，優先採：

```text
repo_status
→ repo_read relevant project docs
→ Codex analysis
→ Claude independent challenge
→ optional Codex response to Claude critique
→ ChatGPT final judgment
```

不是每個小問題都需要雙模型。只有當分歧、風險、範圍或不可逆性值得額外審查時才啟動第二模型。

## 7. Bootstrap Independence

新的 coordinator 恢復專案狀態時，必須只依賴 deterministic read path：

```text
repo_status
→ repo_read
→ committed docs
```

即使 Codex / Claude 暫時失敗或上游模型服務不可用，Bootstrap 仍應完成。若 deterministic read path 本身失敗，才視為 Bootstrap BLOCKED。

詳細流程見 `docs/BOOTSTRAP.md`。

## 8. Writer Boundary

目前 MCP automation 只證明 deterministic read 與 model read/review path。

- `codex_readonly` 不得被繞過成 writer。
- `claude_readonly` 不得取得不必要寫入能力。
- 若未來新增 writer path，必須另立 capability、scope、approval 與 deterministic post-check Gate。

不要透過 `--ignore-rules`、danger-full-access 或廣泛 subprocess 白名單來偷渡 writer 能力。

## 9. Single Writer Principle

未來若正式開啟自動 writer，原則上 Codex 是單一程式寫入者；Claude 保持 reviewer。不要讓多模型同時改同一工作樹。

## 10. Evidence Handling

Agent 的回答只算 proposal / review evidence，不算產品 PASS。

正式 milestone 關閉必須回到 repo、tests、build、Git status、CLI exit code 與 committed artifacts。

## 11. Fail Closed

遇到以下情況立即停止，不自行降級：

- 指定模型不可用
- effort 不支援
- sandbox / approval 不符
- repo 狀態與 `PROJECT-STATE.md` 衝突
- 必要檔案缺失
- deterministic check 失敗
- reviewer 實際主模型不是指定模型

## 12. Context Handoff

新的 ChatGPT 對話不得假設知道歷史。依 `docs/BOOTSTRAP.md`，先使用 `repo_status + repo_read` 恢復狀態後再工作。

任何重要新決策、完成狀態或 automation 邊界變更，都要寫回 repo，避免聊天成為唯一正本。
