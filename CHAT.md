# セッション記録 — 2026-05-06

`notion-deck-builder` スキル一式を、Claude Code との対話だけで設計・実装・実行・GitHub 配布までやった一日の記録。

---

## このセッションで得たもの (TL;DR)

- Notion 上に **DB (5件のニュース)** を MCP 経由で作成
- `slide-creator` スキル: フォント Noto Sans JP / ジャンプ率重視のスライド生成スキル (オリジナル実装)
- `notion-deck-builder` スキル: Notion DB → スライド の全工程をルーター + Planner + 3 Worker で構成
- 初回起動で Notion 側に自動でセットアップする `notion-db-bootstrapper` ワーカー
- 実際に **8枚のモノトーンデッキ** (`デッキ_20260506.pptx`) を生成して QA 通過
- 本リポジトリとして GitHub に配布

---

## 時系列

### 1. ウォームアップ: 桃太郎.md

ローカルディレクトリに桃太郎の小説を MD で書き起こす依頼から開始。確認後に削除。
Claude Code の Write/Edit/Bash ツールの基本動作を確認。

### 2. Notion DB 構築

ユーザーが指定した Notion ページ「Claude Code 用のデモ用のページ」配下に:

1. プロジェクトページ「20260506 今日のプロジェクト - AIニュース for PowerPoint」を作成
2. ニュース DB「20260506 今日のニュース DB」を作成
3. WebSearch で取得した本日 (2026-05-06) のニュース 5 件を登録

DB スキーマでハマったポイント — Notion MCP の `update-data-source` で **select の options 追加が反映されない** 既知の挙動があり、Category / Priority は `[国際/重要度:高]` のような **rich_text プレフィックス** に変換して回避。

### 3. slide-creator スキルの作成

Anthropic の公式 pptx スキルの LICENSE.txt が「Extract / Reproduce / Derivative works を禁止」と明記していたため、**ファイル一切非流用** でゼロから日本語オリジナル実装に切り替え。

ユーザーから受けた絶対要件:
- フォント: **Noto Sans JP**
- **ジャンプ率** を強く意識した設計
- 起動時に AskUserQuestion で配色を聞く (お任せ / モノトーン / コーポレート / ウォームアース)
- ルールは `CLAUDE.md` に「良きに」記述

成果物:
- `CLAUDE.md` (フォント・ジャンプ率・余白・色比率・NGパターン)
- `.claude/skills/slide-creator/SKILL.md`
- `.claude/skills/slide-creator/design-presets.md` (Sumi / Indigo Calm / Terra Warm / Forest Edge)
- `scripts/generate.js` (pptxgenjs 雛形・5レイアウトのテンプレ関数)
- `scripts/qa.sh` (markitdown + soffice + pdftoppm)

### 4. notion-deck-builder の設計 (Skill / Planner / Workers)

ユーザーから提示された厳格なアーキテクチャ原則:

- Skill は 10〜15 行のルーターのみ、ロジック禁止
- Planner agent が計画のみを返す
- Worker agent が実行のみ
- 文脈使用量を最小化、各エージェントは独立で再利用可能

これを踏まえ:

- `skills/notion-deck-builder.md` (router)
- `agents/deck-planner.md` (planner)
- `agents/notion-item-selector.md` (worker)
- `agents/context-researcher.md` (worker)
- `agents/slide-generator.md` (worker)
- `workflows/notion-deck-builder_workflow.md`

を新規作成。各 worker の入出力は固定 JSON スキーマで契約。

### 5. GitHub 配布対応への作り直し

「他人にも GitHub で渡す」要件が追加されたため、特定 DB URL のハードコードを完全に排除:

- 単一ファイル skill → **フォルダ skill** に変更
- `config.local.json` (gitignore) に DB 紐付けを切り出し
- `notion-db-bootstrapper` worker を新設: 初回起動時に AskUserQuestion で **DB を作る親ページ** を聞き、Page + DB を自動生成
- README.md / config.example.json を同梱
- Planner に `mode: "normal"` / `mode: "bootstrap"` の分岐を追加

これで fork 直後の利用者も、Notion ワークスペースに何も無い状態から数ステップで使い始められる。

### 6. デッキを実際に生成 (本番ラン)

スキルを実際に発動させて end-to-end のテスト:

1. **DB 解決**: 既存セッションで作成済みの DB (`65f8263a...`) を `config.local.json` に書き出し
2. **AskUserQuestion #1**: 「全部5件」採用
3. **AskUserQuestion #2**: 「Sumi (モノトーン)」採用
4. **WebSearch リサーチ**: Ohio予備選 / Iran-Hormuz / Mali を深掘り → `23,000人足止め`、`82.5%得票率`、`Kidal陥落` 等の数値・固有名詞を取得
5. **pptxgenjs 生成**: `deck.js` を作って `node deck.js` 実行 → 8 枚のデッキ
6. **QA**: soffice → pdftoppm で全スライドを JPEG に変換 → Read で目視チェック → 全 8 枚で合格

ジャンプ率の最大値は Slide 4 の「23,000」(280pt) vs キャプション (26pt) で **約 11 倍**、Slide 1 の表紙 (130pt vs 13pt) で **約 10 倍**。

### 7. GitHub 配布

このセッション全体を本ドキュメント (`CHAT.md`) として保存し、`README.md` / `LICENSE` を整えて、`groundcobra009/notion-deck-builder` として GitHub に push。

---

## つまづきポイントと教訓

| # | 場面 | 起きたこと | 対応 |
|---|---|---|---|
| 1 | Notion MCP `create-database` | schema が 「`(...)` 内列リスト」というカスタム DSL でしか受け付けない | エラーメッセージから推測して修正 |
| 2 | Notion MCP `update-data-source` | select の options 追加が反映されない (応答は「Updated」と返るのに状態は空) | rich_text に切り替えて、prefix で代替表現 |
| 3 | Anthropic 公式 pptx skill | LICENSE が複製・派生禁止 | ファイル一切流用せずゼロから書き起こし |
| 4 | pptxgenjs オプションの破壊的変更 | 同オブジェクト共有で2回目以降が壊れる | 全 add 呼び出しで `JSON.parse(JSON.stringify(o))` のシャローコピーに統一 |
| 5 | スキルの GitHub 配布 | 元設計だと特定 DB URL が前提になる | bootstrap worker を新設し、初回起動で各環境のNotionに自動セットアップ |

---

## 最終的な成果物

| 種別 | パス | 役割 |
|---|---|---|
| プロジェクトルール | `CLAUDE.md` | フォント・ジャンプ率・余白・色比率・NG |
| スキル (生成) | `.claude/skills/slide-creator/` | スライド生成エンジン |
| スキル (DB→スライド) | `.claude/skills/notion-deck-builder/` | ルーター |
| エージェント | `.claude/agents/*.md` (5本) | Planner + 4 Worker |
| ワークフロー | `.claude/workflows/notion-deck-builder_workflow.md` | データ受け渡し契約 |
| 生成サンプル | `deck.js` | 実セッションで作った 8 枚デッキの生成スクリプト |
| ドキュメント | `README.md`, `CHAT.md`, `LICENSE` | 配布用 |

---

## 関連リンク (本セッションで参照)

- [Vivek Ramaswamy wins Ohio GOP primary (NPR)](https://www.npr.org/2026/05/05/nx-s1-5812914/ramaswamy-trump-ohio-governor)
- [Trump pauses Strait of Hormuz operation (NPR)](https://www.npr.org/2026/05/05/nx-s1-5811770/iran-war-updates)
- [Mali human rights crisis (UN News)](https://news.un.org/en/story/2026/05/1167441)
- [pptxgenjs (MIT)](https://github.com/gitbrent/PptxGenJS)
