"use client";

import type { ReactNode } from "react";
import { useModalDialog } from "@/components/ui/useModalDialog";
import { cn } from "@/lib/cn";

/** Hoja modal: sube desde abajo en el móvil y va centrada en escritorio. */
export function Sheet({
  labelledBy,
  className,
  onClose,
  closeOnBackdrop = true,
  children,
}: {
  labelledBy: string;
  className?: string;
  onClose: () => void;
  closeOnBackdrop?: boolean;
  children: ReactNode;
}) {
  const dialogRef = useModalDialog();

  return (
    <dialog
      ref={dialogRef}
      className={cn("sheet", className)}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Un toque en el fondo llega al propio <dialog>, no a su contenido.
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet__inner">{children}</div>
    </dialog>
  );
}
