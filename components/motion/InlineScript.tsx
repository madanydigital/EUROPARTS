"use client";

/**
 * Script inline exécuté pendant la lecture du HTML (avant le premier rendu).
 * Type « text/plain » côté client pour éviter l'avertissement de React sur les
 * balises <script> ; voir node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
