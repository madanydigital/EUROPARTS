import Image from "next/image";

/** Les 9 poses de la mascotte (public/mascotte) : largeur et hauteur du fichier. */
const poses = {
  voiture: [673, 1000],
  loupe: [662, 1000],
  tablette: [652, 1000],
  pneu: [778, 850],
  carton: [497, 1000],
  telephone: [670, 1000],
  "bras-croises": [552, 1000],
  coeur: [514, 1000],
  pouce: [678, 1000],
} as const;

export type Pose = keyof typeof poses;

/** Mascotte décorative, ignorée par les lecteurs d'écran. La hauteur se règle avec `className` (ex. h-56). */
export function Mascotte({ pose, className = "", preload = false }: { pose: Pose; className?: string; preload?: boolean }) {
  const [width, height] = poses[pose];
  return (
    <Image
      src={`/mascotte/${pose}.webp`}
      alt=""
      width={width}
      height={height}
      sizes="(min-width: 1024px) 340px, 240px"
      preload={preload}
      className={`pointer-events-none w-auto max-w-none select-none ${className}`}
    />
  );
}
