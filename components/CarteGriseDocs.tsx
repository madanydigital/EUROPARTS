import { ExternalLink, FileText, Landmark } from "lucide-react";
import { carteGriseDocuments } from "@/data/documents";
import { ToVerify } from "@/components/ui/Marker";

/** Liens vers les formulaires officiels (aucun PDF hébergé sur le site). */
export function CarteGriseDocs() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {carteGriseDocuments.map((doc) => {
        const Icon = doc.reference?.startsWith("Cerfa") ? FileText : Landmark;
        return (
          <li key={doc.url} className="reveal">
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full items-start gap-4 rounded-lg border border-ligne bg-white p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-europe hover:shadow-[0_14px_30px_-22px_rgb(15_47_95/0.55)]"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-europe-50 text-europe transition-colors group-hover:bg-europe group-hover:text-white">
                <Icon aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                {doc.reference && (
                  <span className="block text-sm font-semibold uppercase tracking-[0.12em] text-europe">
                    {doc.reference}
                  </span>
                )}
                <span className="mt-0.5 block font-display text-xl font-bold leading-tight text-nuit">{doc.title}</span>
                <span className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                  {doc.source}
                  <ExternalLink aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                {!doc.verified && <ToVerify className="mt-2 inline-block">lien officiel</ToVerify>}
              </span>
              <span className="sr-only"> (site officiel, s&apos;ouvre dans un nouvel onglet)</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
