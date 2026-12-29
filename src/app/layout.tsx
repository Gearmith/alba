import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";

/* En iPhone y Mac se usa SF; Inter solo se descarga donde no existe. */
const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--fuente-inter",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Alba · Tus hábitos, día a día",
    template: "%s · Alba",
  },
  description:
    "Registra tus hábitos, mira qué te falta hoy y qué días te van mejor.",
  applicationName: "Alba",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F5F9" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1122" },
  ],
};

/**
 * Se ejecuta antes de pintar para que el tema correcto esté listo desde el
 * primer fotograma. Mantener en sintonía con src/lib/appearance.ts.
 */
const APPEARANCE_SCRIPT = `(function(){var a=null;try{a=localStorage.getItem("alba-appearance")}catch(e){}var h=new Date().getHours();document.documentElement.dataset.tema=a==="light"?"dia":a==="dark"?"noche":h<6||h>=18?"noche":"dia"})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      data-tema="dia"
      className={inter.variable}
      suppressHydrationWarning
    >
      <body>
        <Script id="alba-appearance" strategy="beforeInteractive">
          {APPEARANCE_SCRIPT}
        </Script>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
