// バックアップ束(F8)の型と検証。Dexie に依存しない純粋な関数だけを置く(単体テスト用)
import type { Exercise, ExerciseAlias, WorkoutSet } from "./db";

/**
 * バックアップ用の全データ束(F8)。id をそのまま含めて出力し、
 * インポート時に同じ id で復元することで sets → exercises の参照を保つ。
 */
export interface BackupBundle {
  app: "whisper_gym";
  version: number;
  exportedAt: string;
  exercises: Exercise[];
  aliases: ExerciseAlias[];
  sets: WorkoutSet[];
}

export const BACKUP_VERSION = 1;

type Row = Record<string, unknown>;

const isRow = (v: unknown): v is Row => typeof v === "object" && v !== null;
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function isExerciseRow(v: unknown): boolean {
  return isRow(v) && isNum(v.id) && typeof v.name === "string";
}

function isAliasRow(v: unknown): boolean {
  return isRow(v) && isNum(v.id) && isNum(v.exerciseId) && typeof v.alias === "string";
}

function isSetRow(v: unknown): boolean {
  return (
    isRow(v) &&
    isNum(v.id) &&
    isNum(v.exerciseId) &&
    isNum(v.reps) &&
    typeof v.performedAt === "string" &&
    (v.weightKg === null || isNum(v.weightKg))
  );
}

/** Whisper Gym のバックアップだが、このアプリより新しい版で書き出されたものか */
export function isNewerBackup(value: unknown): boolean {
  return isRow(value) && value.app === "whisper_gym" && isNum(value.version) && value.version > BACKUP_VERSION;
}

/**
 * unknown を BackupBundle として検証する(壊れたファイル・別アプリの JSON・新しい版の形式を弾く)。
 * 復元は既存データを消してから入れ直すため、各行の必須項目まで確かめてから受け付ける。
 */
export function isBackupBundle(value: unknown): value is BackupBundle {
  if (!isRow(value)) return false;
  return (
    value.app === "whisper_gym" &&
    isNum(value.version) &&
    value.version >= 1 &&
    value.version <= BACKUP_VERSION &&
    Array.isArray(value.exercises) &&
    Array.isArray(value.aliases) &&
    Array.isArray(value.sets) &&
    value.exercises.every(isExerciseRow) &&
    value.aliases.every(isAliasRow) &&
    value.sets.every(isSetRow)
  );
}
