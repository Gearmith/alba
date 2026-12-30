"use client";

import { useState } from "react";
import { HabitSorter } from "@/components/settings/HabitSorter";
import { useBackupImport } from "@/components/settings/useBackupImport";
import { HabitIcon, ChevronIcon } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/Segmented";
import { habitGoalLabel, plural } from "@/lib/alba";
import { useAlba } from "@/lib/alba-store";
import { APPEARANCE_LABELS, type Appearance } from "@/lib/appearance";
import { backupFilename, serializeBackup } from "@/lib/backup";
import { openBreak } from "@/lib/habit-history";
import { toneClass } from "@/lib/habits";
import { openDetail, openForm, showNotice } from "@/lib/ui-store";
import { useAppearance } from "@/lib/useAppearance";

const APPEARANCES = (["auto", "light", "dark"] as Appearance[]).map(
  (value) => ({ value, label: APPEARANCE_LABELS[value] }),
);

export function SettingsView() {
  const { status, data } = useAlba();
  const { appearance, setAppearance } = useAppearance();
  const { pickFile, importUi } = useBackupImport();
  const ready = status === "ready";
  const habits = data.habits.filter((habit) => !habit.archived);
  const archived = data.habits.filter((habit) => habit.archived);
  const canSort = habits.length > 1;
  const [sortRequested, setSortRequested] = useState(false);
  const sorting = sortRequested && canSort;

  const exportBackup = () => {
    const url = URL.createObjectURL(
      new Blob([serializeBackup(data)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = backupFilename();
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    showNotice("Copia guardada en tus descargas");
  };

  return (
    <div className="content content--narrow page">
      <h1 className="screen-title">Ajustes</h1>

      <h2 className="group-title">Apariencia</h2>
      <Segmented
        label="Apariencia"
        options={APPEARANCES}
        value={appearance}
        onChange={setAppearance}
      />
      <p className="group-note">
        En automático, la noche va de 6 de la tarde a 6 de la mañana.
      </p>

      <div className="group-head">
        <h2 className="group-head__title">
          {ready
            ? plural(habits.length, "hábito", "hábitos")
            : "Tus hábitos"}
        </h2>
        {canSort && (
          <button
            type="button"
            className="group-head__action"
            aria-pressed={sorting}
            onClick={() => setSortRequested(!sorting)}
          >
            {sorting ? "Listo" : "Ordenar"}
          </button>
        )}
      </div>
      <section className="panel panel--list" aria-label="Tus hábitos">
        {sorting && <HabitSorter habits={habits} />}
        {!sorting && habits.map((habit) => (
          <button
            key={habit.id}
            type="button"
            className={`list-row ${toneClass(habit.color)}`}
            onClick={() =>
              openBreak(habit) ? openDetail(habit.id) : openForm(habit.id)
            }
          >
            <span className="list-row__icon">
              <HabitIcon name={habit.icon} />
            </span>
            <span className="list-row__name">{habit.name}</span>
            <span className="list-row__value">
              {openBreak(habit) ? "En pausa" : habitGoalLabel(habit)}
            </span>
            <ChevronIcon />
          </button>
        ))}
        <button
          type="button"
          className="list-action list-action--indented"
          disabled={!ready}
          onClick={() => openForm()}
        >
          Nuevo hábito
        </button>
      </section>

      {archived.length > 0 && (
        <>
          <h2 className="group-title group-title--spaced">Archivados</h2>
          <section className="panel panel--list" aria-label="Archivados">
            {archived.map((habit) => (
              <button
                key={habit.id}
                type="button"
                className={`list-row ${toneClass(habit.color)}`}
                onClick={() => openDetail(habit.id)}
              >
                <span className="list-row__icon">
                  <HabitIcon name={habit.icon} />
                </span>
                <span className="list-row__name">{habit.name}</span>
                <ChevronIcon />
              </button>
            ))}
          </section>
        </>
      )}

      <h2 className="group-title group-title--spaced">Copia de seguridad</h2>
      <section className="panel panel--list" aria-label="Copia de seguridad">
        <button
          type="button"
          className="list-action"
          disabled={!ready}
          onClick={exportBackup}
        >
          Exportar copia
        </button>
        <button
          type="button"
          className="list-action"
          disabled={!ready}
          onClick={pickFile}
        >
          Importar copia
        </button>
      </section>
      <p className="group-note">
        Tus datos viven solo en este dispositivo. Exporta una copia antes de
        cambiar de móvil.
      </p>
      {importUi}
    </div>
  );
}
