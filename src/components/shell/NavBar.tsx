"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlusIcon } from "@/components/ui/icons";
import { openForm, selectDay } from "@/lib/ui-store";
import { mountLens } from "@/lib/vidrio";

const TABS = [
  { href: "/", label: "Hoy" },
  { href: "/progreso", label: "Progreso" },
  { href: "/ajustes", label: "Ajustes" },
];

export function NavBar() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const active = TABS.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href),
  );

  useEffect(() => {
    const pieces = barRef.current?.querySelectorAll<HTMLElement>("[data-lente]");
    if (!pieces) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) mountLens(entry.target as HTMLElement);
    });
    pieces.forEach((piece) => observer.observe(piece));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bar" ref={barRef}>
      <nav className="bar__nav vidrio" data-lente="4" aria-label="Principal">
        <span className="bar__brand">Alba</span>
        <div className="bar__tabs">
          {active >= 0 && (
            <span
              className="bar__drop"
              aria-hidden="true"
              style={{ "--tab": active } as CSSProperties}
            />
          )}
          {TABS.map(({ href, label }, index) => (
            <Link
              key={href}
              href={href}
              className="bar__tab"
              aria-current={index === active ? "page" : undefined}
              onClick={() => selectDay(null)}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>
      <button
        type="button"
        className="bar__new vidrio accion"
        data-lente="2"
        aria-label="Nuevo hábito"
        onClick={() => openForm()}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
