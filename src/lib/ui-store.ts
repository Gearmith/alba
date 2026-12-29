"use client";

import { useSyncExternalStore } from "react";

/** Lo que está abierto en pantalla y no se guarda: día, hoja y aviso. */

export type Sheet =
  | { kind: "detail"; habitId: string }
  | { kind: "form"; habitId: string | null };

export type Notice = {
  id: number;
  text: string;
  undo?: () => void;
};

type UiState = {
  /** Día elegido en Hoy; null es siempre el día actual. */
  dayKey: string | null;
  sheet: Sheet | null;
  notice: Notice | null;
};

const NOTICE_MS = 4500;
const INITIAL: UiState = { dayKey: null, sheet: null, notice: null };

let state = INITIAL;
let noticeCount = 0;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function update(patch: Partial<UiState>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

export function selectDay(dayKey: string | null): void {
  update({ dayKey });
}

export function openDetail(habitId: string): void {
  update({ sheet: { kind: "detail", habitId } });
}

export function openForm(habitId: string | null = null): void {
  update({ sheet: { kind: "form", habitId } });
}

export function closeSheet(): void {
  update({ sheet: null });
}

export function showNotice(text: string, undo?: () => void): void {
  clearTimeout(noticeTimer);
  update({ notice: { id: ++noticeCount, text, undo } });
  noticeTimer = setTimeout(hideNotice, NOTICE_MS);
}

export function hideNotice(): void {
  clearTimeout(noticeTimer);
  update({ notice: null });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useUi(): UiState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}
