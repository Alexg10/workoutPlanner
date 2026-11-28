"use client";

import { Minus, Plus, ArrowRight } from "lucide-react";
import { MAX_MINUTES, MIN_MINUTES, clampMinutes } from "@/lib/duration";
import { cn } from "@/lib/utils";

const PRESETS = [20, 30, 45, 60, 90];
const STEP = 5;

export function DurationPicker({
  minutes,
  onChange,
  onSuggest,
  onManual,
}: {
  minutes: number;
  onChange: (minutes: number) => void;
  onSuggest: () => void;
  onManual: () => void;
}) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="duration-title">
      <div className="rounded-[2rem] bg-lemon p-5 text-ink">
        <h2 id="duration-title" className="text-3xl leading-tight font-extrabold tracking-tight">
          Tu as combien de temps ?
        </h2>

        <div className="mt-4 flex items-center justify-between">
          {([-STEP, STEP] as const).map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => onChange(clampMinutes(minutes + delta))}
              disabled={delta < 0 ? minutes <= MIN_MINUTES : minutes >= MAX_MINUTES}
              aria-label={`${delta < 0 ? "Retirer" : "Ajouter"} ${STEP} minutes`}
              className={cn(
                "flex size-14 items-center justify-center rounded-full bg-ink text-white transition-transform active:scale-90 disabled:opacity-25",
                delta > 0 && "order-3"
              )}
            >
              {delta < 0 ? (
                <Minus className="size-6" strokeWidth={3} />
              ) : (
                <Plus className="size-6" strokeWidth={3} />
              )}
            </button>
          ))}
          <p className="order-2 flex flex-col items-center" aria-live="polite">
            <span className="text-8xl leading-none font-black tracking-tight tabular-nums">
              {minutes}
            </span>
            <span className="text-base font-bold">minutes</span>
          </p>
        </div>

        <div className="mt-5 grid grid-cols-5 gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              aria-pressed={minutes === preset}
              aria-label={`${preset} minutes`}
              className={cn(
                "h-12 rounded-full text-base font-extrabold tabular-nums",
                minutes === preset ? "bg-ink text-white" : "border-2 border-ink"
              )}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onSuggest}
        className="flex h-20 w-full items-center justify-between rounded-full bg-white py-2 pr-2 pl-8 text-xl font-extrabold text-ink transition-transform active:scale-[0.98]"
      >
        Proposer ma séance
        <span className="flex size-16 items-center justify-center rounded-full bg-ink text-white">
          <ArrowRight className="size-7" strokeWidth={3} />
        </span>
      </button>
      <button
        type="button"
        onClick={onManual}
        className="h-14 rounded-full bg-secondary text-base font-bold"
      >
        Composer moi-même
      </button>
    </section>
  );
}
