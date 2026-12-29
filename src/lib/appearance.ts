export type Appearance = "auto" | "light" | "dark";
export type Theme = "dia" | "noche";

export const APPEARANCE_KEY = "alba-appearance";

export const APPEARANCE_LABELS: Record<Appearance, string> = {
  auto: "Automático",
  light: "Día",
  dark: "Noche",
};

/**
 * En automático, la noche va de 18:00 a 6:00 (hora local).
 * El script de src/app/layout.tsx repite esta regla: cambiar los dos a la vez.
 */
export function resolveTheme(appearance: Appearance, date: Date): Theme {
  if (appearance === "light") return "dia";
  if (appearance === "dark") return "noche";
  const hour = date.getHours();
  return hour < 6 || hour >= 18 ? "noche" : "dia";
}
