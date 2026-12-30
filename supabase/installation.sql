-- ============================================================================
-- EUROPARTS FRANCE : installation de la base
-- À coller en une seule fois dans Supabase : SQL Editor, puis Run.
--
-- En cas de message d'erreur, rien n'est modifié : corriger, puis relancer.
--
-- Ce fichier est public (GitHub) : n'y écrire ni adresse mail, ni mot de passe.
-- Le compte administrateur s'ajoute à part, voir README.md.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. Administrateurs
-- Un compte n'a de droits que s'il figure ici. Aucune règle d'écriture :
-- personne ne peut s'ajouter depuis le site.
-- ----------------------------------------------------------------------------
create table public.administrateurs (
  compte uuid primary key references auth.users (id) on delete cascade
);
alter table public.administrateurs enable row level security;
revoke all on public.administrateurs from anon, authenticated;
grant select on public.administrateurs to authenticated;

create policy "Un compte ne voit que sa propre ligne"
  on public.administrateurs for select to authenticated
  using (compte = (select auth.uid()));

create function public.est_administrateur() returns boolean
  language sql stable set search_path = ''
  as $$ select exists (select 1 from public.administrateurs where compte = (select auth.uid())) $$;
revoke all on function public.est_administrateur() from public, anon;
grant execute on function public.est_administrateur() to authenticated;


-- ----------------------------------------------------------------------------
-- 2. Véhicules
-- ----------------------------------------------------------------------------
create table public.vehicules (
  -- Adresse de la fiche : /vehicules/<id>
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  statut text not null default 'en_ligne' check (statut in ('en_ligne', 'vendu')),
  -- Moment où le véhicule a été choisi pour l'accueil : les 3 derniers choisis y sont affichés
  accueil_le timestamptz,
  categorie text not null check (categorie in ('voiture', 'utilitaire')),
  marque text not null check (marque <> ''),
  modele text not null check (modele <> ''),
  version text,
  finition text,
  reference text,
  carrosserie text,
  annee integer not null check (annee between 1900 and 2100),
  mise_en_circulation text check (mise_en_circulation ~ '^(0[1-9]|1[0-2])/[0-9]{4}$'),
  kilometrage integer not null check (kilometrage between 0 and 9999999),
  carburant text not null check (carburant in ('Essence', 'Diesel', 'Hybride', 'Hybride rechargeable', 'Électrique', 'GPL')),
  boite text not null check (boite in ('Manuelle', 'Automatique')),
  boite_detail text,
  puissance integer check (puissance between 1 and 9999),
  puissance_fiscale integer check (puissance_fiscale between 1 and 999),
  transmission text,
  portes integer check (portes between 1 and 9),
  places integer check (places between 1 and 99),
  crit_air integer check (crit_air between 0 and 5),
  couleur text,
  interieur text,
  prix integer not null check (prix between 0 and 9999999),
  prix_ht integer check (prix_ht between 0 and 9999999),
  badge_garantie boolean not null default false,
  garantie text,
  controle_technique text,
  lien_leboncoin text check (lien_leboncoin ~ '^https://([a-z0-9-]+\.)*leboncoin\.fr/'),
  video text check (video ~ '^(https:/)?/'),
  -- [{"label": "Toit", "value": "Ouvrant panoramique"}, ...]
  caracteristiques jsonb not null default '[]' check (jsonb_typeof(caracteristiques) = 'array'),
  historique text[] not null default '{}',
  -- [{"groupe": "Extérieur", "items": ["Jantes aluminium", ...]}, ...]
  equipements jsonb not null default '[]' check (jsonb_typeof(equipements) = 'array'),
  services text[] not null default '{}',
  -- Points à vérifier : visibles seulement dans l'espace administrateur
  notes jsonb not null default '{}' check (jsonb_typeof(notes) = 'object'),
  -- La première est la photo principale. /vehicules/... = photo du site, sinon fichier du stockage.
  photos text[] not null default '{}',
  cree_le timestamptz not null default now()
);
alter table public.vehicules enable row level security;
revoke all on public.vehicules from anon, authenticated;
grant select, insert, update, delete on public.vehicules to authenticated;
-- Le public lit toutes les colonnes, sauf les notes
grant select (
  id, statut, accueil_le, categorie, marque, modele, version, finition, reference, carrosserie,
  annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale,
  transmission, portes, places, crit_air, couleur, interieur, prix, prix_ht, badge_garantie, garantie,
  controle_technique, lien_leboncoin, video, caracteristiques, historique, equipements, services,
  photos, cree_le
) on public.vehicules to anon;

create policy "Le public lit les annonces en ligne"
  on public.vehicules for select to anon
  using (statut = 'en_ligne');
create policy "L'administrateur lit toutes les annonces"
  on public.vehicules for select to authenticated
  using ((select public.est_administrateur()));
create policy "L'administrateur ajoute"
  on public.vehicules for insert to authenticated
  with check ((select public.est_administrateur()));
create policy "L'administrateur modifie"
  on public.vehicules for update to authenticated
  using ((select public.est_administrateur()))
  with check ((select public.est_administrateur()));
create policy "L'administrateur supprime"
  on public.vehicules for delete to authenticated
  using ((select public.est_administrateur()));


-- ----------------------------------------------------------------------------
-- 3. Photos
-- Une photo s'affiche avec son adresse exacte ; seul l'administrateur peut
-- lister, ajouter ou supprimer. JPEG seulement, 3 Mo au plus.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('vehicules', 'vehicules', true, 3145728, array['image/jpeg']);

create policy "Vehicules : l'administrateur liste les photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'vehicules' and (select public.est_administrateur()));
create policy "Vehicules : l'administrateur ajoute des photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'vehicules' and (select public.est_administrateur()));
create policy "Vehicules : l'administrateur supprime des photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'vehicules' and (select public.est_administrateur()));


-- ----------------------------------------------------------------------------
-- 4. Véhicules déjà sur le site
-- Écrit par « node scripts/vehicules-sql.mjs » à partir de data/vehicles.ts.
-- ----------------------------------------------------------------------------
insert into public.vehicules (
  id, marque, modele, version, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, transmission, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'skoda-superb-2018',
  'Skoda',
  'Superb',
  'III 2.0 TDI 190 ch Combi Sportline DSG 4x4',
  'Break',
  2018,
  '06/2018',
  205506,
  'Diesel',
  'Automatique',
  'DSG, 6 rapports',
  190,
  10,
  '4 roues motrices',
  5,
  5,
  2,
  'Blanche',
  'Cuir noir et alcantara gris',
  15990,
  'voiture',
  array['/vehicules/skoda-superb-2018/01-avant.webp', '/vehicules/skoda-superb-2018/02-arriere.webp', '/vehicules/skoda-superb-2018/03-profil.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3208647172',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible (indiqué par Leboncoin)'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Barres de toit intégrées","Jantes aluminium","Phares antibrouillard","Projecteurs LED","Rétroviseurs extérieurs réglables et rabattables électriquement","Rétroviseurs dégivrants","Vitres arrière surteintées","Essuie-glaces automatiques","Roue de secours"]},{"groupe":"Intérieur et confort","items":["Bluetooth, SmartLink","Apple CarPlay / Android Auto","Climatisation automatique bi-zone","Commandes au volant","Commande vocale","Console centrale avec accoudoir","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Radio numérique DAB","Prise USB (chargeurs USB)","Prise 12 V","Sièges sport","Sièges réglables électriquement","Siège réglable en hauteur","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir multifonction","Volant réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement avant et arrière","Caméra de recul","Airbags","Antidémarrage électronique","Assistant au démarrage en côte","Alerte de franchissement involontaire de ligne (AFIL)","Détecteur de pluie","Détection de signalisation routière (reconnaissance des panneaux)","Direction assistée","ESP","Fixation ISOFIX","Frein de stationnement assisté","Front Assist","Limiteur de vitesse","Régulateur de vitesse","Système Start&Stop","Surveillance de la pression des pneus (TPMS)","Verrouillage centralisé des portes à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscription à une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry pour venir au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée de la garantie, non précisée dans l''annonce"},"controleTechnique":{"kind":"verify","text":"contrôle technique non mentionné dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"}}',
  now() - interval '0 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, transmission, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, accueil_le, cree_le
) values (
  'porsche-macan-2018',
  'Porsche',
  'Macan',
  '2.0 252 ch PDK, type 95B',
  'Base',
  'PORSCHEMACANEP',
  '4x4, SUV, crossover',
  2018,
  '09/2018',
  175000,
  'Essence',
  'Automatique',
  'PDK, 7 rapports',
  252,
  15,
  '4 roues motrices',
  5,
  5,
  1,
  'Grise',
  'Tout cuir noir (sellerie tout cuir)',
  25990,
  'voiture',
  array['/vehicules/porsche-macan-2018/01-avant.jpg', '/vehicules/porsche-macan-2018/02-profil.jpg', '/vehicules/porsche-macan-2018/03-arriere.jpg'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3233032746',
  '[{"label":"Moteur","value":"À chaîne de distribution"},{"label":"Toit","value":"Ouvrant panoramique"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible (indiqué par Leboncoin)'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Jantes aluminium Macan Turbo 19\"","Phares antibrouillard","Phares LED / Xenon","Pré-équipement pour crochet de remorque amovible","Répétiteurs de clignotants latéraux","Rétroviseurs extérieurs réglables et rabattables électriquement","Vitres arrière surteintées","Barres de toit intégrées","Essuie-glaces automatiques","Toit ouvrant panoramique","Coffre à ouverture électrique (fermeture assistée du hayon)"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay / Android Auto","Bluetooth","Pré-équipement Porsche Car Connect","Système de navigation","Radio numérique DAB","Climatisation automatique bi-zone","Console centrale avec accoudoir","Ordinateur de bord avec écran couleur","Tableau de bord pack cuir","Prise 12 V et chargeurs USB","Sièges avant chauffants","Siège électrique, sièges réglables, siège réglable en hauteur","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir multifonction 3 branches","Système d''accès sans clé"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement avant et arrière","Airbags","Avertissement de sortie de voie (LDW)","Détecteur de pluie","Reconnaissance des panneaux de signalisation","Direction assistée","ESP","Fixation ISOFIX","Frein de parking assisté","Limiteur de vitesse","Régulateur de vitesse","Sélection du mode de conduite","Système Start&Stop","Surveillance de la pression des pneus (TPMS)","Verrouillage automatique au démarrage","Verrouillage centralisé des portes à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscription à une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu pour venir au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"puissance":{"kind":"verify","text":"252 ch dans les informations clés, 245 ch dans la description : à confirmer avec la carte grise"},"garantie":{"kind":"verify","text":"durée de la garantie, non précisée dans l''annonce"},"controleTechnique":{"kind":"verify","text":"à régler avec Salem avant publication : un véhicule vendu à un particulier doit avoir un contrôle technique de moins de 6 mois"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale (l''annonce Leboncoin compte 10 photos)"},"video":{"kind":"missing","text":"vidéo, si disponible (l''annonce Leboncoin en contient une)"}}',
  now() - interval '0 minutes',
  now() - interval '1 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, accueil_le, cree_le
) values (
  'peugeot-208-2022',
  'Peugeot',
  '208 II',
  '1.2 PureTech 100 ch S&S Style EAT8',
  'Style',
  'PEUGEOT208IISTYLEEP',
  'Berline',
  2022,
  '03/2022',
  91400,
  'Essence',
  'Automatique',
  'EAT8, 8 rapports',
  100,
  5,
  5,
  5,
  1,
  'Gris',
  'Tissu noir (ambiance noire)',
  11490,
  'voiture',
  array['/vehicules/peugeot-208-2022/01-avant.jpg', '/vehicules/peugeot-208-2022/02-face.jpg', '/vehicules/peugeot-208-2022/03-arriere.jpg'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3323380073',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Feux LED","Jantes aluminium","Phares antibrouillard","Poignées de porte ton caisse","Répétiteurs latéraux","Rétroviseurs extérieurs électriques réglables","Vitres arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Ambiance noire : bandeau de planche de bord, entourage de console centrale et panneaux de portes","Bluetooth, Apple CarPlay, Mirror Link (Android Auto également indiqué dans les équipements)","Climatisation","Commandes au volant","GPS cartographique","Sièges réglables","Ordinateur de bord avec écran tactile","Radio numérique DAB","Prise audio auxiliaire","Prises USB avant et arrière","Prise 12 V","Température extérieure","Vitres avant et arrière électriques","Volant multifonction, réglable en hauteur et en profondeur","Siège arrière rabattable"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au maintien dans la voie / alerte de franchissement involontaire de ligne","Aide au stationnement arrière","Airbags","Alerte d''attention conducteur","Allumage automatique des phares avec capteur de luminosité","Essuie-glaces automatiques","Contrôle de la pression des pneus","Direction assistée","Drive Mode","ESP","Indicateur de changement de vitesse","Limiteur de vitesse","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '1 minutes',
  now() - interval '2 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, transmission, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'volkswagen-crafter-2021',
  'Volkswagen',
  'Crafter II',
  '2.0 TDI 140 ch VAN 35 Business',
  'Business',
  'CRAFTEREP055',
  'Fourgon, van',
  2021,
  '07/2021',
  85750,
  'Diesel',
  'Manuelle',
  '6 rapports',
  140,
  7,
  'Traction',
  3,
  2,
  'Blanc',
  'Cuir noir et gris',
  25489,
  21241,
  'utilitaire',
  array['/vehicules/volkswagen-crafter-2021/01-avant.jpg', '/vehicules/volkswagen-crafter-2021/02-face.jpg', '/vehicules/volkswagen-crafter-2021/03-chargement.jpg'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3218072059',
  '[{"label":"Volume de chargement","value":"Grand utilitaire (de 9 à 12 m³)"},{"label":"PTAC","value":"De 2,4 à 3,5 t"},{"label":"Norme","value":"Euro 6"},{"label":"TVA récupérable","value":"Oui"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite","Phares antibrouillard","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Banquette double pour 2 passagers, avec espace de rangement sous les assises","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement","Airbags","Antidémarrage électronique","Assistance au démarrage en côte","Caméra de recul","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Crafter sont disponibles : contacter le garage'],
  '{"prix":{"kind":"verify","text":"25 490 € dans le titre et la description, 25 489 € dans les informations clés"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '3 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, accueil_le, cree_le
) values (
  'renault-megane-2017',
  'Renault',
  'Megane IV',
  '1.6 TCe 205 ch Energy GT EDC',
  'GT',
  'MEGANEIVGT2017EP',
  'Berline',
  2017,
  '04/2017',
  92000,
  'Essence',
  'Automatique',
  'EDC, 7 rapports',
  205,
  11,
  5,
  5,
  1,
  'Noir étoilé',
  'Harmonie carbone foncé, sellerie alcantara GT noire avec surpiqûres bleues',
  16990,
  'voiture',
  array['/vehicules/renault-megane-2017/01-avant.jpg', '/vehicules/renault-megane-2017/02-face.jpg', '/vehicules/renault-megane-2017/03-arriere.jpg'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3244648873',
  '[{"label":"Moteur","value":"À chaîne de distribution"},{"label":"Direction","value":"4Control (système 4 roues directrices)"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Châssis Renault Sport","Double sortie d''échappement","Feux de jour à guide de lumière LED, effet 3D","Jantes alliage 18\" Magny-Cours","Phares antibrouillard","Projecteurs avant Full LED Pure Vision","Rétroviseurs extérieurs rabattables électriquement","Vitres et lunette arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Appuis-têtes intégrés sport, sièges sport","Bluetooth, Apple CarPlay / Android Auto, radio multimédia, radio numérique DAB, système audio haut de gamme","Pré-équipement services connectés","Climatisation automatique bi-zone","Commandes au volant","Compteurs TFT 7\" avec matrice couleur","Console centrale de rangement avec accoudoir","Frein de parking assisté","GPS cartographique","Sièges avant chauffants","Sièges réglables","Ordinateur de bord avec écran tactile","Prise audio auxiliaire","Prise USB","Prise 12 V avant et arrière","Renault Multi-Sense","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir Nappa perforé GT, multifonction, réglable en hauteur et en profondeur","Système d''accès sans clé"]},{"groupe":"Sécurité et conduite","items":["4Control, système 4 roues directrices","Aide au démarrage en côte","Aide au stationnement avant et arrière","Caméra de recul","Airbags rideaux avant et arrière, frontaux et latéraux avant","Alerte de distance de sécurité","Alerte de franchissement de ligne","Alerte de survitesse","Capteurs de pluie et de luminosité, essuie-glaces automatiques","Contrôle de la pression des pneus","Direction assistée","ESP","Fixations ISOFIX","Limiteur de vitesse","Palettes au volant","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Renault Multi-Sense : choix des modes de conduite","Système d''ouverture mains libres","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '2 minutes',
  now() - interval '4 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'audi-a3-2016',
  'Audi',
  'A3 III',
  '2.0 TDI 150 ch FAP Advanced',
  'Advanced',
  'AUDIA3EP',
  'Berline',
  2016,
  '01/2016',
  255450,
  'Diesel',
  'Manuelle',
  '6 rapports',
  150,
  7,
  3,
  5,
  2,
  'Blanc',
  'Sellerie tissu gris et noir',
  7990,
  'voiture',
  array['/vehicules/audi-a3-2016/01-avant.jpg', '/vehicules/audi-a3-2016/02-face.jpg', '/vehicules/audi-a3-2016/03-arriere.jpg'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3312655039',
  '[{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Jantes alliage","Feu de brouillard arrière","Projecteurs antibrouillard","Rétroviseurs extérieurs réglables électriquement"]},{"groupe":"Intérieur et confort","items":["Bluetooth","Radio numérique DAB","Chargeurs USB","Climatisation automatique","Commandes au volant","Console centrale de rangement avec accoudoir","GPS cartographique","Sièges réglables, siège réglable en hauteur","Ordinateur de bord","Prise 12 V","Sièges arrière rabattables","Température extérieure","Vitres avant électriques","Volant cuir multifonction, réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement arrière","Airbags","Antidémarrage électronique","Capteurs de pluie et de luminosité, essuie-glaces automatiques","Contrôle de la pression des pneus","Direction assistée Servotronic","ESP","Fixations ISOFIX","Limiteur de vitesse","Régulateur de vitesse","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '5 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'peugeot-partner-2020',
  'Peugeot',
  'Partner III',
  '1.5 HDi 100 ch Premium',
  'Premium',
  'PEUGEOTPARTNER549IIIEP',
  2020,
  '10/2020',
  105830,
  'Diesel',
  'Manuelle',
  '5 rapports',
  100,
  5,
  5,
  3,
  2,
  'Blanc',
  'Tissu noir et gris',
  11990,
  9990,
  'utilitaire',
  array['/vehicules/peugeot-partner-2020/01-avant.webp', '/vehicules/peugeot-partner-2020/02-face.webp', '/vehicules/peugeot-partner-2020/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3301756726',
  '[{"label":"TVA récupérable","value":"Oui"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite","Galerie","Phares antibrouillard","Rétroviseurs extérieurs dégivrants, réglables et rabattables électriquement","Verrouillage à clé des portes arrière et latérale"]},{"groupe":"Intérieur et confort","items":["Bluetooth, Apple CarPlay, Mirror Link","Climatisation","Cloison de séparation pleine","Commandes au volant","GPS cartographique","Ordinateur de bord","Prise 12 V","Siège réglable","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["Allumage automatique des feux","Aide au stationnement arrière","Airbags","Caméra de recul","Détecteur de pluie","Direction assistée","ESP","Frein de parking assisté","Limiteur de vitesse","Régulateur de vitesse","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"puissance":{"kind":"verify","text":"100 ch dans le titre et les informations clés, 102 ch dans la description"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '6 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'citroen-c3-2022',
  'Citroën',
  'C3 III',
  'C3 Société 1.2 PureTech 83 ch S&S Feel',
  'Feel',
  'CITROENC3IIISOCIETEEP',
  2022,
  '01/2022',
  91055,
  'Essence',
  'Manuelle',
  '5 rapports',
  83,
  4,
  5,
  2,
  1,
  'Blanc Banquise',
  'Tissu noir et gris',
  6990,
  'utilitaire',
  array['/vehicules/citroen-c3-2022/01-avant.webp', '/vehicules/citroen-c3-2022/02-face.webp', '/vehicules/citroen-c3-2022/03-profil.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3329947818',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Décors extérieurs noirs","Enjoliveurs","Feux LED","Phares antibrouillard","Poignées de porte ton caisse","Répétiteurs latéraux","Rétroviseurs extérieurs électriques, dégivrants et rabattables"]},{"groupe":"Intérieur et confort","items":["Ambiance noire : bandeau de planche de bord, entourage de console centrale et panneaux de portes","Bluetooth, applications connectées, Apple CarPlay, Android Auto, Mirror Link","Climatisation automatique","Commandes au volant","GPS cartographique","Sièges réglables","Ordinateur de bord avec écran tactile","Prise audio auxiliaire","Prise USB","Prise 12 V","Température extérieure","Vitres avant électriques","Volant multifonction"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au stationnement arrière","Airbags","Alerte d''attention conducteur","Allumage automatique des phares avec capteur de luminosité","Capteurs de pluie et de luminosité","Contrôle de la pression des pneus","Direction assistée","ESP","Indicateur de changement de vitesse","Limiteur de vitesse","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"categorie":{"kind":"verify","text":"confirmer que le véhicule est bien immatriculé en utilitaire"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT, ni si la TVA est récupérable"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '7 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'peugeot-508-2021',
  'Peugeot',
  '508 II',
  'BlueHDi 130 ch S&S Allure Pack EAT8',
  'Allure Pack',
  'PEUGEOT508EP',
  2021,
  '06/2021',
  95089,
  'Diesel',
  'Automatique',
  'EAT8, 8 rapports',
  130,
  7,
  5,
  5,
  2,
  'Gris',
  'Semi-cuir et tissu noir',
  14990,
  'voiture',
  array['/vehicules/peugeot-508-2021/01-avant.webp', '/vehicules/peugeot-508-2021/02-profil.webp', '/vehicules/peugeot-508-2021/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3316317282',
  array['Révision effectuée', 'Double des clés', '2 propriétaires', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Importation identifiée dans l''historique (voir le rapport pour le détail)'],
  '[{"groupe":"Extérieur","items":["Allumage et commutation automatiques des feux","Jantes aluminium","Phares antibrouillard","Répétiteurs de clignotants latéraux","Rétroviseurs extérieurs réglables et rabattables électriquement","Vitres arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Android Auto, Bluetooth","Climatisation automatique bi-zone","Console centrale avec accoudoir","Ordinateur de bord avec écran couleur","Prise 12 V","Sièges réglables","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir multifonction, réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement avant et arrière","Caméra de recul","Airbags","Alerte d''attention conducteur","Alerte de franchissement involontaire de ligne","Antipatinage","Détecteur d''angle mort","Détecteur de pluie","Direction assistée","ESP","Fixations ISOFIX","Frein de parking assisté","Limiteur de vitesse","Régulateur de vitesse","Sélection du mode de conduite (Drive Mode)","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"modele":{"kind":"verify","text":"l''annonce indique un break (SW), les photos montrent une berline 508"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '8 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'citroen-c3-aircross-2018',
  'Citroën',
  'C3 Aircross',
  '1.2i 110 ch Shine',
  'Shine',
  2018,
  '11/2018',
  67300,
  'Essence',
  'Manuelle',
  '6 rapports',
  110,
  5,
  5,
  5,
  1,
  'Noir',
  'Tissu noir et gris',
  7990,
  'voiture',
  array['/vehicules/citroen-c3-aircross-2018/01-avant.webp', '/vehicules/citroen-c3-aircross-2018/02-profil.webp', '/vehicules/citroen-c3-aircross-2018/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3331160122',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Aucun usage professionnel détecté', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Barres de toit intégrées","Feux LED","Jantes aluminium","Phares antibrouillard","Poignées de porte ton caisse","Répétiteurs latéraux","Rétroviseurs extérieurs électriques, dégivrants et rabattables"]},{"groupe":"Intérieur et confort","items":["Bluetooth, applications connectées, Apple CarPlay, Android Auto, Mirror Link","Climatisation automatique","Commandes au volant","GPS cartographique","Sièges réglables","Ordinateur de bord avec écran tactile","Prise audio auxiliaire","Prise USB","Prise 12 V","Température extérieure","Vitres avant et arrière électriques","Volant multifonction"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au stationnement arrière","Airbags","Alerte d''attention conducteur","Allumage automatique des phares avec capteur de luminosité","Capteurs de pluie et de luminosité","Contrôle de la pression des pneus","Direction assistée","ESP","Grip Control avec Hill Assist Descent","Indicateur de changement de vitesse","Limiteur de vitesse","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"modele":{"kind":"verify","text":"l''annonce indique « C3 Aircross III », génération à confirmer"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '9 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'volkswagen-caddy-2023',
  'Volkswagen',
  'Caddy Cargo',
  '2.0 TDI 102 ch Business',
  'Business',
  2023,
  '01/2023',
  45660,
  'Diesel',
  'Manuelle',
  '6 rapports',
  102,
  7,
  5,
  2,
  2,
  'Blanc',
  'Tissu noir et gris',
  16990,
  14150,
  'utilitaire',
  array['/vehicules/volkswagen-caddy-2023/01-avant.webp', '/vehicules/volkswagen-caddy-2023/02-face.webp', '/vehicules/volkswagen-caddy-2023/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3317363788',
  '[{"label":"TVA récupérable","value":"Oui"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite coulissante","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement avant et arrière","Airbags","Allumage automatique des projecteurs","Antidémarrage électronique","Assistance au démarrage en côte","Direction assistée","ESP","Frein à main assisté","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Caddy sont disponibles : contacter le garage'],
  '{"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '10 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'volkswagen-crafter-2022-92900km',
  'Volkswagen',
  'Crafter II',
  '2.0 TDI 140 ch Business Plus',
  'Business Plus',
  2022,
  '12/2022',
  92900,
  'Diesel',
  'Manuelle',
  '6 rapports',
  140,
  7,
  5,
  3,
  2,
  'Blanc',
  'Tissu noir et gris',
  25990,
  21600,
  'utilitaire',
  array['/vehicules/volkswagen-crafter-2022-92900km/01-avant.webp', '/vehicules/volkswagen-crafter-2022-92900km/02-face.webp', '/vehicules/volkswagen-crafter-2022-92900km/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3299117481',
  '[{"label":"TVA récupérable","value":"Oui"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Calandre chromée","Double porte arrière de chargement","Porte latérale droite","Phares antibrouillard","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Banquette double pour 2 passagers, avec espace de rangement sous les assises","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement","Airbags","Antidémarrage électronique","Assistance au démarrage en côte","Caméra de recul","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Crafter sont disponibles : contacter le garage'],
  '{"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '11 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'volkswagen-crafter-2022-97600km',
  'Volkswagen',
  'Crafter II',
  '2.0 TDI 140 ch Business',
  'Business',
  2022,
  '02/2022',
  97600,
  'Diesel',
  'Manuelle',
  '6 rapports',
  140,
  7,
  5,
  3,
  2,
  'Blanc',
  'Tissu noir et gris',
  24990,
  20800,
  'utilitaire',
  array['/vehicules/volkswagen-crafter-2022-97600km/01-avant.webp', '/vehicules/volkswagen-crafter-2022-97600km/02-profil.webp', '/vehicules/volkswagen-crafter-2022-97600km/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3319187830',
  '[{"label":"TVA récupérable","value":"Oui"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Banquette double pour 2 passagers, avec espace de rangement sous les assises","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement","Airbags","Antidémarrage électronique","Assistance au démarrage en côte","Caméra de recul","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Crafter sont disponibles : contacter le garage'],
  '{"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '12 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'volkswagen-polo-2022',
  'Volkswagen',
  'Polo VI',
  '1.0 TSI 95 ch Life',
  'Life',
  'VWPOLOVIESSEP',
  2022,
  '08/2022',
  72975,
  'Essence',
  'Automatique',
  'DSG, 7 rapports',
  95,
  5,
  5,
  5,
  1,
  'Gris foncé',
  'Tissu noir et gris',
  15990,
  'voiture',
  array['/vehicules/volkswagen-polo-2022/01-avant.webp', '/vehicules/volkswagen-polo-2022/02-face.webp', '/vehicules/volkswagen-polo-2022/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3287819729',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Feux LED","Jantes aluminium","Phares antibrouillard","Rétroviseurs extérieurs électriques, réglables et rabattables"]},{"groupe":"Intérieur et confort","items":["Bluetooth, Apple CarPlay, Mirror Link","Climatisation","Commandes au volant","Commande vocale","Console centrale avec accoudoir","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB avant et arrière","Prise 12 V","Siège avant réglable","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant multifonction, réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement avant et arrière","Caméra de recul","Airbags","Assistant au démarrage en côte","Détection de fatigue","Direction assistée","ESP","Fixations ISOFIX","Front Assist","Limiteur de vitesse","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement Cofidis', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"boite":{"kind":"verify","text":"DSG 7 dans le titre et la description, « Manuelle » dans les informations clés"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '13 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'mercedes-vito-2022',
  'Mercedes-Benz',
  'Vito',
  '116 2.0 CDI 163 ch Long Select',
  'Select',
  'VITO576EP',
  'Fourgon, van',
  2022,
  '10/2022',
  177950,
  'Diesel',
  'Automatique',
  163,
  7,
  4,
  3,
  2,
  'Gris',
  'Tissu noir',
  24990,
  20825,
  'utilitaire',
  array['/vehicules/mercedes-vito-2022/01-avant.webp', '/vehicules/mercedes-vito-2022/02-face.webp', '/vehicules/mercedes-vito-2022/03-chargement.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3189041756',
  '[{"label":"Volume de chargement","value":"Utilitaire moyen (de 5 à 9 m³)"},{"label":"PTAC","value":"De 2,4 à 3,5 t"},{"label":"Poids en charge","value":"2 800 kg"},{"label":"Longueur","value":"5,14 m"},{"label":"Norme","value":"Euro 6"},{"label":"Distribution","value":"Moteur à chaîne de distribution"},{"label":"TVA récupérable","value":"Oui"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  '[{"groupe":"Extérieur","items":["Porte latérale coulissante","Doubles portes arrière de chargement","Enjoliveurs","Filtre à particules","Phares halogènes","Phares antibrouillard","Rétroviseurs électriques dégivrants"]},{"groupe":"Intérieur et confort","items":["GPS cartographique","Kit mains libres Bluetooth","Radio, 2 haut-parleurs, fonction MP3","Lecteur carte SD, prise jack, prise USB","Climatisation automatique","Compte-tours","Écran multifonction couleur","Ordinateur de bord","Bacs de portes avant, boîte à gants fermée, porte-gobelets avant","Lampes de lecture à l''avant","Pare-brise thermique","Prise 12 V","Siège conducteur réglable en hauteur","Température extérieure","Volant multifonction, réglable en hauteur et en profondeur"]},{"groupe":"Espace de chargement","items":["Cloison pleine","Habillage latéral et plancher bois"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au freinage d''urgence","Aide au démarrage en côte","Airbags conducteur et passager","Antidémarrage électronique","Antipatinage","Capteurs de pluie et de luminosité","Ceintures avant ajustables en hauteur","Contrôle de freinage en courbe","Contrôle du roulis","Contrôle électronique de la pression des pneus","ESP","Répartiteur électronique de freinage","Détection de somnolence","Témoin de bouclage des ceintures avant","Limiteur de vitesse","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"kilometrage":{"kind":"verify","text":"177 950 km dans les informations clés, 177 350 km dans la description"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '14 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'volkswagen-crafter-2022-86500km',
  'Volkswagen',
  'Crafter II',
  '2.0 TDI 140 ch Business',
  'Business',
  'CRAFTEREP403',
  2022,
  '03/2022',
  86500,
  'Diesel',
  'Manuelle',
  '6 rapports',
  140,
  7,
  3,
  2,
  'Blanc',
  'Cuir noir et gris',
  26388,
  21990,
  'utilitaire',
  array['/vehicules/volkswagen-crafter-2022-86500km/01-avant.webp', '/vehicules/volkswagen-crafter-2022-86500km/02-face.webp', '/vehicules/volkswagen-crafter-2022-86500km/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3289168552',
  '[{"label":"TVA récupérable","value":"Oui"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite","Phares antibrouillard","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Banquette double pour 2 passagers, avec espace de rangement sous les assises","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement","Airbags","Antidémarrage électronique","Assistance au démarrage en côte","Caméra de recul","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Crafter sont disponibles : contacter le garage'],
  '{"identite":{"kind":"verify","text":"vérifier que ce n''est pas le même véhicule que le Crafter 2021 (réf. CRAFTEREP055, 85 750 km)"},"miseEnCirculation":{"kind":"verify","text":"03/2022 dans les informations clés, 07/2021 dans la description"},"portes":{"kind":"verify","text":"4 portes dans les informations clés, 5 dans la description"},"prix":{"kind":"verify","text":"26 388 € en tête de l''annonce, 26 490 € TTC dans la description"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '15 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, transmission, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'dacia-duster-2019',
  'Dacia',
  'Duster II',
  '1.5 Blue dCi 115 ch Confort 4x4',
  'Confort',
  'DACIADUSTER4X4EP',
  'SUV',
  2019,
  '04/2019',
  110640,
  'Diesel',
  'Manuelle',
  '6 rapports',
  115,
  6,
  '4x4',
  5,
  5,
  2,
  'Gris Highland',
  'Harmonie noire titane, sellerie tissu Confort',
  14990,
  'voiture',
  array['/vehicules/dacia-duster-2019/01-avant.webp', '/vehicules/dacia-duster-2019/02-face.webp', '/vehicules/dacia-duster-2019/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3298989250',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Une expertise ou un sinistre apparaît dans l''historique (voir le rapport)', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Attelage de remorque","Barres de toit longitudinales noires","Coques de rétroviseurs noires","Feux de jour LED","Jantes alliage 16\" Cyclades","Projecteurs antibrouillard","Rétroviseurs extérieurs réglables électriquement et dégivrants"]},{"groupe":"Intérieur et confort","items":["Bluetooth, Plug & Music (radio, Bluetooth, jack/USB)","Banquette arrière à dossier rabattable 1/3-2/3","Climatisation","Commandes au volant","Ordinateur de bord","Prise USB","Prise 12 V","Siège avant réglable","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant Soft Feel multifonction, réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["ABS et ASR","Aide au stationnement arrière","Airbags","Assistant au démarrage en côte et contrôle en descente","Assistance au freinage d''urgence","Direction assistée","ESP / ESC","Fixations ISOFIX","Fonction Eco Mode","Indicateur de changement de vitesse","Limiteur de vitesse","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement Cofidis', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"historique":{"kind":"verify","text":"nature du sinistre ou de l''expertise, et réparations effectuées"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '16 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'kia-optima-2018',
  'Kia',
  'Optima II SW',
  '1.7 CRDi 141 ch GT Line ISG DCT7',
  'GT Line',
  'KIAOPTIMASWEP',
  'Break',
  2018,
  '04/2018',
  328570,
  'Diesel',
  'Automatique',
  '7 rapports',
  141,
  7,
  5,
  5,
  2,
  'Noir Aurora',
  'Tout cuir noir',
  7990,
  'voiture',
  array['/vehicules/kia-optima-2018/01-avant.webp', '/vehicules/kia-optima-2018/02-face.webp', '/vehicules/kia-optima-2018/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3311624381',
  '[{"label":"Distribution","value":"Moteur à chaîne de distribution"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Barres de toit chromées intégrées","Feux LED","Jantes aluminium","Phares antibrouillard","Poignées extérieures chromées","Rétroviseurs extérieurs réglables et rabattables électriquement"]},{"groupe":"Intérieur et confort","items":["Bluetooth, Android Auto, Apple CarPlay","Climatisation automatique bi-zone","Commandes au volant","Commande vocale","Console centrale avec accoudoir","GPS cartographique","Intérieur tout cuir","Ordinateur de bord avec écran tactile couleur","Prise USB","Prise 12 V","Sièges avant chauffants","Sièges réglables","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir chauffant multifonction"]},{"groupe":"Sécurité et conduite","items":["Accès sans clé","Démarrage mains libres","Aide au maintien dans la voie","Aide au stationnement avant et arrière","Caméra de recul","Airbags","Détecteur de pluie","Direction assistée","ESP","Frein de stationnement assisté","Limiteur de vitesse","Régulateur de vitesse","Sélection du mode de conduite","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '17 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'volkswagen-crafter-2020',
  'Volkswagen',
  'Crafter II',
  '2.0 TDI 140 ch Business',
  'Business Line',
  'CRAFTEREP511',
  2020,
  '12/2020',
  149000,
  'Diesel',
  'Manuelle',
  '6 rapports',
  140,
  7,
  5,
  3,
  2,
  'Blanc',
  'Tissu noir et gris',
  23990,
  19990,
  'utilitaire',
  array['/vehicules/volkswagen-crafter-2020/01-avant.webp', '/vehicules/volkswagen-crafter-2020/02-face.webp', '/vehicules/volkswagen-crafter-2020/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3319174000',
  '[{"label":"PTAC","value":"De 2,4 à 3,5 t"},{"label":"TVA récupérable","value":"Oui"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Banquette double pour 2 passagers, avec espace de rangement sous les assises","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement","Airbags","Antidémarrage électronique","Assistance au démarrage en côte","Caméra de recul","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Crafter sont disponibles : contacter le garage'],
  '{"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '18 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'ford-focus-2023',
  'Ford',
  'Focus SW',
  '1.5 TDCi 120 ch Titanium Business BVA',
  'Titanium Business',
  'FOCUS082BRKEP',
  'Break',
  2023,
  '01/2023',
  134000,
  'Diesel',
  'Automatique',
  120,
  6,
  5,
  5,
  2,
  'Gris',
  'Tissu noir',
  14990,
  'voiture',
  array['/vehicules/ford-focus-2023/01-avant.webp', '/vehicules/ford-focus-2023/02-face.webp', '/vehicules/ford-focus-2023/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3217158780',
  '[{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Audio et télécommunications","items":["Commandes vocales","Écran tactile","GPS cartographique","Kit mains libres Bluetooth","Prise USB","Radio numérique DAB","4 haut-parleurs"]},{"groupe":"Extérieur","items":["Barres de toit","Boucliers avant et arrière couleur caisse","Calandre chromée","Ceinture de vitrage chromée","Coffre assisté électriquement","Éclairage statique d''intersection","Feux de jour à LED","Jantes aluminium","Phares halogènes","Poignées ton carrosserie","Répétiteurs de clignotant dans les rétroviseurs","Rétroviseurs dégivrants, rabattables électriquement","Sortie d''échappement chromée","Vitres et lunette arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Accoudoirs centraux avant et arrière (avec trappe à skis)","Appuis-têtes avant réglables en hauteur","Bacs de portes avant","Banquette arrière rabattable 60/40","Climatisation automatique bi-zone","Éclairage d''ambiance","Écran multifonction couleur","Filtre à pollen","Lampes de lecture avant et arrière","Ordinateur de bord","Ouverture séquentielle des vitres","Plancher de coffre mobile","Pommeau de levier de vitesse en cuir","Porte-gobelets avant","Rétroviseur intérieur électrochrome","Sièges avant réglables en hauteur avec réglage lombaire","Température extérieure","Vitres avant et arrière électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["ABS","Alerte de franchissement involontaire de ligne (AFIL)","Freinage automatique","Aide au démarrage en côte","Caméra de recul","Radars de stationnement avant et arrière","Airbags conducteur, passager, latéraux et rideaux avant et arrière","Antidémarrage électronique","Capteurs de pluie et de luminosité","Contrôle électronique de la pression des pneus","Démarrage sans clé","ESP","Limiteur de vitesse","Mode de conduite","Régulateur de vitesse","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement Cofidis', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"boite":{"kind":"verify","text":"automatique (BVA) dans le titre et la description, « Manuelle » dans les informations clés"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '19 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'volkswagen-crafter-2022-95000km',
  'Volkswagen',
  'Crafter II',
  '2.0 TDI 140 ch Business',
  'Business',
  'CRAFTEREP039',
  2022,
  '02/2022',
  95000,
  'Diesel',
  'Manuelle',
  '6 rapports',
  140,
  7,
  5,
  3,
  2,
  'Blanc',
  'Tissu noir et gris',
  25490,
  21000,
  'utilitaire',
  array['/vehicules/volkswagen-crafter-2022-95000km/01-avant.webp', '/vehicules/volkswagen-crafter-2022-95000km/02-face.webp', '/vehicules/volkswagen-crafter-2022-95000km/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3319182373',
  '[{"label":"TVA récupérable","value":"Oui"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite","Rétroviseurs extérieurs électriques"]},{"groupe":"Intérieur et confort","items":["Apple CarPlay, Bluetooth, Mirror Link","Banquette double pour 2 passagers, avec espace de rangement sous les assises","Climatisation","Cloison de séparation pleine","Commandes au volant","Commande vocale","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prises USB","Prise 12 V","Sièges réglables","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Aide au stationnement","Airbags","Antidémarrage électronique","Assistance au démarrage en côte","Caméra de recul","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Système Park Assist","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile', 'D''autres Volkswagen Crafter sont disponibles : contacter le garage'],
  '{"prix":{"kind":"verify","text":"21 000 € HT correspond à 25 200 € TTC (TVA 20 %), l''annonce indique 25 490 € TTC"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '20 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'ford-c-max-2013',
  'Ford',
  'C-MAX II',
  '1.6 TDCi 115 ch Titanium',
  'Titanium',
  'FORDCMAX2013EP',
  2013,
  '05/2013',
  210105,
  'Diesel',
  'Manuelle',
  '6 rapports',
  115,
  6,
  5,
  5,
  2,
  'Gris',
  'Tissu noir',
  4990,
  'voiture',
  array['/vehicules/ford-c-max-2013/01-avant.webp', '/vehicules/ford-c-max-2013/02-face.webp', '/vehicules/ford-c-max-2013/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3278247066',
  '[{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', '2 propriétaires', 'Une expertise ou un sinistre apparaît dans l''historique (voir le rapport)', 'Aucun usage professionnel détecté', 'Importation identifiée dans l''historique (voir le rapport pour le détail)'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Jantes aluminium","Phares antibrouillard","Rétroviseurs extérieurs réglables électriquement","Vitres arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Bluetooth","Climatisation automatique bi-zone","Commandes au volant","Commande vocale","Console centrale avec accoudoir","Ordinateur de bord","Prise USB","Prise 12 V","Siège réglable en hauteur","Sièges arrière rabattables","Température extérieure","Vitres avant électriques","Volant multifonction, réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["Airbags","Direction assistée","ESP","Fixations ISOFIX","Régulateur de vitesse","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"historique":{"kind":"verify","text":"nature du sinistre ou de l''expertise, réparations effectuées et origine de l''importation"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '21 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'smart-fortwo-2017',
  'Smart',
  'Fortwo III Cabriolet',
  '0.9i 109 ch Brabus',
  'Brabus',
  'SMARTFORTOWEP',
  'Cabriolet',
  2017,
  '07/2017',
  114415,
  'Essence',
  'Automatique',
  '6 rapports',
  109,
  5,
  3,
  2,
  1,
  'Gris mat',
  'Brabus Xclusive, sellerie tout cuir Nappa noire',
  17990,
  'voiture',
  array['/vehicules/smart-fortwo-2017/01-avant.webp', '/vehicules/smart-fortwo-2017/02-face.webp', '/vehicules/smart-fortwo-2017/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3210574049',
  '[{"label":"Capote","value":"Toile textile noire"},{"label":"Distribution","value":"Moteur à chaîne de distribution"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  '[{"groupe":"Extérieur","items":["Toit cabriolet","Allumage automatique des feux","Double sortie d''échappement","Jantes alliage Brabus 16\" à l''avant et 17\" à l''arrière","Phares LED haute performance","Projecteurs antibrouillard avec éclairage adaptatif","Rétroviseurs extérieurs chauffants, réglables électriquement"]},{"groupe":"Intérieur et confort","items":["Bluetooth, compatible Mirror Link","Pack Smart multimédia avec sonorisation JBL","Climatisation automatique","Commandes au volant","Console centrale avec tiroir et accoudoir central","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prise USB","Prise 12 V","Sellerie tout cuir","Sièges avant réglables et chauffants","Store cache-bagages","Température extérieure","Vitres avant électriques","Volant gainé cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["ABS avec aide au freinage d''urgence","Freinage d''urgence assisté","Système d''alerte anticollision","Aide au stationnement arrière","Caméra de recul","Airbags","Protection des piétons à l''avant et sur les côtés","Détecteur de pluie","Direction assistée","ESP","Limiteur de vitesse","Régulateur de vitesse","Palettes au volant","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"kilometrage":{"kind":"verify","text":"114 415 km dans les informations clés, 117 415 km dans la description"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '22 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'skoda-superb-2017',
  'Skoda',
  'Superb III',
  '2.0 TDI 190 ch SCR GreenTec Combi Sportline DSG',
  'Sportline',
  'SKODASUPERBEP',
  'Break',
  2017,
  '03/2017',
  124400,
  'Diesel',
  'Automatique',
  'DSG, 6 rapports',
  190,
  10,
  5,
  5,
  2,
  'Blanc',
  'Cuir et alcantara noir (cuir partiel)',
  16990,
  'voiture',
  array['/vehicules/skoda-superb-2017/01-avant.webp', '/vehicules/skoda-superb-2017/02-face.webp', '/vehicules/skoda-superb-2017/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3217156406',
  '[{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Attelage de remorque","Allumage automatique des feux","Barres de toit chromées intégrées","Jantes aluminium","Phares antibrouillard","Projecteurs LED","Rétroviseurs extérieurs électriques, réglables et rabattables","Vitres arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Bluetooth, SmartLink","Climatisation automatique bi-zone","Commandes au volant","Commande vocale","Console centrale avec accoudoir","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prise USB","Prise 12 V","Sièges avant chauffants, réglables séparément","Sièges réglables électriquement","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["Accès sans clé","Aide au stationnement avant et arrière","Airbags","Antidémarrage électronique","Assistant au démarrage en côte","Détecteur de pluie","Détection de la signalisation routière","Déverrouillage du hayon électrique depuis l''intérieur","Direction assistée","ESP","Fixations ISOFIX","Frein de stationnement assisté","Front Assist","Limiteur de vitesse","Palettes au volant","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement Cofidis', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '23 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'citroen-c4-2023',
  'Citroën',
  'C4 III',
  'PureTech 130 ch S&S Feel Pack',
  'Feel Pack',
  'CITROENC42023EP',
  'Berline',
  2023,
  '02/2023',
  91200,
  'Essence',
  'Manuelle',
  '6 rapports',
  130,
  7,
  5,
  5,
  1,
  'Gris acier',
  'Semi-cuir, tissu noir et gris',
  11990,
  'voiture',
  array['/vehicules/citroen-c4-2023/01-avant.webp', '/vehicules/citroen-c4-2023/02-face.webp', '/vehicules/citroen-c4-2023/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3331544327',
  '[{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Décors extérieurs noirs","Double sortie d''échappement","Feux LED","Jantes aluminium","Phares antibrouillard","Poignées de porte ton caisse","Répétiteurs latéraux","Rétroviseurs extérieurs électriques, dégivrants et rabattables"]},{"groupe":"Intérieur et confort","items":["Ambiance noire : bandeau de planche de bord, entourage de console centrale et panneaux de portes","Bluetooth, applications connectées, Apple CarPlay, Android Auto, Mirror Link","Climatisation automatique bi-zone","Commandes au volant","GPS cartographique","Sièges réglables","Ordinateur de bord avec écran tactile","Prises USB","Prise 12 V","Température extérieure","Vitres avant et arrière électriques","Volant cuir multifonction"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au stationnement arrière","Caméra de recul","Airbags","Alerte d''attention conducteur","Allumage automatique des phares avec capteur de luminosité","Capteurs de pluie et de luminosité","Contrôle de la pression des pneus","Direction assistée","ESP","Frein de parking assisté","Indicateur de changement de vitesse","Limiteur de vitesse","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '24 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, prix_ht, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, equipements, services, notes, cree_le
) values (
  'peugeot-partner-2024',
  'Peugeot',
  'Partner III',
  '1.5 HDi 100 ch Pack Premium Connect',
  'PEUGEOTPARTNER017EP',
  2024,
  '10/2024',
  26255,
  'Diesel',
  'Manuelle',
  '6 rapports',
  100,
  5,
  5,
  3,
  2,
  'Blanc',
  'Tissu noir et gris',
  17990,
  14990,
  'utilitaire',
  array['/vehicules/peugeot-partner-2024/01-avant.webp', '/vehicules/peugeot-partner-2024/02-face.webp', '/vehicules/peugeot-partner-2024/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/utilitaires/3306471015',
  '[{"label":"TVA récupérable","value":"Oui"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Une expertise ou un sinistre apparaît dans l''historique (voir le rapport)', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Double porte arrière de chargement","Porte latérale droite coulissante","Galerie","Feux de brouillard avant","Rétroviseurs extérieurs dégivrants, réglables et rabattables électriquement"]},{"groupe":"Intérieur et confort","items":["Bluetooth, Apple CarPlay, Mirror Link","Climatisation","Cloison de séparation pleine","Commandes au volant","GPS cartographique","Ordinateur de bord","Prise USB-C","Prise 12 V","Siège conducteur réglable","Température extérieure","Vide-poches avec espaces de rangement en partie haute","Vitres électriques","Volant réglable en hauteur et en profondeur"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au maintien dans la voie","Aide au stationnement avant et arrière","Airbags","Détection de somnolence du conducteur","Alerte de survitesse","Allumage et commutation automatiques des feux","Antipatinage","Assistance au freinage en cas de risque de collision","Caméra arrière avec assistance latérale","Visio Park","Capteur de pluie","Direction assistée","ESP","Frein de parking assisté","Limiteur de vitesse","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Surveillance d''angle mort","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"puissance":{"kind":"verify","text":"100 ch dans le titre et les informations clés, 102 ch dans la description"},"historique":{"kind":"verify","text":"nature du sinistre ou de l''expertise, et réparations effectuées"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '25 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'renault-twingo-2021',
  'Renault',
  'Twingo III',
  '1.0 SCe 65 ch Zen',
  'Zen',
  'TWINGOIII2021EP',
  2021,
  '07/2021',
  3950,
  'Essence',
  'Manuelle',
  '5 rapports',
  65,
  4,
  5,
  4,
  1,
  'Blanc Cristal',
  'Harmonie noire, sellerie textile noir avec bandeau gris',
  9990,
  'voiture',
  array['/vehicules/renault-twingo-2021/01-avant.webp', '/vehicules/renault-twingo-2021/02-face.webp', '/vehicules/renault-twingo-2021/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3262580297',
  '[{"label":"Distribution","value":"Moteur à chaîne de distribution"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Aucun usage professionnel détecté', 'Aucune importation détectée'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Baguettes latérales noir grainé","Enjoliveurs 15\" Makao","Feux de jour à LED","Lunette arrière chauffante","Poignées de porte et rétroviseurs ton caisse","Répétiteurs latéraux","Rétroviseurs extérieurs dégivrants, réglables électriquement","Troisième feu stop intégré à la lunette arrière"]},{"groupe":"Intérieur et confort","items":["Banquette arrière rabattable 50/50","Bluetooth, Easy Link, écran multimédia 7\" compatible Android Auto et Apple CarPlay","Climatisation automatique","Commandes au volant","Siège réglable","Ordinateur de bord","Pack modularité (allonge de coffre, siège passager rabattable One Touch, rangements sièges et portes arrière)","Prise audio auxiliaire","Prise USB","Température extérieure","Vitres avant électriques","Volant réglable en hauteur"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au freinage d''urgence","Airbags frontaux et latéraux conducteur et passager","Capteur de pluie et allumage automatique des feux","Contrôle de la pression des pneus","Direction assistée","ESP","Fixations ISOFIX","Limiteur de vitesse","Régulateur de vitesse","Pré-équipement alarme","Stop & Start","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"kilometrage":{"kind":"verify","text":"kilométrage très faible pour 2021, à confirmer"},"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '26 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, caracteristiques, historique, controle_technique, equipements, services, notes, cree_le
) values (
  'skoda-superb-scout-2020',
  'Skoda',
  'Superb III',
  'Combi 2.0 TDI 150 ch SCR Scout DSG7',
  'Scout',
  'SKODASUPERBEPIIIEP',
  'Break',
  2020,
  '11/2020',
  248100,
  'Diesel',
  'Automatique',
  'DSG, 7 rapports',
  150,
  8,
  5,
  5,
  2,
  'Gris',
  'Tout cuir noir',
  12990,
  'voiture',
  array['/vehicules/skoda-superb-scout-2020/01-avant.webp', '/vehicules/skoda-superb-scout-2020/02-face.webp', '/vehicules/skoda-superb-scout-2020/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3260546850',
  '[{"label":"Norme","value":"Euro 6d-T"},{"label":"Soumis à LOA / LLD","value":"Non"}]',
  array['Révision effectuée', 'Double des clés', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  'Non valide (indiqué par l''annonce)',
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Barres de toit chromées intégrées","Jantes aluminium","Phares antibrouillard","Projecteurs LED","Rétroviseurs extérieurs électriques, réglables et rabattables","Vitres arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Bluetooth, Apple CarPlay","Climatisation automatique bi-zone","Commandes au volant","Commande vocale","Console centrale avec accoudoir","GPS cartographique","Ordinateur de bord avec écran tactile couleur","Prise USB","Prise 12 V","Sièges avant chauffants, réglables séparément","Sièges avant réglables électriquement, siège conducteur à mémoire","Sièges arrière rabattables","Température extérieure","Vitres avant et arrière électriques","Volant cuir chauffant multifonction"]},{"groupe":"Sécurité et conduite","items":["Accès sans clé","Aide au stationnement avant et arrière","Caméra de recul","Airbags","Antidémarrage électronique","Assistant au démarrage en côte","Détecteur de pluie","Direction assistée","ESP","Fixations ISOFIX","Frein de stationnement assisté","Front Assist","Limiteur de vitesse","Régulateur de vitesse","Start & Stop","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement Cofidis', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry et la gare de Lyon Part-Dieu jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"un contrôle technique de moins de 6 mois est nécessaire pour vendre à un particulier, à faire avant d''afficher le véhicule comme disponible"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '27 minutes'
);

insert into public.vehicules (
  id, marque, modele, version, finition, reference, carrosserie, annee, mise_en_circulation, kilometrage, carburant, boite, boite_detail, puissance, puissance_fiscale, portes, places, crit_air, couleur, interieur, prix, categorie, photos, badge_garantie, lien_leboncoin, historique, equipements, services, notes, cree_le
) values (
  'peugeot-208-2022-97000km',
  'Peugeot',
  '208 II',
  '1.2 PureTech 100 ch S&S Style EAT8',
  'Style',
  'PEUGEOT208BVAEP',
  'Berline',
  2022,
  '03/2022',
  97000,
  'Essence',
  'Automatique',
  'EAT8, 8 rapports',
  100,
  5,
  5,
  5,
  1,
  'Gris Platinium',
  'Tissu noir',
  11990,
  'voiture',
  array['/vehicules/peugeot-208-2022-97000km/01-avant.webp', '/vehicules/peugeot-208-2022-97000km/02-face.webp', '/vehicules/peugeot-208-2022-97000km/03-arriere.webp'],
  false,
  'https://www.leboncoin.fr/ad/voitures/3306322538',
  array['Révision effectuée', 'Double des clés', 'Rapport d''historique disponible', 'Première main', 'Aucun sinistre ou expertise lié à un accident dans les informations disponibles', 'Usage professionnel détecté (voir le rapport pour le type d''usage)', 'Aucune importation détectée'],
  '[{"groupe":"Extérieur","items":["Allumage automatique des feux","Feux LED","Jantes aluminium","Phares antibrouillard","Poignées de porte ton caisse","Répétiteurs latéraux","Rétroviseurs extérieurs électriques réglables","Vitres arrière surteintées"]},{"groupe":"Intérieur et confort","items":["Ambiance noire : bandeau de planche de bord, entourage de console centrale et panneaux de portes","Bluetooth, Apple CarPlay, Mirror Link","Climatisation","Commandes au volant","GPS cartographique","Sièges réglables","Ordinateur de bord avec écran tactile","Prise audio auxiliaire","Prises USB avant et arrière","Prise 12 V","Température extérieure","Vitres avant et arrière électriques","Volant multifonction"]},{"groupe":"Sécurité et conduite","items":["ABS","Aide au maintien dans la voie","Aide au stationnement arrière","Airbags","Alerte d''attention conducteur","Allumage automatique des phares avec capteur de luminosité","Contrôle de la pression des pneus","Direction assistée","Sélection du mode de conduite (Drive Mode)","ESP","Indicateur de changement de vitesse","Limiteur de vitesse","Reconnaissance des panneaux de signalisation","Régulateur de vitesse","Verrouillage centralisé à distance"]}]',
  array['Service carte grise sur place', 'Possibilité de financement', 'Possibilité de souscrire une garantie additionnelle partenaire', 'Prise en charge gratuite depuis l''aéroport Lyon Saint-Exupéry jusqu''au parc automobile'],
  '{"prix":{"kind":"verify","text":"l''annonce ne précise pas si le prix est TTC ou HT"},"garantie":{"kind":"verify","text":"durée et conditions de la garantie, non précisées"},"controleTechnique":{"kind":"verify","text":"contrôle technique non précisé dans l''annonce"},"photos":{"kind":"missing","text":"ordre d''affichage et photo principale"},"video":{"kind":"missing","text":"vidéo, si disponible"}}',
  now() - interval '28 minutes'
);

notify pgrst, 'reload schema';

-- Résultat attendu : 29 véhicules, 87 photos, 0 table sans protection
select 'Installation terminée' as resultat,
  (select count(*) from public.vehicules) as vehicules,
  (select count(*) from public.vehicules, unnest(photos)) as photos,
  (select count(*) from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity) as tables_sans_protection;
