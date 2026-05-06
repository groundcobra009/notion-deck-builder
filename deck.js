#!/usr/bin/env node
/**
 * 20260506 ニュースダイジェスト (Sumi プリセット)
 * 5件のニュース → 8枚のデッキ
 */

const pptxgen = require("pptxgenjs");

// Sumi プリセット (design-presets.md)
const C = {
  BASE: "FFFFFF",
  INK: "0F0F0F",
  MID: "5C5C5C",
  SOFT: "EDEDED",
  HAIRLINE: "C9C9C9",
  REV_BG: "0F0F0F",
  REV_TEXT: "FFFFFF",
};
const FONT = "Noto Sans JP";
const opts = (o) => JSON.parse(JSON.stringify(o));
const T = (extra = {}) => ({ fontFace: FONT, color: C.INK, margin: 0, ...extra });

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";   // 13.333" × 7.5"
pres.title  = "20260506 ニュースダイジェスト";
pres.author = "Claude Code";

// ─────────────────────────────────────────────
// Slide 1: Cover (黒背景)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.REV_BG };
  s.addText("2026.05.06  /  DAILY NEWS DIGEST", opts(T({
    x: 0.7, y: 0.7, w: 12, h: 0.5,
    fontSize: 13, color: C.REV_TEXT, charSpacing: 8, bold: true,
  })));
  s.addText("今日のニュース", opts(T({
    x: 0.7, y: 1.8, w: 12, h: 3.6,
    fontSize: 130, bold: true, color: C.REV_TEXT,
    valign: "top", charSpacing: -8,
  })));
  s.addShape(pres.shapes.RECTANGLE, opts({
    x: 0.7, y: 5.4, w: 1.4, h: 0.05, fill: { color: C.REV_TEXT }, line: { type: "none" },
  }));
  s.addText("ダイジェスト 5本 / 政治・国際・社会", opts(T({
    x: 0.7, y: 5.6, w: 12, h: 0.6,
    fontSize: 18, color: C.REV_TEXT,
  })));
  s.addText("Curated by Claude Code", opts(T({
    x: 0.7, y: 6.7, w: 12, h: 0.4,
    fontSize: 11, color: C.HAIRLINE, charSpacing: 4,
  })));
}

// ─────────────────────────────────────────────
// Slide 2: Agenda
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.BASE };
  s.addText("AGENDA", opts(T({
    x: 0.7, y: 0.7, w: 12, h: 0.5,
    fontSize: 13, color: C.MID, charSpacing: 8, bold: true,
  })));
  s.addText("本日のヘッドライン", opts(T({
    x: 0.7, y: 1.2, w: 12, h: 1.0,
    fontSize: 44, bold: true, charSpacing: -3,
  })));
  const items = [
    "01  ラマスワミ氏、オハイオ州知事 共和党予備選で大勝",
    "02  トランプ氏、ホルムズ海峡の船舶誘導を一時停止",
    "03  マリの人権危機、武装集団の連携攻撃で急速に悪化",
    "04  米地域クラブで $242K の横領事件",
    "05  CNN 総括: 海洋ゴミ・流星群・チーズ銀行",
  ];
  items.forEach((t, i) => {
    s.addText(t, opts(T({
      x: 0.7, y: 2.8 + i * 0.7, w: 12, h: 0.6,
      fontSize: 20, bold: i === 0, color: C.INK,
    })));
  });
}

// ─────────────────────────────────────────────
// Slide 3: Ohio 予備選 (two-column + 大数字カード)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.BASE };
  s.addText("01  POLITICS / U.S.", opts(T({
    x: 0.7, y: 0.6, w: 12, h: 0.4,
    fontSize: 11, color: C.MID, charSpacing: 6, bold: true,
  })));
  s.addText("ラマスワミ氏、オハイオ州知事の\n共和党予備選で大勝", opts(T({
    x: 0.7, y: 1.0, w: 12, h: 1.6,
    fontSize: 36, bold: true, charSpacing: -2,
  })));

  // 左カラム: 本文
  s.addText(
    "40歳のVivek Ramaswamy氏が、政治新人 Casey Putsch 氏を圧倒。\n" +
    "11月の本選では民主党のAmy Acton氏 (元州コロナ対策責任者) と対峙する。\n\n" +
    "ドナイン現知事の任期満了に伴うレース。Ramaswamy氏はドナーから 25M USD を集めた上、自己資金も 25M USD を投入し、州史上最高額の知事選になる見込み。",
    opts(T({
      x: 0.7, y: 3.0, w: 7.0, h: 4.0,
      fontSize: 14, color: C.MID, valign: "top", paraSpaceAfter: 6,
    }))
  );

  // 右カラム: 大数字カード
  s.addShape(pres.shapes.RECTANGLE, opts({
    x: 8.2, y: 3.0, w: 4.4, h: 4.0,
    fill: { color: C.SOFT }, line: { type: "none" },
  }));
  s.addText("82.5%", opts(T({
    x: 8.4, y: 3.2, w: 4.0, h: 1.8,
    fontSize: 90, bold: true, color: C.INK, charSpacing: -6, align: "left",
  })));
  s.addText("Ramaswamy 得票率\n91% 開票時点・暫定", opts(T({
    x: 8.4, y: 5.1, w: 4.0, h: 0.8,
    fontSize: 12, color: C.MID,
  })));
  s.addShape(pres.shapes.RECTANGLE, opts({
    x: 8.4, y: 6.0, w: 0.5, h: 0.04, fill: { color: C.INK }, line: { type: "none" },
  }));
  s.addText("対抗 Putsch: 17.5%", opts(T({
    x: 8.4, y: 6.1, w: 4.0, h: 0.5,
    fontSize: 13, color: C.INK, bold: true,
  })));

  // フッタ出典
  s.addText("Source: NPR, NBC News (2026-05-05)", opts(T({
    x: 0.7, y: 7.1, w: 12, h: 0.3,
    fontSize: 9, color: C.MID,
  })));
}

// ─────────────────────────────────────────────
// Slide 4: Iran / Hormuz (黒背景の big-stat)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.REV_BG };
  s.addText("02  INTERNATIONAL / IRAN", opts(T({
    x: 0.7, y: 0.6, w: 12, h: 0.4,
    fontSize: 11, color: C.HAIRLINE, charSpacing: 6, bold: true,
  })));
  s.addText("23,000", opts(T({
    x: 0.6, y: 1.6, w: 12, h: 3.6,
    fontSize: 280, bold: true, color: C.REV_TEXT,
    align: "center", charSpacing: -16, valign: "middle",
  })));
  s.addText("87カ国の船員がペルシャ湾で足止め", opts(T({
    x: 0.7, y: 5.5, w: 12, h: 0.7,
    fontSize: 26, bold: true, color: C.REV_TEXT, align: "center",
  })));
  s.addText("トランプ氏は和平交渉進展を理由に「Project Freedom」(米軍の船舶誘導) を一時停止。\nイラン港湾の封鎖は維持。2/28以降、ホルムズ海峡は事実上の閉鎖状態。", opts(T({
    x: 1.7, y: 6.3, w: 10, h: 0.9,
    fontSize: 13, color: C.HAIRLINE, align: "center",
  })));
}

// ─────────────────────────────────────────────
// Slide 5: Mali (two-column)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.BASE };
  s.addText("03  AFRICA / MALI", opts(T({
    x: 0.7, y: 0.6, w: 12, h: 0.4,
    fontSize: 11, color: C.MID, charSpacing: 6, bold: true,
  })));
  s.addText("マリの人権危機、\n武装集団の連携攻撃で急速に悪化", opts(T({
    x: 0.7, y: 1.0, w: 12, h: 1.6,
    fontSize: 36, bold: true, charSpacing: -2,
  })));

  s.addText(
    "Tuareg系のAzawad解放戦線 と アルカイダ系JNIM が連携した 4/25–26 の攻勢で、北部の要衝Kidal が陥落。15年で最大規模。\n\n" +
    "中部 Mopti では JNIM による食料封鎖が続き、Diafarabe村やバマコ周辺で物資不足。 弁護士 Mountaga Tall 氏ら複数の要人が拉致され、安否不明。",
    opts(T({
      x: 0.7, y: 3.0, w: 7.0, h: 4.0,
      fontSize: 14, color: C.MID, valign: "top", paraSpaceAfter: 6,
    }))
  );

  // 右カラム: 影響カード3行
  const card = (i, label, value) => {
    s.addShape(pres.shapes.RECTANGLE, opts({
      x: 8.2, y: 3.0 + i * 1.3, w: 4.4, h: 1.15,
      fill: { color: C.SOFT }, line: { type: "none" },
    }));
    s.addText(label, opts(T({
      x: 8.4, y: 3.1 + i * 1.3, w: 4.0, h: 0.4,
      fontSize: 10, color: C.MID, charSpacing: 4, bold: true,
    })));
    s.addText(value, opts(T({
      x: 8.4, y: 3.45 + i * 1.3, w: 4.0, h: 0.7,
      fontSize: 22, bold: true, color: C.INK,
    })));
  };
  card(0, "影響を受けた児童", "300人 (Mopti)");
  card(1, "医療アクセス断絶", "約2,700人 (Gao)");
  card(2, "拘束/拉致報告", "複数 (要人含む)");

  s.addText("Source: UN News, Al Jazeera, HRW (2026-05-05)", opts(T({
    x: 0.7, y: 7.1, w: 12, h: 0.3,
    fontSize: 9, color: C.MID,
  })));
}

// ─────────────────────────────────────────────
// Slide 6: Pasadena 横領 (大数字)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.BASE };
  s.addText("04  SOCIETY / U.S. LOCAL", opts(T({
    x: 0.7, y: 0.6, w: 12, h: 0.4,
    fontSize: 11, color: C.MID, charSpacing: 6, bold: true,
  })));
  s.addText("$242,500", opts(T({
    x: 0.7, y: 1.4, w: 12, h: 2.6,
    fontSize: 180, bold: true, charSpacing: -10, color: C.INK,
    align: "left", valign: "middle",
  })));
  s.addShape(pres.shapes.RECTANGLE, opts({
    x: 0.7, y: 4.2, w: 0.7, h: 0.06, fill: { color: C.INK }, line: { type: "none" },
  }));
  s.addText("メリーランド州パサデナの地域スポーツクラブ\nPasadena Buccaneers Athletic Club から、\n45歳女性が約24万ドル超を横領した疑いで起訴。", opts(T({
    x: 0.7, y: 4.4, w: 12, h: 1.6,
    fontSize: 22, bold: true, charSpacing: -1,
  })));
  s.addText("地域コミュニティの非営利組織を狙った内部不正のケース。 二重署名・外部監査などのガバナンスの欠如が論点に。", opts(T({
    x: 0.7, y: 6.0, w: 12, h: 0.9,
    fontSize: 13, color: C.MID,
  })));
  s.addText("Source: Eye On Annapolis (2026-05-06)", opts(T({
    x: 0.7, y: 7.1, w: 12, h: 0.3,
    fontSize: 9, color: C.MID,
  })));
}

// ─────────────────────────────────────────────
// Slide 7: CNN trivia (card_grid 3列)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.BASE };
  s.addText("05  DIGEST", opts(T({
    x: 0.7, y: 0.6, w: 12, h: 0.4,
    fontSize: 11, color: C.MID, charSpacing: 6, bold: true,
  })));
  s.addText("今日の小ネタ 3 つ", opts(T({
    x: 0.7, y: 1.0, w: 12, h: 1.0,
    fontSize: 40, bold: true, charSpacing: -2,
  })));
  s.addText("CNN の夕方ダイジェストから、固めの政治ニュースの後で気を緩めるための小話。", opts(T({
    x: 0.7, y: 2.3, w: 12, h: 0.5,
    fontSize: 14, color: C.MID,
  })));
  const cards = [
    { num: "01", title: "海洋ゴミパッチ", body: "太平洋規模のゴミ集積帯の最新観測。スケールと由来の分析が更新。" },
    { num: "02", title: "流星群",       body: "今夜から観測条件が良くなる予報。ピーク日と方角を CNN がまとめ。" },
    { num: "03", title: "秘密のチーズ銀行", body: "欧州の戦略備蓄として知られる地下保管庫。価格安定の隠れた装置。" },
  ];
  const cw = 4.0, gap = 0.3, startX = 0.7;
  cards.forEach((c, i) => {
    const x = startX + i * (cw + gap);
    s.addShape(pres.shapes.RECTANGLE, opts({
      x, y: 3.2, w: cw, h: 3.6, fill: { color: C.SOFT }, line: { type: "none" },
    }));
    s.addText(c.num, opts(T({
      x: x + 0.3, y: 3.4, w: cw - 0.6, h: 0.6,
      fontSize: 28, bold: true, color: C.INK, charSpacing: 4,
    })));
    s.addText(c.title, opts(T({
      x: x + 0.3, y: 4.2, w: cw - 0.6, h: 0.7,
      fontSize: 22, bold: true, color: C.INK,
    })));
    s.addText(c.body, opts(T({
      x: x + 0.3, y: 5.1, w: cw - 0.6, h: 1.4,
      fontSize: 13, color: C.MID, valign: "top",
    })));
  });
  s.addText("Source: CNN (2026-05-05)", opts(T({
    x: 0.7, y: 7.1, w: 12, h: 0.3,
    fontSize: 9, color: C.MID,
  })));
}

// ─────────────────────────────────────────────
// Slide 8: Sources / Closing (黒背景)
// ─────────────────────────────────────────────
{
  const s = pres.addSlide();
  s.background = { color: C.REV_BG };
  s.addText("SOURCES", opts(T({
    x: 0.7, y: 0.7, w: 12, h: 0.4,
    fontSize: 13, color: C.HAIRLINE, charSpacing: 8, bold: true,
  })));
  s.addText("出典 一覧", opts(T({
    x: 0.7, y: 1.2, w: 12, h: 1.0,
    fontSize: 56, bold: true, color: C.REV_TEXT, charSpacing: -3,
  })));
  const sources = [
    "NPR — Ohio/Indiana primary 2026",
    "NPR / CNN / Bloomberg / Al Jazeera — Iran war updates (Strait of Hormuz)",
    "UN News / Al Jazeera / HRW — Mali human rights crisis",
    "Eye On Annapolis — Daily News Brief, May 6",
    "CNN — 5 Things PM (May 5)",
  ];
  sources.forEach((src, i) => {
    s.addText(`${String(i + 1).padStart(2, "0")}  ${src}`, opts(T({
      x: 0.7, y: 3.2 + i * 0.55, w: 12, h: 0.5,
      fontSize: 16, color: C.REV_TEXT,
    })));
  });
  s.addText("生成: Claude Code  /  プリセット: Sumi (モノトーン)  /  フォント: Noto Sans JP", opts(T({
    x: 0.7, y: 7.1, w: 12, h: 0.3,
    fontSize: 10, color: C.HAIRLINE,
  })));
}

pres.writeFile({ fileName: "デッキ_20260506.pptx" }).then((p) => {
  console.log("✔ wrote:", p);
});
