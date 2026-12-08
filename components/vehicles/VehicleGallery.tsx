"use client";

import Image from "next/image";
import { useState } from "react";
import { Car, ChevronLeft, ChevronRight } from "lucide-react";
import { Missing } from "@/components/ui/Marker";

/** Galerie de la fiche véhicule : grande photo, flèches, vignettes, navigation au clavier. */
export function VehicleGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [index, setIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-lg border border-ligne bg-beton p-6 text-center">
        <Car aria-hidden className="size-16 text-muted/50" strokeWidth={1.1} />
        <Missing>photos du véhicule</Missing>
      </div>
    );
  }

  const go = (i: number) => setIndex((i + photos.length) % photos.length);

  return (
    <div
      role="region"
      aria-roledescription="galerie"
      aria-label={`Photos : ${alt}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-beton">
        {photos.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={`${alt}, photo ${i + 1} sur ${photos.length}`}
            fill
            preload={i === 0}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className={`object-cover transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i !== index}
          />
        ))}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-nuit shadow transition hover:bg-white"
            >
              <ChevronLeft aria-hidden className="size-6" />
              <span className="sr-only">Photo précédente</span>
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-nuit shadow transition hover:bg-white"
            >
              <ChevronRight aria-hidden className="size-6" />
              <span className="sr-only">Photo suivante</span>
            </button>
            <span className="absolute right-3 bottom-3 rounded-md bg-nuit/85 px-2 py-1 text-sm font-semibold text-white tabular-nums" aria-live="polite">
              {index + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index}
                className={`relative block aspect-[4/3] w-full overflow-hidden rounded-md ring-2 transition ${
                  i === index ? "ring-europe" : "ring-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                <span className="sr-only">Afficher la photo {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
