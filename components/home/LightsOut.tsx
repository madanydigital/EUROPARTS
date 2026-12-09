import { site } from "@/data/site";

/**
 * Intro « feux de départ » de l'accueil : cinq feux rouges s'allument un à un,
 * s'éteignent, et le rideau se lève sur la page avec un drapeau à damier.
 * 100 % CSS (voir .lights-out dans globals.css), ~2 s, une fois par session,
 * jamais avec prefers-reduced-motion. Les clics traversent le rideau.
 */
export function LightsOut() {
  return (
    <div aria-hidden className="lights-out">
      <div className="flex flex-col items-center gap-7 px-4">
        {/* Portique : cinq colonnes de deux feux, seul le feu du bas s'allume */}
        <div className="flex gap-2.5 rounded-xl bg-encre p-3 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/10 sm:gap-4 sm:p-4">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-lg bg-black/60 p-1.5 sm:gap-3 sm:p-2">
              <span className="block size-7 rounded-full bg-[#1a0a0c] sm:size-11" />
              <span className="lo-light block size-7 rounded-full sm:size-11" style={{ ["--li" as string]: i }} />
            </div>
          ))}
        </div>
        <p className="lo-caption label-mono flex items-center gap-3 text-white/70">
          <span className="text-or">Europarts France</span>
          <span className="h-px w-6 bg-white/30" />
          Depuis {site.foundingYear}
        </p>
      </div>
    </div>
  );
}
