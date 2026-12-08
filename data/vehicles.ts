import type { Vehicle } from "@/lib/types";

/**
 * STOCK DE VÉHICULES AFFICHÉ SUR LE SITE
 * ------------------------------------------------------------
 * Importé le 8 décembre 2026 depuis les annonces Leboncoin du dossier
 * « Annonce » (une fiche texte + 3 photos par véhicule).
 * Règle : uniquement ce qui est écrit dans les fiches. Ce qui est
 * incertain est déclaré dans `notes` et s'affiche en jaune sur le site.
 *
 * Pour ajouter un véhicule : copiez un bloc ci-dessous (ou le modèle de
 * `data/vehicles.example.ts`) et remplacez chaque valeur (voir README.md).
 * Quand le tableau est vide, la page /vehicules affiche un état vide
 * qui renvoie vers Leboncoin et le téléphone.
 */

const PRIX_TTC_HT = {
  kind: "verify",
  text: "l'annonce ne précise pas si le prix est TTC ou HT",
} as const;

const ORDRE_PHOTOS = { kind: "missing", text: "ordre d'affichage et photo principale" } as const;

export const vehicles: Vehicle[] = [
  /* ---------------------------------------------------------------- */
  /* Annonce 1 : https://www.leboncoin.fr/ad/voitures/3208647172       */
  /* ---------------------------------------------------------------- */
  {
    id: "skoda-superb-2018",
    marque: "Skoda",
    modele: "Superb",
    version: "III 2.0 TDI 190 ch Combi Sportline DSG 4x4",
    carrosserie: "Break",
    annee: 2018,
    miseEnCirculation: "06/2018",
    kilometrage: 205506,
    carburant: "Diesel",
    boite: "Automatique",
    boiteDetail: "DSG, 6 rapports",
    puissance: 190,
    puissanceFiscale: 10,
    transmission: "4 roues motrices",
    portes: 5,
    places: 5,
    critAir: 2,
    couleur: "Blanche",
    interieur: "Cuir noir et alcantara gris",
    prix: 15990,
    categorie: "voiture",
    photos: [
      "/vehicules/skoda-superb-2018/01-avant.webp",
      "/vehicules/skoda-superb-2018/02-arriere.webp",
      "/vehicules/skoda-superb-2018/03-profil.webp",
    ],
    garantie: null,
    disponible: true,
    lienLeboncoin: "https://www.leboncoin.fr/ad/voitures/3208647172",
    historique: ["Révision effectuée", "Double des clés", "Rapport d'historique disponible (indiqué par Leboncoin)"],
    equipements: [
      {
        groupe: "Extérieur",
        items: [
          "Allumage automatique des feux",
          "Barres de toit intégrées",
          "Jantes aluminium",
          "Phares antibrouillard",
          "Projecteurs LED",
          "Rétroviseurs extérieurs réglables et rabattables électriquement",
          "Rétroviseurs dégivrants",
          "Vitres arrière surteintées",
          "Essuie-glaces automatiques",
          "Roue de secours",
        ],
      },
      {
        groupe: "Intérieur et confort",
        items: [
          "Bluetooth, SmartLink",
          "Apple CarPlay / Android Auto",
          "Climatisation automatique bi-zone",
          "Commandes au volant",
          "Commande vocale",
          "Console centrale avec accoudoir",
          "GPS cartographique",
          "Ordinateur de bord avec écran tactile couleur",
          "Radio numérique DAB",
          "Prise USB (chargeurs USB)",
          "Prise 12 V",
          "Sièges sport",
          "Sièges réglables électriquement",
          "Siège réglable en hauteur",
          "Sièges arrière rabattables",
          "Température extérieure",
          "Vitres avant et arrière électriques",
          "Volant cuir multifonction",
          "Volant réglable en hauteur et en profondeur",
        ],
      },
      {
        groupe: "Sécurité et conduite",
        items: [
          "Aide au stationnement avant et arrière",
          "Caméra de recul",
          "Airbags",
          "Antidémarrage électronique",
          "Assistant au démarrage en côte",
          "Alerte de franchissement involontaire de ligne (AFIL)",
          "Détecteur de pluie",
          "Détection de signalisation routière (reconnaissance des panneaux)",
          "Direction assistée",
          "ESP",
          "Fixation ISOFIX",
          "Frein de stationnement assisté",
          "Front Assist",
          "Limiteur de vitesse",
          "Régulateur de vitesse",
          "Système Start&Stop",
          "Surveillance de la pression des pneus (TPMS)",
          "Verrouillage centralisé des portes à distance",
        ],
      },
    ],
    servicesAnnonce: [
      "Service carte grise sur place",
      "Possibilité de financement",
      "Possibilité de souscription à une garantie additionnelle partenaire",
      "Prise en charge gratuite depuis l'aéroport Lyon Saint-Exupéry pour venir au parc automobile",
    ],
    notes: {
      prix: PRIX_TTC_HT,
      garantie: { kind: "verify", text: "durée de la garantie, non précisée dans l'annonce" },
      controleTechnique: { kind: "verify", text: "contrôle technique non mentionné dans l'annonce" },
      photos: ORDRE_PHOTOS,
    },
  },

  /* ---------------------------------------------------------------- */
  /* Annonce 2 : https://www.leboncoin.fr/ad/voitures/3233032746       */
  /* ---------------------------------------------------------------- */
  {
    id: "porsche-macan-2018",
    marque: "Porsche",
    modele: "Macan",
    version: "2.0 252 ch PDK, type 95B",
    finition: "Base",
    reference: "PORSCHEMACANEP",
    carrosserie: "4x4, SUV, crossover",
    annee: 2018,
    miseEnCirculation: "09/2018",
    kilometrage: 175000,
    carburant: "Essence",
    boite: "Automatique",
    boiteDetail: "PDK, 7 rapports",
    puissance: 252,
    puissanceFiscale: 15,
    transmission: "4 roues motrices",
    portes: 5,
    places: 5,
    critAir: 1,
    couleur: "Grise",
    interieur: "Tout cuir noir (sellerie tout cuir)",
    prix: 25990,
    categorie: "voiture",
    photos: [
      "/vehicules/porsche-macan-2018/01-avant.jpg",
      "/vehicules/porsche-macan-2018/02-profil.jpg",
      "/vehicules/porsche-macan-2018/03-arriere.jpg",
    ],
    garantie: null,
    disponible: true,
    lienLeboncoin: "https://www.leboncoin.fr/ad/voitures/3233032746",
    caracteristiques: [
      { label: "Moteur", value: "À chaîne de distribution" },
      { label: "Toit", value: "Ouvrant panoramique" },
      { label: "Soumis à LOA / LLD", value: "Non" },
    ],
    historique: ["Révision effectuée", "Double des clés", "Rapport d'historique disponible (indiqué par Leboncoin)"],
    controleTechnique: "Non valide (indiqué par l'annonce)",
    equipements: [
      {
        groupe: "Extérieur",
        items: [
          "Allumage automatique des feux",
          'Jantes aluminium Macan Turbo 19"',
          "Phares antibrouillard",
          "Phares LED / Xenon",
          "Pré-équipement pour crochet de remorque amovible",
          "Répétiteurs de clignotants latéraux",
          "Rétroviseurs extérieurs réglables et rabattables électriquement",
          "Vitres arrière surteintées",
          "Barres de toit intégrées",
          "Essuie-glaces automatiques",
          "Toit ouvrant panoramique",
          "Coffre à ouverture électrique (fermeture assistée du hayon)",
        ],
      },
      {
        groupe: "Intérieur et confort",
        items: [
          "Apple CarPlay / Android Auto",
          "Bluetooth",
          "Pré-équipement Porsche Car Connect",
          "Système de navigation",
          "Radio numérique DAB",
          "Climatisation automatique bi-zone",
          "Console centrale avec accoudoir",
          "Ordinateur de bord avec écran couleur",
          "Tableau de bord pack cuir",
          "Prise 12 V et chargeurs USB",
          "Sièges avant chauffants",
          "Siège électrique, sièges réglables, siège réglable en hauteur",
          "Sièges arrière rabattables",
          "Température extérieure",
          "Vitres avant et arrière électriques",
          "Volant cuir multifonction 3 branches",
          "Système d'accès sans clé",
        ],
      },
      {
        groupe: "Sécurité et conduite",
        items: [
          "Aide au stationnement avant et arrière",
          "Airbags",
          "Avertissement de sortie de voie (LDW)",
          "Détecteur de pluie",
          "Reconnaissance des panneaux de signalisation",
          "Direction assistée",
          "ESP",
          "Fixation ISOFIX",
          "Frein de parking assisté",
          "Limiteur de vitesse",
          "Régulateur de vitesse",
          "Sélection du mode de conduite",
          "Système Start&Stop",
          "Surveillance de la pression des pneus (TPMS)",
          "Verrouillage automatique au démarrage",
          "Verrouillage centralisé des portes à distance",
        ],
      },
    ],
    servicesAnnonce: [
      "Service carte grise sur place",
      "Possibilité de financement",
      "Possibilité de souscription à une garantie additionnelle partenaire",
      "Prise en charge gratuite depuis l'aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu pour venir au parc automobile",
    ],
    notes: {
      prix: PRIX_TTC_HT,
      puissance: {
        kind: "verify",
        text: "252 ch dans les informations clés, 245 ch dans la description : à confirmer avec la carte grise",
      },
      garantie: { kind: "verify", text: "durée de la garantie, non précisée dans l'annonce" },
      controleTechnique: {
        kind: "verify",
        text: "à régler avec Salem avant publication : un véhicule vendu à un particulier doit avoir un contrôle technique de moins de 6 mois",
      },
      photos: { kind: "missing", text: "ordre d'affichage et photo principale (l'annonce Leboncoin compte 10 photos)" },
      video: { kind: "missing", text: "vidéo, si disponible (l'annonce Leboncoin en contient une)" },
    },
  },

  /* ---------------------------------------------------------------- */
  /* Annonce 3 : https://www.leboncoin.fr/ad/voitures/3323380073       */
  /* ---------------------------------------------------------------- */
  {
    id: "peugeot-208-2022",
    marque: "Peugeot",
    modele: "208 II",
    version: "1.2 PureTech 100 ch S&S Style EAT8",
    finition: "Style",
    reference: "PEUGEOT208IISTYLEEP",
    carrosserie: "Berline",
    annee: 2022,
    miseEnCirculation: "03/2022",
    kilometrage: 91400,
    carburant: "Essence",
    boite: "Automatique",
    boiteDetail: "EAT8, 8 rapports",
    puissance: 100,
    puissanceFiscale: 5,
    portes: 5,
    places: 5,
    critAir: 1,
    couleur: "Gris",
    interieur: "Tissu noir (ambiance noire)",
    prix: 11490,
    categorie: "voiture",
    photos: [
      "/vehicules/peugeot-208-2022/01-avant.jpg",
      "/vehicules/peugeot-208-2022/02-face.jpg",
      "/vehicules/peugeot-208-2022/03-arriere.jpg",
    ],
    garantie: null,
    disponible: true,
    lienLeboncoin: "https://www.leboncoin.fr/ad/voitures/3323380073",
    historique: ["Révision effectuée", "Double des clés", "Rapport d'historique disponible"],
    equipements: [
      {
        groupe: "Extérieur",
        items: [
          "Allumage automatique des feux",
          "Feux LED",
          "Jantes aluminium",
          "Phares antibrouillard",
          "Poignées de porte ton caisse",
          "Répétiteurs latéraux",
          "Rétroviseurs extérieurs électriques réglables",
          "Vitres arrière surteintées",
        ],
      },
      {
        groupe: "Intérieur et confort",
        items: [
          "Ambiance noire : bandeau de planche de bord, entourage de console centrale et panneaux de portes",
          "Bluetooth, Apple CarPlay, Mirror Link (Android Auto également indiqué dans les équipements)",
          "Climatisation",
          "Commandes au volant",
          "GPS cartographique",
          "Sièges réglables",
          "Ordinateur de bord avec écran tactile",
          "Radio numérique DAB",
          "Prise audio auxiliaire",
          "Prises USB avant et arrière",
          "Prise 12 V",
          "Température extérieure",
          "Vitres avant et arrière électriques",
          "Volant multifonction, réglable en hauteur et en profondeur",
          "Siège arrière rabattable",
        ],
      },
      {
        groupe: "Sécurité et conduite",
        items: [
          "ABS",
          "Aide au maintien dans la voie / alerte de franchissement involontaire de ligne",
          "Aide au stationnement arrière",
          "Airbags",
          "Alerte d'attention conducteur",
          "Allumage automatique des phares avec capteur de luminosité",
          "Essuie-glaces automatiques",
          "Contrôle de la pression des pneus",
          "Direction assistée",
          "Drive Mode",
          "ESP",
          "Indicateur de changement de vitesse",
          "Limiteur de vitesse",
          "Reconnaissance des panneaux de signalisation",
          "Régulateur de vitesse",
          "Verrouillage centralisé à distance",
        ],
      },
    ],
    servicesAnnonce: [
      "Service carte grise sur place",
      "Possibilité de financement",
      "Possibilité de souscrire une garantie additionnelle partenaire",
      "Prise en charge gratuite depuis l'aéroport Lyon Saint-Exupéry jusqu'au parc automobile",
    ],
    notes: {
      prix: PRIX_TTC_HT,
      garantie: { kind: "verify", text: "durée et conditions de la garantie, non précisées" },
      controleTechnique: { kind: "verify", text: "contrôle technique non précisé dans l'annonce" },
      photos: ORDRE_PHOTOS,
      video: { kind: "missing", text: "vidéo, si disponible" },
    },
  },
];

export function getVehicle(id: string): Vehicle | undefined {
  return vehicles.find((v) => v.id === id);
}

export function vehicleLabel(v: Vehicle): string {
  return `${v.marque} ${v.modele} ${v.version} (${v.annee})`;
}
