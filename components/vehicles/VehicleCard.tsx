import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Car, Cog, Fuel, Gauge } from "lucide-react";
import type { Vehicle } from "@/lib/types";
import { formatKm, formatPrice } from "@/lib/format";
import { Missing } from "@/components/ui/Marker";

export function GuaranteeBadge({ garantie, className = "" }: { garantie: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-rouge px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white ${className}`}
    >
      Garantie {garantie}
    </span>
  );
}

/** Carte véhicule : photo, marque, modèle, année, km, carburant, boîte, prix, badge Garantie. */
export function VehicleCard({ vehicle: v }: { vehicle: Vehicle }) {
  const photo = v.photos[0];
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-ligne bg-white transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-soft)] hover:-translate-y-1 hover:border-europe hover:shadow-[0_20px_40px_-28px_rgb(15_47_95/0.6)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-beton">
        {photo ? (
          <Image
            src={photo}
            alt={`${v.marque} ${v.modele} ${v.version}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-4 text-center">
            <Car aria-hidden className="size-12 text-muted/50" strokeWidth={1.25} />
            <Missing>photos du véhicule</Missing>
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <GuaranteeBadge garantie={v.garantie} />
          {!v.disponible && (
            <span className="inline-flex items-center rounded-md bg-nuit px-2 py-1 text-xs font-bold uppercase tracking-[0.08em] text-white">
              Vendu
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl font-bold uppercase leading-none text-nuit">
          <Link href={`/vehicules/${v.id}`} className="after:absolute after:inset-0">
            {v.marque} {v.modele}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-muted">{v.version}</p>

        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[0.95rem]">
          <li className="flex items-center gap-2">
            <Calendar aria-hidden className="size-4 text-europe" />
            <span className="sr-only">Année :</span>
            {v.annee}
          </li>
          <li className="flex items-center gap-2">
            <Gauge aria-hidden className="size-4 text-europe" />
            <span className="sr-only">Kilométrage :</span>
            {formatKm(v.kilometrage)}
          </li>
          <li className="flex items-center gap-2">
            <Fuel aria-hidden className="size-4 text-europe" />
            <span className="sr-only">Carburant :</span>
            {v.carburant}
          </li>
          <li className="flex items-center gap-2">
            <Cog aria-hidden className="size-4 text-europe" />
            <span className="sr-only">Boîte :</span>
            {v.boite}
          </li>
        </ul>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-ligne pt-4">
          <p>
            <span className="block font-display text-3xl font-bold leading-none text-europe">{formatPrice(v.prix)}</span>
            {v.prixHT !== undefined && (
              <span className="mt-1 block text-sm text-muted">soit {formatPrice(v.prixHT)} HT</span>
            )}
          </p>
          <span
            aria-hidden
            className="flex size-10 items-center justify-center rounded-full bg-europe-50 text-europe transition-colors group-hover:bg-europe group-hover:text-white"
          >
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Emplacement de carte vide (aucun véhicule inventé). */
export function VehicleSlot({ index }: { index: number }) {
  return (
    <div
      aria-hidden
      className="flex h-full flex-col overflow-hidden rounded-lg border border-dashed border-ligne bg-white"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center bg-beton">
        <div className="absolute inset-0 opacity-60 [background-image:repeating-linear-gradient(135deg,#dde2ea_0_1px,transparent_1px_14px)]" />
        <Car className="relative size-14 text-muted/40" strokeWidth={1.1} />
        <span className="absolute top-3 left-3 font-display text-sm font-bold uppercase tracking-[0.18em] text-muted/70">
          Emplacement {index}
        </span>
      </div>
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 rounded bg-beton" />
        <div className="h-4 w-1/2 rounded bg-beton" />
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="h-4 rounded bg-beton" />
          <div className="h-4 rounded bg-beton" />
          <div className="h-4 rounded bg-beton" />
          <div className="h-4 rounded bg-beton" />
        </div>
        <div className="h-8 w-1/3 rounded bg-beton" />
      </div>
    </div>
  );
}
