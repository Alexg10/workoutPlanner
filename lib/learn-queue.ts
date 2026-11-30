"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { localBlock, toBlock, type LearnStep } from "@/lib/quiz";

const STORAGE_KEY = "learn-queue-v2"; // v2: three-sentence fiches

type Queue = {
  /** What is left to show, current step first */
  steps: LearnStep[];
  /** Next built-in block, used when no Wikipedia fiche is ready */
  localIndex: number;
  /** Wikipedia articles already turned into a fiche */
  seen: string[];
};

const EMPTY: Queue = { steps: [], localIndex: 0, seen: [] };

// Kept on the phone as a convenience: without storage the queue starts over.
function load(): Queue {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return Array.isArray(stored?.steps) && Array.isArray(stored?.seen) ? stored : EMPTY;
  } catch {
    return EMPTY;
  }
}

/**
 * Keeps one Wikipedia fiche ready ahead of time, and falls back to the built-in
 * ones when it cannot (offline, quota reached, slow network).
 */
export function useLearnQueue() {
  const [queue, setQueue] = useState<Queue>(() =>
    typeof window === "undefined" ? EMPTY : load()
  );
  const fetching = useRef(false);
  const hasFiche = queue.steps.some((s) => s.kind === "fiche");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    } catch {}
  }, [queue]);

  // Runs again after each step, so a failed attempt is retried later
  useEffect(() => {
    if (hasFiche || fetching.current) return;
    fetching.current = true;
    fetch("/api/fiche", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seen: queue.seen }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((fiche) => {
        if (!fiche?.text) return;
        setQueue((q) => ({
          ...q,
          steps: [...q.steps, ...toBlock(fiche, q.localIndex)],
          seen: [...q.seen, fiche.article].slice(-500),
        }));
      })
      .catch(() => {})
      .finally(() => {
        fetching.current = false;
      });
  }, [hasFiche, queue.steps.length, queue.seen]);

  /** Guarantees something to show right now. */
  const ensure = useCallback(() => {
    setQueue((q) =>
      q.steps.length > 0
        ? q
        : { ...q, steps: localBlock(q.localIndex), localIndex: q.localIndex + 1 }
    );
  }, []);

  const advance = useCallback(() => {
    setQueue((q) => ({ ...q, steps: q.steps.slice(1) }));
  }, []);

  return { step: queue.steps[0] as LearnStep | undefined, ensure, advance };
}
