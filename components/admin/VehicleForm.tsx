"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, LoaderCircle, Plus, TriangleAlert } from "lucide-react";
import { enregistrer } from "@/app/admin/actions";
import { type Avancement, type PhotoSaisie, PhotosField } from "@/components/admin/PhotosField";
import { buttonClasses } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { describedBy, Field, FieldError, inputClass } from "@/components/ui/Field";
import { convertir, type Erreurs, type Ligne, nomsDesNotes, type Saisie, saisieDepuis } from "@/lib/fiche";
import { adressePhoto } from "@/lib/supabase";
import { boites, carburants, type VehicleNoteField } from "@/lib/types";

const ECHEC_ENVOI = "L’envoi n’a pas abouti. Rien n’est perdu : vérifiez votre connexion internet, puis réessayez.";
/** Champs contrôlés qui se trouvent dans « Plus de détails » */
const DANS_DETAILS: (keyof Saisie)[] = ["mise_en_circulation", "puissance_fiscale", "portes", "places", "crit_air", "video"];

/** Les champs qui se remplissent comme du texte */
type Texte = { [C in keyof Saisie]: Saisie[C] extends string ? C : never }[keyof Saisie];

/** Envoie une photo, avec un second essai si le réseau coupe. */
async function envoyerPhoto(image: Blob): Promise<string> {
  for (let essai = 1; ; essai++) {
    const r = await fetch("/admin/photos", { method: "POST", body: image }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { nom?: string; message?: string } | null | undefined;
    if (j?.nom) return j.nom;
    if (essai === 2 || (r && r.status < 500)) throw new Error(j?.message ?? ECHEC_ENVOI);
  }
}

const Titre = ({ children }: { children: string }) => <h2 className="font-wide text-2xl uppercase leading-none text-encre">{children}</h2>;

function Panneau({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-5 ring-1 ring-ligne sm:p-7">
      <Titre>{titre}</Titre>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Panneau replié : on l'ouvre si on en a besoin. */
function PanneauReplie({ ouvert, basculer, entete, className = "", children }: { ouvert?: boolean; basculer?: (o: boolean) => void; entete: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <details open={ouvert} onToggle={basculer && ((e) => basculer(e.currentTarget.open))} className={`group rounded-xl ring-1 ${className}`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 sm:px-7 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">{entete}</span>
        <ChevronDown aria-hidden className="size-6 shrink-0 text-europe transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-6 sm:px-7">{children}</div>
    </details>
  );
}

/** Réponse courte : des boutons plutôt qu'une liste. */
function Choix<T extends string>({ id, nom, choix, valeur, erreur, changer }: { id: string; nom: string; choix: readonly (readonly [T, string])[]; valeur: string; erreur?: string; changer: (v: T) => void }) {
  return (
    <fieldset aria-describedby={describedBy(id, erreur)} className="min-w-0 sm:col-span-2">
      <legend className="mb-1.5 flex items-baseline gap-1.5 font-semibold text-nuit">
        {nom}
        <span aria-hidden className="text-rouge">
          *
        </span>
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {choix.map(([v, texte], i) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" id={i === 0 ? id : undefined} name={id} checked={valeur === v} onChange={() => changer(v)} className="peer sr-only" />
            <span
              className={`flex min-h-13 items-center justify-center rounded-lg border bg-white px-3 font-semibold transition-colors peer-checked:border-europe peer-checked:bg-europe peer-checked:text-white peer-focus-visible:ring-[3px] peer-focus-visible:ring-europe/40 hover:border-europe/60 ${
                erreur ? "border-rouge" : "border-ligne"
              }`}
            >
              {texte}
            </span>
          </label>
        ))}
      </div>
      <FieldError id={id}>{erreur}</FieldError>
    </fieldset>
  );
}

/** Ajout (sans `vehicule`) ou modification d'un véhicule. */
export function VehicleForm({ vehicule }: { vehicule?: Ligne }) {
  const router = useRouter();
  const [saisie, setSaisie] = useState(() => saisieDepuis(vehicule));
  const [photos, setPhotos] = useState<PhotoSaisie[]>(() => saisie.photos.map((nom) => ({ nom, src: adressePhoto(nom) })));
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [echec, setEchec] = useState<string | null>(null);
  const [details, setDetails] = useState(false);
  const [modifie, setModifie] = useState(false);
  const [preparation, setPreparation] = useState<Avancement | null>(null);
  const [envoi, setEnvoi] = useState<Avancement | null>(null);
  const formulaire = useRef<HTMLFormElement>(null);

  const changer = (valeurs: Partial<Saisie>) => {
    setModifie(true);
    setSaisie((s) => ({ ...s, ...valeurs }));
    setErreurs((e) => Object.fromEntries(Object.entries(e).filter(([c]) => !(c in valeurs))));
  };

  // Quitter la page par erreur ne doit pas faire perdre la saisie
  useEffect(() => {
    if (!modifie) return;
    const partir = () => window.confirm("Quitter sans enregistrer ? Vos changements seront perdus.");
    const fermeture = (e: BeforeUnloadEvent) => e.preventDefault();
    const clic = (e: MouseEvent) => {
      // Les liens de la page, et « Déconnexion » en haut
      const sortie = e.target instanceof Element ? e.target.closest("a:not([target]), header button") : null;
      if (sortie && !partir()) e.preventDefault();
    };
    // Le bouton « Retour » du téléphone s'arrête d'abord sur cette même page, le temps de poser la question
    const page = window.location.pathname;
    const etape = () => window.history.pushState(null, "");
    const retour = () => {
      if (window.location.pathname !== page) return;
      if (!partir()) return etape();
      arreter();
      // Un instant après la question : sans cela, la liste ne retrouve pas sa place
      setTimeout(() => window.history.back());
    };
    const arreter = () => {
      window.history.scrollRestoration = "auto";
      window.removeEventListener("beforeunload", fermeture);
      window.removeEventListener("click", clic, true);
      window.removeEventListener("popstate", retour);
    };
    // Et sans faire défiler le formulaire
    window.history.scrollRestoration = "manual";
    etape();
    window.addEventListener("beforeunload", fermeture);
    window.addEventListener("click", clic, true);
    window.addEventListener("popstate", retour);
    return arreter;
  }, [modifie]);

  // Quitter pendant l'envoi des photos : la fiche ne doit pas s'enregistrer ensuite toute seule
  const quitte = useRef(false);
  useEffect(() => {
    quitte.current = false;
    return () => {
      quitte.current = true;
    };
  }, []);

  function montrerErreurs(e: Erreurs) {
    setErreurs(e);
    if (DANS_DETAILS.some((c) => e[c])) setDetails(true);
    // Après l'affichage : le premier champ à corriger, dans l'ordre de la page
    requestAnimationFrame(() => {
      const champs = [...(formulaire.current?.querySelectorAll<HTMLElement>("[id^=champ-]") ?? [])];
      champs.find((c) => c.id.slice(6) in e)?.focus();
    });
  }

  async function envoyer(ev: React.FormEvent) {
    ev.preventDefault();
    if (envoi || preparation) return;
    setEchec(null);
    const controle = convertir(saisie).erreurs;
    if (Object.keys(controle).length) return montrerErreurs(controle);

    const noms = new Map(photos.map((p) => [p.src, p.nom]));
    const aEnvoyer = photos.filter((p) => !p.nom);
    const total = aEnvoyer.length;
    let faites = 0;
    let refus: string | null = null;
    setEnvoi({ faites, total });
    // Trois photos à la fois
    await Promise.all(
      [0, 1, 2].map(async () => {
        for (let p = aEnvoyer.shift(); p && !refus && !quitte.current; p = aEnvoyer.shift()) {
          try {
            noms.set(p.src, await envoyerPhoto(p.image!));
            setEnvoi({ faites: ++faites, total });
          } catch (erreur) {
            refus = (erreur as Error).message;
          }
        }
      }),
    );
    if (quitte.current) return;
    // Les photos arrivées ne repartent pas au prochain essai
    setPhotos((liste) => liste.map((p) => ({ ...p, nom: noms.get(p.src) })));

    if (!refus) {
      try {
        const r = await enregistrer(vehicule?.id ?? null, { ...saisie, photos: photos.map((p) => noms.get(p.src)!) });
        if ("id" in r) {
          setModifie(false);
          return router.replace(`/admin?fait=${vehicule ? "modifie" : "ajoute"}&id=${r.id}`);
        }
        if ("erreurs" in r) montrerErreurs(r.erreurs);
        else refus = r.echec;
      } catch {
        refus = ECHEC_ENVOI;
      }
    }
    setEchec(refus);
    setEnvoi(null);
  }

  /** Ce que tous les champs de texte ont en commun */
  const commun = (c: Texte) => ({
    id: `champ-${c}`,
    name: c,
    value: saisie[c],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => changer({ [c]: e.target.value }),
    "aria-invalid": Boolean(erreurs[c]),
    "aria-describedby": describedBy(`champ-${c}`, erreurs[c]),
    className: inputClass(erreurs[c]),
  });
  type Options = { requis?: boolean; large?: boolean; note?: string } & Omit<React.ComponentProps<"input">, "required">;
  const champ = (c: Texte, nom: string, exemple: string, { requis, large, note, ...attributs }: Options = {}) => (
    <Field id={`champ-${c}`} label={nom} required={requis} optionalNote={note} error={erreurs[c]} className={large ? "sm:col-span-2" : ""}>
      <input {...commun(c)} placeholder={exemple} {...attributs} />
    </Field>
  );
  // Dans « Plus de détails », tout est facultatif : inutile de le répéter à chaque champ
  const detail = (c: Texte, nom: string, exemple: string, options: Options = {}) => champ(c, nom, exemple, { note: "", ...options });
  const chiffres = { inputMode: "numeric" } as const;

  const nbErreurs = Object.keys(erreurs).length;
  const notes = Object.entries(saisie.notes) as [VehicleNoteField, { text: string }][];

  // En premier pour un ajout ; après les champs pour une modification, où l'on vient surtout changer le prix
  const blocPhotos = (
    <div className="min-w-0 lg:col-span-5">
      <Panneau titre="Photos">
        <PhotosField
          photos={photos}
          setPhotos={(p) => {
            setModifie(true);
            setPhotos(p);
          }}
          preparation={preparation}
          setPreparation={setPreparation}
        />
      </Panneau>
    </div>
  );

  return (
    <form ref={formulaire} noValidate onSubmit={envoyer} className="flex flex-1 flex-col">
      <fieldset disabled={envoi !== null} className="min-w-0 flex-1">
        <Container className="grid items-start gap-4 pt-6 pb-10 lg:grid-cols-12 lg:gap-6 lg:pt-10">
          {!vehicule && blocPhotos}
          <div className="grid min-w-0 gap-4 lg:col-span-7 lg:gap-6">
            {notes.length > 0 && (
              <PanneauReplie
                className="bg-or-100 ring-or/50"
                entete={
                  <span className="flex items-center gap-3 font-semibold text-encre">
                    <TriangleAlert aria-hidden className="size-5 shrink-0" />
                    {notes.length === 1 ? "1 point à vérifier" : `${notes.length} points à vérifier`}
                  </span>
                }
              >
                <p>Ces remarques ne sont pas affichées sur le site.</p>
                <ul className="mt-4 grid gap-3">
                  {notes.map(([c, n]) => (
                    <li key={c} className="rounded-lg bg-white p-4">
                      <p>
                        <strong className="font-semibold text-encre">{nomsDesNotes[c]} :</strong> {n.text}
                      </p>
                      <button
                        type="button"
                        onClick={() => changer({ notes: Object.fromEntries(notes.filter(([x]) => x !== c)) as Saisie["notes"] })}
                        className="mt-1 flex min-h-11 items-center gap-2 font-semibold text-europe underline-offset-4 hover:underline"
                      >
                        <Check aria-hidden className="size-5" />
                        C’est réglé
                      </button>
                    </li>
                  ))}
                </ul>
              </PanneauReplie>
            )}

            <Panneau titre="Le véhicule">
              <div className="grid gap-5 sm:grid-cols-2">
                <Choix
                  id="champ-categorie"
                  nom="Type"
                  choix={[["voiture", "Voiture"], ["utilitaire", "Utilitaire"]]}
                  valeur={saisie.categorie}
                  erreur={erreurs.categorie}
                  changer={(categorie) => changer({ categorie })}
                />
                {champ("marque", "Marque", "Ex. Peugeot", { requis: true, autoCapitalize: "words" })}
                {champ("modele", "Modèle", "Ex. 208 II", { requis: true })}
                {champ("version", "Version", "Ex. 1.2 PureTech 100 ch Style", { large: true })}
                {champ("annee", "Année", "Ex. 2018", { requis: true, maxLength: 4, ...chiffres })}
                {champ("kilometrage", "Kilométrage", "Ex. 85 000", { requis: true, ...chiffres })}
                <Field id="champ-carburant" label="Carburant" required error={erreurs.carburant}>
                  <select {...commun("carburant")} className={`${inputClass(erreurs.carburant)} min-h-[3.2rem]`}>
                    <option value="">Choisir</option>
                    {carburants.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                {champ("puissance", "Puissance en ch", "Ex. 130", chiffres)}
                <Choix
                  id="champ-boite"
                  nom="Boîte de vitesses"
                  choix={boites.map((b) => [b, b] as const)}
                  valeur={saisie.boite}
                  erreur={erreurs.boite}
                  changer={(boite) => changer({ boite })}
                />
              </div>
            </Panneau>

            <Panneau titre="Le prix">
              <div className="grid gap-5 sm:grid-cols-2">
                {champ("prix", "Prix en euros", "Ex. 15 990", { requis: true, className: `${inputClass(erreurs.prix)} font-wide text-xl`, ...chiffres })}
                {champ("prix_ht", "Prix hors taxes", "Pour un utilitaire", { inputMode: "decimal" })}
                {champ("lien_leboncoin", "Lien de l’annonce Leboncoin", "https://www.leboncoin.fr/…", { large: true, inputMode: "url", autoCapitalize: "none", spellCheck: false })}
              </div>
            </Panneau>

            <PanneauReplie
              ouvert={details}
              basculer={setDetails}
              className="bg-white ring-ligne"
              entete={
                <>
                  <Titre>Plus de détails</Titre>
                  <span className="mt-2 block text-muted">Facultatif : couleur, équipements, historique, contrôle technique…</span>
                </>
              }
            >
              <div className="grid gap-5 sm:grid-cols-2">
                {detail("mise_en_circulation", "1re mise en circulation", "Ex. 06/2018")}
                {detail("controle_technique", "Contrôle technique", "Ex. Valide")}
                {detail("couleur", "Couleur", "Ex. Gris")}
                {detail("interieur", "Intérieur", "Ex. Tissu noir")}
                {detail("carrosserie", "Carrosserie", "Ex. Break")}
                {detail("finition", "Finition", "Ex. Business")}
                {detail("portes", "Portes", "Ex. 5", chiffres)}
                {detail("places", "Places", "Ex. 5", chiffres)}
                {detail("puissance_fiscale", "Puissance fiscale en CV", "Ex. 7", chiffres)}
                {detail("crit_air", "Vignette Crit’Air", "Ex. 2", chiffres)}
                {detail("boite_detail", "Détail de la boîte", "Ex. 6 rapports")}
                {detail("transmission", "Transmission", "Ex. 4 roues motrices")}
                {detail("reference", "Référence du garage", "Ex. CRAFTEREP055", { autoCapitalize: "characters" })}
                {detail("video", "Vidéo YouTube", "https://www.youtube.com/…", { inputMode: "url", autoCapitalize: "none", spellCheck: false })}

                <Field id="champ-historique" label="État et historique" optionalNote="(un par ligne)" className="sm:col-span-2">
                  <textarea {...commun("historique")} rows={4} placeholder={"Révision effectuée\nDouble des clés\nPremière main"} />
                </Field>

                <h3 className="font-wide text-lg uppercase leading-none text-encre sm:col-span-2 sm:mt-3">Équipements</h3>
                {saisie.equipements.map((g, i) => (
                  <Field key={g.groupe} id={`equipements-${i}`} label={g.groupe} optionalNote="(un par ligne)" className="sm:col-span-2">
                    <textarea
                      id={`equipements-${i}`}
                      rows={Math.min(8, Math.max(3, g.items.split("\n").length))}
                      value={g.items}
                      onChange={(e) => changer({ equipements: saisie.equipements.map((x, j) => (j === i ? { ...x, items: e.target.value } : x)) })}
                      className={inputClass()}
                    />
                  </Field>
                ))}

                <h3 className="font-wide text-lg uppercase leading-none text-encre sm:col-span-2 sm:mt-3">Autres informations</h3>
                {saisie.caracteristiques.map((c, i) => {
                  const modifier = (d: Partial<typeof c>) => changer({ caracteristiques: saisie.caracteristiques.map((x, j) => (j === i ? { ...x, ...d } : x)) });
                  return (
                    <div key={i} className="grid grid-cols-2 gap-2 sm:col-span-2">
                      <input aria-label="Nom de l’information" value={c.label} placeholder="Ex. Toit" onChange={(e) => modifier({ label: e.target.value })} className={`${inputClass()} font-semibold`} />
                      <input aria-label={c.label || "Information"} value={c.value} placeholder="Ex. Ouvrant" onChange={(e) => modifier({ value: e.target.value })} className={inputClass()} />
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => changer({ caracteristiques: [...saisie.caracteristiques, { label: "", value: "" }] })}
                  className="flex min-h-12 items-center gap-2 justify-self-start font-semibold text-europe underline-offset-4 hover:underline sm:col-span-2"
                >
                  <Plus aria-hidden className="size-5" />
                  Ajouter une ligne
                </button>

                <Field id="champ-services" label="Services proposés" optionalNote="(un par ligne)" className="sm:col-span-2">
                  <textarea {...commun("services")} rows={4} placeholder={"Service carte grise sur place\nPossibilité de financement"} />
                </Field>

                <label className="flex min-h-12 cursor-pointer items-center gap-3 sm:col-span-2">
                  <input type="checkbox" checked={saisie.badge_garantie} onChange={(e) => changer({ badge_garantie: e.target.checked })} className="size-6 shrink-0 cursor-pointer accent-europe" />
                  <span className="font-semibold text-nuit">Afficher le badge rouge « Garantie » sur les photos</span>
                </label>
                {saisie.badge_garantie && detail("garantie", "Durée de la garantie", "Ex. 12 mois", { large: true })}
              </div>
            </PanneauReplie>
          </div>
          {vehicule && blocPhotos}
        </Container>
      </fieldset>

      <div className="on-dark sticky bottom-0 z-30 border-t-4 border-or bg-nuit-950 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-white">
        <Container className="flex flex-col gap-3 sm:flex-row-reverse sm:items-center sm:justify-between">
          <div role="status" className="empty:hidden sm:flex-1">
            {envoi && envoi.total > 0 && (
              <>
                <p className="font-semibold tabular-nums">{envoi.faites < envoi.total ? `Envoi des photos : ${envoi.faites} sur ${envoi.total}` : "Enregistrement de la fiche"}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full origin-left bg-or transition-transform duration-500" style={{ transform: `scaleX(${envoi.faites / envoi.total})` }} />
                </div>
              </>
            )}
            {echec && <p className="font-semibold">{echec}</p>}
            {nbErreurs > 0 && <p className="font-semibold">{nbErreurs === 1 ? "Une information manque ou est à corriger." : `${nbErreurs} informations manquent ou sont à corriger.`}</p>}
          </div>
          <button type="submit" disabled={Boolean(envoi || preparation)} className={buttonClasses("primary", "lg", "w-full shrink-0 sm:w-auto")}>
            {(envoi || preparation) && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
            {envoi ? "Ne fermez pas la page" : preparation ? "Préparation des photos" : vehicule ? "Enregistrer" : "Mettre en ligne"}
          </button>
        </Container>
      </div>
    </form>
  );
}
