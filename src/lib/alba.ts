import { habitOn, isOnBreak } from "@/lib/habit-history";
import { HABIT_ICON_NAMES } from "@/lib/habit-icons";
import {
  HABIT_COLORS,
  HABIT_TYPES,
  type Habit,
  type HabitBreak,
  type HabitColor,
  type HabitIconName,
  type HabitRule,
  type HabitType,
  type PastRule,
} from "@/lib/habits";

export const DATA_KEY = "alba-data";
export const DATA_VERSION = 1 as const;

/** Lo máximo que admiten la meta y el paso. */
export const MAX_AMOUNT = 99999;

const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

export type AlbaData = {
  version: 1;
  habits: Habit[];
  entries: Record<string, Record<string, number>>;
};

export function createEmptyData(): AlbaData {
  return { version: 1, habits: [], entries: {} };
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `h-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ---------- Fechas (siempre en hora local del dispositivo) ---------- */

/** «2026-12-26» a partir de la fecha local. */
export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** 0 = lunes … 6 = domingo */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** Suma días manteniendo la fecha local (a mediodía para evitar cambios de hora). */
export function addDays(date: Date, days: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
    12,
  );
}

/* ---------- Hábitos y registros ---------- */

export function habitStartKey(habit: Habit): string {
  const created = new Date(habit.createdAt);
  return Number.isNaN(created.getTime()) ? "0000-00-00" : dateKey(created);
}

/** Si ese día tocaba: ya existía, no estaba en pausa y era uno de sus días. */
export function isScheduled(habit: Habit, date: Date): boolean {
  const key = dateKey(date);
  return (
    habitStartKey(habit) <= key &&
    !isOnBreak(habit, key) &&
    habitOn(habit, key).weekdays.includes(weekdayIndex(date))
  );
}

/**
 * Hábitos que tocan ese día, con la meta que tenían entonces. Para mirar días
 * posteriores a `date`, usar el hábito de `data.habits`.
 */
export function habitsForDate(data: AlbaData, date: Date): Habit[] {
  const key = dateKey(date);
  return data.habits
    .filter((habit) => isScheduled(habit, date))
    .map((habit) => habitOn(habit, key));
}

export function habitValue(
  data: AlbaData,
  key: string,
  habitId: string,
): number {
  return data.entries[key]?.[habitId] ?? 0;
}

/** Deja dos decimales, los que admite el formulario. */
export function roundAmount(value: number): number {
  return Math.round(value * 100) / 100;
}

export function clampValue(habit: Habit, value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(habit.goal, Math.max(0, roundAmount(value)));
}

export function isComplete(habit: Habit, value: number): boolean {
  return value >= habit.goal;
}

export type DayStats = { total: number; done: number; ratio: number };

export function dayStats(data: AlbaData, date: Date): DayStats {
  const habits = habitsForDate(data, date);
  if (habits.length === 0) return { total: 0, done: 0, ratio: 0 };

  const key = dateKey(date);
  let done = 0;
  let sum = 0;
  for (const habit of habits) {
    const value = habitValue(data, key, habit.id);
    if (value >= habit.goal) done++;
    sum += Math.min(1, value / habit.goal);
  }
  return { total: habits.length, done, ratio: sum / habits.length };
}

/* ---------- Textos ---------- */

/** «1 día», «3 días» */
export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** 0.5 → «0,5» */
export function formatAmount(value: number): string {
  return String(roundAmount(value)).replace(".", ",");
}

/** «1 vaso», «2,5 km» */
export function amountWithUnit(
  value: number,
  habit: Pick<Habit, "unitOne" | "unitMany">,
): string {
  return `${formatAmount(value)} ${value === 1 ? habit.unitOne : habit.unitMany}`;
}

/** «8 vasos», «Una vez» o «Evitar» */
export function habitGoalLabel(
  habit: Pick<Habit, "type" | "goal" | "unitOne" | "unitMany">,
): string {
  if (habit.type === "count") {
    return amountWithUnit(habit.goal, habit);
  }
  return habit.type === "avoid" ? "Evitar" : "Una vez";
}

/* ---------- Validación y carga ---------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

/** Meta o paso guardado; null si no sirve. */
function asAmount(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const amount = roundAmount(value);
  return amount > 0 && amount <= MAX_AMOUNT ? amount : null;
}

function isHabitColor(value: unknown): value is HabitColor {
  return (
    typeof value === "string" &&
    (HABIT_COLORS as readonly string[]).includes(value)
  );
}

function isHabitIcon(value: unknown): value is HabitIconName {
  return (
    typeof value === "string" &&
    (HABIT_ICON_NAMES as readonly string[]).includes(value)
  );
}

function isHabitType(value: unknown): value is HabitType {
  return (
    typeof value === "string" &&
    (HABIT_TYPES as readonly string[]).includes(value)
  );
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function isDateKey(value: unknown): value is string {
  return typeof value === "string" && DATE_KEY.test(value);
}

/** Tipo, meta, unidad y días guardados; null si la meta no sirve. */
function parseRule(
  item: Record<string, unknown>,
  type: HabitType,
): HabitRule | null {
  const picked = new Set<number>(
    Array.isArray(item.weekdays)
      ? item.weekdays.filter((day) => ALL_WEEKDAYS.includes(day))
      : [],
  );
  const weekdays =
    picked.size > 0 ? [...picked].sort((a, b) => a - b) : [...ALL_WEEKDAYS];

  if (type !== "count") {
    return { type, goal: 1, step: 1, unitOne: "vez", unitMany: "veces", weekdays };
  }
  const goal = asAmount(item.goal);
  if (goal === null) return null;
  const unitOne = asText(item.unitOne).slice(0, 24) || "vez";
  return {
    type,
    goal,
    step: asAmount(item.step) ?? 1,
    unitOne,
    unitMany:
      asText(item.unitMany).slice(0, 24) ||
      (unitOne === "vez" ? "veces" : `${unitOne}s`),
    weekdays,
  };
}

/** Reglas anteriores. Las que no se entienden se ignoran. */
function parsePast(raw: unknown): PastRule[] {
  if (!Array.isArray(raw)) return [];
  const byDate = new Map<string, PastRule>();
  for (const item of raw) {
    if (!isRecord(item) || !isDateKey(item.until) || !isHabitType(item.type)) {
      continue;
    }
    const rule = parseRule(item, item.type);
    if (rule) byDate.set(item.until, { ...rule, until: item.until });
  }
  return [...byDate.values()].sort((a, b) => (a.until < b.until ? -1 : 1));
}

/** Pausas. Las que no se entienden se ignoran. */
function parseBreaks(raw: unknown): HabitBreak[] {
  if (!Array.isArray(raw)) return [];
  const breaks: HabitBreak[] = [];
  for (const item of raw) {
    if (!isRecord(item) || !isDateKey(item.from)) continue;
    const { from, to } = item;
    if (to === null || (isDateKey(to) && from < to)) breaks.push({ from, to });
  }
  return breaks.sort((a, b) => (a.from < b.from ? -1 : 1));
}

export type ParseResult =
  | { ok: true; data: AlbaData; exportedAt: string | null }
  | { ok: false; error: string };

export function parseAlbaData(
  raw: unknown,
  options: { requireApp?: boolean } = {},
): ParseResult {
  if (!isRecord(raw)) {
    return {
      ok: false,
      error: "El archivo no tiene el formato de una copia de Alba.",
    };
  }
  if (raw.app !== undefined && raw.app !== "alba") {
    return { ok: false, error: "Ese archivo no es una copia de Alba." };
  }
  if (options.requireApp && raw.app !== "alba") {
    return { ok: false, error: "Ese archivo no es una copia de Alba." };
  }
  if (raw.version !== DATA_VERSION) {
    return {
      ok: false,
      error: "La copia es de otra versión de Alba que esta app no sabe leer.",
    };
  }
  if (!Array.isArray(raw.habits)) {
    return { ok: false, error: "A la copia le faltan los hábitos." };
  }
  if (raw.habits.length > 200) {
    return { ok: false, error: "La copia tiene demasiados hábitos." };
  }

  const habits: Habit[] = [];
  const ids = new Set<string>();

  for (const item of raw.habits) {
    if (!isRecord(item)) {
      return {
        ok: false,
        error: "La copia tiene un hábito con datos incompletos.",
      };
    }

    const id = asText(item.id);
    if (!id || id.length > 64 || ids.has(id)) {
      return {
        ok: false,
        error: "La copia tiene un hábito con un identificador repetido o vacío.",
      };
    }

    const name = asText(item.name);
    if (!name || name.length > 80) {
      return {
        ok: false,
        error: "La copia tiene un hábito sin nombre o con un nombre demasiado largo.",
      };
    }

    if (!isHabitType(item.type)) {
      return {
        ok: false,
        error: `El hábito «${name}» tiene un tipo que Alba no conoce.`,
      };
    }
    const rule = parseRule(item, item.type);
    if (!rule) {
      return { ok: false, error: `La meta de «${name}» no es válida.` };
    }

    const color: HabitColor = isHabitColor(item.color) ? item.color : "blue";
    const icon: HabitIconName = isHabitIcon(item.icon)
      ? item.icon
      : "droplets";

    const rawCreatedAt = asText(item.createdAt);
    const createdDate = new Date(rawCreatedAt);
    const createdAt =
      rawCreatedAt && !Number.isNaN(createdDate.getTime())
        ? createdDate.toISOString()
        : new Date().toISOString();

    const past = parsePast(item.past);
    const breaks = parseBreaks(item.breaks);
    // Un archivado sin pausa abierta seguiría saliendo en Hoy.
    const archived =
      item.archived === true && breaks.some(({ to }) => to === null);

    ids.add(id);
    habits.push({
      id,
      name,
      icon,
      color,
      ...rule,
      createdAt,
      ...(past.length > 0 && { past }),
      ...(breaks.length > 0 && { breaks }),
      ...(archived && { archived }),
    });
  }

  const rawEntries = raw.entries;
  if (rawEntries !== undefined && !isRecord(rawEntries)) {
    return {
      ok: false,
      error: "La copia tiene registros con un formato que Alba no entiende.",
    };
  }

  const entries: Record<string, Record<string, number>> = {};
  if (isRecord(rawEntries)) {
    const habitById = new Map(habits.map((habit) => [habit.id, habit] as const));
    const dateKeys = Object.keys(rawEntries);
    if (dateKeys.length > 20000) {
      return { ok: false, error: "La copia tiene demasiados días registrados." };
    }

    for (const key of dateKeys) {
      if (!DATE_KEY.test(key)) continue;
      const rawDay = rawEntries[key];
      if (!isRecord(rawDay)) continue;

      const day: Record<string, number> = {};
      for (const [habitId, rawValue] of Object.entries(rawDay)) {
        const habit = habitById.get(habitId);
        if (!habit || typeof rawValue !== "number" || !Number.isFinite(rawValue)) {
          continue;
        }
        const value = clampValue(habitOn(habit, key), rawValue);
        if (value > 0) day[habitId] = value;
      }
      if (Object.keys(day).length > 0) entries[key] = day;
    }
  }

  let exportedAt: string | null = null;
  if (typeof raw.exportedAt === "string") {
    const exportedDate = new Date(raw.exportedAt);
    if (!Number.isNaN(exportedDate.getTime())) {
      exportedAt = exportedDate.toISOString();
    }
  }

  return {
    ok: true,
    data: { version: DATA_VERSION, habits, entries },
    exportedAt,
  };
}

export type LoadResult =
  | { ok: true; data: AlbaData; isNew: boolean }
  | { ok: false; error: string; canReset: boolean };

export function loadStoredData(
  storage?: Pick<Storage, "getItem">,
): LoadResult {
  let text: string | null;
  try {
    if (storage) {
      text = storage.getItem(DATA_KEY);
    } else if (typeof window !== "undefined") {
      text = window.localStorage.getItem(DATA_KEY);
    } else {
      return { ok: true, data: createEmptyData(), isNew: true };
    }
  } catch {
    return {
      ok: false,
      error:
        "Este navegador no permite guardar datos en el dispositivo (puede estar en modo privado o tener el almacenamiento bloqueado).",
      canReset: false,
    };
  }

  if (text === null) {
    return { ok: true, data: createEmptyData(), isNew: true };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error:
        "No pudimos leer tus datos guardados porque están dañados. No se ha borrado nada.",
      canReset: true,
    };
  }

  const parsed = parseAlbaData(raw);
  if (!parsed.ok) {
    return {
      ok: false,
      error:
        "No pudimos leer tus datos guardados porque tienen un formato que Alba no entiende. No se ha borrado nada.",
      canReset: true,
    };
  }

  return { ok: true, data: parsed.data, isNew: false };
}

/** Datos que se guardan en el dispositivo y que también viajan en la copia. */
export function serializeData(data: AlbaData): string {
  return JSON.stringify({
    version: DATA_VERSION,
    habits: data.habits,
    entries: data.entries,
  });
}
