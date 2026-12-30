# À compléter avec Salem avant la mise en ligne

Chaque élément manquant est surligné en **jaune** sur le site quand `NEXT_PUBLIC_SHOW_MARKERS=true` (sauf les véhicules, voir la section 2) :

- `[MANQUANT : …]` : information absente ;
- `[À VÉRIFIER : …]` : information trouvée en ligne ou dans une annonce, pas encore confirmée ;
- `[À COMPLÉTER : …]` : choix ou élément à fournir (ordre des photos, vidéo…).

Dès qu'une donnée est renseignée dans le fichier indiqué, le marqueur disparaît tout seul.

## 1. Informations de contact

| À fournir ou confirmer | Où la renseigner | Ce qu'il faut faire |
|---|---|---|
| **Numéro de téléphone principal**, à choisir parmi : 04 74 94 18 42, 04 74 94 38 03, 06 74 00 50 33 | `data/site.ts` → `phones` et `primaryPhoneIndex` | Mettre `verified: true` sur chaque numéro confirmé, supprimer ceux qui ne sont plus valables, et régler `primaryPhoneIndex` (0, 1 ou 2) sur le numéro des boutons « Appeler ». |
| **Nouveau : 04 58 17 03 31**, numéro peint sur l'enseigne du bâtiment (visible sur les photos des annonces, mention « Service carte grise ») | `data/site.ts` → `phones` | Pas ajouté au site. Demander à Salem s'il est valable et à quoi il sert (carte grise ?) avant de l'ajouter. |
| **Adresse e-mail de contact** | `data/site.ts` → `email` | Remplacer `null` par l'adresse, entre guillemets. |
| **E-mail pour les droits RGPD** (souvent le même) | `data/site.ts` → `legal.privacyEmail` | Remplacer `null` par l'adresse. |
| **Lien de la page Facebook** | `data/site.ts` → `social.facebook` | Remplacer `null` par l'URL complète. |
| Horaires du **magasin de pièces** : sont-ils les mêmes que ceux du showroom ? | `data/site.ts` → `hours` | Une seule grille d'horaires est affichée aujourd'hui. Si les horaires diffèrent, le signaler pour adapter l'affichage. |

## 2. Véhicules (29, importés en décembre 2026 depuis le dossier `Annonce`)

Ces points se corrigent dans l'espace administrateur (`/admin`) : ouvrez la fiche, dépliez « points à vérifier », corrigez le champ indiqué ci-dessous, touchez « C'est réglé », puis enregistrez. Ils ne s'affichent pas sur le site.

### À régler en premier

| Véhicule | Point à régler | Champ |
|---|---|---|
| Crafter 86 500 km (réf. CRAFTEREP403) | **Doublon possible** avec le Crafter 2021 (réf. CRAFTEREP055, 85 750 km) : même date 07/2021 et même intérieur cuir dans la description. Kilométrage, prix et référence diffèrent, il est donc affiché. | Points à vérifier, « Véhicule » |
| Dacia Duster, Ford C-MAX, Peugeot Partner 2024 | **Sinistre ou expertise** dans l'historique : nature et réparations ? Pour le C-MAX, aussi l'origine de l'importation. | État et historique |
| Porsche Macan, Crafter 2021, Megane, A3, Partner 2020, Crafter 86 500 km, C-MAX, Superb 2017, Twingo, Superb Scout | **Contrôle technique non valide** (indiqué par l'annonce) : à faire avant une vente à un particulier. | Contrôle technique |
| Skoda Superb 2018, 208 (les deux), C3, 508, C3 Aircross, Crafter 92 900 / 97 600 / 95 000 / 149 000 km, Polo, Vito, Duster, Optima, Smart | **Contrôle technique non précisé** dans l'annonce. | Contrôle technique |
| Ford Focus, VW Caddy (01/2023), Citroën C4 (02/2023) | **Bientôt 4 ans** : contrôle technique à prévoir. Le site cessera tout seul d'afficher « moins de 4 ans » à cette date. L'annonce indique « non valide » pour la Focus et la C4. | Contrôle technique |

### Contradictions dans les annonces

| Véhicule | Contradiction | Affiché | Champ |
|---|---|---|---|
| Peugeot 508 | Texte : break (SW). **Photos : berline.** | « 508 II », sans carrosserie | Modèle, Carrosserie |
| VW Polo | Boîte DSG 7 (titre, description) ou manuelle (informations clés) | Automatique | Boîte de vitesses |
| Ford Focus | Boîte automatique (titre, description) ou manuelle (informations clés) | Automatique | Boîte de vitesses |
| Porsche Macan | 252 ch ou 245 ch | 252 ch | Puissance |
| Peugeot Partner 2020 et 2024 | 100 ch ou 102 ch | 100 ch | Puissance |
| Mercedes Vito | 177 950 km ou 177 350 km | 177 950 km | Kilométrage |
| Smart Fortwo | 114 415 km ou 117 415 km | 114 415 km | Kilométrage |
| Renault Twingo | 3 950 km pour 2021 : très faible, à confirmer | 3 950 km | Kilométrage |
| Crafter 86 500 km | 26 388 € ou 26 490 € ; 03/2022 ou 07/2021 ; 4 ou 5 portes | 26 388 €, 03/2022, portes non affichées | Prix, 1re mise en circulation, Portes |
| Crafter 95 000 km | 21 000 € HT donne 25 200 € TTC, l'annonce indique 25 490 € | 25 490 € | Prix, Prix hors taxes |
| Crafter 2021 | 25 489 € ou 25 490 € ; 4 ou 5 portes | 25 489 €, portes non affichées | Prix, Portes |
| Audi A3 | 2016 ou « 2019 » dans la description | 2016 | Année |
| Citroën C3 | Version société : bien immatriculée en utilitaire ? | Utilitaire | Type |
| Citroën C3 Aircross | « III » dans l'annonce, génération à confirmer | « C3 Aircross » | Modèle |
| Superb Scout, C-MAX | Couleur « gris » dans l'annonce, bleu sur les photos | Gris | Couleur |

### Informations manquantes

| Véhicule | À fournir | Champ |
|---|---|---|
| Tous les véhicules sans prix HT | Prix TTC ou HT ? | Prix |
| Tous | Durée et conditions de la garantie. Le badge « Garantie » est désactivé partout ; pour l'activer sur une voiture : « Plus de détails », puis la case tout en bas. | Badge et durée de la garantie |
| Tous | Ordre des photos à valider ; vidéo si disponible (l'annonce du Macan en contient une, et 10 photos). | Photos, Vidéo YouTube |

> Les photos copiées depuis Leboncoin portent le filigrane « leboncoin ». Pour un rendu plus propre, les remplacer par les photos d'origine dans `/admin`.

## 3. Visuels

| À fournir | Où le déposer | Où le déclarer |
|---|---|---|
| **Logo haute définition** (fichier d'origine, idéalement PNG transparent ou SVG) | `public/` | `components/Logo.tsx` → `LOGO_SRC`, `LOGO_WIDTH`, `LOGO_HEIGHT`. Avec un fichier HD, la limite de 70 px pourra être levée. Affiner ensuite la palette à la pipette (`app/globals.css`, bloc `@theme`). |
| **Vidéo d'ambiance du garage** (MP4 H.264, muette, 10 à 20 s, moins de 4 Mo si possible) et une **image de repli** (JPG) | `public/video/` | `data/site.ts` → `media.heroVideo` et `media.heroPoster` |
| **2 photos manquantes** pour la galerie : atelier et équipe | `public/garage/` | `data/site.ts` → `media.garagePhotos` (champ `src`) |

> **Photos du garage** (dossier `PHOTO`, fournies par Madany le 8 décembre 2026) : copiées dans `public/garage/`. La vue du parc avec l'enseigne sert de fond au haut de la page d'accueil (`media.heroPoster`) et ouvre la galerie « Le garage » avec l'espace d'accueil et le parc. **Restent à fournir : une photo de l'atelier et une photo de l'équipe** (et, si souhaité, du magasin de pièces). Les plaques sont floutées sur les trois photos ; tant qu'une photo manque, son emplacement est masqué.

> Le logo avait été déplacé de `public/` vers `PHOTO/`. Une copie a été remise dans `public/logo-europarts.jpeg` : le site en a besoin à cet endroit.

## 4. Contenus

| À fournir | Où le renseigner |
|---|---|
| **Partenaires de financement et de garantie** à citer, si souhaité (les annonces mentionnent une « garantie additionnelle partenaire ») | À transmettre : un emplacement sera ajouté à la page Services. |

## 5. Mise en ligne

| À décider ou vérifier | Où |
|---|---|
| **Hébergeur** réellement utilisé (Vercel Inc. pressenti) | `data/site.ts` → `legal.host` (passer `verified: true` une fois confirmé) |
| **Politique de confidentialité** : texte à valider, en particulier la durée de conservation (3 ans proposés), les prestataires (Vercel, Resend) et les garanties de transfert hors UE | `app/(site)/confidentialite/page.tsx` (retirer les marqueurs `ToVerify` une fois validé) |
| **Envoi des e-mails du formulaire** : créer un compte Resend, vérifier le domaine d'envoi | Variables `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` |
| **Passage en ligne** : retirer le noindex | Variable `NEXT_PUBLIC_SITE_LIVE=true` |

## 6. Déjà vérifié (pour information)

- Adresse du site : https://www.europartsfrance.fr (`lib/seo.ts`).
- Liens officiels carte grise, contrôlés le 7 décembre 2026 (`data/documents.ts`) :
  - Cerfa 15776 → https://www.service-public.gouv.fr/particuliers/vosdroits/R20300
  - Cerfa 13750 → https://www.service-public.gouv.fr/particuliers/vosdroits/R13567
  - Cerfa 13757 → https://www.service-public.gouv.fr/particuliers/vosdroits/R1137
  - ANTS → https://immatriculation.ants.gouv.fr/
- Avis Google : 3 avis recopiés tels quels (`data/reviews.ts`).
- Mentions légales : SIREN, RCS, TVA, capital, siège, gérant et ORIAS, tels que fournis (`data/site.ts` → `legal`).
- Véhicules : uniquement les informations des fiches texte du dossier `Annonce` (aucune valeur ajoutée).

## 7. Reprise du travail

La refonte visuelle (« grille de départ »), l'import des véhicules et l'espace administrateur sont **terminés**. Installation de la base et comptes : voir [README.md](README.md#espace-administrateur).
