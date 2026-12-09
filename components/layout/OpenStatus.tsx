"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { formatTime } from "@/lib/format";
import type { DayKey } from "@/lib/types";

const ORDER: DayKey[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function parisNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    dayIndex: ORDER.indexOf(get("weekday") as DayKey),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Calcule l'état d'ouverture à partir des horaires de data/site.ts (heure de Paris). */
function computeStatus(): { open: boolean; text: string } {
  const { dayIndex, minutes } = parisNow();
  const byDay = (i: number) => site.hours.find((h) => h.day === ORDER[i % 7]);

  const today = byDay(dayIndex);
  const current = today?.slots.find((s) => minutes >= toMin(s.open) && minutes < toMin(s.close));
  if (current) return { open: true, text: `Ouvert · ferme à ${formatTime(current.close)}` };

  const laterToday = today?.slots.find((s) => toMin(s.open) > minutes);
  if (laterToday) return { open: false, text: `Fermé · ouvre à ${formatTime(laterToday.open)}` };

  for (let k = 1; k <= 7; k++) {
    const d = byDay(dayIndex + k);
    if (d && d.slots.length) {
      const when = k === 1 ? "demain" : d.label.toLowerCase();
      return { open: false, text: `Fermé · ouvre ${when} à ${formatTime(d.slots[0].open)}` };
    }
  }
  return { open: false, text: "Fermé" };
}

export function OpenStatus({ tone = "light", size = "md" }: { tone?: "light" | "dark"; size?: "md" | "sm" }) {
  const [status, setStatus] = useState<ReturnType<typeof computeStatus> | null>(null);

  useEffect(() => {
    const update = () => setStatus(computeStatus());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Rien côté serveur : l'heure dépend du visiteur. Hauteur réservée pour éviter un saut.
  if (!status) return <span className={`inline-block ${size === "sm" ? "h-6" : "h-8"}`} aria-hidden />;

  return (
    <span
      className={`fade-in inline-flex items-center gap-2 rounded-full font-semibold ${
        size === "sm" ? "h-6 px-2.5 text-xs" : "h-8 px-3 text-sm"
      } ${
        tone === "dark" ? "bg-white/10 text-white" : "bg-white text-nuit ring-1 ring-ligne"
      }`}
    >
      <span className="relative flex size-2.5" aria-hidden>
        {status.open && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-ouvert opacity-60" />
        )}
        <span
          className={`relative inline-flex size-2.5 rounded-full ${
            status.open ? "bg-ouvert" : tone === "dark" ? "bg-white/50" : "bg-muted"
          }`}
        />
      </span>
      {status.text}
    </span>
  );
}
