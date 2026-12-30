import { JsonLd } from "@/components/JsonLd";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileCallBar } from "@/components/layout/MobileCallBar";
import { TestBanner } from "@/components/layout/TestBanner";
import { MotionRuntime } from "@/components/motion/MotionRuntime";
import { showMarkers } from "@/components/ui/Marker";
import { isLive } from "@/lib/seo";
import { lireStock } from "@/lib/stock";

/** Autour des pages publiques : en-tête, pied de page et barre d'appel mobile. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const stock = await lireStock();
  return (
    <div className="flex min-h-dvh flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      {!isLive && showMarkers && <TestBanner />}
      <Header available={stock.length} />
      <main id="contenu" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <MobileCallBar vehicles={stock.map(({ id, marque, modele, prix }) => ({ id, marque, modele, prix }))} />
      <JsonLd />
      <MotionRuntime />
    </div>
  );
}
