"use client";

import { DataError } from "@/components/shell/DataError";
import { NavBar } from "@/components/shell/NavBar";
import { NoticeRegion } from "@/components/shell/NoticeRegion";
import { SheetHost } from "@/components/sheets/SheetHost";
import { useAlba } from "@/lib/alba-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const failed = useAlba().status === "error";

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      {!failed && <NavBar />}
      <main id="contenido" tabIndex={-1}>
        {failed ? <DataError /> : children}
      </main>
      <NoticeRegion />
      <SheetHost />
    </>
  );
}
