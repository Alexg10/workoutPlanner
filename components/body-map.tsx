"use client";

import { differenceInDays, parseISO } from "date-fns";
import type { MuscleRecencyMap } from "@/lib/actions/progress";
import { muscleLabel } from "@/lib/muscles";
import { cn } from "@/lib/utils";

// Each figure is drawn as its left half and mirrored around x = 100.
// A shape lists the muscle keys that light it up; [] stays neutral.
type Shape = [keys: string[], path: string];

const SILHOUETTE =
  "M100.5 47 L89 50 L88 60 C80 66 66 68 56 76 C46 84 44 98 44 112 C42 130 36 142 33 160 C29 176 22 194 18 214 L12 232 C8 244 10 254 16 252 C22 250 24 240 27 232 L32 218 C40 200 49 186 53 172 C57 160 61 148 64 134 C66 154 71 170 71 186 C69 200 62 214 62 232 C61 262 66 288 70 304 C68 318 63 330 65 346 C67 368 73 386 75 398 L69 411 C67 418 76 420 87 418 L90 402 C90 384 95 362 94 344 C94 328 90 318 91 306 C95 282 99 256 100.5 232 Z";

const FRONT: Shape[] = [
  [[], "M89 58 L99 65 L99 70 L76 71 C82 67 87 64 89 58Z"],
  [["shoulders"], "M73 72 C60 72 48 80 47 94 C47 102 48 108 50 112 C57 106 63 98 66 90 C69 84 72 79 77 74Z"],
  [["chest"], "M99 74 L80 74 C73 80 66 91 65 102 C69 113 81 119 91 117 C96 115 99 111 99 107Z"],
  [["biceps"], "M50 115 C56 108 62 104 63 108 C65 121 60 135 54 146 C50 152 44 152 44 146 C43 134 45 124 50 115Z"],
  [[], "M43 154 C48 158 54 154 55 158 C52 177 43 195 31 214 L22 211 C27 192 32 176 36 166 C38 160 40 156 43 154Z"],
  [[], "M66 109 L76 119 L73 130 L67 123Z"],
  [["abs", "core"], "M85 121 Q92 118 99 120 L99 135 Q91 137 84 134Z"],
  [["abs", "core"], "M84 138 Q91 140 99 138 L99 152 Q91 154 84 151Z"],
  [["abs", "core"], "M84 155 Q91 157 99 155 L99 169 Q91 171 85 168Z"],
  [["abs", "core"], "M85 172 Q92 174 99 172 L99 205 Q90 197 86 185Z"],
  [["abs", "core"], "M73 123 L81 127 L81 166 L83 188 C78 186 74 183 73 179 C75 165 72 145 73 123Z"],
  [["hips", "hip flexors"], "M72 187 C80 193 89 202 97 212 L92 220 C84 214 76 205 70 196Z"],
  [["quads"], "M68 202 C73 212 76 227 76 248 C76 268 74 284 72 296 C66 282 63 262 63 238 C63 222 65 210 68 202Z"],
  [["quads"], "M74 206 C82 214 89 225 88 245 C87 266 84 284 79 297 C77 282 79 262 79 244 C79 228 77 216 74 206Z"],
  [["quads"], "M91 233 C96 244 95 262 92 278 C90 290 87 300 83 300 C80 290 87 276 89 262 C91 252 90 242 91 233Z"],
  [["hips"], "M88 213 L99 222 C98 232 96 240 93 245 C92 232 91 222 88 213Z"],
  [[], "M72 303 C77 299 86 300 89 305 C88 312 85 316 80 316 C75 316 72 311 72 303Z"],
  [["calves"], "M70 318 C76 324 79 342 78 360 C78 372 77 384 76 394 C70 374 66 352 68 332Z"],
  [["calves"], "M85 320 C92 328 92 344 88 359 C86 366 83 370 82 372 C82 356 85 338 85 320Z"],
];

const BACK: Shape[] = [
  [["upper back", "back"], "M99 52 L99 120 C94 105 89 92 74 74 C82 70 88 66 91 55Z"],
  [["shoulders"], "M71 75 C59 74 48 82 47 95 C47 102 48 108 50 112 C57 108 64 100 68 91 C70 85 73 80 76 77Z"],
  [["upper back", "back", "thoracic"], "M76 80 C83 87 90 98 93 108 L80 113 C72 107 69 98 70 91Z"],
  [["back"], "M68 108 C75 117 85 117 94 112 C97 130 98 150 92 167 C85 160 76 149 71 135 C68 125 67 117 68 108Z"],
  [["lower back", "spine"], "M96 126 L99 130 L99 193 C92 189 84 183 82 177 C88 172 93 166 95 159 C98 148 97 137 96 126Z"],
  [["triceps"], "M49 115 C55 108 63 104 63 110 C65 124 59 138 52 148 C46 152 43 148 44 140 C44 129 46 121 49 115Z"],
  [[], "M43 154 C48 158 54 154 55 158 C52 177 43 195 31 214 L22 211 C27 192 32 176 36 166 C38 160 40 156 43 154Z"],
  [["hips"], "M72 171 L80 179 C74 184 70 192 68 199 C68 189 69 180 72 171Z"],
  [["glutes"], "M82 181 C90 186 99 193 99 200 L99 221 C94 232 78 235 68 224 C66 208 71 190 82 181Z"],
  [["hamstrings"], "M66 232 C71 236 77 237 80 235 C82 255 80 280 74 303 C68 288 63 260 66 232Z"],
  [["hamstrings"], "M83 235 C89 235 95 232 98 228 C97 252 94 280 88 303 C84 290 84 258 83 235Z"],
  [["calves"], "M71 312 C77 317 80 333 79 350 C76 360 72 362 70 358 C65 344 66 326 71 312Z"],
  [["calves"], "M84 312 C91 318 94 336 90 354 C87 362 82 362 81 356 C80 340 81 326 84 312Z"],
  [[], "M74 367 C77 368 82 368 85 366 L83 394 L78 394Z"],
];

export type BodyTones = { base: string; muscle: string };

const DARK_TONES: BodyTones = { base: "#3a3a42", muscle: "#55555f" };
const LIT = "#f6d44b";

type Region = "full" | "upper" | "lower";

const VIEW_BOXES: Record<Region, string> = {
  full: "6 4 188 418",
  upper: "38 4 124 224",
  lower: "44 164 112 254",
};

const LOWER = ["quads", "hamstrings", "glutes", "calves", "hips", "hip flexors"];

export function bestRegion(muscles: string[]): Region {
  if (muscles.every((m) => LOWER.includes(m))) return "lower";
  if (muscles.every((m) => !LOWER.includes(m))) return "upper";
  return "full";
}

export function BodyFigure({
  side,
  fill,
  title,
  tones = DARK_TONES,
  className,
  region = "full",
}: {
  side: "front" | "back";
  /** Crop to the half of the body being worked, so it reads larger */
  region?: Region;
  /** Returns a color for lit muscles, or null to keep the neutral tone */
  fill: (keys: string[]) => string | null;
  title?: (keys: string[]) => string;
  tones?: BodyTones;
  className?: string;
}) {
  const shapes = side === "front" ? FRONT : BACK;
  const half = (
    <>
      <path d={SILHOUETTE} fill={tones.base} />
      {shapes.map(([keys, d]) => (
        <path
          key={d}
          d={d}
          fill={(keys.length > 0 && fill(keys)) || tones.muscle}
          stroke={tones.base}
          strokeWidth={0.8}
          strokeLinejoin="round"
        >
          {title && keys.length > 0 && <title>{title(keys)}</title>}
        </path>
      ))}
    </>
  );

  return (
    <svg
      viewBox={VIEW_BOXES[region]}
      className={className}
      role="img"
      aria-label={side === "front" ? "Muscles, vue de face" : "Muscles, vue de dos"}
    >
      <path
        d="M100 7 C111 7 118 16 117 29 C116 41 109 51 100 51 C91 51 84 41 83 29 C82 16 89 7 100 7Z"
        fill={tones.base}
      />
      <g>{half}</g>
      <g transform="translate(200 0) scale(-1 1)">{half}</g>
    </svg>
  );
}

/** The side that shows the most of the given muscles (the first one weighs more). */
export function bestSide(muscles: string[]): "front" | "back" {
  const score = (shapes: Shape[]) =>
    muscles.reduce(
      (total, m, i) =>
        total + (shapes.some(([keys]) => keys.includes(m)) ? (i === 0 ? 2 : 1) : 0),
      0
    );
  return score(BACK) > score(FRONT) ? "back" : "front";
}

// ─── Front + back map (planning and progress) ────────────────────────────────

type Props = {
  recencyMap: MuscleRecencyMap;
  /** When provided, switches to session mode: highlights targeted muscles */
  sessionMuscles?: Set<string>;
};

const SESSION_LEGEND = [
  { label: "Au programme", color: LIT },
  { label: "Travaillé hier", color: "#f4602f" },
  { label: "Travaillé aujourd'hui", color: "#ff7a6b" },
];

const RECENCY_LEGEND = [
  { label: "Aujourd'hui", color: LIT },
  { label: "2 jours", color: "#d4b84a" },
  { label: "5 jours", color: "#a79449" },
  { label: "10 jours", color: "#7e7348" },
];

function lastDate(keys: string[], map: MuscleRecencyMap): string | null {
  return keys.reduce<string | null>((best, key) => {
    const d = map[key] ?? null;
    return d && (!best || d > best) ? d : best;
  }, null);
}

function daysSince(date: string) {
  return differenceInDays(new Date(), parseISO(date));
}

export function BodyMap({ recencyMap, sessionMuscles }: Props) {
  function fill(keys: string[]) {
    const date = lastDate(keys, recencyMap);
    const days = date ? daysSince(date) : null;

    if (sessionMuscles) {
      if (!keys.some((k) => sessionMuscles.has(k))) return null;
      if (days === 0) return "#ff7a6b";
      if (days === 1) return "#f4602f";
      return LIT;
    }

    if (days === null || days > 10) return null;
    if (days === 0) return RECENCY_LEGEND[0].color;
    if (days <= 2) return RECENCY_LEGEND[1].color;
    if (days <= 5) return RECENCY_LEGEND[2].color;
    return RECENCY_LEGEND[3].color;
  }

  function title(keys: string[]) {
    const label = muscleLabel(keys[0]);
    const date = lastDate(keys, recencyMap);
    const planned = sessionMuscles && keys.some((k) => sessionMuscles.has(k));
    const when = !date
      ? "jamais travaillé"
      : daysSince(date) === 0
        ? "travaillé aujourd'hui"
        : daysSince(date) === 1
          ? "travaillé hier"
          : `travaillé il y a ${daysSince(date)} jours`;
    return `${label} : ${planned ? "au programme, " : ""}${when}`;
  }

  const legend = sessionMuscles ? SESSION_LEGEND : RECENCY_LEGEND;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-xs justify-center gap-4">
        {(["front", "back"] as const).map((side) => (
          <BodyFigure
            key={side}
            side={side}
            fill={fill}
            title={title}
            className={cn("h-auto w-1/2")}
          />
        ))}
      </div>
      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {legend.map(({ label, color }) => (
          <li key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-3 rounded-full" style={{ backgroundColor: color }} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
