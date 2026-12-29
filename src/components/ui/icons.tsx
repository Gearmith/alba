import type { SVGProps } from "react";
import { HABIT_ICONS, type HabitIconName } from "@/lib/habit-icons";

function Stroke({
  size,
  width,
  d,
  ...rest
}: { size: number; width: number; d: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <path d={d} />
    </svg>
  );
}

export function HabitIcon({
  name,
  size = 24,
}: {
  name: HabitIconName;
  size?: number;
}) {
  return <Stroke size={size} width={1.9} d={HABIT_ICONS[name].path} />;
}

export const CheckIcon = () => (
  <Stroke size={22} width={2.6} d="M5.5 12.5l4.5 4.5 8.5-10" />
);
export const PlusIcon = () => (
  <Stroke size={26} width={2.4} d="M12 5v14M5 12h14" />
);
export const MinusIcon = () => <Stroke size={26} width={2.4} d="M5 12h14" />;
export const CloseIcon = () => (
  <Stroke size={20} width={2.3} d="M6 6l12 12M18 6L6 18" />
);
export const BackIcon = () => (
  <Stroke size={22} width={2.3} d="M14.5 5.5L8 12l6.5 6.5" />
);
export const ForwardIcon = () => (
  <Stroke size={22} width={2.3} d="M9.5 5.5L16 12l-6.5 6.5" />
);
export const ChevronIcon = () => (
  <Stroke size={16} width={2.4} d="M9 5l7 7-7 7" className="chevron" />
);
export const UpIcon = () => (
  <Stroke size={22} width={2.3} d="M6 14.5L12 8.5l6 6" />
);
export const DownIcon = () => (
  <Stroke size={22} width={2.3} d="M6 9.5l6 6 6-6" />
);
export const SearchIcon = () => (
  <Stroke
    size={20}
    width={2.2}
    d="M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.5 15.5L20 20"
  />
);
