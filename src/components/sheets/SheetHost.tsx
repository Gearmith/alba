"use client";

import { HabitDetailSheet } from "@/components/sheets/HabitDetailSheet";
import { HabitFormSheet } from "@/components/sheets/HabitFormSheet";
import { useAlba } from "@/lib/alba-store";
import { useUi } from "@/lib/ui-store";
import { useNow } from "@/lib/useNow";

export function SheetHost() {
  const { sheet, dayKey } = useUi();
  const { status, data } = useAlba();
  const now = useNow();
  if (!sheet || status !== "ready" || now === null) return null;

  const habit = data.habits.find((item) => item.id === sheet.habitId) ?? null;
  if (sheet.kind === "form") {
    return <HabitFormSheet key={sheet.habitId ?? "nuevo"} habit={habit} />;
  }
  // El hábito pudo borrarse desde otra pestaña.
  if (!habit) return null;
  return (
    <HabitDetailSheet habit={habit} data={data} now={now} dayKey={dayKey} />
  );
}
