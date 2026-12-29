"use client";

import type { Ref } from "react";
import { Stepper } from "@/components/sheets/Stepper";
import { MAX_AMOUNT, formatAmount, plural, roundAmount } from "@/lib/alba";
import { cn } from "@/lib/cn";
import { UNITS, singularize } from "@/lib/habits";

/** Lo que se escribe en un hábito de contar, tal como está en los campos. */
export type CountDraft = {
  goal: string;
  step: string;
  unitMany: string;
  /** null mientras el singular sale solo del plural. */
  unitOne: string | null;
};

/** «2,5» → 2.5; 0 si está vacío o no es un número. */
export function readAmount(text: string): number {
  const value = Number.parseFloat(text.replace(",", "."));
  return Number.isFinite(value) ? roundAmount(value) : 0;
}

export function readUnit(draft: CountDraft): {
  unitOne: string;
  unitMany: string;
} {
  const unitMany = draft.unitMany.trim();
  if (!unitMany) return { unitOne: "vez", unitMany: "veces" };
  return {
    unitMany,
    unitOne: draft.unitOne?.trim() || singularize(unitMany),
  };
}

/** Unidad, meta y paso. */
export function CountFields({
  draft,
  invalid,
  errorId,
  goalRef,
  suggestAmounts,
  onChange,
}: {
  draft: CountDraft;
  invalid: boolean;
  errorId: string;
  goalRef: Ref<HTMLInputElement>;
  /** Si elegir una unidad frecuente cambia también la meta y el paso. */
  suggestAmounts: boolean;
  onChange: (patch: Partial<CountDraft>, typedAmount?: boolean) => void;
}) {
  const goal = readAmount(draft.goal);
  const step = readAmount(draft.step);
  const jump = step || 1;
  const unit = readUnit(draft);

  const setGoal = (value: number) =>
    onChange(
      { goal: formatAmount(Math.min(MAX_AMOUNT, Math.max(jump, value))) },
      true,
    );
  const setStep = (value: number) =>
    onChange({ step: formatAmount(Math.min(MAX_AMOUNT, value)) }, true);

  return (
    <>
      <div className={cn("panel form-rows", invalid && "is-invalid")}>
        <label className="form-row form-row--gap">
          <span className="form-row__label">Se mide en</span>
          <input
            type="text"
            className="form-row__field"
            value={draft.unitMany}
            maxLength={24}
            placeholder="veces"
            autoComplete="off"
            autoCapitalize="none"
            onChange={(event) =>
              onChange({ unitMany: event.target.value, unitOne: null })
            }
          />
        </label>
        <div className="units" role="group" aria-label="Unidades frecuentes">
          {UNITS.map((item) => (
            <button
              key={item.many}
              type="button"
              className="units__unit"
              aria-pressed={item.many === draft.unitMany.trim()}
              onClick={() =>
                onChange({
                  unitMany: item.many,
                  unitOne: null,
                  ...(suggestAmounts && {
                    goal: formatAmount(item.goal),
                    step: formatAmount(item.step),
                  }),
                })
              }
            >
              {item.many}
            </button>
          ))}
        </div>
        <label className="form-row form-row--gap">
          <span className="form-row__label">En singular</span>
          <input
            type="text"
            className="form-row__field"
            value={draft.unitOne ?? singularize(draft.unitMany)}
            maxLength={24}
            placeholder="vez"
            autoComplete="off"
            autoCapitalize="none"
            onChange={(event) => onChange({ unitOne: event.target.value })}
          />
        </label>
        <Stepper
          label="Meta al día"
          text={draft.goal}
          invalid={invalid && !goal}
          describedBy={errorId}
          inputRef={goalRef}
          downLabel="Bajar la meta"
          upLabel="Subir la meta"
          onType={(text) => onChange({ goal: text }, true)}
          onDown={() => setGoal(goal - jump)}
          onUp={() => setGoal(goal + jump)}
        />
        <Stepper
          label="Cada toque suma"
          text={draft.step}
          invalid={invalid && !step}
          describedBy={errorId}
          downLabel="Bajar lo que suma cada toque"
          upLabel="Subir lo que suma cada toque"
          onType={(text) => onChange({ step: text }, true)}
          onDown={() => setStep(step > 1 ? step - 1 || 1 : jump)}
          onUp={() => setStep(step + 1)}
        />
      </div>
      {invalid && (
        <p id={errorId} className="form__error" role="alert">
          La meta y lo que suma cada toque deben ser mayores que cero.
        </p>
      )}
      {goal > 0 && step > 0 && (
        <p className="form__help">
          Tu meta: {formatAmount(goal)}{" "}
          {goal === 1 ? unit.unitOne : unit.unitMany} al día, en{" "}
          {plural(Math.ceil(roundAmount(goal / step)), "toque", "toques")}.
        </p>
      )}
    </>
  );
}
