import { SquarePlay } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  exercise: { name: string; youtubeUrl: string | null };
  /** Shows only the icon, for tight rows */
  compact?: boolean;
  className?: string;
};

/** The exercise's own video when it has one, otherwise a YouTube search. */
export function videoUrl({ name, youtubeUrl }: Props["exercise"]) {
  return (
    youtubeUrl ??
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise`)}`
  );
}

export function VideoLink({ exercise, compact = false, className }: Props) {
  return (
    <a
      href={videoUrl(exercise)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Voir ${exercise.name} en vidéo sur YouTube`}
      className={cn(
        "flex h-11 shrink-0 items-center justify-center gap-2 rounded-full text-sm font-bold",
        compact ? "w-11 bg-secondary text-white" : "bg-white px-4 text-ink",
        className
      )}
    >
      <SquarePlay className="size-5" />
      {!compact && "Voir la vidéo"}
    </a>
  );
}
