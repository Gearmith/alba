"use client";

import { useEffect, useRef } from "react";

/**
 * Abre un <dialog> nativo como modal y, al cerrarlo, devuelve el foco
 * al botón que lo abrió (si sigue en la página).
 */
export function useModalDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
      if (opener && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  return dialogRef;
}
