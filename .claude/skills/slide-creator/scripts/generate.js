#!/usr/bin/env node
/**
 * slide-creator: pptxgenjs で .pptx を生成するための起点スクリプト。
 *
 * 使い方:
 *   1. このファイルを丸ごとコピーしてデッキ固有のスクリプトを作る (例: scripts/deck-20260506.js)
 *   2. PRESET と SLIDES の中身を書き換える
 *   3. node scripts/deck-20260506.js を実行
 *
 * 依存:
 *   npm install -g pptxgenjs react react-dom react-icons sharp
 *
 * このスクリプトは本プロジェクトのオリジナル実装。
 * 内部で使う pptxgenjs は MIT License (https://github.com/gitbrent/PptxGenJS)。
 */

const pptxgen = require("pptxgenjs");

// ─────────────────────────────────────────────────────────────
// プリセット定義 (design-presets.md のトークンを JS 化したもの)
// ─────────────────────────────────────────────────────────────
const PRESETS = {
  sumi: {
    base: "FFFFFF", ink: "0F0F0F", mid: "5C5C5C",
    soft: "EDEDED", accent: "0F0F0F",
    reverseBg: "0F0F0F", reverseText: "FFFFFF",
  },
  indigo: {
    base: "FFFFFF", ink: "1B2A4E", mid: "4F5B6E",
    soft: "EEF2F8", accent: "00B0D7",
    reverseBg: "1B2A4E", reverseText: "FFFFFF",
    secondary: "4A6FA5",
  },
  terra: {
    base: "F7F2EA", ink: "2E2620", mid: "6B5E4E",
    soft: "EFE6D6", accent: "D8A24A",
    reverseBg: "B65A3C", reverseText: "FFFFFF",
    secondary: "6B7A4F",
  },
  forest: {
    base: "F4F6F1", ink: "1A2820", mid: "526156",
    soft: "E5EADD", accent: "E0A24A",
    reverseBg: "2C4A33", reverseText: "FFFFFF",
    secondary: "7A9A6E",
  },
};

// AskUserQuestion の結果から Claude が選んでここを書き換える
const PRESET = PRESETS.sumi;
const FONT = "Noto Sans JP";

// ─────────────────────────────────────────────────────────────
// 共通ユーティリティ
// ─────────────────────────────────────────────────────────────
const baseText = (overrides = {}) => ({
  fontFace: FONT,
  color: PRESET.ink,
  margin: 0,
  ...overrides,
});

// オプション使い回しによる pptxgenjs の破壊変更を避けるためのヘルパ
const opts = (o) => JSON.parse(JSON.stringify(o));

// ─────────────────────────────────────────────────────────────
// スライド・テンプレート
// ─────────────────────────────────────────────────────────────
function addCoverSlide(pres, { eyebrow, title, subtitle }) {
  const s = pres.addSlide();
  s.background = { color: PRESET.reverseBg };
  s.addText(eyebrow, opts(baseText({
    x: 0.7, y: 0.6, w: 11, h: 0.5,
    fontSize: 14, color: PRESET.reverseText, charSpacing: 4,
  })));
  s.addText(title, opts(baseText({
    x: 0.7, y: 1.4, w: 11, h: 4,
    fontSize: 96, bold: true, color: PRESET.reverseText,
    valign: "top", charSpacing: -10,
  })));
  if (subtitle) {
    s.addText(subtitle, opts(baseText({
      x: 0.7, y: 6.6, w: 11, h: 0.6,
      fontSize: 18, color: PRESET.reverseText,
    })));
  }
  return s;
}

function addBigStatSlide(pres, { stat, label, note }) {
  const s = pres.addSlide();
  s.background = { color: PRESET.base };
  s.addText(stat, opts(baseText({
    x: 0.6, y: 1.6, w: 12, h: 3.4,
    fontSize: 180, bold: true, color: PRESET.ink,
    align: "center", charSpacing: -12,
  })));
  s.addText(label, opts(baseText({
    x: 0.6, y: 5.2, w: 12, h: 0.7,
    fontSize: 22, bold: true, align: "center",
  })));
  if (note) {
    s.addText(note, opts(baseText({
      x: 0.6, y: 6.0, w: 12, h: 0.5,
      fontSize: 12, color: PRESET.mid, align: "center",
    })));
  }
  return s;
}

function addTwoColumnSlide(pres, { title, leftBody, rightBlock }) {
  const s = pres.addSlide();
  s.background = { color: PRESET.base };
  s.addText(title, opts(baseText({
    x: 0.7, y: 0.6, w: 12, h: 1.0,
    fontSize: 40, bold: true, charSpacing: -4,
  })));
  s.addText(leftBody, opts(baseText({
    x: 0.7, y: 2.0, w: 5.6, h: 4.5,
    fontSize: 16, color: PRESET.mid, valign: "top",
    paraSpaceAfter: 6,
  })));
  // 右側: rightBlock は { type: "card", lines: [...] } 等を想定
  if (rightBlock?.type === "card") {
    s.addShape(pres.shapes.RECTANGLE, opts({
      x: 6.8, y: 2.0, w: 5.8, h: 4.5,
      fill: { color: PRESET.soft },
      line: { type: "none" },
    }));
    rightBlock.lines.forEach((ln, i) => {
      s.addText(ln, opts(baseText({
        x: 7.1, y: 2.3 + i * 0.6, w: 5.2, h: 0.5,
        fontSize: 16, bold: i === 0,
      })));
    });
  }
  return s;
}

function addCardGridSlide(pres, { title, cards }) {
  // cards: [{heading, body}, ...] 最大4枚 (2x2)
  const s = pres.addSlide();
  s.background = { color: PRESET.base };
  s.addText(title, opts(baseText({
    x: 0.7, y: 0.6, w: 12, h: 1.0,
    fontSize: 40, bold: true, charSpacing: -4,
  })));
  const cols = 2, gap = 0.3;
  const cw = (12.0 - gap) / cols;
  const ch = 2.4;
  cards.slice(0, 4).forEach((c, idx) => {
    const col = idx % 2, row = Math.floor(idx / 2);
    const x = 0.7 + col * (cw + gap);
    const y = 2.1 + row * (ch + gap);
    s.addShape(pres.shapes.RECTANGLE, opts({
      x, y, w: cw, h: ch,
      fill: { color: PRESET.soft },
      line: { type: "none" },
    }));
    s.addText(c.heading, opts(baseText({
      x: x + 0.3, y: y + 0.3, w: cw - 0.6, h: 0.6,
      fontSize: 20, bold: true,
    })));
    s.addText(c.body, opts(baseText({
      x: x + 0.3, y: y + 1.0, w: cw - 0.6, h: ch - 1.2,
      fontSize: 14, color: PRESET.mid, valign: "top",
    })));
  });
  return s;
}

function addQuoteSlide(pres, { quote, attribution }) {
  const s = pres.addSlide();
  s.background = { color: PRESET.reverseBg };
  s.addText("“", opts(baseText({
    x: 0.7, y: 0.4, w: 2, h: 2,
    fontSize: 200, color: PRESET.accent, bold: true,
  })));
  s.addText(quote, opts(baseText({
    x: 1.4, y: 2.4, w: 11, h: 3,
    fontSize: 36, color: PRESET.reverseText, italic: true, valign: "top",
  })));
  s.addText("— " + attribution, opts(baseText({
    x: 1.4, y: 6.0, w: 11, h: 0.6,
    fontSize: 16, color: PRESET.reverseText,
  })));
  return s;
}

// ─────────────────────────────────────────────────────────────
// デッキ本体 (ここを書き換える)
// ─────────────────────────────────────────────────────────────
async function build() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";  // 13.3" x 7.5"
  pres.title  = "デッキタイトル";
  pres.author = "Claude Code";

  // 1. 表紙
  addCoverSlide(pres, {
    eyebrow: "2026.05.06",
    title: "デッキタイトルをここに",
    subtitle: "サブタイトルや日付など",
  });

  // 2. 大数字
  addBigStatSlide(pres, {
    stat: "+38%",
    label: "ここに何の数字かを書く",
    note: "出典・期間など補足",
  });

  // 3. 2カラム
  addTwoColumnSlide(pres, {
    title: "セクションタイトル",
    leftBody: "左側に説明文を入れます。\n\n短いパラグラフを2〜3つ。",
    rightBlock: {
      type: "card",
      lines: ["要点1", "サポートテキスト", "要点2", "サポートテキスト"],
    },
  });

  // 4. カードグリッド
  addCardGridSlide(pres, {
    title: "4つの観点",
    cards: [
      { heading: "観点A", body: "短い説明文。1〜2文で。" },
      { heading: "観点B", body: "短い説明文。1〜2文で。" },
      { heading: "観点C", body: "短い説明文。1〜2文で。" },
      { heading: "観点D", body: "短い説明文。1〜2文で。" },
    ],
  });

  // 5. 引用 / 締め
  addQuoteSlide(pres, {
    quote: "ここに印象的な一言を置く。",
    attribution: "発言者・出典",
  });

  await pres.writeFile({ fileName: "out.pptx" });
  console.log("✔ out.pptx を生成しました");
}

build().catch((e) => { console.error(e); process.exit(1); });
