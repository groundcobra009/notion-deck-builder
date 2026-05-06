# notion-deck-builder

Notion データベースのアイテムを素材に PowerPoint スライドを生成するルータースキル。
内部的に `deck-planner` (planner) と `notion-db-bootstrapper` / `notion-item-selector` / `context-researcher` / `slide-generator` (worker群) を協調させる。

## 動作要件

- Claude Code (このリポジトリを開いて起動)
- Notion MCP が接続済み
- Web 検索が利用可能 (context-researcher 用)
- スライド生成側の依存:
  ```bash
  npm install -g pptxgenjs react react-dom react-icons sharp
  pip install "markitdown[pptx]"
  # libreoffice (soffice), poppler (pdftoppm) も必要
  ```

## はじめての起動 (Bootstrap)

1. ユーザー: 「Notionのアイテムから資料作って」など
2. `config.local.json` が無いので、planner が `notion-db-bootstrapper` を計画に挿入
3. bootstrapper が AskUserQuestion で **DBを作る親ページ** を聞く
4. プロジェクトページ + データベースが生成され、`config.local.json` に保存される
5. 以降の起動は config を読み込んで通常フローに直行する

## 設定ファイル

- `config.local.json` — 紐付け先のDB情報。**Git にコミットしない** (`.gitignore` 済み)
- `config.example.json` — フィールド構造の参考

## 配布上の注意

- このフォルダごとリポジトリに含めて配布してOK
- `config.local.json` は各環境で初回起動時に自動生成される
- Notion DB のスキーマ (Title / Summary / Source / PublishedAt 等) は bootstrapper 側に定義されているので、フォークした人もコード変更不要

## 関連ファイル

```
.claude/
├── skills/notion-deck-builder/
│   ├── SKILL.md                          ← ルーター本体 (このフォルダ)
│   ├── config.example.json
│   ├── config.local.json                 ← 初回起動で自動生成 (.gitignore)
│   └── README.md
├── agents/
│   ├── deck-planner.md
│   ├── notion-db-bootstrapper.md
│   ├── notion-item-selector.md
│   ├── context-researcher.md
│   └── slide-generator.md
└── workflows/
    └── notion-deck-builder_workflow.md
```

スライド生成の見た目ルール (フォント Noto Sans JP / ジャンプ率 / 配色プリセット) は別スキル `slide-creator` を参照。
