import Link from "next/link";
import { getTodaySession, getSessionHistory } from "@/lib/actions/sessions";
import { checkAIPrerequisites } from "@/lib/actions/ai";
import { getProfile } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GenerateSessionButton } from "@/components/generate-session-button";
import { format, parseISO, eachDayOfInterval, subDays } from "date-fns";
import { Flame, CalendarDays, Dumbbell, ChevronRight, Sparkles } from "lucide-react";

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const sorted = [...dates].sort().reverse();
  const today = format(new Date(), "yyyy-MM-dd");
  let streak = 0;
  let current = today;
  for (const d of sorted) {
    if (d === current) {
      streak++;
      current = format(subDays(parseISO(current), 1), "yyyy-MM-dd");
    } else break;
  }
  return streak;
}

function last30DaysCount(dates: string[]): number {
  const cutoff = format(subDays(new Date(), 30), "yyyy-MM-dd");
  return dates.filter((d) => d >= cutoff).length;
}

export default async function DashboardPage() {
  const [todaySession, history, aiPrereqs, profile] = await Promise.all([
    getTodaySession(),
    getSessionHistory(),
    checkAIPrerequisites(),
    getProfile(),
  ]);

  const historyDates = history.map((s) => s.date);
  const streak = computeStreak(historyDates);
  const monthCount = last30DaysCount(historyDates);
  const today = format(new Date(), "yyyy-MM-dd");

  const days = eachDayOfInterval({
    start: subDays(new Date(), 20),
    end: new Date(),
  }).map((d) => format(d, "yyyy-MM-dd"));

  const sessionDaySet = new Set(historyDates);
  if (todaySession?.status === "completed") sessionDaySet.add(today);

  return (
    <div className="p-4 space-y-5 pb-6">
      {/* Header */}
      <div className="pt-6 flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm">{format(new Date(), "EEEE, d MMMM")}</p>
          <h1 className="text-2xl font-bold mt-0.5">
            Hey, {profile?.age ? "Alexios" : "there"} 👋
          </h1>
        </div>
        <Link href="/settings">
          <div className="size-10 rounded-xl bg-secondary flex items-center justify-center">
            <span className="text-lg font-bold text-primary">A</span>
          </div>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <div className="size-9 rounded-xl bg-orange-500/15 flex items-center justify-center">
              <Flame className="size-4 text-orange-400" />
            </div>
          </div>
          <p className="text-3xl font-bold">{streak}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Day streak</p>
        </div>

        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <div className="size-9 rounded-xl bg-primary/15 flex items-center justify-center">
              <CalendarDays className="size-4 text-primary" />
            </div>
          </div>
          <p className="text-3xl font-bold">{monthCount}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Sessions / 30d</p>
        </div>
      </div>

      {/* Activity heatmap — last 21 days */}
      <div className="bg-card rounded-2xl p-4 border border-border/50">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
          Activity
        </p>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d) => {
            const done = sessionDaySet.has(d);
            const isToday = d === today;
            return (
              <div
                key={d}
                title={format(parseISO(d), "d MMM")}
                className={`h-8 w-full rounded-lg flex items-center justify-center text-[10px] font-semibold transition-colors
                  ${done
                    ? "bg-primary text-primary-foreground"
                    : isToday
                    ? "bg-primary/20 text-primary ring-1 ring-primary/50"
                    : "bg-secondary text-muted-foreground/40"
                  }`}
              >
                {format(parseISO(d), "d")}
              </div>
            );
          })}
        </div>
      </div>

      {/* Today */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
          Today
        </p>

        {todaySession ? (
          <div className="bg-card rounded-2xl p-4 border border-border/50 space-y-3">
            {todaySession.aiRationale && (
              <div className="flex items-start gap-2">
                <Sparkles className="size-3.5 text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground italic leading-relaxed">
                  {todaySession.aiRationale}
                </p>
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-8 rounded-lg bg-secondary flex items-center justify-center">
                  <Dumbbell className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {todaySession.exercises.length} exercises
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {todaySession.exercises
                      .filter((e) => !e.isMobilityBlock)
                      .slice(0, 2)
                      .map((e) => e.exercise.name)
                      .join(", ")}
                    {todaySession.exercises.filter((e) => !e.isMobilityBlock).length > 2 && "..."}
                  </p>
                </div>
              </div>
              <Badge
                variant={todaySession.status === "completed" ? "default" : "secondary"}
                className={
                  todaySession.status === "completed"
                    ? "bg-green-500/15 text-green-400 border-0"
                    : todaySession.status === "in_progress"
                    ? "bg-primary/15 text-primary border-0"
                    : "bg-secondary text-muted-foreground border-0"
                }
              >
                {todaySession.status === "completed"
                  ? "Done ✓"
                  : todaySession.status === "in_progress"
                  ? "In progress"
                  : "Planned"}
              </Badge>
            </div>

            {todaySession.status === "completed" ? (
              <Link href={`/session/${todaySession.id}/review`}>
                <Button variant="secondary" className="w-full rounded-xl">
                  View summary
                </Button>
              </Link>
            ) : (
              <Link href={`/session/${todaySession.id}`}>
                <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
                  {todaySession.status === "in_progress" ? "Continue session" : "Start session"}
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-card rounded-2xl p-4 border border-border/50 space-y-3">
            <GenerateSessionButton
              aiReady={aiPrereqs.ready}
              sessionsCompleted={aiPrereqs.sessionsCompleted}
              sessionsNeeded={aiPrereqs.sessionsNeeded}
            />
            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <Link href="/session/new">
              <Button variant="secondary" className="w-full rounded-xl">
                Build manually
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Recent sessions */}
      {history.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              Recent
            </p>
            <Link href="/history" className="text-xs text-primary font-medium">
              See all
            </Link>
          </div>
          <div className="space-y-2">
            {history.slice(0, 3).map((s) => (
              <Link key={s.id} href={`/session/${s.id}/review`}>
                <div className="bg-card rounded-2xl px-4 py-3 border border-border/50 flex items-center justify-between hover:bg-secondary/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium">{format(parseISO(s.date), "EEEE d MMM")}</p>
                    {s.durationSeconds && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {Math.round(s.durationSeconds / 60)} min
                      </p>
                    )}
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
