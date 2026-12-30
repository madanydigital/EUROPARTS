import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ButtonVariant = "primary" | "outline" | "outline-light" | "soft" | "dark" | "danger";
type Size = "md" | "lg";

/* Le fond « remplit » le bouton au survol par le bas, comme une jauge. */
const base =
  "group/btn relative isolate inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-md font-wide uppercase tracking-[0.02em] transition-[color,border-color,transform] duration-300 ease-[var(--ease-soft)] before:absolute before:inset-0 before:-z-10 before:translate-y-[101%] before:transition-transform before:duration-300 before:ease-[var(--ease-snap)] hover:before:translate-y-0 active:translate-y-px disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  // Or laurier : actions principales, toujours avec texte encre (jamais blanc).
  primary:
    "bg-or text-encre before:bg-or-400 after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:-z-10 after:w-1/2 after:-translate-x-full after:skew-x-[-20deg] after:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.6),transparent)] hover:after:translate-x-[260%] hover:after:transition-transform hover:after:duration-700",
  outline: "border-2 border-europe text-europe hover:text-white before:bg-europe",
  "outline-light": "border-2 border-white/70 text-white hover:border-white hover:text-nuit before:bg-white",
  soft: "bg-europe-50 text-europe before:bg-europe-100",
  dark: "bg-encre text-white before:bg-nuit",
  danger: "bg-rouge text-white before:bg-encre",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-5 py-2 text-[0.9rem]",
  lg: "min-h-14 px-7 py-3 text-[0.98rem]",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: Size = "md", className = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

type Props = {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: Size;
  icon?: LucideIcon;
  /** Icône après le texte, qui glisse au survol */
  trailingIcon?: LucideIcon;
  className?: string;
} & Omit<ComponentPropsWithoutRef<"a">, "href" | "children" | "className">;

/** Lien stylé en bouton. Interne -> next/link ; tel:, mailto:, externe -> <a>. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  trailingIcon: Trailing,
  className = "",
  ...rest
}: Props) {
  const classes = buttonClasses(variant, size, className);
  const content = (
    <>
      {Icon && <Icon aria-hidden className="size-5 shrink-0" strokeWidth={2.2} />}
      <span>{children}</span>
      {Trailing && (
        <Trailing
          aria-hidden
          className="size-5 shrink-0 transition-transform duration-300 group-hover/btn:translate-x-1"
          strokeWidth={2.2}
        />
      )}
    </>
  );

  const isInternal = href.startsWith("/") && !href.startsWith("//");
  if (isInternal) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  const isExternal = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={classes}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {content}
      {isExternal && <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>}
    </a>
  );
}
