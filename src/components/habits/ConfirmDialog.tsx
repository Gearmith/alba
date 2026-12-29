"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/cn";
import { useModalDialog } from "@/components/habits/useModalDialog";

type ConfirmDialogProps = {
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * Diálogo de confirmación para acciones que no se pueden deshacer.
 * El foco empieza en «Cancelar» y Escape o pulsar fuera también cierran.
 */
export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  cancelLabel = "Cancelar",
  tone = "danger",
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialogRef = useModalDialog();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="habit-dialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet__panel sheet__panel--compact">
        <h2 id={titleId} className="sheet__title">
          {title}
        </h2>
        <p id={textId} className="confirm__text">
          {text}
        </p>
        <div className="sheet__actions">
          <button
            ref={cancelRef}
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={cn(
              "btn",
              tone === "danger" ? "btn--danger" : "btn--primary",
            )}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
