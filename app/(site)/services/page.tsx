import { Phone } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { ServicesGrid } from "@/components/ServicesGrid";
import { ButtonLink } from "@/components/ui/Button";
import { Ticker } from "@/components/home/Ticker";
import { telHref } from "@/components/contact-bits";
import { services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";
import { Odometer } from "@/components/motion/Odometer";

export const metadata = pageMetadata({
  title: "Nos services",
  description:
    "Vente de véhicules d'occasion et utilitaires, reprise, dépôt-vente, financement, extension de garantie, livraison, carte grise, pièces détachées, mécanique, carrosserie et pneus à Saint-Quentin-Fallavier.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        index="02"
        eyebrow="Services"
        mascotte="pneu"
        title="Nos services"
        intro="Véhicules d'occasion, pièces détachées et atelier : tout se passe au même endroit, à Saint-Quentin-Fallavier."
      >
        <p className="flex items-baseline gap-3">
          <span className="font-xwide text-5xl leading-none tabular-nums text-or">
            <Odometer value={String(services.length)} />
          </span>
          <span className="label-mono text-white/80">
            services
            <br />
            au même endroit
          </span>
        </p>
      </PageHeader>
      <Ticker />
      <section aria-label="Liste des services" className="bg-beton py-16 sm:py-24">
        <Container>
          <ServicesGrid />
          <div className="mt-14 flex justify-center">
            <ButtonLink href={telHref} size="lg" icon={Phone}>
              Une question ? Appelez-nous
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
