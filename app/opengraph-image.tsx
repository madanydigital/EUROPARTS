import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Europarts France : véhicules d'occasion garantis et pièces auto à Saint-Quentin-Fallavier";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Image de partage (Facebook, WhatsApp, etc.), générée à partir du logo et des couleurs de la marque. */
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/logo-europarts.jpeg"));
  const logoSrc = `data:image/jpeg;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0f2f5f" }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 80px", gap: 56 }}>
          <div style={{ display: "flex", background: "#fff", borderRadius: 24, padding: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={200} height={200} alt="" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", color: "#fff" }}>
            <div style={{ fontSize: 30, letterSpacing: 6, textTransform: "uppercase", opacity: 0.8 }}>
              Saint-Quentin-Fallavier · depuis 2004
            </div>
            <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.02, marginTop: 16, maxWidth: 760 }}>
              Véhicules d&apos;occasion garantis et pièces auto
            </div>
          </div>
        </div>
        {/* Bande damier, rappel des drapeaux du logo */}
        <div style={{ display: "flex", height: 40 }}>
          {Array.from({ length: 60 }, (_, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", width: 20 }}>
              <div style={{ height: 20, background: i % 2 ? "#fff" : "#111418" }} />
              <div style={{ height: 20, background: i % 2 ? "#111418" : "#fff" }} />
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
