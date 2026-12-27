"use client";

import { useMemo, useRef, useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import type { Categorie, VehicleSummary } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { buttonClasses } from "@/components/ui/Button";

type CatFilter = "tous" | Categorie;
type Sort = "selection" | "prix-asc" | "prix-desc" | "km-asc" | "annee-desc";

const SORTS: { value: Sort; label: string }[] = [
  { value: "selection", label: "Notre sélection" },
  { value: "prix-asc", label: "Prix croissant" },
  { value: "prix-desc", label: "Prix décroissant" },
  { value: "km-asc", label: "Kilométrage le plus bas" },
  { value: "annee-desc", label: "Plus récents" },
];

const chip = (active: boolean) =>
  `inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.92rem] font-semibold transition-[background-color,border-color,color] duration-200 ${
    active ? "border-encre bg-encre text-white" : "border-ligne bg-white text-anthracite hover:border-encre"
  }`;

/** Filtres simples : catégorie, carburant, boîte, prix maximum, tri. */
export function VehiclesExplorer({ vehicles, initialCategorie }: { vehicles: VehicleSummary[]; initialCategorie?: Categorie }) {
  const priceCeil = useMemo(() => Math.ceil(Math.max(...vehicles.map((v) => v.prix), 0) / 1000) * 1000, [vehicles]);
  const fuels = useMemo(() => [...new Set(vehicles.map((v) => v.carburant))].sort(), [vehicles]);
  const gearboxes = useMemo(() => [...new Set(vehicles.map((v) => v.boite))].sort(), [vehicles]);

  const [cat, setCat] = useState<CatFilter>(initialCategorie ?? "tous");
  const [carburant, setCarburant] = useState("");
  const [boite, setBoite] = useState("");
  const [prixMax, setPrixMax] = useState(priceCeil);
  const [sort, setSort] = useState<Sort>("selection");
  const sheet = useRef<HTMLDialogElement>(null);

  const filtered = useMemo(() => {
    const list = vehicles.filter(
      (v) =>
        (cat === "tous" || v.categorie === cat) &&
        (!carburant || v.carburant === carburant) &&
        (!boite || v.boite === boite) &&
        v.prix <= prixMax,
    );
    const sorted = [...list];
    if (sort === "prix-asc") sorted.sort((a, b) => a.prix - b.prix);
    if (sort === "prix-desc") sorted.sort((a, b) => b.prix - a.prix);
    if (sort === "km-asc") sorted.sort((a, b) => a.kilometrage - b.kilometrage);
    if (sort === "annee-desc") sorted.sort((a, b) => b.annee - a.annee || a.kilometrage - b.kilometrage);
    return sorted;
  }, [vehicles, cat, carburant, boite, prixMax, sort]);

  const activeCount = (carburant ? 1 : 0) + (boite ? 1 : 0) + (prixMax < priceCeil ? 1 : 0) + (sort !== "selection" ? 1 : 0);
  const reset = () => {
    setCat("tous");
    setCarburant("");
    setBoite("");
    setPrixMax(priceCeil);
    setSort("selection");
  };

  const cats: { value: CatFilter; label: string; count: number }[] = [
    { value: "tous", label: "Tous", count: vehicles.length },
    { value: "voiture", label: "Voitures", count: vehicles.filter((v) => v.categorie === "voiture").length },
    { value: "utilitaire", label: "Utilitaires", count: vehicles.filter((v) => v.categorie === "utilitaire").length },
  ];

  /** Contrôles partagés entre la barre (ordinateur) et la fenêtre de filtres (mobile). */
  const controls = (prefix: string) => (
    <>
      <fieldset>
        <legend className="label-mono mb-2 text-muted">Énergie</legend>
        <div className="flex flex-wrap gap-2">
          {["", ...fuels].map((f) => (
            <button key={f || "all"} type="button" aria-pressed={carburant === f} onClick={() => setCarburant(f)} className={chip(carburant === f)}>
              {f || "Toutes"}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label-mono mb-2 text-muted">Boîte</legend>
        <div className="flex flex-wrap gap-2">
          {["", ...gearboxes].map((b) => (
            <button key={b || "all"} type="button" aria-pressed={boite === b} onClick={() => setBoite(b)} className={chip(boite === b)}>
              {b || "Toutes"}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${prefix}-prix`} className="label-mono mb-2 flex justify-between text-muted">
          Prix maximum
          <span className="tabular-nums text-europe">{formatPrice(prixMax)}</span>
        </label>
        <input
          id={`${prefix}-prix`}
          type="range"
          min={0}
          max={priceCeil}
          step={500}
          value={prixMax}
          onChange={(e) => setPrixMax(Number(e.target.value))}
          aria-valuetext={formatPrice(prixMax)}
          className="h-10 w-full cursor-pointer accent-europe"
        />
      </div>
      <div>
        <label htmlFor={`${prefix}-tri`} className="label-mono mb-2 block text-muted">
          Trier par
        </label>
        <select
          id={`${prefix}-tri`}
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="h-11 w-full rounded-md border border-ligne bg-white px-3 text-[0.95rem] font-medium transition-colors hover:border-encre focus:border-europe focus:ring-[3px] focus:ring-europe/25 focus-visible:outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );

  return (
    <div>
      {/* --- Barre de filtres (reste en haut de la liste, ne suit pas le défilement) --- */}
      <div className="relative z-20 -mx-4 border-b border-ligne bg-beton px-4 py-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-xl lg:border lg:bg-white lg:p-5">
        <div className="flex items-center gap-3">
          <div role="group" aria-label="Catégorie" className="no-scrollbar -my-1 flex flex-1 gap-2 overflow-x-auto py-1">
            {cats.map((c) => (
              <button key={c.value} type="button" aria-pressed={cat === c.value} onClick={() => setCat(c.value)} className={chip(cat === c.value)}>
                {c.label}
                <span className={`font-mono text-xs ${cat === c.value ? "text-or" : "text-muted"}`}>{c.count}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => sheet.current?.showModal()}
            aria-haspopup="dialog"
            className="relative inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-europe px-4 text-[0.92rem] font-semibold text-white transition-colors hover:bg-europe-700 lg:hidden"
          >
            <SlidersHorizontal aria-hidden className="size-4" />
            Filtres
            {activeCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-or font-mono text-[0.7rem] text-encre">{activeCount}</span>
            )}
          </button>
        </div>
        <div className="mt-5 hidden gap-6 border-t border-ligne pt-5 lg:grid lg:grid-cols-[1fr_1fr_1.2fr_1fr] lg:items-start">
          {controls("bar")}
        </div>
      </div>

      {/* --- Fenêtre de filtres (mobile) -------------------------------- */}
      <dialog
        ref={sheet}
        aria-label="Filtres et tri"
        className="sheet bg-white"
        onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-ligne px-5 py-4">
            <p className="font-wide text-xl uppercase text-encre">Filtres</p>
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className="inline-flex size-11 items-center justify-center rounded-md text-encre hover:bg-beton"
            >
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer les filtres</span>
            </button>
          </div>
          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6">
            {controls("sheet")}
          </div>
          <div className="flex gap-3 border-t border-ligne bg-beton px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <button type="button" onClick={reset} className={buttonClasses("outline", "md", "flex-1")}>
              Réinitialiser
            </button>
            <button type="button" onClick={() => sheet.current?.close()} className={buttonClasses("primary", "md", "flex-[1.4]")}>
              Voir {filtered.length} véhicule{filtered.length > 1 ? "s" : ""}
            </button>
          </div>
        </div>
      </dialog>

      {/* --- Résultats -------------------------------------------------- */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <p aria-live="polite" className="font-wide text-lg uppercase text-encre">
          {filtered.length} <span className="text-muted">véhicule{filtered.length > 1 ? "s" : ""}</span>
        </p>
        {(activeCount > 0 || cat !== "tous") && (
          <button
            type="button"
            onClick={reset}
            className="label-mono inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-europe hover:underline underline-offset-4"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Réinitialiser
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v, i) => (
            <li key={v.id} className="fade-in">
              <VehicleCard vehicle={v} index={vehicles.indexOf(v)} eager={i < 2} compact />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-ligne bg-white p-10 text-center">
          <p className="font-semibold text-encre">Aucun véhicule ne correspond à ces critères.</p>
          <button type="button" onClick={reset} className="mt-3 inline-flex items-center gap-1.5 font-semibold text-europe hover:underline underline-offset-4">
            <RotateCcw aria-hidden className="size-4" />
            Voir tous les véhicules
          </button>
        </div>
      )}
    </div>
  );
}
