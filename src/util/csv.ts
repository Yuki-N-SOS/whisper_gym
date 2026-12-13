// 記録の CSV 書き出し(純粋な関数。単体テスト用に画面から切り出した)
import type { WorkoutSet } from "../db/db";

/** CSV の1セルをエスケープ(カンマ・引用符・改行(CR を含む)を含む値を安全にする) */
export function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildCsv(sets: WorkoutSet[], nameById: Map<number, string>): string {
  const header = ["日付時刻", "種目", "重量kg", "回数", "原文"];
  const rows = sets.map((s) =>
    [
      s.performedAt,
      nameById.get(s.exerciseId) ?? "?",
      s.weightKg !== null ? String(s.weightKg) : "",
      String(s.reps),
      s.rawText ?? ""
    ]
      .map(csvCell)
      .join(",")
  );
  return [header.join(","), ...rows].join("\r\n");
}
