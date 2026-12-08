"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Phone, RotateCcw, Send, X } from "lucide-react";
import { requestTypes, type RequestType } from "@/data/contact";
import {
  emptyContact,
  fieldOrder,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactInput,
} from "@/lib/contact-validation";
import { buttonClasses } from "@/components/ui/Button";
import { telHref } from "@/components/contact-bits";

type Status = "idle" | "sending" | "success" | "error";

const inputBase =
  "block w-full rounded-lg border bg-white px-4 py-3 text-base text-anthracite placeholder:text-muted/80 transition-[border-color,box-shadow] duration-200 focus:border-europe focus:ring-[3px] focus:ring-europe/25 focus-visible:outline-none";

function inputClass(error?: string) {
  return `${inputBase} ${error ? "border-rouge" : "border-ligne hover:border-europe/50"}`;
}

function Field({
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
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rouge">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function ContactForm({
  initialType,
  vehicleLabel,
}: {
  initialType?: RequestType;
  vehicleLabel?: string;
}) {
  const uid = useId();
  const fid = (f: ContactField, type = values.type) =>
    f === "immatriculation" ? `${uid}-immat-${type || "x"}` : f === "type" ? `${uid}-type-0` : `${uid}-${f}`;

  const [values, setValues] = useState<ContactInput>(() => ({
    ...emptyContact,
    type: initialType ?? "",
    vehicule: vehicleLabel ?? "",
    message: vehicleLabel
      ? initialType === "essai"
        ? `Bonjour, je souhaite essayer ce véhicule : ${vehicleLabel}. Merci de me recontacter pour convenir d'un rendez-vous.`
        : `Bonjour, je suis intéressé(e) par ce véhicule : ${vehicleLabel}.`
      : "",
  }));
  const [errors, setErrors] = useState<ContactErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "error") summaryRef.current?.focus();
  }, [status]);

  function update<K extends ContactField>(key: K, value: ContactInput[K]) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (attempted) setErrors(validateContact(next));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setAttempted(true);
    setServerMessage(null);

    const errs = validateContact(values);
    setErrors(errs);
    const first = fieldOrder.find((f) => errs[f]);
    if (first) {
      document.getElementById(fid(first))?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot.current?.value ?? "" }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: ContactErrors; message?: string };
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setServerMessage(json.message ?? "L'envoi n'a pas abouti. Réessayez ou appelez-nous directement.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setServerMessage("Connexion impossible. Vérifiez votre réseau, réessayez ou appelez-nous directement.");
      setStatus("error");
    }
  }

  function reset() {
    setValues(emptyContact);
    setErrors({});
    setAttempted(false);
    setServerMessage(null);
    setStatus("idle");
  }

  /* --- Confirmation ------------------------------------------------------ */
  if (status === "success") {
    return (
      <div role="status" className="fade-in rounded-lg border border-ligne bg-white p-8 text-center sm:p-12">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-europe-50 text-europe">
          <CircleCheck aria-hidden className="size-9" strokeWidth={1.75} />
        </span>
        <h3
          ref={successRef}
          tabIndex={-1}
          className="mt-6 font-display text-3xl font-bold uppercase leading-tight text-nuit focus:outline-none"
        >
          Merci, votre demande est bien envoyée
        </h3>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Nous revenons vers vous dès que possible, par téléphone ou par e-mail. Pour une réponse immédiate, appelez-nous
          aux heures d&apos;ouverture.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={telHref} className={buttonClasses("primary", "md")}>
            <Phone aria-hidden className="size-5" />
            Nous appeler
          </a>
          <button type="button" onClick={reset} className={buttonClasses("outline", "md")}>
            <RotateCcw aria-hidden className="size-5" />
            Nouvelle demande
          </button>
        </div>
      </div>
    );
  }

  const errorList = fieldOrder.filter((f) => errors[f]);
  const showReprise = values.type === "reprise";
  const showPiece = values.type === "piece";

  /* --- Formulaire -------------------------------------------------------- */
  return (
    <form noValidate onSubmit={onSubmit} className="space-y-6" aria-describedby={`${uid}-required`}>
      <p id={`${uid}-required`} className="text-sm text-muted">
        Les champs marqués d&apos;un <span className="text-rouge">*</span> sont obligatoires.
      </p>

      {(status === "error" || (attempted && errorList.length > 0)) && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-lg border border-rouge/40 bg-rouge/5 p-4 text-sm focus:outline-none"
        >
          {serverMessage && <p className="font-semibold text-rouge">{serverMessage}</p>}
          {errorList.length > 0 && (
            <>
              <p className="font-semibold text-rouge">
                {errorList.length === 1 ? "Un champ est à corriger :" : `${errorList.length} champs sont à corriger :`}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-anthracite">
                {errorList.map((f) => (
                  <li key={f}>
                    <a href={`#${fid(f)}`} className="underline underline-offset-2 hover:text-europe">
                      {errors[f]}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={fid("nom")} label="Nom" required error={errors.nom}>
          <input
            id={fid("nom")}
            name="nom"
            type="text"
            autoComplete="name"
            value={values.nom}
            onChange={(e) => update("nom", e.target.value)}
            aria-invalid={!!errors.nom}
            aria-describedby={describedBy(fid("nom"), errors.nom)}
            aria-required
            className={inputClass(errors.nom)}
          />
        </Field>
        <Field id={fid("telephone")} label="Téléphone" required error={errors.telephone}>
          <input
            id={fid("telephone")}
            name="telephone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="06 12 34 56 78"
            value={values.telephone}
            onChange={(e) => update("telephone", e.target.value)}
            aria-invalid={!!errors.telephone}
            aria-describedby={describedBy(fid("telephone"), errors.telephone)}
            aria-required
            className={inputClass(errors.telephone)}
          />
        </Field>
      </div>

      <Field id={fid("email")} label="E-mail" error={errors.email}>
        <input
          id={fid("email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          aria-invalid={!!errors.email}
          aria-describedby={describedBy(fid("email"), errors.email)}
          className={inputClass(errors.email)}
        />
      </Field>

      {/* Type de demande : boutons radio stylés */}
      <fieldset aria-describedby={errors.type ? `${uid}-type-error` : undefined}>
        <legend className="mb-2 flex items-baseline gap-1.5 font-semibold text-nuit">
          Type de demande
          <span aria-hidden className="text-rouge">
            *
          </span>
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {requestTypes.map((t, i) => (
            <label key={t.value} className="group relative cursor-pointer">
              <input
                id={`${uid}-type-${i}`}
                type="radio"
                name="type"
                value={t.value}
                checked={values.type === t.value}
                onChange={() => update("type", t.value)}
                className="peer sr-only"
              />
              <span
                className={`flex h-full min-h-12 items-center gap-2.5 rounded-lg border bg-white px-3 py-2.5 text-[0.95rem] leading-tight font-medium transition-[border-color,background-color,color,box-shadow] duration-200 peer-checked:border-europe peer-checked:bg-europe-50 peer-checked:text-europe peer-focus-visible:ring-[3px] peer-focus-visible:ring-europe/40 hover:border-europe/60 ${
                  errors.type ? "border-rouge" : "border-ligne"
                }`}
              >
                <span
                  aria-hidden
                  className="flex size-4.5 shrink-0 items-center justify-center rounded-full border-2 border-ligne transition-colors group-has-[:checked]:border-europe"
                >
                  <span className="size-2 scale-0 rounded-full bg-europe transition-transform duration-200 group-has-[:checked]:scale-100" />
                </span>
                {t.label}
              </span>
            </label>
          ))}
        </div>
        {errors.type && (
          <p id={`${uid}-type-error`} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rouge">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {errors.type}
          </p>
        )}
      </fieldset>

      {/* Champs supplémentaires : Reprise */}
      <div className="collapse-grid" data-open={showReprise}>
        <div inert={!showReprise}>
          <div className="grid gap-5 rounded-lg border border-europe-100 bg-europe-50/60 p-4 sm:grid-cols-2 sm:p-5">
            <p className="font-display text-lg font-bold uppercase text-nuit sm:col-span-2">Votre véhicule à reprendre</p>
            <Field id={fid("immatriculation", "reprise")} label="Immatriculation" required error={showReprise ? errors.immatriculation : undefined}>
              <input
                id={fid("immatriculation", "reprise")}
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="AB-123-CD"
                value={values.immatriculation}
                onChange={(e) => update("immatriculation", e.target.value.toUpperCase())}
                aria-invalid={showReprise && !!errors.immatriculation}
                aria-describedby={describedBy(fid("immatriculation", "reprise"), showReprise ? errors.immatriculation : undefined)}
                className={inputClass(showReprise ? errors.immatriculation : undefined)}
              />
            </Field>
            <Field id={fid("kilometrage")} label="Kilométrage" required error={errors.kilometrage}>
              <input
                id={fid("kilometrage")}
                type="text"
                inputMode="numeric"
                placeholder="85000"
                value={values.kilometrage}
                onChange={(e) => update("kilometrage", e.target.value)}
                aria-invalid={!!errors.kilometrage}
                aria-describedby={describedBy(fid("kilometrage"), errors.kilometrage)}
                className={inputClass(errors.kilometrage)}
              />
            </Field>
          </div>
        </div>
      </div>

      {/* Champs supplémentaires : Pièce détachée */}
      <div className="collapse-grid" data-open={showPiece}>
        <div inert={!showPiece}>
          <div className="grid gap-5 rounded-lg border border-europe-100 bg-europe-50/60 p-4 sm:grid-cols-2 sm:p-5">
            <p className="font-display text-lg font-bold uppercase text-nuit sm:col-span-2">La pièce recherchée</p>
            <Field
              id={fid("immatriculation", "piece")}
              label="Immatriculation"
              optionalNote="(recommandée)"
              hint="Elle nous permet d'identifier la pièce exacte."
              error={showPiece ? errors.immatriculation : undefined}
              className="sm:col-span-2"
            >
              <input
                id={fid("immatriculation", "piece")}
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                placeholder="AB-123-CD"
                value={values.immatriculation}
                onChange={(e) => update("immatriculation", e.target.value.toUpperCase())}
                aria-invalid={showPiece && !!errors.immatriculation}
                aria-describedby={describedBy(
                  fid("immatriculation", "piece"),
                  showPiece ? errors.immatriculation : undefined,
                  "hint",
                )}
                className={inputClass(showPiece ? errors.immatriculation : undefined)}
              />
            </Field>
            <Field id={fid("marque")} label="Marque" required error={errors.marque}>
              <input
                id={fid("marque")}
                type="text"
                value={values.marque}
                onChange={(e) => update("marque", e.target.value)}
                aria-invalid={!!errors.marque}
                aria-describedby={describedBy(fid("marque"), errors.marque)}
                className={inputClass(errors.marque)}
              />
            </Field>
            <Field id={fid("modele")} label="Modèle" required error={errors.modele}>
              <input
                id={fid("modele")}
                type="text"
                value={values.modele}
                onChange={(e) => update("modele", e.target.value)}
                aria-invalid={!!errors.modele}
                aria-describedby={describedBy(fid("modele"), errors.modele)}
                className={inputClass(errors.modele)}
              />
            </Field>
            <Field id={fid("piece")} label="Pièce recherchée" required error={errors.piece} className="sm:col-span-2">
              <input
                id={fid("piece")}
                type="text"
                placeholder="Ex. : alternateur, rétroviseur gauche…"
                value={values.piece}
                onChange={(e) => update("piece", e.target.value)}
                aria-invalid={!!errors.piece}
                aria-describedby={describedBy(fid("piece"), errors.piece)}
                className={inputClass(errors.piece)}
              />
            </Field>
          </div>
        </div>
      </div>

      {values.vehicule && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-europe-100 bg-europe-50 p-4">
          <p className="text-sm">
            <span className="block font-semibold uppercase tracking-[0.12em] text-europe">Véhicule concerné</span>
            <span className="text-nuit">{values.vehicule}</span>
          </p>
          <button
            type="button"
            onClick={() => update("vehicule", "")}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-white hover:text-nuit"
          >
            <X aria-hidden className="size-4" />
            <span className="sr-only">Retirer le véhicule de la demande</span>
          </button>
        </div>
      )}

      <Field id={fid("message")} label="Message" required error={errors.message}>
        <textarea
          id={fid("message")}
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={describedBy(fid("message"), errors.message)}
          aria-required
          className={`${inputClass(errors.message)} min-h-32 resize-y`}
        />
      </Field>

      {/* Piège à robots : invisible pour les humains */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Ne pas remplir
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label className="group flex cursor-pointer items-start gap-3">
          <input
            id={fid("consentement")}
            type="checkbox"
            checked={values.consentement}
            onChange={(e) => update("consentement", e.target.checked)}
            aria-invalid={!!errors.consentement}
            aria-describedby={errors.consentement ? `${fid("consentement")}-error` : undefined}
            className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-europe"
          />
          <span className="text-sm leading-relaxed">
            J&apos;accepte qu&apos;Europarts France utilise ces informations pour répondre à ma demande.{" "}
            <Link href="/confidentialite" className="font-semibold text-europe underline underline-offset-2">
              Politique de confidentialité
            </Link>
            <span aria-hidden className="text-rouge">
              {" "}
              *
            </span>
          </span>
        </label>
        {errors.consentement && (
          <p
            id={`${fid("consentement")}-error`}
            className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rouge"
          >
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {errors.consentement}
          </p>
        )}
      </div>

      <button type="submit" disabled={status === "sending"} className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
        {status === "sending" ? (
          <>
            <LoaderCircle aria-hidden className="size-5 animate-spin" />
            Envoi en cours…
          </>
        ) : (
          <>
            Envoyer ma demande
            <Send aria-hidden className="size-5 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </>
        )}
      </button>
    </form>
  );
}
