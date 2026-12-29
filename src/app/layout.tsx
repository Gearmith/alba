import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";
import { Splash } from "@/components/shell/Splash";
import {
  LAUNCH_BACKGROUND,
  LAUNCH_BOOT_SCRIPT,
  LAUNCH_SCREENS,
} from "@/lib/brand";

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
  icons: {
    icon: { url: "/icons/alba.svg", type: "image/svg+xml" },
    apple: { url: "/icons/apple-180.png", sizes: "180x180" },
  },
  appleWebApp: {
    title: "Alba",
    statusBarStyle: "default",
    startupImage: LAUNCH_SCREENS.map(({ name, media }) => ({
      url: `/splash/${name}`,
      media,
    })),
  },
  // Next.js solo escribe el nombre estándar; iOS muestra las imágenes de
  // inicio únicamente con el suyo.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: LAUNCH_BACKGROUND.light },
    { media: "(prefers-color-scheme: dark)", color: LAUNCH_BACKGROUND.dark },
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
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: APPEARANCE_SCRIPT + LAUNCH_BOOT_SCRIPT,
          }}
        />
      </head>
      <body>
        <Splash />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
