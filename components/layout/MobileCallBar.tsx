"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Mail, Phone } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";
import { formatPrice } from "@/lib/format";

/**
 * Barre d'appel fixe en bas de l'écran, sur mobile uniquement.
 * Sur une fiche véhicule, elle rappelle le prix et propose l'essai.
 */
export type CallBarVehicle = { id: string; marque: string; modele: string; prix: number };

export function MobileCallBar({ vehicles }: { vehicles: CallBarVehicle[] }) {
  const pathname = usePathname();
  const match = pathname.match(/^\/vehicules\/([^/]+)$/);
  const vehicle = match ? vehicles.find((v) => v.id === decodeURIComponent(match[1])) : undefined;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ligne bg-white/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      {vehicle ? (
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 pl-1 leading-tight">
            <p className="label-mono truncate text-[0.62rem] text-muted">
              {vehicle.marque} {vehicle.modele}
            </p>
            <p className="font-xwide text-xl tabular-nums text-europe">{formatPrice(vehicle.prix)}</p>
          </div>
          <Link
            href={`/contact?type=essai&vehicule=${encodeURIComponent(vehicle.id)}#formulaire`}
            className={buttonClasses("outline", "md", "aspect-square !px-0")}
            aria-label="Demander un essai de ce véhicule"
          >
            <CalendarCheck aria-hidden className="size-5" />
          </Link>
          <a href={telHref} className={buttonClasses("primary", "md", "!px-4")}>
            <Phone aria-hidden className="size-5" strokeWidth={2.4} />
            Appeler
          </a>
        </div>
      ) : (
        <div className="flex gap-2">
          <a href={telHref} className={buttonClasses("primary", "md", "flex-1")}>
            <Phone aria-hidden className="size-5" strokeWidth={2.4} />
            Appeler le garage
          </a>
          <Link href="/contact#formulaire" className={buttonClasses("outline", "md", "aspect-square !px-0")} aria-label="Écrire au garage">
            <Mail aria-hidden className="size-5" strokeWidth={2.2} />
          </Link>
        </div>
      )}
    </div>
  );
}
