import Image from "next/image";

/**
 * Logo provisoire (JPEG 140 × 140, fond blanc).
 * Pour passer au fichier HD : déposez-le dans /public et changez `LOGO_SRC`
 * (et les dimensions si ce n'est plus un carré de 140 px).
 * Le fichier actuel étant petit, on ne l'affiche pas à plus de ~70 px.
 */
const LOGO_SRC = "/logo-europarts.jpeg";
const LOGO_WIDTH = 140;
const LOGO_HEIGHT = 140;

type Props = {
  /** Taille d'affichage en px (70 max avec le fichier actuel) */
  size?: number;
  /** Sur fond foncé : le logo est posé dans une pastille blanche */
  onDark?: boolean;
  className?: string;
  preload?: boolean;
};

export function Logo({ size = 56, onDark = false, className = "", preload = false }: Props) {
  const px = Math.min(size, 70);
  const img = (
    <Image
      src={LOGO_SRC}
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      alt="Europarts France"
      preload={preload}
      sizes={`${px}px`}
      style={{ width: px, height: "auto" }}
      className="block"
    />
  );
  if (!onDark) return <span className={`inline-block ${className}`}>{img}</span>;
  return <span className={`inline-block rounded-xl bg-white p-1.5 ${className}`}>{img}</span>;
}
