#!/usr/bin/env bash
# slide-creator QA helper: pptx を JPEG に展開して目視チェックできる状態にする。
#
# 使い方:
#   ./qa.sh out.pptx
#   → .tmp/slide-creator/ に slide-1.jpg, slide-2.jpg, ... を生成
#
# 依存:
#   - libreoffice (soffice)
#   - poppler (pdftoppm)
#   - python -m markitdown  (pip install "markitdown[pptx]")

set -euo pipefail

PPTX="${1:?usage: qa.sh <path-to.pptx>}"
OUT_DIR=".tmp/slide-creator"
mkdir -p "$OUT_DIR"

echo "── テキストQA (markitdown) ──────────────────────"
python -m markitdown "$PPTX" | tee "$OUT_DIR/text.md" \
  | grep -iE "xxxx|lorem|ipsum|placeholder|todo|fixme" \
  && echo "⚠ プレースホルダ残骸の可能性あり" \
  || echo "✔ プレースホルダ系の混入なし"

echo
echo "── 画像QA (pdf → jpeg) ──────────────────────────"
soffice --headless --convert-to pdf --outdir "$OUT_DIR" "$PPTX" >/dev/null
PDF_PATH="$OUT_DIR/$(basename "${PPTX%.pptx}").pdf"
pdftoppm -jpeg -r 150 "$PDF_PATH" "$OUT_DIR/slide"

echo "✔ 生成画像:"
ls -1 "$OUT_DIR"/slide-*.jpg
echo
echo "次に:"
echo "  1. 各 jpeg を開いてレイアウト・コントラスト・はみ出しを確認"
echo "  2. SKILL.md の QAチェックリストに沿って全項目見る"
echo "  3. 問題があれば JS を直して再生成 → このスクリプトでもう1周"
