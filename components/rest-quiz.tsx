"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, ExternalLink, Eye } from "lucide-react";
import { QUESTIONS_PER_REST, type LearnStep } from "@/lib/quiz";
import type { useLearnQueue } from "@/lib/learn-queue";

/**
 * Fiches and questions in order. A fiche stays until marked as read, a question
 * until its answer is revealed, even across rests.
 */
export function RestQuiz({
  queue,
  answered,
  onAnswer,
}: {
  queue: ReturnType<typeof useLearnQueue>;
  /** Questions already answered during this rest */
  answered: number;
  onAnswer: () => void;
}) {
  // The answered question stays on screen after leaving the queue
  const [shownAnswer, setShownAnswer] = useState<LearnStep | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const step = shownAnswer ?? queue.step;
  const revealed = shownAnswer !== null;
  const quotaReached = answered >= QUESTIONS_PER_REST;
  const { ensure } = queue;

  useEffect(() => {
    if (!step) ensure();
  }, [step, ensure]);

  // Bring the answer above the fixed action button
  useEffect(() => {
    if (revealed) buttonRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [revealed]);

  function scrollToCard() {
    requestAnimationFrame(() =>
      cardRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    );
  }

  function reveal() {
    setShownAnswer(step ?? null);
    queue.advance();
    onAnswer();
  }

  function next() {
    setShownAnswer(null);
    scrollToCard();
  }

  function markRead() {
    queue.advance();
    scrollToCard();
  }

  if (!step) return null;

  if (quotaReached && !revealed) {
    return (
      <p className="rounded-[2rem] bg-lilac p-5 text-center text-base font-bold text-ink">
        {QUESTIONS_PER_REST} questions pour ce repos. La suite à la prochaine pause.
      </p>
    );
  }

  return (
    <section
      ref={cardRef}
      className="scroll-mb-32 rounded-[2rem] bg-lilac p-5 text-ink"
      aria-label="Culture générale"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">{step.topic}</p>
        {step.kind === "question" && (
          <p className="text-xs font-bold tabular-nums">
            Question {Math.min(answered + (revealed ? 0 : 1), QUESTIONS_PER_REST)}/{QUESTIONS_PER_REST}
          </p>
        )}
      </div>

      {step.kind === "fiche" ? (
        <>
          <h3 className="mt-3 text-2xl leading-tight font-extrabold tracking-tight">{step.title}</h3>
          <p className="mt-2 text-base leading-relaxed font-medium">{step.text}</p>
          {step.sourceUrl && (
            <a
              href={step.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline underline-offset-4"
            >
              <ExternalLink className="size-4 shrink-0" />
              Résumé par IA d&apos;un article Wikipédia (CC BY-SA)
            </a>
          )}
          <button
            type="button"
            onClick={markRead}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-base font-bold text-white"
          >
            <BookOpen className="size-5" /> J&apos;ai lu, aux questions
          </button>
        </>
      ) : (
        <>
          {step.about && <p className="mt-3 text-sm font-semibold">Fiche : {step.about}</p>}
          <p className="mt-2 text-xl leading-snug font-extrabold text-balance">{step.question}</p>
          <div aria-live="polite">
            {revealed && (
              <div className="mt-3 rounded-3xl bg-white p-4">
                <p className="text-lg leading-snug font-extrabold">{step.answer}</p>
                {step.detail && (
                  <p className="mt-1 text-sm leading-relaxed font-medium">{step.detail}</p>
                )}
              </div>
            )}
          </div>
          {revealed && quotaReached ? (
            <p className="mt-3 text-center text-sm font-bold">
              {QUESTIONS_PER_REST} questions pour ce repos. La suite à la prochaine pause.
            </p>
          ) : (
            <button
              ref={buttonRef}
              type="button"
              onClick={revealed ? next : reveal}
              className="mt-3 flex h-12 w-full scroll-mb-32 items-center justify-center gap-2 rounded-full bg-ink text-base font-bold text-white"
            >
              {revealed ? (
                <>
                  Continuer <ArrowRight className="size-5" />
                </>
              ) : (
                <>
                  <Eye className="size-5" /> Voir la réponse
                </>
              )}
            </button>
          )}
        </>
      )}
    </section>
  );
}
