import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/actions/profile";
import { seedExercisesIfEmpty } from "@/lib/actions/exercises";
import { Nav } from "@/components/nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Reading cookies forces dynamic rendering on every request
  const cookieStore = await cookies();
  const auth = cookieStore.get("auth");
  if (!auth || auth.value !== "1") redirect("/login");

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
