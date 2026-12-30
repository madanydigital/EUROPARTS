import { services } from "@/data/services";

/** Bandeau défilant des activités, chacune avec son pictogramme (décoratif : les services sont listés en clair plus bas). */
export function Ticker() {
  const row = (
    <ul className="flex shrink-0 items-center">
      {services.map(({ title, icon: Icon }) => (
        <li key={title} className="flex items-center gap-3 px-6 sm:px-7">
          <Icon className="size-5 shrink-0 text-or sm:size-6" strokeWidth={1.75} />
          <span className="font-wide text-sm uppercase whitespace-nowrap text-white sm:text-base">{title}</span>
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
