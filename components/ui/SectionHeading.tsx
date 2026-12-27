import type { ReactNode } from "react";
import { SplitWords } from "@/components/motion/SplitWords";

type Tone = "light" | "dark";

/** Petit drapeau à damier 2 × 2, signature graphique des étiquettes. */
export function FlagMark({ className = "", tone = "light" }: { className?: string; tone?: Tone }) {
  const a = tone === "dark" ? "#ffffff" : "var(--color-encre)";
  return (
    <svg aria-hidden viewBox="0 0 10 10" className={`size-2.5 shrink-0 ${className}`}>
      <rect width="5" height="5" fill={a} />
      <rect x="5" y="5" width="5" height="5" fill={a} />
      <rect x="5" width="5" height="5" fill="none" />
    </svg>
  );
}

/** Étiquette de section façon programme de course : « 02 — Nos services ». */
export function Eyebrow({ children, index, tone = "light" }: { children: ReactNode; index?: string; tone?: Tone }) {
  return (
    <p className={`label-mono flex items-center gap-3 ${tone === "dark" ? "text-white/80" : "text-europe"}`}>
      {index ? (
        <span className={`font-semibold ${tone === "dark" ? "text-or" : "text-encre"}`}>{index}</span>
      ) : (
        <FlagMark tone={tone} />
      )}
      <span aria-hidden className={`eyebrow-line h-px w-8 ${tone === "dark" ? "bg-white/40" : "bg-europe/40"}`} />
      {children}
    </p>
  );
}

type Props = {
  eyebrow?: string;
  index?: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  align?: "left" | "center";
  tone?: Tone;
  as?: "h1" | "h2";
  /** Titre plus petit, pour les colonnes étroites */
  compact?: boolean;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  index,
  title,
  description,
  id,
  align = "left",
  tone = "light",
  as: Tag = "h2",
  compact = false,
  className = "",
}: Props) {
  return (
    <div data-reveal="heading" className={`${align === "center" ? "mx-auto text-center [&_p]:justify-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && (
        <Eyebrow index={index} tone={tone}>
          {eyebrow}
        </Eyebrow>
      )}
      <Tag
        id={id}
        className={`mt-4 text-balance font-wide uppercase leading-[1.05] ${
          compact ? "text-[2rem] sm:text-4xl xl:text-[2.6rem]" : "text-[2.1rem] sm:text-5xl lg:text-[3.6rem]"
        } ${
          tone === "dark" ? "text-white" : "text-encre"
        }`}
      >
        <SplitWords>{title}</SplitWords>
      </Tag>
      {description && (
        <p className={`heading-desc mt-5 max-w-2xl text-pretty text-lg ${tone === "dark" ? "text-white/80" : "text-muted"}`}>
          {description}
        </p>
      )}
    </div>
  );
}
