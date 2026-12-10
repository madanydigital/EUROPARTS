import Image from "next/image";
import { Camera, Car, Cog, Wrench } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Missing, showMarkers } from "@/components/ui/Marker";
import { CtaFinal } from "@/components/CtaFinal";
import { Odometer } from "@/components/motion/Odometer";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Le garage",
  description:
    "Europarts France, entreprise automobile indépendante à Saint-Quentin-Fallavier depuis 2004 : véhicules d'occasion garantis, pièces détachées et atelier.",
  path: "/le-garage",
});

const pillars = [
  {
    icon: Car,
    title: "Véhicules d'occasion",
    text: "Particuliers et utilitaires toutes marques, vendus avec une garantie professionnelle.",
  },
  { icon: Cog, title: "Pièces détachées", text: "Pièces neuves et d'occasion." },
  { icon: Wrench, title: "Atelier", text: "Mécanique, carrosserie et pneus." },
];

// Galerie : une grande photo, puis quatre plus petites.
const tile = ["sm:col-span-2 sm:row-span-2", "", "", "", ""];

export default function GaragePage() {
  return (
    <>
      <PageHeader
        index="03"
        eyebrow="Le garage"
        title="Indépendant depuis 2004"
        intro={`Europarts France accueille ses clients à ${site.city}, en Isère.`}
      />

      <section aria-labelledby="qui-titre" className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading id="qui-titre" eyebrow="Qui sommes-nous" title="Une équipe à l'écoute" />
            <div className="reveal mt-7 space-y-4 text-lg text-pretty">
              <p>
                Créée en {site.foundingYear}, Europarts France est une entreprise automobile indépendante installée à {site.city}.
              </p>
              <p>
                Notre équipe vous accompagne avant et après l&apos;achat : choix du véhicule, reprise, démarches carte grise, puis
                entretien à l&apos;atelier.
              </p>
            </div>
          </div>

          {/* Fiche d'identité, façon plaque de châssis */}
          <dl className="reveal on-dark relative grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl bg-white/10 text-white lg:col-span-5">
            <div aria-hidden className="checker absolute inset-x-0 top-0 h-2.5" style={{ ["--ck-size" as string]: "10px" }} />
            <div className="bg-nuit-950 p-4 pt-8 sm:p-6 sm:pt-8">
              <dt className="label-mono text-white/60">Création</dt>
              <dd className="mt-2 font-xwide text-5xl leading-none tabular-nums text-or">
                <Odometer value={String(site.foundingYear)} />
              </dd>
            </div>
            <div className="bg-nuit-950 p-4 pt-8 sm:p-6 sm:pt-8">
              <dt className="label-mono text-white/60">Statut</dt>
              <dd className="mt-2 font-wide text-base uppercase leading-tight break-words sm:text-xl">Indépendant</dd>
            </div>
            <div className="col-span-2 bg-nuit-950 p-6">
              <dt className="label-mono text-white/60">Implantation</dt>
              <dd className="mt-2 font-wide text-2xl uppercase leading-tight">{site.city} (38)</dd>
            </div>
          </dl>
        </Container>
      </section>

      <section aria-labelledby="metiers-titre" className="bg-beton py-16 sm:py-24">
        <Container>
          <SectionHeading id="metiers-titre" eyebrow="Nos métiers" title="Trois activités, un seul interlocuteur" />
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="reveal group relative overflow-hidden rounded-2xl bg-white p-7 ring-1 ring-ligne sm:p-8">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-6 -right-2 font-xwide text-[8rem] leading-none text-transparent transition-colors duration-500 [-webkit-text-stroke:1.5px_var(--color-ligne)] group-hover:[-webkit-text-stroke-color:var(--color-europe-100)]"
                >
                  {i + 1}
                </span>
                <span className="relative flex size-14 items-center justify-center rounded-lg bg-encre text-white transition-colors duration-300 group-hover:bg-europe">
                  <Icon aria-hidden className="size-7" strokeWidth={1.6} />
                </span>
                <h3 className="relative mt-7 font-wide text-xl uppercase text-encre">{title}</h3>
                <p className="relative mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="galerie-titre" className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading id="galerie-titre" eyebrow="En images" title="Le garage et l'équipe" />
            {showMarkers && site.media.garagePhotos.some((p) => !p.src) && (
              <p>
                <Missing>photos de l&apos;atelier et de l&apos;équipe</Missing>
              </p>
            )}
          </div>
          <ul className="mt-10 grid auto-rows-[200px] grid-cols-1 gap-3 sm:auto-rows-[210px] sm:grid-cols-4 lg:auto-rows-[240px]">
            {site.media.garagePhotos.map((photo, i) => (
              <li key={photo.alt} className={`${photo.src ? "group" : "reveal"} relative overflow-hidden rounded-2xl ${tile[i] ?? ""}`}>
                {photo.src ? (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 25vw, 100vw"}
                    className="reveal-ck object-cover object-[center_78%] transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.04]"
                  />
                ) : (
                  // Emplacement stylisé : cadre de visée sur fond nuit, en attendant la photo
                  <div className="on-dark checker-faint relative flex size-full flex-col items-center justify-center gap-3 bg-nuit p-5 text-center text-white">
                    <span aria-hidden className="absolute top-4 left-4 size-6 border-t-2 border-l-2 border-or" />
                    <span aria-hidden className="absolute top-4 right-4 size-6 border-t-2 border-r-2 border-or" />
                    <span aria-hidden className="absolute bottom-4 left-4 size-6 border-b-2 border-l-2 border-or" />
                    <span aria-hidden className="absolute right-4 bottom-4 size-6 border-r-2 border-b-2 border-or" />
                    <span aria-hidden className="label-mono absolute top-5 left-1/2 -translate-x-1/2 text-[0.6rem] text-white/50">
                      Photo {String(i + 1).padStart(2, "0")} / 05
                    </span>
                    <Camera aria-hidden className="size-9 text-white/60" strokeWidth={1.25} />
                    <span className="font-wide text-sm uppercase">{photo.alt}</span>
                    <Missing>photo</Missing>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CtaFinal title="Passez nous voir" text="Le plus simple reste encore de venir découvrir nos véhicules sur place, ou de nous appeler." />
    </>
  );
}
