import type { Habit, HabitBreak, HabitRule, PastRule } from "@/lib/habits";

/**
 * Cada cambio de un hábito vale desde su fecha. La regla de hoy vive en el
 * propio hábito; las anteriores, en `past`. Las fechas son «AAAA-MM-DD» en hora
 * local y se comparan como texto.
 */

export function ruleOf(habit: HabitRule): HabitRule {
  const { type, goal, step, unitOne, unitMany, weekdays } = habit;
  return { type, goal, step, unitOne, unitMany, weekdays };
}

/** El hábito tal como era ese día: su meta, su tipo y sus días de entonces. */
export function habitOn(habit: Habit, key: string): Habit {
  const rule = habit.past?.find((past) => key < past.until);
  return rule ? { ...habit, ...ruleOf(rule) } : habit;
}

/** Cambiar solo el paso no afecta a los días anteriores. */
export function sameRule(a: HabitRule, b: HabitRule): boolean {
  return (
    a.type === b.type &&
    a.goal === b.goal &&
    a.unitOne === b.unitOne &&
    a.unitMany === b.unitMany &&
    a.weekdays.join() === b.weekdays.join()
  );
}

/**
 * Reglas anteriores después de cambiar `before` por `next` hoy. `startKey` es
 * el primer día con algo que conservar.
 */
export function pastAfterChange(
  before: Habit,
  next: HabitRule,
  todayKey: string,
  startKey: string,
): PastRule[] | undefined {
  const all = before.past ?? [];
  const past = all.filter(({ until }) => until < todayKey);
  // Solo cuenta la regla con la que empezó el día, no los cambios intermedios.
  // Al viajar, la fecha local puede retroceder: `until` puede ser posterior.
  const atDayStart = all.find(({ until }) => until >= todayKey) ?? before;
  if (startKey < todayKey && !sameRule(atDayStart, next)) {
    past.push({ ...ruleOf(atDayStart), until: todayKey });
  }
  return past.length > 0 ? past : undefined;
}

/* ---------- Pausas ---------- */

export function isOnBreak(habit: Habit, key: string): boolean {
  return (
    habit.breaks?.some(
      ({ from, to }) => key >= from && (to === null || key < to),
    ) ?? false
  );
}

/** La pausa sin fecha de vuelta, si la hay. Un archivado siempre tiene una. */
export function openBreak(habit: Habit): HabitBreak | undefined {
  return habit.breaks?.find(({ to }) => to === null);
}

export function breaksAfterPause(habit: Habit, from: string): HabitBreak[] {
  const breaks = habit.breaks ?? [];
  return openBreak(habit) ? breaks : [...breaks, { from, to: null }];
}

/** Cierra la pausa hoy. Si no llegó a durar un día, no queda rastro. */
export function breaksAfterResume(
  habit: Habit,
  todayKey: string,
): HabitBreak[] | undefined {
  const breaks = (habit.breaks ?? [])
    .map(({ from, to }) => ({ from, to: to ?? todayKey }))
    .filter(({ from, to }) => from < to);
  return breaks.length > 0 ? breaks : undefined;
}
