"use client";

import { useSyncExternalStore } from "react";
import {
  DATA_KEY,
  clampValue,
  createEmptyData,
  loadStoredData,
  makeId,
  serializeData,
  type AlbaData,
  type LoadResult,
} from "@/lib/alba";
import type { Habit, HabitDraft } from "@/lib/habits";

export type AlbaState = {
  status: "loading" | "ready" | "error";
  data: AlbaData;
  error: string | null;
  /** Si los datos dañados se pueden sustituir por unos vacíos. */
  canReset: boolean;
  saveError: string | null;
};

const EMPTY = createEmptyData();
const INITIAL: AlbaState = {
  status: "loading",
  data: EMPTY,
  error: null,
  canReset: false,
  saveError: null,
};

function saveErrorText(error: unknown): string {
  const full =
    error instanceof DOMException &&
    (error.name === "QuotaExceededError" ||
      error.name === "NS_ERROR_DOM_QUOTA_REACHED");
  return full
    ? "No se guardó. No queda espacio en el navegador."
    : "No se guardó. El navegador no deja guardar datos.";
}

let state: AlbaState = INITIAL;
let started = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function applyLoad(result: LoadResult) {
  if (result.ok) {
    state = {
      status: "ready",
      data: result.data,
      error: null,
      canReset: false,
      saveError: null,
    };
  } else {
    state = {
      status: "error",
      data: EMPTY,
      error: result.error,
      canReset: result.canReset,
      saveError: null,
    };
  }
  emit();
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;

  applyLoad(loadStoredData());

  // Si los datos cambian en otra pestaña, esta se entera.
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== DATA_KEY) return;
    applyLoad(loadStoredData());
  });
}

/** Guarda en el dispositivo y actualiza el estado. */
function commit(nextData: AlbaData): boolean {
  let saveError: string | null = null;
  try {
    window.localStorage.setItem(DATA_KEY, serializeData(nextData));
  } catch (error) {
    saveError = saveErrorText(error);
  }
  state = {
    status: "ready",
    data: nextData,
    error: null,
    canReset: false,
    saveError,
  };
  emit();
  return saveError === null;
}

/* ---------- Acciones ---------- */

export function addHabit(draft: HabitDraft): Habit | null {
  if (state.status !== "ready") return null;
  const habit: Habit = {
    ...draft,
    id: makeId(),
    createdAt: new Date().toISOString(),
  };
  commit({ ...state.data, habits: [...state.data.habits, habit] });
  return habit;
}

export function updateHabit(id: string, draft: HabitDraft): Habit | null {
  if (state.status !== "ready") return null;
  const existing = state.data.habits.find((habit) => habit.id === id);
  if (!existing) return null;

  const updated: Habit = {
    ...draft,
    id,
    createdAt: existing.createdAt,
  };

  // Ajustar los registros guardados a la nueva meta y al nuevo tipo.
  const entries: AlbaData["entries"] = {};
  for (const [key, day] of Object.entries(state.data.entries)) {
    const copy: Record<string, number> = {};
    for (const [habitId, value] of Object.entries(day)) {
      if (habitId !== id) {
        copy[habitId] = value;
        continue;
      }
      const clamped = clampValue(updated, value);
      if (clamped > 0) copy[id] = clamped;
    }
    if (Object.keys(copy).length > 0) entries[key] = copy;
  }

  commit({
    ...state.data,
    habits: state.data.habits.map((habit) =>
      habit.id === id ? updated : habit,
    ),
    entries,
  });
  return updated;
}

/** Mueve un hábito un puesto arriba (-1) o abajo (1). */
export function moveHabit(id: string, offset: -1 | 1): void {
  if (state.status !== "ready") return;
  const from = state.data.habits.findIndex((habit) => habit.id === id);
  const to = from + offset;
  if (from === -1 || to < 0 || to >= state.data.habits.length) return;

  const habits = [...state.data.habits];
  const [moved] = habits.splice(from, 1);
  habits.splice(to, 0, moved);
  commit({ ...state.data, habits });
}

/** Lo que hace falta para deshacer el borrado de un hábito. */
export type RemovedHabit = {
  habit: Habit;
  index: number;
  values: Record<string, number>;
};

export function deleteHabit(id: string): RemovedHabit | null {
  if (state.status !== "ready") return null;
  const index = state.data.habits.findIndex((habit) => habit.id === id);
  if (index === -1) return null;

  const removed: RemovedHabit = {
    habit: state.data.habits[index],
    index,
    values: {},
  };
  const entries: AlbaData["entries"] = {};
  for (const [key, day] of Object.entries(state.data.entries)) {
    const copy = { ...day };
    if (id in copy) {
      removed.values[key] = copy[id];
      delete copy[id];
    }
    if (Object.keys(copy).length > 0) entries[key] = copy;
  }
  commit({
    ...state.data,
    habits: state.data.habits.filter((habit) => habit.id !== id),
    entries,
  });
  return removed;
}

/** Devuelve un hábito borrado a su sitio, con todos sus registros. */
export function restoreHabit({ habit, index, values }: RemovedHabit): void {
  if (state.status !== "ready") return;
  if (state.data.habits.some((item) => item.id === habit.id)) return;

  const habits = [...state.data.habits];
  habits.splice(index, 0, habit);
  const entries = { ...state.data.entries };
  for (const [key, value] of Object.entries(values)) {
    entries[key] = { ...entries[key], [habit.id]: value };
  }
  commit({ ...state.data, habits, entries });
}

export function setHabitValue(
  date: string,
  habitId: string,
  value: number,
): void {
  if (state.status !== "ready") return;
  const habit = state.data.habits.find((item) => item.id === habitId);
  if (!habit) return;

  const clamped = clampValue(habit, value);
  const previous = state.data.entries[date]?.[habitId] ?? 0;
  if (previous === clamped) return;

  const entries = { ...state.data.entries };
  const day = { ...(entries[date] ?? {}) };
  if (clamped === 0) delete day[habitId];
  else day[habitId] = clamped;
  if (Object.keys(day).length > 0) entries[date] = day;
  else delete entries[date];

  commit({ ...state.data, entries });
}

export function replaceData(data: AlbaData): boolean {
  return commit({
    version: 1,
    habits: data.habits,
    entries: data.entries,
  });
}

export function resetToEmpty(): void {
  commit(createEmptyData());
}

/** Vuelve a intentar guardar lo que quedó solo en memoria. */
export function retrySave(): boolean {
  return state.status === "ready" && commit(state.data);
}

/** Vuelve a leer los datos del dispositivo. */
export function reloadData(): void {
  applyLoad(loadStoredData());
}

/* ---------- Suscripción para React ---------- */

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AlbaState {
  start();
  return state;
}

function getServerSnapshot(): AlbaState {
  return INITIAL;
}

export function useAlba(): AlbaState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
