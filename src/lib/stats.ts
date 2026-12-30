import { WEEKDAY_LETTERS, type Habit } from "@/lib/habits";
import {
  addDays,
  dateKey,
  dayStats,
  habitStartKey,
  habitValue,
  isScheduled,
  weekdayIndex,
  type AlbaData,
} from "@/lib/alba";
import { weekdayPlural } from "@/lib/dates";
import { habitOn } from "@/lib/habit-history";

/** Días cerrados que mira el porcentaje de cada hábito (hoy no cuenta). */
export const RECENT_DAYS = 30;
/** Días cerrados que comparan los días de la semana. */
const WEEKDAY_WINDOW = 75;
/** Con menos días cerrados, comparar días de la semana no dice nada. */
const MIN_DAYS_TO_COMPARE = 10;
const MAX_STREAK_LOOKBACK = 3660; // 10 años

/** Avance de un día: null si ese día no tocaba nada. */
export type Progress = { ratio: number; complete: boolean } | null;

export function earliestStartKey(data: AlbaData): string | null {
  let earliest: string | null = null;
  for (const habit of data.habits) {
    const key = habitStartKey(habit);
    if (earliest === null || key < earliest) earliest = key;
  }
  return earliest;
}

export function dayProgress(data: AlbaData, date: Date): Progress {
  const stats = dayStats(data, date);
  if (stats.total === 0) return null;
  return { ratio: stats.ratio, complete: stats.done === stats.total };
}

export function habitProgress(
  data: AlbaData,
  habit: Habit,
  date: Date,
): Progress {
  if (!isScheduled(habit, date)) return null;
  const key = dateKey(date);
  const value = habitValue(data, key, habit.id);
  const { goal } = habitOn(habit, key);
  return { ratio: Math.min(1, value / goal), complete: value >= goal };
}

/** true si ya terminó algún día con hábitos. */
export function hasHistory(data: AlbaData, today: Date): boolean {
  const earliest = earliestStartKey(data);
  if (earliest === null) return false;
  for (let i = 1; i <= MAX_STREAK_LOOKBACK; i++) {
    const date = addDays(today, -i);
    if (dateKey(date) < earliest) return false;
    if (dayStats(data, date).total > 0) return true;
  }
  return false;
}

/* ---------- Rachas ---------- */

export type Streaks = { current: number; best: number };

/**
 * Racha hasta `from` y mejor racha. Los días en que no toca nada ni suman ni
 * cortan, y el propio día `from` tampoco corta si aún está a medias.
 */
function streaks(
  from: Date,
  startKey: string | null,
  progress: (date: Date) => Progress,
): Streaks {
  if (startKey === null) return { current: 0, best: 0 };
  let run = 0;
  let best = 0;
  let current: number | null = null;

  for (let i = 0; i <= MAX_STREAK_LOOKBACK; i++) {
    const date = addDays(from, -i);
    if (dateKey(date) < startKey) break;
    const day = progress(date);
    if (day === null) continue;
    if (day.complete) {
      run++;
      best = Math.max(best, run);
    } else if (i > 0) {
      current ??= run;
      run = 0;
    }
  }
  return { current: current ?? run, best };
}

export function totalStreaks(data: AlbaData, today: Date): Streaks {
  return streaks(today, earliestStartKey(data), (date) =>
    dayProgress(data, date),
  );
}

export function habitStreaks(
  data: AlbaData,
  habit: Habit,
  from: Date,
): Streaks {
  return streaks(from, habitStartKey(habit), (date) =>
    habitProgress(data, habit, date),
  );
}

/* ---------- Por hábito ---------- */

/**
 * «90%» de los últimos 30 días cerrados. Si no tocó ninguno, «Nuevo» o, cuando
 * ya existía antes (por una pausa), «Sin días».
 */
export function habitRate(data: AlbaData, habit: Habit, today: Date): string {
  let scheduled = 0;
  let completed = 0;
  for (let i = 1; i <= RECENT_DAYS; i++) {
    const day = habitProgress(data, habit, addDays(today, -i));
    if (day === null) continue;
    scheduled++;
    if (day.complete) completed++;
  }
  if (scheduled === 0) {
    const windowStart = dateKey(addDays(today, -RECENT_DAYS));
    return habitStartKey(habit) >= windowStart ? "Nuevo" : "Sin días";
  }
  return `${Math.round((completed / scheduled) * 100)}%`;
}

/* ---------- Por día de la semana ---------- */

export type WeekdayStat = {
  weekday: number;
  letter: string;
  /** Media de 0 a 100, o null si aún no hay días. */
  percent: number | null;
  days: number;
};

export function weekdayStats(data: AlbaData, today: Date): WeekdayStat[] {
  const sums = new Array<number>(7).fill(0);
  const counts = new Array<number>(7).fill(0);
  for (let i = 1; i <= WEEKDAY_WINDOW; i++) {
    const date = addDays(today, -i);
    const day = dayProgress(data, date);
    if (day === null) continue;
    sums[weekdayIndex(date)] += day.ratio;
    counts[weekdayIndex(date)]++;
  }
  return WEEKDAY_LETTERS.map((letter, weekday) => ({
    weekday,
    letter,
    percent:
      counts[weekday] > 0
        ? Math.round((sums[weekday] / counts[weekday]) * 100)
        : null,
    days: counts[weekday],
  }));
}

export function weekdaySentence(stats: WeekdayStat[]): string {
  const known = stats.filter(
    (stat): stat is WeekdayStat & { percent: number } => stat.percent !== null,
  );
  const days = known.reduce((sum, stat) => sum + stat.days, 0);
  if (days < MIN_DAYS_TO_COMPARE || known.length < 2) {
    return "Aún no hay suficientes días para comparar";
  }
  const best = known.reduce((a, b) => (b.percent > a.percent ? b : a));
  const worst = known.reduce((a, b) => (b.percent < a.percent ? b : a));
  if (best.percent === worst.percent) return "Todos los días te van igual.";
  return `Los ${weekdayPlural(best.weekday)} te van mejor. Los ${weekdayPlural(worst.weekday)} cuestan más.`;
}

/* ---------- Mes ---------- */

export type MonthDay = {
  key: string;
  date: Date;
  progress: Progress;
};

export type MonthSummary = {
  days: MonthDay[];
  complete: number;
  counted: number;
};

/** Días del mes de `month`. Los que aún no llegan van sin avance. */
export function monthSummary(
  month: Date,
  today: Date,
  progress: (date: Date) => Progress,
): MonthSummary {
  const todayKey = dateKey(today);
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days: MonthDay[] = [];
  let complete = 0;
  let counted = 0;
  for (let n = 1; n <= total; n++) {
    const date = new Date(month.getFullYear(), month.getMonth(), n, 12);
    const key = dateKey(date);
    const day = key > todayKey ? null : progress(date);
    if (day) {
      counted++;
      if (day.complete) complete++;
    }
    days.push({ key, date, progress: day });
  }
  return { days, complete, counted };
}
