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

## Ajouter un véhicule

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
    garantie: "12 mois",
    disponible: true,                  // false = badge « Vendu »
    // lienLeboncoin: "https://www.leboncoin.fr/…", // facultatif
  },
];
```

3. Enregistrez, puis publiez (voir ci-dessous). Le véhicule apparaît automatiquement :
   - sur l'accueil (les 3 premiers véhicules disponibles) ;
   - sur `/vehicules`, où les filtres apparaissent dès qu'il y a du stock ;
   - sur sa fiche `/vehicules/<id>`, avec la galerie et les boutons « Appeler » et « Demander un essai ». Le second pré-remplit le formulaire de contact.
4. Véhicule vendu : passez `disponible: false`, ou supprimez l'objet. Quand le tableau est vide, la page affiche le message vers Leboncoin.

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
