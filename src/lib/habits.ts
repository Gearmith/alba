import type { HabitIconName } from "@/lib/habit-icons";

export type { HabitIconName };

export const HABIT_COLORS = [
  "blue",
  "orange",
  "indigo",
  "green",
  "pink",
  "teal",
  "purple",
  "yellow",
  "red",
  "lime",
  "brown",
  "gray",
] as const;

export type HabitColor = (typeof HABIT_COLORS)[number];

export const COLOR_LABELS: Record<HabitColor, string> = {
  blue: "Azul",
  orange: "Naranja",
  indigo: "Índigo",
  green: "Verde",
  pink: "Rosa",
  teal: "Turquesa",
  purple: "Morado",
  yellow: "Amarillo",
  red: "Rojo",
  lime: "Lima",
  brown: "Café",
  gray: "Gris",
};

/** Clase que define `--tono` con el color del hábito. */
export function toneClass(color: HabitColor): string {
  return `tone-${color}`;
}

export const HABIT_TYPES = ["count", "check", "avoid"] as const;

export type HabitType = (typeof HABIT_TYPES)[number];

export const HABIT_TYPE_INFO: Record<
  HabitType,
  { title: string; help: string }
> = {
  count: { title: "Contar", help: "Suma poco a poco hasta llegar a tu meta." },
  check: { title: "Hacer", help: "Lo marcas una vez al día." },
  avoid: { title: "Evitar", help: "Lo marcas al final del día si lo evitaste." },
};

/** Lo que decide si un día toca y si está completo. */
export type HabitRule = {
  type: HabitType;
  /** Meta diaria, hasta con dos decimales. En «check» y «avoid» siempre es 1. */
  goal: number;
  /** Cuánto suma cada toque en «count». En el resto siempre es 1. */
  step: number;
  unitOne: string;
  unitMany: string;
  /** 0 = lunes … 6 = domingo */
  weekdays: number[];
};

/** Regla que valió hasta el día anterior a `until`. */
export type PastRule = HabitRule & { until: string };

/** Pausa desde `from` hasta el día anterior a `to`; null si sigue abierta. */
export type HabitBreak = { from: string; to: string | null };

export type HabitDraft = HabitRule & {
  name: string;
  icon: HabitIconName;
  color: HabitColor;
};

export type Habit = HabitDraft & {
  id: string;
  createdAt: string;
  /** De la más antigua a la más reciente. Ver `habit-history.ts`. */
  past?: PastRule[];
  breaks?: HabitBreak[];
  archived?: true;
};

export const WEEKDAY_LETTERS = ["L", "M", "X", "J", "V", "S", "D"] as const;
export const WEEKDAY_NAMES = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

/** Minúsculas y sin tildes, para comparar y buscar. */
export function plainText(text: string): string {
  return text
    .trim()
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Gana la primera regla que coincide.
const ICON_RULES: Array<[RegExp, HabitIconName]> = [
  [/agua/, "droplets"],
  [/beb|tomar/, "glass-water"],
  [/ejerc|gim|pesas|entren/, "dumbbell"],
  [/bici/, "bike"],
  [/fum/, "cigarette-off"],
  [/ingl|idiom|franc|portug|alem/, "languages"],
  [/estud|univer|curso/, "graduation-cap"],
  [/\bleer|lectura|libro/, "book-open"],
  [/diario/, "notebook-pen"],
  [/escrib/, "pencil"],
  [/camin|corr|andar|pasos/, "footprints"],
  [/dorm|acost/, "moon"],
  [/madrug|despert/, "alarm-clock"],
  [/medit|yoga|calma/, "flower-2"],
  [/respir/, "wind"],
  [/program|codig/, "code"],
  [/concentr|foco/, "focus"],
  [/guitar/, "guitar"],
  [/music|piano|cantar/, "music"],
  [/dibuj|pint/, "palette"],
  [/plant|regar/, "sprout"],
  [/limpi|orden|aseo/, "broom"],
  [/ahorr/, "piggy-bank"],
  [/gast|dinero|plata/, "wallet"],
  [/pastill|medic|vitam/, "pill"],
  [/fruta/, "apple"],
  [/verdur/, "carrot"],
  [/cocin/, "cooking-pot"],
  [/azucar|dulce/, "candy-off"],
  [/alcohol|cerveza|licor/, "wine-off"],
  [/cafe/, "coffee"],
  [/celular|movil|telefono|redes/, "smartphone"],
  [/perro/, "dog"],
  [/gato/, "cat"],
  [/llamar|familia|mama|papa/, "phone"],
  [/jug|videoj/, "gamepad"],
  [/nad/, "waves"],
  [/estir/, "stretch"],
];

/** Icono que corresponde a lo que se escribe en el nombre. */
export function iconForName(name: string): HabitIconName {
  const text = plainText(name);
  return ICON_RULES.find(([rule]) => rule.test(text))?.[1] ?? "circle-check";
}

/** Unidades frecuentes, con la meta y el paso que propone cada una. */
export const UNITS = [
  { many: "vasos", goal: 8, step: 1 },
  { many: "minutos", goal: 30, step: 5 },
  { many: "páginas", goal: 20, step: 5 },
  { many: "veces", goal: 3, step: 1 },
  { many: "pasos", goal: 8000, step: 1000 },
  { many: "km", goal: 5, step: 0.5 },
  { many: "horas", goal: 8, step: 0.5 },
  { many: "litros", goal: 2, step: 0.25 },
];

/** «flexiones» → «flexión», «veces» → «vez». El resultado se puede corregir. */
export function singularize(many: string): string {
  const text = many.trim();
  if (text === "meses") return "mes";
  if (/iones$/.test(text)) return `${text.slice(0, -5)}ión`;
  if (/ces$/.test(text)) return `${text.slice(0, -3)}z`;
  if (/[lrndj]es$/.test(text)) return text.slice(0, -2);
  return text.replace(/s$/, "");
}
