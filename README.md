# Europarts France : site vitrine

Site vitrine d'Europarts France (Saint-Quentin-Fallavier). Next.js 16 (App Router), TypeScript, Tailwind CSS 4. Aucune base de données : tout le contenu est dans le dossier `data/`.

> **Version de test.** Le site est en `noindex, nofollow` tant que `NEXT_PUBLIC_SITE_LIVE` n'est pas à `true`. Les informations manquantes sont surlignées en jaune : voir **[A-COMPLETER.md](A-COMPLETER.md)**.

## Démarrer en local

```bash
npm install
cp .env.example .env.local   # puis ajuster si besoin
npm run dev                  # http://localhost:3000
```

Autres commandes : `npm run build` (build de production), `npm run start` (lancer le build), `npm run lint`.

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Téléphones, e-mail, adresses, horaires, réseaux, mentions légales, vidéo et photos | `data/site.ts` |
| Véhicules en stock | `data/vehicles.ts` |
| Liste et ordre des services | `data/services.ts` |
| Avis clients | `data/reviews.ts` (uniquement des avis réels) |
| Liens carte grise | `data/documents.ts` |
| Types de demande du formulaire | `data/contact.ts` |
| Couleurs, polices, animations | `app/globals.css` (bloc `@theme`) et `app/layout.tsx` |
| Logo | `components/Logo.tsx` |

Règle : on n'invente rien. Une valeur `null` affiche un marqueur `[MANQUANT]`, et `verified: false` affiche `[À VÉRIFIER]`.

## Ajouter ou retirer un véhicule avec Claude Code

- `/ajouter-voitures` : importe les véhicules du dossier `Annonce` absents du site (fiche, photos optimisées, plaques floutées), puis publie si le build passe.
- `/retirer-voiture <véhicule>` : retire un véhicule vendu et le note dans `data/vehicules-vendus.json`.

**Accueil** : les 3 voitures affichées sont choisies par la liste `ACCUEIL`, en bas de `data/vehicles.ts`.

## Ajouter un véhicule à la main

1. Déposez les photos dans `public/vehicules/<identifiant>/`, par exemple `public/vehicules/peugeot-308-2019/1.jpg`, `2.jpg`… Prenez du JPG d'environ 1600 px de large, au format paysage 4:3 de préférence. La première photo sert de vignette.
2. Ouvrez `data/vehicles.ts` et ajoutez un objet dans le tableau `vehicles`. Le modèle complet est dans `data/vehicles.example.ts`. Ce fichier est fictif et n'est jamais affiché.

```ts
export const vehicles: Vehicle[] = [
  {
    id: "peugeot-308-2019",            // unique, minuscules et tirets : sert d'adresse /vehicules/peugeot-308-2019
    marque: "Peugeot",
    modele: "308",
    version: "1.5 BlueHDi 130 Allure",
    annee: 2019,
    kilometrage: 78000,                // en km, sans espace
    carburant: "Diesel",               // Essence | Diesel | Hybride | Hybride rechargeable | Électrique | GPL
    boite: "Manuelle",                 // Manuelle | Automatique
    puissance: 130,                    // en ch
    prix: 14990,                       // TTC, en euros
    // prixHT: 12492,                  // facultatif (utilitaires)
    categorie: "voiture",              // voiture | utilitaire
    photos: ["/vehicules/peugeot-308-2019/1.jpg", "/vehicules/peugeot-308-2019/2.jpg"],
    // video: "https://www.youtube.com/watch?v=XXXXXXXXXXX", // facultatif : YouTube ou fichier .mp4 dans /public
    badgeGarantie: false,              // true = badge « Garantie » affiché sur cette voiture
    garantie: "12 mois",               // durée ajoutée au badge ; null si elle n'est pas connue
    disponible: true,                  // false = retiré de l'accueil et de la page Véhicules
    // lienLeboncoin: "https://www.leboncoin.fr/ad/voitures/…", // facultatif

    // --- Fiche détaillée (tout est facultatif) ---
    // finition, reference, carrosserie, miseEnCirculation: "03/2019", boiteDetail: "EAT8, 8 rapports",
    // puissanceFiscale, transmission, portes, places, critAir, couleur, interieur,
    // caracteristiques: [{ label: "Toit", value: "Ouvrant panoramique" }],
    // historique: ["Révision effectuée", "Double des clés"],
    // controleTechnique: "Valide",
    // equipements: [{ groupe: "Extérieur", items: ["Jantes aluminium", …] }, …],
    // servicesAnnonce: ["Service carte grise sur place", …],

    // --- Points incertains : affichés en jaune à côté du champ concerné ---
    // notes: {
    //   prix: { kind: "verify", text: "l'annonce ne précise pas si le prix est TTC ou HT" },
    //   photos: { kind: "missing", text: "ordre d'affichage et photo principale" },
    // },  // champs possibles : voir VehicleNoteField dans lib/types.ts
  },
];
```

Les véhicules déjà présents servent d'exemples complets ; les Crafter montrent un utilitaire avec `prixHT`.

3. Enregistrez, puis publiez (voir ci-dessous). Le véhicule apparaît automatiquement :
   - sur l'accueil, uniquement si son `id` est dans la liste `ACCUEIL` ;
   - sur `/vehicules`, avec les filtres (catégorie, énergie, boîte, prix maximum) et le tri ;
   - sur sa fiche `/vehicules/<id>` : galerie (glisser au doigt, visionneuse plein écran), fiche technique, équipements en onglets, historique, services, boutons « Appeler », « Demander un essai » (pré-remplit le formulaire) et « Voir l'annonce Leboncoin ».
4. Véhicule vendu : passez `disponible: false`, ou supprimez l'objet. Quand le tableau est vide, la page affiche le message vers Leboncoin.

## Direction artistique : « grille de départ »

Le logo porte des drapeaux à damier et une couronne de laurier : le site se lit comme un programme de course.

- **Polices** : Archivo, variable en largeur. Les classes `font-wide` et `font-xwide` donnent les titres étendus (« livrée de course »), `font-narrow` les titres longs ; `label-mono` utilise IBM Plex Mono pour les étiquettes techniques. Tout est défini dans `app/globals.css` et `app/layout.tsx`.
- **Couleurs** : celles du logo (bleu roi, bleu nuit, or, rouge), plus un « encre » quasi noir pour le damier et le texte fort. L'or reste réservé aux actions et aux accents sur fond foncé : jamais de texte blanc sur or.
- **Damier** : `checker` (bandes), `checker-faint` (trame de fond), `reveal-ck` (photo révélée case par case au défilement), et la transition de page en damier (`app/template.tsx`).
- **Mouvement** : tout passe par du CSS (révélations au défilement, bandeau défilant, transitions de page). Rien ne bouge si l'appareil demande moins d'animations (`prefers-reduced-motion`).

## Formulaire de contact

Les demandes arrivent sur `/api/contact`, qui vérifie à nouveau les champs côté serveur et contient un piège anti-robots.

- **Sans configuration**, chaque demande est écrite dans les logs du serveur (Vercel → projet → Logs) et le visiteur voit la confirmation.
- **Pour recevoir les demandes par e-mail** avec [Resend](https://resend.com) :
  1. Créez un compte et vérifiez votre domaine d'envoi (par exemple `europarts-france.fr`).
  2. Renseignez dans Vercel :
     - `RESEND_API_KEY` : la clé d'API ;
     - `CONTACT_TO_EMAIL` : l'adresse qui reçoit les demandes ;
     - `CONTACT_FROM_EMAIL` : l'expéditeur, par exemple `Site Europarts <site@europarts-france.fr>`.
  3. Redéployez. Le bouton « Répondre » de l'e-mail répond directement au client s'il a laissé son adresse.

## Mettre le site en ligne (Vercel)

1. Poussez le projet sur GitHub, puis importez-le sur [vercel.com](https://vercel.com) (framework détecté automatiquement).
2. Dans **Settings → Environment Variables**, ajoutez les variables de `.env.example`.
3. Dans **Settings → Domains**, ajoutez le nom de domaine et suivez les instructions DNS.
4. **Au lancement** :
   - `NEXT_PUBLIC_SITE_URL=https://www.votre-domaine.fr`
   - `NEXT_PUBLIC_SITE_LIVE=true`
   - puis **Redeploy**. Cela retire le `noindex` (balise meta, en-tête `X-Robots-Tag` et `robots.txt`), active le sitemap et masque le bandeau jaune « Version de test ».
5. Vérifiez que tous les éléments de `A-COMPLETER.md` sont traités, puis déclarez le site dans Google Search Console et sur la fiche Google Business.

## Choix techniques

- **SEO local** : titre et description par page, Open Graph (image générée par `app/opengraph-image.tsx`), données structurées `AutoDealer` (`components/JsonLd.tsx`), `sitemap.xml`, `robots.txt`.
- **Accessibilité** : contrastes AA (détail en tête de `app/globals.css`), focus visible, lien d'évitement, menu mobile en `<dialog>` natif, erreurs du formulaire reliées aux champs, `prefers-reduced-motion` respecté (animations coupées, vidéo en pause).
- **Performance** : pages statiques, polices auto-hébergées via `next/font`, images via `next/image`, carte Google chargée seulement au clic, apparitions au défilement en CSS pur (sans JavaScript).
- **Vie privée** : aucun cookie de mesure d'audience, Google Maps chargé seulement au clic, vidéos YouTube en mode `youtube-nocookie`.
