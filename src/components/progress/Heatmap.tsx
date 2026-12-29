import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { HEATMAP_WEEKS, type HeatWeek } from "@/lib/stats";

const DAY_LETTERS = ["L", "M", "X", "J", "V", "S", "D"];

function weekAriaLabel(week: HeatWeek): string {
  if (week.days.every((day) => day.future)) {
    return `${week.label}: aún no llega`;
  }
  if (week.scheduled === 0) {
    return `${week.label}: sin hábitos programados`;
  }
  const unit = week.scheduled === 1 ? "día completo" : "días completos";
  return `${week.label}: ${week.completed} de ${week.scheduled} ${unit}`;
}

/** Mapa de constancia: una columna por semana (12) y una fila por día (L→D). */
export function Heatmap({ weeks }: { weeks: HeatWeek[] }) {
  return (
    <div className="heatmap-block">
      <div className="heatmap">
        <div className="heatmap__labels" aria-hidden="true">
          {DAY_LETTERS.map((letter, index) => (
            <span key={index} className="heatmap__label">
              {letter}
            </span>
          ))}
        </div>

        <div
          className="heatmap__weeks"
          style={{
            gridTemplateColumns: `repeat(${HEATMAP_WEEKS}, minmax(0, 1fr))`,
          }}
        >
          {weeks.map((week) => (
            <div
              key={week.days[0]?.key ?? week.label}
              className="heatmap__week"
              role="img"
              aria-label={weekAriaLabel(week)}
            >
              {week.days.map((day) => {
                const ratio =
                  day.state === "day"
                    ? Math.min(1, Math.max(0, day.ratio))
                    : 0;
                const style =
                  ratio > 0
                    ? ({
                        "--heat-fill": String(0.3 + 0.7 * ratio),
                      } as CSSProperties)
                    : undefined;

                return (
                  <span
                    key={day.key}
                    aria-hidden="true"
                    className={cn(
                      "heat-cell",
                      `heat-cell--${day.state}`,
                      day.isToday && "is-today",
                    )}
                    style={style}
                  >
                    {ratio > 0 && <span className="heat-cell__fill" />}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="heatmap__note">
        Cada cuadro es un día de las últimas 12 semanas; cuanto más lleno, más
        completaste. Los puntos son días de descanso.
      </p>
    </div>
  );
}
