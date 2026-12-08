"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";

/**
 * Fond du hero : vidéo muette en boucle (data/site.ts > media.heroVideo).
 * Si l'utilisateur préfère réduire les animations, la vidéo reste sur l'image de repli.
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
    // Emplacement provisoire : trame discrète en attendant la vidéo
    return (
      <div
        aria-hidden
        className="absolute inset-0 bg-nuit-950 [background-image:repeating-linear-gradient(115deg,rgb(255_255_255/0.035)_0_2px,transparent_2px_26px)]"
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
