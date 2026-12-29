"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, House, Settings2, type LucideIcon } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

const ITEMS: NavItem[] = [
  { href: "/", label: "Hoy", Icon: House },
  { href: "/progreso", label: "Progreso", Icon: ChartColumn },
  { href: "/ajustes", label: "Ajustes", Icon: Settings2 },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav className="nav-desktop glass glass--float pill" aria-label="Principal">
      {ITEMS.map(({ href, label, Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className="nav-pill"
            aria-current={active ? "page" : undefined}
          >
            <Icon size={18} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="nav-mobile glass pill" aria-label="Principal">
      {ITEMS.map(({ href, label, Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className="nav-tab"
            aria-current={active ? "page" : undefined}
          >
            <Icon size={22} strokeWidth={active ? 2.3 : 1.9} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
