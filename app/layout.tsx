import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { isLive, siteUrl } from "@/lib/seo";
import { InlineScript } from "@/components/motion/InlineScript";
import { motionBoot } from "@/lib/motion-runtime";

// Archivo variable : l'axe de largeur (wdth) donne à la fois les titres étendus
// « livrée de course » et les titres étroits, avec une seule police.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Données techniques : kilométrage, références, numérotation des sections
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const defaultTitle = "Europarts France · Véhicules d'occasion garantis et pièces auto à Saint-Quentin-Fallavier";
const defaultDescription =
  "Véhicules d'occasion garantis, particuliers et utilitaires toutes marques, pièces détachées neuves et d'occasion, mécanique, carrosserie et pneus à Saint-Quentin-Fallavier (38) depuis 2004.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: defaultTitle, template: "%s | Europarts France" },
  description: defaultDescription,
  applicationName: "Europarts France",
  // Phase de test : noindex, nofollow tant que NEXT_PUBLIC_SITE_LIVE !== "true"
  robots: isLive
    ? { index: true, follow: true }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Europarts France",
    title: defaultTitle,
    description: defaultDescription,
    url: "/",
  },
  // apple : écran d'accueil iPhone (app/apple-icon.png). À déclarer ici, car « icons » remplace l'ajout automatique de Next
  icons: { icon: "/logo-europarts.jpeg", apple: { url: "/apple-icon.png", sizes: "180x180", type: "image/png" } },
  // Nom sous l'icône ; capable: false garde l'ouverture normale dans Safari
  appleWebApp: { capable: false, title: "Europarts" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#081b3a",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning : le script d'amorce pose data-motion / data-intro sur <html> avant React
    <html lang="fr" className={`${archivo.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html={`(${motionBoot.toString()})()`} />
      </head>
      <body className="bg-white font-sans text-anthracite antialiased">{children}</body>
    </html>
  );
}
