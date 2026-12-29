"use client";

import { retrySave, useAlba } from "@/lib/alba-store";
import { hideNotice, showNotice, useUi } from "@/lib/ui-store";

/** Avisos. Se van solos, salvo el de «no se guardó», que manda sobre todos. */
export function NoticeRegion() {
  const { notice } = useUi();
  const { saveError } = useAlba();

  const text = saveError ?? notice?.text;
  const action = saveError
    ? {
        label: "Reintentar",
        run: () => {
          if (retrySave()) showNotice("Cambio guardado");
        },
      }
    : notice?.undo && {
        label: "Deshacer",
        run: () => {
          notice.undo?.();
          hideNotice();
        },
      };

  return (
    <div className="notice-region" role="status">
      {text && (
        <div className="notice vidrio oscuro" key={saveError ?? notice?.id}>
          <span className="notice__text">{text}</span>
          {action && (
            <button
              type="button"
              className="notice__action"
              onClick={action.run}
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
