import { describe, expect, it } from "vitest";
import { buildCsv, csvCell } from "./csv";

describe("csvCell", () => {
  it("区切り文字を含まない値はそのまま", () => {
    expect(csvCell("ベンチプレス")).toBe("ベンチプレス");
  });

  it("カンマ・引用符・改行を含む値を囲む", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("1行目\n2行目")).toBe('"1行目\n2行目"');
  });

  it("CR だけを含む値も囲む(行区切りの CRLF と混ざらないように)", () => {
    expect(csvCell("1行目\r2行目")).toBe('"1行目\r2行目"');
  });
});

describe("buildCsv", () => {
  it("見出しと記録を CRLF でつなぐ", () => {
    const csv = buildCsv(
      [{ id: 1, exerciseId: 1, weightKg: null, reps: 12, performedAt: "2026-07-11T19:50:00", rawText: "懸垂、12回", createdAt: "" }],
      new Map([[1, "懸垂"]])
    );
    expect(csv).toBe("日付時刻,種目,重量kg,回数,原文\r\n2026-07-11T19:50:00,懸垂,,12,懸垂、12回");
  });
});
