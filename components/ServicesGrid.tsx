import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/data/services";

/** Grille de services : pictogramme + titre, sans paragraphe. 2 colonnes mobile, 3 tablette, 4 ordinateur. */
export function ServicesGrid({ limit }: { limit?: number }) {
  const list = typeof limit === "number" ? services.slice(0, limit) : services;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {list.map(({ title, icon: Icon, href }) => (
        <li key={title} className="reveal">
          <Link
            href={href}
            className="group relative flex h-full min-h-36 flex-col justify-between gap-5 rounded-lg border border-ligne bg-white p-4 transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-soft)] hover:-translate-y-1 hover:border-europe hover:shadow-[0_14px_30px_-20px_rgb(15_47_95/0.5)] sm:min-h-44 sm:p-6"
          >
            <span className="flex size-12 items-center justify-center rounded-md bg-europe-50 text-europe transition-colors duration-300 group-hover:bg-europe group-hover:text-white sm:size-14">
              <Icon aria-hidden className="size-6 sm:size-7" strokeWidth={1.75} />
            </span>
            <span className="pr-5 font-display text-lg font-semibold leading-tight text-nuit sm:text-[1.35rem]">
              {title}
            </span>
            <ArrowUpRight
              aria-hidden
              className="absolute top-4 right-4 size-5 text-europe opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
