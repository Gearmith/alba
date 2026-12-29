import type { MetadataRoute } from "next";
import { LAUNCH_BACKGROUND } from "@/lib/brand";

/** Permite instalar Alba en la pantalla de inicio con su propio icono. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Alba",
    short_name: "Alba",
    description:
      "Registra tus hábitos, mira qué te falta hoy y qué días te van mejor.",
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: LAUNCH_BACKGROUND.light,
    theme_color: LAUNCH_BACKGROUND.light,
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
