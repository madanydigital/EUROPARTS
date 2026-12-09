/**
 * Amorce des animations, injectée en script inline dans <head>
 * (voir app/layout.tsx). Elle s'exécute pendant la lecture du HTML, AVANT le
 * premier affichage : la fonction est sérialisée (toString) et doit donc rester
 * autonome, sans variable ni import extérieur.
 *
 * - html[data-motion] active les états « avant apparition » en CSS. Sans JS,
 *   avec prefers-reduced-motion, ou si le moteur (components/motion/
 *   MotionRuntime.tsx) n'a pas démarré au bout de 4 s, tout reste affiché.
 * - html[data-intro="off"] : l'intro « feux de départ » ne se joue qu'à la
 *   première arrivée directe sur l'accueil, une fois par session.
 */
export function motionBoot() {
  const d = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (reduced || sessionStorage.getItem("ep-intro") || location.pathname !== "/") d.setAttribute("data-intro", "off");
    else sessionStorage.setItem("ep-intro", "1");
  } catch {
    d.setAttribute("data-intro", "off");
  }
  if (reduced) return;
  d.setAttribute("data-motion", "");
  setTimeout(() => {
    if (!(window as Window & { __epMotion?: boolean }).__epMotion) d.removeAttribute("data-motion");
  }, 4000);
}
