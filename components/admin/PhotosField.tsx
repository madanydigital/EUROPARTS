"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Camera, LoaderCircle, Star, Trash2 } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { compresser } from "@/lib/compresser";
import { photosMax } from "@/lib/fiche";

export type PhotoSaisie = {
  /** Adresse d'affichage, différente pour chaque photo */
  src: string;
  /** Nom enregistré ; absent tant que la photo n'est pas envoyée */
  nom?: string;
  /** Photo compressée, à envoyer */
  image?: Blob;
};
export type Avancement = { faites: number; total: number };

/** Ajout, retrait et choix de la photo principale : la première de la liste. Rien ne part avant l'enregistrement. */
export function PhotosField({
  photos,
  setPhotos,
  preparation,
  setPreparation,
}: {
  photos: PhotoSaisie[];
  setPhotos: React.Dispatch<React.SetStateAction<PhotoSaisie[]>>;
  /** Compression en cours */
  preparation: Avancement | null;
  setPreparation: (a: Avancement | null) => void;
}) {
  const [probleme, setProbleme] = useState<string | null>(null);
  const champ = useRef<HTMLInputElement>(null);

  async function ajouter(e: React.ChangeEvent<HTMLInputElement>) {
    const choisis = [...(e.target.files ?? [])];
    // Permet de reprendre le même fichier plus tard
    e.target.value = "";
    if (!choisis.length) return;
    const fichiers = choisis.slice(0, photosMax - photos.length);
    const illisibles: string[] = [];
    setProbleme(null);
    // Une à la fois : un téléphone n'a pas la mémoire pour ouvrir vingt grandes photos ensemble
    for (const [i, f] of fichiers.entries()) {
      setPreparation({ faites: i, total: fichiers.length });
      try {
        const image = await compresser(f);
        setPhotos((p) => [...p, { src: URL.createObjectURL(image), image }]);
      } catch {
        illisibles.push(f.name);
      }
    }
    setPreparation(null);
    setProbleme(
      [
        illisibles.length > 0 && `Photo impossible à lire : ${illisibles.join(", ")}. Essayez avec une autre.`,
        choisis.length > fichiers.length && `${photosMax} photos au maximum : les dernières n’ont pas été ajoutées.`,
      ]
        .filter(Boolean)
        .join(" ") || null,
    );
  }

  return (
    <>
      <p className="text-muted">Tenez le téléphone à l’horizontale et cachez la plaque d’immatriculation. Vous pouvez en choisir plusieurs à la fois.</p>
      <input ref={champ} type="file" accept="image/*" multiple onChange={ajouter} tabIndex={-1} aria-hidden className="hidden" />
      <button
        type="button"
        disabled={preparation !== null || photos.length >= photosMax}
        onClick={() => champ.current?.click()}
        className={buttonClasses("dark", "lg", "mt-4 w-full")}
      >
        {preparation ? <LoaderCircle aria-hidden className="size-5 animate-spin" /> : <Camera aria-hidden className="size-5" />}
        {preparation ? `Préparation ${preparation.faites + 1} sur ${preparation.total}` : "Ajouter des photos"}
      </button>
      {probleme && (
        <p role="alert" className="mt-4 rounded-lg border border-rouge/40 bg-rouge/5 p-4 font-semibold text-rouge">
          {probleme}
        </p>
      )}

      {photos.length > 1 && <p className="mt-6 font-semibold text-nuit">La photo principale est la première vue sur le site. Touchez « Choisir » pour la changer.</p>}
      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {photos.map((p, i) => (
            <li key={p.src} className={`overflow-hidden rounded-lg ring-2 ${i === 0 ? "ring-or" : "ring-ligne"}`}>
              <div className="relative aspect-[4/3] bg-asphalte">
                <Image src={p.src} alt={`Photo ${i + 1}`} fill sizes="(min-width: 640px) 240px, 50vw" className="object-cover" />
                <button
                  type="button"
                  onClick={() => setPhotos(photos.filter((x) => x !== p))}
                  className="absolute top-0 right-0 grid size-12 place-items-center rounded-bl-lg bg-encre/80 text-white transition-colors hover:bg-rouge focus-visible:-outline-offset-3 focus-visible:outline-or"
                >
                  <Trash2 aria-hidden className="size-5" />
                  <span className="sr-only">Retirer la photo {i + 1}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPhotos([p, ...photos.filter((x) => x !== p)])}
                className={`flex h-12 w-full items-center justify-center gap-2 font-semibold transition-colors focus-visible:-outline-offset-3 ${i === 0 ? "bg-or text-encre" : "bg-white text-anthracite hover:bg-europe-50"}`}
              >
                <Star aria-hidden className={`size-5 shrink-0 ${i === 0 ? "fill-encre" : "text-europe"}`} />
                {i === 0 ? "Principale" : "Choisir"}
                {i > 0 && <span className="sr-only"> comme photo principale</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
