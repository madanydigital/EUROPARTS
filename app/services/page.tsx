import { Phone } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { ServicesGrid } from "@/components/ServicesGrid";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";
import { pageMetadata } from "@/lib/seo";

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
        eyebrow="Services"
        title="Nos services"
        intro="Véhicules d'occasion, pièces détachées et atelier : tout se passe au même endroit, à Saint-Quentin-Fallavier."
      />
      <section aria-label="Liste des services" className="bg-beton py-16 sm:py-24">
        <Container>
          <ServicesGrid />
          <div className="mt-12 flex justify-center">
            <ButtonLink href={telHref} size="lg" icon={Phone}>
              Une question ? Appelez-nous
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
