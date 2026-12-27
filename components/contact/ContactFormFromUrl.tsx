"use client";

import { useSearchParams } from "next/navigation";
import { isRequestType } from "@/data/contact";
import { ContactForm } from "@/components/contact/ContactForm";

/**
 * Pré-remplit le formulaire depuis l'URL :
 * /contact?type=essai&vehicule=<id>  ou  /contact?type=piece
 */
export function ContactFormFromUrl({ labels }: { labels: Record<string, string> }) {
  const params = useSearchParams();
  const type = params.get("type");
  const vehicleId = params.get("vehicule");
  const label = vehicleId ? labels[vehicleId] : undefined;

  return (
    <ContactForm
      key={`${type ?? ""}-${vehicleId ?? ""}`}
      initialType={isRequestType(type) ? type : undefined}
      vehicleLabel={label ? `${label} · réf. ${vehicleId}` : undefined}
    />
  );
}
