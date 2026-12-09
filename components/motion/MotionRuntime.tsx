"use client";

import { useEffect } from "react";

/**
 * Moteur d'animation du site (sans dépendance), démarré après l'hydratation
 * pour ne jamais modifier le DOM avant React. Voir aussi lib/motion-runtime.ts.
 *
 * - Apparitions : ajoute .is-in sur .reveal, .reveal-ck et [data-reveal] quand
 *   ils entrent à l'écran ; les éléments qui entrent ensemble apparaissent en
 *   cascade (--rd). Les nouveaux éléments (navigation, filtres) sont suivis.
 * - [data-parallax="0.3"] : décalage vertical au défilement, relatif au parent.
 * - [data-spotlight] : halo qui suit la souris (--mx, --my).
 * - [data-magnetic] : le bouton est légèrement attiré par le curseur (--mgx, --mgy).
 * - --scroll sur <html> (0 → 1) : jauge de lecture ; html[data-scrolled] : ombre de l'en-tête.
 */
export function MotionRuntime() {
  useEffect(() => {
    const d = document.documentElement;
    const w = window as Window & { __epMotion?: boolean };
    w.__epMotion = true;

    const cleanups: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(
      target: Window | Document,
      type: K,
      fn: (e: WindowEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, fn as EventListener, opts);
      cleanups.push(() => target.removeEventListener(type, fn as EventListener, opts));
    };

    if (d.getAttribute("data-intro") !== "off") {
      const t = setTimeout(() => d.setAttribute("data-intro", "off"), 2600);
      cleanups.push(() => clearTimeout(t));
    }

    const motion = d.hasAttribute("data-motion");

    /* --- Apparitions ------------------------------------------------------ */
    const SEL = ".reveal, .reveal-ck, [data-reveal]";
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--rd", `${Math.min(n, 6) * 90}ms`);
          el.classList.add("is-in");
          io.unobserve(el);
          n++;
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.12 },
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (motion) io.observe(el);
        else el.classList.add("is-in");
      });
    };
    scan();
    cleanups.push(() => io.disconnect());

    if (!motion) return () => cleanups.forEach((f) => f());

    /* --- Parallaxe et défilement ------------------------------------------ */
    let parallax: HTMLElement[] = [];
    const collect = () => {
      parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    };
    collect();

    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = d.scrollHeight - vh;
      d.style.setProperty("--scroll", max > 0 ? (y / max).toFixed(4) : "0");
      d.toggleAttribute("data-scrolled", y > 8);
      for (const el of parallax) {
        const host = el.parentElement;
        if (!host) continue;
        const r = host.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const f = parseFloat(el.dataset.parallax || "0.3");
        // Décalage nul quand le bloc entre à l'écran (ou au chargement s'il est déjà visible)
        const start = Math.max(0, r.top + y - vh);
        el.style.transform = `translate3d(0, ${((y - start) * f).toFixed(1)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    on(window, "scroll", onScroll, { passive: true });
    on(window, "resize", onScroll, { passive: true });
    update();

    // Navigation côté client, filtres : de nouveaux éléments arrivent
    let pending = false;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        scan();
        collect();
        update();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    cleanups.push(() => mo.disconnect());

    /* --- Pointeur (souris uniquement) ------------------------------------- */
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let magnet: HTMLElement | null = null;
      const release = () => {
        if (!magnet) return;
        magnet.style.removeProperty("--mgx");
        magnet.style.removeProperty("--mgy");
        magnet = null;
      };
      on(
        document,
        "pointermove",
        (e) => {
          const t = e.target instanceof Element ? e.target : null;
          const spot = t?.closest<HTMLElement>("[data-spotlight]");
          if (spot) {
            const r = spot.getBoundingClientRect();
            spot.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
            spot.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
          }
          const m = t?.closest<HTMLElement>("[data-magnetic]") ?? null;
          if (m !== magnet) release();
          if (m) {
            magnet = m;
            const r = m.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            m.style.setProperty("--mgx", `${(dx * 0.2).toFixed(1)}px`);
            m.style.setProperty("--mgy", `${(dy * 0.3).toFixed(1)}px`);
          }
        },
        { passive: true },
      );
      on(document, "pointerleave", release);
      on(window, "blur", release);
    }

    return () => cleanups.forEach((f) => f());
  }, []);

  return null;
}
