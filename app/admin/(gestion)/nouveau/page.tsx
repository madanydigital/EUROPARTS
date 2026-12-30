import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/AdminPage";
import { VehicleForm } from "@/components/admin/VehicleForm";
import { exigerAdministrateur } from "@/lib/admin";

export const metadata: Metadata = { title: "Ajouter un véhicule" };

export default async function NouveauPage() {
  await exigerAdministrateur();
  return (
    <AdminPage back title="Ajouter un véhicule">
      <VehicleForm />
    </AdminPage>
  );
}
