/**
 * Compteur façon odomètre : chaque chiffre défile sur un rouleau jusqu'à sa
 * valeur quand le nombre entre à l'écran. Les autres caractères (espaces,
 * « € », « km ») restent fixes. Le texte réel est lu par les lecteurs d'écran.
 * Sans JS ou avec prefers-reduced-motion : la valeur s'affiche directement.
 */
export function Odometer({ value, className = "" }: { value: string; className?: string }) {
  const chars = [...value];
  const digitCount = chars.filter((c) => /\d/.test(c)).length;
  let di = 0;
  return (
    <span className={`odo ${className}`} data-reveal="odo">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="odo-row">
        {chars.map((c, k) => {
          if (!/\d/.test(c)) {
            return (
              <span key={k} className="odo-char">
                {c}
              </span>
            );
          }
          // Les rouleaux de droite tournent plus longtemps, comme un vrai compteur
          const pos = di++;
          return (
            <span key={k} className="odo-col" style={{ ["--n" as string]: c, ["--p" as string]: pos, ["--pr" as string]: digitCount - 1 - pos }}>
              <span className="odo-strip">
                {Array.from({ length: 20 }, (_, j) => (
                  <span key={j}>{j % 10}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
