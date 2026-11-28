import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/actions/profile";
import { seedExercisesIfEmpty } from "@/lib/actions/exercises";
import { Nav } from "@/components/nav";
import { AUTH_COOKIE, isValidAuthToken } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Reading cookies forces dynamic rendering on every request
  const cookieStore = await cookies();
  if (!(await isValidAuthToken(cookieStore.get(AUTH_COOKIE)?.value))) redirect("/login");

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
