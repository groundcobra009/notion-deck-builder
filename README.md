# notion-deck-builder

Notion データベースのアイテムを **PowerPoint スライド** に変換する Claude Code 用スキル + エージェント群。
1コマンドで「DBから対象アイテム選択 → Webリサーチで補強 → デザインを選んで .pptx 生成 → QA」までを Claude が実行する。

> Built with Claude Code · Notion MCP · pptxgenjs (MIT)

---

## ✨ 何ができるか

- Notion DB に溜めたニュース・記事・調査結果を、すぐ会議で使えるスライドにする
- 配色・フォントは事前ルール (CLAUDE.md) に従い、AskUserQuestion で対話的に選択
- ジャンプ率・1スライド1メッセージ・余白の取り方など、見栄えに関する判断基準を skill に内蔵
- 初回 fork 後の起動で、ユーザーの Notion ワークスペースに **プロジェクトページ + DBを自動セットアップ**

## 🧱 アーキテクチャ

```
[Router Skill] notion-deck-builder        ← ロジックを持たないルーター
        │
        ▼
[Planner Agent] deck-planner               ← 計画のみ。bootstrap分岐を判定
        │
        ├── (初回) notion-db-bootstrapper ← Notion 上に Page + DB を生成、config保存
        │
        └── (通常) notion-item-selector ─→ context-researcher ─→ slide-generator
                  AskUserQuestion          WebSearch 補強       slide-creator スキル起動
```

各役割は単一責任。Skill はロジック持たず、Planner は計画のみ、Worker は実行のみ。
詳細は [`.claude/workflows/notion-deck-builder_workflow.md`](.claude/workflows/notion-deck-builder_workflow.md)。

## 📁 リポジトリ構成

```
.
├── CLAUDE.md                                    プロジェクト共通ルール (フォント/ジャンプ率/色)
├── README.md
├── CHAT.md                                      作成過程のセッションログ
├── LICENSE
├── .gitignore
├── deck.js                                      pptxgenjs 生成スクリプトのサンプル
├── package.json
└── .claude/
    ├── skills/
    │   ├── notion-deck-builder/
    │   │   ├── SKILL.md                         ルーター本体
    │   │   ├── config.example.json              紐付け情報の雛形
    │   │   ├── config.local.json                ← 初回起動で自動生成 (gitignore)
    │   │   └── README.md
    │   └── slide-creator/
    │       ├── SKILL.md                         スライド設計スキル (AskUserQuestionで配色決定)
    │       ├── design-presets.md                Sumi / Indigo Calm / Terra Warm / Forest Edge
    │       └── scripts/
    │           ├── generate.js                  pptxgenjs 雛形
    │           └── qa.sh                        markitdown + soffice + pdftoppm でQA
    ├── agents/
    │   ├── deck-planner.md                      Planner: 通常 / bootstrap 分岐
    │   ├── notion-db-bootstrapper.md            Worker: 初回セットアップ
    │   ├── notion-item-selector.md              Worker: アイテム選択
    │   ├── context-researcher.md                Worker: WebSearch補強
    │   └── slide-generator.md                   Worker: outline → slide-creator 起動
    └── workflows/
        └── notion-deck-builder_workflow.md
```

## 🚀 セットアップ

### 1. Clone

```bash
git clone https://github.com/groundcobra009/notion-deck-builder.git
cd notion-deck-builder
```

### 2. ランタイム依存

```bash
# Node 系 (pptxgenjs はローカル install)
npm install

# QA / 抽出 (任意 — 入っていれば QA がフルに動く)
brew install --cask libreoffice           # soffice (pdf 変換)
brew install poppler                       # pdftoppm
pip install "markitdown[pptx]"             # テキスト抽出
```

### 3. Claude Code を開く

このフォルダを Claude Code で開けば `.claude/skills/` 配下の slide-creator / notion-deck-builder が自動で読み込まれる。
追加で **Notion MCP** を接続しておく (https://www.notion.so/my-integrations から integration を作成)。

## 🎬 使い方

### 初回 (DB が無い時)

1. ユーザー: 「Notion でスライド作って」
2. `notion-deck-builder` ルーターが起動 → planner が `config.local.json` 不在を検出 → `bootstrap` モード
3. AskUserQuestion: **「DB をどのページの下に作りますか?」** (検索結果4候補 + URL貼り付け)
4. プロジェクトページとDBが自動生成され、`config.local.json` に紐付けが保存される
5. ユーザーが DB に Title / Summary / Source / PublishedAt を埋める

### 2回目以降

1. ユーザー: 「Notion でスライド作って」
2. AskUserQuestion: **「どのアイテムを使う?」** (全件 / 重要度高のみ / カテゴリ絞り / 個別選択)
3. AskUserQuestion: **「デザインプリセットは?」** (お任せ / Sumi / Indigo Calm / Terra Warm)
4. WebSearch で各アイテムを補強 → 大数字・要点を抽出
5. `pptxgenjs` で .pptx 生成 → soffice + pdftoppm で QA → 完了

出力例: モノトーン (Sumi) で生成された 8 枚デッキは、本リポジトリの作成過程で実際にビルドした (`CHAT.md` 参照)。

## 🎨 デザインルール (CLAUDE.md より抜粋)

- **フォント**: Noto Sans JP 固定
- **ジャンプ率**: タイトル/本文 比率 **最低 2.5倍**、表紙の大数字は 5〜8倍まで攻める
- **配色**: ベース 60-70% / サブ 20-30% / アクセント 5-10% の三層
- **NG**: タイトル下のアクセント横線、全スライド同じレイアウト、中央寄せ本文
- **pptxgenjs 地雷**: `#`付きHEX、8桁HEX、オプション使い回し、Unicode `•` を直書き

詳細は [`CLAUDE.md`](CLAUDE.md)。

## 🛠 拡張方法

- **新しい配色プリセット** を追加: [`.claude/skills/slide-creator/design-presets.md`](.claude/skills/slide-creator/design-presets.md) に色トークンを書き、SKILL.md の AskUserQuestion 選択肢に追加
- **新しいレイアウト** を追加: `.claude/skills/slide-creator/scripts/generate.js` の `addXxxSlide` 関数を増やす
- **DB スキーマを変える**: `.claude/agents/notion-db-bootstrapper.md` のスキーマ定義 + `notion-item-selector.md` の取得項目を合わせて修正

## 📝 ライセンス

[MIT](LICENSE)

## 🙏 謝辞

- 内部生成エンジンに [pptxgenjs](https://github.com/gitbrent/PptxGenJS) (MIT) を使用
- 設計の検討過程で Anthropic 公式の skills リポジトリの存在を参考にしたが、コード・文章・パレット名等は本リポジトリで一切流用していない (オリジナル実装)
