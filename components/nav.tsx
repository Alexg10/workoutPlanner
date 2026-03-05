"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Dumbbell, History, TrendingUp, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Home" },
  { href: "/exercises", icon: Dumbbell, label: "Exercises" },
  { href: "/session/new", icon: Plus, label: "Train", primary: true },
  { href: "/progress", icon: TrendingUp, label: "Progress" },
  { href: "/history", icon: History, label: "History" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      {/* Blur backdrop */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-t border-border/50" />

      <div className="relative flex items-center justify-around h-[68px] max-w-lg mx-auto px-4">
        {links.map(({ href, icon: Icon, label, primary }) => {
          const active =
            pathname === href ||
            (href !== "/session/new" && pathname.startsWith(href + "/"));

          if (primary) {
            return (
              <Link key={href} href={href} className="flex flex-col items-center -mt-6">
                <div className="size-14 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                  <Icon className="size-6 text-primary-foreground" strokeWidth={2.5} />
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1 px-3 py-1"
            >
              <div
                className={cn(
                  "size-9 rounded-xl flex items-center justify-center transition-all duration-200",
                  active
                    ? "bg-primary/15"
                    : "bg-transparent"
                )}
              >
                <Icon
                  className={cn(
                    "size-5 transition-colors",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                  strokeWidth={active ? 2.5 : 2}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
