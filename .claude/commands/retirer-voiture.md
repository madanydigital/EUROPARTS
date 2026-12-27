---
description: Retire du site un véhicule vendu
argument-hint: "<modèle, référence, prix ou lien Leboncoin>"
---

Retire du site ce véhicule vendu : $ARGUMENTS

1. **Trouve-le** dans `data/vehicles.ts` (id, référence, lien, ou modèle avec kilométrage et prix). Si rien n'est précisé, si aucun ne correspond ou si plusieurs correspondent (Crafter, Superb, 208, Partner…), montre la liste avec année, kilométrage et prix, demande lequel, et n'efface rien avant la réponse.
2. **Enregistre la vente** dans `data/vehicules-vendus.json`, pour que `/ajouter-voitures` ne le remette pas en ligne : `{ "id", "reference", "lienLeboncoin", "kilometrage", "prix", "retireLe": "AAAA-MM-JJ" }` (`null` si inconnu).
3. **Retire-le** : son objet dans `data/vehicles.ts`, son dossier `public/vehicules/<id>/` et ses lignes dans `A-COMPLETER.md`. Ne touche pas au dossier `Annonce/`.
4. **Accueil** : s'il figure dans `ACCUEIL` (`data/vehicles.ts`), retire son id et demande quelle voiture mettre à la place. N'en choisis pas une toi-même.
5. **Vérifie** qu'il ne reste aucune mention de l'id hors de `data/vehicules-vendus.json`, puis lance `npx tsc --noEmit`, `npm run lint` et `npm run build`.
6. **Si tout passe** : commit des seuls fichiers concernés, puis push. Sinon : ni commit ni push, explique le blocage. Le site reste en `noindex`.
7. **Réponds** en français : véhicule retiré, nombre de véhicules restants, résultat du push.
