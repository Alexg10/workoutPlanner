"use client";

import { differenceInDays, parseISO } from "date-fns";
import type { MuscleRecencyMap } from "@/lib/actions/progress";

type Props = {
  recencyMap: MuscleRecencyMap;
  /** When provided, switches to session mode: highlights targeted muscles */
  sessionMuscles?: Set<string>;
};

function getLastDate(keys: string[], map: MuscleRecencyMap): string | null {
  return keys.reduce<string | null>((best, key) => {
    const d = map[key] ?? null;
    if (!d) return best;
    if (!best) return d;
    return d > best ? d : best;
  }, null);
}

function getFill(
  keys: string[],
  recencyMap: MuscleRecencyMap,
  sessionMuscles?: Set<string>
): string {
  if (sessionMuscles) {
    const inSession = keys.some((k) => sessionMuscles.has(k));
    if (!inSession) return "#1a1728";
    // Warn if recently trained
    const lastDate = getLastDate(keys, recencyMap);
    if (lastDate) {
      const days = differenceInDays(new Date(), parseISO(lastDate));
      if (days === 0) return "rgba(251,146,60,0.95)";  // orange — trained today
      if (days === 1) return "rgba(251,191,36,0.90)";  // amber — trained yesterday
    }
    return "rgba(124,92,246,1)"; // violet — fresh
  }

  // Recency mode (progress page)
  const lastDate = getLastDate(keys, recencyMap);
  if (!lastDate) return "#1a1728";
  const days = differenceInDays(new Date(), parseISO(lastDate));
  if (days === 0) return "rgba(124,92,246,1)";
  if (days <= 2) return "rgba(124,92,246,0.78)";
  if (days <= 5) return "rgba(124,92,246,0.48)";
  if (days <= 10) return "rgba(124,92,246,0.26)";
  return "rgba(124,92,246,0.12)";
}

function getTooltip(
  keys: string[],
  recencyMap: MuscleRecencyMap,
  sessionMuscles?: Set<string>
): string {
  const label = keys.map((k) => k.charAt(0).toUpperCase() + k.slice(1)).join(" / ");
  const lastDate = getLastDate(keys, recencyMap);

  if (sessionMuscles) {
    const inSession = keys.some((k) => sessionMuscles.has(k));
    if (!inSession) return `${label}: not in today's session`;
    if (!lastDate) return `${label}: in today's session`;
    const days = differenceInDays(new Date(), parseISO(lastDate));
    if (days === 0) return `${label}: trained today — already worked!`;
    if (days === 1) return `${label}: trained yesterday`;
    return `${label}: in today's session · last trained ${days}d ago`;
  }

  if (!lastDate) return `${label}: never trained`;
  const days = differenceInDays(new Date(), parseISO(lastDate));
  if (days === 0) return `${label}: trained today`;
  if (days === 1) return `${label}: trained yesterday`;
  return `${label}: ${days} days ago`;
}

export function BodyMap({ recencyMap, sessionMuscles }: Props) {
  const f = (keys: string[]) => getFill(keys, recencyMap, sessionMuscles);
  const t = (keys: string[]) => getTooltip(keys, recencyMap, sessionMuscles);

  const bg = "#12102a";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Front / Back labels */}
      <div className="w-full max-w-xs flex justify-around text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-4">
        <span>Front</span>
        <span>Back</span>
      </div>

      <svg
        viewBox="0 0 210 248"
        className="w-full max-w-xs"
        aria-label="Muscle recency map"
      >
        {/* ─── FRONT VIEW ────────────────────────────────── */}

        {/* Silhouette */}
        <circle cx="50" cy="18" r="13" fill={bg} />
        <rect x="43" y="31" width="14" height="10" rx="3" fill={bg} />
        <rect x="24" y="40" width="52" height="78" rx="9" fill={bg} />
        <rect x="8" y="46" width="14" height="58" rx="6" fill={bg} />
        <rect x="78" y="46" width="14" height="58" rx="6" fill={bg} />
        <rect x="20" y="114" width="60" height="20" rx="8" fill={bg} />
        <rect x="22" y="130" width="23" height="108" rx="9" fill={bg} />
        <rect x="55" y="130" width="23" height="108" rx="9" fill={bg} />

        {/* Chest */}
        <rect x="27" y="42" width="46" height="34" rx="6" fill={f(["chest"])}>
          <title>{t(["chest"])}</title>
        </rect>

        {/* Shoulders */}
        <rect x="9" y="40" width="18" height="22" rx="6" fill={f(["shoulders"])}>
          <title>{t(["shoulders"])}</title>
        </rect>
        <rect x="73" y="40" width="18" height="22" rx="6" fill={f(["shoulders"])}>
          <title>{t(["shoulders"])}</title>
        </rect>

        {/* Biceps */}
        <rect x="9" y="62" width="13" height="28" rx="5" fill={f(["biceps"])}>
          <title>{t(["biceps"])}</title>
        </rect>
        <rect x="78" y="62" width="13" height="28" rx="5" fill={f(["biceps"])}>
          <title>{t(["biceps"])}</title>
        </rect>

        {/* Abs */}
        <rect x="27" y="76" width="46" height="36" rx="6" fill={f(["abs", "core"])}>
          <title>{t(["abs", "core"])}</title>
        </rect>

        {/* Hips / Hip flexors */}
        <rect x="23" y="114" width="26" height="16" rx="5" fill={f(["hips", "hip flexors"])}>
          <title>{t(["hips", "hip flexors"])}</title>
        </rect>
        <rect x="51" y="114" width="26" height="16" rx="5" fill={f(["hips", "hip flexors"])}>
          <title>{t(["hips", "hip flexors"])}</title>
        </rect>

        {/* Quads */}
        <rect x="23" y="130" width="21" height="56" rx="6" fill={f(["quads"])}>
          <title>{t(["quads"])}</title>
        </rect>
        <rect x="56" y="130" width="21" height="56" rx="6" fill={f(["quads"])}>
          <title>{t(["quads"])}</title>
        </rect>

        {/* Calves (front) */}
        <rect x="24" y="190" width="19" height="46" rx="6" fill={f(["calves"])}>
          <title>{t(["calves"])}</title>
        </rect>
        <rect x="57" y="190" width="19" height="46" rx="6" fill={f(["calves"])}>
          <title>{t(["calves"])}</title>
        </rect>

        {/* ─── BACK VIEW ─────────────────────────────────── */}

        {/* Silhouette */}
        <circle cx="160" cy="18" r="13" fill={bg} />
        <rect x="153" y="31" width="14" height="10" rx="3" fill={bg} />
        <rect x="134" y="40" width="52" height="78" rx="9" fill={bg} />
        <rect x="118" y="46" width="14" height="58" rx="6" fill={bg} />
        <rect x="188" y="46" width="14" height="58" rx="6" fill={bg} />
        <rect x="130" y="114" width="60" height="20" rx="8" fill={bg} />
        <rect x="132" y="130" width="23" height="108" rx="9" fill={bg} />
        <rect x="165" y="130" width="23" height="108" rx="9" fill={bg} />

        {/* Upper back / Traps */}
        <rect x="137" y="42" width="46" height="22" rx="6" fill={f(["upper back", "back"])}>
          <title>{t(["upper back", "back"])}</title>
        </rect>

        {/* Lats (back) */}
        <rect x="135" y="64" width="22" height="40" rx="6" fill={f(["back"])}>
          <title>{t(["back"])}</title>
        </rect>
        <rect x="163" y="64" width="22" height="40" rx="6" fill={f(["back"])}>
          <title>{t(["back"])}</title>
        </rect>

        {/* Triceps */}
        <rect x="119" y="50" width="13" height="28" rx="5" fill={f(["triceps"])}>
          <title>{t(["triceps"])}</title>
        </rect>
        <rect x="188" y="50" width="13" height="28" rx="5" fill={f(["triceps"])}>
          <title>{t(["triceps"])}</title>
        </rect>

        {/* Lower back */}
        <rect x="138" y="104" width="44" height="18" rx="5" fill={f(["lower back", "spine"])}>
          <title>{t(["lower back", "spine"])}</title>
        </rect>

        {/* Glutes */}
        <rect x="133" y="114" width="26" height="24" rx="6" fill={f(["glutes"])}>
          <title>{t(["glutes"])}</title>
        </rect>
        <rect x="161" y="114" width="26" height="24" rx="6" fill={f(["glutes"])}>
          <title>{t(["glutes"])}</title>
        </rect>

        {/* Hamstrings */}
        <rect x="133" y="130" width="21" height="56" rx="6" fill={f(["hamstrings"])}>
          <title>{t(["hamstrings"])}</title>
        </rect>
        <rect x="166" y="130" width="21" height="56" rx="6" fill={f(["hamstrings"])}>
          <title>{t(["hamstrings"])}</title>
        </rect>

        {/* Calves (back) */}
        <rect x="133" y="190" width="19" height="46" rx="6" fill={f(["calves"])}>
          <title>{t(["calves"])}</title>
        </rect>
        <rect x="166" y="190" width="19" height="46" rx="6" fill={f(["calves"])}>
          <title>{t(["calves"])}</title>
        </rect>
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap justify-center">
        {sessionMuscles ? (
          <>
            {[
              { label: "Today's focus", color: "rgba(124,92,246,1)" },
              { label: "Worked yesterday", color: "rgba(251,191,36,0.90)" },
              { label: "Worked today", color: "rgba(251,146,60,0.95)" },
              { label: "Rest", color: "#1a1728" },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="size-2.5 rounded-sm border border-white/5" style={{ backgroundColor: color }} />
                <span className="text-[10px] text-muted-foreground">{label}</span>
              </div>
            ))}
          </>
        ) : (
          <>
            {[
              { label: "Today", color: "rgba(124,92,246,1)" },
              { label: "This week", color: "rgba(124,92,246,0.48)" },
              { label: "Stale", color: "rgba(124,92,246,0.12)" },
              { label: "Untrained", color: "#1a1728" },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="size-2.5 rounded-sm border border-white/5" style={{ backgroundColor: color }} />
                <span className="text-[10px] text-muted-foreground">{label}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
