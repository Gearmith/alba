"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Download, Upload } from "lucide-react";
import {
  backupDescription,
  backupFilename,
  dataSummaryText,
  parseBackup,
  serializeBackup,
} from "@/lib/backup";
import { replaceData, useAlba } from "@/lib/alba-store";
import type { AlbaData } from "@/lib/alba";
import { ConfirmDialog } from "@/components/habits/ConfirmDialog";

type PendingImport = {
  data: AlbaData;
  description: string;
};

export function DataSettings() {
  const store = useAlba();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingImport | null>(null);

  const ready = store.status === "ready";
  const loading = store.status === "loading";

  const handleExport = () => {
    setError(null);
    setNotice(null);
    if (!ready) return;
    try {
      const blob = new Blob([serializeBackup(store.data)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = backupFilename();
      link.rel = "noopener";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      setNotice(
        "Copia preparada. Si el navegador te pregunta dónde guardarla, elige un sitio que encuentres luego.",
      );
    } catch {
      setError(
        "No se pudo preparar la copia. Inténtalo desde otro navegador o vuelve a probar.",
      );
    }
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setNotice(null);
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Ese archivo es demasiado grande para ser una copia de Alba.");
      return;
    }

    let text: string;
    try {
      text = await file.text();
    } catch {
      setError("No se pudo leer el archivo. Inténtalo otra vez.");
      return;
    }

    const parsed = parseBackup(text);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setPending({
      data: parsed.data,
      description: backupDescription(parsed.data, parsed.exportedAt),
    });
  };

  const summary = (() => {
    if (ready) return `Ahora mismo: ${dataSummaryText(store.data)}.`;
    if (store.status === "error") {
      return "No podemos leer los datos guardados en este dispositivo. Puedes intentar importar una copia.";
    }
    return "Cargando tus datos…";
  })();

  return (
    <section
      className="glass card settings-card"
      aria-labelledby="ajustes-datos"
      id="datos"
    >
      <h2 id="ajustes-datos" className="card__title">
        Tus datos
      </h2>
      <p className="card__text">
        Alba guarda tus hábitos y registros solo en este dispositivo, en este
        navegador. No se envían a ningún servidor. Si cambias de móvil o
        quieres una copia de seguridad, exporta tus datos.
      </p>

      <div className="data-actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={handleExport}
          disabled={!ready}
        >
          <Download size={18} strokeWidth={2.1} aria-hidden="true" />
          Exportar copia
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => fileRef.current?.click()}
          disabled={loading}
        >
          <Upload size={18} strokeWidth={2.1} aria-hidden="true" />
          Importar copia
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFile}
        />
      </div>

      {error && (
        <p className="notice notice--danger" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="notice notice--ok" role="status" aria-live="polite">
          {notice}
        </p>
      )}

      <p className="card__foot">{summary}</p>

      {pending && (
        <ConfirmDialog
          title="¿Reemplazar tus datos?"
          text={`${pending.description} Se sustituirán los datos guardados en este dispositivo por los de la copia.`}
          confirmLabel="Importar copia"
          tone="primary"
          onClose={() => setPending(null)}
          onConfirm={() => {
            replaceData(pending.data);
            setPending(null);
            setError(null);
            setNotice(
              "Copia importada. Ya puedes ver tus hábitos en «Hoy».",
            );
          }}
        />
      )}
    </section>
  );
}
