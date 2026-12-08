import { site } from "@/data/site";
import { Missing, ToVerify } from "@/components/ui/Marker";
import type { Phone } from "@/lib/types";

/** Numéro cliquable + marqueur [À VÉRIFIER] tant qu'il n'est pas confirmé. */
export function PhoneLink({ phone = site.primaryPhone, className = "" }: { phone?: Phone; className?: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <a
        href={`tel:${phone.e164}`}
        className={`font-semibold underline-offset-4 hover:underline ${className}`}
      >
        {phone.display}
      </a>
      {!phone.verified && <ToVerify />}
    </span>
  );
}

/** E-mail cliquable, ou marqueur [MANQUANT] s'il n'est pas encore renseigné. */
export function EmailLink({ className = "" }: { className?: string }) {
  if (!site.email) return <Missing>adresse e-mail</Missing>;
  return (
    <a href={`mailto:${site.email}`} className={`font-semibold underline-offset-4 hover:underline ${className}`}>
      {site.email}
    </a>
  );
}

export const telHref = `tel:${site.primaryPhone.e164}`;
