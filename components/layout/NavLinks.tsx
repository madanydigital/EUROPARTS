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
      {mainNav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group relative inline-flex h-11 items-center px-3.5 font-display text-[1.1rem] font-semibold uppercase tracking-[0.05em] transition-colors ${
                active ? "text-europe" : "text-nuit hover:text-europe"
              }`}
            >
              {item.label}
              <span
                aria-hidden
                className={`absolute inset-x-3.5 bottom-1.5 h-0.5 origin-left rounded-full bg-europe transition-transform duration-300 ease-[var(--ease-soft)] ${
                  active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
