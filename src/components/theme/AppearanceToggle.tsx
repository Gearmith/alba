"use client";

import { Moon, Sun, SunMoon } from "lucide-react";
import { APPEARANCE_LABELS, type Appearance } from "@/lib/appearance";
import { useAppearance } from "@/components/theme/useAppearance";

const NEXT: Record<Appearance, Appearance> = {
  auto: "light",
  light: "dark",
  dark: "auto",
};

export function AppearanceToggle() {
  const { appearance, setAppearance } = useAppearance();
  const Icon =
    appearance === "auto" ? SunMoon : appearance === "light" ? Sun : Moon;
  const next = NEXT[appearance];

  return (
    <button
      type="button"
      className="icon-button glass glass--float pill"
      onClick={() => setAppearance(next)}
      aria-label={`Apariencia: ${APPEARANCE_LABELS[appearance]}. Cambiar a ${APPEARANCE_LABELS[next]}`}
      title={`Apariencia: ${APPEARANCE_LABELS[appearance]} (toca para cambiar)`}
    >
      <Icon size={20} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
