import type { ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  id?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
};

export function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <p
      className={`inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] ${
        tone === "dark" ? "text-white/80" : "text-europe"
      }`}
    >
      <span aria-hidden className={`h-0.5 w-7 rounded-full ${tone === "dark" ? "bg-white/60" : "bg-europe"}`} />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = "left",
  tone = "light",
  as: Tag = "h2",
  className = "",
}: Props) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-2xl ${className}`}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <Tag
        id={id}
        className={`mt-3 text-balance font-display text-[2.35rem] font-bold uppercase leading-[0.95] tracking-[-0.005em] sm:text-5xl ${
          tone === "dark" ? "text-white" : "text-nuit"
        }`}
      >
        {title}
      </Tag>
      {description && (
        <p className={`mt-4 text-pretty text-lg ${tone === "dark" ? "text-white/85" : "text-muted"}`}>{description}</p>
      )}
    </div>
  );
}
