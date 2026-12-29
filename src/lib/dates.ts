import { WEEKDAY_NAMES } from "@/lib/habits";
import { weekdayIndex } from "@/lib/alba";

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** «Martes 29 de diciembre» */
export function longDate(date: Date): string {
  return `${WEEKDAY_NAMES[weekdayIndex(date)]} ${dayAndMonth(date)}`;
}

/** «29 de diciembre» */
export function dayAndMonth(date: Date): string {
  return `${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

/** «Diciembre 2026» */
export function monthTitle(date: Date): string {
  const name = MONTHS[date.getMonth()];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${date.getFullYear()}`;
}

/** «los lunes», «los sábados» (sin el artículo) */
export function weekdayPlural(weekday: number): string {
  const name = WEEKDAY_NAMES[weekday].toLocaleLowerCase("es");
  return name.endsWith("s") ? name : `${name}s`;
}

/** Fecha local (a mediodía) a partir de «2026-12-29». */
export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

/** Primer día del mes, moviéndose `offset` meses. */
export function monthStart(date: Date, offset = 0): Date {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1, 12);
}
