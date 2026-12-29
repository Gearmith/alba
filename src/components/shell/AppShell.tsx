import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { AppearanceToggle } from "@/components/theme/AppearanceToggle";
import { SaveErrorNotice } from "@/components/shell/SaveErrorNotice";
import { DesktopNav, MobileNav } from "@/components/shell/Nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <Link
            href="/"
            className="brand glass glass--float pill"
            aria-label="Alba, ir a Hoy"
          >
            <BrandMark size={26} />
            <span className="brand__name">Alba</span>
          </Link>
          <DesktopNav />
          <AppearanceToggle />
        </div>
      </header>
      <main id="contenido" className="page" tabIndex={-1}>
        <SaveErrorNotice />
        {children}
      </main>
      <MobileNav />
    </>
  );
}
