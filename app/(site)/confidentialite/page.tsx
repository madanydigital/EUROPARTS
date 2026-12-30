import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui/Container";
import { Missing, ToVerify, showMarkers } from "@/components/ui/Marker";
import { site } from "@/data/site";
import { addressOneLine } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Politique de confidentialité",
  description:
    "Comment Europarts France traite les données envoyées par le formulaire de contact : données collectées, finalité, durée de conservation et droits.",
  path: "/confidentialite",
});

export default function ConfidentialitePage() {
  const l = site.legal;
  return (
    <>
      <PageHeader eyebrow="Données personnelles" title="Politique de confidentialité" />
      <Container className="py-14 sm:py-20">
        <div className="prose-legal mx-auto max-w-3xl">
          <p>
            <ToVerify>texte à faire valider par Europarts France avant la mise en ligne</ToVerify>
          </p>

          <h2>Responsable du traitement</h2>
          <p>
            {l.companyName}, {l.form} dont le siège est situé {addressOneLine(l.headOffice)}, représentée par {l.director},
            gérant.
          </p>

          <h2>Données collectées</h2>
          <p>Le site ne collecte des données personnelles que par le formulaire de contact :</p>
          <ul>
            <li>nom, téléphone et, si vous le souhaitez, adresse e-mail ;</li>
            <li>type de demande et message ;</li>
            <li>selon la demande : immatriculation, kilométrage, marque et modèle du véhicule, pièce recherchée, véhicule concerné.</li>
          </ul>

          <h2>Finalité et base légale</h2>
          <p>
            Ces données servent uniquement à répondre à votre demande (achat, essai, reprise, pièce détachée, atelier, carte
            grise) et à vous recontacter à ce sujet. Le traitement repose sur votre consentement, donné en cochant la case du
            formulaire, et sur les mesures précontractuelles prises à votre demande.
          </p>

          <h2>Destinataires</h2>
          <p>
            Les données sont destinées aux seules personnes d&apos;{l.companyName} chargées de traiter votre demande. Elles
            transitent par nos prestataires techniques : l&apos;hébergeur du site ({l.host.name}) et le service
            d&apos;envoi d&apos;e-mails (Resend). <ToVerify>prestataires réellement utilisés au lancement</ToVerify>
          </p>
          <p>
            Ces prestataires pouvant être situés hors de l&apos;Union européenne, les transferts sont encadrés par les
            garanties prévues par le RGPD. <ToVerify>garanties de transfert des prestataires</ToVerify>
          </p>

          <h2>Durée de conservation</h2>
          <p>
            Les données sont conservées pendant 3 ans à compter du dernier contact, puis supprimées.{" "}
            <ToVerify>durée de conservation à valider</ToVerify>
          </p>

          <h2>Vos droits</h2>
          <p>
            Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, d&apos;opposition, de
            limitation et de portabilité de vos données, ainsi que du droit de retirer votre consentement à tout moment.
          </p>
          <p>
            {l.privacyEmail || showMarkers ? (
              <>
                Pour les exercer, écrivez-nous :{" "}
                {l.privacyEmail ? <a href={`mailto:${l.privacyEmail}`}>{l.privacyEmail}</a> : <Missing>e-mail</Missing>}, ou par
                courrier au siège social indiqué ci-dessus.
              </>
            ) : (
              <>Pour les exercer, écrivez-nous par courrier au siège social indiqué ci-dessus.</>
            )}
          </p>
          <p>
            Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL :{" "}
            <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">
              www.cnil.fr
            </a>
            .
          </p>

          <h2>Cookies et services tiers</h2>
          <p>Le site n&apos;utilise ni cookie publicitaire ni outil de mesure d&apos;audience.</p>
          <ul>
            <li>
              La carte Google Maps n&apos;est chargée que si vous cliquez sur « Afficher la carte ». Google peut alors déposer
              des cookies, selon sa propre politique de confidentialité.
            </li>
            <li>
              Les vidéos YouTube éventuelles sont intégrées en mode « confidentialité renforcée » (youtube-nocookie.com).
            </li>
          </ul>
        </div>
      </Container>
    </>
  );
}
