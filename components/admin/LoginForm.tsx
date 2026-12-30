"use client";

import { useActionState, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { connecter } from "@/app/admin/actions";
import { buttonClasses } from "@/components/ui/Button";
import { Field, inputClass } from "@/components/ui/Field";

export function LoginForm() {
  const [etat, action, enCours] = useActionState(connecter, {});
  const [visible, setVisible] = useState(false);
  return (
    <form action={action} className="mt-7 space-y-5">
      <Field id="email" label="Adresse e-mail" required>
        <input id="email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={etat.email} className={inputClass()} />
      </Field>
      <Field id="motdepasse" label="Mot de passe" required>
        <div className="relative">
          <input
            id="motdepasse"
            name="motdepasse"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            required
            className={`${inputClass()} pr-28`}
          />
          <button type="button" onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 px-4 text-sm font-semibold text-europe underline-offset-4 hover:underline">
            {visible ? "Masquer" : "Afficher"}
            <span className="sr-only"> le mot de passe</span>
          </button>
        </div>
      </Field>
      {etat.erreur && (
        <p role="alert" className="rounded-lg border border-rouge/40 bg-rouge/5 p-4 font-semibold text-rouge">
          {etat.erreur}
        </p>
      )}
      <button type="submit" disabled={enCours} className={buttonClasses("primary", "lg", "w-full")}>
        {enCours && <LoaderCircle aria-hidden className="size-5 animate-spin" />}
        {enCours ? "Connexion en cours" : "Se connecter"}
      </button>
    </form>
  );
}
