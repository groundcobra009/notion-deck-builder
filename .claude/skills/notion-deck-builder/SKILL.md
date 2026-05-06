---
name: notion-deck-builder
description: Notionデータベースのアイテムを素材にPowerPointスライドを作る。「NotionのDBからスライド」「あのDBで資料作って」「Notionのアイテムをスライド化」「ニュース集めてデッキにして」などが該当。初回起動時にDB未設定なら自動セットアップに入る。ロジックは持たず planner-agent (deck-planner) に委譲する。
---

# Router: notion-deck-builder

このスキルはルーターのみ。判断・実行は agent 側で行う。
GitHubで他リポジトリに展開した際もそのまま動くよう、特定のNotion DBに依存しない設計とする。

## ルーティング

ユーザー入力を受け取ったら **何も考えずに即座に** `deck-planner` を起動する。
渡すもの:

- ユーザーの原文 (生のリクエスト)
- ユーザー文中に含まれていた Notion DB の URL もしくは ID (見つかれば。無ければ null)

## 設定の在処

- 永続化された Notion DB の紐付けは `./config.local.json` (このフォルダ直下) に保存される
- 初回起動・config 未存在の場合は planner が `notion-db-bootstrapper` を計画に挿入し、ユーザーに作成先を問う
- `config.local.json` は `.gitignore` 済み。共有しない
- 構造の参考は `./config.example.json`

## してはいけないこと

- 計画を立てない (planner の責務)
- worker を直接呼ばない
- ドメイン知識・配色・QA手順をここに書かない
- 特定のDB URLをハードコードしない (ポータビリティを壊す)
