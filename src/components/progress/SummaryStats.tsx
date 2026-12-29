import { Flame } from "lucide-react";

type SummaryStatsProps = {
  averageRatio: number | null;
  completedDays: number;
  scheduledDays: number;
  streak: number;
  best: number;
};

function daysLabel(value: number): string {
  return value === 1 ? "1 día" : `${value} días`;
}

export function SummaryStats({
  averageRatio,
  completedDays,
  scheduledDays,
  streak,
  best,
}: SummaryStatsProps) {
  const compliance =
    averageRatio === null ? "—" : `${Math.round(averageRatio * 100)} %`;
  const completed =
    scheduledDays > 0 ? `${completedDays} de ${scheduledDays}` : "—";

  return (
    <section
      className="glass progress-card summary-card"
      aria-labelledby="progreso-resumen"
    >
      <h2 id="progreso-resumen" className="progress-card__title">
        En resumen
      </h2>

      <dl className="stat-grid">
        <div className="stat">
          <dt className="stat__label">Cumplimiento</dt>
          <dd className="stat__value">{compliance}</dd>
        </div>
        <div className="stat">
          <dt className="stat__label">Días completos</dt>
          <dd className="stat__value">{completed}</dd>
        </div>
        <div className="stat">
          <dt className="stat__label">Racha actual</dt>
          <dd className="stat__value">
            {streak > 0 && (
              <Flame
                className="stat__flame"
                size={18}
                strokeWidth={2.2}
                fill="currentColor"
                aria-hidden="true"
              />
            )}
            {daysLabel(streak)}
          </dd>
        </div>
        <div className="stat">
          <dt className="stat__label">Mejor racha</dt>
          <dd className="stat__value">{daysLabel(best)}</dd>
        </div>
      </dl>
    </section>
  );
}
