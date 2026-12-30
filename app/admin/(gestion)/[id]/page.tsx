import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { VehicleForm } from "@/components/admin/VehicleForm";
import { lireVehicule } from "@/lib/admin";

export const metadata: Metadata = { title: "Modifier un véhicule" };

export default async function ModifierPage({ params }: { params: Promise<{ id: string }> }) {
  const v = await lireVehicule((await params).id);
  if (!v) redirect("/admin?fait=absent");
  return (
    <AdminPage back title={`${v.marque} ${v.modele}`}>
      <VehicleForm vehicule={v} />
    </AdminPage>
  );
}
