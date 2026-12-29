"use client";

import { useSyncExternalStore } from "react";
import {
  DATA_KEY,
  buildExampleHabits,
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

const SAVE_ERROR_TEXT =
  "No se pudo guardar el cambio en este dispositivo. Exporta una copia desde Ajustes para no perderlo.";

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
  let saved = true;
  try {
    window.localStorage.setItem(DATA_KEY, serializeData(nextData));
  } catch {
    saved = false;
  }
  state = {
    status: "ready",
    data: nextData,
    error: null,
    canReset: false,
    saveError: saved ? null : SAVE_ERROR_TEXT,
  };
  emit();
  return saved;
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

export function deleteHabit(id: string): void {
  if (state.status !== "ready") return;
  const habits = state.data.habits.filter((habit) => habit.id !== id);
  const entries: AlbaData["entries"] = {};
  for (const [key, day] of Object.entries(state.data.entries)) {
    const copy: Record<string, number> = {};
    for (const [habitId, value] of Object.entries(day)) {
      if (habitId !== id) copy[habitId] = value;
    }
    if (Object.keys(copy).length > 0) entries[key] = copy;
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

export function loadExampleHabits(): boolean {
  if (state.status !== "ready") return false;
  const createdAt = new Date().toISOString();
  const examples = buildExampleHabits().map((habit) => ({
    ...habit,
    id: makeId(),
    createdAt,
  }));
  commit({ ...state.data, habits: [...state.data.habits, ...examples] });
  return true;
}

export function replaceData(data: AlbaData): void {
  commit({
    version: 1,
    habits: data.habits,
    entries: data.entries,
  });
}

export function resetToEmpty(): void {
  commit(createEmptyData());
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
