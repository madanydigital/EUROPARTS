import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { AdminPage } from "@/components/admin/AdminPage";
import { type Message, VehicleList } from "@/components/admin/VehicleList";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { lireVehicules } from "@/lib/admin";
import { pourAccueil } from "@/lib/stock";

export const metadata: Metadata = { title: "Mes véhicules" };

export default async function MesVehiculesPage({ searchParams }: { searchParams: Promise<{ fait?: string; id?: string }> }) {
  const vehicules = await lireVehicules();
  const { fait, id } = await searchParams;
  const v = vehicules.find((x) => x.id === id);

  // Retour du formulaire
  let arrivee: Message | undefined;
  if (fait === "absent") arrivee = { texte: "Ce véhicule n’existe plus.", erreur: true };
  else if (v) {
    arrivee = {
      texte: `${v.marque} ${v.modele} : ${fait === "ajoute" ? "c’est en ligne." : "vos changements sont enregistrés."}`,
      lien: v.statut === "en_ligne" ? `/vehicules/${v.id}` : undefined,
    };
  }
  return (
    <AdminPage
      title="Mes véhicules"
      action={
        <ButtonLink href="/admin/nouveau" size="lg" icon={Plus} className="shrink-0">
          Ajouter un véhicule
        </ButtonLink>
      }
    >
      <Container className="pt-6 pb-32 lg:pt-10">
        <VehicleList vehicules={vehicules} accueil={pourAccueil(vehicules.filter((x) => x.statut === "en_ligne")).map((x) => x.id)} arrivee={arrivee} />
      </Container>
    </AdminPage>
  );
}
