import { ArrowRight, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Missing } from "@/components/ui/Marker";
import { HeroMedia } from "@/components/home/HeroMedia";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";

const d = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });

export function Hero() {
  return (
    <>
      <section aria-labelledby="hero-titre" className="on-dark relative isolate overflow-hidden bg-nuit text-white">
        <HeroMedia />
        {/* Voile bleu nuit pour garantir la lisibilité du texte sur la vidéo */}
        <div aria-hidden className="absolute inset-0 bg-nuit/70" />

        <Container className="relative flex min-h-[calc(100svh-8.5rem)] flex-col justify-end py-14 sm:min-h-[640px] sm:py-20 lg:min-h-[720px] lg:py-24">
          {!site.media.heroVideo && (
            <div className="absolute top-6 right-4 left-4 sm:left-auto sm:right-6 lg:right-8">
              <Missing>vidéo d&apos;ambiance du garage</Missing>
            </div>
          )}

          <p
            className="hero-in inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.22em] text-white/85"
            style={d(0)}
          >
            <span aria-hidden className="h-0.5 w-8 rounded-full bg-white/70" />
            Depuis {site.foundingYear} · {site.city}
          </p>

          <h1
            id="hero-titre"
            className="hero-in mt-5 max-w-5xl text-balance font-display text-[2.6rem] font-bold uppercase leading-[0.92] tracking-[-0.01em] sm:text-6xl lg:text-[5.5rem]"
            style={d(90)}
          >
            Véhicules d&apos;occasion garantis et pièces auto à Saint-Quentin-Fallavier
          </h1>

          <p className="hero-in mt-6 max-w-xl text-pretty text-lg text-white/90 sm:text-xl" style={d(180)}>
            Particuliers et professionnels, toutes marques, depuis {site.foundingYear}.
          </p>

          <div className="hero-in mt-9 flex flex-col gap-3 sm:flex-row" style={d(270)}>
            <ButtonLink href="/vehicules" size="lg" trailingIcon={ArrowRight}>
              Voir nos véhicules
            </ButtonLink>
            <ButtonLink href={telHref} size="lg" variant="outline-light" icon={Phone}>
              Nous appeler
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* Damier des drapeaux du logo : l'unique utilisation forte du motif */}
      <div aria-hidden className="checker checker-animated h-5" />
    </>
  );
}
