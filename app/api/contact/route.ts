import { requestTypeLabel } from "@/data/contact";
import { DUREE_MIN, normalizeContact, validateContact, type ContactInput } from "@/lib/contact-validation";

/** Domaine vérifié dans Resend. La clé et le destinataire restent dans Vercel : RESEND_API_KEY et CONTACT_EMAIL. */
const EXPEDITEUR = "Europarts France <contact@europartsfrance.fr>";
const ECHEC = "L'envoi n'a pas abouti. Réessayez dans un instant ou appelez-nous directement.";
const refus = (status: number, message: string) => Response.json({ ok: false, message }, { status });

/** Vrai si la demande part bien d'une page du site. */
function vientDuSite(request: Request) {
  const origine = request.headers.get("origin");
  return origine !== null && URL.canParse(origine) && new URL(origine).host === request.headers.get("host");
}

function buildText(d: ContactInput): string {
  const lines: [string, string][] = [
    ["Type de demande", d.type ? requestTypeLabel(d.type) : ""],
    ["Nom", d.nom],
    ["Téléphone", d.telephone],
    ["E-mail", d.email || "(non renseigné)"],
  ];
  if (d.vehicule) lines.push(["Véhicule concerné", d.vehicule]);
  if (d.type === "reprise") lines.push(["Immatriculation", d.immatriculation], ["Kilométrage", d.kilometrage]);
  if (d.type === "piece")
    lines.push(
      ["Immatriculation", d.immatriculation || "(non renseignée)"],
      ["Marque", d.marque],
      ["Modèle", d.modele],
      ["Pièce recherchée", d.piece],
    );
  return [
    "Nouvelle demande depuis le site Europarts France",
    "",
    ...lines.map(([k, v]) => `${k} : ${v}`),
    "",
    "Message :",
    d.message,
    "",
    `Consentement RGPD : oui (${new Date().toISOString()})`,
  ].join("\n");
}

export async function POST(request: Request) {
  if (!vientDuSite(request)) return refus(403, "Demande refusée. Utilisez le formulaire du site.");

  let raw: { website?: unknown; duree?: unknown } | null;
  try {
    raw = await request.json();
  } catch {
    return refus(400, "Requête invalide.");
  }

  // Piège à robots rempli : on répond « ok » sans rien faire.
  if (typeof raw?.website === "string" && raw.website.trim()) return Response.json({ ok: true });
  // Rempli en un éclair : un robot, ou une personne très rapide, qui peut alors réessayer.
  if (typeof raw?.duree !== "number" || raw.duree < DUREE_MIN) return refus(429, "Envoi trop rapide. Patientez quelques secondes, puis réessayez.");

  const { RESEND_API_KEY, CONTACT_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_EMAIL) {
    console.error("[contact] RESEND_API_KEY ou CONTACT_EMAIL absente : aucune demande ne peut partir.");
    return refus(503, "L'envoi est momentanément indisponible. Appelez-nous directement.");
  }

  const data = normalizeContact(raw);
  const errors = validateContact(data);
  if (Object.keys(errors).length > 0) {
    return Response.json({ ok: false, errors, message: "Certains champs sont à corriger." }, { status: 422 });
  }

  const text = buildText(data);
  const subject = `[Site] ${data.type ? requestTypeLabel(data.type) : "Demande"} · ${data.nom}`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: EXPEDITEUR,
        to: [CONTACT_EMAIL.trim()],
        subject,
        text,
        ...(data.email ? { reply_to: data.email } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`[contact] Échec Resend (${res.status}) : ${await res.text()}`);
      return refus(502, ECHEC);
    }
  } catch (err) {
    console.error("[contact] Erreur réseau vers Resend", err);
    return refus(502, ECHEC);
  }

  return Response.json({ ok: true });
}
