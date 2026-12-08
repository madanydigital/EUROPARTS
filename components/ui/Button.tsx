import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ButtonVariant = "primary" | "outline" | "outline-light" | "soft";
type Size = "md" | "lg";

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2.5 rounded-lg font-display font-bold uppercase tracking-[0.04em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[var(--ease-soft)] active:translate-y-px disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  // Or laurier : réservé aux actions principales, toujours avec texte bleu nuit.
  primary: "bg-or text-nuit shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] hover:bg-or-400",
  outline: "border-2 border-europe text-europe hover:bg-europe hover:text-white",
  "outline-light": "border-2 border-white/75 text-white hover:border-white hover:bg-white hover:text-nuit",
  soft: "bg-europe-50 text-europe hover:bg-europe-100",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 py-2 text-[1.05rem]",
  lg: "min-h-13 px-6 py-3 text-lg",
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
  /** Icône après le texte, avec un léger glissement au survol */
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
          className="size-5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-1"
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
