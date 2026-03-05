import { redirect } from "next/navigation";
import { getProfile } from "@/lib/actions/profile";
import { seedExercisesIfEmpty } from "@/lib/actions/exercises";
import { Nav } from "@/components/nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/setup");

  await seedExercisesIfEmpty();

  return (
    <div className="min-h-screen pb-24 max-w-lg mx-auto">
      {children}
      <Nav />
    </div>
  );
}
