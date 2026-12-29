import { WEEKDAY_LETTERS, WEEKDAY_NAMES, type Habit } from "@/lib/habits";
import {
  addDays,
  dateKey,
  dayStats,
  habitStartKey,
  habitValue,
  weekdayIndex,
  type AlbaData,
} from "@/lib/alba";

/** Días cerrados que miran las medias (de ayer hacia atrás; hoy no cuenta). */
export const RECENT_DAYS = 30;
/** Semanas que enseña el mapa de constancia (incluye la semana actual). */
export const HEATMAP_WEEKS = 12;
const MAX_STREAK_LOOKBACK = 3660; // 10 años

function earliestStartKey(data: AlbaData): string | null {
  if (data.habits.length === 0) return null;
  let earliest = habitStartKey(data.habits[0]);
  for (const habit of data.habits) {
    const key = habitStartKey(habit);
    if (key < earliest) earliest = key;
  }
  return earliest;
}

/* ---------- Medias de los últimos días cerrados ---------- */

export type RangeStats = {
  days: number;
  scheduledDays: number;
  completedDays: number;
  averageRatio: number | null;
  /** true si los hábitos ya existían al empezar la ventana. */
  fullWindow: boolean;
};

export function rangeStats(
  data: AlbaData,
  today: Date,
  days: number = RECENT_DAYS,
): RangeStats {
  let scheduledDays = 0;
  let completedDays = 0;
  let sum = 0;

  for (let i = days; i >= 1; i--) {
    const date = addDays(today, -i);
    const stats = dayStats(data, date);
    if (stats.total === 0) continue;
    scheduledDays++;
    sum += stats.ratio;
    if (stats.done === stats.total) completedDays++;
  }

  const earliest = earliestStartKey(data);
  const windowStartKey = dateKey(addDays(today, -days));

  return {
    days,
    scheduledDays,
    completedDays,
    averageRatio: scheduledDays > 0 ? sum / scheduledDays : null,
    fullWindow: earliest !== null && earliest <= windowStartKey,
  };
}

export function constancySentence(stats: RangeStats): string {
  if (stats.averageRatio === null) {
    return "Todavía no hay días cerrados. En cuanto termine tu primer día, aquí verás tu constancia.";
  }
  const pct = Math.round(
    Math.min(1, Math.max(0, stats.averageRatio)) * 100,
  );
  return `Cumpliste el ${pct} % de lo que te propusiste.`;
}

/* ---------- Por día de la semana ---------- */

export type WeekdayStat = {
  weekday: number;
  letter: string;
  name: string;
  average: number | null;
  days: number;
};

export function weekdayStats(
  data: AlbaData,
  today: Date,
  days: number = RECENT_DAYS,
): WeekdayStat[] {
  const sums = new Array<number>(7).fill(0);
  const counts = new Array<number>(7).fill(0);

  for (let i = days; i >= 1; i--) {
    const date = addDays(today, -i);
    const stats = dayStats(data, date);
    if (stats.total === 0) continue;
    const weekday = weekdayIndex(date);
    sums[weekday] += stats.ratio;
    counts[weekday] += 1;
  }

  return WEEKDAY_LETTERS.map((letter, weekday) => ({
    weekday,
    letter,
    name: WEEKDAY_NAMES[weekday],
    average: counts[weekday] > 0 ? sums[weekday] / counts[weekday] : null,
    days: counts[weekday],
  }));
}

export function weekdayInsight(stats: WeekdayStat[]): string | null {
  let totalDays = 0;
  let weightedSum = 0;

  for (const stat of stats) {
    totalDays += stat.days;
    if (stat.average !== null) weightedSum += stat.average * stat.days;
  }
  if (totalDays < 10) return null;

  const candidates = stats.filter(
    (stat) => stat.average !== null && stat.days >= 2,
  );
  if (candidates.length >= 2) {
    let best = candidates[0];
    let worst = candidates[0];
    for (const stat of candidates) {
      if ((stat.average ?? 0) > (best.average ?? 0)) best = stat;
      if ((stat.average ?? 0) < (worst.average ?? 0)) worst = stat;
    }
    const gap = (best.average ?? 0) - (worst.average ?? 0);
    if (gap >= 0.15) {
      const bestName = best.name.toLocaleLowerCase("es");
      const worstName = worst.name.toLocaleLowerCase("es");
      return `Tu mejor día es el ${bestName}; el que más te cuesta, el ${worstName}.`;
    }
  }

  if (weightedSum / totalDays >= 0.75) {
    return "Te mantienes bastante constante todos los días.";
  }
  return null;
}

/* ---------- Por hábito ---------- */

export type HabitStat = {
  habit: Habit;
  scheduled: number;
  completed: number;
  ratio: number | null;
};

export function habitStats(
  data: AlbaData,
  today: Date,
  days: number = RECENT_DAYS,
): HabitStat[] {
  return data.habits.map((habit) => {
    const start = habitStartKey(habit);
    let scheduled = 0;
    let completed = 0;

    for (let i = days; i >= 1; i--) {
      const date = addDays(today, -i);
      const key = dateKey(date);
      if (key < start) continue;
      if (!habit.weekdays.includes(weekdayIndex(date))) continue;
      scheduled++;
      if (habitValue(data, key, habit.id) >= habit.goal) completed++;
    }

    return {
      habit,
      scheduled,
      completed,
      ratio: scheduled > 0 ? completed / scheduled : null,
    };
  });
}

/* ---------- Mapa de las últimas semanas ---------- */

export type HeatDay = {
  key: string;
  date: Date;
  weekday: number;
  isToday: boolean;
  future: boolean;
  state: "empty" | "rest" | "day";
  ratio: number;
  complete: boolean;
};

export type HeatWeek = {
  days: HeatDay[];
  label: string;
  /** Días ya pasados (o hoy) con algún hábito programado. */
  scheduled: number;
  completed: number;
  partial: number;
};

const SHORT_DATE = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
});

function formatDayMonth(date: Date): string {
  return SHORT_DATE.format(date).replace(".", "");
}

export function heatmapWeeks(
  data: AlbaData,
  today: Date,
  weeks: number = HEATMAP_WEEKS,
): HeatWeek[] {
  const todayKey = dateKey(today);
  const earliest = earliestStartKey(data);
  const currentMonday = addDays(today, -weekdayIndex(today));
  const result: HeatWeek[] = [];

  for (let w = weeks - 1; w >= 0; w--) {
    const monday = addDays(currentMonday, -w * 7);
    const days: HeatDay[] = [];
    let scheduled = 0;
    let completed = 0;
    let partial = 0;

    for (let offset = 0; offset < 7; offset++) {
      const date = addDays(monday, offset);
      const key = dateKey(date);
      const future = key > todayKey;
      const isToday = key === todayKey;

      let state: HeatDay["state"] = "empty";
      let ratio = 0;
      let complete = false;

      if (!future && earliest !== null && key >= earliest) {
        const stats = dayStats(data, date);
        if (stats.total === 0) {
          state = "rest";
        } else {
          state = "day";
          ratio = stats.ratio;
          complete = stats.done === stats.total;
          scheduled++;
          if (complete) completed++;
          else if (ratio > 0) partial++;
        }
      }

      days.push({
        key,
        date,
        weekday: weekdayIndex(date),
        isToday,
        future,
        state,
        ratio,
        complete,
      });
    }

    const sunday = addDays(monday, 6);
    result.push({
      days,
      label: `Semana del ${formatDayMonth(monday)} al ${formatDayMonth(sunday)}`,
      scheduled,
      completed,
      partial,
    });
  }

  return result;
}

/* ---------- Mejor racha ---------- */

export function bestStreak(data: AlbaData, today: Date): number {
  const earliest = earliestStartKey(data);
  if (earliest === null) return 0;

  let run = 0;
  let best = 0;

  for (let i = 0; i <= MAX_STREAK_LOOKBACK; i++) {
    const date = addDays(today, -i);
    const key = dateKey(date);
    if (key < earliest) break;

    const stats = dayStats(data, date);
    if (stats.total === 0) continue; // descanso: ni suma ni corta
    if (stats.done === stats.total) {
      run++;
      if (run > best) best = run;
      continue;
    }
    if (i === 0) continue; // hoy aún sin terminar no corta la racha
    run = 0;
  }

  return best;
}
