"use client";

import { formatLongDate, greetingForHour } from "@/lib/appearance";
import { useNow } from "@/components/today/useNow";

/**
 * Saludo y fecha en la hora local del dispositivo.
 * Hasta hidratar se reserva el espacio para evitar saltos de maquetación.
 */
export function DayGreeting() {
  const now = useNow();

  if (!now) {
    return (
      <div className="day-greeting" aria-hidden="true">
        <p className="day-greeting__date is-placeholder">Hoy</p>
        <p className="day-greeting__title is-placeholder">Hola</p>
      </div>
    );
  }

  return (
    <div className="day-greeting">
      <p className="day-greeting__date">{formatLongDate(now)}</p>
      <h1 className="day-greeting__title">{greetingForHour(now.getHours())}</h1>
    </div>
  );
}
