"use client";

import { useId, type Ref } from "react";

/** Hasta cinco cifras y dos decimales, con coma o punto. */
const AMOUNT = /^\d{0,5}(?:[.,]\d{0,2})?$/;

/** Contador con − y +. El número también se puede escribir. */
export function Stepper({
  label,
  text,
  invalid,
  describedBy,
  inputRef,
  downLabel,
  upLabel,
  onType,
  onDown,
  onUp,
}: {
  label: string;
  text: string;
  invalid: boolean;
  describedBy?: string;
  inputRef?: Ref<HTMLInputElement>;
  downLabel: string;
  upLabel: string;
  onType: (text: string) => void;
  onDown: () => void;
  onUp: () => void;
}) {
  const id = useId();

  return (
    <div className="form-row">
      <label className="form-row__label" htmlFor={id}>
        {label}
      </label>
      <button
        type="button"
        className="form-row__step"
        aria-label={downLabel}
        onClick={onDown}
      >
        −
      </button>
      <input
        ref={inputRef}
        id={id}
        className="form-row__field form-row__field--number"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={text}
        aria-invalid={invalid}
        aria-describedby={invalid ? describedBy : undefined}
        onChange={(event) => {
          const next = event.target.value.trim();
          if (AMOUNT.test(next)) onType(next);
        }}
      />
      <button
        type="button"
        className="form-row__step"
        aria-label={upLabel}
        onClick={onUp}
      >
        +
      </button>
    </div>
  );
}
