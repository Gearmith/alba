"use client";

import { Moon, Sun, SunMoon, type LucideIcon } from "lucide-react";
import type { Appearance } from "@/lib/appearance";
import { useAppearance } from "@/components/theme/useAppearance";

const OPTIONS: Array<{
  value: Appearance;
  label: string;
  longLabel: string;
  Icon: LucideIcon;
}> = [
  {
    value: "auto",
    label: "Auto",
    longLabel: "Automático: el cielo sigue la hora del día",
    Icon: SunMoon,
  },
  { value: "light", label: "Día", longLabel: "Día: cielo de mañana", Icon: Sun },
  { value: "dark", label: "Noche", longLabel: "Noche: cielo estrellado", Icon: Moon },
];

export function AppearanceSettings() {
  const { appearance, setAppearance } = useAppearance();

  return (
    <section className="glass card" aria-labelledby="ajustes-apariencia">
      <h2 id="ajustes-apariencia" className="card__title">
        Apariencia
      </h2>
      <p className="card__text">
        En automático, el cielo sigue la hora: amanece, se hace de día, atardece
        y llega la noche.
      </p>
      <div className="segmented" role="group" aria-label="Elegir apariencia">
        {OPTIONS.map(({ value, label, longLabel, Icon }) => (
          <button
            key={value}
            type="button"
            className="segmented__item"
            aria-pressed={appearance === value}
            aria-label={longLabel}
            onClick={() => setAppearance(value)}
          >
            <Icon size={17} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
