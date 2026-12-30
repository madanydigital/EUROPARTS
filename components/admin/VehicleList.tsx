"use client";

import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { BadgeCheck, ImageOff, type LucideIcon, Pencil, RotateCcw, Search, Star, Trash2, TriangleAlert, X } from "lucide-react";
import { marquerVendu, mettreSurAccueil, remettreEnLigne, supprimer } from "@/app/admin/actions";
import { buttonClasses } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import type { LigneListe } from "@/lib/fiche";
import { formatKm, formatPrice } from "@/lib/format";
import { adressePhoto } from "@/lib/supabase";

export type Message = { texte: string; lien?: string; erreur?: boolean };

const nomDe = (v: LigneListe) => `${v.marque} ${v.modele}`;
/** Sans accents ni majuscules, pour la recherche */
const simple = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const bouton =
  "flex min-h-13 items-center justify-center gap-2 bg-white px-2 py-2 text-[0.95rem] font-semibold leading-tight text-encre transition-colors hover:bg-europe-50 focus-visible:-outline-offset-3 disabled:pointer-events-none";

function Action({ icone: Icone, nom, bloque, onClick, className = "", children }: { icone: LucideIcon; nom: string; bloque: boolean; onClick: () => void; className?: string; children: string }) {
  return (
    <button type="button" disabled={bloque} onClick={onClick} className={`${bouton} ${className}`}>
      <Icone aria-hidden className="size-5 shrink-0 text-europe" />
      {children}
      <span className="sr-only"> : {nom}</span>
    </button>
  );
}

/** `accueil` : identifiants des véhicules affichés en ce moment sur l'accueil */
export function VehicleList({ vehicules, accueil, arrivee }: { vehicules: LigneListe[]; accueil: string[]; arrivee?: Message }) {
  const [onglet, setOnglet] = useState<LigneListe["statut"]>("en_ligne");
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState(arrivee);
  const [occupe, setOccupe] = useState<string | null>(null);
  const [aSupprimer, setASupprimer] = useState<LigneListe | null>(null);
  const [enCours, demarrer] = useTransition();
  const dialogue = useRef<HTMLDialogElement>(null);
  const annuler = useRef<HTMLButtonElement>(null);

  // Le message du formulaire ne revient pas si la page est rechargée
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", "/admin");
  }, []);

  function agir(v: LigneListe, action: (id: string) => Promise<string | null>, texte: string) {
    setOccupe(v.id);
    setMessage(undefined);
    demarrer(async () => {
      try {
        const echec = await action(v.id);
        setMessage(echec ? { texte: echec, erreur: true } : { texte: `${nomDe(v)} : ${texte}` });
      } catch (e) {
        // Connexion expirée : Next ouvre la page de connexion
        unstable_rethrow(e);
        setMessage({ texte: "Rien n’a changé. Vérifiez votre connexion internet, puis réessayez.", erreur: true });
      }
    });
  }

  const mots = simple(recherche).split(/\s+/).filter(Boolean);
  const trouves = vehicules.filter((v) => {
    const fiche = simple([v.marque, v.modele, v.version, v.reference, v.annee, v.kilometrage, v.prix].join(" "));
    return mots.every((m) => fiche.includes(m));
  });
  const onglets = [
    { statut: "en_ligne", nom: "En ligne", vide: "Aucun véhicule en ligne pour le moment." },
    { statut: "vendu", nom: "Vendus", vide: "Aucun véhicule vendu pour le moment." },
  ] as const;
  const affiches = trouves.filter((v) => v.statut === onglet);

  return (
    <>
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <div role="group" aria-label="Véhicules à afficher" className="grid grid-cols-2 gap-2">
          {onglets.map((o) => (
            <button
              key={o.statut}
              type="button"
              aria-pressed={onglet === o.statut}
              onClick={() => setOnglet(o.statut)}
              className={`flex min-h-13 items-center justify-center gap-2.5 rounded-lg border px-3 font-wide uppercase transition-colors ${
                onglet === o.statut ? "border-encre bg-encre text-white" : "border-ligne bg-white text-encre hover:border-encre"
              }`}
            >
              {o.nom}
              <span className={`font-mono text-sm ${onglet === o.statut ? "text-or" : "text-muted"}`}>{trouves.filter((v) => v.statut === o.statut).length}</span>
            </button>
          ))}
        </div>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Rechercher un véhicule"
            placeholder="Rechercher : modèle, km, référence…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className={`${inputClass()} min-h-13 pl-12`}
          />
        </div>
      </div>

      {affiches.length === 0 ? (
        <p className="mt-5 rounded-xl bg-white p-7 text-lg text-muted ring-1 ring-ligne">
          {mots.length ? "Aucun véhicule ne correspond à cette recherche." : onglets.find((o) => o.statut === onglet)!.vide}
        </p>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {affiches.map((v) => {
            const attente = enCours && occupe === v.id;
            const commun = { nom: nomDe(v), bloque: enCours };
            return (
              <li key={v.id} aria-busy={attente} className={`flex flex-col overflow-hidden rounded-xl bg-white ring-1 ring-ligne transition-opacity ${attente ? "opacity-50" : ""}`}>
                <Link href={`/admin/${v.id}`} prefetch={false} className="flex flex-1 items-center gap-4 p-3 focus-visible:-outline-offset-3 sm:gap-5 sm:p-4">
                  <span className="relative block aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-lg bg-asphalte sm:w-44">
                    {v.photos.length ? (
                      <Image src={adressePhoto(v.photos[0])} alt="" fill sizes="176px" className="object-cover" />
                    ) : (
                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-sm font-semibold text-muted">
                        <ImageOff aria-hidden className="size-6" />
                        Sans photo
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="label-mono block truncate text-[0.68rem] text-muted">
                      {v.marque} · {v.annee}
                    </span>
                    <span className="mt-1 block font-wide text-lg uppercase leading-tight text-encre sm:text-xl">{v.modele}</span>
                    <span className="mt-1.5 block font-xwide text-xl leading-none tabular-nums text-europe">{formatPrice(v.prix)}</span>
                    <span className="mt-1.5 block text-[0.95rem] leading-snug tabular-nums text-muted">
                      {formatKm(v.kilometrage)}
                      {v.reference && <span className="block truncate font-mono text-xs">{v.reference}</span>}
                    </span>
                  </span>
                </Link>
                <div className="grid grid-cols-2 gap-px border-t border-ligne bg-ligne">
                  {v.statut === "vendu" && (
                    <Action {...commun} icone={RotateCcw} className="col-span-2" onClick={() => agir(v, remettreEnLigne, "de nouveau en ligne.")}>
                      Remettre en ligne
                    </Action>
                  )}
                  <Link href={`/admin/${v.id}`} prefetch={false} className={bouton}>
                    <Pencil aria-hidden className="size-5 shrink-0 text-europe" />
                    Modifier
                    <span className="sr-only"> : {nomDe(v)}</span>
                  </Link>
                  {v.statut === "en_ligne" && (
                    <>
                      <Action {...commun} icone={BadgeCheck} onClick={() => agir(v, marquerVendu, "vendu, retiré du site.")}>
                        Marquer vendu
                      </Action>
                      {accueil.includes(v.id) ? (
                        <span className={`${bouton} pointer-events-none`}>
                          <Star aria-hidden className="size-5 shrink-0 fill-or text-or" />
                          Sur l’accueil
                        </span>
                      ) : (
                        <Action {...commun} icone={Star} onClick={() => agir(v, mettreSurAccueil, "sur l’accueil, en premier des 3 véhicules.")}>
                          Mettre sur l’accueil
                        </Action>
                      )}
                    </>
                  )}
                  <Action
                    {...commun}
                    icone={Trash2}
                    onClick={() => {
                      setASupprimer(v);
                      dialogue.current?.showModal();
                      // Une touche Entrée malheureuse ne doit rien effacer
                      annuler.current?.focus();
                    }}
                  >
                    Supprimer
                  </Action>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div role="status" className="on-dark fixed inset-x-0 bottom-0 z-30">
        {message && (
          <div className="fade-in flex items-center gap-4 border-t-4 border-or bg-nuit-950 py-3 pr-2 pl-5 text-white sm:pl-8">
            {message.erreur && <TriangleAlert aria-hidden className="size-6 shrink-0 text-or" />}
            <p className="flex-1 font-semibold">
              {message.texte}
              {message.lien && (
                <>
                  {" "}
                  <Link href={message.lien} target="_blank" prefetch={false} className="inline-block text-or underline underline-offset-4">
                    Voir la fiche
                  </Link>
                </>
              )}
            </p>
            <button type="button" onClick={() => setMessage(undefined)} className="grid size-12 shrink-0 place-items-center rounded-lg transition-colors hover:bg-white/10">
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer le message</span>
            </button>
          </div>
        )}
      </div>

      <dialog ref={dialogue} aria-labelledby="titre-suppression" className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl bg-white text-anthracite backdrop:bg-nuit-950/75">
        <div aria-hidden className="checker h-3" style={{ ["--ck-size" as string]: "12px" }} />
        <div className="p-6 sm:p-8">
          <h2 id="titre-suppression" className="font-wide text-2xl uppercase leading-tight text-encre">
            Supprimer {aSupprimer && nomDe(aSupprimer)} ?
          </h2>
          {aSupprimer && (
            <p className="mt-2 font-semibold tabular-nums">
              {aSupprimer.annee}, {formatKm(aSupprimer.kilometrage)}, {formatPrice(aSupprimer.prix)}
            </p>
          )}
          <p className="mt-3">
            La fiche et ses photos seront effacées pour toujours.
            {aSupprimer?.statut === "en_ligne" && " Si le véhicule est vendu, choisissez plutôt « Marquer vendu »."}
          </p>
          <div className="mt-6 grid gap-3">
            <button
              type="button"
              onClick={() => {
                dialogue.current?.close();
                if (aSupprimer) agir(aSupprimer, supprimer, "supprimé.");
              }}
              className={buttonClasses("danger", "lg")}
            >
              Oui, supprimer
            </button>
            <button ref={annuler} type="button" onClick={() => dialogue.current?.close()} className={buttonClasses("outline", "lg")}>
              Annuler
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
