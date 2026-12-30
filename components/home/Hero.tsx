import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Missing, showMarkers } from "@/components/ui/Marker";
import { HeroMedia } from "@/components/home/HeroMedia";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";
import { formatKm, formatPrice } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

const d = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

/** Les véhicules du moment, placés en quinconce comme sur une grille de départ. */
function StartingGrid({ grid }: { grid: Vehicle[] }) {
  if (grid.length === 0) return null;
  return (
    <div>
      <p className="hero-in flex w-fit items-center gap-3 rounded-md bg-nuit-950/75 px-3 py-1.5 font-wide text-[0.85rem] uppercase tracking-[0.06em] text-or backdrop-blur" style={d(380)}>
        <span aria-hidden className="h-px w-8 bg-or/60" />
        Au parc en ce moment
      </p>
      {/* Empilées sur mobile, 3 colonnes sur tablette, liste en quinconce sur ordinateur : jamais coupées */}
      <ul className="mt-3 grid gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-1 lg:gap-2">
        {grid.map((v, i) => (
          <li
            key={v.id}
            className={`hero-in ${i % 2 === 1 ? "lg:ml-10" : ""}`}
            style={d(480 + i * 110)}
          >
            <Link
              href={`/vehicules/${v.id}`}
              data-spotlight
              className="group relative isolate flex h-full items-stretch gap-3.5 overflow-hidden rounded-xl md:flex-col md:gap-2.5 lg:flex-row lg:gap-3.5 bg-nuit-950/65 p-2 ring-1 ring-white/10 backdrop-blur transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-nuit-950/80 hover:ring-or/70 lg:hover:translate-x-1.5 lg:hover:translate-y-0"
            >
              <span aria-hidden className="spotlight -z-10" style={{ ["--spot-color" as string]: "rgb(245 163 0 / 0.16)", ["--spot-size" as string]: "260px" }} />
              <span className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-nuit md:aspect-[16/10] md:w-full lg:aspect-[4/3] lg:w-24">
                {v.photos[0] && (
                  <Image
                    src={v.photos[0]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 96px, (min-width: 768px) 33vw, 112px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
                <span aria-hidden className="sheen" />
                <span className="absolute top-1.5 left-1.5 rounded-[3px] bg-or px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-encre">
                  P{i + 1}
                </span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center py-1 pr-1 md:px-1 md:pt-0 lg:px-0 lg:pt-1">
                <span className="label-mono truncate text-[0.62rem] text-white/60">
                  {v.marque} · {v.annee}
                </span>
                <span className="mt-1 truncate font-wide text-lg uppercase leading-tight text-white">{v.modele}</span>
                <span className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="font-wide text-base tabular-nums text-or">{formatPrice(v.prix)}</span>
                  <span className="font-mono text-xs text-white/70">{formatKm(v.kilometrage)}</span>
                </span>
              </span>
              <ArrowUpRight aria-hidden className="mt-1 hidden size-5 shrink-0 text-white/40 transition-[color,transform] group-hover:rotate-45 group-hover:text-or sm:block md:hidden lg:block" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero({ vehicles }: { vehicles: Vehicle[] }) {
  return (
    <>
      <section aria-labelledby="hero-titre" className="hero-fit on-dark relative isolate flex flex-col justify-center overflow-hidden bg-nuit-950 text-white">
        <HeroMedia />
        {(site.media.heroVideo || site.media.heroPoster) && (
          // Voile bleu nuit : opaque côté texte, plus léger à droite pour laisser voir le parc
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_27_58/0.66)_0%,rgb(8_27_58/0.78)_60%,rgb(8_27_58/0.62)_100%)] lg:bg-[linear-gradient(90deg,rgb(8_27_58/0.86)_0%,rgb(8_27_58/0.66)_40%,rgb(8_27_58/0.12)_75%,rgb(8_27_58/0.04)_100%)]"
          />
        )}
        {!site.media.heroPoster && (
          <div aria-hidden className="checker-faint pointer-events-none absolute inset-y-0 right-0 w-3/4 [mask-image:linear-gradient(to_left,#000,transparent)]" />
        )}

        <Container className="relative grid grid-cols-[minmax(0,1fr)] gap-10 pt-10 pb-12 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-10 lg:py-8">
          {!site.media.heroVideo && showMarkers && (
            <div className="lg:absolute lg:top-6 lg:right-8">
              <Missing>vidéo d&apos;ambiance du garage</Missing>
            </div>
          )}

          <div>
            <div className="hero-in flex flex-wrap items-center gap-x-5 gap-y-3" style={d(0)}>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-wide text-[0.72rem] uppercase tracking-[0.05em] text-white/90 sm:text-[0.85rem] sm:tracking-[0.06em]">
                <span className="whitespace-nowrap text-or">Depuis {site.foundingYear}</span>
                <span aria-hidden className="h-px w-6 bg-white/40" />
                <span className="whitespace-nowrap">{site.city}</span>
              </p>
              <OpenStatus tone="dark" />
            </div>

            {/* 3 lignes équilibrées ; taille calculée (globals.css > .hero-title) pour tenir en largeur et en hauteur */}
            <h1 id="hero-titre" className="hero-title mt-6 font-narrow uppercase leading-none lg:mt-5">
              <span className="line-mask">
                <span className="line-in" style={d(80)}>
                  Véhicules d&apos;occasion
                </span>
              </span>
              <span className="line-mask">
                <span className="line-in" style={d(170)}>
                  <span className="text-shine">garantis</span> et pièces auto
                </span>
              </span>
              <span className="line-mask">
                <span className="line-in text-white/90" style={d(260)}>
                  à <span className="whitespace-nowrap">Saint-Quentin-Fallavier</span>
                </span>
              </span>
            </h1>

            <p className="hero-in mt-6 max-w-xl text-pretty text-lg text-white/80 sm:text-xl lg:mt-5" style={d(320)}>
              Particuliers et professionnels, toutes marques, depuis {site.foundingYear}.
            </p>

            <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row lg:mt-7" style={d(400)}>
              <ButtonLink href="/vehicules" size="lg" trailingIcon={ArrowRight} data-magnetic>
                Voir tous nos véhicules
              </ButtonLink>
              <ButtonLink href={telHref} size="lg" variant="outline-light" icon={Phone} data-magnetic>
                Nous appeler
              </ButtonLink>
            </div>
          </div>

          <div>
            <StartingGrid grid={vehicles} />
          </div>
        </Container>
      </section>

      {/* Drapeau à damier en défilement : la signature du site */}
      <div aria-hidden className="checker flag-run h-5" />
    </>
  );
}
