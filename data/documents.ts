import type { OfficialDocument } from "@/lib/types";

/**
 * Documents carte grise : liens vers les pages officielles (aucun PDF hébergé).
 * Liens vérifiés le 7 décembre 2026. Si un lien change, mettez `verified: false`
 * pour afficher un marqueur [À VÉRIFIER] le temps de le corriger.
 */
export const carteGriseDocuments: OfficialDocument[] = [
  {
    title: "Déclaration de cession d'un véhicule",
    reference: "Cerfa n° 15776",
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/R20300",
    source: "service-public.gouv.fr",
    verified: true,
  },
  {
    title: "Demande de certificat d'immatriculation",
    reference: "Cerfa n° 13750",
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/R13567",
    source: "service-public.gouv.fr",
    verified: true,
  },
  {
    title: "Mandat d'immatriculation",
    reference: "Cerfa n° 13757",
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/R1137",
    source: "service-public.gouv.fr",
    verified: true,
  },
  {
    title: "Démarches en ligne (ANTS)",
    reference: "France Titres",
    url: "https://immatriculation.ants.gouv.fr/",
    source: "immatriculation.ants.gouv.fr",
    verified: true,
  },
];
