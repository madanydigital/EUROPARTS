import { ViewTransition } from "react";

/**
 * Transition entre les pages : la nouvelle page s'ouvre « en damier »
 * (voir ::view-transition-new(.page-enter) dans globals.css).
 * Le template est recréé à chaque navigation, ce qui déclenche enter/exit.
 * Sans support navigateur ou avec prefers-reduced-motion, rien ne s'anime.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
