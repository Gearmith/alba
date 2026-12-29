"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useModalDialog } from "@/components/habits/useModalDialog";
import {
  COLOR_LABELS,
  HABIT_COLORS,
  HABIT_ICON_NAMES,
  HABIT_ICONS,
  HABIT_TYPES,
  HABIT_TYPE_INFO,
  ICON_LABELS,
  WEEKDAY_LETTERS,
  WEEKDAY_NAMES,
  type Habit,
  type HabitColor,
  type HabitDraft,
  type HabitIconName,
  type HabitType,
} from "@/lib/habits";
import { addHabit, updateHabit } from "@/lib/alba-store";

type HabitFormDialogProps = {
  /** Si viene un hábito, se edita; si no, se crea uno nuevo. */
  habit?: Habit | null;
  onClose: () => void;
};

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** «vaso» → «vasos», «vez» → «veces», «lunes» → «lunes». */
function pluralizeUnit(one: string): string {
  const text = one.trim();
  if (!text) return "";
  if (/z$/i.test(text)) return `${text.slice(0, -1)}ces`;
  if (/[aeiouáéíóú]$/i.test(text)) return `${text}s`;
  if (/[sx]$/i.test(text)) return text;
  return `${text}s`;
}

export function HabitFormDialog({ habit, onClose }: HabitFormDialogProps) {
  const isEdit = Boolean(habit);
  const dialogRef = useModalDialog();
  const nameRef = useRef<HTMLInputElement>(null);
  const goalRef = useRef<HTMLInputElement>(null);
  const stepRef = useRef<HTMLInputElement>(null);
  const daysRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const formId = useId();

  const [name, setName] = useState(habit?.name ?? "");
  const [type, setType] = useState<HabitType>(habit?.type ?? "count");
  const [goal, setGoal] = useState(habit ? String(habit.goal) : "8");
  const [step, setStep] = useState(habit ? String(habit.step) : "1");
  const [unitOne, setUnitOne] = useState(
    habit?.type === "count" ? habit.unitOne : "",
  );
  const [unitMany, setUnitMany] = useState(
    habit?.type === "count" ? habit.unitMany : "",
  );
  const [pluralTouched, setPluralTouched] = useState(isEdit);
  const [color, setColor] = useState<HabitColor>(habit?.color ?? "blue");
  const [icon, setIcon] = useState<HabitIconName>(habit?.icon ?? "droplets");
  const [weekdays, setWeekdays] = useState<number[]>(
    habit?.weekdays ?? ALL_DAYS,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const clearError = (key: string) => {
    setFormError(null);
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const toggleDay = (day: number) => {
    clearError("days");
    setWeekdays((previous) =>
      previous.includes(day)
        ? previous.filter((item) => item !== day)
        : [...previous, day].sort((a, b) => a - b),
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    const trimmedName = name.trim();
    if (!trimmedName) {
      nextErrors.name = "Ponle un nombre al hábito.";
    }

    let goalNumber = 1;
    let stepNumber = 1;
    let one = "vez";
    let many = "veces";

    if (type === "count") {
      goalNumber = Number(goal);
      if (
        !Number.isInteger(goalNumber) ||
        goalNumber < 1 ||
        goalNumber > 9999
      ) {
        nextErrors.goal = "Escribe una meta de 1 a 9999, sin decimales.";
      }
      stepNumber = Number(step);
      if (!Number.isInteger(stepNumber) || stepNumber < 1) {
        nextErrors.step = "Tiene que sumar 1 o más, sin decimales.";
      } else if (!nextErrors.goal && stepNumber > goalNumber) {
        nextErrors.step = "No puede sumar más que la meta.";
      }
      one = unitOne.trim().slice(0, 24) || "vez";
      many = unitMany.trim().slice(0, 24) || pluralizeUnit(one) || "veces";
    }

    const days = [...weekdays].sort((a, b) => a - b);
    if (days.length === 0) {
      nextErrors.days = "Elige al menos un día de la semana.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Revisa los campos marcados antes de guardar.");
      // Llevar el foco al primer campo con problema.
      requestAnimationFrame(() => {
        if (nextErrors.name) nameRef.current?.focus();
        else if (nextErrors.goal) goalRef.current?.focus();
        else if (nextErrors.step) stepRef.current?.focus();
        else if (nextErrors.days) {
          daysRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
        }
      });
      return;
    }

    const draft: HabitDraft = {
      name: trimmedName,
      icon,
      color,
      type,
      goal: type === "count" ? goalNumber : 1,
      step: type === "count" ? stepNumber : 1,
      unitOne: type === "count" ? one : "vez",
      unitMany: type === "count" ? many : "veces",
      weekdays: days,
    };

    const saved = habit ? updateHabit(habit.id, draft) : addHabit(draft);
    if (!saved) {
      setFormError(
        "No se pudo guardar el hábito. Cierra este cuadro y vuelve a intentarlo.",
      );
      return;
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="habit-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {/* Pulsar fuera no cierra: así no se pierde lo escrito sin querer. */}
      <div className="sheet__panel">
        <header className="sheet__head">
          <h2 id={titleId} className="sheet__title">
            {isEdit ? "Editar hábito" : "Nuevo hábito"}
          </h2>
          <button
            type="button"
            className="icon-button icon-button--sm sheet__close"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <X size={20} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </header>

        <form id={formId} className="sheet__form" noValidate onSubmit={handleSubmit}>
          <div className="sheet__body">
            <div className="field">
              <label className="field__label" htmlFor="habit-name">
                Nombre
              </label>
              <input
                ref={nameRef}
                id="habit-name"
                name="habit-name"
                className={cn("input", errors.name && "is-invalid")}
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
                maxLength={40}
                placeholder="Beber agua"
                autoComplete="off"
                enterKeyHint="done"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "habit-name-error" : undefined}
              />
              {errors.name && (
                <p id="habit-name-error" className="field__error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <fieldset className="field">
              <legend className="field__label">¿Qué tipo de hábito es?</legend>
              <div className="choice-grid">
                {HABIT_TYPES.map((option) => {
                  const info = HABIT_TYPE_INFO[option];
                  const OptionIcon = info.Icon;
                  const selected = type === option;
                  return (
                    <label
                      key={option}
                      className={cn("choice", selected && "is-selected")}
                    >
                      <input
                        type="radio"
                        name="habit-type"
                        className="choice__input"
                        value={option}
                        checked={selected}
                        onChange={() => {
                          setType(option);
                          clearError("goal");
                          clearError("step");
                        }}
                      />
                      <span className="choice__icon" aria-hidden="true">
                        <OptionIcon size={19} strokeWidth={2.1} />
                      </span>
                      <span className="choice__text">
                        <span className="choice__title">{info.title}</span>
                        <span className="choice__desc">{info.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {type === "count" && (
              <div className="field-block">
                <div className="field-row">
                  <div className="field">
                    <label className="field__label" htmlFor="habit-goal">
                      Meta diaria
                    </label>
                    <input
                      ref={goalRef}
                      id="habit-goal"
                      name="habit-goal"
                      className={cn("input", errors.goal && "is-invalid")}
                      type="number"
                      inputMode="numeric"
                      autoComplete="off"
                      min={1}
                      max={9999}
                      step={1}
                      value={goal}
                      onChange={(event) => {
                        setGoal(event.target.value);
                        clearError("goal");
                        clearError("step");
                      }}
                      aria-invalid={Boolean(errors.goal)}
                      aria-describedby={
                        errors.goal ? "habit-goal-error" : undefined
                      }
                    />
                    {errors.goal && (
                      <p
                        id="habit-goal-error"
                        className="field__error"
                        role="alert"
                      >
                        {errors.goal}
                      </p>
                    )}
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="habit-step">
                      Cada toque suma
                    </label>
                    <input
                      ref={stepRef}
                      id="habit-step"
                      name="habit-step"
                      className={cn("input", errors.step && "is-invalid")}
                      type="number"
                      inputMode="numeric"
                      autoComplete="off"
                      min={1}
                      max={9999}
                      step={1}
                      value={step}
                      onChange={(event) => {
                        setStep(event.target.value);
                        clearError("step");
                      }}
                      aria-invalid={Boolean(errors.step)}
                      aria-describedby={
                        errors.step ? "habit-step-error" : "habit-step-hint"
                      }
                    />
                    {errors.step ? (
                      <p
                        id="habit-step-error"
                        className="field__error"
                        role="alert"
                      >
                        {errors.step}
                      </p>
                    ) : (
                      <p id="habit-step-hint" className="field__hint">
                        Lo que sube con el botón +.
                      </p>
                    )}
                  </div>
                </div>

                <div className="field-row">
                  <div className="field">
                    <label className="field__label" htmlFor="habit-unit-one">
                      Unidad (para 1)
                    </label>
                    <input
                      id="habit-unit-one"
                      name="habit-unit-one"
                      className="input"
                      type="text"
                      value={unitOne}
                      onChange={(event) => {
                        const next = event.target.value;
                        setUnitOne(next);
                        if (!pluralTouched) setUnitMany(pluralizeUnit(next));
                      }}
                      maxLength={24}
                      placeholder="vaso"
                      autoComplete="off"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="habit-unit-many">
                      Unidad (para varios)
                    </label>
                    <input
                      id="habit-unit-many"
                      name="habit-unit-many"
                      className="input"
                      type="text"
                      value={unitMany}
                      onChange={(event) => {
                        setUnitMany(event.target.value);
                        setPluralTouched(true);
                      }}
                      onBlur={() => {
                        if (!unitMany.trim() && unitOne.trim()) {
                          setUnitMany(pluralizeUnit(unitOne));
                          setPluralTouched(false);
                        }
                      }}
                      maxLength={24}
                      placeholder="vasos"
                      autoComplete="off"
                    />
                  </div>
                </div>
                <p className="field__hint">
                  Si dejas la unidad vacía, contaremos «veces». Ejemplos:
                  vasos, minutos, páginas.
                </p>
              </div>
            )}

            <fieldset className="field">
              <legend className="field__label">Días que toca</legend>
              <div className="day-picks" ref={daysRef}>
                {ALL_DAYS.map((day) => {
                  const active = weekdays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      className={cn("day-pick", active && "is-active")}
                      aria-pressed={active}
                      aria-label={WEEKDAY_NAMES[day]}
                      onClick={() => toggleDay(day)}
                    >
                      {WEEKDAY_LETTERS[day]}
                    </button>
                  );
                })}
              </div>
              {errors.days ? (
                <p className="field__error" role="alert">
                  {errors.days}
                </p>
              ) : (
                <p className="field__hint">
                  Solo aparecerá en «Hoy» esos días.
                </p>
              )}
            </fieldset>

            <fieldset className="field">
              <legend className="field__label">Color</legend>
              <div className="swatches">
                {HABIT_COLORS.map((option) => {
                  const selected = color === option;
                  return (
                    <label
                      key={option}
                      className={cn(
                        "swatch",
                        `tint-${option}`,
                        selected && "is-selected",
                      )}
                    >
                      <input
                        type="radio"
                        name="habit-color"
                        className="choice__input"
                        value={option}
                        checked={selected}
                        onChange={() => setColor(option)}
                      />
                      <span className="swatch__dot" aria-hidden="true">
                        {selected && (
                          <Check size={15} strokeWidth={3} />
                        )}
                      </span>
                      <span className="visually-hidden">
                        {COLOR_LABELS[option]}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className={cn("field", `tint-${color}`)}>
              <legend className="field__label">
                Icono{" "}
                <span className="field__legend-note">
                  · {ICON_LABELS[icon]}
                </span>
              </legend>
              <div className="icon-picks">
                {HABIT_ICON_NAMES.map((option) => {
                  const OptionIcon = HABIT_ICONS[option];
                  const selected = icon === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      className={cn(
                        "icon-pick",
                        selected && "is-selected",
                      )}
                      aria-pressed={selected}
                      aria-label={ICON_LABELS[option]}
                      title={ICON_LABELS[option]}
                      onClick={() => setIcon(option)}
                    >
                      <OptionIcon size={20} strokeWidth={2} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <footer className="sheet__foot">
            {formError && (
              <p className="notice notice--danger" role="alert">
                {formError}
              </p>
            )}
            <div className="sheet__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn--primary">
                {isEdit ? "Guardar cambios" : "Crear hábito"}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </dialog>
  );
}
