import type { ReactNode } from "react";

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
