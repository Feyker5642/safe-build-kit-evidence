# Safe Build Kit Bootstrap

這份文件供新的 ChatGPT coordinator、Codex 或 Claude session 恢復專案狀態。不要依賴聊天記憶；從 repo 正本重建上下文。

## Start Here

在支援 `@Feyker Local MCP` 的 ChatGPT 對話中：

1. 先呼叫 `repo_status`，確認目前 branch、HEAD 與 worktree。
2. 使用 deterministic `repo_read` 實際讀取下列文件；Bootstrap 不依賴 Codex 或 Claude：
   - `docs/CONSTITUTION.md`
   - `docs/PROJECT-STATE.md`
   - `docs/DECISIONS.md`
   - `docs/ROADMAP.md`
   - `docs/AUTOMATION.md`
3. 比對 deterministic repo 狀態與 `PROJECT-STATE.md`。
4. 若有衝突，停止並回報差異；不要猜測哪個版本「應該」正確。
5. 若一致，先摘要：
   - 產品邊界
   - 已完成 Milestone
   - Current Milestone
   - 已知風險
   - 下一個 Exit Gate
6. 完成狀態恢復後，才在真的需要推理時使用 `codex_readonly`；重大設計或高風險判斷再用 `claude_readonly` 做獨立挑戰。
7. 再開始新的分析或施工。

## Bootstrap Dependency Rule

Bootstrap 必須能在模型服務不可用時完成。

因此恢復專案上下文的必要依賴只有：

```text
repo_status
→ repo_read
→ committed project docs
```

`codex_readonly` 與 `claude_readonly` 是分析 / review 能力，不是 Bootstrap dependency。不得為了讀取 repo 內已存在的狀態文件先呼叫模型。

## Coordinator Prompt

新的 ChatGPT 對話可以直接使用：

```text
@Feyker Local MCP

Safe Build Kit 開工。
依 docs/BOOTSTRAP.md 恢復專案狀態後繼續。

先用 repo_status 確認真實 repo 狀態，再使用 repo_read 實際讀取：
- docs/CONSTITUTION.md
- docs/PROJECT-STATE.md
- docs/DECISIONS.md
- docs/ROADMAP.md
- docs/AUTOMATION.md

Bootstrap 不得使用 Codex 或 Claude 代替 repo_read。
這些文件是專案正本。不要重新發明架構。
完成恢復後，需要技術分析時使用 codex_readonly；重大設計或高風險判斷再用 claude_readonly 做獨立挑戰。
不要要求我在 Codex 與 Claude 之間人工複製貼上。
```

## Recovery Priority

發生衝突時，優先級：

```text
actual Git / deterministic evidence
→ committed project-state / decisions
→ milestone docs
→ current chat summary
→ model memory
```

聊天內容或 memory 不得覆寫 committed repo facts。

## Read / Review Automation

目前可用：

- `repo_status`：deterministic Git status；Bootstrap dependency。
- `repo_read`：deterministic UTF-8 repo file read；Bootstrap dependency。
- `codex_readonly`：GPT-5.6 Sol / ultra / read-only；analysis dependency only。
- `claude_readonly`：Fable 5 / max / read-only reviewer path；review dependency only。

詳細硬規格與 fail-closed 規則見 `docs/AUTOMATION.md`。

## Before Changing Code

目前自動化僅證明 deterministic read 與 model read/review path。不要假設已有安全 writer path。

若任務需要修改程式碼：

1. 先確認目前允許的 writer workflow。
2. 若 writer automation 尚未正式建立，維持既有人工或受控單一 writer 流程。
3. 修改完成後，用 deterministic tests / build / status / commit evidence 驗證。

## Closing a Milestone

Milestone 只有在 Exit Gate 有實際證據時才能 CLOSED。

關閉後至少更新：

- `docs/PROJECT-STATE.md`
- 必要時 `docs/DECISIONS.md`
- 必要時 `docs/ROADMAP.md`
- remote `main` / release state（若該 Milestone 要求）

## Context Discipline

不要把單次 debug workaround 寫成永久原則。只有重複出現、跨任務成立且確實屬於產品 / 協作邊界的規則，才升格到 Constitution、Decisions 或 Automation。
