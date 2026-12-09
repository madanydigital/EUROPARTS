import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { ToVerify } from "@/components/ui/Marker";
import { EmailLink, PhoneLink } from "@/components/contact-bits";
import { site } from "@/data/site";
import { addressOneLine } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Mentions légales",
  description: "Mentions légales du site Europarts France : éditeur, directeur de la publication, hébergeur.",
  path: "/mentions-legales",
});

export default function MentionsLegalesPage() {
  const l = site.legal;
  return (
    <>
      <PageHeader eyebrow="Informations légales" title="Mentions légales" />
      <Container className="py-14 sm:py-20">
        <div className="prose-legal mx-auto max-w-3xl">
          <h2>Éditeur du site</h2>
          <p>
            <strong>{l.companyName}</strong>, {l.form} au capital de {l.capital}
            <br />
            Siège social : {addressOneLine(l.headOffice)}
            <br />
            SIREN {l.siren} · {l.rcs}
            <br />
            N° de TVA intracommunautaire : {l.vat}
            <br />
            Téléphone : <PhoneLink />
            {site.email && (
              <>
                <br />
                E-mail : <EmailLink />
              </>
            )}
          </p>

          <h2>Directeur de la publication</h2>
          <p>{l.director}, gérant.</p>

          <h2>Intermédiaire en assurance et en opérations de banque</h2>
          <p>
            {l.companyName} est {l.oriasActivity.charAt(0).toLowerCase() + l.oriasActivity.slice(1)}, immatriculée à
            l&apos;ORIAS sous le n° {l.orias}. Ce numéro peut être vérifié sur{" "}
            <a href="https://www.orias.fr" target="_blank" rel="noopener noreferrer">
              www.orias.fr
            </a>
            .
          </p>

          <h2>Hébergeur</h2>
          <p>
            {l.host.name}
            <br />
            {l.host.address}
            <br />
            <a href={l.host.website} target="_blank" rel="noopener noreferrer">
              {l.host.website.replace("https://", "")}
            </a>
            {!l.host.verified && (
              <>
                <br />
                <ToVerify>hébergeur, au lancement</ToVerify>
              </>
            )}
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            Les textes, le logo, les photos et les vidéos de ce site sont la propriété de {l.companyName} ou sont utilisés
            avec l&apos;autorisation de leurs auteurs. Toute reproduction, même partielle, sans autorisation préalable est
            interdite.
          </p>

          <h2>Avis clients</h2>
          <p>
            Les avis reproduits sur ce site sont des extraits d&apos;avis publiés par des clients sur la fiche Google de
            l&apos;entreprise. Ils sont consultables dans leur intégralité sur{" "}
            <a href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer">
              Google Maps
            </a>
            .
          </p>

          <h2>Liens externes</h2>
          <p>
            Le site renvoie vers des sites tiers (service-public.gouv.fr, ANTS, Leboncoin, réseaux sociaux, Google Maps).{" "}
            {l.companyName} n&apos;est pas responsable de leur contenu.
          </p>

          <h2>Données personnelles</h2>
          <p>
            Le traitement des informations envoyées par le formulaire de contact est décrit dans notre{" "}
            <Link href="/confidentialite">politique de confidentialité</Link>.
          </p>

          <h2>Crédits</h2>
          <p>Polices Barlow et Barlow Condensed (licence SIL Open Font License). Pictogrammes Lucide (licence ISC).</p>
        </div>
      </Container>
    </>
  );
}
