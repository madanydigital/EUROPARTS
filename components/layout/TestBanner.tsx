import Link from "next/link";
import { site } from "@/data/site";

/** Bandeau visible uniquement tant que NEXT_PUBLIC_SITE_LIVE n'est pas à true. */
export function TestBanner() {
  return (
    <div className="bg-marker px-4 py-2 text-center text-[0.85rem] font-semibold leading-snug text-black">
      Version de test, non publiée. Les éléments surlignés en jaune sont à compléter.
      <span className="hidden md:inline">
        {" "}
        Numéro principal provisoire : {site.primaryPhone.display}
        {!site.primaryPhone.verified && " (à vérifier)"}.
      </span>{" "}
      <Link href="/contact" className="underline underline-offset-2">
        Voir les coordonnées
      </Link>
    </div>
  );
}
