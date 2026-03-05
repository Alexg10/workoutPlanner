"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generateDailySession } from "@/lib/actions/ai";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Loader2 } from "lucide-react";

type Props = {
  aiReady: boolean;
  sessionsCompleted: number;
  sessionsNeeded: number;
};

export function GenerateSessionButton({
  aiReady,
  sessionsCompleted,
  sessionsNeeded,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    const result = await generateDailySession();
    if (result.status === "success") {
      router.refresh();
    } else {
      setError(result.message);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        className="w-full rounded-xl gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
        onClick={handleGenerate}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Generating...
          </>
        ) : (
          <>
            <Sparkles className="size-4" /> Generate with AI
          </>
        )}
      </Button>
      {error && <p className="text-xs text-destructive text-center">{error}</p>}
    </div>
  );
}
