"use client";

import { useState } from "react";
import { useBackupImport } from "@/components/settings/useBackupImport";
import { AlertDialog } from "@/components/ui/AlertDialog";
import { reloadData, resetToEmpty, useAlba } from "@/lib/alba-store";

/** Los datos guardados no se pueden leer. Nunca se borran solos. */
export function DataError() {
  const { canReset } = useAlba();
  const { pickFile, importUi } = useBackupImport();
  const [resetting, setResetting] = useState(false);

  return (
    <>
      <div className="sky" aria-hidden="true">
        <div className="sky__layer sky__layer--error" />
        <svg
          className="sky__cloud"
          viewBox="0 0 390 200"
          width="390"
          height="200"
        >
          <circle cx="150" cy="78" r="36" fill="#E9DDBB" />
          <path
            d="M112 138a27 27 0 0 1 4-53.5 41 41 0 0 1 77-9 32 32 0 0 1 45 29 17.5 17.5 0 0 1-4 33.5Z"
            fill="#E4E8F0"
          />
        </svg>
        <div className="sky__ground" />
      </div>
      <div className="data-error">
        <h1 className="data-error__title">No se pudieron abrir tus hábitos</h1>
        <p className="data-error__text">
          {canReset
            ? "Los datos guardados en este navegador están dañados. No se ha borrado nada: recupera tus hábitos desde una copia."
            : "El navegador no deja leer los datos de Alba. Suele pasar en modo privado: abre Alba en una ventana normal, o recupera tus hábitos desde una copia."}
        </p>
        <div className="data-error__actions">
          <button
            type="button"
            className="button button--main"
            onClick={reloadData}
          >
            Reintentar
          </button>
          <button type="button" className="button" onClick={pickFile}>
            Importar copia
          </button>
          {canReset && (
            <button
              type="button"
              className="button button--danger"
              onClick={() => setResetting(true)}
            >
              Empezar de cero
            </button>
          )}
        </div>
      </div>
      {importUi}
      {resetting && (
        <AlertDialog
          title="¿Empezar de cero?"
          text="Se borrarán los datos dañados de este navegador. No se puede deshacer."
          actionLabel="Borrar y empezar"
          danger
          onClose={() => setResetting(false)}
          onAction={resetToEmpty}
        />
      )}
    </>
  );
}
