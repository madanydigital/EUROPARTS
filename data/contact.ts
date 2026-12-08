/** Types de demande proposés dans le formulaire de contact. */
export const requestTypes = [
  { value: "achat", label: "Achat d'un véhicule" },
  { value: "essai", label: "Essai" },
  { value: "reprise", label: "Reprise de mon véhicule" },
  { value: "piece", label: "Pièce détachée" },
  { value: "atelier", label: "Atelier / entretien" },
  { value: "carte-grise", label: "Carte grise" },
  { value: "autre", label: "Autre" },
] as const;

export type RequestType = (typeof requestTypes)[number]["value"];

export function isRequestType(v: unknown): v is RequestType {
  return typeof v === "string" && requestTypes.some((t) => t.value === v);
}

export function requestTypeLabel(v: RequestType): string {
  return requestTypes.find((t) => t.value === v)?.label ?? v;
}
