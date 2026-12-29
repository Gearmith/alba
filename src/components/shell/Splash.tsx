"use client";

import { useEffect, useRef } from "react";
import { LAUNCH_INSET_KEY, LAUNCH_MARK_SIZE, markSvg } from "@/lib/brand";

/** Va dibujado en la página: una imagen podría llegar después del fondo. */
const MARK = { __html: markSvg(LAUNCH_MARK_SIZE) };

/** Para entonces iOS ya fijó el alto de la página. */
const SETTLED_MS = 1000;

/** Guarda dónde empieza la página, para colocar el logo sin medir la próxima vez. */
function rememberInset(splash: HTMLElement) {
  const { standalone } = navigator as Navigator & { standalone?: boolean };
  // En horizontal, la página no dice nada de la imagen vertical de inicio.
  if (!standalone || innerWidth !== screen.width) return;

  // Con área segura, la página empieza arriba del todo; sin ella, bajo la hora.
  const safeArea = parseFloat(getComputedStyle(splash).paddingTop) || 0;
  const inset = safeArea > 0 ? 0 : screen.height - innerHeight;
  if (safeArea === 0 && inset <= 0) return;
  try {
    localStorage.setItem(LAUNCH_INSET_KEY, String(inset));
  } catch {
    // Sin almacenamiento, cada inicio funciona como el primero.
  }
}

/**
 * Continúa la pantalla de inicio del sistema hasta que la app responde. Solo se
 * ve en la app instalada, y sus estilos la quitan a los 5 segundos aunque la
 * app no arranque.
 */
export function Splash() {
  const splash = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.started = "";
    const timer = window.setTimeout(() => {
      if (splash.current) rememberInset(splash.current);
    }, SETTLED_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={splash}
      aria-hidden="true"
      className="splash"
      dangerouslySetInnerHTML={MARK}
    />
  );
}
