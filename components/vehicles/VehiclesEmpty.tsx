import { Phone, Store } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";
import { site } from "@/data/site";

export const EMPTY_STOCK_MESSAGE =
  "Notre stock est mis à jour en continu. Consultez nos annonces en cours sur Leboncoin ou appelez-nous.";

/** État vide du stock : message + Leboncoin + appel. */
export function VehiclesEmpty({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`reveal rounded-xl border border-ligne bg-white text-center ${
        compact ? "p-6 sm:p-8" : "p-8 shadow-[0_30px_60px_-45px_rgb(15_47_95/0.5)] sm:p-12"
      }`}
    >
      <p className={`mx-auto max-w-xl text-pretty font-medium text-nuit ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
        {EMPTY_STOCK_MESSAGE}
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href={site.social.leboncoin} icon={Store}>
          Nos annonces Leboncoin
        </ButtonLink>
        <ButtonLink href={telHref} variant="outline" icon={Phone}>
          Nous appeler
        </ButtonLink>
      </div>
    </div>
  );
}
