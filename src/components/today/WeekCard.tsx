import { Flame } from "lucide-react";
import { cn } from "@/lib/cn";
import type { WeekSummary } from "@/lib/alba";

type WeekCardProps = {
  week: WeekSummary;
};

export function WeekCard({ week }: WeekCardProps) {
  const { days, streak } = week;

  return (
    <>
      <div className="week__head">
        <h2 className="week__title">Esta semana</h2>
        {streak > 0 && (
          <span className="week__streak">
            <Flame
              size={14}
              strokeWidth={2}
              fill="currentColor"
              aria-hidden="true"
            />
            {streak === 1 ? "1 día seguido" : `${streak} días seguidos`}
          </span>
        )}
      </div>

      <div className="week__days">
        {days.map((day) => {
          const percent = Math.round(Math.min(1, Math.max(0, day.ratio)) * 100);
          let description: string;
          if (day.isFuture) {
            description = `${day.name}: todavía no llega`;
          } else if (!day.hasHabits) {
            description = `${day.name}: sin hábitos programados`;
          } else {
            description = `${day.name}${day.isToday ? " (hoy)" : ""}: ${percent} % del día`;
          }

          return (
            <div
              key={day.key}
              className={cn(
                "week-day",
                day.isToday && "is-today",
                !day.hasHabits && !day.isFuture && "is-rest",
                day.isFuture && "is-future",
              )}
              role="img"
              aria-label={description}
            >
              <span className="week-day__name" aria-hidden="true">
                {day.letter}
              </span>
              <span className="week-day__track" aria-hidden="true">
                <span
                  className="week-day__fill"
                  style={{ height: `${percent}%` }}
                />
              </span>
              <span className="week-day__pct" aria-hidden="true">
                {day.isToday ? `${percent}%` : "\u00A0"}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
