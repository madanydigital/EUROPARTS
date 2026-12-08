"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/data/navigation";

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item, i) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group relative inline-flex h-12 items-center gap-1.5 px-3 font-wide text-[0.82rem] uppercase tracking-[0.03em] transition-colors xl:px-4 ${
                active ? "text-europe" : "text-encre hover:text-europe"
              }`}
            >
              <span aria-hidden className={`font-mono text-[0.62rem] font-medium ${active ? "text-europe" : "text-muted"}`}>
                0{i}
              </span>
              {item.label}
              {/* Soulignement en damier qui se déroule au survol */}
              <span
                aria-hidden
                className={`checker absolute inset-x-3 bottom-1.5 h-[5px] origin-left transition-transform duration-300 ease-[var(--ease-snap)] xl:inset-x-4 ${
                  active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
                style={{ ["--ck-size" as string]: "5px" }}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
