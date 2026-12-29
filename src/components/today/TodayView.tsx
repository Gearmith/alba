"use client";

import { useState } from "react";
import Link from "next/link";
import { CloudOff, Sunrise, Sun } from "lucide-react";
import { DayGreeting } from "@/components/today/DayGreeting";
import { HabitRow } from "@/components/today/HabitRow";
import { ProgressRing } from "@/components/today/ProgressRing";
import { WeekCard } from "@/components/today/WeekCard";
import { useNow } from "@/components/today/useNow";
import { HabitFormDialog } from "@/components/habits/HabitFormDialog";
import { ConfirmDialog } from "@/components/habits/ConfirmDialog";
import {
  dateKey,
  habitValue,
  habitsForDate,
  todayMessage,
  weekSummary,
} from "@/lib/alba";
import {
  loadExampleHabits,
  resetToEmpty,
  setHabitValue,
  useAlba,
} from "@/lib/alba-store";

export function TodayView() {
  const now = useNow();
  const store = useAlba();
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Mientras hidratamos (o si el almacenamiento local aún no respondió).
  if (now === null || store.status === "loading") {
    return (
      <div className="today-solo" aria-busy="true">
        <section className="today-intro" aria-label="Fecha y saludo">
          <DayGreeting />
        </section>
        <div
          className="glass empty-card today-loading"
          role="status"
          aria-live="polite"
        >
          <p className="empty-card__text">Cargando tus hábitos…</p>
        </div>
      </div>
    );
  }

  if (store.status === "error") {
    return (
      <>
        <div className="today-solo">
          <section className="today-intro" aria-label="Fecha y saludo">
            <DayGreeting />
          </section>
          <section className="glass empty-card" aria-labelledby="hoy-error">
            <div
              className="empty-card__art empty-card__art--alert"
              aria-hidden="true"
            >
              <CloudOff size={34} strokeWidth={1.8} />
            </div>
            <h2 id="hoy-error" className="empty-card__title">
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

  // Primer uso: sin hábitos todavía.
  if (data.habits.length === 0) {
    return (
      <>
        <div className="today-solo">
          <section className="today-intro" aria-label="Fecha y saludo">
            <DayGreeting />
          </section>
          <section className="glass empty-card" aria-labelledby="hoy-vacio">
            <div className="empty-card__art" aria-hidden="true">
              <Sunrise size={34} strokeWidth={1.8} />
            </div>
            <h2 id="hoy-vacio" className="empty-card__title">
              Tu día empieza aquí
            </h2>
            <p className="empty-card__text">
              Todavía no hay hábitos. Crea el primero para empezar hoy: una
              cantidad (vasos, minutos), algo que haces o no, o algo que
              quieres evitar.
            </p>
            <div className="empty-card__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setCreating(true)}
              >
                Crear tu primer hábito
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => loadExampleHabits()}
              >
                Rellenar con ejemplos
              </button>
            </div>
          </section>
          <p className="today-note">
            Tus datos se guardan solo en este dispositivo.
          </p>
        </div>
        {creating && <HabitFormDialog onClose={() => setCreating(false)} />}
      </>
    );
  }

  const today = dateKey(now);
  const scheduled = habitsForDate(data, now);
  const summary = todayMessage(data, now);
  const week = weekSummary(data, now);
  const restDay = scheduled.length === 0;

  return (
    <>
      <div className="today-grid">
        <div className="today-col">
          <section className="today-intro" aria-label="Fecha y saludo">
            <DayGreeting />
          </section>

          {restDay ? (
            <section
              className="glass empty-card today-rest"
              aria-labelledby="hoy-descanso"
            >
              <div className="empty-card__art" aria-hidden="true">
                <Sun size={34} strokeWidth={1.8} />
              </div>
              <h2 id="hoy-descanso" className="empty-card__title">
                Hoy toca descansar
              </h2>
              <p className="empty-card__text">
                Ninguno de tus hábitos está programado para hoy. Disfruta el
                día o cambia sus días en Ajustes.
              </p>
              <div className="empty-card__actions">
                <Link href="/ajustes" className="btn btn--secondary">
                  Revisar mis hábitos
                </Link>
              </div>
            </section>
          ) : (
            <section className="today-list" aria-labelledby="habitos-hoy">
              <div className="glass habits-card">
                <div className="habits-card__head">
                  <h2 id="habitos-hoy" className="habits-card__title">
                    Hábitos de hoy
                  </h2>
                  <span className="habits-card__count">
                    {summary.done} de {summary.total}
                  </span>
                </div>
                <ul className="habit-list">
                  {scheduled.map((habit) => (
                    <HabitRow
                      key={habit.id}
                      habit={habit}
                      value={habitValue(data, today, habit.id)}
                      onChange={(value) =>
                        setHabitValue(today, habit.id, value)
                      }
                    />
                  ))}
                </ul>
              </div>
            </section>
          )}

          <p className="today-note">
            Tus datos se guardan solo en este dispositivo.
          </p>
        </div>

        <div className="today-col">
          {!restDay && (
            <section className="today-hero" aria-label="Resumen de hoy">
              <div className="glass hero">
                <div className="hero__inner">
                  <ProgressRing
                    value={summary.ratio}
                    label={`${Math.round(summary.ratio * 100)} % de tu día completado`}
                  />
                  <div className="hero__text">
                    <h2 className="hero__title">{summary.title}</h2>
                    <p className="hero__sub">{summary.sentence}</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="today-week" aria-label="Esta semana">
            <div className="glass week">
              <WeekCard week={week} />
            </div>
          </section>
        </div>
      </div>

      {creating && <HabitFormDialog onClose={() => setCreating(false)} />}
    </>
  );
}
