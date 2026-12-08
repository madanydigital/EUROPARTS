import { requestTypeLabel } from "@/data/contact";
import { normalizeContact, validateContact, type ContactInput } from "@/lib/contact-validation";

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
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Requête invalide." }, { status: 400 });
  }

  // Piège à robots rempli : on répond « ok » sans rien faire.
  if (raw && typeof raw === "object" && typeof (raw as Record<string, unknown>).website === "string" && (raw as Record<string, string>).website.trim()) {
    return Response.json({ ok: true });
  }

  const data = normalizeContact(raw);
  const errors = validateContact(data);
  if (Object.keys(errors).length > 0) {
    return Response.json({ ok: false, errors, message: "Certains champs sont à corriger." }, { status: 422 });
  }

  const text = buildText(data);
  const subject = `[Site] ${data.type ? requestTypeLabel(data.type) : "Demande"} · ${data.nom}`;
  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;

  // E-mail pas encore configuré : on journalise et on confirme quand même au visiteur.
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.info(`[contact] Envoi e-mail non configuré. Demande reçue :\n${subject}\n${text}`);
    return Response.json({ ok: true, delivered: false });
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        subject,
        text,
        ...(data.email ? { reply_to: data.email } : {}),
      }),
    });
    if (!res.ok) {
      console.error(`[contact] Échec Resend (${res.status}) : ${await res.text()}`);
      return Response.json(
        { ok: false, message: "L'envoi n'a pas abouti. Réessayez dans un instant ou appelez-nous directement." },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("[contact] Erreur réseau vers Resend", err);
    return Response.json(
      { ok: false, message: "L'envoi n'a pas abouti. Réessayez dans un instant ou appelez-nous directement." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true, delivered: true });
}
