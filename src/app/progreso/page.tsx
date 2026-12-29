import type { Metadata } from "next";
import { ProgressView } from "@/components/progress/ProgressView";

export const metadata: Metadata = {
  title: "Progreso",
};

export default function ProgresoPage() {
  return <ProgressView />;
}
