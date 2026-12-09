import type { ReactNode } from "react";
import type { VehicleNote } from "@/lib/types";

/**
 * Marqueurs jaunes de la phase de test ([MANQUANT], [À VÉRIFIER], [À COMPLÉTER])
 * et bandeau « Version de test ». Masqués par défaut : pour les réafficher,
 * mettre NEXT_PUBLIC_SHOW_MARKERS=true (.env.local) puis relancer le site.
 * La liste des points à régler reste dans A-COMPLETER.md.
 */
export const showMarkers = process.env.NEXT_PUBLIC_SHOW_MARKERS === "true";

export function Missing({ children, className = "" }: { children: ReactNode; className?: string }) {
  if (!showMarkers) return null;
  return <span className={`marker ${className}`}>[MANQUANT : {children}]</span>;
}

export function ToVerify({ children, className = "" }: { children?: ReactNode; className?: string }) {
  if (!showMarkers) return null;
  return (
    <span className={`marker ${className}`}>
      [À VÉRIFIER{children ? <> : {children}</> : null}]
    </span>
  );
}

export function ToComplete({ children, className = "" }: { children: ReactNode; className?: string }) {
  if (!showMarkers) return null;
  return <span className={`marker ${className}`}>[À COMPLÉTER : {children}]</span>;
}

/** Marqueur issu de `notes` d'un véhicule. `short` remplace le texte (cartes compactes). */
export function NoteMarker({ note, short, className = "" }: { note?: VehicleNote; short?: string; className?: string }) {
  if (!note || !showMarkers) return null;
  const text = short ?? note.text;
  return note.kind === "verify" ? (
    <ToVerify className={className}>{text}</ToVerify>
  ) : (
    <ToComplete className={className}>{text}</ToComplete>
  );
}
