"use client";

import Image from "next/image";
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
    // Pas encore de vidéo : la photo du garage, sinon des lignes de vitesse discrètes
    if (heroPoster) {
      // Parallaxe au défilement (moteur JS) + zoom lent à l'ouverture
      return (
        <div aria-hidden className="absolute inset-0 will-change-transform" data-parallax="0.32">
          <div className="kenburns absolute inset-0">
            <Image
              src={heroPoster}
              alt=""
              fill
              preload
              sizes="100vw"
              className="checker-in object-cover object-[75%_88%]"
              style={{ ["--ck" as string]: "64px" }}
            />
          </div>
        </div>
      );
    }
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
      data-parallax="0.32"
      className="absolute inset-0 size-full object-cover will-change-transform"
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
