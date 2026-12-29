import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { Progress } from "@/lib/stats";

export function percentOf(progress: Progress): number {
  return Math.round((progress?.ratio ?? 0) * 100);
}

/** Un día que se llena como un sol. El tono intenso es solo para completos. */
export function DayDisc({
  day,
  progress,
  variant = "month",
  selected = false,
}: {
  day: number;
  progress: Progress;
  variant?: "week" | "month" | "habit";
  selected?: boolean;
}) {
  return (
    <span
      className={cn(
        "disc",
        `disc--${variant}`,
        progress?.complete && "is-complete",
        progress === null && variant !== "week" && "is-blank",
        selected && "is-selected",
      )}
      style={{ "--fill": `${percentOf(progress)}%` } as CSSProperties}
    >
      {day}
    </span>
  );
}
