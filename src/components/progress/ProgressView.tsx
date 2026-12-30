"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProgressSkeleton } from "@/components/progress/ProgressSkeleton";
import { WeekdayBars } from "@/components/progress/WeekdayBars";
import {
  BackIcon,
  ChevronIcon,
  ForwardIcon,
  HabitIcon,
} from "@/components/ui/icons";
import { MonthGrid } from "@/components/ui/MonthGrid";
import { dateKey, plural } from "@/lib/alba";
import { useAlba } from "@/lib/alba-store";
import { dateFromKey, monthStart, monthTitle } from "@/lib/dates";
import { toneClass, WEEKDAY_LETTERS } from "@/lib/habits";
import {
  RECENT_DAYS,
  dayProgress,
  earliestStartKey,
  habitRate,
  hasHistory,
  monthSummary,
  totalStreaks,
} from "@/lib/stats";
import { openDetail, selectDay } from "@/lib/ui-store";
import { useNow } from "@/lib/useNow";

export function ProgressView() {
  const now = useNow();
  const { status, data } = useAlba();
  const router = useRouter();
  const [monthsBack, setMonthsBack] = useState(0);

  if (now === null || status !== "ready") return <ProgressSkeleton />;

  if (!hasHistory(data, now)) {
    return (
      <div className="content page">
        <h1 className="screen-title">Progreso</h1>
        <section className="panel no-history">
          <svg
            className="no-history__art"
            viewBox="0 0 220 90"
            width="220"
            height="90"
            aria-hidden="true"
          >
            <path
              d="M24 76Q100 -20 196 26"
              fill="none"
              stroke="var(--tinta2)"
              strokeOpacity="0.4"
              strokeWidth="1.5"
              strokeDasharray="1 7"
              strokeLinecap="round"
            />
            <circle cx="42" cy="66" r="19" fill="var(--sol)" />
            <rect y="66" width="220" height="24" fill="var(--carta)" />
            <path
              d="M4 66h212"
              stroke="var(--pista)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <h2 className="section-title">Tu progreso empieza mañana</h2>
          <p className="no-history__text">
            Al terminar tu primer día verás aquí tu racha y los días que mejor
            te van.
          </p>
          <Link
            href="/"
            className="button button--main button--medium"
            onClick={() => selectDay(null)}
          >
            Ir a los hábitos de hoy
          </Link>
        </section>
      </div>
    );
  }

  const month = monthStart(now, -monthsBack);
  const firstMonth = monthStart(
    dateFromKey(earliestStartKey(data) ?? dateKey(now)),
  );
  const summary = monthSummary(month, now, (day) => dayProgress(data, day));
  const streaks = totalStreaks(data, now);
  const habits = data.habits.filter((habit) => !habit.archived);

  const openDay = (key: string) => {
    selectDay(key === dateKey(now) ? null : key);
    router.push("/");
  };

  return (
    <div className="content page">
      <h1 className="screen-title">Progreso</h1>
      <div className="columns">
        <section className="panel progress-month" aria-label="Mes">
          <div className="progress-month__head">
            <h2 className="section-title" aria-live="polite">
              {monthTitle(month)}
            </h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Mes anterior"
              disabled={month <= firstMonth}
              onClick={() => setMonthsBack(monthsBack + 1)}
            >
              <BackIcon />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Mes siguiente"
              disabled={monthsBack === 0}
              onClick={() => setMonthsBack(monthsBack - 1)}
            >
              <ForwardIcon />
            </button>
          </div>
          <div className="progress-month__letters" aria-hidden="true">
            {WEEKDAY_LETTERS.map((letter) => (
              <span key={letter}>{letter}</span>
            ))}
          </div>
          <MonthGrid days={summary.days} onSelect={openDay} />
          <p className="progress-month__note">
            {plural(summary.complete, "día completo", "días completos")} de{" "}
            {summary.counted}. Toca un día para verlo o corregirlo.
          </p>
        </section>

        <div className="progress-side">
          <dl className="panel streaks">
            <div>
              <dt>Racha actual</dt>
              <dd>{plural(streaks.current, "día", "días")}</dd>
            </div>
            <div>
              <dt>Mejor racha</dt>
              <dd>{plural(streaks.best, "día", "días")}</dd>
            </div>
          </dl>
          <WeekdayBars data={data} today={now} />
          {habits.length > 0 && (
            <section className="panel by-habit">
              <h2 className="section-title">Por hábito, {RECENT_DAYS} días</h2>
              {habits.map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  className={`list-row list-row--wide ${toneClass(habit.color)}`}
                  onClick={() => openDetail(habit.id)}
                >
                  <span className="list-row__icon">
                    <HabitIcon name={habit.icon} />
                  </span>
                  <span className="list-row__name">{habit.name}</span>
                  <span className="list-row__value">
                    {habitRate(data, habit, now)}
                  </span>
                  <ChevronIcon />
                </button>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
