"use client";

import { TriangleAlert } from "lucide-react";
import { useAlba } from "@/lib/alba-store";

/** Aviso visible si no se pudo guardar en el dispositivo. */
export function SaveErrorNotice() {
  const { saveError } = useAlba();
  if (!saveError) return null;

  return (
    <p className="notice notice--danger save-notice" role="alert">
      <TriangleAlert size={18} strokeWidth={2.1} aria-hidden="true" />
      <span>{saveError}</span>
    </p>
  );
}
