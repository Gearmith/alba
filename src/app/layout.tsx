import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { SkyBackground } from "@/components/sky/SkyBackground";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = {
  title: {
    default: "Alba · Tus hábitos, día a día",
    template: "%s · Alba",
  },
  description:
    "Un cielo que cambia contigo: registra tus hábitos, mira tu progreso y entiende tus días.",
  applicationName: "Alba",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#a6d2ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1334" },
  ],
};

/**
 * Se ejecuta antes de pintar para que el cielo y el tema correctos estén
 * listos desde el primer fotograma (sin destellos). Mantener en sintonía
 * con src/lib/appearance.ts.
 */
const APPEARANCE_SCRIPT = `(function(){try{var a=localStorage.getItem("alba-appearance");if(a!=="light"&&a!=="dark"){a="auto"}var h=new Date().getHours();var p=a==="light"?"day":a==="dark"?"night":h>=5&&h<8?"dawn":h>=8&&h<18?"day":h>=18&&h<21?"dusk":"night";var r=document.documentElement;r.dataset.sky=p;r.dataset.theme=p==="night"?"dark":"light";r.dataset.appearance=a}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      data-sky="day"
      data-theme="light"
      data-appearance="auto"
      suppressHydrationWarning
    >
      <body>
        <Script id="alba-appearance" strategy="beforeInteractive">
          {APPEARANCE_SCRIPT}
        </Script>
        <SkyBackground />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
