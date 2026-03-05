import { notFound } from "next/navigation";
import { getSession } from "@/lib/actions/sessions";
import { ExecuteSession } from "./execute-session";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession(parseInt(id));
  if (!session) notFound();

  return <ExecuteSession session={session} />;
}
