"use client";

import { useId } from "react";
import { useModalDialog } from "@/components/ui/useModalDialog";
import { cn } from "@/lib/cn";

/** Alerta centrada: una acción y «Cancelar», que recibe el foco al abrir. */
export function AlertDialog({
  title,
  text,
  actionLabel,
  danger = false,
  onAction,
  onClose,
}: {
  title: string;
  text: string;
  actionLabel: string;
  danger?: boolean;
  onAction: () => void;
  onClose: () => void;
}) {
  const dialogRef = useModalDialog();
  const titleId = useId();
  const textId = useId();

  return (
    <dialog
      ref={dialogRef}
      className="alert"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className="alert__title">
        {title}
      </h2>
      <p id={textId} className="alert__text">
        {text}
      </p>
      <div className="alert__actions">
        <button
          type="button"
          className={cn("button", danger ? "button--danger" : "button--main")}
          onClick={onAction}
        >
          {actionLabel}
        </button>
        <button
          type="button"
          className="button button--quiet"
          data-autofocus
          onClick={onClose}
        >
          Cancelar
        </button>
      </div>
    </dialog>
  );
}
