/**
 * Optimise, renomme et floute les photos d'un véhicule.
 *
 *   node scripts/photos-vehicule.mjs <id> "<dossier source>" <fichier>=<nom>[@x,y,l,h[;x,y,l,h…]] …
 *
 * Exemple :
 *   node scripts/photos-vehicule.mjs peugeot-208-2022 "Annonce/Annonce 3" a248.jpg=01-avant ccf1.jpg=02-face@14,481,26,20
 *
 * - <fichier> : nom du fichier source, ou ses premiers caractères s'ils sont uniques ;
 * - @x,y,l,h  : plaque à flouter, en pixels de la photo source (gauche, haut, largeur, hauteur).
 * Résultat : public/vehicules/<id>/<nom>.webp (1600 px de large au plus). Les originaux ne sont pas modifiés.
 */
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [id, dossier, ...items] = process.argv.slice(2);
if (!id || !dossier || items.length === 0 || !/^[a-z0-9-]+$/.test(id)) {
  console.error('Usage : node scripts/photos-vehicule.mjs <id> "<dossier>" <fichier>=<nom>[@x,y,l,h;…] …');
  process.exit(1);
}

const sources = (await readdir(dossier)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const out = path.join("public", "vehicules", id);
await mkdir(out, { recursive: true });

for (const item of items) {
  const m = item.match(/^(.+?)=([a-z0-9-]+)(?:@([\d,;]+))?$/);
  if (!m) throw new Error(`Argument illisible : ${item}`);
  const [, debut, nom, zones] = m;
  const trouves = sources.filter((f) => f.startsWith(debut));
  if (trouves.length !== 1) throw new Error(`${trouves.length} fichier(s) pour « ${debut} » dans ${dossier}`);

  // rotate() applique l'orientation EXIF ; les métadonnées (dont le GPS) ne sont pas conservées
  const base = await sharp(path.join(dossier, trouves[0])).rotate().png().toBuffer();
  const { width: W, height: H } = await sharp(base).metadata();
  const flous = [];
  for (const z of zones ? zones.split(";") : []) {
    const [left, top, l, h] = z.split(",").map(Number);
    const width = Math.min(l, W - left);
    const height = Math.min(h, H - top);
    // Réduit à quelques pixels puis ré-agrandi : la plaque n'est pas récupérable
    const mini = await sharp(base).extract({ left, top, width, height }).resize(3, 2, { fit: "fill" }).png().toBuffer();
    flous.push({ input: await sharp(mini).resize(width, height, { fit: "fill", kernel: "cubic" }).png().toBuffer(), left, top });
  }
  const fini = await sharp(base).composite(flous).png().toBuffer();
  const info = await sharp(fini).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(out, `${nom}.webp`));
  console.log(`${id}/${nom}.webp ${info.width}x${info.height} ${Math.round(info.size / 1024)} Ko`);
}
