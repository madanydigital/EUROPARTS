"use client";

import { useState } from "react";
import { Map as MapIcon, MapPin } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import type { Address } from "@/lib/types";
import { addressOneLine, mapsEmbedUrl } from "@/lib/format";

/** Carte Google Maps chargée uniquement au clic (aucun appel à Google avant). */
export function MapEmbed({ address, className = "" }: { address: Address; className?: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden rounded-lg border border-ligne bg-beton ${className}`}>
      {loaded ? (
        <iframe
          title={`Carte : ${addressOneLine(address)}`}
          src={mapsEmbedUrl(address)}
          className="fade-in absolute inset-0 size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          {/* Plan stylisé, purement décoratif */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-70 [background-image:linear-gradient(#dde2ea_1px,transparent_1px),linear-gradient(90deg,#dde2ea_1px,transparent_1px)] [background-size:36px_36px]"
          />
          <span className="relative flex size-16 items-center justify-center rounded-full bg-white text-europe shadow-sm ring-1 ring-ligne">
            <MapPin aria-hidden className="size-8" strokeWidth={1.75} />
          </span>
          <p className="relative max-w-xs font-semibold text-nuit">{addressOneLine(address)}</p>
          <button type="button" onClick={() => setLoaded(true)} className={buttonClasses("outline", "md", "relative bg-white")}>
            <MapIcon aria-hidden className="size-5" />
            Afficher la carte
          </button>
          <p className="relative max-w-xs text-xs text-muted">
            La carte est fournie par Google Maps. Son affichage peut déposer des cookies Google.
          </p>
        </div>
      )}
    </div>
  );
}
