import Link from "next/link";
import { getSessionHistory } from "@/lib/actions/sessions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from "date-fns";
import { Clock, ChevronRight } from "lucide-react";

export default async function HistoryPage() {
  const history = await getSessionHistory();

  if (history.length === 0) {
    return (
      <div className="p-4 pt-8 text-center">
        <h1 className="text-2xl font-semibold mb-2">History</h1>
        <p className="text-muted-foreground text-sm">
          No completed sessions yet. Complete your first session to see it here.
        </p>
      </div>
    );
  }

  // Group by month
  const grouped = history.reduce<Record<string, typeof history>>(
    (acc, s) => {
      const month = format(parseISO(s.date), "MMMM yyyy");
      if (!acc[month]) acc[month] = [];
      acc[month].push(s);
      return acc;
    },
    {}
  );

  return (
    <div className="p-4 space-y-5">
      <div className="pt-4">
        <h1 className="text-2xl font-semibold">History</h1>
        <p className="text-sm text-muted-foreground">
          {history.length} session{history.length !== 1 ? "s" : ""} completed
        </p>
      </div>

      {Object.entries(grouped).map(([month, sessions]) => (
        <div key={month}>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            {month}
          </h2>
          <div className="space-y-2">
            {sessions.map((s) => (
              <Link key={s.id} href={`/session/${s.id}/review`}>
                <Card className="hover:bg-muted/50 transition-colors">
                  <CardContent className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {format(parseISO(s.date), "EEEE d")}
                      </p>
                      {s.durationSeconds && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Clock className="size-3" />
                          {Math.round(s.durationSeconds / 60)} min
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {s.feelingCheck && (
                        <Badge variant="secondary" className="text-[10px]">
                          {s.feelingCheck === "great"
                            ? "💪"
                            : s.feelingCheck === "okay"
                            ? "👍"
                            : "😮‍💨"}
                        </Badge>
                      )}
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
