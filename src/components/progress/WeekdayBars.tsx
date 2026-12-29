import type { AlbaData } from "@/lib/alba";
import { WEEKDAY_NAMES } from "@/lib/habits";
import { weekdaySentence, weekdayStats } from "@/lib/stats";

export function WeekdayBars({ data, today }: { data: AlbaData; today: Date }) {
  const stats = weekdayStats(data, today);

  return (
    <section className="panel weekdays">
      <h2 className="section-title">{weekdaySentence(stats)}</h2>
      <div className="weekdays__bars">
        {stats.map(({ weekday, letter, percent }) => (
          <div
            key={weekday}
            className="weekdays__bar"
            role="img"
            aria-label={`${WEEKDAY_NAMES[weekday]}: ${percent === null ? "sin datos" : `${percent} %`}`}
          >
            <span className="weekdays__track">
              <span
                className="weekdays__fill"
                style={{ height: `${percent ?? 0}%` }}
              />
            </span>
            <span className="weekdays__value">
              {percent === null ? "–" : `${percent}%`}
            </span>
            <span className="weekdays__letter">{letter}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
