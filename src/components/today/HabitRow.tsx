"use client";

import type { CSSProperties } from "react";
import { CheckIcon, HabitIcon } from "@/components/ui/icons";
import {
  amountWithUnit,
  clampValue,
  formatAmount,
  habitGoalLabel,
  habitValue,
  plural,
  type AlbaData,
} from "@/lib/alba";
import { setHabitValue } from "@/lib/alba-store";
import { cn } from "@/lib/cn";
import { dateFromKey } from "@/lib/dates";
import { toneClass, type Habit } from "@/lib/habits";
import { habitStreaks } from "@/lib/stats";
import { openDetail, showNotice } from "@/lib/ui-store";

/** Tocar la fila abre el detalle; tocar el botón registra. */
export function HabitRow({
  habit,
  data,
  dayKey,
}: {
  habit: Habit;
  data: AlbaData;
  dayKey: string;
}) {
  const value = habitValue(data, dayKey, habit.id);
  const counts = habit.type === "count";
  const complete = value >= habit.goal;

  let detail = `${formatAmount(value)} de ${habitGoalLabel(habit)}`;
  if (!counts) {
    const { current } = habitStreaks(data, habit, dateFromKey(dayKey));
    detail = current
      ? plural(current, "día seguido", "días seguidos")
      : "Sin marcar";
  }

  const record = (next: number, message: string) => {
    setHabitValue(dayKey, habit.id, next);
    showNotice(message, () => setHabitValue(dayKey, habit.id, value));
  };

  const handleAction = () => {
    if (!counts) {
      record(
        complete ? 0 : 1,
        `${habit.name}: ${complete ? "sin marcar" : "hecho"}`,
      );
    } else if (complete) {
      openDetail(habit.id);
    } else {
      const next = clampValue(habit, value + habit.step);
      record(
        next,
        `${habit.name}: ${formatAmount(next)} de ${formatAmount(habit.goal)}`,
      );
    }
  };

  let actionLabel = `Marcar ${habit.name}`;
  if (counts) {
    actionLabel = complete
      ? `${habit.name}, completo. Ver detalle`
      : `Sumar ${amountWithUnit(habit.step, habit)} a ${habit.name}`;
  } else if (complete) {
    actionLabel = `Desmarcar ${habit.name}`;
  }

  return (
    <div className={cn("habit-row", toneClass(habit.color))}>
      <button
        type="button"
        className="habit-row__open"
        aria-label={`Ver ${habit.name}. ${detail}`}
        onClick={() => openDetail(habit.id)}
      >
        <span
          className="habit-ring"
          style={
            {
              "--arc": Math.min(1, value / habit.goal) * 131.95,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
            <circle className="habit-ring__track" cx="24" cy="24" r="21" />
            <circle
              className={cn("habit-ring__arc", value === 0 && "is-empty")}
              cx="24"
              cy="24"
              r="21"
            />
          </svg>
          <HabitIcon name={habit.icon} size={22} />
        </span>
        <span className="habit-row__text">
          <span className="habit-row__name">{habit.name}</span>
          <span className="habit-row__detail">{detail}</span>
        </span>
      </button>
      <button
        type="button"
        className={cn("record", complete && "is-complete")}
        aria-label={actionLabel}
        onClick={handleAction}
      >
        {complete ? <CheckIcon /> : counts ? `+${formatAmount(habit.step)}` : "Marcar"}
      </button>
    </div>
  );
}
