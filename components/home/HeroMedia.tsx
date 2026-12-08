"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";

/**
 * Fond du hero : vidéo muette en boucle (data/site.ts > media.heroVideo).
 * Si l'utilisateur préfère réduire les animations, la vidéo reste à l'arrêt.
 */
export function HeroMedia() {
  const ref = useRef<HTMLVideoElement>(null);
  const { heroVideo, heroPoster } = site.media;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) video.pause();
      else video.play().catch(() => {});
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  if (!heroVideo) {
    // Emplacement provisoire : lignes de vitesse discrètes en attendant la vidéo
    return (
      <div
        aria-hidden
        className="absolute inset-0 [background-image:repeating-linear-gradient(112deg,rgb(255_255_255/0.028)_0_1px,transparent_1px_34px)]"
      />
    );
  }

  return (
    <video
      ref={ref}
      aria-hidden
      className="absolute inset-0 size-full object-cover"
      src={heroVideo}
      poster={heroPoster ?? undefined}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
    />
  );
}
