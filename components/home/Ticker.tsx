import { services } from "@/data/services";

/** Bandeau défilant des activités (décoratif : les services sont listés en clair plus bas). */
export function Ticker() {
  const items = services.map((s) => s.title);
  const row = (
    <ul className="flex shrink-0 items-center">
      {items.map((t) => (
        <li key={t} className="flex items-center">
          <span className="px-6 font-wide text-sm uppercase whitespace-nowrap text-white sm:text-base">{t}</span>
          <span className="checker size-3 shrink-0" style={{ ["--ck-size" as string]: "6px" }} />
        </li>
      ))}
    </ul>
  );
  return (
    <div aria-hidden className="marquee overflow-hidden bg-encre py-4">
      <div className="marquee-track flex w-max" style={{ ["--marquee-duration" as string]: "48s" }}>
        {row}
        {row}
      </div>
    </div>
  );
}
