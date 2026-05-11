"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, PenSquare, Trophy, BarChart3, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home",     href: "/",          icon: LayoutDashboard },
  { label: "Students", href: "/students",   icon: Users },
  { label: "Marks",    href: "/marks",      icon: PenSquare },
  { label: "Rank",     href: "/rankings",   icon: Trophy },
  { label: "Stats",    href: "/analytics",  icon: BarChart3 },
  { label: "Results",  href: "/results",    icon: Table2 },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-sidebar border-t border-sidebar-border flex items-center justify-around px-1 pb-safe-area-inset-bottom">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-2 px-2 rounded-xl flex-1 transition-colors duration-200",
              isActive
                ? "text-indigo-400"
                : "text-sidebar-foreground/50 hover:text-sidebar-foreground"
            )}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium leading-none">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
