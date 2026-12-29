import type { Metadata } from "next";
import { AppearanceSettings } from "@/components/settings/AppearanceSettings";
import { HabitsSettings } from "@/components/settings/HabitsSettings";
import { DataSettings } from "@/components/settings/DataSettings";

export const metadata: Metadata = {
  title: "Ajustes",
};

export default function AjustesPage() {
  return (
    <div className="subpage">
      <header className="subpage__head">
        <h1 className="subpage__title">Ajustes</h1>
        <p className="subpage__lead">Haz que Alba se sienta tuya.</p>
      </header>

      <AppearanceSettings />
      <HabitsSettings />
      <DataSettings />
    </div>
  );
}
