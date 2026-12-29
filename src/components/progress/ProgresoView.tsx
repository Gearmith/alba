"use client";

import { useState } from "react";
import Link from "next/link";
import { ChartColumn, CloudOff } from "lucide-react";
import { ConfirmDialog } from "@/components/habits/ConfirmDialog";
import { HabitFormDialog } from "@/components/habits/HabitFormDialog";
import { HabitProgressList } from "@/components/progress/HabitProgressList";
import { Heatmap } from "@/components/progress/Heatmap";
import { SummaryStats } from "@/components/progress/SummaryStats";
import { WeekdayBars } from "@/components/progress/WeekdayBars";
import { useNow } from "@/components/today/useNow";
import { computeStreak } from "@/lib/alba";
import { resetToEmpty, useAlba } from "@/lib/alba-store";
import {
  RECENT_DAYS,
  bestStreak,
  constancySentence,
  habitStats,
  heatmapWeeks,
  rangeStats,
  weekdayInsight,
  weekdayStats,
} from "@/lib/stats";

function ProgressHead() {
  return (
    <header className="subpage__head">
      <h1 className="subpage__title">Progreso</h1>
      <p className="subpage__lead">
        Tus rachas, tu constancia y lo que tus días dicen de ti.
      </p>
    </header>
  );
}

export function ProgresoView() {
  const now = useNow();
  const store = useAlba();
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(false);

  if (now === null || store.status === "loading") {
    return (
      <div className="progress progress--solo" aria-busy="true">
        <ProgressHead />
        <div
          className="glass empty-card today-loading"
          role="status"
          aria-live="polite"
        >
          <p className="empty-card__text">Cargando tu progreso…</p>
        </div>
      </div>
    );
  }

  if (store.status === "error") {
    return (
      <>
        <div className="progress progress--solo">
          <ProgressHead />
          <section
            className="glass empty-card"
            aria-labelledby="progreso-error"
          >
            <div
              className="empty-card__art empty-card__art--alert"
              aria-hidden="true"
            >
              <CloudOff size={34} strokeWidth={1.8} />
            </div>
            <h2 id="progreso-error" className="empty-card__title">
              No pudimos abrir tus datos
            </h2>
            <p className="empty-card__text">
              {store.error} Puedes importar una copia desde Ajustes.
            </p>
            <div className="empty-card__actions">
              <Link href="/ajustes#datos" className="btn btn--primary">
                Ir a Tus datos
              </Link>
              {store.canReset && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setResetting(true)}
                >
                  Empezar de cero
                </button>
              )}
            </div>
          </section>
        </div>
        {resetting && (
          <ConfirmDialog
            title="¿Empezar de cero?"
            text="Se borrarán los datos dañados guardados en este dispositivo. Si tienes una copia exportada, puedes importarla después."
            confirmLabel="Borrar y empezar de cero"
            onClose={() => setResetting(false)}
            onConfirm={() => {
              resetToEmpty();
              setResetting(false);
            }}
          />
        )}
      </>
    );
  }

  const data = store.data;

  if (data.habits.length === 0) {
    return (
      <>
        <div className="progress progress--solo">
          <ProgressHead />
          <section
            className="glass empty-card"
            aria-labelledby="progreso-vacio"
          >
            <div className="empty-card__art" aria-hidden="true">
              <ChartColumn size={34} strokeWidth={1.8} />
            </div>
            <h2 id="progreso-vacio" className="empty-card__title">
              Todavía no hay nada que medir
            </h2>
            <p className="empty-card__text">
              Crea tu primer hábito y, en cuanto empieces a marcarlo, aquí
              verás tu constancia, tus mejores días y lo que más te cuesta.
            </p>
            <div className="empty-card__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setCreating(true)}
              >
                Crear tu primer hábito
              </button>
            </div>
          </section>
        </div>
        {creating && <HabitFormDialog onClose={() => setCreating(false)} />}
      </>
    );
  }

  const hasRecords = Object.values(data.entries).some(
    (day) => Object.keys(day).length > 0,
  );

  if (!hasRecords) {
    return (
      <div className="progress progress--solo">
        <ProgressHead />
        <section
          className="glass empty-card"
          aria-labelledby="progreso-sin-registros"
        >
          <div className="empty-card__art" aria-hidden="true">
            <ChartColumn size={34} strokeWidth={1.8} />
          </div>
          <h2 id="progreso-sin-registros" className="empty-card__title">
            Tu evolución empieza hoy
          </h2>
          <p className="empty-card__text">
            Todavía no has marcado ningún hábito. En cuanto registres tu primer
            día, aquí verás tu constancia, tu racha y qué días te cuestan más.
          </p>
          <div className="empty-card__actions">
            <Link href="/" className="btn btn--primary">
              Ir a Hoy
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const range = rangeStats(data, now, RECENT_DAYS);
  const weekdayList = weekdayStats(data, now, RECENT_DAYS);
  const insight = weekdayInsight(weekdayList);
  const perHabit = habitStats(data, now, RECENT_DAYS);
  const weeks = heatmapWeeks(data, now);
  const currentStreak = computeStreak(data, now);
  const record = bestStreak(data, now);

  return (
    <div className="progress">
      <ProgressHead />

      <div className="progress-grid">
        <section
          className="glass progress-card constancy-card"
          aria-labelledby="progreso-constancia"
        >
          <div className="progress-card__head">
            <h2 id="progreso-constancia" className="progress-card__title">
              Tu constancia
            </h2>
            <span className="progress-card__meta">
              {range.fullWindow ? "Últimos 30 días" : "Desde que empezaste"}
            </span>
          </div>
          <p className="constancy-card__sentence">
            {constancySentence(range)}
          </p>
          <Heatmap weeks={weeks} />
        </section>

        <SummaryStats
          averageRatio={range.averageRatio}
          completedDays={range.completedDays}
          scheduledDays={range.scheduledDays}
          streak={currentStreak}
          best={record}
        />

        <WeekdayBars stats={weekdayList} insight={insight} />

        <HabitProgressList stats={perHabit} />
      </div>
    </div>
  );
}
