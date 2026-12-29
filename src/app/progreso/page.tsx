import type { Metadata } from "next";
import { ProgresoView } from "@/components/progress/ProgresoView";

export const metadata: Metadata = {
  title: "Progreso",
};

export default function ProgresoPage() {
  return <ProgresoView />;
}
