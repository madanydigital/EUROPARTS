"use client";

import { useId, useRef, useState } from "react";
import { Check } from "lucide-react";

/** Équipements par groupe, en onglets accessibles (flèches ← → entre les onglets). */
export function EquipmentTabs({ groups }: { groups: { groupe: string; items: string[] }[] }) {
  const [active, setActive] = useState(0);
  const uid = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    const n = (i + groups.length) % groups.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Groupes d'équipements" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
        {groups.map((g, i) => (
          <button
            key={g.groupe}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`${uid}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${uid}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") select(active + 1);
              if (e.key === "ArrowLeft") select(active - 1);
            }}
            className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.92rem] font-semibold transition-colors ${
              i === active ? "border-encre bg-encre text-white" : "border-ligne bg-white text-anthracite hover:border-encre"
            }`}
          >
            {g.groupe}
            <span className={`font-mono text-xs ${i === active ? "text-or" : "text-muted"}`}>{g.items.length}</span>
          </button>
        ))}
      </div>

      {groups.map((g, i) => (
        <div
          key={g.groupe}
          role="tabpanel"
          id={`${uid}-panel-${i}`}
          aria-labelledby={`${uid}-tab-${i}`}
          hidden={i !== active}
          tabIndex={0}
          className="mt-5 rounded-xl focus-visible:outline-offset-4"
        >
          <ul className="fade-in grid gap-x-8 sm:grid-cols-2">
            {g.items.map((item) => (
              <li key={item} className="flex gap-3 border-b border-ligne py-3 text-[0.98rem] leading-snug">
                <Check aria-hidden className="mt-0.5 size-4.5 shrink-0 text-europe" strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
