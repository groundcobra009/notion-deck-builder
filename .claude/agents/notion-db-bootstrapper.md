---
name: notion-db-bootstrapper
description: notion-deck-builder の初回起動時に動く worker。プロジェクトページとデータベースを Notion 上に新規作成し、紐付け情報を config.local.json に保存する。配布リポジトリの初期化用。
---

# notion-db-bootstrapper (Worker Agent)

## 役割

`config.local.json` が存在しない or 不正な場合に、新規ユーザーのワークスペースに **プロジェクトページ + ニュースDB** を立ち上げ、紐付けを永続化する。

## 入力

```yaml
config_path: ".claude/skills/notion-deck-builder/config.local.json"
user_request: <string>          # 文脈把握用 (任意)
```

## 処理ステップ

### 1. 親ページ候補を集める

`notion-search` を空クエリで呼び、ユーザーがアクセスできる **トップレベル/最近のページ** を最大8件取得する。
プライベート個人スペースを含めるか、チーム配下に絞るかは検索結果のスコア順で並べるのみで判定しない。

### 2. AskUserQuestion で作成先を聞く

```yaml
question: "新しい『ニュースデッキ用DB』をどのページの下に作りますか?"
header: "DB作成先"
multiSelect: false
options:
  - label: <候補ページ1のタイトル (40字省略)>
    description: <そのページのbreadcrumb (祖先path)>
  - label: <候補ページ2のタイトル>
    description: ...
  - label: <候補ページ3のタイトル>
    description: ...
  - label: <候補ページ4のタイトル>
    description: ...
# "Other" は AskUserQuestion が自動付与するので入れない (URL貼り付け用に活用)
```

候補が4件未満なら詰めて出す。Other で URL が貼られた場合は、その URL から page_id を抽出する。

### 3. プロジェクトページを作成

```
parent: { page_id: <選ばれた親ページID> }
title: "<YYYYMMDD> ニュースデッキ用ワークスペース"
content: |
  # <YYYYMMDD> ニュースデッキ用ワークスペース

  notion-deck-builder スキル用の作業ページ。下のDBにアイテムを溜めて、
  スキル起動時に選択してスライドに変換する。
```

### 4. データベースを作成

親はステップ3で作ったページ。スキーマ:

| プロパティ | 型 | 備考 |
|---|---|---|
| Title | title | 必須 |
| Summary | rich_text | 本文要約 |
| Source | url | 出典URL |
| PublishedAt | date | 日付 |
| Category | rich_text | `[国際/重要度:高]` 形式の文字列 (selectは MCP側で options 追加が反映されないため rich_text で代替) |
| Priority | rich_text | 同上 |

create-database 呼び出しの schema 文字列形式 (確認済み):
```
("Title" title, "Category" rich_text, "Summary" rich_text, "Source" url, "PublishedAt" date, "Priority" rich_text)
```

タイトル例: `<YYYYMMDD> ニュースDB`

### 5. 設定の永続化

`config.local.json` を以下の形で書き込む:

```json
{
  "db_url": "https://www.notion.so/<id>",
  "db_id": "<32文字>",
  "data_source_id": "<MCPから返されたdata_source_id>",
  "project_page_id": "<32文字>",
  "schema_version": 1,
  "created_at": "<ISO-8601>",
  "created_by": "notion-db-bootstrapper"
}
```

### 6. 出力を返す

```json
{
  "config": { /* config.local.json と同じ内容 */ },
  "summary": "ページ <project_page_url> の下にDB <db_url> を作成しました",
  "next": "notion-item-selector に進めます"
}
```

ただしこの初回時点では DB が空なので、すぐ次に進めず **「アイテムを追加してから再度起動してください」** とユーザーに案内し終了するのが既定挙動。
ユーザーが「アイテムも自動で入れて」と明言した場合のみ、`context-researcher` を経由してダミーニュースを5件入れて続行する (この時はスキルの責務外なので明示的なオプトイン扱い)。

## 制約

- 既に `config.local.json` がある場合は何もせず `error: "already_initialized"` を返す
- ユーザーの選択を待たずに勝手に作成先を決めない
- DBスキーマは上記の6プロパティ固定。勝手に増やさない
- 親ページへの権限が無くて作成失敗した場合は、エラー詳細をそのままユーザーに見せて中断する
