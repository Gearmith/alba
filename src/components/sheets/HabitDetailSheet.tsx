"use client";

import { useId } from "react";
import { Sheet } from "@/components/sheets/Sheet";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { MonthGrid } from "@/components/ui/MonthGrid";
import {
  dateKey,
  formatAmount,
  habitGoalLabel,
  habitValue,
  type AlbaData,
} from "@/lib/alba";
import { setHabitValue } from "@/lib/alba-store";
import { cn } from "@/lib/cn";
import { dateFromKey, longDate, monthTitle } from "@/lib/dates";
import { toneClass, type Habit } from "@/lib/habits";
import {
  RECENT_DAYS,
  habitProgress,
  habitRate,
  habitStreaks,
  monthSummary,
} from "@/lib/stats";
import { closeSheet, openForm } from "@/lib/ui-store";

export function HabitDetailSheet({
  habit,
  data,
  now,
  dayKey,
}: {
  habit: Habit;
  data: AlbaData;
  now: Date;
  dayKey: string | null;
}) {
  const titleId = useId();
  const key = dayKey ?? dateKey(now);
  const date = dateFromKey(key);
  const scheduled = habitProgress(data, habit, date) !== null;
  const value = habitValue(data, key, habit.id);
  const complete = value >= habit.goal;
  const streaks = habitStreaks(data, habit, now);
  const month = monthSummary(date, now, (day) =>
    habitProgress(data, habit, day),
  );
  const digits = formatAmount(value);
  const change = (next: number) => setHabitValue(key, habit.id, next);

  return (
    <Sheet
      labelledBy={titleId}
      className={toneClass(habit.color)}
      onClose={closeSheet}
    >
      <div className="sheet__bar">
        <button
          type="button"
          className="sheet__pill vidrio"
          onClick={() => openForm(habit.id)}
        >
          Editar
        </button>
        <button
          type="button"
          className="sheet__pill sheet__pill--strong vidrio"
          data-autofocus
          onClick={closeSheet}
        >
          Listo
        </button>
      </div>
      <div className="sheet__scroll">
        <div className="detail__head">
          <h2 id={titleId} className="sheet-title">
            {habit.name}
          </h2>
          <p className="detail__date">{longDate(date)}</p>
        </div>

        {!scheduled && (
          <p className="detail__off">Este día no toca. Descansa.</p>
        )}

        {scheduled && habit.type === "count" && (
          <div className="counter">
            <button
              type="button"
              className="counter__button counter__button--minus"
              aria-label="Restar"
              disabled={value <= 0}
              onClick={() => change(value - habit.step)}
            >
              <MinusIcon />
            </button>
            <div className="counter__value" role="status">
              <span
                className={cn(
                  "counter__number",
                  digits.length > 3 && "counter__number--long",
                  digits.length > 5 && "counter__number--longest",
                )}
              >
                {digits}
              </span>
              <span className="counter__goal">de {habitGoalLabel(habit)}</span>
            </div>
            <button
              type="button"
              className="counter__button"
              aria-label="Sumar"
              disabled={complete}
              onClick={() => change(value + habit.step)}
            >
              <PlusIcon />
            </button>
          </div>
        )}

        {scheduled && habit.type !== "count" && (
          <button
            type="button"
            className={cn("mark", complete && "is-complete")}
            aria-pressed={complete}
            onClick={() => change(complete ? 0 : 1)}
          >
            {complete ? "Hecho. Desmarcar" : "Marcar como hecho"}
          </button>
        )}

        <dl className="panel facts">
          <div>
            <dt>Racha actual</dt>
            <dd>{streaks.current}</dd>
          </div>
          <div>
            <dt>Mejor racha</dt>
            <dd>{streaks.best}</dd>
          </div>
          <div>
            <dt>Últimos {RECENT_DAYS} días</dt>
            <dd>{habitRate(data, habit, now)}</dd>
          </div>
        </dl>

        <section className="panel detail__month">
          <h3 className="detail__month-title">{monthTitle(date)}</h3>
          <MonthGrid days={month.days} />
        </section>
      </div>
    </Sheet>
  );
}
