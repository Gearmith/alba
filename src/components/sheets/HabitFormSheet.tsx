"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  CountFields,
  readAmount,
  readUnit,
  type CountDraft,
} from "@/components/sheets/CountFields";
import { IconPicker } from "@/components/sheets/IconPicker";
import { Sheet } from "@/components/sheets/Sheet";
import { ChevronIcon, CloseIcon, HabitIcon } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/Segmented";
import { formatAmount, plural } from "@/lib/alba";
import {
  addHabit,
  deleteHabit,
  restoreHabit,
  updateHabit,
  useAlba,
} from "@/lib/alba-store";
import { cn } from "@/lib/cn";
import { sameRule } from "@/lib/habit-history";
import { HABIT_ICONS } from "@/lib/habit-icons";
import {
  COLOR_LABELS,
  HABIT_COLORS,
  HABIT_TYPES,
  HABIT_TYPE_INFO,
  WEEKDAY_LETTERS,
  WEEKDAY_NAMES,
  iconForName,
  plainText,
  singularize,
  toneClass,
  type Habit,
  type HabitColor,
  type HabitDraft,
  type HabitIconName,
  type HabitType,
} from "@/lib/habits";
import { closeSheet, showNotice } from "@/lib/ui-store";

const TYPE_OPTIONS = HABIT_TYPES.map((value) => ({
  value,
  label: HABIT_TYPE_INFO[value].title,
}));

const NEW_COUNT: CountDraft = {
  goal: "30",
  step: "5",
  unitMany: "minutos",
  unitOne: null,
};

type FormDraft = {
  name: string;
  /** null mientras el icono sale del nombre. */
  icon: HabitIconName | null;
  color: HabitColor;
  type: HabitType;
  weekdays: number[];
  count: CountDraft;
};

function newDraft(habitCount: number): FormDraft {
  return {
    name: "",
    icon: null,
    color: HABIT_COLORS[habitCount % HABIT_COLORS.length],
    type: "count",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    count: NEW_COUNT,
  };
}

function draftFrom(habit: Habit): FormDraft {
  const { name, icon, color, type, weekdays, unitOne, unitMany } = habit;
  return {
    name,
    icon,
    color,
    type,
    weekdays,
    count:
      type === "count"
        ? {
            goal: formatAmount(habit.goal),
            step: formatAmount(habit.step),
            unitMany,
            unitOne: unitOne === singularize(unitMany) ? null : unitOne,
          }
        : NEW_COUNT,
  };
}

export function HabitFormSheet({ habit }: { habit: Habit | null }) {
  const { habits } = useAlba().data;
  const titleId = useId();
  const nameNoteId = useId();
  const countErrorId = useId();
  const daysErrorId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const goalRef = useRef<HTMLInputElement>(null);
  const daysRef = useRef<HTMLDivElement>(null);
  const iconRowRef = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<FormDraft>(() =>
    habit ? draftFrom(habit) : newDraft(habits.length),
  );
  const [touched, setTouched] = useState(false);
  const [amountsTouched, setAmountsTouched] = useState(false);
  /** Los errores se muestran desde el primer intento de guardar. */
  const [attempted, setAttempted] = useState(false);
  const [pickingIcon, setPickingIcon] = useState(false);

  const change = (patch: Partial<FormDraft>) => {
    setTouched(true);
    setDraft((previous) => ({ ...previous, ...patch }));
  };

  const icon = draft.icon ?? iconForName(draft.name);
  const name = draft.name.trim();
  const goal = readAmount(draft.count.goal);
  const step = readAmount(draft.count.step);
  const badName = !name;
  const badCount = draft.type === "count" && (!goal || !step);
  const badDays = draft.weekdays.length === 0;
  const repeated =
    !badName &&
    habits.some(
      (item) =>
        item.id !== habit?.id && plainText(item.name) === plainText(name),
    );
  const nameInvalid = attempted && badName;

  // Al volver de los iconos, el foco regresa a la fila que los abrió.
  const wasPicking = useRef(false);
  useEffect(() => {
    if (wasPicking.current && !pickingIcon) iconRowRef.current?.focus();
    wasPicking.current = pickingIcon;
  }, [pickingIcon]);

  const toggleDay = (day: number) =>
    change({
      weekdays: draft.weekdays.includes(day)
        ? draft.weekdays.filter((item) => item !== day)
        : [...draft.weekdays, day].sort((a, b) => a - b),
    });

  const next: HabitDraft = {
    name,
    icon,
    color: draft.color,
    type: draft.type,
    weekdays: draft.weekdays,
    ...(draft.type === "count"
      ? { goal: goal ?? 0, step: step ?? 0, ...readUnit(draft.count) }
      : { goal: 1, step: 1, unitOne: "vez", unitMany: "veces" }),
  };
  const ruleChanged =
    habit !== null && !badCount && !badDays && !sameRule(habit, next);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (badName || badCount || badDays) {
      setAttempted(true);
      if (badName) nameRef.current?.focus();
      else if (badCount) goalRef.current?.focus();
      else daysRef.current?.querySelector("button")?.focus();
      return;
    }
    const saved = habit ? updateHabit(habit.id, next) : addHabit(next);
    if (!saved) return;
    closeSheet();
    showNotice(habit ? "Cambios guardados" : "Hábito creado");
  };

  const handleDelete = () => {
    if (!habit) return;
    const removed = deleteHabit(habit.id);
    closeSheet();
    if (removed) {
      showNotice(`${habit.name} se borró`, () => restoreHabit(removed));
    }
  };

  const dayCount = draft.weekdays.length;
  let daysText = `${plural(dayCount, "día", "días")} por semana`;
  if (dayCount === 7) daysText = "Todos";
  if (dayCount === 0) daysText = "Ninguno";

  return (
    <Sheet
      labelledBy={titleId}
      className={toneClass(draft.color)}
      onClose={pickingIcon ? () => setPickingIcon(false) : closeSheet}
      closeOnBackdrop={!touched && !pickingIcon}
    >
      {pickingIcon && (
        <IconPicker
          titleId={titleId}
          icon={icon}
          onBack={() => setPickingIcon(false)}
          onPick={(next) => {
            change({ icon: next });
            setPickingIcon(false);
          }}
        />
      )}
      <form
        className="form"
        hidden={pickingIcon}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="sheet__bar sheet__bar--form">
          <button
            type="button"
            className="sheet__close vidrio"
            aria-label="Cancelar"
            onClick={closeSheet}
          >
            <CloseIcon />
          </button>
          <h2
            id={pickingIcon ? undefined : titleId}
            className="sheet__heading"
          >
            {habit ? "Editar hábito" : "Nuevo hábito"}
          </h2>
        </div>

        <div className="sheet__scroll sheet__scroll--form">
          <div className={cn("panel name-field", nameInvalid && "is-invalid")}>
            <button
              type="button"
              className="name-field__icon"
              aria-label="Cambiar icono"
              onClick={() => setPickingIcon(true)}
            >
              <HabitIcon name={icon} size={26} />
            </button>
            <label className="name-field__label">
              Nombre
              <input
                ref={nameRef}
                type="text"
                className="name-field__input"
                value={draft.name}
                maxLength={40}
                placeholder="Leer, caminar, meditar"
                autoComplete="off"
                enterKeyHint="done"
                data-autofocus={habit ? undefined : ""}
                aria-invalid={nameInvalid}
                aria-describedby={
                  nameInvalid || repeated ? nameNoteId : undefined
                }
                onChange={(event) => change({ name: event.target.value })}
              />
            </label>
          </div>
          {nameInvalid && (
            <p id={nameNoteId} className="form__error" role="alert">
              Escribe un nombre para el hábito.
            </p>
          )}
          {repeated && (
            <p id={nameNoteId} className="form__help" role="status">
              Ya tienes otro con este nombre. Puedes{" "}
              {habit ? "guardarlo" : "crearlo"} igual.
            </p>
          )}

          <div className="panel look">
            <button
              ref={iconRowRef}
              type="button"
              className="look__icon"
              onClick={() => setPickingIcon(true)}
            >
              <span className="look__label">Icono</span>
              <span className="look__value">{HABIT_ICONS[icon].label}</span>
              <ChevronIcon />
            </button>
            <div className="look__color">
              <span className="look__label">Color</span>
              <span className="look__value">{COLOR_LABELS[draft.color]}</span>
            </div>
            <div className="colors" role="group" aria-label="Color">
              {HABIT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={cn("colors__color", toneClass(color))}
                  aria-pressed={draft.color === color}
                  aria-label={COLOR_LABELS[color]}
                  onClick={() => change({ color })}
                >
                  <span />
                </button>
              ))}
            </div>
          </div>

          <Segmented
            label="Tipo de hábito"
            options={TYPE_OPTIONS}
            value={draft.type}
            onChange={(type: HabitType) => change({ type })}
          />
          <p className="form__help">{HABIT_TYPE_INFO[draft.type].help}</p>

          {draft.type === "count" && (
            <CountFields
              draft={draft.count}
              invalid={attempted && badCount}
              errorId={countErrorId}
              goalRef={goalRef}
              suggestAmounts={!habit && !amountsTouched}
              onChange={(patch, typedAmount) => {
                if (typedAmount) setAmountsTouched(true);
                change({ count: { ...draft.count, ...patch } });
              }}
            />
          )}

          <div
            className={cn("panel days", attempted && badDays && "is-invalid")}
          >
            <div className="days__head">
              <span>Días</span>
              <span className="days__summary">{daysText}</span>
            </div>
            <div
              ref={daysRef}
              className="days__grid"
              role="group"
              aria-label="Días de la semana"
              aria-describedby={
                attempted && badDays ? daysErrorId : undefined
              }
            >
              {WEEKDAY_LETTERS.map((letter, day) => (
                <button
                  key={letter}
                  type="button"
                  className="days__day"
                  aria-pressed={draft.weekdays.includes(day)}
                  aria-label={WEEKDAY_NAMES[day]}
                  onClick={() => toggleDay(day)}
                >
                  <span>{letter}</span>
                </button>
              ))}
            </div>
          </div>
          {attempted && badDays && (
            <p id={daysErrorId} className="form__error" role="alert">
              Elige al menos un día.
            </p>
          )}

          {ruleChanged && (
            <p className="form__help" role="status">
              Vale desde hoy. Los días anteriores se quedan como estaban.
            </p>
          )}

          {habit && (
            <>
              <button
                type="button"
                className="button button--danger"
                onClick={handleDelete}
              >
                Borrar hábito
              </button>
              <p className="form__help">
                Borrar quita también su historial. Para conservarlo, archívalo
                desde su detalle.
              </p>
            </>
          )}
        </div>

        <div className="form__foot">
          <button type="submit" className="button button--main">
            {habit ? "Guardar cambios" : "Crear hábito"}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
