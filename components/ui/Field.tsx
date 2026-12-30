import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

const inputBase =
  "block w-full rounded-lg border bg-white px-4 py-3 text-base text-anthracite placeholder:text-muted/80 transition-[border-color,box-shadow] duration-200 focus:border-europe focus:ring-[3px] focus:ring-europe/25 focus-visible:outline-none";

export function inputClass(error?: string) {
  return `${inputBase} ${error ? "border-rouge" : "border-ligne hover:border-europe/50"}`;
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rouge">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}

/** Champ de formulaire : étiquette, aide et message d'erreur. */
export function Field({
  id,
  label,
  required,
  optionalNote,
  error,
  hint,
  children,
  className = "",
}: {
  id: string;
  label: string;
  required?: boolean;
  optionalNote?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-1.5 font-semibold text-nuit">
        {label}
        {required ? (
          <span aria-hidden className="text-rouge">
            *
          </span>
        ) : (
          <span className="text-sm font-normal text-muted">{optionalNote ?? "(facultatif)"}</span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldError id={id}>{error}</FieldError>
    </div>
  );
}

export const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
