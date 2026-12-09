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
import { vehicles } from "@/data/vehicles";
import { formatKm, formatPrice } from "@/lib/format";

const d = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

/** Les véhicules du moment, placés en quinconce comme sur une grille de départ. */
function StartingGrid() {
  const grid = vehicles.filter((v) => v.disponible).slice(0, 3);
  if (grid.length === 0) return null;
  return (
    <div>
      <p className="hero-in label-mono flex items-center gap-3 text-white/70" style={d(380)}>
        <span className="text-or">Grille de départ</span>
        <span aria-hidden className="h-px w-8 bg-white/30" />
        Au parc en ce moment
      </p>
      <ul className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:block lg:space-y-3 lg:overflow-visible lg:px-0">
        {grid.map((v, i) => (
          <li
            key={v.id}
            className={`hero-in w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-auto ${i % 2 === 1 ? "lg:ml-14" : ""}`}
            style={d(480 + i * 110)}
          >
            <Link
              href={`/vehicules/${v.id}`}
              data-spotlight
              className="group relative isolate flex items-stretch gap-4 overflow-hidden rounded-xl bg-white/[0.06] p-2.5 ring-1 ring-white/10 backdrop-blur transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-white/[0.1] hover:ring-or/70 lg:hover:translate-x-1.5 lg:hover:translate-y-0"
            >
              <span aria-hidden className="spotlight -z-10" style={{ ["--spot-color" as string]: "rgb(245 163 0 / 0.16)", ["--spot-size" as string]: "260px" }} />
              <span className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-nuit sm:w-32">
                {v.photos[0] && (
                  <Image
                    src={v.photos[0]}
                    alt=""
                    fill
                    sizes="128px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
                <span aria-hidden className="sheen" />
                <span className="absolute top-1.5 left-1.5 rounded-[3px] bg-or px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-encre">
                  P{i + 1}
                </span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center py-1 pr-1">
                <span className="label-mono truncate text-[0.62rem] text-white/60">
                  {v.marque} · {v.annee}
                </span>
                <span className="mt-1 truncate font-wide text-lg uppercase leading-none text-white">{v.modele}</span>
                <span className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="font-wide text-base tabular-nums text-or">{formatPrice(v.prix)}</span>
                  <span className="font-mono text-xs text-white/70">{formatKm(v.kilometrage)}</span>
                </span>
              </span>
              <ArrowUpRight aria-hidden className="mt-1 hidden size-5 shrink-0 text-white/40 transition-[color,transform] group-hover:rotate-45 group-hover:text-or sm:block" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero() {
  return (
    <>
      <section aria-labelledby="hero-titre" className="on-dark relative isolate overflow-hidden bg-nuit-950 text-white">
        <HeroMedia />
        {(site.media.heroVideo || site.media.heroPoster) && (
          // Voile bleu nuit : opaque côté texte, plus léger à droite pour laisser voir le parc
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_27_58/0.82)_0%,rgb(8_27_58/0.9)_60%,rgb(8_27_58/0.78)_100%)] lg:bg-[linear-gradient(90deg,var(--color-nuit-950)_0%,rgb(8_27_58/0.9)_38%,rgb(8_27_58/0.35)_75%,rgb(8_27_58/0.2)_100%)]"
          />
        )}
        {!site.media.heroPoster && (
          <div aria-hidden className="checker-faint pointer-events-none absolute inset-y-0 right-0 w-3/4 [mask-image:linear-gradient(to_left,#000,transparent)]" />
        )}

        <Container className="relative grid grid-cols-[minmax(0,1fr)] gap-12 pt-10 pb-14 sm:pt-14 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pt-20 lg:pb-20">
          {!site.media.heroVideo && showMarkers && (
            <div className="lg:absolute lg:top-6 lg:right-8">
              <Missing>vidéo d&apos;ambiance du garage</Missing>
            </div>
          )}

          <div className="lg:col-span-7">
            <div className="hero-in flex flex-wrap items-center gap-x-5 gap-y-3" style={d(0)}>
              <p className="label-mono flex items-center gap-3 text-white/80">
                <span className="text-or">Depuis {site.foundingYear}</span>
                <span aria-hidden className="h-px w-6 bg-white/40" />
                {site.city}
              </p>
              <OpenStatus tone="dark" />
            </div>

            <h1
              id="hero-titre"
              className="mt-6 font-narrow text-[2.9rem] uppercase leading-[0.9] sm:text-7xl lg:text-[4.3rem] xl:text-[4.9rem]"
            >
              <span className="line-mask">
                <span className="line-in" style={d(80)}>
                  Véhicules d&apos;occasion <span className="text-shine">garantis</span>
                </span>
              </span>
              <span className="line-mask">
                <span className="line-in" style={d(170)}>
                  et pièces auto
                </span>
              </span>
              <span className="line-mask">
                <span className="line-in text-white/90" style={d(260)}>
                  à Saint-Quentin-Fallavier
                </span>
              </span>
            </h1>

            <p className="hero-in mt-7 max-w-xl text-pretty text-lg text-white/80 sm:text-xl" style={d(320)}>
              Particuliers et professionnels, toutes marques, depuis {site.foundingYear}.
            </p>

            <div className="hero-in mt-9 flex flex-col gap-3 sm:flex-row" style={d(400)}>
              <ButtonLink href="/vehicules" size="lg" trailingIcon={ArrowRight} data-magnetic>
                Voir nos véhicules
              </ButtonLink>
              <ButtonLink href={telHref} size="lg" variant="outline-light" icon={Phone} data-magnetic>
                Nous appeler
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-5">
            <StartingGrid />
          </div>
        </Container>
      </section>

      {/* Drapeau à damier en défilement : la signature du site */}
      <div aria-hidden className="checker flag-run h-5" />
    </>
  );
}
