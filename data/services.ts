import {
  Car,
  CircleDot,
  Cog,
  FileText,
  Handshake,
  MapPin,
  Paintbrush,
  Repeat,
  ShieldCheck,
  Truck,
  Wallet,
  Wrench,
} from "lucide-react";
import type { Service } from "@/lib/types";

/**
 * Services affichés en cartes (pictogramme + titre, sans paragraphe).
 * L'ordre ici est l'ordre d'affichage. Sur l'accueil, seuls les
 * `HOME_SERVICES_COUNT` premiers sont montrés.
 */
export const services: Service[] = [
  { title: "Vente de véhicules d'occasion", icon: Car, href: "/vehicules" },
  { title: "Véhicules utilitaires", icon: Truck, href: "/vehicules?categorie=utilitaire" },
  { title: "Reprise de votre véhicule", icon: Repeat, href: "/contact?type=reprise#formulaire" },
  { title: "Dépôt-vente", icon: Handshake, href: "/contact?type=autre#formulaire" },
  { title: "Financement", icon: Wallet, href: "/contact?type=achat#formulaire" },
  { title: "Extension de garantie", icon: ShieldCheck, href: "/contact?type=achat#formulaire" },
  { title: "Livraison à domicile", icon: MapPin, href: "/contact?type=achat#formulaire" },
  { title: "Service carte grise", icon: FileText, href: "/contact#carte-grise" },
  { title: "Pièces détachées neuves et d'occasion", icon: Cog, href: "/contact?type=piece#formulaire" },
  { title: "Mécanique et entretien", icon: Wrench, href: "/contact?type=atelier#formulaire" },
  { title: "Carrosserie", icon: Paintbrush, href: "/contact?type=atelier#formulaire" },
  { title: "Pneus", icon: CircleDot, href: "/contact?type=atelier#formulaire" },
];

export const HOME_SERVICES_COUNT = 8;
