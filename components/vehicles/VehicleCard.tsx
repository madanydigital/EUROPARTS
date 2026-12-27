import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowUpRight, Camera, Car } from "lucide-react";
import type { VehicleSummary } from "@/lib/types";
import { formatNumber, formatPrice } from "@/lib/format";
import { Missing, NoteMarker, showMarkers } from "@/components/ui/Marker";
import { Odometer } from "@/components/motion/Odometer";

export function GuaranteeBadge({ garantie, className = "" }: { garantie: string | null; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] bg-rouge px-2 py-1 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-white ${className}`}
    >
      Garantie{garantie ? ` ${garantie}` : ""}
    </span>
  );
}

/** Numéro de course façon plaque, en haut à gauche des cartes. */
export function RaceNumber({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex items-center rounded-[4px] bg-white/95 px-2 py-1 font-mono text-xs font-semibold tracking-[0.08em] text-encre shadow-sm ${className}`}
    >
      N°{String(n).padStart(2, "0")}
    </span>
  );
}

/**
 * Carte véhicule : grande photo (2e photo au survol), prix et kilométrage
 * en gros, puis les caractéristiques clés. Toute la carte est cliquable.
 * `compact` (longue liste) : chiffres sans animation et photos chargées au défilement.
 */
export function VehicleCard({
  vehicle: v,
  index = 0,
  eager = false,
  compact = false,
}: {
  vehicle: VehicleSummary;
  index?: number;
  eager?: boolean;
  compact?: boolean;
}) {
  const [photo, photo2] = v.photos;
  const photoCount = v.photoCount ?? v.photos.length;
  const name = `${v.marque} ${v.modele}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-white ring-1 ring-ligne transition-[box-shadow,transform] duration-500 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgb(8_27_58/0.55)] hover:ring-europe/50">
      {/* --- Photo ----------------------------------------------------- */}
      <div className="relative aspect-[4/3] overflow-hidden bg-asphalte">
        {photo ? (
          <ViewTransition name={`vh-${v.id}`} share="morph" default="none">
            <div className="absolute inset-0">
              <Image
                src={photo}
                alt={`${name} ${v.version}`}
                fill
                preload={eager}
                loading={eager ? undefined : compact ? "lazy" : "eager"}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.05]"
              />
              {photo2 && (
                <Image
                  src={photo2}
                  alt=""
                  aria-hidden
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  // Écrans tactiles : pas de survol, donc 2e photo non téléchargée
                  className="hidden object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:hover)]:block"
                />
              )}
              <span aria-hidden className="sheen" />
            </div>
          </ViewTransition>
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-4 text-center">
            <Car aria-hidden className="size-12 text-muted/50" strokeWidth={1.25} />
            <Missing>photos du véhicule</Missing>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <RaceNumber n={index + 1} />
          {v.badgeGarantie && <GuaranteeBadge garantie={v.garantie} />}
        </div>
        {v.photos.length > 0 && (
          <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-[4px] bg-encre/80 px-2 py-1 font-mono text-[0.7rem] font-medium text-white backdrop-blur">
            <Camera aria-hidden className="size-3.5" />
            {photoCount} photo{photoCount > 1 ? "s" : ""}
          </span>
        )}
        {!v.disponible && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 -rotate-6 bg-encre py-2 text-center font-xwide text-xl uppercase tracking-widest text-white">
            Vendu
          </span>
        )}
      </div>

      {/* --- Contenu --------------------------------------------------- */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="leading-none">
          <Link href={`/vehicules/${v.id}`} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none">
            <span className="label-mono block text-muted">
              {v.marque} · {v.annee}
            </span>
            <span className="mt-2 block font-wide text-[1.75rem] uppercase leading-[1.05] text-encre transition-colors group-hover:text-europe">
              {v.modele}
            </span>
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[0.95rem] leading-snug text-muted">{v.version}</p>

        {/* Prix + kilométrage : les deux chiffres qu'on cherche en premier */}
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-ligne ring-1 ring-ligne">
          <div className="@container bg-white p-3">
            <dt className="label-mono text-[0.68rem] text-muted">{v.prixHT !== undefined ? "Prix TTC" : "Prix"}</dt>
            <dd className="mt-1 font-xwide text-[min(1.45rem,calc(100cqw/5.3))] leading-none whitespace-nowrap tabular-nums text-europe">
              {compact ? formatPrice(v.prix) : <Odometer value={formatPrice(v.prix)} />}
            </dd>
            {/* Utilitaires : prix hors taxe pour les professionnels */}
            {v.prixHT !== undefined && (
              <dd className="mt-1.5 text-sm font-semibold tabular-nums text-anthracite">{formatPrice(v.prixHT)} HT</dd>
            )}
          </div>
          <div className="@container bg-white p-3">
            <dt className="label-mono text-[0.68rem] text-muted">Kilométrage</dt>
            <dd className="mt-1 font-xwide text-[min(1.45rem,calc((100cqw_-_1.75rem)/4.9))] leading-none whitespace-nowrap tabular-nums text-encre">
              {compact ? formatNumber(v.kilometrage) : <Odometer value={formatNumber(v.kilometrage)} />}
              <span className="ml-1 font-sans text-sm font-semibold text-muted">km</span>
            </dd>
          </div>
        </dl>
        {showMarkers && v.notes?.prix && (
          <p className="relative z-20 mt-2 text-xs">
            <NoteMarker note={v.notes.prix} short={v.prixHT !== undefined ? "prix à confirmer" : "TTC ou HT"} />
          </p>
        )}

        <ul className="mt-4 flex flex-wrap gap-1.5 text-sm">
          {[v.carburant, v.boite, `${v.puissance} ch`, v.carrosserie].filter(Boolean).map((chip) => (
            <li key={chip} className="rounded-full bg-beton px-2.5 py-1 font-medium text-anthracite">
              {chip}
              {chip === `${v.puissance} ch` && v.notes?.puissance && (
                <NoteMarker note={v.notes.puissance} short="puissance" className="ml-1.5 !text-[0.68rem]" />
              )}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="label-mono text-encre">Voir la fiche</span>
          <span
            aria-hidden
            className="flex size-10 items-center justify-center rounded-full bg-encre text-white transition-[background-color,transform] duration-300 group-hover:rotate-45 group-hover:bg-or group-hover:text-encre"
          >
            <ArrowUpRight className="size-5" />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Emplacement de carte vide (aucun véhicule inventé). */
export function VehicleSlot({ index }: { index: number }) {
  return (
    <div aria-hidden className="flex h-full flex-col overflow-hidden rounded-xl border border-dashed border-ligne bg-white">
      <div className="checker-faint relative flex aspect-[4/3] items-center justify-center bg-nuit">
        <Car className="relative size-14 text-white/30" strokeWidth={1.1} />
        <span className="label-mono absolute top-3 left-3 text-white/60">Emplacement {String(index).padStart(2, "0")}</span>
      </div>
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 rounded bg-beton" />
        <div className="h-4 w-1/2 rounded bg-beton" />
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="h-10 rounded bg-beton" />
          <div className="h-10 rounded bg-beton" />
        </div>
      </div>
    </div>
  );
}
