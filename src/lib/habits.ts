import {
  Apple,
  Ban,
  Bed,
  Bike,
  BookOpen,
  Brain,
  Broom,
  CigaretteOff,
  CircleCheck,
  Code,
  Coffee,
  Droplets,
  Dumbbell,
  Flower2,
  Focus,
  Footprints,
  GlassWater,
  Hash,
  HeartPulse,
  Languages,
  Leaf,
  Moon,
  Music,
  NotebookPen,
  Palette,
  Pencil,
  Pill,
  PiggyBank,
  Salad,
  Smartphone,
  Sun,
  Wallet,
  type LucideIcon,
} from "lucide-react";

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
};

export const HABIT_ICONS = {
  droplets: Droplets,
  "glass-water": GlassWater,
  dumbbell: Dumbbell,
  bike: Bike,
  footprints: Footprints,
  salad: Salad,
  apple: Apple,
  pill: Pill,
  "heart-pulse": HeartPulse,
  brain: Brain,
  focus: Focus,
  "book-open": BookOpen,
  pencil: Pencil,
  "notebook-pen": NotebookPen,
  languages: Languages,
  code: Code,
  music: Music,
  palette: Palette,
  moon: Moon,
  bed: Bed,
  sun: Sun,
  coffee: Coffee,
  "flower-2": Flower2,
  leaf: Leaf,
  broom: Broom,
  wallet: Wallet,
  "piggy-bank": PiggyBank,
  smartphone: Smartphone,
  "cigarette-off": CigaretteOff,
  ban: Ban,
} as const satisfies Record<string, LucideIcon>;

export type HabitIconName = keyof typeof HABIT_ICONS;

export const HABIT_ICON_NAMES = Object.keys(HABIT_ICONS) as HabitIconName[];

export const ICON_LABELS: Record<HabitIconName, string> = {
  droplets: "Agua",
  "glass-water": "Beber",
  dumbbell: "Ejercicio",
  bike: "Bici",
  footprints: "Caminar",
  salad: "Comer sano",
  apple: "Fruta",
  pill: "Medicina",
  "heart-pulse": "Salud",
  brain: "Mente",
  focus: "Concentración",
  "book-open": "Leer",
  pencil: "Escribir",
  "notebook-pen": "Diario",
  languages: "Idioma",
  code: "Código",
  music: "Música",
  palette: "Arte",
  moon: "Dormir",
  bed: "Descanso",
  sun: "Mañana",
  coffee: "Café",
  "flower-2": "Calma",
  leaf: "Naturaleza",
  broom: "Limpieza",
  wallet: "Dinero",
  "piggy-bank": "Ahorrar",
  smartphone: "Móvil",
  "cigarette-off": "No fumar",
  ban: "Evitar",
};

export const HABIT_TYPES = ["count", "check", "avoid"] as const;

export type HabitType = (typeof HABIT_TYPES)[number];

export const HABIT_TYPE_INFO: Record<
  HabitType,
  { title: string; description: string; Icon: LucideIcon }
> = {
  count: {
    title: "Cantidad",
    description: "Suma vasos, minutos, páginas…",
    Icon: Hash,
  },
  check: {
    title: "Hecho o no hecho",
    description: "Una vez al día: lo haces o no.",
    Icon: CircleCheck,
  },
  avoid: {
    title: "Evitar",
    description: "Para lo que quieres no hacer.",
    Icon: Ban,
  },
};

export type Habit = {
  id: string;
  name: string;
  icon: HabitIconName;
  color: HabitColor;
  type: HabitType;
  /** Meta diaria. En «check» y «avoid» siempre es 1. */
  goal: number;
  /** Cuánto suma cada toque en «count». En el resto siempre es 1. */
  step: number;
  unitOne: string;
  unitMany: string;
  /** 0 = lunes … 6 = domingo */
  weekdays: number[];
  createdAt: string;
};

export type HabitDraft = Omit<Habit, "id" | "createdAt">;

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
