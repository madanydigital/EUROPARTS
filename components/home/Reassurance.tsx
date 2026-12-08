import { FileCheck, Repeat, ShieldCheck, Tags } from "lucide-react";
import { Container } from "@/components/ui/Container";

const items = [
  { icon: ShieldCheck, label: "Garantie professionnelle" },
  { icon: Tags, label: "Toutes marques" },
  { icon: Repeat, label: "Reprise de votre véhicule" },
  { icon: FileCheck, label: "Démarches carte grise incluses" },
];

/** Bandeau de réassurance : 4 engagements, numérotés comme des positions. */
export function Reassurance() {
  return (
    <section aria-label="Nos engagements" className="border-b border-ligne bg-white">
      <Container>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, label }, i) => (
            <li
              key={label}
              className={`reveal group relative flex flex-col gap-4 py-7 sm:py-9 ${
                i % 2 === 0 ? "pr-4 sm:pr-6" : "border-l border-ligne pl-4 sm:pl-6"
              } ${i >= 2 ? "border-t border-ligne lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-md bg-encre text-white transition-colors duration-300 group-hover:bg-europe">
                  <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                </span>
                <span aria-hidden className="font-mono text-xs text-muted">
                  0{i + 1}
                </span>
              </div>
              <span className="font-wide text-[0.95rem] uppercase leading-tight text-encre sm:text-lg">{label}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
