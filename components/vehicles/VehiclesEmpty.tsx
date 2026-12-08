import { Phone, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { FlagMark } from "@/components/ui/SectionHeading";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";

export const EMPTY_STOCK_MESSAGE =
  "Notre stock est mis à jour en continu. Consultez nos annonces en cours sur Leboncoin ou appelez-nous.";

/** Encart « stock » : message + Leboncoin + appel. Sert d'état vide, ou de rappel sous la liste. */
export function VehiclesEmpty({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`reveal on-dark relative overflow-hidden rounded-2xl bg-nuit text-white ${
        compact ? "p-6 sm:p-10" : "p-8 shadow-[0_40px_80px_-50px_rgb(8_27_58/0.8)] sm:p-12"
      }`}
    >
      <div aria-hidden className="checker-faint pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_left,#000,transparent_70%)]" />
      <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="label-mono flex items-center gap-2 text-or">
            <FlagMark tone="dark" /> Stock en mouvement
          </p>
          <p className={`mt-3 text-pretty font-medium ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>{EMPTY_STOCK_MESSAGE}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <ButtonLink href={site.social.leboncoin} icon={Store}>
            Annonces Leboncoin
          </ButtonLink>
          <ButtonLink href={telHref} variant="outline-light" icon={Phone}>
            Nous appeler
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
