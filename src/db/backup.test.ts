import { describe, expect, it } from "vitest";
import { BACKUP_VERSION, isBackupBundle, isNewerBackup } from "./backup";

const valid = () => ({
  app: "whisper_gym",
  version: BACKUP_VERSION,
  exportedAt: "2026-12-14T00:00:00.000Z",
  exercises: [{ id: 1, name: "ベンチプレス", category: "胸", isBodyweight: 0, createdAt: "2026-07-01T00:00:00" }],
  aliases: [{ id: 1, exerciseId: 1, alias: "ベンチ" }],
  sets: [
    { id: 1, exerciseId: 1, weightKg: 60, reps: 10, performedAt: "2026-07-11T19:45:00", rawText: null, createdAt: "2026-07-11T19:45:00" },
    { id: 2, exerciseId: 1, weightKg: null, reps: 12, performedAt: "2026-07-11T19:50:00", rawText: "懸垂12回", createdAt: "2026-07-11T19:50:00" }
  ]
});

describe("isBackupBundle", () => {
  it("書き出したままの形を受け付ける", () => {
    expect(isBackupBundle(valid())).toBe(true);
  });

  it("別アプリ・壊れた値を弾く", () => {
    expect(isBackupBundle(null)).toBe(false);
    expect(isBackupBundle({ ...valid(), app: "other" })).toBe(false);
    expect(isBackupBundle({ ...valid(), sets: "x" })).toBe(false);
  });

  it("このアプリより新しい版のバックアップを弾き、新しい版だと分かる", () => {
    const newer = { ...valid(), version: BACKUP_VERSION + 1 };
    expect(isBackupBundle(newer)).toBe(false);
    expect(isNewerBackup(newer)).toBe(true);
    expect(isNewerBackup(valid())).toBe(false);
  });

  it("必須項目が欠けた行を含むファイルを弾く", () => {
    const b1 = valid();
    b1.sets.push({ id: 3, exerciseId: 1, weightKg: 60, performedAt: "2026-07-11T20:00:00" } as never);
    expect(isBackupBundle(b1)).toBe(false);
    const b2 = valid();
    b2.exercises.push({ id: "2", name: "スクワット" } as never);
    expect(isBackupBundle(b2)).toBe(false);
    const b3 = valid();
    b3.aliases.push({ id: 2, alias: "スクワ" } as never);
    expect(isBackupBundle(b3)).toBe(false);
  });
});
