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
    <div className={`relative overflow-hidden rounded-2xl bg-nuit ${className}`}>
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
        <div className="on-dark absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center text-white">
          {/* Plan stylisé (décoratif) : quadrillage + routes */}
          <svg aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 600">
            <defs>
              <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="rgb(255 255 255 / 0.06)" />
              </pattern>
            </defs>
            <rect width="800" height="600" fill="url(#map-grid)" />
            <path d="M-20 430 C 180 400, 260 260, 420 300 S 700 220, 840 120" fill="none" stroke="rgb(255 255 255 / 0.16)" strokeWidth="22" />
            <path d="M-20 430 C 180 400, 260 260, 420 300 S 700 220, 840 120" fill="none" stroke="rgb(245 163 0 / 0.55)" strokeWidth="2" strokeDasharray="14 12" />
            <path d="M310 -20 C 330 150, 380 240, 420 300 S 470 520, 520 640" fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="14" />
          </svg>
          <span className="relative flex size-16 items-center justify-center rounded-full bg-or text-encre shadow-[0_0_0_10px_rgb(245_163_0/0.18)]">
            <MapPin aria-hidden className="size-8" strokeWidth={1.9} />
          </span>
          <p className="relative max-w-xs font-wide text-lg uppercase leading-tight">{addressOneLine(address)}</p>
          <button type="button" onClick={() => setLoaded(true)} className={buttonClasses("outline-light", "md", "relative")}>
            <MapIcon aria-hidden className="size-5" />
            Afficher la carte
          </button>
          <p className="relative max-w-xs text-xs text-white/70">
            La carte est fournie par Google Maps. Son affichage peut déposer des cookies Google.
          </p>
        </div>
      )}
    </div>
  );
}
