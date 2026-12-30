import { ArrowRight, Phone } from "lucide-react";
import { Mascotte } from "@/components/Mascotte";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";
import { SplitWords } from "@/components/motion/SplitWords";

/** Appel à l'action de fin de page, avec le drapeau d'arrivée en biais. */
export function CtaFinal({
  title = "Une question sur un véhicule ou une pièce ?",
  text = "Appelez-nous ou envoyez-nous votre demande : nous vous répondons.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section aria-labelledby="cta-titre" className="on-dark relative overflow-hidden bg-europe text-white">
      {/* Drapeau à damier incliné, à droite (parallaxe au défilement) */}
      <div
        aria-hidden
        data-parallax="-0.08"
        className="checker pointer-events-none absolute top-1/2 -right-40 hidden h-[140%] w-[30rem] -translate-y-1/2 rotate-[14deg] opacity-90 lg:block [mask-image:linear-gradient(to_right,transparent,#000_45%)]"
        style={{ ["--ck-size" as string]: "56px" }}
      />
      <Container className="relative py-16 max-lg:pb-0 sm:py-24">
        <div className="max-w-2xl">
          <h2 id="cta-titre" className="text-balance font-wide text-[2.2rem] uppercase leading-[1.05] sm:text-6xl">
            <SplitWords step={45}>{title}</SplitWords>
          </h2>
          <p className="reveal mt-5 text-lg text-white/90">{text}</p>
          <div className="reveal mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={telHref} size="lg" icon={Phone} data-magnetic>
              Appeler
            </ButtonLink>
            <ButtonLink href="/contact#formulaire" size="lg" variant="outline-light" trailingIcon={ArrowRight} data-magnetic>
              Écrire
            </ButtonLink>
          </div>
        </div>
        <div className="reveal mt-8 flex justify-end lg:absolute lg:right-8 lg:bottom-0 lg:mt-0">
          <Mascotte pose="pouce" className="h-56 sm:h-72 lg:h-88 xl:h-104" />
        </div>
      </Container>
    </section>
  );
}
