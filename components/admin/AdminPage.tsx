import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/ui/Container";

/** Haut des pages de l'espace administrateur : bandeau bleu nuit et damier, comme les pages du site. */
export function AdminPage({ title, back = false, action, children }: { title: string; back?: boolean; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <div className="on-dark relative overflow-hidden bg-nuit-950 text-white">
        <div aria-hidden className="checker-faint pointer-events-none absolute inset-y-0 right-0 w-2/3 [mask-image:linear-gradient(to_left,#000_10%,transparent)]" />
        <Container className={`relative pb-7 lg:pb-10 ${back ? "pt-2 lg:pt-5" : "pt-7 lg:pt-10"}`}>
          {back && (
            <Link href="/admin" className="label-mono inline-flex min-h-12 items-center gap-2 text-white/80 transition-colors hover:text-or">
              <ArrowLeft aria-hidden className="size-4" />
              Mes véhicules
            </Link>
          )}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="min-w-0 text-balance font-wide text-[min(8.2vw,2.5rem)] uppercase leading-[1.05] [overflow-wrap:anywhere] lg:text-5xl">{title}</h1>
            {action}
          </div>
        </Container>
        <div aria-hidden className="checker flag-run h-3" style={{ ["--ck-size" as string]: "12px" }} />
      </div>
      {children}
    </>
  );
}
