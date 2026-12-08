import Image from "next/image";
import { Camera, Car, Cog, Wrench } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Missing } from "@/components/ui/Marker";
import { CtaFinal } from "@/components/CtaFinal";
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

// Disposition de la galerie : une grande photo, puis quatre plus petites.
const tile = ["sm:col-span-2 sm:row-span-2", "", "", "", ""];

export default function GaragePage() {
  return (
    <>
      <PageHeader
        eyebrow="Le garage"
        title="Une entreprise indépendante, depuis 2004"
        intro={`Europarts France accueille ses clients à ${site.city}, en Isère.`}
      />

      <section aria-labelledby="qui-titre" className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading id="qui-titre" eyebrow="Qui sommes-nous" title="Une équipe à l'écoute" />
            <div className="reveal mt-6 space-y-4 text-lg text-pretty">
              <p>
                Créée en {site.foundingYear}, Europarts France est une entreprise automobile indépendante installée à{" "}
                {site.city}.
              </p>
              <p>
                Notre équipe vous accompagne avant et après l&apos;achat : choix du véhicule, reprise, démarches carte grise,
                puis entretien à l&apos;atelier.
              </p>
            </div>
          </div>

          <dl className="reveal grid grid-cols-2 gap-px self-start overflow-hidden rounded-xl border border-ligne bg-ligne lg:col-span-5">
            <div className="bg-white p-6">
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Création</dt>
              <dd className="mt-1 font-display text-5xl font-bold text-europe">{site.foundingYear}</dd>
            </div>
            <div className="bg-white p-6">
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Statut</dt>
              <dd className="mt-1 font-display text-3xl font-bold uppercase leading-tight text-nuit">Indépendant</dd>
            </div>
            <div className="col-span-2 bg-white p-6">
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Implantation</dt>
              <dd className="mt-1 font-display text-3xl font-bold uppercase leading-tight text-nuit">
                {site.city} (38)
              </dd>
            </div>
          </dl>
        </Container>
      </section>

      <section aria-labelledby="metiers-titre" className="bg-beton py-16 sm:py-24">
        <Container>
          <SectionHeading id="metiers-titre" eyebrow="Nos métiers" title="Trois activités, un seul interlocuteur" />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, text }) => (
              <li key={title} className="reveal rounded-lg border border-ligne bg-white p-7">
                <span className="flex size-14 items-center justify-center rounded-md bg-europe-50 text-europe">
                  <Icon aria-hidden className="size-7" strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 font-display text-2xl font-bold uppercase text-nuit">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="galerie-titre" className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading id="galerie-titre" eyebrow="En images" title="Le garage et l'équipe" />
            {site.media.garagePhotos.some((p) => !p.src) && (
              <p>
                <Missing>photos récentes du garage et de l&apos;équipe</Missing>
              </p>
            )}
          </div>
          <ul className="mt-10 grid auto-rows-[180px] grid-cols-1 gap-3 sm:auto-rows-[200px] sm:grid-cols-4 lg:auto-rows-[220px]">
            {site.media.garagePhotos.map((photo, i) => (
              <li key={photo.alt} className={`reveal relative overflow-hidden rounded-lg ${tile[i] ?? ""}`}>
                {photo.src ? (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 25vw, 100vw"}
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-3 border border-dashed border-ligne bg-beton p-4 text-center">
                    <Camera aria-hidden className="size-9 text-muted/60" strokeWidth={1.25} />
                    <span className="text-sm font-medium text-muted">{photo.alt}</span>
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
