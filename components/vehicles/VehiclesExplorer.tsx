"use client";

import { useMemo, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import type { Categorie, Vehicle } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { VehicleCard } from "@/components/vehicles/VehicleCard";

type CatFilter = "tous" | Categorie;

const selectClass =
  "block h-12 w-full appearance-none rounded-lg border border-ligne bg-white bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%231f5fbf' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[length:20px] bg-[right_12px_center] bg-no-repeat px-4 pr-10 text-base transition-colors hover:border-europe/50 focus:border-europe focus:ring-[3px] focus:ring-europe/25 focus-visible:outline-none";

/** Filtres simples : catégorie, carburant, boîte, prix maximum. */
export function VehiclesExplorer({ vehicles, initialCategorie }: { vehicles: Vehicle[]; initialCategorie?: Categorie }) {
  const [cat, setCat] = useState<CatFilter>(initialCategorie ?? "tous");
  const [carburant, setCarburant] = useState("");
  const [boite, setBoite] = useState("");

  const fuels = useMemo(() => [...new Set(vehicles.map((v) => v.carburant))].sort(), [vehicles]);
  const gearboxes = useMemo(() => [...new Set(vehicles.map((v) => v.boite))].sort(), [vehicles]);
  const priceCeil = useMemo(() => {
    const max = Math.max(...vehicles.map((v) => v.prix), 0);
    return Math.ceil(max / 1000) * 1000;
  }, [vehicles]);
  const [prixMax, setPrixMax] = useState(priceCeil);

  const filtered = vehicles.filter(
    (v) =>
      (cat === "tous" || v.categorie === cat) &&
      (!carburant || v.carburant === carburant) &&
      (!boite || v.boite === boite) &&
      v.prix <= prixMax,
  );

  const isFiltered = cat !== "tous" || carburant || boite || prixMax < priceCeil;
  const reset = () => {
    setCat("tous");
    setCarburant("");
    setBoite("");
    setPrixMax(priceCeil);
  };

  const cats: { value: CatFilter; label: string }[] = [
    { value: "tous", label: "Tous" },
    { value: "voiture", label: "Voitures" },
    { value: "utilitaire", label: "Utilitaires" },
  ];

  return (
    <div>
      <div className="rounded-xl border border-ligne bg-white p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-nuit">
          <SlidersHorizontal aria-hidden className="size-5 text-europe" />
          Filtrer
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1.4fr] lg:items-end">
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-nuit">Catégorie</legend>
            <div className="inline-flex w-full rounded-lg bg-beton p-1 lg:w-auto">
              {cats.map((c) => (
                <label key={c.value} className="relative flex-1 cursor-pointer">
                  <input
                    type="radio"
                    name="categorie"
                    value={c.value}
                    checked={cat === c.value}
                    onChange={() => setCat(c.value)}
                    className="peer sr-only"
                  />
                  <span className="flex h-10 items-center justify-center rounded-md px-4 font-display font-semibold uppercase tracking-wide text-muted transition-all duration-200 peer-checked:bg-white peer-checked:text-europe peer-checked:shadow-sm peer-focus-visible:ring-[3px] peer-focus-visible:ring-europe/40 hover:text-nuit">
                    {c.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="f-carburant" className="mb-1.5 block text-sm font-semibold text-nuit">
              Carburant
            </label>
            <select id="f-carburant" value={carburant} onChange={(e) => setCarburant(e.target.value)} className={selectClass}>
              <option value="">Tous</option>
              {fuels.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-boite" className="mb-1.5 block text-sm font-semibold text-nuit">
              Boîte
            </label>
            <select id="f-boite" value={boite} onChange={(e) => setBoite(e.target.value)} className={selectClass}>
              <option value="">Toutes</option>
              {gearboxes.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-prix" className="mb-1.5 flex justify-between text-sm font-semibold text-nuit">
              Prix maximum
              <span className="tabular-nums text-europe">{formatPrice(prixMax)}</span>
            </label>
            <input
              id="f-prix"
              type="range"
              min={0}
              max={priceCeil}
              step={500}
              value={prixMax}
              onChange={(e) => setPrixMax(Number(e.target.value))}
              aria-valuetext={formatPrice(prixMax)}
              className="h-12 w-full cursor-pointer accent-europe"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p aria-live="polite" className="font-semibold text-nuit">
          {filtered.length} véhicule{filtered.length > 1 ? "s" : ""}
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold text-europe hover:underline underline-offset-4"
          >
            <RotateCcw aria-hidden className="size-4" />
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => (
            <li key={v.id} className="fade-in">
              <VehicleCard vehicle={v} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-lg border border-dashed border-ligne bg-white p-10 text-center">
          <p className="font-semibold text-nuit">Aucun véhicule ne correspond à ces critères.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-3 inline-flex items-center gap-1.5 font-semibold text-europe hover:underline underline-offset-4"
          >
            <RotateCcw aria-hidden className="size-4" />
            Voir tous les véhicules
          </button>
        </div>
      )}
    </div>
  );
}
