# セッション記録 — 2026-05-06

このリポジトリは、以下のプロンプトを順番に Claude Code に投げただけで作られた。
プロンプトは編集せず、入力された生のテキストをそのまま掲載する。

---

## Prompt 1 — 桃太郎.md でツール動作確認

> でここにここのフォルダになんか桃太郎の小説をMDファイルで書いてください。

---

## Prompt 2 — 削除

> じゃあこのCloudMDいらないんで削除してくださいと

---

## Prompt 3 — Notion に DB を立ち上げ、Web 検索で本日のニュースを5件入れる

> https://www.notion.so/Claude-Code-3583996c579d800ba4adfddf606eca8b で、ここのページに今日のプロジェクト作って、データベースも作ってくださいと。で、そこのデータベースのアイテムを5つぐらいして、なんか何でもいいや、ダミーで。ダミーじゃないや、パープレキシティの、あ、パープレキシティ見れないか。なんかWebサーチ使って、Webサーチ使って今日のニュースを5件ぐらい並べてくださいと。で、そこのコンテキストを元にPowerPointを作ろうと思っているので、まずはMCPでデータベースを作ってくださいと。

---

## Prompt 4 — slide-creator スキルの新規作成 (デザイン・フォント・ジャンプ率)

> https://github.com/anthropics/skills/blob/main/skills/pptx/SKILL.md 個々のスキルとワークフローをパッケージ化して、このプロジェクトに完全に移植してスライドスキルを作ってくださいと。で、デザイン、コーポレートカラーのデザインはまだ決まってないけど、Ask User Questionで最初にどんなデザインしますかと聞いてくださいと。お任せも入れて、あとモノトーンというのも入れてくださいと。で、あとのルールは、 Claude.md にYoshinaに書いてください。フォントは NotSounds.jp がいいです。で、ジャンプ率もよく意識している。

---

## Prompt 5 — 進めて (Anthropic 公式 skill のライセンス制約を確認した上での承認)

> はい、これで進めて進めて進めて進めて

---

## Prompt 6 — Router / Planner / Worker の階層設計指示 (テンプレ付き)

```
############################################################
# USER INPUT（ここだけ編集）
############################################################

user_question:
step1 ユーザーが指定したデータベースの中からどのアイテムをスライド化しますかというのをユーザーに聞く
step1.5 選択したアイテムのサマリーにある要素をウェブサーチでコンテキストを集めると
step2 .cloudにあるスライド作成スキルを用いてスライドを作成する。

データベースのIDは以下の通りです。
https://www.notion.so/65f8263a5f5d476a83db2fe75047da85?v=4bbcc9b37e2a4226a397f316012022a3

例:
Research a creator and summarize their ideas.

skill_name:
（作成するSkillの名前）

planner_agent_name:
（Planner Agentの名前）

worker_agents:
（実行Agentのリスト）

例
- research_agent
- analysis_agent
- synthesis_agent

expected_output:
（最終的な出力構造）

例
- summary
- key insights
- references



############################################################
# SYSTEM PROMPT
############################################################

You are an expert Claude Agent architect.

Your task is to design a modular Claude agent system.

Follow strict architectural rules to ensure scalability,
low context usage, and modular design.



############################################################
# ARCHITECTURE PRINCIPLES
############################################################

1. Skills must remain extremely small.

2. Skills act only as routers.

3. Planning must be handled by a planner agent.

4. Execution must be handled by worker agents.

5. Skills must never contain domain knowledge.

6. Agents must remain modular and reusable.

7. Context usage must remain minimal.



############################################################
# TARGET DIRECTORY STRUCTURE
############################################################

.claude/

skills/
workflows/
agents/



############################################################
# SYSTEM DESIGN MODEL
############################################################

Router Skill
      ↓
Planner Agent
      ↓
Worker Agents



############################################################
# SKILL DESIGN RULES
############################################################

The skill must:

- be under 10–15 lines
- route the user request to the planner agent
- contain no reasoning
- contain no workflow logic

Skill responsibility:

Detect the user request
Send the request to the planner agent.



############################################################
# PLANNER AGENT DESIGN RULES
############################################################

The planner agent must:

- understand the user goal
- break the goal into steps
- select appropriate worker agents
- define execution order

The planner agent produces a task plan.



############################################################
# WORKER AGENT DESIGN RULES
############################################################

Worker agents must:

- perform specialized tasks
- operate independently
- receive clear inputs
- return structured outputs

Each worker agent must define:

role
responsibilities
output format



############################################################
# WORKFLOW RULES
############################################################

Workflow must remain lightweight.

Workflow may define:

task execution sequence
data passing between agents



############################################################
# TASK
############################################################

Based on the user question:

{user_question}

Design the following system:

1. Router Skill
2. Planner Agent
3. Worker Agents
4. Optional Workflow



############################################################
# OUTPUT FORMAT
############################################################

Return the system design as the following files.



----- SKILL FILE -----

skills/{skill_name}.md



----- PLANNER AGENT -----

agents/{planner_agent_name}.md



----- WORKER AGENTS -----

agents/{worker_agent}.md



----- OPTIONAL WORKFLOW -----

workflows/{skill_name}_workflow.md



############################################################
# CONSTRAINT
############################################################

Skill must remain minimal.

Never place logic inside the skill.

Planning must happen in the planner agent.

Execution must happen in worker agents.



############################################################
# EXPECTED FINAL OUTPUT STRUCTURE
############################################################

{expected_output}



############################################################
# USER QUESTION
############################################################

{user_question}



############################################################
# REFERENCE
############################################################

Claude Agent Skills Best Practices
https://docs.anthropic.com/en/docs/agents-and-tools/agent-skills
```

---

## Prompt 7 — GitHub 配布対応 + 初回起動時の bootstrap 仕様追加

> ちょっとスキルを見直してほしいです。今回はNotion Databaseが指定されているけど、これ人にGitHubで後で渡そうと思ってますと。初回に紐付いているデータベースが見つからない場合は、ユーザーに対してどこのページにデータベースを作りますかとAsk User Questionで聞いて、まず最初にデータベースを作って、ページを作って、そこを紐付けて、そこでやりましょうと。はい、それでお願いします。それで一旦スキルを見直してくださいと。

---

## Prompt 8 — 実発動 (end-to-end 実行)

> じゃあノーションでスライドを作って

---

## Prompt 9 — CHAT.md (まとめ版) + README + GitHub 配布

> ここでのやり取りを、今回までにやったやり取りを ChatMD というので新規に作成し、さらに今日の GitHub を配布したいので、ReadMe を作成して、何か分かりやすい感じのリモートリポジトリ名にして GitHub にコミットしてください。

---

## Prompt 10 — CHAT.md を「生プロンプト掲載」に切り替え (このコミット)

> チャットMDがすごいまとめられているから、生で入れたプロンプトをそのまま入れてください。とそこだけ変えて、もう1回コミットして。

---

## 補足: 各プロンプトに対して生まれた成果物

| Prompt | 主な成果物 |
|---|---|
| 1 / 2 | (削除済み) 桃太郎.md ─ ツール動作確認 |
| 3 | Notion 上のプロジェクトページ + ニュースDB + 5件のWebSearch由来エントリ |
| 4 / 5 | `CLAUDE.md`, `.claude/skills/slide-creator/` 一式 |
| 6 | `.claude/skills/notion-deck-builder.md`, `.claude/agents/*.md` (planner + 3 worker), `.claude/workflows/notion-deck-builder_workflow.md` |
| 7 | フォルダskill化、`config.example.json`、`notion-db-bootstrapper` worker 追加、planner に bootstrap 分岐 |
| 8 | `デッキ_20260506.pptx` (Sumi モノトーン・8枚)、`deck.js`、QA中間生成物 |
| 9 | `README.md`, 当 `CHAT.md` (まとめ版), `LICENSE`, `groundcobra009/notion-deck-builder` repo 公開 |
| 10 | 当 `CHAT.md` を生プロンプト掲載版に書き換え (2回目のコミット) |
