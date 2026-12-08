import { ExternalLink, Quote, Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { reviews } from "@/data/reviews";
import { site } from "@/data/site";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} étoiles sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={`size-5 ${i < rating ? "fill-europe text-europe" : "text-ligne"}`}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

/** Avis Google réels (data/reviews.ts) + lien vers la fiche Google. */
export function Reviews() {
  return (
    <section aria-labelledby="avis-titre" className="py-20 sm:py-28">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="avis-titre"
            eyebrow="Avis clients"
            title="Ils nous ont fait confiance"
            description="Extraits d'avis publiés par nos clients sur Google."
          />
          <ButtonLink href={site.googleReviewsUrl} variant="outline" trailingIcon={ExternalLink} className="self-start md:self-auto">
            Voir tous les avis sur Google
          </ButtonLink>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.author} className="reveal">
              <figure className="group flex h-full flex-col rounded-lg border border-ligne bg-white p-6 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-europe-100 sm:p-7">
                <div className="flex items-center justify-between">
                  <Stars rating={r.rating} />
                  <Quote aria-hidden className="size-8 text-europe-100 transition-colors group-hover:text-europe" />
                </div>
                <blockquote className="mt-5 flex-1 text-pretty text-[1.05rem] leading-relaxed text-anthracite">
                  <p>« {r.text} »</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ligne pt-5">
                  <span
                    aria-hidden
                    className="flex size-11 items-center justify-center rounded-full bg-nuit font-display text-lg font-bold text-white"
                  >
                    {r.author.charAt(0)}
                  </span>
                  <span className="leading-tight">
                    <span className="block font-semibold text-nuit">{r.author}</span>
                    <span className="block text-sm text-muted">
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
