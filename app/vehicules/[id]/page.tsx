import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  ChevronRight,
  CircleCheck,
  FileText,
  Info,
  MapPin,
  Phone,
  Plane,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { NoteMarker, ToComplete, ToVerify, showMarkers } from "@/components/ui/Marker";
import { VehicleGallery } from "@/components/vehicles/VehicleGallery";
import { EquipmentTabs } from "@/components/vehicles/EquipmentTabs";
import { GuaranteeBadge, VehicleCard } from "@/components/vehicles/VehicleCard";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { telHref } from "@/components/contact-bits";
import { getVehicle, vehicles } from "@/data/vehicles";
import { site } from "@/data/site";
import { addressLines, formatBoite, formatKm, formatPrice, moinsDe4Ans } from "@/lib/format";
import { Odometer } from "@/components/motion/Odometer";
import { siteUrl } from "@/lib/seo";
import type { Vehicle } from "@/lib/types";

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
  const description = `${v.marque} ${v.modele} ${v.annee}, ${formatKm(v.kilometrage)}, ${v.carburant.toLowerCase()}, boîte ${v.boite.toLowerCase()}, ${formatPrice(v.prix)}. Europarts France, Saint-Quentin-Fallavier.`;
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

/** Données structurées « Car » (uniquement les champs connus). */
function CarJsonLd({ v }: { v: Vehicle }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${v.marque} ${v.modele} ${v.version}`,
    brand: { "@type": "Brand", name: v.marque },
    model: v.modele,
    vehicleModelDate: String(v.annee),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: v.kilometrage, unitCode: "KMT" },
    fuelType: v.carburant,
    vehicleTransmission: v.boite,
    ...(v.couleur ? { color: v.couleur } : {}),
    ...(v.portes ? { numberOfDoors: v.portes } : {}),
    ...(v.places ? { seatingCapacity: v.places } : {}),
    ...(v.carrosserie ? { bodyType: v.carrosserie } : {}),
    image: v.photos.map((p) => `${siteUrl}${p}`),
    offers: {
      "@type": "Offer",
      price: v.prix,
      priceCurrency: "EUR",
      availability: v.disponible ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      itemCondition: "https://schema.org/UsedCondition",
      seller: { "@id": `${siteUrl}/#entreprise` },
    },
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

/** Ligne de fiche : [libellé, valeur, marqueur éventuel affiché en pleine largeur dessous] */
type Row = [string, React.ReactNode, React.ReactNode?];

function SpecGroup({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="reveal">
      <h3 className="label-mono flex items-center gap-2 text-europe">
        <span aria-hidden className="size-1.5 bg-europe" />
        {title}
      </h3>
      <dl className="mt-3">
        {rows.map(([k, val, note]) => (
          <div key={k} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-x-4 gap-y-2 border-b border-ligne py-3">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-semibold text-encre">{val}</dd>
            {note && <dd className="col-span-2 text-sm leading-relaxed">{note}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Points à vérifier regroupés sous la galerie (les autres s'affichent à côté de leur champ) */
const GALLERY_NOTES = [
  "photos", "video", "identite", "modele", "categorie", "kilometrage", "boite",
  "miseEnCirculation", "portes", "historique", "equipements", "lien",
] as const;

/** Ligne d'historique à lire avec attention : pas de coche verte */
const isNotice = (h: string) => /sinistre apparaît|identifiée|détecté \(/i.test(h);

function serviceIcon(s: string) {
  if (/carte grise/i.test(s)) return FileText;
  if (/financement/i.test(s)) return Wallet;
  if (/garantie/i.test(s)) return ShieldCheck;
  if (/aéroport|gare/i.test(s)) return Plane;
  return CircleCheck;
}

export default async function VehiclePage({ params }: Props) {
  const { id } = await params;
  const v = getVehicle(id);
  if (!v) notFound();

  const name = `${v.marque} ${v.modele}`;
  const n = vehicles.indexOf(v) + 1;
  const others = vehicles.filter((o) => o.id !== v.id && o.disponible);

  const keyStats: [string, React.ReactNode][] = [
    ["Année", v.annee],
    ["Kilométrage", formatKm(v.kilometrage)],
    ["Énergie", v.carburant],
    ["Boîte", v.boite],
    [
      "Puissance",
      <>
        {v.puissance} ch
        {showMarkers && v.notes?.puissance && (
          <span className="mt-1 block">
            <ToVerify />
          </span>
        )}
      </>,
    ],
    ...(v.transmission ? [["Transmission", v.transmission] as [string, React.ReactNode]] : []),
  ];

  // Moins de 4 ans : jamais « non valide », le contrôle technique n'est pas encore exigé
  const recent = moinsDe4Ans(v);
  const ctText = recent
    ? "Véhicule de moins de 4 ans, pas encore soumis au contrôle technique"
    : (v.controleTechnique ?? (v.notes?.controleTechnique ? "Non renseigné" : "—"));
  const ctNote = recent ? undefined : v.notes?.controleTechnique;
  const controleTechnique = (
    <>
      {ctText}
      {showMarkers && ctNote && (
        <span className="mt-1 block font-normal">
          <NoteMarker note={ctNote} />
        </span>
      )}
    </>
  );

  const groups: { title: string; rows: Row[] }[] = [
    {
      title: "Identification",
      rows: [
        ["Marque", v.marque],
        ["Modèle", v.modele],
        ["Version", v.version],
        ...(v.finition ? [["Finition", v.finition] as [string, string]] : []),
        ...(v.carrosserie ? [["Carrosserie", v.carrosserie] as [string, string]] : []),
        ...(v.reference ? [["Référence", <span key="r" className="font-mono text-sm">{v.reference}</span>] as [string, React.ReactNode]] : []),
      ],
    },
    {
      title: "Moteur et transmission",
      rows: [
        ["Énergie", v.carburant],
        ["Puissance", `${v.puissance} ch`, v.notes?.puissance && <NoteMarker note={v.notes.puissance} />],
        ...(v.puissanceFiscale ? [["Puissance fiscale", `${v.puissanceFiscale} CV`] as [string, string]] : []),
        ["Boîte de vitesses", formatBoite(v.boite, v.boiteDetail)],
        ...(v.transmission ? [["Transmission", v.transmission] as [string, string]] : []),
      ],
    },
    {
      title: "Carrosserie et habitacle",
      rows: [
        ...(v.portes ? [["Portes", String(v.portes)] as [string, string]] : []),
        ...(v.places ? [["Places", String(v.places)] as [string, string]] : []),
        ...(v.couleur ? [["Couleur extérieure", v.couleur] as [string, string]] : []),
        ...(v.interieur ? [["Intérieur", v.interieur] as [string, string]] : []),
        ...(v.critAir ? [["Vignette Crit'Air", String(v.critAir)] as [string, string]] : []),
        ...(v.caracteristiques ?? []).map((c) => [c.label, c.value] as [string, string]),
      ],
    },
    {
      title: "Historique",
      rows: [
        ["Année modèle", String(v.annee)],
        ...(v.miseEnCirculation ? [["1re mise en circulation", v.miseEnCirculation] as [string, string]] : []),
        ["Kilométrage", formatKm(v.kilometrage)],
        [
          "Contrôle technique",
          ctText,
          ctNote && <NoteMarker note={ctNote} />,
        ],
      ],
    },
  ];

  return (
    <article>
      <CarJsonLd v={v} />

      {/* --- En-tête ------------------------------------------------------ */}
      <header className="on-dark relative overflow-hidden bg-nuit-950 text-white">
        <div aria-hidden className="checker-faint pointer-events-none absolute inset-y-0 right-0 w-1/2 [mask-image:linear-gradient(to_left,#000,transparent)]" />
        <Container className="relative py-8 sm:py-12">
          <nav aria-label="Fil d'Ariane" className="label-mono flex flex-wrap items-center gap-2 text-white/70">
            <Link href="/" className="hover:text-white">
              Accueil
            </Link>
            <ChevronRight aria-hidden className="size-3.5" />
            <Link href="/vehicules" className="hover:text-white">
              Véhicules
            </Link>
            <ChevronRight aria-hidden className="size-3.5" />
            <span aria-current="page" className="text-white">
              {name}
            </span>
          </nav>

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="hero-in">
                <Eyebrow index={`N°${String(n).padStart(2, "0")}`} tone="dark">
                  {v.marque} · {v.annee}
                  {v.reference ? ` · Réf. ${v.reference}` : ""}
                </Eyebrow>
              </div>
              <h1 className="mt-4 font-xwide uppercase leading-none">
                <span className="line-mask">
                  <span className="line-in block text-[1.35rem] text-white/70 sm:text-2xl" style={{ ["--delay" as string]: "60ms" }}>
                    {v.marque}
                  </span>
                </span>
                <span className="line-mask">
                  <span className="line-in block text-[3.1rem] sm:text-7xl lg:text-[5.5rem]" style={{ ["--delay" as string]: "140ms" }}>
                    {v.modele}
                  </span>
                </span>
              </h1>
              <p className="hero-in mt-4 max-w-2xl text-lg text-white/80" style={{ ["--delay" as string]: "240ms" }}>
                {v.version}
              </p>
            </div>
            <Link
              href="/vehicules"
              className="label-mono hero-in inline-flex items-center gap-2 self-start text-white/80 hover:text-or lg:self-end"
              style={{ ["--delay" as string]: "300ms" }}
            >
              <ArrowLeft aria-hidden className="size-4" />
              Tous les véhicules
            </Link>
          </div>
        </Container>
        <div aria-hidden className="checker flag-run h-3" style={{ ["--ck-size" as string]: "12px" }} />
      </header>

      {/* --- Corps ------------------------------------------------------ */}
      <section aria-label="Fiche du véhicule" className="bg-beton pt-8 pb-20 sm:pt-12">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:grid-cols-12">
          {/* Galerie */}
          <div className="lg:col-span-7">
            <VehicleGallery photos={v.photos} alt={`${name} ${v.version}`} morphName={`vh-${v.id}`} />
            {showMarkers && v.notes && (
              <p className="mt-3 flex flex-wrap gap-2 text-sm">
                {GALLERY_NOTES.map((k) => (
                  <NoteMarker key={k} note={v.notes?.[k]} />
                ))}
              </p>
            )}
            {v.video && (
              <div className="mt-6">
                <VideoBlock src={v.video} title={name} />
              </div>
            )}
          </div>

          {/* Panneau prix (collant sur ordinateur) */}
          <aside aria-label="Prix et contact" className="lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1">
            <div className="rounded-2xl bg-white p-6 shadow-[0_40px_80px_-50px_rgb(8_27_58/0.6)] ring-1 ring-ligne sm:p-8 lg:sticky lg:top-28">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="label-mono text-muted">{v.prixHT !== undefined ? "Prix TTC" : "Prix"}</p>
                {v.badgeGarantie && <GuaranteeBadge garantie={v.garantie} />}
              </div>
              <p className="mt-2 font-xwide text-[2.9rem] leading-none tabular-nums text-europe sm:text-6xl">
                <Odometer value={formatPrice(v.prix)} />
              </p>
              {v.prixHT !== undefined && <p className="mt-1 text-muted">soit {formatPrice(v.prixHT)} HT</p>}
              <div className="mt-3 space-y-1.5 text-sm">
                {v.notes?.prix && (
                  <p>
                    <NoteMarker note={v.notes.prix} />
                  </p>
                )}
                {v.notes?.garantie && (
                  <p>
                    <NoteMarker note={v.notes.garantie} />
                  </p>
                )}
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-ligne ring-1 ring-ligne">
                <div className="bg-beton p-3">
                  <dt className="label-mono text-[0.68rem] text-muted">Kilométrage</dt>
                  <dd className="mt-1 font-wide text-xl tabular-nums text-encre">
                    <Odometer value={formatKm(v.kilometrage)} />
                  </dd>
                </div>
                <div className="bg-beton p-3">
                  <dt className="label-mono text-[0.68rem] text-muted">Année</dt>
                  <dd className="mt-1 font-wide text-xl tabular-nums text-encre">{v.annee}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-3">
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

              <div className="mt-6 flex gap-3 border-t border-ligne pt-5 text-sm">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-europe" />
                <div>
                  <p className="font-semibold text-encre">{site.showroom.label}</p>
                  <p className="text-muted">{addressLines(site.showroom).join(", ")}</p>
                  <div className="mt-2">
                    <OpenStatus />
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Chiffres clés */}
          <div className="lg:col-span-7">
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-ligne ring-1 ring-ligne sm:grid-cols-3">
              {keyStats.map(([k, val]) => (
                <li key={k} className="bg-white p-4 sm:p-5">
                  <p className="label-mono text-[0.68rem] text-muted">{k}</p>
                  <p className="mt-1.5 font-wide text-lg leading-tight text-encre sm:text-xl">{val}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Fiche technique */}
          <section aria-labelledby="fiche-titre" className="lg:col-span-7">
            <h2 id="fiche-titre" className="font-wide text-3xl uppercase text-encre sm:text-4xl">
              Fiche technique
            </h2>
            <div className="mt-6 grid gap-8 rounded-xl bg-white p-5 ring-1 ring-ligne sm:p-7 md:grid-cols-2 lg:grid-cols-1">
              {groups.map((g) => (
                <SpecGroup key={g.title} title={g.title} rows={g.rows} />
              ))}
            </div>
          </section>

          {/* Équipements, état, services */}
          <div className="space-y-12 lg:col-span-7">
            {v.equipements && v.equipements.length > 0 ? (
              <section aria-labelledby="equip-titre">
                <h2 id="equip-titre" className="font-wide text-3xl uppercase text-encre sm:text-4xl">
                  Équipements
                </h2>
                <div className="mt-6 rounded-xl bg-white p-5 ring-1 ring-ligne sm:p-7">
                  <EquipmentTabs groups={v.equipements} />
                </div>
              </section>
            ) : (
              <p>
                <ToComplete>liste des équipements</ToComplete>
              </p>
            )}

            {v.historique && v.historique.length > 0 && (
              <section aria-labelledby="etat-titre">
                <h2 id="etat-titre" className="font-wide text-3xl uppercase text-encre sm:text-4xl">
                  État et historique
                </h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {v.historique.map((h) => (
                    <li key={h} className="reveal flex items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-ligne">
                      {isNotice(h) ? (
                        <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" />
                      ) : (
                        <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-ouvert" />
                      )}
                      <span className="font-medium text-encre">{h}</span>
                    </li>
                  ))}
                  <li className="reveal flex items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-ligne sm:col-span-2">
                    <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-europe" />
                    <span>
                      <span className="font-medium text-encre">Contrôle technique : </span>
                      {controleTechnique}
                    </span>
                  </li>
                </ul>
              </section>
            )}

            {v.servicesAnnonce && v.servicesAnnonce.length > 0 && (
              <section aria-labelledby="services-vh-titre">
                <h2 id="services-vh-titre" className="font-wide text-3xl uppercase text-encre sm:text-4xl">
                  Services proposés
                </h2>
                <p className="mt-2 text-muted">Tels qu&apos;indiqués dans l&apos;annonce de ce véhicule.</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {v.servicesAnnonce.map((s) => {
                    const Icon = serviceIcon(s);
                    return (
                      <li key={s} className="reveal flex items-start gap-3 rounded-xl bg-nuit p-4 text-white">
                        <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-or" />
                        <span className="leading-snug">{s}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        </Container>
      </section>

      {/* --- Autres véhicules -------------------------------------------- */}
      {others.length > 0 && (
        <section aria-labelledby="autres-titre" className="py-20">
          <Container>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="autres-titre" className="font-wide text-3xl uppercase text-encre sm:text-5xl">
                Aussi au parc
              </h2>
              <Link href="/vehicules" className="label-mono inline-flex items-center gap-2 text-europe hover:underline underline-offset-4">
                Tout le stock <ChevronRight aria-hidden className="size-4" />
              </Link>
            </div>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.slice(0, 3).map((o) => (
                <li key={o.id}>
                  <VehicleCard vehicle={o} index={vehicles.indexOf(o)} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </article>
  );
}

function VideoBlock({ src, title }: { src: string; title: string }) {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${yt[1]}`}
        title={`Vidéo : ${title}`}
        className="aspect-video w-full rounded-xl border-0"
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <video controls preload="metadata" playsInline className="aspect-video w-full rounded-xl bg-encre">
      <source src={src} />
      Votre navigateur ne peut pas lire cette vidéo.
    </video>
  );
}
