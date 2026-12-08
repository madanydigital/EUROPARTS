import { site } from "@/data/site";
import { siteUrl } from "@/lib/seo";
import type { Address } from "@/lib/types";

const postal = (a: Address) => ({
  "@type": "PostalAddress",
  streetAddress: a.complement ? `${a.street}, ${a.complement}` : a.street,
  postalCode: a.postalCode,
  addressLocality: a.city,
  addressRegion: "Isère",
  addressCountry: a.country,
});

/** Données structurées AutoDealer (SEO local). N'utilise que des données de data/site.ts. */
export function JsonLd() {
  const openingHoursSpecification = site.hours.flatMap((d) =>
    d.slots.map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${d.day}`,
      opens: s.open,
      closes: s.close,
    })),
  );

  const sameAs = Object.values(site.social).filter((v): v is string => typeof v === "string");

  const data = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${siteUrl}/#entreprise`,
    name: site.name,
    legalName: site.legalName,
    url: siteUrl,
    logo: `${siteUrl}/logo-europarts.jpeg`,
    image: `${siteUrl}/logo-europarts.jpeg`,
    foundingDate: String(site.foundingYear),
    telephone: site.primaryPhone.e164,
    ...(site.email ? { email: site.email } : {}),
    address: postal(site.showroom),
    openingHoursSpecification,
    sameAs,
    hasMap: site.googleReviewsUrl,
    vatID: site.legal.vat,
    department: [
      {
        "@type": "AutoPartsStore",
        name: `${site.name} – ${site.partsStore.label}`,
        address: postal(site.partsStore),
        telephone: site.primaryPhone.e164,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Contenu entièrement maîtrisé (data/site.ts) ; on échappe "<" par sécurité.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
