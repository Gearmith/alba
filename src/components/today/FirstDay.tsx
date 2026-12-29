"use client";

import { HabitIcon } from "@/components/ui/icons";
import { habitGoalLabel } from "@/lib/alba";
import { addHabit, deleteHabit } from "@/lib/alba-store";
import { toneClass, type HabitDraft } from "@/lib/habits";
import { openForm, showNotice } from "@/lib/ui-store";

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

const IDEAS: HabitDraft[] = [
  {
    name: "Beber agua",
    icon: "droplets",
    color: "blue",
    type: "count",
    goal: 8,
    step: 1,
    unitOne: "vaso",
    unitMany: "vasos",
    weekdays: EVERY_DAY,
  },
  {
    name: "Leer",
    icon: "book-open",
    color: "pink",
    type: "count",
    goal: 20,
    step: 5,
    unitOne: "página",
    unitMany: "páginas",
    weekdays: EVERY_DAY,
  },
  {
    name: "Caminar",
    icon: "footprints",
    color: "green",
    type: "count",
    goal: 30,
    step: 10,
    unitOne: "minuto",
    unitMany: "minutos",
    weekdays: EVERY_DAY,
  },
  {
    name: "Dormir temprano",
    icon: "moon",
    color: "indigo",
    type: "check",
    goal: 1,
    step: 1,
    unitOne: "vez",
    unitMany: "veces",
    weekdays: EVERY_DAY,
  },
];

export function FirstDay() {
  const add = (idea: HabitDraft) => {
    const habit = addHabit(idea);
    if (habit) showNotice(`${habit.name} añadido`, () => deleteHabit(habit.id));
  };

  return (
    <div className="first-day">
      <p className="first-day__lead">
        Elige uno para empezar o crea el tuyo. Cada hábito que cumplas hace
        subir el sol.
      </p>
      <section className="panel panel--list" aria-label="Sugerencias">
        {IDEAS.map((idea) => (
          <div key={idea.name} className={`idea ${toneClass(idea.color)}`}>
            <span className="list-row__icon">
              <HabitIcon name={idea.icon} size={26} />
            </span>
            <div className="habit-row__text">
              <span className="habit-row__name">{idea.name}</span>
              <span className="habit-row__detail">
                {idea.type === "count"
                  ? `${habitGoalLabel(idea)} al día`
                  : "Una vez al día"}
              </span>
            </div>
            <button
              type="button"
              className="record record--small"
              aria-label={`Añadir ${idea.name}`}
              onClick={() => add(idea)}
            >
              Añadir
            </button>
          </div>
        ))}
      </section>
      <button
        type="button"
        className="button button--main"
        onClick={() => openForm()}
      >
        Crear mi propio hábito
      </button>
    </div>
  );
}
