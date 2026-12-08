import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/SectionHeading";

type Crumb = { href: string; label: string };

/** En-tête des pages intérieures : fil d'Ariane, titre, introduction. */
export function PageHeader({
  title,
  eyebrow,
  intro,
  crumbs = [],
  children,
}: {
  title: ReactNode;
  eyebrow?: string;
  intro?: ReactNode;
  crumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="on-dark relative overflow-hidden bg-nuit text-white">
      {/* Trame fine, rappel discret des lignes de marquage routier */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:repeating-linear-gradient(115deg,#fff_0_1px,transparent_1px_22px)]"
      />
      <Container className="relative py-12 sm:py-16 lg:py-20">
        <nav aria-label="Fil d'Ariane" className="hero-in mb-6 text-sm text-white/75">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-white hover:underline underline-offset-4">
                Accueil
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <ChevronRight aria-hidden className="size-4 text-white/50" />
                <Link href={c.href} className="hover:text-white hover:underline underline-offset-4">
                  {c.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-1.5" aria-current="page">
              <ChevronRight aria-hidden className="size-4 text-white/50" />
              <span className="text-white">{typeof title === "string" ? title : eyebrow}</span>
            </li>
          </ol>
        </nav>
        {eyebrow && (
          <div className="hero-in" style={{ ["--delay" as string]: "60ms" }}>
            <Eyebrow tone="dark">{eyebrow}</Eyebrow>
          </div>
        )}
        <h1
          className="hero-in mt-3 max-w-4xl text-balance font-display text-[2.75rem] font-bold uppercase leading-[0.92] sm:text-6xl lg:text-7xl"
          style={{ ["--delay" as string]: "120ms" }}
        >
          {title}
        </h1>
        {intro && (
          <p
            className="hero-in mt-5 max-w-2xl text-pretty text-lg text-white/85 sm:text-xl"
            style={{ ["--delay" as string]: "200ms" }}
          >
            {intro}
          </p>
        )}
        {children && (
          <div className="hero-in mt-8" style={{ ["--delay" as string]: "280ms" }}>
            {children}
          </div>
        )}
      </Container>
      <div aria-hidden className="h-1 bg-europe" />
    </section>
  );
}
