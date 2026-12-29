"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertDialog } from "@/components/ui/AlertDialog";
import type { AlbaData } from "@/lib/alba";
import { replaceData } from "@/lib/alba-store";
import { backupDescription, parseBackup } from "@/lib/backup";
import { showNotice } from "@/lib/ui-store";

const MAX_BYTES = 5 * 1024 * 1024;

type Pending =
  | { ok: true; data: AlbaData; description: string }
  | { ok: false };

/** Elegir una copia, comprobarla y confirmar antes de sustituir los datos. */
export function useBackupImport() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const pickFile = () => fileRef.current?.click();
  const close = () => setPending(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    let text = "";
    try {
      if (file.size <= MAX_BYTES) text = await file.text();
    } catch {
      // Un archivo ilegible se trata igual que uno que no es una copia.
    }
    const parsed = parseBackup(text);
    setPending(
      parsed.ok
        ? {
            ok: true,
            data: parsed.data,
            description: backupDescription(parsed.data, parsed.exportedAt),
          }
        : { ok: false },
    );
  };

  const importUi = (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleFile}
      />
      {pending?.ok === true && (
        <AlertDialog
          title="¿Reemplazar tus datos?"
          text={`${pending.description} Sustituirá lo que hay ahora en este dispositivo.`}
          actionLabel="Importar copia"
          onClose={close}
          onAction={() => {
            const saved = replaceData(pending.data);
            close();
            if (saved) showNotice("Copia importada");
          }}
        />
      )}
      {pending?.ok === false && (
        <AlertDialog
          title="Este archivo no es una copia de Alba"
          text="Elige el archivo que exportaste desde Ajustes. Tus hábitos actuales no cambiaron."
          actionLabel="Elegir otro archivo"
          onClose={close}
          onAction={() => {
            close();
            pickFile();
          }}
        />
      )}
    </>
  );

  return { pickFile, importUi };
}
