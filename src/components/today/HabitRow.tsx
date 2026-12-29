import { Check, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { HABIT_ICONS, type Habit } from "@/lib/habits";

type HabitRowProps = {
  habit: Habit;
  value: number;
  onChange: (value: number) => void;
};

export function HabitRow({ habit, value, onChange }: HabitRowProps) {
  const HabitIcon = HABIT_ICONS[habit.icon];
  const isCount = habit.type === "count";
  const complete = value >= habit.goal;
  const percent = Math.min(100, (value / habit.goal) * 100);
  const goalUnits = habit.goal === 1 ? habit.unitOne : habit.unitMany;
  const stepUnits = habit.step === 1 ? habit.unitOne : habit.unitMany;
  const doneText = habit.type === "avoid" ? "Evitado hoy" : "Hecho hoy";
  const doneAria =
    habit.type === "avoid"
      ? `Marcar ${habit.name} como evitado hoy`
      : `Marcar ${habit.name} como hecho`;

  return (
    <li
      className={cn(
        "habit-row",
        `tint-${habit.color}`,
        complete && "is-complete",
      )}
    >
      <span className="habit-icon" aria-hidden="true">
        <HabitIcon size={22} strokeWidth={2} />
      </span>

      <div className="habit-body">
        <p className="habit-name">{habit.name}</p>

        {isCount ? (
          <p className="habit-status">
            <span>
              {value} de {habit.goal} {goalUnits}
            </span>
            {complete && (
              <span className="habit-status__done">
                <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                Hecho
              </span>
            )}
          </p>
        ) : (
          <p className="habit-status">
            {complete ? (
              <span className="habit-status__done">
                <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                {doneText}
              </span>
            ) : (
              <span>Aún sin marcar</span>
            )}
          </p>
        )}

        {isCount && (
          <div className="habit-bar" aria-hidden="true">
            <span
              className="habit-bar__fill"
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
      </div>

      {isCount ? (
        <div
          className="stepper"
          role="group"
          aria-label={`Cantidad de ${habit.name}`}
        >
          <button
            type="button"
            className="stepper__btn"
            onClick={() => onChange(Math.max(0, value - habit.step))}
            disabled={value <= 0}
            aria-label={`Restar ${habit.step} ${stepUnits} a ${habit.name}`}
          >
            <Minus size={16} strokeWidth={2.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="stepper__btn"
            onClick={() =>
              onChange(Math.min(habit.goal, value + habit.step))
            }
            disabled={complete}
            aria-label={`Sumar ${habit.step} ${stepUnits} a ${habit.name}`}
          >
            <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="check-button"
          aria-pressed={complete}
          aria-label={complete ? `Desmarcar ${habit.name}` : doneAria}
          onClick={() => onChange(complete ? 0 : 1)}
        >
          <Check size={22} strokeWidth={3} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}
