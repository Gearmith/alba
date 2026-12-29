"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { DownIcon, HabitIcon, UpIcon } from "@/components/ui/icons";
import { moveHabit } from "@/lib/alba-store";
import { toneClass, type Habit } from "@/lib/habits";

/** Filas con flechas para cambiar el orden de los hábitos. */
export function HabitSorter({ habits }: { habits: Habit[] }) {
  const [message, setMessage] = useState("");

  const move = (
    button: HTMLButtonElement,
    habit: Habit,
    index: number,
    offset: -1 | 1,
  ) => {
    const position = index + offset;
    if (position < 0 || position >= habits.length) return;
    flushSync(() => {
      moveHabit(habit.id, offset);
      setMessage(`${habit.name}, puesto ${position + 1} de ${habits.length}`);
    });
    // Al cambiar de sitio, la fila puede perder el foco del teclado.
    button.focus({ preventScroll: true });
  };

  return (
    <>
      {habits.map((habit, index) => (
        <div key={habit.id} className={`sort-row ${toneClass(habit.color)}`}>
          <span className="list-row__icon">
            <HabitIcon name={habit.icon} />
          </span>
          <span className="list-row__name">{habit.name}</span>
          <button
            type="button"
            className="sort-row__move"
            aria-label={`Subir ${habit.name}`}
            aria-disabled={index === 0}
            onClick={(event) => move(event.currentTarget, habit, index, -1)}
          >
            <UpIcon />
          </button>
          <button
            type="button"
            className="sort-row__move"
            aria-label={`Bajar ${habit.name}`}
            aria-disabled={index === habits.length - 1}
            onClick={(event) => move(event.currentTarget, habit, index, 1)}
          >
            <DownIcon />
          </button>
        </div>
      ))}
      <p className="visually-hidden" role="status">
        {message}
      </p>
    </>
  );
}
