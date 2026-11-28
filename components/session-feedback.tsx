"use client";

import { useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { saveSessionFeedback } from "@/lib/actions/sessions";
import { FEEDBACK_MAX_LENGTH } from "@/lib/feedback";

export function SessionFeedback({
  sessionId,
  initialFeedback,
  doneSets,
  totalSets,
}: {
  sessionId: number;
  initialFeedback: string | null;
  doneSets: number;
  totalSets: number;
}) {
  const [text, setText] = useState(initialFeedback ?? "");
  const [saved, setSaved] = useState(initialFeedback ?? "");
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const unchanged = text.trim() === saved.trim();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setFailed(false);
    startTransition(async () => {
      try {
        await saveSessionFeedback(sessionId, text);
        setSaved(text);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <form onSubmit={submit} className="rounded-[2rem] bg-lilac p-5 text-ink">
      <label htmlFor="feedback" className="block text-2xl leading-tight font-extrabold tracking-tight">
        Alors, cette séance ?
      </label>
      <p id="feedback-help" className="mt-1 text-sm font-semibold">
        {doneSets} {doneSets > 1 ? "séries validées" : "série validée"} sur {totalSets}. Ton retour
        sert à adapter la prochaine.
      </p>
      <textarea
        id="feedback"
        aria-describedby="feedback-help"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={FEEDBACK_MAX_LENGTH}
        rows={4}
        placeholder="Tout réussi ou pas ? Ce qui était facile ou dur, une gêne quelque part..."
        className="mt-3 block w-full resize-y rounded-3xl bg-ink p-4 text-base text-white outline-none placeholder:text-[#b6b6c0] focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-lilac"
      />
      {failed && (
        <p role="alert" className="mt-2 text-sm font-bold">
          Retour non enregistré. Vérifie le réseau et réessaie.
        </p>
      )}
      <button
        type="submit"
        disabled={pending || unchanged}
        className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-white text-lg font-extrabold disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="size-5 animate-spin" /> Enregistrement
          </>
        ) : unchanged && saved.trim() ? (
          <>
            <Check className="size-5" strokeWidth={3} /> Retour enregistré
          </>
        ) : (
          "Enregistrer mon retour"
        )}
      </button>
    </form>
  );
}
