import { ExternalLink, Star } from "lucide-react";
import { Mascotte } from "@/components/Mascotte";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { reviews } from "@/data/reviews";
import { site } from "@/data/site";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-1" role="img" aria-label={`${rating} étoiles sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          style={{ ["--si" as string]: i }}
          className={`star-pop size-4.5 ${i < rating ? "fill-or text-or" : "text-white/25"}`}           strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

/** Avis Google réels (data/reviews.ts), présentés comme un podium. */
export function Reviews({ index }: { index?: string }) {
  return (
    <section aria-labelledby="avis-titre" className="on-dark relative overflow-hidden bg-nuit py-20 text-white sm:py-28">
      <div aria-hidden className="checker-faint pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_55%)]" />
      <Container className="relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="avis-titre"
            index={index}
            eyebrow="Avis clients"
            title="Ils nous ont fait confiance"
            description="Extraits d'avis publiés par nos clients sur Google."
            tone="dark"
          />
          <div className="flex shrink-0 items-end justify-between gap-4 md:flex-col md:items-center">
            <ButtonLink href={site.googleReviewsUrl} variant="outline-light" trailingIcon={ExternalLink} className="max-md:mb-6 md:order-2">
              Voir tous les avis sur Google
            </ButtonLink>
            <Mascotte pose="coeur" className="h-44 md:h-56" />
          </div>
        </div>

        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {reviews.map((r, i) => (
            <li key={r.author} className={`reveal ${i === 1 ? "md:-translate-y-6" : ""}`}>
              <figure data-spotlight className="group relative isolate flex h-full flex-col rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/12 backdrop-blur transition-[background-color,box-shadow] duration-300 hover:bg-white/[0.09] hover:ring-or/50 sm:p-8">
                <span
                  aria-hidden
                  className="spotlight -z-10 rounded-2xl"
                  style={{ ["--spot-color" as string]: "rgb(245 163 0 / 0.13)", ["--spot-size" as string]: "380px" }}
                />
                <span aria-hidden className="absolute -top-5 right-6 font-xwide text-7xl leading-none text-or">
                  “
                </span>
                <Stars rating={r.rating} />
                <blockquote className="mt-5 flex-1 text-pretty text-[1.05rem] leading-relaxed text-white/90">
                  <p>« {r.text} »</p>
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
                  <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-or font-wide text-lg text-encre">
                    {r.author.charAt(0)}
                  </span>
                  <span className="leading-tight">
                    <span className="block font-semibold text-white">{r.author}</span>
                    <span className="label-mono mt-1 block text-[0.62rem] text-white/60">
                      {r.date} · Avis Google
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
