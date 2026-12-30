import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/Logo";
import { clientSession, estAdministrateur } from "@/lib/admin";

export const metadata: Metadata = { title: "Connexion" };

/** Une base injoignable ne doit pas empêcher d'afficher le formulaire. */
const dejaConnecte = async () => {
  const supabase = await clientSession();
  return estAdministrateur(supabase).catch(() => false);
};

export default async function ConnexionPage() {
  if (await dejaConnecte()) redirect("/admin");
  return (
    <main className="on-dark relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-nuit-950 px-4 py-8 text-white">
      <div aria-hidden className="checker-faint pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center gap-4">
          <Logo size={64} onDark preload />
          <div>
            <p className="font-xwide text-2xl uppercase leading-none">
              Euro<span className="text-or">parts</span>
            </p>
            <p className="label-mono mt-2 text-white/70">Espace administrateur</p>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl bg-white text-anthracite">
          <div aria-hidden className="checker flag-run h-3" style={{ ["--ck-size" as string]: "12px" }} />
          <div className="p-6 sm:p-9">
            <h1 className="font-wide text-3xl uppercase leading-none text-encre">Connexion</h1>
            <p className="mt-3 text-muted">Pour gérer les véhicules du site.</p>
            <LoginForm />
          </div>
        </div>
        <Link href="/" prefetch={false} className="mt-4 inline-flex min-h-12 items-center gap-2 font-semibold text-white/80 transition-colors hover:text-or">
          <ArrowLeft aria-hidden className="size-4" />
          Retour au site
        </Link>
      </div>
    </main>
  );
}
