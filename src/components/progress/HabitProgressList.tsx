import { HABIT_ICONS } from "@/lib/habits";
import type { HabitStat } from "@/lib/stats";

export function HabitProgressList({ stats }: { stats: HabitStat[] }) {
  return (
    <section
      className="glass progress-card habits-progress"
      aria-labelledby="progreso-habitos"
    >
      <div className="progress-card__head">
        <h2 id="progreso-habitos" className="progress-card__title">
          Tus hábitos
        </h2>
        <span className="progress-card__meta">Últimos 30 días</span>
      </div>

      <ul className="progress-habits">
        {stats.map(({ habit, scheduled, completed, ratio }) => {
          const Icon = HABIT_ICONS[habit.icon];
          const pct =
            ratio === null
              ? null
              : Math.round(Math.min(1, Math.max(0, ratio)) * 100);

          return (
            <li
              key={habit.id}
              className={`progress-habit tint-${habit.color}`}
            >
              <span className="habit-icon" aria-hidden="true">
                <Icon size={22} strokeWidth={2} />
              </span>

              <div className="progress-habit__body">
                <div className="progress-habit__top">
                  <p className="progress-habit__name">{habit.name}</p>
                  <p className="progress-habit__pct">
                    {pct === null ? "—" : `${pct} %`}
                  </p>
                </div>
                <p className="progress-habit__meta">
                  {scheduled === 0
                    ? "Aún sin días cerrados"
                    : `${completed} de ${scheduled} ${scheduled === 1 ? "día" : "días"}`}
                </p>
                <div className="progress-habit__bar" aria-hidden="true">
                  <span
                    className="progress-habit__fill"
                    style={{ width: `${pct ?? 0}%` }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
