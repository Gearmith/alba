"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { habitMeta } from "@/lib/alba";
import {
  deleteHabit,
  resetToEmpty,
  useAlba,
} from "@/lib/alba-store";
import { HABIT_ICONS, type Habit } from "@/lib/habits";
import { HabitFormDialog } from "@/components/habits/HabitFormDialog";
import { ConfirmDialog } from "@/components/habits/ConfirmDialog";

export function HabitsSettings() {
  const store = useAlba();
  // null = cerrado; { habit: null } = nuevo hábito; { habit } = editando
  const [editor, setEditor] = useState<{ habit: Habit | null } | null>(null);
  const [deleting, setDeleting] = useState<Habit | null>(null);
  const [resetting, setResetting] = useState(false);

  return (
    <section
      className="glass card settings-card"
      aria-labelledby="ajustes-habitos"
      id="habitos"
    >
      <div className="card__head">
        <h2 id="ajustes-habitos" className="card__title">
          Tus hábitos
        </h2>
        {store.status === "ready" && (
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => setEditor({ habit: null })}
          >
            <Plus size={17} strokeWidth={2.4} aria-hidden="true" />
            Nuevo hábito
          </button>
        )}
      </div>

      {store.status === "loading" && (
        <p className="card__text" role="status" aria-live="polite">
          Cargando tus hábitos…
        </p>
      )}

      {store.status === "error" && (
        <>
          <p className="notice notice--danger" role="alert">
            {store.error}
          </p>
          <p className="card__text">
            Puedes importar una copia en «Tus datos» o empezar de cero.
          </p>
          {store.canReset && (
            <div className="card__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setResetting(true)}
              >
                Empezar de cero
              </button>
            </div>
          )}
        </>
      )}

      {store.status === "ready" && (
        <>
          <p className="card__text">
            Crea, edita o borra lo que quieras. Los cambios se notan desde ya
            en «Hoy».
          </p>

          {store.data.habits.length === 0 ? (
            <p className="card__empty">
              Todavía no tienes hábitos. Crea el primero para empezar hoy.
            </p>
          ) : (
            <ul className="manage-list">
              {store.data.habits.map((habit) => {
                const HabitIcon = HABIT_ICONS[habit.icon];
                return (
                  <li
                    key={habit.id}
                    className={cn("manage-row", `tint-${habit.color}`)}
                  >
                    <span className="habit-icon" aria-hidden="true">
                      <HabitIcon size={21} strokeWidth={2} />
                    </span>
                    <div className="manage-row__body">
                      <p className="manage-row__name">{habit.name}</p>
                      <p className="manage-row__meta">{habitMeta(habit)}</p>
                    </div>
                    <button
                      type="button"
                      className="icon-button icon-button--sm"
                      aria-label={`Editar ${habit.name}`}
                      onClick={() => setEditor({ habit })}
                    >
                      <Pencil size={18} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--sm icon-button--danger"
                      aria-label={`Borrar ${habit.name}`}
                      onClick={() => setDeleting(habit)}
                    >
                      <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {editor && (
        <HabitFormDialog
          habit={editor.habit}
          onClose={() => setEditor(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`¿Borrar «${deleting.name}»?`}
          text="También se borrarán sus registros de todos los días. Esta acción no se puede deshacer."
          confirmLabel="Borrar hábito"
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            deleteHabit(deleting.id);
            setDeleting(null);
          }}
        />
      )}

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
    </section>
  );
}
