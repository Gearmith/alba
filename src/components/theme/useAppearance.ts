"use client";

import { useSyncExternalStore } from "react";
import {
  APPEARANCE_KEY,
  resolveSky,
  themeForSky,
  type Appearance,
} from "@/lib/appearance";

let current: Appearance = "auto";
let started = false;
const listeners = new Set<() => void>();

function isAppearance(value: string | null): value is Appearance {
  return value === "auto" || value === "light" || value === "dark";
}

function readStored(): Appearance {
  try {
    const value = window.localStorage.getItem(APPEARANCE_KEY);
    return isAppearance(value) ? value : "auto";
  } catch {
    return "auto";
  }
}

function apply(appearance: Appearance) {
  const sky = resolveSky(appearance, new Date());
  const root = document.documentElement;
  root.dataset.appearance = appearance;
  root.dataset.sky = sky;
  root.dataset.theme = themeForSky(sky);
}

function notify() {
  for (const listener of listeners) listener();
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  current = readStored();
  apply(current);

  // En automático, el cielo cambia solo al pasar de tramo horario.
  window.setInterval(() => {
    if (current === "auto") apply("auto");
  }, 60_000);

  // Si cambias la apariencia en otra pestaña, esta se entera.
  window.addEventListener("storage", (event) => {
    if (event.key !== APPEARANCE_KEY) return;
    current = readStored();
    apply(current);
    notify();
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Appearance {
  start();
  return current;
}

function getServerSnapshot(): Appearance {
  return "auto";
}

export function setAppearance(next: Appearance) {
  current = next;
  try {
    window.localStorage.setItem(APPEARANCE_KEY, next);
  } catch {
    // Sin almacenamiento disponible: la preferencia dura lo que la pestaña.
  }
  apply(next);
  notify();
}

export function useAppearance() {
  const appearance = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return { appearance, setAppearance };
}
