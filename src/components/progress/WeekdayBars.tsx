import type { WeekdayStat } from "@/lib/stats";

type WeekdayBarsProps = {
  stats: WeekdayStat[];
  insight: string | null;
};

function barAriaLabel(stat: WeekdayStat): string {
  if (stat.average === null) return `${stat.name}: sin días`;
  const pct = Math.round(stat.average * 100);
  const days = stat.days === 1 ? "1 día" : `${stat.days} días`;
  return `${stat.name}: ${pct} % de media en ${days}`;
}

export function WeekdayBars({ stats, insight }: WeekdayBarsProps) {
  return (
    <section
      className="glass progress-card weekday-card"
      aria-labelledby="progreso-semana"
    >
      <div className="progress-card__head">
        <h2 id="progreso-semana" className="progress-card__title">
          Por día de la semana
        </h2>
        <span className="progress-card__meta">Últimos 30 días</span>
      </div>

      <div className="weekday-bars">
        {stats.map((stat) => {
          const pct =
            stat.average === null
              ? null
              : Math.round(Math.min(1, Math.max(0, stat.average)) * 100);

          return (
            <div
              key={stat.weekday}
              className="weekday-bar"
              role="img"
              aria-label={barAriaLabel(stat)}
            >
              <span className="weekday-bar__pct" aria-hidden="true">
                {pct === null ? "—" : `${pct}%`}
              </span>
              <span className="weekday-bar__track" aria-hidden="true">
                {pct !== null && pct > 0 && (
                  <span
                    className="weekday-bar__fill"
                    style={{ height: `${pct}%` }}
                  />
                )}
              </span>
              <span className="weekday-bar__name" aria-hidden="true">
                {stat.letter}
              </span>
            </div>
          );
        })}
      </div>

      {insight && <p className="weekday-card__insight">{insight}</p>}
    </section>
  );
}
