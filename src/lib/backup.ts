import { dateKey, parseAlbaData, type AlbaData } from "@/lib/alba";

/** Nombre del archivo: alba-copia-2026-12-26.json */
export function backupFilename(date = new Date()): string {
  return `alba-copia-${dateKey(date)}.json`;
}

/** Copia completa, con cabecera para que se reconozca al importarla. */
export function serializeBackup(data: AlbaData, now = new Date()): string {
  return JSON.stringify(
    {
      app: "alba",
      version: 1,
      exportedAt: now.toISOString(),
      habits: data.habits,
      entries: data.entries,
    },
    null,
    2,
  );
}

export type BackupResult =
  | { ok: true; data: AlbaData; exportedAt: string | null }
  | { ok: false; error: string };

export function parseBackup(text: string): BackupResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error: "Ese archivo no es una copia de Alba: no hemos podido leerlo.",
    };
  }
  return parseAlbaData(raw, { requireApp: true });
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** «4 hábitos y 12 días con registros» (sin punto final). */
export function dataSummaryText(data: AlbaData): string {
  const habits = plural(data.habits.length, "hábito", "hábitos");
  const days = Object.keys(data.entries).length;
  if (days === 0) return `${habits} y sin registros todavía`;
  return `${habits} y ${plural(days, "día", "días")} con registros`;
}

function formatBackupDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const text = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return text;
}

/** «Copia del 26 de diciembre de 2026: 4 hábitos y 12 días con registros.» */
export function backupDescription(
  data: AlbaData,
  exportedAt: string | null,
): string {
  const dateLabel = exportedAt ? formatBackupDate(exportedAt) : "";
  const summary = dataSummaryText(data);
  return dateLabel ? `Copia del ${dateLabel}: ${summary}.` : `La copia tiene ${summary}.`;
}
