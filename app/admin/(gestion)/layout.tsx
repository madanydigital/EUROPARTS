import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { deconnecter } from "@/app/admin/actions";
import { Logo } from "@/components/Logo";
import { Container } from "@/components/ui/Container";

const lien = "flex h-12 items-center gap-2 px-2.5 text-[0.95rem] font-semibold text-white/85 transition-colors hover:text-or sm:px-4";

/** Autour des pages réservées à l'administrateur : logo, lien vers le site et déconnexion. */
export default function GestionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-beton">
      <header className="on-dark border-b border-white/10 bg-nuit-950 text-white">
        <Container className="flex h-18 items-center justify-between gap-2">
          <Link href="/admin" aria-label="Mes véhicules" className="flex shrink-0 items-center gap-3 rounded-xl">
            <Logo size={42} onDark preload />
            <span className="font-xwide text-lg uppercase leading-none max-sm:hidden">
              Euro<span className="text-or">parts</span>
            </span>
          </Link>
          <div className="-mr-2.5 flex items-center">
            <Link href="/" target="_blank" prefetch={false} className={lien}>
              <ExternalLink aria-hidden className="size-4.5" />
              Voir le site
              <span className="sr-only"> (nouvel onglet)</span>
            </Link>
            <form action={deconnecter}>
              <button type="submit" className={lien}>
                <LogOut aria-hidden className="size-4.5" />
                Déconnexion
              </button>
            </form>
          </div>
        </Container>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
