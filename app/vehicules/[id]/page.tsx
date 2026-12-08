import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarCheck, Phone, Store } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { VehicleGallery } from "@/components/vehicles/VehicleGallery";
import { GuaranteeBadge } from "@/components/vehicles/VehicleCard";
import { telHref } from "@/components/contact-bits";
import { getVehicle, vehicles } from "@/data/vehicles";
import { formatKm, formatPrice } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

// Seuls les véhicules présents dans data/vehicles.ts ont une fiche.
export const dynamicParams = false;

export function generateStaticParams() {
  return vehicles.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const v = getVehicle(id);
  if (!v) return {};
  const title = `${v.marque} ${v.modele} ${v.version} (${v.annee})`;
  const description = `${v.marque} ${v.modele} ${v.annee}, ${formatKm(v.kilometrage)}, ${v.carburant}, boîte ${v.boite.toLowerCase()}, ${formatPrice(v.prix)}. Garantie ${v.garantie}. Europarts France, Saint-Quentin-Fallavier.`;
  return {
    title,
    description,
    alternates: { canonical: `/vehicules/${v.id}` },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: "Europarts France",
      title,
      description,
      url: `/vehicules/${v.id}`,
      ...(v.photos[0] ? { images: [{ url: v.photos[0] }] } : {}),
    },
  };
}

function VideoBlock({ src, title }: { src: string; title: string }) {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${yt[1]}`}
        title={`Vidéo : ${title}`}
        className="aspect-video w-full rounded-lg border-0"
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <video controls preload="metadata" playsInline className="aspect-video w-full rounded-lg bg-nuit">
      <source src={src} />
      Votre navigateur ne peut pas lire cette vidéo.
    </video>
  );
}

export default async function VehiclePage({ params }: Props) {
  const { id } = await params;
  const v = getVehicle(id);
  if (!v) notFound();

  const name = `${v.marque} ${v.modele}`;
  const specs: [string, string][] = [
    ["Marque", v.marque],
    ["Modèle", v.modele],
    ["Version", v.version],
    ["Année", String(v.annee)],
    ["Kilométrage", formatKm(v.kilometrage)],
    ["Carburant", v.carburant],
    ["Boîte de vitesses", v.boite],
    ["Puissance", `${v.puissance} ch`],
    ["Catégorie", v.categorie === "utilitaire" ? "Utilitaire" : "Voiture"],
    ["Garantie", v.garantie],
  ];

  return (
    <>
      <PageHeader eyebrow={`${v.annee} · ${formatKm(v.kilometrage)}`} title={name} crumbs={[{ href: "/vehicules", label: "Véhicules" }]} intro={v.version} />

      <section aria-label="Fiche du véhicule" className="bg-beton py-12 sm:py-16">
        <Container className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <VehicleGallery photos={v.photos} alt={`${name} ${v.version}`} />
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-xl border border-ligne bg-white p-6 sm:p-8 lg:sticky lg:top-28">
              <div className="flex flex-wrap items-center gap-2">
                <GuaranteeBadge garantie={v.garantie} />
                {!v.disponible && (
                  <span className="inline-flex items-center rounded-md bg-nuit px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white">
                    Vendu
                  </span>
                )}
              </div>
              <p className="mt-5 font-display text-5xl font-bold leading-none text-europe">{formatPrice(v.prix)}</p>
              {v.prixHT !== undefined && <p className="mt-1 text-muted">soit {formatPrice(v.prixHT)} HT</p>}

              <div className="mt-7 flex flex-col gap-3">
                <ButtonLink href={telHref} size="lg" icon={Phone}>
                  Appeler pour ce véhicule
                </ButtonLink>
                <ButtonLink
                  href={`/contact?type=essai&vehicule=${encodeURIComponent(v.id)}#formulaire`}
                  size="lg"
                  variant="outline"
                  icon={CalendarCheck}
                >
                  Demander un essai
                </ButtonLink>
                {v.lienLeboncoin && (
                  <ButtonLink href={v.lienLeboncoin} variant="soft" icon={Store}>
                    Voir l&apos;annonce Leboncoin
                  </ButtonLink>
                )}
              </div>

              <h2 className="mt-8 font-display text-2xl font-bold uppercase text-nuit">Caractéristiques</h2>
              <dl className="mt-3 divide-y divide-ligne">
                {specs.map(([k, val]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-semibold text-nuit">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {v.video && (
            <div className="lg:col-span-7">
              <h2 className="mb-4 font-display text-2xl font-bold uppercase text-nuit">Vidéo</h2>
              <VideoBlock src={v.video} title={name} />
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
