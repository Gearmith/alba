import {
  HABIT_COLORS,
  HABIT_ICON_NAMES,
  HABIT_TYPES,
  WEEKDAY_LETTERS,
  WEEKDAY_NAMES,
  type Habit,
  type HabitColor,
  type HabitIconName,
  type HabitType,
} from "@/lib/habits";

export const DATA_KEY = "alba-data";
export const DATA_VERSION = 1 as const;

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

export function lowerFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toLocaleLowerCase("es") + text.slice(1);
}

/* ---------- Hábitos y registros ---------- */

export function habitStartKey(habit: Habit): string {
  const created = new Date(habit.createdAt);
  return Number.isNaN(created.getTime()) ? "0000-00-00" : dateKey(created);
}

/** Hábitos que tocan ese día y ya existían (no salen antes de crearse). */
export function habitsForDate(data: AlbaData, date: Date): Habit[] {
  const weekday = weekdayIndex(date);
  const key = dateKey(date);
  return data.habits.filter(
    (habit) =>
      habit.weekdays.includes(weekday) && habitStartKey(habit) <= key,
  );
}

export function habitValue(
  data: AlbaData,
  key: string,
  habitId: string,
): number {
  return data.entries[key]?.[habitId] ?? 0;
}

export function clampValue(habit: Habit, value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(habit.goal, Math.max(0, Math.floor(value)));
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

/* ---------- Frase del día ---------- */

export function joinWithY(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

export function buildPendingSentence(
  data: AlbaData,
  date: Date,
  habits: Habit[],
): string {
  const key = dateKey(date);
  const countParts: Array<{ text: string; plural: boolean }> = [];
  const otherNames: string[] = [];

  for (const habit of habits) {
    const value = habitValue(data, key, habit.id);
    if (value >= habit.goal) continue;

    if (habit.type === "count") {
      const remaining = habit.goal - value;
      const unit = remaining === 1 ? habit.unitOne : habit.unitMany;
      countParts.push({
        text: `${remaining} ${unit} para ${lowerFirst(habit.name)}`,
        plural: remaining !== 1,
      });
    } else {
      otherNames.push(lowerFirst(habit.name));
    }
  }

  if (countParts.length === 0 && otherNames.length === 0) {
    return "Has completado todos tus hábitos de hoy.";
  }

  const pieces: string[] = [];
  if (countParts.length > 0) {
    const verb = countParts.some((part) => part.plural)
      ? "Te faltan"
      : "Te falta";
    pieces.push(
      `${verb} ${joinWithY(countParts.map((part) => part.text))}.`,
    );
  }
  if (otherNames.length > 0) {
    const verb = countParts.length > 0 ? "También te falta" : "Te falta";
    pieces.push(`${verb} ${joinWithY(otherNames)}.`);
  }
  return pieces.join(" ");
}

export type TodayMessage = {
  total: number;
  done: number;
  ratio: number;
  title: string;
  sentence: string;
};

export function todayMessage(data: AlbaData, date: Date): TodayMessage {
  const habits = habitsForDate(data, date);
  const key = dateKey(date);
  const total = habits.length;
  const done = habits.filter(
    (habit) => habitValue(data, key, habit.id) >= habit.goal,
  ).length;
  const ratio =
    total === 0
      ? 0
      : habits.reduce(
          (sum, habit) =>
            sum + Math.min(1, habitValue(data, key, habit.id) / habit.goal),
          0,
        ) / total;

  const title =
    total > 0 && done === total
      ? "Día completo"
      : `${done} de ${total} ${total === 1 ? "hábito hecho" : "hábitos hechos"}`;

  return { total, done, ratio, title, sentence: buildPendingSentence(data, date, habits) };
}

/* ---------- Semana y racha ---------- */

export type WeekDay = {
  key: string;
  letter: string;
  name: string;
  date: Date;
  ratio: number;
  hasHabits: boolean;
  isToday: boolean;
  isFuture: boolean;
};

export type WeekSummary = {
  days: WeekDay[];
  streak: number;
};

export function computeStreak(data: AlbaData, today: Date): number {
  if (data.habits.length === 0) return 0;

  const startKeys = data.habits.map(habitStartKey).sort();
  const earliest = startKeys[0] ?? "0000-00-00";
  const todayKey = dateKey(today);

  // Si hoy toca y aún no está completo, la racha se cuenta hasta ayer.
  let day = addDays(today, 0);
  const todayStats = dayStats(data, day);
  const todayPending =
    todayStats.total > 0 && todayStats.done < todayStats.total;
  if (todayPending) day = addDays(day, -1);

  let streak = 0;
  for (let i = 0; i < 730; i++) {
    const key = dateKey(day);
    if (key < earliest || key > todayKey) break;
    const stats = dayStats(data, day);
    if (stats.total === 0) {
      // Día de descanso: ni suma ni corta la racha.
      day = addDays(day, -1);
      continue;
    }
    if (stats.done === stats.total) {
      streak++;
      day = addDays(day, -1);
      continue;
    }
    break;
  }
  return streak;
}

export function weekSummary(data: AlbaData, today: Date): WeekSummary {
  const todayKey = dateKey(today);
  const monday = addDays(today, -weekdayIndex(today));
  const days: WeekDay[] = [];

  for (let i = 0; i < 7; i++) {
    const date = addDays(monday, i);
    const key = dateKey(date);
    const stats = dayStats(data, date);
    const isFuture = key > todayKey;
    days.push({
      key,
      letter: WEEKDAY_LETTERS[i],
      name: WEEKDAY_NAMES[i],
      date,
      ratio: isFuture ? 0 : stats.ratio,
      hasHabits: stats.total > 0,
      isToday: key === todayKey,
      isFuture,
    });
  }

  return { days, streak: computeStreak(data, today) };
}

/* ---------- Textos para Ajustes ---------- */

export function scheduleLabel(weekdays: number[]): string {
  const sorted = [...weekdays].sort((a, b) => a - b);
  if (sorted.length === 7) return "Todos los días";
  if (sorted.length === 5 && sorted.every((day, index) => day === index)) {
    return "Entre semana";
  }
  if (sorted.length === 2 && sorted[0] === 5 && sorted[1] === 6) {
    return "Fines de semana";
  }
  return sorted.map((day) => WEEKDAY_NAMES[day] ?? "?").join(", ");
}

export function habitGoalLabel(habit: Habit): string {
  if (habit.type === "count") {
    const unit = habit.goal === 1 ? habit.unitOne : habit.unitMany;
    return `${habit.goal} ${unit} al día`;
  }
  if (habit.type === "check") return "Hecho o no hecho";
  return "Evitar";
}

export function habitMeta(habit: Habit): string {
  return `${habitGoalLabel(habit)} · ${scheduleLabel(habit.weekdays)}`;
}

/* ---------- Ejemplos (para rellenar la primera vez) ---------- */

export function buildExampleHabits(): Habit[] {
  const createdAt = new Date().toISOString();
  return [
    {
      id: "ejemplo-agua",
      name: "Beber agua",
      icon: "droplets",
      color: "blue",
      type: "count",
      goal: 8,
      step: 1,
      unitOne: "vaso",
      unitMany: "vasos",
      weekdays: [...ALL_WEEKDAYS],
      createdAt,
    },
    {
      id: "ejemplo-ejercicio",
      name: "Hacer ejercicio",
      icon: "dumbbell",
      color: "orange",
      type: "count",
      goal: 30,
      step: 5,
      unitOne: "minuto",
      unitMany: "minutos",
      weekdays: [...ALL_WEEKDAYS],
      createdAt,
    },
    {
      id: "ejemplo-concentracion",
      name: "Concentrarme",
      icon: "focus",
      color: "indigo",
      type: "count",
      goal: 25,
      step: 5,
      unitOne: "minuto",
      unitMany: "minutos",
      weekdays: [...ALL_WEEKDAYS],
      createdAt,
    },
    {
      id: "ejemplo-nofumar",
      name: "No fumar",
      icon: "cigarette-off",
      color: "green",
      type: "avoid",
      goal: 1,
      step: 1,
      unitOne: "vez",
      unitMany: "veces",
      weekdays: [...ALL_WEEKDAYS],
      createdAt,
    },
  ];
}

/* ---------- Validación y carga ---------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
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
    const type = item.type;

    let goal = 1;
    let step = 1;
    let unitOne = "vez";
    let unitMany = "veces";

    if (type === "count") {
      const rawGoal = item.goal;
      if (
        typeof rawGoal !== "number" ||
        !Number.isInteger(rawGoal) ||
        rawGoal < 1 ||
        rawGoal > 9999
      ) {
        return { ok: false, error: `La meta de «${name}» no es válida.` };
      }
      goal = rawGoal;
      step =
        typeof item.step === "number" &&
        Number.isInteger(item.step) &&
        item.step >= 1 &&
        item.step <= goal
          ? item.step
          : 1;
      unitOne = asText(item.unitOne).slice(0, 24) || "vez";
      unitMany =
        asText(item.unitMany).slice(0, 24) ||
        (unitOne === "vez" ? "veces" : `${unitOne}s`);
    }

    const color: HabitColor = isHabitColor(item.color) ? item.color : "blue";
    const icon: HabitIconName = isHabitIcon(item.icon)
      ? item.icon
      : "droplets";

    let weekdays = [...ALL_WEEKDAYS];
    if (Array.isArray(item.weekdays)) {
      const picked = new Set<number>();
      for (const day of item.weekdays) {
        if (
          typeof day === "number" &&
          Number.isInteger(day) &&
          day >= 0 &&
          day <= 6
        ) {
          picked.add(day);
        }
      }
      if (picked.size > 0) {
        weekdays = [...picked].sort((a, b) => a - b);
      }
    }

    const rawCreatedAt = asText(item.createdAt);
    const createdDate = new Date(rawCreatedAt);
    const createdAt =
      rawCreatedAt && !Number.isNaN(createdDate.getTime())
        ? createdDate.toISOString()
        : new Date().toISOString();

    ids.add(id);
    habits.push({
      id,
      name,
      icon,
      color,
      type,
      goal,
      step,
      unitOne,
      unitMany,
      weekdays,
      createdAt,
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
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
      const rawDay = rawEntries[key];
      if (!isRecord(rawDay)) continue;

      const day: Record<string, number> = {};
      for (const [habitId, rawValue] of Object.entries(rawDay)) {
        const habit = habitById.get(habitId);
        if (!habit || typeof rawValue !== "number" || !Number.isFinite(rawValue)) {
          continue;
        }
        const value = clampValue(habit, rawValue);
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
