import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";

/**
 * Grille de services : pictogramme + titre, sans paragraphe.
 * Au survol, le bleu monte comme une jauge et un petit drapeau à damier apparaît.
 * 2 colonnes mobile, 3 tablette, 4 ordinateur.
 */
export function ServicesGrid({ limit }: { limit?: number }) {
  const list = typeof limit === "number" ? services.slice(0, limit) : services;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {list.map(({ title, icon: Icon, href }, i) => (
        <li key={title} className="reveal">
          <Link
            href={href}
            data-spotlight
            className="group relative isolate flex h-full min-h-40 flex-col justify-between gap-6 overflow-hidden rounded-xl bg-white p-4 ring-1 ring-ligne transition-[box-shadow,transform] duration-500 ease-[var(--ease-soft)] before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-europe before:transition-transform before:duration-500 before:ease-[var(--ease-snap)] hover:-translate-y-1 hover:shadow-[0_24px_40px_-26px_rgb(31_95_191/0.7)] hover:before:scale-y-100 sm:min-h-48 sm:p-6"
          >
            <span aria-hidden className="spotlight -z-10" style={{ ["--spot-color" as string]: "rgb(255 255 255 / 0.22)" }} />
            <div className="flex items-start justify-between">
              <span className="flex size-12 items-center justify-center rounded-lg bg-europe-50 text-europe transition-[background-color,color,transform] duration-500 group-hover:-rotate-6 group-hover:bg-white group-hover:text-europe sm:size-14">
                <Icon aria-hidden className="size-6 sm:size-7" strokeWidth={1.6} />
              </span>
              <span aria-hidden className="font-mono text-xs text-muted transition-colors duration-300 group-hover:text-or">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <span className="pr-4 text-[1.02rem] font-semibold leading-snug text-encre transition-colors duration-300 group-hover:text-white sm:text-lg">
              {title}
            </span>
            <span
              aria-hidden
              className="checker absolute right-4 bottom-4 size-4 scale-0 transition-transform delay-100 duration-300 group-hover:scale-100"
              style={{ ["--ck-size" as string]: "8px" }}
            />
            <ArrowUpRight
              aria-hidden
              className="absolute right-3.5 bottom-3.5 size-5 text-muted transition-opacity duration-200 group-hover:opacity-0"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
