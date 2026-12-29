"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let current: Date | null = null;
let timer: number | null = null;
let unsubscribeTimer: number | null = null;

function tick() {
  current = new Date();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  // Si había una limpieza pendiente (cambio de página), se cancela.
  if (unsubscribeTimer !== null) {
    window.clearTimeout(unsubscribeTimer);
    unsubscribeTimer = null;
  }

  if (timer === null) {
    current = new Date();
    timer = window.setInterval(tick, 60_000);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      // Pequeña espera para no reiniciar el reloj entre páginas.
      unsubscribeTimer = window.setTimeout(() => {
        unsubscribeTimer = null;
        if (listeners.size > 0) return;
        if (timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
        current = null;
      }, 300);
    }
  };
}

function getSnapshot(): Date | null {
  return current;
}

function getServerSnapshot(): Date | null {
  return null;
}

/**
 * Hora local del dispositivo, actualizada cada minuto.
 * Devuelve null en el servidor y durante la hidratación.
 */
export function useNow(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
