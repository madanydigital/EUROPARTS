import { ArrowRight, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";

/** Jauge de carburant : l'aiguille tombe sur la réserve. */
function FuelGauge() {
  return (
    <svg aria-hidden viewBox="0 0 220 130" className="w-56 sm:w-72">
      <path d="M20 115 A90 90 0 0 1 200 115" fill="none" stroke="rgb(255 255 255 / 0.15)" strokeWidth="14" strokeLinecap="round" />
      <path d="M20 115 A90 90 0 0 1 44 54" fill="none" stroke="var(--color-rouge)" strokeWidth="14" strokeLinecap="round" />
      {[...Array(9)].map((_, i) => {
        const a = Math.PI - (i * Math.PI) / 8;
        const x1 = 110 + Math.cos(a) * 70;
        const y1 = 115 - Math.sin(a) * 70;
        const x2 = 110 + Math.cos(a) * 60;
        const y2 = 115 - Math.sin(a) * 60;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgb(255 255 255 / 0.5)" strokeWidth="2" />;
      })}
      <text x="18" y="100" fill="var(--color-rouge)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="600">
        E
      </text>
      <text x="193" y="100" fill="rgb(255 255 255 / 0.6)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="600">
        F
      </text>
      <g style={{ transformOrigin: "110px 115px", animation: "needle-drop 2.2s var(--ease-snap) 0.3s both" }}>
        <line x1="110" y1="115" x2="110" y2="40" stroke="var(--color-or)" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="110" cy="115" r="9" fill="var(--color-or)" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <section className="on-dark relative overflow-hidden bg-nuit-950 text-white">
      <div aria-hidden className="checker-faint pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <Container className="relative grid min-h-[72vh] items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          {/* Plaque d'immatriculation stylisée (fictive) */}
          <p
            aria-label="Erreur 404"
            className="hero-in inline-flex items-stretch overflow-hidden rounded-lg bg-white text-encre shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)] ring-2 ring-encre"
          >
            <span aria-hidden className="flex w-8 items-end justify-center bg-europe pb-1.5 font-mono text-xs font-semibold text-white sm:w-10">
              F
            </span>
            <span aria-hidden className="px-3 py-2 font-xwide text-[1.85rem] tracking-wide whitespace-nowrap sm:px-6 sm:text-6xl">
              PA-404-GE
            </span>
            <span aria-hidden className="w-8 bg-europe sm:w-10" />
          </p>

          <h1 className="mt-10 font-wide text-[2.6rem] uppercase leading-[0.95] sm:text-6xl">
            <span className="line-mask">
              <span className="line-in" style={{ ["--delay" as string]: "120ms" }}>
                Panne sèche&nbsp;!
              </span>
            </span>
          </h1>
          <p className="hero-in mt-5 max-w-lg text-lg text-white/80" style={{ ["--delay" as string]: "240ms" }}>
            Cette page a calé au bord de la route : elle n&apos;existe pas, ou plus. Le véhicule que vous cherchez a peut-être
            déjà trouvé preneur. On vous remet sur la bonne voie&nbsp;?
          </p>
          <div className="hero-in mt-9 flex flex-col gap-3 sm:flex-row" style={{ ["--delay" as string]: "320ms" }}>
            <ButtonLink href="/vehicules" size="lg" trailingIcon={ArrowRight}>
              Voir nos véhicules
            </ButtonLink>
            <ButtonLink href={telHref} size="lg" variant="outline-light" icon={Phone}>
              Nous appeler
            </ButtonLink>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 lg:items-end">
          <FuelGauge />
          <p className="label-mono text-white/60">Réservoir : vide · Page : introuvable</p>
        </div>
      </Container>
      <div aria-hidden className="checker flag-run h-4" style={{ ["--ck-size" as string]: "16px" }} />
    </section>
  );
}
