"use client";

import { RotateCcw } from "lucide-react";
import { AdminPage } from "@/components/admin/AdminPage";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function Erreur({ retry }: { error: unknown; retry: () => void }) {
  return (
    <AdminPage title="La page ne s’affiche pas">
      <Container className="pt-8 pb-28">
        <p className="max-w-lg text-lg">La base des véhicules n’a pas répondu. Vérifiez votre connexion internet, puis réessayez. Vos véhicules sont toujours là.</p>
        <button type="button" onClick={() => retry()} className={buttonClasses("primary", "lg", "mt-7")}>
          <RotateCcw aria-hidden className="size-5" />
          Réessayer
        </button>
      </Container>
    </AdminPage>
  );
}
