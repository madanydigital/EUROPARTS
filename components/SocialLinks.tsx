import { Store } from "lucide-react";
import { site } from "@/data/site";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/icons/Social";
import { Missing, showMarkers } from "@/components/ui/Marker";

const items = [
  { key: "instagram", label: "Instagram", href: site.social.instagram, Icon: InstagramIcon },
  { key: "youtube", label: "YouTube", href: site.social.youtube, Icon: YoutubeIcon },
  { key: "leboncoin", label: "Boutique Leboncoin", href: site.social.leboncoin, Icon: Store },
  { key: "facebook", label: "Facebook", href: site.social.facebook, Icon: FacebookIcon },
] as const;

/** Variante compacte (icônes) pour le pied de page, ou détaillée (cartes) pour la page Contact. */
export function SocialLinks({ variant = "icons", tone = "light" }: { variant?: "icons" | "cards"; tone?: "light" | "dark" }) {
  // Hors phase de test, les réseaux sans lien ne sont pas affichés
  const list = showMarkers ? items : items.filter((i) => i.href);
  if (variant === "cards") {
    return (
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map(({ key, label, href, Icon }) => (
          <li key={key}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-lg border border-ligne bg-white p-4 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-europe"
              >
                <span className="flex size-12 items-center justify-center rounded-md bg-europe-50 text-europe transition-colors group-hover:bg-europe group-hover:text-white">
                  <Icon className="size-6" />
                </span>
                <span>
                  <span className="block font-wide text-base uppercase text-encre">{label}</span>
                  <span className="block text-sm text-muted">{new URL(href).hostname.replace("www.", "")}</span>
                </span>
                <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
              </a>
            ) : (
              <div className="flex items-center gap-4 rounded-lg border border-dashed border-ligne bg-white p-4">
                <span className="flex size-12 items-center justify-center rounded-md bg-beton text-muted">
                  <Icon className="size-6" />
                </span>
                <span>
                  <span className="block font-wide text-base uppercase text-encre">{label}</span>
                  <Missing>lien de la page {label}</Missing>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    );
  }

  const dark = tone === "dark";
  return (
    <ul className="flex flex-wrap items-center gap-2">
      {list.map(({ key, label, href, Icon }) =>
        href ? (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (nouvel onglet)`}
              title={label}
              className={`flex size-11 items-center justify-center rounded-lg transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5 ${
                dark ? "bg-white/10 text-white hover:bg-white hover:text-nuit" : "bg-europe-50 text-europe hover:bg-europe hover:text-white"
              }`}
            >
              <Icon className="size-5" />
            </a>
          </li>
        ) : (
          <li key={key} className="text-sm">
            <Missing>lien {label}</Missing>
          </li>
        ),
      )}
    </ul>
  );
}
