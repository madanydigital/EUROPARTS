# Europarts France : site vitrine

Site d'Europarts France (Saint-Quentin-Fallavier) : https://www.europartsfrance.fr. Next.js 16 (App Router), TypeScript, Tailwind CSS 4. Les véhicules sont dans Supabase et se gèrent depuis `/admin` ; le reste du contenu est dans le dossier `data/`.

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
| Véhicules en stock, véhicules de l'accueil | [Espace administrateur](#espace-administrateur) (`/admin`) |
| Liste et ordre des services | `data/services.ts` |
| Avis clients | `data/reviews.ts` (uniquement des avis réels) |
| Liens carte grise | `data/documents.ts` |
| Types de demande du formulaire | `data/contact.ts` |
| Couleurs, polices, animations | `app/globals.css` (bloc `@theme`) et `app/layout.tsx` |
| Logo | `components/Logo.tsx` |
| Adresse du site (balises, sitemap) | `lib/seo.ts` |

Règle : on n'invente rien. Une valeur `null` affiche un marqueur `[MANQUANT]`, et `verified: false` affiche `[À VÉRIFIER]`.

## Espace administrateur

À l'adresse `/admin`, avec une adresse e-mail et un mot de passe. Pensé pour un téléphone : ajouter un véhicule et ses photos, le modifier, le marquer vendu, le remettre en ligne, le supprimer. Le site se met à jour aussitôt, sans redéploiement.

- **Photos** : 20 au plus par véhicule, compressées par le téléphone avant l'envoi. La première est la photo principale.
- **Accueil** : 3 véhicules, les derniers choisis avec « Mettre sur l'accueil », complétés si besoin par les plus récents.
- **Marquer vendu** : la fiche quitte le site mais reste dans l'onglet « Vendus ». **Supprimer** l'efface pour toujours, avec ses photos (celles d'origine, dans `public/vehicules`, restent dans le dépôt sans être affichées).
- **Points à vérifier** : les doutes relevés dans les annonces ne s'affichent pas sur le site, seulement en haut de la fiche dans `/admin`, jusqu'à « C'est réglé ».

### Installation, une seule fois

Dans le [tableau de bord Supabase](https://supabase.com/dashboard), projet d'Europarts :

1. **SQL Editor** : collez tout le contenu de `supabase/installation.sql`, puis **Run**. Le résultat doit indiquer « Installation terminée », 29 véhicules, 87 photos et 0 table sans protection.
2. **Authentication → Users → Add user → Create new user** : l'adresse e-mail de la personne et un mot de passe, avec **Auto Confirm User** coché.
3. **SQL Editor**, nouvelle requête : collez ces lignes avec la vraie adresse, puis **Run**. Le résultat doit indiquer « Compte administrateur activé ».

   ```sql
   insert into public.administrateurs (compte)
     select id from auth.users where email = lower('adresse@exemple.fr')
   returning 'Compte administrateur activé' as resultat;
   ```

4. **Authentication → Sign In / Providers** : désactivez **Allow new users to sign up**, puis **Save**.

Tant que l'étape 1 n'est pas faite, le site affiche le stock de départ (`data/vehicles.ts`). Il n'y a aucune variable à ajouter dans Vercel.

Avec l'offre gratuite de Supabase, un projet presque sans activité pendant 7 jours est mis en pause : le site garde ses pages, mais `/admin` ne répond plus. Relancez alors le projet depuis le tableau de bord (**Resume project**).

### Comptes

Un accès de plus : refaites les étapes 2 et 3 avec l'autre adresse.

Mot de passe oublié, dans **SQL Editor** (effacez ensuite la requête, elle contient le mot de passe) :

```sql
update auth.users
  set encrypted_password = extensions.crypt('nouveau mot de passe', extensions.gen_salt('bf', 10))
  where email = lower('adresse@exemple.fr')
returning 'Mot de passe changé' as resultat;
```

Retirer un accès, avec effet immédiat :

```sql
delete from public.administrateurs
  where compte = (select id from auth.users where email = lower('adresse@exemple.fr'))
returning 'Accès retiré' as resultat;
```

### Sécurité

Ce dépôt est public : n'y écrivez ni mot de passe, ni clé secrète, ni adresse e-mail personnelle. La clé Supabase présente dans `lib/supabase.ts` est la clé publique, prévue pour être visible. Les droits sont dans la base (RLS) : le public lit seulement les annonces en ligne ; seuls les comptes de la table `administrateurs` peuvent écrire, photos comprises.

## Importer plusieurs annonces avec Claude Code

`/ajouter-voitures` prépare les véhicules du dossier `Annonce` absents du site : fiche, photos optimisées, plaques floutées. La commande se termine par un texte SQL à coller dans Supabase, car elle n'a pas les droits d'écrire dans la base.

## Direction artistique : « grille de départ »

Le logo porte des drapeaux à damier et une couronne de laurier : le site se lit comme un programme de course.

- **Polices** : Archivo, variable en largeur. Les classes `font-wide` et `font-xwide` donnent les titres étendus (« livrée de course »), `font-narrow` les titres longs ; `label-mono` utilise IBM Plex Mono pour les étiquettes techniques. Tout est défini dans `app/globals.css` et `app/layout.tsx`.
- **Couleurs** : celles du logo (bleu roi, bleu nuit, or, rouge), plus un « encre » quasi noir pour le damier et le texte fort. L'or reste réservé aux actions et aux accents sur fond foncé : jamais de texte blanc sur or.
- **Damier** : `checker` (bandes), `checker-faint` (trame de fond), `reveal-ck` (photo révélée case par case au défilement), et la transition de page en damier (`app/(site)/template.tsx`).
- **Mouvement** : tout passe par du CSS (révélations au défilement, bandeau défilant, transitions de page). Rien ne bouge si l'appareil demande moins d'animations (`prefers-reduced-motion`).

## Mascotte

Neuf poses dans `public/mascotte`, affichées par `components/Mascotte.tsx`. Pour en changer sur une page intérieure : `mascotte="…"` dans son `PageHeader`.

## Formulaire de contact

Les demandes arrivent sur `/api/contact`, qui vérifie à nouveau les champs côté serveur et les envoie par e-mail avec [Resend](https://resend.com), depuis `contact@europartsfrance.fr`. Le bouton « Répondre » de l'e-mail répond directement au client s'il a laissé son adresse.

- **Variables dans Vercel** (puis redéployer) : `RESEND_API_KEY`, la clé d'API, et `CONTACT_EMAIL`, l'adresse qui reçoit les demandes.
- **Sans ces variables ou si Resend refuse**, le visiteur voit un message d'erreur qui l'invite à appeler ; la raison est dans Vercel → projet → Logs.
- **Anti-spam invisible** : champ piège, délai minimal de 3 secondes, demandes acceptées seulement depuis les pages du site.

## Mettre le site en ligne (Vercel)

1. Poussez le projet sur GitHub, puis importez-le sur [vercel.com](https://vercel.com) (framework détecté automatiquement).
2. Dans **Settings → Environment Variables**, ajoutez les variables de `.env.example`.
3. Dans **Settings → Domains**, ajoutez le nom de domaine et suivez les instructions DNS.
4. **Au lancement** : `NEXT_PUBLIC_SITE_LIVE=true`, puis **Redeploy**. Cela retire le `noindex` (balise meta, en-tête `X-Robots-Tag` et `robots.txt`), active le sitemap et masque le bandeau jaune « Version de test ».
5. Vérifiez que tous les éléments de `A-COMPLETER.md` sont traités, puis déclarez le site dans Google Search Console et sur la fiche Google Business.

## Choix techniques

- **SEO local** : titre et description par page, Open Graph (image générée par `app/opengraph-image.tsx`), données structurées `AutoDealer` (`components/JsonLd.tsx`), `sitemap.xml`, `robots.txt`.
- **Accessibilité** : contrastes AA (détail en tête de `app/globals.css`), focus visible, lien d'évitement, menu mobile en `<dialog>` natif, erreurs du formulaire reliées aux champs, `prefers-reduced-motion` respecté (animations coupées, vidéo en pause).
- **Performance** : pages statiques, refaites après chaque changement dans `/admin` (et au plus toutes les 5 minutes pour un changement fait directement dans Supabase), polices auto-hébergées via `next/font`, images via `next/image`, carte Google chargée seulement au clic, apparitions au défilement en CSS pur (sans JavaScript).
- **Vie privée** : aucun cookie pour les visiteurs (seul `/admin` en utilise un, pour la connexion), photos servies par le site, Google Maps chargé seulement au clic, vidéos YouTube en mode `youtube-nocookie`.
