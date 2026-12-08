import type { ReactNode } from "react";
import type { VehicleNote } from "@/lib/types";

/**
 * Marqueurs visibles pour la phase de test.
 * Jaune vif, texte noir : ils doivent sauter aux yeux.
 * Ne les retirez pas : renseignez plutôt la donnée dans /data.
 */
export function Missing({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`marker ${className}`}>[MANQUANT : {children}]</span>;
}

export function ToVerify({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <span className={`marker ${className}`}>
      [À VÉRIFIER{children ? <> : {children}</> : null}]
    </span>
  );
}

export function ToComplete({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`marker ${className}`}>[À COMPLÉTER : {children}]</span>;
}

/** Marqueur issu de `notes` d'un véhicule. `short` remplace le texte (cartes compactes). */
export function NoteMarker({ note, short, className = "" }: { note?: VehicleNote; short?: string; className?: string }) {
  if (!note) return null;
  const text = short ?? note.text;
  return note.kind === "verify" ? (
    <ToVerify className={className}>{text}</ToVerify>
  ) : (
    <ToComplete className={className}>{text}</ToComplete>
  );
}
