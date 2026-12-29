import type { CSSProperties } from "react";

const STARS = [
  [8, 30, 2],
  [22, 150, 2],
  [35, 34, 3],
  [48, 128, 2],
  [58, 26, 2],
  [67, 92, 3],
  [78, 44, 2],
  [90, 74, 2],
  [94, 180, 3],
];

/** Punto del recorrido del sol: 0 es el amanecer y 1, el día completo. */
function pathPoint(t: number): CSSProperties {
  const u = 1 - t;
  return {
    left: `${u * u * 20 + 2 * t * u * 38.5 + t * t * 80}%`,
    top: `${u * u * 292 + 2 * t * u * 150 + t * t * 180}px`,
  };
}

/** Con muchos hábitos las marcas se achican y al final desaparecen. */
function markSize(marks: number): number {
  if (marks > 24) return 0;
  return marks > 8 ? 4 : 7;
}

/** El sol sube con el avance del día y hay una marca por hábito. */
export function Sky({ ratio, marks }: { ratio: number; marks: number }) {
  const size = markSize(marks);

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky__day">
        <div className="sky__layer sky__layer--0" />
        <div
          className="sky__layer sky__layer--50"
          style={{ opacity: Math.min(1, ratio * 2) }}
        />
        <div
          className="sky__layer sky__layer--100"
          style={{ opacity: Math.max(0, ratio * 2 - 1) }}
        />
      </div>
      <div className="sky__night">
        <div className="sky__layer sky__layer--night" />
        {STARS.map(([x, y, size]) => (
          <span
            key={x}
            className="sky__star"
            style={{ left: `${x}%`, top: y, width: size, height: size }}
          />
        ))}
      </div>
      <svg
        className="sky__path"
        viewBox="0 0 100 350"
        preserveAspectRatio="none"
      >
        <path
          d="M20 292Q38.5 150 80 180"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {Array.from({ length: marks }, (_, i) => (
        <span
          key={i}
          className="sky__mark"
          style={{ ...pathPoint((i + 1) / marks), width: size, height: size }}
        />
      ))}
      <div className="sky__astro" style={pathPoint(ratio)} />
      <div className="sky__ground" />
    </div>
  );
}
