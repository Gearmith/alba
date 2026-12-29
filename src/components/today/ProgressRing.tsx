import { useId } from "react";

type ProgressRingProps = {
  /** Progreso entre 0 y 1 */
  value: number;
  /** Texto accesible que describe el aro */
  label: string;
};

const SIZE = 160;
const STROKE = 13;

export function ProgressRing({ value, label }: ProgressRingProps) {
  const gradientId = `ring-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const clamped = Math.min(1, Math.max(0, value));
  const radius = (SIZE - STROKE) / 2 - 3;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped);
  const percent = Math.round(clamped * 100);
  const center = SIZE / 2;

  return (
    <div className="day-ring">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
        <defs>
          <linearGradient id={gradientId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff6f9f" />
            <stop offset="50%" stopColor="#ff8a66" />
            <stop offset="100%" stopColor="#ffc65c" />
          </linearGradient>
        </defs>
        <circle
          className="day-ring__track"
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={STROKE}
        />
        <circle
          className="day-ring__value"
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </svg>
      <div className="day-ring__center" aria-hidden="true">
        <span className="day-ring__pct">
          {percent}
          <span className="day-ring__unit">%</span>
        </span>
        <span className="day-ring__caption">del día</span>
      </div>
    </div>
  );
}
