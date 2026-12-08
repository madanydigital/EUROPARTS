import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";

/** Bouton d'appel fixe en bas de l'écran, sur mobile uniquement. */
export function MobileCallBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ligne bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="flex gap-3">
        <a href={telHref} className={buttonClasses("primary", "lg", "flex-1")}>
          <Phone aria-hidden className="size-5" strokeWidth={2.2} />
          Appeler le garage
        </a>
        <Link
          href="/contact#formulaire"
          className={buttonClasses("outline", "lg", "aspect-square !px-0")}
          aria-label="Écrire au garage"
        >
          <Mail aria-hidden className="size-5" strokeWidth={2.2} />
        </Link>
      </div>
    </div>
  );
}
