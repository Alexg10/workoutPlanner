"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Dumbbell, History, ChartNoAxesColumn, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", icon: House, label: "Accueil" },
  { href: "/exercises", icon: Dumbbell, label: "Exercices" },
  { href: "/session/new", icon: Plus, label: "Séance", primary: true },
  { href: "/progress", icon: ChartNoAxesColumn, label: "Progrès" },
  { href: "/history", icon: History, label: "Historique" },
];

export function Nav() {
  const pathname = usePathname();

  // A running session owns the whole screen
  if (/^\/session\/\d+$/.test(pathname)) return null;

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)]"
    >
      <ul className="mx-auto flex max-w-md items-center justify-between gap-1 rounded-full bg-[#2f2f35] p-2 shadow-[0_12px_32px_rgb(0_0_0/0.5)]">
        {links.map(({ href, icon: Icon, label, primary }) => {
          const active =
            pathname === href ||
            (href !== "/session/new" && pathname.startsWith(href + "/"));

          return (
            <li key={href}>
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-13 min-w-13 items-center justify-center gap-2 rounded-full text-sm font-bold transition-colors duration-200",
                  primary
                    ? "bg-tangerine text-ink"
                    : active
                      ? "bg-white px-4 text-ink"
                      : "text-muted-foreground hover:bg-accent hover:text-white"
                )}
              >
                <Icon className="size-5" strokeWidth={primary ? 3 : 2.25} />
                {active && !primary && <span>{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
