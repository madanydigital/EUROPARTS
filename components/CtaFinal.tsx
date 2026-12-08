import { ArrowRight, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";

/** Appel à l'action de fin de page. */
export function CtaFinal({
  title = "Une question sur un véhicule ou une pièce ?",
  text = "Appelez-nous ou envoyez-nous votre demande : nous vous répondons.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section aria-labelledby="cta-titre" className="on-dark relative overflow-hidden bg-europe text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-24 size-[28rem] rounded-full border-[56px] border-white/[0.06]"
      />
      <Container className="relative flex flex-col gap-8 py-16 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="reveal max-w-2xl">
          <h2 id="cta-titre" className="text-balance font-display text-4xl font-bold uppercase leading-[0.95] sm:text-5xl">
            {title}
          </h2>
          <p className="mt-4 text-lg text-white/90">{text}</p>
        </div>
        <div className="reveal flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={telHref} size="lg" icon={Phone}>
            Appeler
          </ButtonLink>
          <ButtonLink href="/contact#formulaire" size="lg" variant="outline-light" trailingIcon={ArrowRight}>
            Écrire
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
