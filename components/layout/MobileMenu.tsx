"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { mainNav } from "@/data/navigation";
import { site } from "@/data/site";
import { addressLines, groupHours } from "@/lib/format";
import { isActive } from "@/components/layout/NavLinks";
import { buttonClasses } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";

/** Menu burger : <dialog> natif sombre (piège du focus, Échap et retour du focus gérés par le navigateur). */
export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  const open = () => {
    ref.current?.showModal();
    document.documentElement.classList.add("overflow-hidden");
  };
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-controls="menu-mobile"
        className="inline-flex size-12 items-center justify-center rounded-md bg-encre text-white transition-colors hover:bg-nuit lg:hidden"
      >
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Ouvrir le menu</span>
      </button>

      <dialog
        id="menu-mobile"
        ref={ref}
        aria-label="Menu principal"
        className="sheet on-dark bg-nuit-950 text-white"
        onClose={() => document.documentElement.classList.remove("overflow-hidden")}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="relative flex h-full flex-col">
          <div aria-hidden className="checker-faint pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_60%)]" />
          <div className="relative flex items-center justify-between px-5 py-4">
            <Logo size={46} onDark />
            <button
              type="button"
              onClick={close}
              className="inline-flex size-12 items-center justify-center rounded-md bg-white/10 transition-colors hover:bg-white/20"
            >
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer le menu</span>
            </button>
          </div>

          <nav aria-label="Menu principal" className="relative flex-1 overflow-y-auto px-5 py-6">
            <ul>
              {mainNav.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="hero-in border-b border-white/10" style={{ ["--delay" as string]: `${90 + i * 55}ms` }}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-center gap-4 py-4"
                    >
                      <span aria-hidden className={`font-mono text-xs ${active ? "text-or" : "text-white/50"}`}>
                        0{i}
                      </span>
                      <span className={`flex-1 font-wide text-[1.9rem] uppercase leading-none ${active ? "text-or" : "text-white"}`}>
                        {item.label}
                      </span>
                      <ArrowRight
                        aria-hidden
                        className="size-6 text-or opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative space-y-4 border-t border-white/10 px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <a href={`tel:${site.primaryPhone.e164}`} className={buttonClasses("primary", "lg", "w-full")}>
              <Phone aria-hidden className="size-5" />
              Nous appeler
            </a>
            <div className="text-sm text-white/75">
              <p className="label-mono text-white">{site.showroom.label}</p>
              <p className="mt-1">{addressLines(site.showroom).join(", ")}</p>
              <ul className="mt-2 space-y-0.5">
                {groupHours(site.hours).map((g) => (
                  <li key={g.label}>
                    <span className="font-semibold text-white">{g.label} :</span> {g.value}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
