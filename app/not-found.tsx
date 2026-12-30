import { SiteShell } from "@/components/layout/SiteShell";
import { PageNotFound } from "@/components/PageNotFound";

/** Adresse inconnue : hors du groupe (site), la page apporte donc son habillage. */
export default function NotFound() {
  return (
    <SiteShell>
      <PageNotFound />
    </SiteShell>
  );
}
