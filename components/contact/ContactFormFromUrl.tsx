"use client";

import { useSearchParams } from "next/navigation";
import { isRequestType } from "@/data/contact";
import { getVehicle, vehicleLabel } from "@/data/vehicles";
import { ContactForm } from "@/components/contact/ContactForm";

/**
 * Pré-remplit le formulaire depuis l'URL :
 * /contact?type=essai&vehicule=<id>  ou  /contact?type=piece
 */
export function ContactFormFromUrl() {
  const params = useSearchParams();
  const type = params.get("type");
  const vehicleId = params.get("vehicule");
  const vehicle = vehicleId ? getVehicle(vehicleId) : undefined;

  return (
    <ContactForm
      key={`${type ?? ""}-${vehicleId ?? ""}`}
      initialType={isRequestType(type) ? type : undefined}
      vehicleLabel={vehicle ? `${vehicleLabel(vehicle)} · réf. ${vehicle.id}` : undefined}
    />
  );
}
