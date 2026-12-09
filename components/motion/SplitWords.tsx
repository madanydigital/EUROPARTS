import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * Découpe un titre en mots qui montent l'un après l'autre derrière un masque.
 * Les éléments imbriqués (ex. <span className="text-or">) sont conservés et
 * découpés eux aussi. Les espaces restent des nœuds texte : le titre se lit
 * normalement (lecteurs d'écran, copier-coller, text-balance).
 *
 * - mode "scroll" (défaut) : démarre quand le titre entre à l'écran (moteur JS).
 * - mode "load" : démarre au chargement, en CSS pur (titres en haut de page).
 */
export function SplitWords({
  children,
  mode = "scroll",
  delay = 0,
  step = 55,
}: {
  children: ReactNode;
  mode?: "scroll" | "load";
  /** Délai avant le premier mot (ms) */
  delay?: number;
  /** Écart entre deux mots (ms) */
  step?: number;
}) {
  const counter = { i: 0 };

  const split = (node: ReactNode): ReactNode => {
    if (typeof node === "string" || typeof node === "number") {
      return String(node)
        .split(/(\s+)/)
        .map((part, k) => {
          if (part === "") return null;
          if (/^\s+$/.test(part)) return part;
          const i = counter.i++;
          return (
            <span key={k} className="sw">
              <span className="sw-i" style={{ ["--wi" as string]: i }}>
                {part}
              </span>
            </span>
          );
        });
    }
    if (Array.isArray(node)) return Children.map(node, split);
    if (isValidElement(node)) {
      const el = node as ReactElement<{ children?: ReactNode }>;
      if (el.props.children === undefined) return el;
      return cloneElement(el, undefined, split(el.props.children));
    }
    return node;
  };

  return (
    <span
      className={`split ${mode === "load" ? "split-load" : ""}`}
      data-reveal={mode === "scroll" ? "words" : undefined}
      style={{ ["--d0" as string]: `${delay}ms`, ["--ws" as string]: `${step}ms` }}
    >
      {split(children)}
    </span>
  );
}
