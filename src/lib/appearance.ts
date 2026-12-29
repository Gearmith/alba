export type Appearance = "auto" | "light" | "dark";
export type SkyPhase = "dawn" | "day" | "dusk" | "night";

export const APPEARANCE_KEY = "alba-appearance";

export const APPEARANCE_LABELS: Record<Appearance, string> = {
  auto: "Automático",
  light: "Día",
  dark: "Noche",
};

/** Fase del cielo según la hora local. */
export function skyPhaseForHour(hour: number): SkyPhase {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 18) return "day";
  if (hour >= 18 && hour < 21) return "dusk";
  return "night";
}

export function resolveSky(appearance: Appearance, date: Date): SkyPhase {
  if (appearance === "light") return "day";
  if (appearance === "dark") return "night";
  return skyPhaseForHour(date.getHours());
}

export function themeForSky(sky: SkyPhase): "light" | "dark" {
  return sky === "night" ? "dark" : "light";
}

export function greetingForHour(hour: number): string {
  if (hour >= 6 && hour < 12) return "Buenos días";
  if (hour >= 12 && hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

/** «Viernes, 26 de diciembre» */
export function formatLongDate(date: Date): string {
  const text = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
