import { site } from "@/data/site";
import { groupHours } from "@/lib/format";

export function HoursList({ tone = "light" }: { tone?: "light" | "dark" }) {
  const groups = groupHours(site.hours);
  return (
    <dl className="divide-y divide-current/10">
      {groups.map((g) => (
        <div key={g.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-2.5">
          <dt className={`font-semibold ${tone === "dark" ? "text-white" : "text-nuit"}`}>{g.label}</dt>
          <dd
            className={`tabular-nums ${
              g.closed ? (tone === "dark" ? "text-white/60" : "text-muted") : tone === "dark" ? "text-white/85" : ""
            }`}
          >
            {g.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
