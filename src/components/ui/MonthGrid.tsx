import type { CSSProperties } from "react";
import { weekdayIndex } from "@/lib/alba";
import { dayAndMonth } from "@/lib/dates";
import type { MonthDay } from "@/lib/stats";
import { DayDisc, percentOf } from "@/components/ui/DayDisc";

function dayLabel({ date, progress }: MonthDay): string {
  const label = dayAndMonth(date);
  return progress === null
    ? `${label}, sin datos`
    : `${label}, ${percentOf(progress)} %`;
}

/** Con `onSelect` cada día es un botón; sin él, el mes es solo de lectura. */
export function MonthGrid({
  days,
  selectedKey,
  onSelect,
}: {
  days: MonthDay[];
  selectedKey?: string;
  onSelect?: (key: string) => void;
}) {
  const offset = {
    "--first-column": weekdayIndex(days[0].date) + 1,
  } as CSSProperties;

  return (
    <div className="month-grid" data-readonly={!onSelect} style={offset}>
      {days.map((day) =>
        onSelect ? (
          <button
            key={day.key}
            type="button"
            className="month-grid__day"
            disabled={day.progress === null}
            aria-label={dayLabel(day)}
            aria-current={day.key === selectedKey ? "date" : undefined}
            onClick={() => onSelect(day.key)}
          >
            <DayDisc
              day={day.date.getDate()}
              progress={day.progress}
              selected={day.key === selectedKey}
            />
          </button>
        ) : (
          <span
            key={day.key}
            className="month-grid__day"
            role="img"
            aria-label={dayLabel(day)}
          >
            <DayDisc
              day={day.date.getDate()}
              progress={day.progress}
              variant="habit"
            />
          </span>
        ),
      )}
    </div>
  );
}
