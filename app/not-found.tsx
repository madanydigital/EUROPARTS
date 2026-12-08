import { ArrowRight, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";

export default function NotFound() {
  return (
    <section className="bg-beton">
      <Container className="flex min-h-[60vh] flex-col items-start justify-center py-20">
        <p className="font-display text-8xl font-bold leading-none text-europe sm:text-9xl">404</p>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase text-nuit sm:text-5xl">Page introuvable</h1>
        <p className="mt-3 max-w-lg text-lg text-muted">
          Cette page n&apos;existe pas ou plus. Le véhicule que vous cherchez a peut-être déjà trouvé preneur.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/vehicules" trailingIcon={ArrowRight}>
            Voir nos véhicules
          </ButtonLink>
          <ButtonLink href={telHref} variant="outline" icon={Phone}>
            Nous appeler
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
