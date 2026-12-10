# À compléter avec Salem avant la mise en ligne

Chaque élément manquant est visible sur le site, surligné en **jaune** :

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

## 2. Véhicules (importés les 8 et 10 décembre 2026 depuis le dossier `Annonce`)

Les 6 véhicules sont en ligne sur le site de test (`data/vehicles.ts`). Points ouverts (marqueurs jaunes, visibles avec `NEXT_PUBLIC_SHOW_MARKERS=true`) :

| Véhicule | Point à régler | Champ dans `data/vehicles.ts` |
|---|---|---|
| Tous sauf le Crafter | **Prix TTC ou HT ?** Les annonces ne le précisent pas. | `notes.prix` (retirer la note une fois confirmé ; ajouter `prixHT` si utile) |
| Les 6 | **Durée et conditions de la garantie**, non précisées. | `garantie` (ex. `"12 mois"`) et `notes.garantie` |
| Les 6 | **Ordre des photos et photo principale** : ordre provisoire = 3/4 avant, puis les autres vues. | ordre du tableau `photos`, puis retirer `notes.photos` |
| Crafter, Megane, A3 | **Contrôle technique non valide** (indiqué par l'annonce). Un CT de moins de 6 mois est nécessaire pour vendre à un particulier, **à faire avant d'afficher le véhicule comme disponible**. Les 3 sont pour l'instant affichés disponibles, comme le Macan. | `controleTechnique`, `notes.controleTechnique`, `disponible` |
| Crafter, Megane, A3 | **Vidéo**, si disponible. | `video` et `notes.video` |
| Volkswagen Crafter | **Prix : 25 489 €** (informations clés, retenu) **ou 25 490 €** (titre et description) ? Prix HT : 21 241 €. | `prix`, `prixHT` et `notes.prix` |
| Volkswagen Crafter | **Nombre de portes : 4** (informations clés) **ou 5** (description) ? Non affiché tant que ce n'est pas confirmé. | `portes` |
| Audi A3 | **Année** : la description de l'annonce indique « 2019 », mais l'année modèle et la 1re mise en circulation sont 2016. **2016 est affiché**, comme demandé par la fiche. | `annee`, `miseEnCirculation` |
| Porsche Macan | **Contrôle technique non valide** (indiqué par l'annonce). Un véhicule vendu à un particulier doit avoir un CT de moins de 6 mois : **à régler avec Salem avant la publication du site.** | `controleTechnique` et `notes.controleTechnique` |
| Porsche Macan | **Puissance : 252 ch** (informations clés) **ou 245 ch** (description) ? À confirmer avec la carte grise. | `puissance`, `version` et `notes.puissance` |
| Porsche Macan | L'annonce Leboncoin compte **10 photos et une vidéo**, le dossier n'en contient que 3. | `photos`, `video`, `notes.photos`, `notes.video` |
| Peugeot 208 | **Contrôle technique** non précisé dans l'annonce. | `controleTechnique` et `notes.controleTechnique` |
| Peugeot 208 | **Vidéo**, si disponible. | `video` et `notes.video` |
| Skoda Superb | **Contrôle technique** non mentionné dans l'annonce. | `controleTechnique` et `notes.controleTechnique` |

> Les photos copiées depuis Leboncoin portent le filigrane « leboncoin ». Pour un rendu plus propre, remplacer par les fichiers d'origine (mêmes noms dans `public/vehicules/<id>/`).

## 3. Visuels

| À fournir | Où le déposer | Où le déclarer |
|---|---|---|
| **Logo haute définition** (fichier d'origine, idéalement PNG transparent ou SVG) | `public/` | `components/Logo.tsx` → `LOGO_SRC`, `LOGO_WIDTH`, `LOGO_HEIGHT`. Avec un fichier HD, la limite de 70 px pourra être levée. Affiner ensuite la palette à la pipette (`app/globals.css`, bloc `@theme`). |
| **Vidéo d'ambiance du garage** (MP4 H.264, muette, 10 à 20 s, moins de 4 Mo si possible) et une **image de repli** (JPG) | `public/video/` | `data/site.ts` → `media.heroVideo` et `media.heroPoster` |
| **2 photos manquantes** pour la galerie : atelier et équipe | `public/garage/` | `data/site.ts` → `media.garagePhotos` (champ `src`) |

> **Photos du garage** (dossier `PHOTO`, fournies par Madany le 8 décembre 2026) : copiées dans `public/garage/`. La vue du parc avec l'enseigne sert de fond au haut de la page d'accueil (`media.heroPoster`) et ouvre la galerie « Le garage » avec l'espace d'accueil et le parc. **Restent à fournir : une photo de l'atelier et une photo de l'équipe** (et, si souhaité, du magasin de pièces). Sur la photo de l'enseigne, deux plaques d'immatriculation sont partiellement lisibles : à flouter si vous préférez.

> Le logo avait été déplacé de `public/` vers `PHOTO/`. Une copie a été remise dans `public/logo-europarts.jpeg` : le site en a besoin à cet endroit.

## 4. Contenus

| À fournir | Où le renseigner |
|---|---|
| **Partenaires de financement et de garantie** à citer, si souhaité (les annonces mentionnent une « garantie additionnelle partenaire ») | À transmettre : un emplacement sera ajouté à la page Services. |

## 5. Mise en ligne

| À décider ou vérifier | Où |
|---|---|
| **Nom de domaine** (par exemple europarts-france.fr) | Vercel → Settings → Domains, puis variable `NEXT_PUBLIC_SITE_URL` |
| **Hébergeur** réellement utilisé (Vercel Inc. pressenti) | `data/site.ts` → `legal.host` (passer `verified: true` une fois confirmé) |
| **Politique de confidentialité** : texte à valider, en particulier la durée de conservation (3 ans proposés), les prestataires (Vercel, Resend) et les garanties de transfert hors UE | `app/confidentialite/page.tsx` (retirer les marqueurs `ToVerify` une fois validé) |
| **Envoi des e-mails du formulaire** : créer un compte Resend, vérifier le domaine d'envoi | Variables `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` |
| **Passage en ligne** : retirer le noindex | Variable `NEXT_PUBLIC_SITE_LIVE=true` |

## 6. Déjà vérifié (pour information)

- Liens officiels carte grise, contrôlés le 7 décembre 2026 (`data/documents.ts`) :
  - Cerfa 15776 → https://www.service-public.gouv.fr/particuliers/vosdroits/R20300
  - Cerfa 13750 → https://www.service-public.gouv.fr/particuliers/vosdroits/R13567
  - Cerfa 13757 → https://www.service-public.gouv.fr/particuliers/vosdroits/R1137
  - ANTS → https://immatriculation.ants.gouv.fr/
- Avis Google : 3 avis recopiés tels quels (`data/reviews.ts`).
- Mentions légales : SIREN, RCS, TVA, capital, siège, gérant et ORIAS, tels que fournis (`data/site.ts` → `legal`).
- Véhicules : uniquement les informations des fiches texte du dossier `Annonce` (aucune valeur ajoutée).

## 7. Reprise du travail

La refonte visuelle (« grille de départ ») et l'import des véhicules sont **terminés** et commités. Rien n'est en cours.
