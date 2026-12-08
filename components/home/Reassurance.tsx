import { FileCheck, Repeat, ShieldCheck, Tags } from "lucide-react";
import { Container } from "@/components/ui/Container";

const items = [
  { icon: ShieldCheck, label: "Garantie professionnelle" },
  { icon: Tags, label: "Toutes marques" },
  { icon: Repeat, label: "Reprise de votre véhicule" },
  { icon: FileCheck, label: "Démarches carte grise incluses" },
];

/** Bandeau de réassurance : 4 éléments courts. */
export function Reassurance() {
  return (
    <section aria-label="Nos engagements" className="border-b border-ligne bg-white">
      <Container>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, label }, i) => (
            <li
              key={label}
              className={`reveal flex flex-col items-start gap-3 py-6 sm:flex-row sm:items-center sm:gap-4 sm:py-8 ${
                i % 2 === 0 ? "pr-3 sm:pr-6" : "border-l border-ligne pl-4 sm:pl-6"
              } ${i >= 2 ? "border-t border-ligne lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-europe-50 text-europe">
                <Icon aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
              <span className="font-display text-lg font-semibold uppercase leading-tight tracking-wide text-nuit sm:text-xl">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
