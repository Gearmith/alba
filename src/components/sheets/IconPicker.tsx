"use client";

import { useEffect, useRef, useState } from "react";
import { BackIcon, HabitIcon, SearchIcon } from "@/components/ui/icons";
import {
  HABIT_ICONS,
  HABIT_ICON_GROUPS,
  type HabitIconName,
} from "@/lib/habit-icons";
import { plainText } from "@/lib/habits";

/** Segunda vista del formulario: todos los iconos por tema y un buscador. */
export function IconPicker({
  titleId,
  icon,
  onPick,
  onBack,
}: {
  titleId: string;
  icon: HabitIconName;
  onPick: (icon: HabitIconName) => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => backRef.current?.focus(), []);

  const search = plainText(query);
  const groups = HABIT_ICON_GROUPS.map(({ title, names }) => ({
    title,
    names: names.filter((name) =>
      plainText(HABIT_ICONS[name].label).includes(search),
    ),
  })).filter(({ names }) => names.length > 0);

  return (
    <>
      <div className="sheet__bar sheet__bar--form">
        <button
          ref={backRef}
          type="button"
          className="sheet__close vidrio"
          aria-label="Volver al hábito"
          onClick={onBack}
        >
          <BackIcon />
        </button>
        <h2 id={titleId} className="sheet__heading">
          Icono
        </h2>
      </div>
      <div className="sheet__scroll icon-picker">
        <label className="icon-search">
          <SearchIcon />
          <input
            type="search"
            className="icon-search__input"
            aria-label="Buscar icono"
            placeholder="Buscar: café, perro, dormir"
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {groups.map(({ title, names }) => (
          <section key={title} aria-label={title}>
            <h3 className="icon-picker__title">{title}</h3>
            <div className="panel icon-picker__grid">
              {names.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="icon-picker__icon"
                  aria-pressed={name === icon}
                  aria-label={HABIT_ICONS[name].label}
                  title={HABIT_ICONS[name].label}
                  onClick={() => onPick(name)}
                >
                  <HabitIcon name={name} />
                </button>
              ))}
            </div>
          </section>
        ))}
        {groups.length === 0 && (
          <p className="icon-picker__empty" role="status">
            Ningún icono coincide. Prueba con otra palabra.
          </p>
        )}
      </div>
    </>
  );
}
