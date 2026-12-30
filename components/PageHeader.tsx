import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Mascotte, type Pose } from "@/components/Mascotte";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { SplitWords } from "@/components/motion/SplitWords";

type Crumb = { href: string; label: string };

/**
 * En-tête des pages intérieures, façon panneau de stand :
 * numéro de page géant en filigrane, titre étendu qui monte ligne par ligne,
 * fine bande à damier en défilement en bas.
 */
export function PageHeader({
  title,
  eyebrow,
  index,
  intro,
  crumbs = [],
  mascotte,
  children,
}: {
  title: ReactNode;
  eyebrow?: string;
  /** Numéro affiché en filigrane, ex. "02" */
  index?: string;
  intro?: ReactNode;
  crumbs?: Crumb[];
  /** Pose de la mascotte, debout sur la bande à damier */
  mascotte?: Pose;
  children?: ReactNode;
}) {
  const d = (ms: number) => ({ ["--delay" as string]: `${ms}ms` });
  // Nombre de lettres du mot le plus long : la taille du titre s'adapte pour ne jamais le couper (globals.css > .page-title)
  const longestWord = typeof title === "string" ? Math.max(...title.split(/\s+/).map((w) => w.length)) : 10;
  return (
    <section className="on-dark relative overflow-hidden bg-nuit-950 text-white">
      <div aria-hidden className="checker-faint pointer-events-none absolute inset-y-0 right-0 w-2/3 [mask-image:linear-gradient(to_left,#000_10%,transparent)]" />
      {index && (
        <span
          aria-hidden
          data-parallax="0.3"
          className="pointer-events-none absolute -right-4 -bottom-10 font-xwide text-[11rem] leading-none text-transparent select-none [-webkit-text-stroke:1.5px_rgb(255_255_255/0.14)] sm:text-[16rem] lg:-bottom-16 lg:text-[22rem]"
        >
          {index}
        </span>
      )}
      <Container className={`relative py-12 sm:py-16 lg:py-24 ${mascotte ? "max-lg:pb-0 lg:pr-72 xl:pr-96" : ""}`}>
        <nav aria-label="Fil d'Ariane" className="hero-in label-mono mb-8 text-white/70">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-white">
                Accueil
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-2">
                <ChevronRight aria-hidden className="size-3.5 text-white/50" />
                <Link href={c.href} className="hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-2" aria-current="page">
              <ChevronRight aria-hidden className="size-3.5 text-white/50" />
              <span className="text-white">{eyebrow ?? (typeof title === "string" ? title : "")}</span>
            </li>
          </ol>
        </nav>
        {eyebrow && (
          <div className="hero-in" style={d(60)}>
            <Eyebrow index={index} tone="dark">
              {eyebrow}
            </Eyebrow>
          </div>
        )}
        <h1
          className="page-title mt-5 max-w-5xl text-balance font-wide uppercase leading-[1.02]"
          style={{ ["--lw" as string]: longestWord }}
        >
          <SplitWords mode="load" delay={120} step={70}>
            {title}
          </SplitWords>
        </h1>
        {intro && (
          <p className="hero-in mt-6 max-w-2xl text-pretty text-lg text-white/80 sm:text-xl" style={d(220)}>
            {intro}
          </p>
        )}
        {children && (
          <div className="hero-in mt-9" style={d(300)}>
            {children}
          </div>
        )}
        {mascotte && (
          <div className="hero-in mt-6 flex justify-end lg:absolute lg:right-8 lg:bottom-0 lg:mt-0" style={d(380)}>
            <Mascotte pose={mascotte} preload className="h-56 sm:h-72 lg:h-88 xl:h-104" />
          </div>
        )}
      </Container>
      <div aria-hidden className="checker flag-run h-3" style={{ ["--ck-size" as string]: "12px" }} />
    </section>
  );
}
