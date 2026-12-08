"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import { Car, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Missing } from "@/components/ui/Marker";

/**
 * Galerie de la fiche véhicule.
 * - Piste à défilement magnétique : on fait glisser au doigt sur mobile.
 * - Flèches, vignettes et clavier (← →) sur ordinateur.
 * - Visionneuse plein écran (<dialog>) au clic, fermeture par Échap.
 * La première photo est liée à la vignette de la carte (transition « morph »).
 */
export function VehicleGallery({ photos, alt, morphName }: { photos: string[]; alt: string; morphName?: string }) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const lightTrack = useRef<HTMLDivElement>(null);
  const lightbox = useRef<HTMLDialogElement>(null);

  const scrollTo = useCallback((el: HTMLDivElement | null, i: number, smooth = true) => {
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
  }, []);

  const go = (i: number) => {
    const next = (i + photos.length) % photos.length;
    scrollTo(track.current, next);
    if (lightbox.current?.open) scrollTo(lightTrack.current, next);
  };

  // L'index suit le défilement réel de la piste (glisser au doigt compris)
  const onScroll = (el: HTMLDivElement) => {
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  const openLightbox = () => {
    lightbox.current?.showModal();
    document.documentElement.classList.add("overflow-hidden");
    requestAnimationFrame(() => scrollTo(lightTrack.current, index, false));
  };

  useEffect(() => {
    const el = lightbox.current;
    if (!el) return;
    const onClose = () => {
      document.documentElement.classList.remove("overflow-hidden");
      scrollTo(track.current, index, false);
    };
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, [index, scrollTo]);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-xl bg-asphalte p-6 text-center">
        <Car aria-hidden className="size-16 text-muted/50" strokeWidth={1.1} />
        <Missing>photos du véhicule</Missing>
      </div>
    );
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  };

  const arrows = (dark = false) =>
    photos.length > 1 && (
      <>
        <button
          type="button"
          onClick={() => go(index - 1)}
          className={`absolute top-1/2 left-3 z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full transition-[background-color,transform] hover:scale-105 sm:flex ${
            dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-white/90 text-encre shadow-md hover:bg-white"
          }`}
        >
          <ChevronLeft aria-hidden className="size-6" />
          <span className="sr-only">Photo précédente</span>
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          className={`absolute top-1/2 right-3 z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full transition-[background-color,transform] hover:scale-105 sm:flex ${
            dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-white/90 text-encre shadow-md hover:bg-white"
          }`}
        >
          <ChevronRight aria-hidden className="size-6" />
          <span className="sr-only">Photo suivante</span>
        </button>
      </>
    );

  const mainTrack = (
    <div
      ref={track}
      onScroll={(e) => onScroll(e.currentTarget)}
      className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl bg-asphalte"
    >
      {photos.map((src, i) => (
        <button
          key={src}
          type="button"
          onClick={openLightbox}
          className="relative h-full w-full shrink-0 snap-center cursor-zoom-in"
          aria-label={`Agrandir la photo ${i + 1} sur ${photos.length}`}
          tabIndex={i === index ? 0 : -1}
        >
          <Image
            src={src}
            alt={`${alt}, photo ${i + 1} sur ${photos.length}`}
            fill
            preload={i === 0}
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        </button>
      ))}
    </div>
  );

  return (
    <div role="region" aria-roledescription="galerie" aria-label={`Photos : ${alt}`} onKeyDown={onKey}>
      <div className="group relative">
        {morphName ? (
          <ViewTransition name={morphName} share="morph" default="none">
            {mainTrack}
          </ViewTransition>
        ) : (
          mainTrack
        )}
        {arrows()}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
          <span className="rounded-[4px] bg-encre/80 px-2.5 py-1 font-mono text-sm font-medium text-white tabular-nums backdrop-blur" aria-live="polite">
            {index + 1} / {photos.length}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-encre/80 px-2.5 py-1 font-mono text-xs text-white backdrop-blur">
            <Expand aria-hidden className="size-3.5" />
            Agrandir
          </span>
        </div>
      </div>

      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index}
                className={`relative block aspect-[4/3] w-full overflow-hidden rounded-md transition-[opacity,box-shadow] ${
                  i === index ? "ring-[3px] ring-europe ring-offset-2" : "opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="140px" className="object-cover" />
                <span className="sr-only">Afficher la photo {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* --- Visionneuse plein écran ----------------------------------- */}
      <dialog
        ref={lightbox}
        aria-label={`Photos en grand : ${alt}`}
        className="lightbox"
        onKeyDown={onKey}
      >
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="font-mono text-sm tabular-nums">
              {index + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => lightbox.current?.close()}
              className="inline-flex size-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer</span>
            </button>
          </div>
          <div className="relative flex-1">
            <div
              ref={lightTrack}
              onScroll={(e) => onScroll(e.currentTarget)}
              className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto"
            >
              {photos.map((src, i) => (
                <div key={src} className="relative h-full w-full shrink-0 snap-center">
                  <div className="absolute inset-x-3 top-0 bottom-6 sm:inset-x-20 sm:bottom-10">
                    <Image src={src} alt={`${alt}, photo ${i + 1} sur ${photos.length}`} fill sizes="100vw" className="object-contain" />
                  </div>
                </div>
              ))}
            </div>
            {arrows(true)}
          </div>
        </div>
      </dialog>
    </div>
  );
}
