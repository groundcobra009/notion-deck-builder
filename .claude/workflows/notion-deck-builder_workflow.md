# notion-deck-builder ワークフロー

router skill `notion-deck-builder` が起動した後の実行フローを軽量に定義する。
詳細ロジックは各 agent の md に置く。ここはオーケストレーションの最小記述のみ。

## フロー図

```
User
  │
  ▼
[Router Skill] notion-deck-builder
  │ (raw request, db_url_or_id?)
  ▼
[Planner Agent] deck-planner
  │   ├── config.local.json を Read
  │   ├── 無 or 不正 → mode: "bootstrap"
  │   └── 有       → mode: "normal"
  │
  ├──────────── mode: "bootstrap" ────────────
  │   ▼
  │   [Worker 0] notion-db-bootstrapper
  │     ├── notion-search で親ページ候補を取得
  │     ├── AskUserQuestion: 「どこにDB作る?」
  │     ├── プロジェクトページ生成
  │     ├── DB 生成
  │     └── config.local.json 書き出し
  │   ▼
  │   ユーザーに「DBにアイテム追加して再依頼」と案内し終了
  │   (ユーザーが「ダミーで自動投入も」と明言した時のみ通常ルートに合流)
  │
  └──────────── mode: "normal" ────────────────
      ▼
      [Worker 1] notion-item-selector
        out: selected_items[]
      ▼
      [Worker 2] context-researcher
        out: enriched_items[], research_sources[]
      ▼
      [Worker 3] slide-generator   (内部で skill `slide-creator` を起動)
        out: deck_artifact, qa
      ▼
      最終出力をユーザーに提示
```

## データ受け渡し契約

| ステップ | 入力 | 出力 |
|---|---|---|
| deck-planner | `user_request`, `db_url_or_id?` | `plan.steps[]` (mode 付き) |
| notion-db-bootstrapper | `config_path`, `user_request` | `config` (= config.local.json の中身) |
| notion-item-selector | `db_url_or_id` (or config) , `data_source_id` (or config) , `user_request` | `selected_items[]` |
| context-researcher | `selected_items[]` | `enriched_items[]`, `research_sources[]` |
| slide-generator | `enriched_items[]`, `user_request` | `deck_artifact`, `qa` |

各 agent の出力 JSON を次の agent の入力にそのまま流す。
形が合わない場合は変換しない (= どこかの agent の契約違反として停止し、報告)。

## エラー時の挙動

- 任意のステップで `error` フィールドを返したら、そこで停止し、ユーザーに状況を報告する。続行しない。
- `notion-item-selector` が `error: "no_db_link"` を返したら、上位は `notion-db-bootstrapper` を起動して再試行する (planner の再判定を経由)。
- bootstrap中にユーザーが親ページ選択をキャンセルした場合: bootstrapper が `error: "user_cancelled"` を返して終了。config は作らない。
- DB URL/ID 不明 (bootstrap も拒否): planner が空 plan を返すので、ルーター呼び出し元 (Claude本体) がユーザーに DB URL を聞く。
- ユーザーが AskUserQuestion でアイテムを1件も選ばなかった場合: notion-item-selector が `selected_items: []` を返し、以降をスキップして「対象なしのため終了」と報告。

## 並列化方針

- 既定はすべて直列実行 (依存があるため)。
- context-researcher 内部のキーワード検索のみ、アイテム単位で並列化を許す (1アイテム=1並列)。

## 配布時の挙動 (GitHub fork 後の初回起動)

1. fork 直後は `config.local.json` 不在
2. 何らかのスライド依頼で router 起動 → planner が bootstrap モードで返す
3. bootstrapper が AskUserQuestion で作成先を聞き、ページ + DB を生成
4. config.local.json 書き出し (各環境ローカル、`.gitignore` 済み)
5. ユーザーが DB にアイテム追加 → 再度依頼で normal モードに入る

## 最終出力 (ユーザーに見せるもの)

```yaml
# normal モードの場合
summary: "Notion DB <db_url> から N 件を採用し、X枚のスライドを生成した"
deck_path: <string>
slide_count: <int>
preset_used: <string>
key_insights:
  - <string>
references:
  - title: <string>
    url: <string>
qa_status: passed|warned

# bootstrap モードの場合
summary: "プロジェクトページとデータベースをセットアップしました"
project_page_url: <string>
db_url: <string>
next_action: "DBにアイテム (タイトル・Summary・Source・PublishedAt) を追加して、再度依頼してください"
```
