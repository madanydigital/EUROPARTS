# À compléter avec Salem avant la mise en ligne

Chaque élément manquant est visible sur le site, surligné en **jaune** :

- `[MANQUANT : …]` : information absente ;
- `[À VÉRIFIER : …]` : information trouvée en ligne, pas encore confirmée.

Dès qu'une donnée est renseignée dans le fichier indiqué, le marqueur disparaît tout seul.

## 1. Informations de contact

| À fournir ou confirmer | Où la renseigner | Ce qu'il faut faire |
|---|---|---|
| **Numéro de téléphone principal**, à choisir parmi : 04 74 94 18 42, 04 74 94 38 03, 06 74 00 50 33 | `data/site.ts` → `phones` et `primaryPhoneIndex` | Mettre `verified: true` sur chaque numéro confirmé, supprimer ceux qui ne sont plus valables, et régler `primaryPhoneIndex` (0, 1 ou 2) sur le numéro des boutons « Appeler ». |
| **Adresse e-mail de contact** | `data/site.ts` → `email` | Remplacer `null` par l'adresse, entre guillemets. |
| **E-mail pour les droits RGPD** (souvent le même) | `data/site.ts` → `legal.privacyEmail` | Remplacer `null` par l'adresse. |
| **Lien de la page Facebook** | `data/site.ts` → `social.facebook` | Remplacer `null` par l'URL complète. |
| Horaires du **magasin de pièces** : sont-ils les mêmes que ceux du showroom ? | `data/site.ts` → `hours` | Une seule grille d'horaires est affichée aujourd'hui. Si les horaires diffèrent, le signaler pour adapter l'affichage. |

## 2. Visuels

| À fournir | Où le déposer | Où le déclarer |
|---|---|---|
| **Logo haute définition** (fichier d'origine, idéalement PNG transparent ou SVG) | `public/` | `components/Logo.tsx` → `LOGO_SRC`, `LOGO_WIDTH`, `LOGO_HEIGHT`. Avec un fichier HD, la limite de 70 px pourra être levée. Affiner ensuite la palette à la pipette (`app/globals.css`, bloc `@theme`). |
| **Vidéo d'ambiance du garage** (MP4 H.264, muette, 10 à 20 s, moins de 4 Mo si possible) et une **image de repli** (JPG) | `public/video/` | `data/site.ts` → `media.heroVideo` et `media.heroPoster` |
| **5 photos récentes** du garage et de l'équipe (façade, showroom, atelier, magasin de pièces, équipe) | `public/garage/` | `data/site.ts` → `media.garagePhotos` (champ `src`) |
| Photos des véhicules | `public/vehicules/<id-du-vehicule>/` | `data/vehicles.ts` (voir README) |

> Les photos trouvées sur Pages Jaunes ne doivent **pas** être utilisées : leur auteur et leurs droits sont inconnus. Il faut des photos prises sur place.

## 3. Contenus

| À fournir | Où le renseigner |
|---|---|
| **Liste des véhicules en stock** : photos, marque, modèle, version, année, kilométrage, carburant, boîte, puissance, prix (et prix HT pour les utilitaires), durée de garantie, lien Leboncoin éventuel | `data/vehicles.ts` (mode d'emploi dans le README) |
| **Partenaires de financement et de garantie** à citer, si souhaité | À transmettre : un emplacement sera ajouté à la page Services. |

## 4. Mise en ligne

| À décider ou vérifier | Où |
|---|---|
| **Nom de domaine** (par exemple europarts-france.fr) | Vercel → Settings → Domains, puis variable `NEXT_PUBLIC_SITE_URL` |
| **Hébergeur** réellement utilisé (Vercel Inc. pressenti) | `data/site.ts` → `legal.host` (passer `verified: true` une fois confirmé) |
| **Politique de confidentialité** : texte à valider, en particulier la durée de conservation (3 ans proposés), les prestataires (Vercel, Resend) et les garanties de transfert hors UE | `app/confidentialite/page.tsx` (retirer les marqueurs `ToVerify` une fois validé) |
| **Envoi des e-mails du formulaire** : créer un compte Resend, vérifier le domaine d'envoi | Variables `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` |
| **Passage en ligne** : retirer le noindex | Variable `NEXT_PUBLIC_SITE_LIVE=true` |

## 5. Déjà vérifié (pour information)

- Liens officiels carte grise, contrôlés le 7 décembre 2026 (`data/documents.ts`) :
  - Cerfa 15776 → https://www.service-public.gouv.fr/particuliers/vosdroits/R20300
  - Cerfa 13750 → https://www.service-public.gouv.fr/particuliers/vosdroits/R13567
  - Cerfa 13757 → https://www.service-public.gouv.fr/particuliers/vosdroits/R1137
  - ANTS → https://immatriculation.ants.gouv.fr/
- Avis Google : 3 avis recopiés tels quels (`data/reviews.ts`).
- Mentions légales : SIREN, RCS, TVA, capital, siège, gérant et ORIAS, tels que fournis (`data/site.ts` → `legal`).
