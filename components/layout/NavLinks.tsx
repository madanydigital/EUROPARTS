"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { mainNav } from "@/data/navigation";

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

type Box = { left: number; width: number };

/**
 * Navigation ordinateur, façon « panneau de stand » : une pastille sombre
 * bordée d'un liseré à damier glisse sous le lien survolé (ou focalisé), puis
 * revient se poser sur la page en cours. `badges` affiche un compteur
 * (ex. nombre de véhicules disponibles) à côté d'un lien.
 */
export function NavLinks({ badges = {} }: { badges?: Record<string, number> }) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const activeIndex = mainNav.findIndex((item) => isActive(pathname, item.href));
  const [target, setTarget] = useState<number | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const shown = target ?? (activeIndex >= 0 ? activeIndex : null);

  const measure = useCallback(() => {
    const el = shown === null ? null : links.current[shown];
    if (!el) return setBox(null);
    setBox({ left: el.offsetLeft, width: el.offsetWidth });
  }, [shown]);

  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <ul ref={list} className="relative flex items-center gap-0.5" onMouseLeave={() => setTarget(null)}>
      {/* Pastille glissante */}
      <li
        aria-hidden
        className="pointer-events-none absolute top-1/2 h-11 -translate-y-1/2 overflow-hidden rounded-lg bg-encre shadow-[0_10px_24px_-12px_rgb(8_27_58/0.7)] transition-[left,width,opacity] duration-[450ms] ease-[var(--ease-snap)]"
        style={box ? { left: box.left, width: box.width, opacity: 1 } : { left: 0, width: 0, opacity: 0 }}
      >
        <span className="checker flag-run absolute inset-x-0 bottom-0 h-[4px]" style={{ ["--ck-size" as string]: "4px" }} />
      </li>

      {mainNav.map((item, i) => {
        const active = i === activeIndex;
        const lit = i === shown;
        const badge = badges[item.href];
        return (
          // Pas de « relative » ici : la position des liens est mesurée par rapport à la liste
          <li key={item.href}>
            <Link
              ref={(el) => {
                links.current[i] = el;
              }}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onMouseEnter={() => setTarget(i)}
              onFocus={() => setTarget(i)}
              onBlur={() => setTarget(null)}
              className={`relative inline-flex h-11 items-center gap-2 rounded-lg px-3.5 font-wide text-[0.8rem] uppercase tracking-[0.04em] transition-colors duration-300 focus-visible:outline-offset-2 xl:px-4 ${
                lit ? "text-white" : "text-encre"
              }`}
            >
              <span aria-hidden className={`font-mono text-[0.62rem] font-medium transition-colors duration-300 ${lit ? "text-or" : "text-muted"}`}>
                0{i}
              </span>
              {item.label}
              {badge ? (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[0.65rem] font-semibold tabular-nums transition-colors duration-300 ${
                    lit ? "bg-or text-encre" : "bg-europe text-white"
                  }`}
                >
                  {badge}
                  <span className="sr-only"> disponibles</span>
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
