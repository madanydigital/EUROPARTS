import type { Address, OpeningDay, TimeSlot, Vehicle } from "@/lib/types";

const priceFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const numberFormatter = new Intl.NumberFormat("fr-FR");

export const formatPrice = (n: number) => priceFormatter.format(n);
export const formatKm = (n: number) => `${numberFormatter.format(n)} km`;
export const formatNumber = (n: number) => numberFormatter.format(n);

/** « Peugeot 208 II 1.2 PureTech 100 ch » (la version est facultative) */
export const vehicleName = (v: Pick<Vehicle, "marque" | "modele" | "version">) => [v.marque, v.modele, v.version].filter(Boolean).join(" ");
export const vehicleLabel = (v: Vehicle) => `${vehicleName(v)} (${v.annee})`;

/** Boîte de vitesses : "Manuelle, 6 rapports", sans répéter le type s'il figure déjà dans le détail. */
export function formatBoite(boite: string, detail?: string): string {
  if (!detail) return boite;
  return detail.toLowerCase().startsWith(boite.toLowerCase()) ? detail : `${boite}, ${detail}`;
}

/**
 * Véhicule de moins de 4 ans : pas encore soumis au contrôle technique.
 * Calculé quand la page est refaite, d'après `miseEnCirculation` ("MM/AAAA").
 */
export function moinsDe4Ans(v: Pick<Vehicle, "miseEnCirculation">, now = new Date()): boolean {
  const m = v.miseEnCirculation?.match(/^(\d{2})\/(\d{4})$/);
  if (!m) return false;
  return (now.getFullYear() - Number(m[2])) * 12 + (now.getMonth() + 1 - Number(m[1])) < 48;
}

/** "08:30" -> "8h30" */
export function formatTime(t: string): string {
  const [h, m] = t.split(":");
  return `${Number(h)}h${m}`;
}

export function formatSlots(slots: TimeSlot[]): string {
  if (slots.length === 0) return "Fermé";
  return slots.map((s) => `${formatTime(s.open)} – ${formatTime(s.close)}`).join(" / ");
}

/** Regroupe les jours consécutifs aux horaires identiques : "Lundi – Vendredi". */
export function groupHours(days: OpeningDay[]): { label: string; value: string; closed: boolean }[] {
  const groups: { from: string; to: string; value: string; closed: boolean }[] = [];
  for (const d of days) {
    const value = formatSlots(d.slots);
    const last = groups.at(-1);
    if (last && last.value === value) last.to = d.label;
    else groups.push({ from: d.label, to: d.label, value, closed: d.slots.length === 0 });
  }
  return groups.map((g) => ({
    label: g.from === g.to ? g.from : `${g.from} – ${g.to}`,
    value: g.value,
    closed: g.closed,
  }));
}

export function addressLines(a: Address): string[] {
  return [a.complement ? `${a.street}, ${a.complement}` : a.street, `${a.postalCode} ${a.city}`];
}

export function addressOneLine(a: Address): string {
  return addressLines(a).join(", ");
}

export function mapsSearchUrl(a: Address): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressOneLine(a))}`;
}

export function mapsDirectionsUrl(a: Address): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressOneLine(a))}`;
}

export function mapsEmbedUrl(a: Address): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(addressOneLine(a))}&output=embed`;
}
