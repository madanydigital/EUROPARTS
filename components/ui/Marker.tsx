import type { ReactNode } from "react";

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
