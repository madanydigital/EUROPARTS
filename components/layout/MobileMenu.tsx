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

/** Menu burger : <dialog> natif (piège du focus, Échap et retour du focus gérés par le navigateur). */
export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // Fermer le menu à chaque changement de page
  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  const open = () => {
    ref.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-controls="menu-mobile"
        className="inline-flex size-11 items-center justify-center rounded-lg text-nuit transition-colors hover:bg-beton lg:hidden"
      >
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Ouvrir le menu</span>
      </button>

      <dialog
        id="menu-mobile"
        ref={ref}
        aria-label="Menu principal"
        className="mobile-menu bg-white"
        onClose={() => (document.documentElement.style.overflow = "")}
        onClick={(e) => {
          // Clic sur le fond assombri : on ferme
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-ligne px-4 py-3">
            <Logo size={48} />
            <button
              type="button"
              onClick={close}
              className="inline-flex size-11 items-center justify-center rounded-lg text-nuit transition-colors hover:bg-beton"
            >
              <X aria-hidden className="size-6" />
              <span className="sr-only">Fermer le menu</span>
            </button>
          </div>

          <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-4 py-6">
            <ul className="space-y-1">
              {mainNav.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="hero-in" style={{ ["--delay" as string]: `${80 + i * 45}ms` }}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center justify-between rounded-lg px-3 py-3 font-display text-3xl font-bold uppercase tracking-wide transition-colors ${
                        active ? "bg-europe-50 text-europe" : "text-nuit hover:bg-beton"
                      }`}
                    >
                      {item.label}
                      <ArrowRight
                        aria-hidden
                        className="size-6 text-europe opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="space-y-4 border-t border-ligne bg-beton px-4 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <a href={`tel:${site.primaryPhone.e164}`} className={buttonClasses("primary", "lg", "w-full")}>
              <Phone aria-hidden className="size-5" />
              Nous appeler
            </a>
            <div className="text-sm text-muted">
              <p className="font-semibold text-nuit">{site.showroom.label}</p>
              <p>{addressLines(site.showroom).join(", ")}</p>
              <ul className="mt-2">
                {groupHours(site.hours).map((g) => (
                  <li key={g.label}>
                    <span className="font-medium text-anthracite">{g.label} :</span> {g.value}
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
