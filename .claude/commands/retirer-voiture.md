---
description: Aide à retirer du site un véhicule vendu (espace administrateur)
argument-hint: "<modèle, référence, prix ou lien Leboncoin>"
---

Véhicule vendu à retirer du site : $ARGUMENTS

Le stock est dans Supabase et se gère dans `/admin`. Tu n'as pas les droits d'y écrire : ne demande pas de clé secrète, guide simplement la personne.

1. **Trouve-le** parmi les annonces en ligne (adresse et clé publique dans `lib/supabase.ts`) :
   `curl -s "<supabaseUrl>/rest/v1/vehicules?select=id,marque,modele,annee,kilometrage,prix,reference,lien_leboncoin" -H "apikey: <supabaseCle>"`
   Si rien n'est précisé ou si plusieurs correspondent (Crafter, Superb, 208, Partner…), montre la liste avec année, kilométrage et prix, et demande lequel.
2. **Explique**, en français et en deux phrases : ouvrir https://www.europartsfrance.fr/admin, chercher le véhicule (donne le modèle et le kilométrage), toucher « Marquer vendu ». Il quitte le site aussitôt et reste dans l'onglet « Vendus », d'où il peut revenir.
3. **Ne modifie aucun fichier** et ne fais pas de commit. Surtout, ne supprime rien dans `public/vehicules/` : la base utilise encore ces photos.
