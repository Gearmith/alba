"use client";

import { FirstDay } from "@/components/today/FirstDay";
import { HabitRow } from "@/components/today/HabitRow";
import { Sky } from "@/components/today/Sky";
import { TodaySkeleton } from "@/components/today/TodaySkeleton";
import { DayDisc, percentOf } from "@/components/ui/DayDisc";
import { MonthGrid } from "@/components/ui/MonthGrid";
import {
  addDays,
  dateKey,
  dayStats,
  habitsForDate,
  plural,
  weekdayIndex,
} from "@/lib/alba";
import { useAlba } from "@/lib/alba-store";
import { dateFromKey, longDate, monthTitle, weekdayPlural } from "@/lib/dates";
import { habitOn, isOnBreak } from "@/lib/habit-history";
import { WEEKDAY_LETTERS } from "@/lib/habits";
import { dayProgress, earliestStartKey, monthSummary } from "@/lib/stats";
import { openForm, selectDay, useUi } from "@/lib/ui-store";
import { useNow } from "@/lib/useNow";

function headline(total: number, left: number, isToday: boolean): string {
  if (total === 0) return "Día libre";
  if (left === 0) return "Día completo";
  const verb = isToday
    ? left === 1
      ? "Te falta"
      : "Te faltan"
    : left === 1
      ? "Faltó"
      : "Faltaron";
  return `${verb} ${plural(left, "hábito", "hábitos")}`;
}

export function TodayView() {
  const now = useNow();
  const { status, data } = useAlba();
  const ui = useUi();

  if (now === null || status !== "ready") return <TodaySkeleton />;

  const todayKey = dateKey(now);
  const dayKey = ui.dayKey ?? todayKey;
  const isToday = dayKey === todayKey;
  const date = dateFromKey(dayKey);
  const empty = data.habits.length === 0;
  const habits = habitsForDate(data, date);
  const stats = dayStats(data, date);
  const month = monthSummary(date, now, (day) => dayProgress(data, day));
  const choose = (key: string) => selectDay(key === todayKey ? null : key);
  const resting = data.habits.some(
    (habit) =>
      isOnBreak(habit, dayKey) &&
      habitOn(habit, dayKey).weekdays.includes(weekdayIndex(date)),
  );
  const beforeStart = dayKey < (earliestStartKey(data) ?? dayKey);

  return (
    <>
      <Sky ratio={stats.ratio} marks={stats.total} />
      <div className="content">
        <header className="sky-title">
          <h1 className="sky-title__text">
            {empty
              ? "Tu primer día"
              : headline(stats.total, stats.total - stats.done, isToday)}
          </h1>
          <p className="sky-title__date">{longDate(date)}</p>
          {!isToday && (
            <button
              type="button"
              className="sky-title__back vidrio"
              onClick={() => selectDay(null)}
            >
              Volver a hoy
            </button>
          )}
        </header>

        {empty && <FirstDay />}

        {!empty && habits.length === 0 && (
          <div className="free-day">
            <h2 className="section-title">
              {isToday
                ? "Hoy no hay nada que marcar"
                : "Ese día no había nada que marcar"}
            </h2>
            <p className="free-day__text">
              {beforeStart
                ? "Todavía no tenías hábitos."
                : resting
                  ? "Lo que tocaba está en pausa o archivado. Tu racha sigue igual."
                  : `Ningún hábito toca los ${weekdayPlural(weekdayIndex(date))}. Descansa: tu racha sigue igual.`}
            </p>
            {isToday && (
              <button
                type="button"
                className="button button--medium"
                onClick={() => openForm()}
              >
                Crear un hábito para hoy
              </button>
            )}
          </div>
        )}

        {habits.length > 0 && (
          <div className="columns">
            <div className="today-main">
              <div
                className="week"
                role="group"
                aria-label="Últimos siete días"
              >
                {[6, 5, 4, 3, 2, 1, 0].map((back) => {
                  const day = addDays(now, -back);
                  const key = dateKey(day);
                  const progress = dayProgress(data, day);
                  return (
                    <button
                      key={key}
                      type="button"
                      className="week__day"
                      aria-pressed={key === dayKey}
                      aria-label={`${longDate(day)}, ${percentOf(progress)} %`}
                      onClick={() => choose(key)}
                    >
                      <span className="week__letter">
                        {WEEKDAY_LETTERS[weekdayIndex(day)]}
                      </span>
                      <DayDisc
                        day={day.getDate()}
                        progress={progress}
                        variant="week"
                        selected={key === dayKey}
                      />
                    </button>
                  );
                })}
              </div>
              <section className="panel panel--list" aria-label="Hábitos">
                {habits.map((habit) => (
                  <HabitRow
                    key={habit.id}
                    habit={habit}
                    data={data}
                    dayKey={dayKey}
                  />
                ))}
              </section>
            </div>
            <aside className="today-month panel" aria-label="Mes">
              <div className="today-month__head">
                <h2 className="section-title">{monthTitle(date)}</h2>
                <span className="today-month__note">
                  {plural(month.complete, "día completo", "días completos")} de{" "}
                  {month.counted}
                </span>
              </div>
              <MonthGrid
                days={month.days}
                selectedKey={dayKey}
                onSelect={choose}
              />
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
