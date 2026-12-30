/**
 * Projet Supabase d'Europarts : véhicules, photos et comptes administrateurs.
 * La clé est la clé publique : elle ne donne accès qu'à ce que les règles de
 * supabase/installation.sql autorisent. Aucune clé secrète n'est utilisée.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://azjurezgulrhaxkerlhd.supabase.co";
export const supabaseCle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_0bt58cziSKS5zmOGl_aFFg_0BzmPRpg";

/** Photo du site (/vehicules/...) ou fichier déposé depuis l'espace administrateur. */
export const adressePhoto = (p: string) => (p.startsWith("/") ? p : `${supabaseUrl}/storage/v1/object/public/vehicules/${p}`);

/** Connexion administrateur : envoyée seulement à /admin, illisible par les scripts de la page. */
export const optionsCookies = {
  path: "/admin",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;
