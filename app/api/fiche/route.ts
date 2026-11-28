// A route handler rather than a Server Action: actions run one at a time, and
// writing a fiche must never delay saving a set. The proxy requires a session.

import { NextRequest, NextResponse } from "next/server";
import { writeWikiFiche } from "@/lib/wiki-fiche";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const seen: string[] = Array.isArray(body?.seen)
    ? body.seen.filter((t: unknown): t is string => typeof t === "string").slice(-500)
    : [];
  try {
    return NextResponse.json(await writeWikiFiche(seen));
  } catch (err) {
    console.error("Fiche generation failed:", err);
    return NextResponse.json({ error: "No fiche available" }, { status: 502 });
  }
}
